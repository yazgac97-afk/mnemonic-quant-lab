/**
 * Live product match (original design): two teams score goals period by period (Poisson). The market
 * settles on (goals of team A) × (goals of team B). After each period you make a market on the product,
 * and you may take one-shot side bets on the next period. At higher levels the scoring rates are unknown
 * (Gamma prior) and are learned from the goals — side-bet probabilities then use the exact
 * Gamma–Poisson (negative binomial) predictive distribution.
 */
import { Rng } from '../../core/rng';
import { L, Lf, type L as LT } from '../../i18n/core';

export interface MatchLevel { level: number; periods: number; rates: 'equal' | 'different' | 'unknown'; informed: number; spreadFactor: number; limit: number; note: LT }
export const MATCH_LEVELS: MatchLevel[] = [
  { level: 1, periods: 4, rates: 'equal', informed: 0, spreadFactor: 1.0, limit: 5, note: L('both teams score 1 goal per period on average', 'iki takım da dönem başına ortalama 1 gol atar') },
  { level: 2, periods: 6, rates: 'different', informed: 0.2, spreadFactor: 0.9, limit: 6, note: L('known but different rates, 6 periods', 'bilinen ama farklı oranlar, 6 dönem') },
  { level: 3, periods: 6, rates: 'unknown', informed: 0.25, spreadFactor: 0.85, limit: 8, note: L('rates unknown — learn them from the goals', 'oranlar bilinmiyor — gollerden öğrenin') },
  { level: 4, periods: 8, rates: 'unknown', informed: 0.4, spreadFactor: 0.75, limit: 10, note: L('8 periods, more informed flow', '8 dönem, daha bilgili akış') },
];

/** Gamma(shape α, rate β) prior on each team's goals per period when rates are unknown */
export const PRIOR = { a: 4, b: 4 };

export type PropKind = 'team-atleast' | 'nil-nil' | 'total-atleast';
export interface Prop { kind: PropKind; team?: 0 | 1; k: number; odds: number; text: LT }
export interface PropBet { period: number; prop: Prop; stake: number; p: number; won: boolean; payoff: number }
export interface MatchLog { period: number; fair: { mean: number; sd: number }; bid: number; ask: number; trade: number; price: number; informed: boolean }

export interface MatchState {
  seed: number; cfg: MatchLevel; lam: [number, number]; goals: [number[], number[]];
  period: number; // periods played
  pos: number; cash: number; logs: MatchLog[]; bets: PropBet[]; done: boolean; teamNames: [LT, LT];
}

function poisson(rng: Rng, lam: number): number { const Lm = Math.exp(-lam); let k = 0, p = 1; do { k++; p *= rng.next(); } while (p > Lm); return k - 1; }

