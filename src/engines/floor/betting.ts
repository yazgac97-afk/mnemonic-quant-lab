/**
 * Betting games (original designs): Kelly sizing on events with exact probabilities, and next-card
 * higher/lower betting against a house that prices from a fresh deck (card counting is the edge).
 */
import { Fraction } from '../../core/fraction';
import { Rng } from '../../core/rng';
import { L, Lf, type L as LT } from '../../i18n/core';
import { randomEvent, type Ev } from './events';

/* ------------------------------------------------------------------------------------------ Kelly */

export interface KellyLevel { level: number; rounds: number; twoSided: boolean; bets: number; note: LT }
export const KELLY_LEVELS: KellyLevel[] = [
  { level: 1, rounds: 10, twoSided: false, bets: 1, note: L('one bet per round, simple events', 'turda tek bahis, basit olaylar') },
  { level: 2, rounds: 10, twoSided: false, bets: 1, note: L('all event types', 'tüm olay türleri') },
  { level: 3, rounds: 12, twoSided: false, bets: 1, note: L('some bets have negative edge', 'bazı bahislerin avantajı negatif') },
  { level: 4, rounds: 12, twoSided: true, bets: 1, note: L('odds on both sides — pick the side', 'iki tarafa da oran — tarafı seçin') },
  { level: 5, rounds: 14, twoSided: true, bets: 1, note: L('thinner edges', 'daha ince avantajlar') },
  { level: 6, rounds: 14, twoSided: true, bets: 2, note: L('two independent bets per round', 'turda iki bağımsız bahis') },
  { level: 7, rounds: 16, twoSided: true, bets: 2, note: L('two bets, thin edges, longer game', 'iki bahis, ince avantaj, uzun oyun') },
];

/** odds quoted as "b to 1": a winning stake s returns s + b·s */
export interface Bet { ev: Ev; odds: number; side: 'for' | 'against'; oddsAgainst?: number }
export interface KellyRound { bets: Bet[] }

/** Kelly fraction for probability p at net odds b (0 when the edge is not positive) */
export function kellyFraction(p: number, b: number): number { return Math.max(0, (b * p - (1 - p)) / b); }
/** expected return per unit staked */
export function edgeOf(p: number, b: number): number { return p * (b + 1) - 1; }

function quoteOdds(rng: Rng, p: number, level: number): number {
  // fair net odds (1−p)/p, then shade by a random edge; rounded to a tidy number
  const edge = level <= 2 ? rng.pick([0.1, 0.15, 0.2, 0.3]) : level <= 4 ? rng.pick([-0.15, -0.05, 0.05, 0.1, 0.2]) : rng.pick([-0.1, -0.04, 0.03, 0.06, 0.1]);
  const b = ((1 + edge) / p) - 1;
  const step = b < 2 ? 0.05 : b < 10 ? 0.25 : 1;
  return Math.max(0.05, Math.round(b / step) * step);
}

export function kellyRounds(level: number, seed = Rng.freshSeed()): KellyRound[] {
  const cfg = KELLY_LEVELS[Math.max(0, Math.min(KELLY_LEVELS.length - 1, level - 1))];
  const rng = new Rng(seed);
  return Array.from({ length: cfg.rounds }, () => ({
    bets: Array.from({ length: cfg.bets }, () => {
      let ev = randomEvent(rng, level);
      while (ev.p.toNumber() < 0.04 || ev.p.toNumber() > 0.96) ev = randomEvent(rng, level);
      const p = ev.p.toNumber();
      return { ev, odds: quoteOdds(rng, p, level), side: 'for' as const, oddsAgainst: cfg.twoSided ? quoteOdds(rng, 1 - p, level) : undefined };
    }),
  }));
}

export interface KellyChoice { side: 'for' | 'against' | 'none'; stake: number }
export interface KellyOutcome { won: boolean; payoff: number; f: number; kelly: number; bestSide: 'for' | 'against' | 'none'; edgeTaken: number }

/** best side and its Kelly fraction */
export function bestKelly(b: Bet): { side: 'for' | 'against' | 'none'; f: number; edge: number } {
  const p = b.ev.p.toNumber();
  const fFor = kellyFraction(p, b.odds), eFor = edgeOf(p, b.odds);
  const fAg = b.oddsAgainst != null ? kellyFraction(1 - p, b.oddsAgainst) : 0, eAg = b.oddsAgainst != null ? edgeOf(1 - p, b.oddsAgainst) : -1;
  if (fFor <= 0 && fAg <= 0) return { side: 'none', f: 0, edge: 0 };
  return fFor >= fAg ? { side: 'for', f: fFor, edge: eFor } : { side: 'against', f: fAg, edge: eAg };
}

/** resolve one bet with a deterministic draw; `wealth` is the bankroll before the bet */
export function resolveBet(b: Bet, c: KellyChoice, wealth: number, u: number): KellyOutcome {
  const p = b.ev.p.toNumber();
  const happened = u < p;
  const best = bestKelly(b);
  if (c.side === 'none' || c.stake <= 0) return { won: false, payoff: 0, f: 0, kelly: best.f, bestSide: best.side, edgeTaken: 0 };
  const odds = c.side === 'for' ? b.odds : b.oddsAgainst!;
  const pw = c.side === 'for' ? p : 1 - p;
  const win = c.side === 'for' ? happened : !happened;
  const stake = Math.min(c.stake, wealth);
  return { won: win, payoff: win ? stake * odds : -stake, f: stake / wealth, kelly: best.f, bestSide: best.side, edgeTaken: stake * edgeOf(pw, odds) };
}

/** grade sizing: 1 at Kelly, 0 at zero or at twice Kelly (where expected log growth is ~0) */
export function sizingScore(f: number, kelly: number): number {
  if (kelly <= 0) return f <= 1e-9 ? 1 : 0;
  return Math.max(0, 1 - Math.abs(f - kelly) / kelly);
}

export function expectedLogGrowth(p: number, b: number, f: number): number {
  if (f >= 1) return -Infinity;
  return p * Math.log(1 + f * b) + (1 - p) * Math.log(1 - f);
}

/* -------------------------------------------------------------------------------------- next card */

export interface NCLevel { level: number; suits: number; draws: number; margin: number; note: LT }
export const NC_LEVELS: NCLevel[] = [
  { level: 1, suits: 1, draws: 10, margin: 0.04, note: L('13-card deck (one suit), 10 draws', '13 kartlık deste (tek takım), 10 çekiliş') },
  { level: 2, suits: 1, draws: 12, margin: 0.04, note: L('one suit, 12 draws', 'tek takım, 12 çekiliş') },
  { level: 3, suits: 2, draws: 16, margin: 0.04, note: L('26-card deck, 16 draws', '26 kartlık deste, 16 çekiliş') },
  { level: 4, suits: 2, draws: 20, margin: 0.03, note: L('26 cards, 20 draws', '26 kart, 20 çekiliş') },
  { level: 5, suits: 4, draws: 25, margin: 0.03, note: L('full deck, 25 draws', 'tam deste, 25 çekiliş') },
  { level: 6, suits: 4, draws: 35, margin: 0.02, note: L('full deck, 35 draws, thinner margin', 'tam deste, 35 çekiliş, ince marj') },
];
/** ranks 2..14 (ace high) */
export interface NCState { cfg: NCLevel; deck: number[]; i: number; wealth: number; log: NCLog[] }
export interface NCLog { card: number; next: number; choice: 'higher' | 'lower' | 'pass'; stake: number; oddsH: number; oddsL: number; pH: Fraction; pL: Fraction; payoff: number; bestEV: number; chosenEV: number }