export function createMatch(level: number, seed = Rng.freshSeed()): MatchState {
  const cfg = MATCH_LEVELS[Math.max(0, Math.min(MATCH_LEVELS.length - 1, level - 1))];
  const rng = new Rng(seed);
  let lam: [number, number];
  if (cfg.rates === 'equal') lam = [1, 1];
  else if (cfg.rates === 'different') lam = [rng.pick([0.6, 0.8, 1.0]), rng.pick([1.2, 1.4, 1.6])];
  else {
    // Gamma(4, 4) draw via the sum of 4 exponentials / 4
    const g = () => Array.from({ length: PRIOR.a }, () => -Math.log(1 - rng.next())).reduce((x, y) => x + y, 0) / PRIOR.b;
    lam = [g(), g()];
  }
  const goals: [number[], number[]] = [Array.from({ length: cfg.periods }, () => poisson(rng, lam[0])), Array.from({ length: cfg.periods }, () => poisson(rng, lam[1]))];
  return { seed, cfg, lam, goals, period: 0, pos: 0, cash: 0, logs: [], bets: [], done: false, teamNames: [L('Reds', 'Kırmızılar'), L('Blues', 'Maviler')] };
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export function scoreAt(s: MatchState, period: number): [number, number] { return [sum(s.goals[0].slice(0, period)), sum(s.goals[1].slice(0, period))]; }

/** posterior (or known) rate for each team after `period` periods: Gamma(α, β) */
export function rateBelief(s: MatchState, period: number, team: 0 | 1): { a: number; b: number; known?: number } {
  if (s.cfg.rates !== 'unknown') return { a: 0, b: 0, known: s.lam[team] };
  return { a: PRIOR.a + scoreAt(s, period)[team], b: PRIOR.b + period };
}

/** mean and variance of a team's goals over r more periods */
function futureMoments(bel: { a: number; b: number; known?: number }, r: number): { m: number; v: number } {
  if (bel.known != null) return { m: bel.known * r, v: bel.known * r };
  const mu = bel.a / bel.b, varLam = bel.a / (bel.b * bel.b);
  return { m: mu * r, v: mu * r + r * r * varLam };
}

/** fair value of the product after `period` periods (exact first two moments) */
export function matchFair(s: MatchState, period: number, oracle = false): { mean: number; sd: number } {
  const r = s.cfg.periods - period;
  const sc = scoreAt(s, period);
  const mom = ([0, 1] as const).map((t) => (oracle ? { m: s.lam[t] * r, v: s.lam[t] * r } : futureMoments(rateBelief(s, period, t), r)));
  const EA = sc[0] + mom[0].m, EB = sc[1] + mom[1].m, VA = mom[0].v, VB = mom[1].v;
  return { mean: EA * EB, sd: Math.sqrt(VA * VB + VA * EB * EB + VB * EA * EA) };
}

export function matchMaxSpread(s: MatchState): number { return Math.max(2, Math.round(matchFair(s, 0).sd * s.cfg.spreadFactor)); }

/** probability of k goals in one period from the current belief (Poisson or negative binomial) */
export function pGoals(bel: { a: number; b: number; known?: number }, k: number): number {
  if (bel.known != null) { let f = 1; for (let j = 2; j <= k; j++) f *= j; return Math.exp(-bel.known) * bel.known ** k / f; }
  // NegBin: C(k + a − 1, k) (b/(b+1))^a (1/(b+1))^k
  let c = 1; for (let j = 1; j <= k; j++) c *= (bel.a + j - 1) / j;
  return c * (bel.b / (bel.b + 1)) ** bel.a * (1 / (bel.b + 1)) ** k;
}

/** probability of a prop given beliefs after `period` periods (teams independent given beliefs) */
export function propProb(s: MatchState, period: number, p: Prop): number {
  const b0 = rateBelief(s, period, 0), b1 = rateBelief(s, period, 1);
  const dist = (b: typeof b0) => Array.from({ length: 30 }, (_, k) => pGoals(b, k));
  if (p.kind === 'team-atleast') { const d = dist(p.team === 0 ? b0 : b1); return 1 - d.slice(0, p.k).reduce((a, x) => a + x, 0); }
  const d0 = dist(b0), d1 = dist(b1);
  if (p.kind === 'nil-nil') return d0[0] * d1[0];
  let below = 0; // total ≥ k
  for (let i = 0; i < p.k; i++) for (let j = 0; i + j < p.k; j++) below += d0[i] * d1[j];
  return 1 - below;
}

/** the side bet on offer this period (deterministic per period); the house prices with the prior / naive rate */
export function propOffer(s: MatchState): Prop {
  const rng = new Rng((s.seed * 13 + s.period * 977 + 5) >>> 0);
  const kind = rng.pick<PropKind>(['team-atleast', 'team-atleast', 'nil-nil', 'total-atleast']);
  const team = rng.pick([0, 1] as const);
  const k = kind === 'team-atleast' ? rng.pick([1, 2]) : kind === 'total-atleast' ? rng.pick([2, 3, 4]) : 0;
  const p: Prop = { kind, team, k, odds: 1, text: L('', '') };
  const truthish = propProb(s, s.period, p);
  const edge = rng.pick([-0.2, -0.1, 0.08, 0.15, 0.25]);
  const raw = (1 + edge) / Math.max(0.02, truthish) - 1;
  const step = raw < 2 ? 0.05 : raw < 10 ? 0.25 : 1;
  p.odds = Math.max(0.05, Math.round(raw / step) * step);
  const tn = s.teamNames[team];
  p.text = kind === 'team-atleast' ? Lf('{0} score at least {1} next period', '{0} sonraki dönemde en az {1} gol atar', tn, k)
    : kind === 'nil-nil' ? L('No goals at all next period', 'Sonraki dönemde hiç gol olmaz')
      : Lf('At least {0} goals in total next period', 'Sonraki dönemde toplam en az {0} gol', k);
  return p;
}

export function propHappens(s: MatchState, period: number, p: Prop): boolean {
  const a = s.goals[0][period], b = s.goals[1][period];
  if (p.kind === 'team-atleast') return (p.team === 0 ? a : b) >= p.k;
  if (p.kind === 'nil-nil') return a + b === 0;
  return a + b >= p.k;
}

/** one period: your market on the product (traded by the counterparty), an optional side bet, then the period is played */
export function matchRound(s: MatchState, bid: number, ask: number, betStake: number): MatchState {
  const rng = new Rng((s.seed * 29 + s.period * 389 + 11) >>> 0);
  const fair = matchFair(s, s.period);
  const informed = rng.bool(s.cfg.informed);
  let est: number;
  if (informed) {
    // knows the true rates AND the coming period's goals
    const next = scoreAt(s, s.period + 1), r = s.cfg.periods - s.period - 1;
    est = (next[0] + s.lam[0] * r) * (next[1] + s.lam[1] * r);
  } else est = fair.mean + rng.normal(0, fair.sd * 0.7);
  const size = rng.int(1, 2), lim = s.cfg.limit;
  let trade = 0, price = 0;
  if (est > ask && s.pos > -lim) { trade = -Math.min(size, lim + s.pos); price = ask; }
  else if (est < bid && s.pos < lim) { trade = Math.min(size, lim - s.pos); price = bid; }
  const bets = [...s.bets];
  if (betStake > 0) {
    const prop = propOffer(s);
    const p = propProb(s, s.period, prop);
    const won = propHappens(s, s.period, prop);
    bets.push({ period: s.period, prop, stake: betStake, p, won, payoff: won ? betStake * prop.odds : -betStake });
  }
  const period = s.period + 1;
  return { ...s, period, pos: s.pos + trade, cash: s.cash - trade * price, logs: [...s.logs, { period: s.period, fair, bid, ask, trade, price, informed }], bets, done: period >= s.cfg.periods };
}

export function settleMatch(s: MatchState): { product: number; mmPnl: number; betPnl: number; pnl: number; edge: number; betEdge: number; midErr: number } {
  const sc = scoreAt(s, s.cfg.periods);
  const product = sc[0] * sc[1];
  const mmPnl = s.cash + s.pos * product;
  const betPnl = s.bets.reduce((a, b) => a + b.payoff, 0);
  const edge = s.logs.reduce((a, l) => a + (l.fair.mean - l.price) * l.trade, 0);
  const betEdge = s.bets.reduce((a, b) => a + b.stake * (b.p * (b.prop.odds + 1) - 1), 0);
  const midErr = s.logs.reduce((a, l) => a + Math.abs((l.bid + l.ask) / 2 - l.fair.mean) / Math.max(1, l.fair.sd), 0) / Math.max(1, s.logs.length);
  return { product, mmPnl, betPnl, pnl: mmPnl + betPnl, edge, betEdge, midErr };
}