export function createNC(level: number, seed = Rng.freshSeed()): NCState {
  const cfg = NC_LEVELS[Math.max(0, Math.min(NC_LEVELS.length - 1, level - 1))];
  const rng = new Rng(seed);
  const deck: number[] = [];
  for (let s = 0; s < cfg.suits; s++) for (let r = 2; r <= 14; r++) deck.push(r);
  return { cfg, deck: rng.shuffle(deck).slice(0, cfg.draws + 1), i: 0, wealth: 1000, log: [] };
}

function fullDeckCounts(cfg: NCLevel): Map<number, number> { const m = new Map<number, number>(); for (let r = 2; r <= 14; r++) m.set(r, cfg.suits); return m; }

/** exact probabilities given the cards already seen (the current card included) */
export function ncProbs(s: NCState): { pH: Fraction; pL: Fraction; pT: Fraction; remaining: number } {
  const counts = fullDeckCounts(s.cfg);
  for (let j = 0; j <= s.i; j++) counts.set(s.deck[j], counts.get(s.deck[j])! - 1);
  const cur = s.deck[s.i];
  let h = 0, l = 0, t = 0, n = 0;
  for (const [r, c] of counts) { n += c; if (r > cur) h += c; else if (r < cur) l += c; else t += c; }
  return { pH: new Fraction(h, n), pL: new Fraction(l, n), pT: new Fraction(t, n), remaining: n };
}

/** the house prices from a fresh deck minus only the current card (it does not count), less a margin */
export function ncOdds(s: NCState): { oddsH: number; oddsL: number } {
  const cur = s.deck[s.i];
  const per = s.cfg.suits, n = 13 * per - 1;
  const h = (14 - cur) * per, l = (cur - 2) * per;
  const dec = (k: number) => (k <= 0 ? 0 : Math.max(0.01, Math.floor(((n / k) * (1 - s.cfg.margin) - 1) * 100) / 100));
  return { oddsH: dec(h), oddsL: dec(l) };
}

export function ncStep(s: NCState, choice: 'higher' | 'lower' | 'pass', stake: number): NCState {
  const { pH, pL } = ncProbs(s);
  const { oddsH, oddsL } = ncOdds(s);
  const cur = s.deck[s.i], next = s.deck[s.i + 1];
  const evH = oddsH > 0 ? pH.toNumber() * (oddsH + 1) - 1 : -1, evL = oddsL > 0 ? pL.toNumber() * (oddsL + 1) - 1 : -1;
  const st = choice === 'pass' ? 0 : Math.max(0, Math.min(stake, s.wealth));
  const win = (choice === 'higher' && next > cur) || (choice === 'lower' && next < cur);
  const odds = choice === 'higher' ? oddsH : oddsL;
  const payoff = st === 0 ? 0 : win ? st * odds : -st;
  const chosenEV = choice === 'pass' || st === 0 ? 0 : choice === 'higher' ? evH : evL;
  return { ...s, i: s.i + 1, wealth: s.wealth + payoff, log: [...s.log, { card: cur, next, choice: st === 0 ? 'pass' : choice, stake: st, oddsH, oddsL, pH, pL, payoff, bestEV: Math.max(0, evH, evL), chosenEV }] };
}
export const ncDone = (s: NCState) => s.i >= s.deck.length - 1 || s.wealth <= 0;
export const rankLabel = (r: number) => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' } as Record<number, string>)[r] ?? String(r);

export function ncDecisionScore(s: NCState): number {
  if (!s.log.length) return 0;
  // a decision is right when it takes the best positive-EV side, or passes when neither side is positive
  const ok = s.log.filter((l) => (l.bestEV <= 0 ? l.choice === 'pass' : Math.abs(l.chosenEV - l.bestEV) < 1e-9 && l.choice !== 'pass')).length;
  return ok / s.log.length;
}

export const KELLY_NOTE = Lf('Odds are quoted “b to 1”: a winning stake s pays s × b on top of the stake.', 'Oranlar “b’ye 1” verilir: kazanan s bahis, bahsin üstüne s × b öder.');
