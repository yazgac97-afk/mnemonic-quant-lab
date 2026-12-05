/**
 * Live total market (original design): a simulated basketball-style game. Each possession scores 0, 2 or
 * 3 points. You make a market on the FINAL TOTAL before the game and after quarters 1–3; a counterparty
 * trades against you. At higher levels the scoring rate is unknown and must be learned from the play
 * (normal–normal Bayesian update on points per possession).
 */
import { Rng } from '../../core/rng';
import { L, type L as LT } from '../../i18n/core';

export interface LiveLevel { level: number; possPerQ: number; knownRate: boolean; informed: number; spreadFactor: number; limit: number; note: LT }
export const LIVE_LEVELS: LiveLevel[] = [
  { level: 1, possPerQ: 10, knownRate: true, informed: 0, spreadFactor: 1.0, limit: 5, note: L('scoring rate known, 10 possessions per team per quarter', 'skor oranı biliniyor, çeyrek başına takım başına 10 hücum') },
  { level: 2, possPerQ: 15, knownRate: true, informed: 0.2, spreadFactor: 0.9, limit: 5, note: L('15 possessions, some informed flow', '15 hücum, kısmen bilgili akış') },
  { level: 3, possPerQ: 15, knownRate: false, informed: 0.2, spreadFactor: 0.9, limit: 6, note: L('rate unknown — learn it from the play', 'oran bilinmiyor — oyundan öğrenin') },
  { level: 4, possPerQ: 20, knownRate: false, informed: 0.35, spreadFactor: 0.8, limit: 8, note: L('20 possessions, more informed flow', '20 hücum, daha bilgili akış') },
  { level: 5, possPerQ: 25, knownRate: false, informed: 0.5, spreadFactor: 0.7, limit: 10, note: L('25 possessions, half the flow informed', '25 hücum, akışın yarısı bilgili') },
];

/** points-per-possession distribution with mean mu: P(3) fixed share, P(2) solved, rest 0 */
export function pppDist(mu: number): { p0: number; p2: number; p3: number } {
  const p3 = 0.12;
  const p2 = Math.max(0, (mu - 3 * p3) / 2);
  return { p0: 1 - p2 - p3, p2, p3 };
}
export function pppVar(mu: number): number { const d = pppDist(mu); return 4 * d.p2 + 9 * d.p3 - mu * mu; }

export const PRIOR_MEAN = 1.05;
export const PRIOR_SD = 0.1;

export interface LiveState {
  seed: number; cfg: LiveLevel;
  mu: [number, number]; // true rates (hidden at levels ≥ 3)
  quarters: { home: number[]; away: number[] }[]; // points per possession, per quarter
  q: number; // quarters completed (0..4)
  pos: number; cash: number; logs: LiveLog[]; done: boolean;
}
export interface LiveLog { q: number; fair: { mean: number; sd: number }; bid: number; ask: number; trade: number; price: number; informed: boolean }

export function createLive(level: number, seed = Rng.freshSeed()): LiveState {
  const cfg = LIVE_LEVELS[Math.max(0, Math.min(LIVE_LEVELS.length - 1, level - 1))];
  const rng = new Rng(seed);
  const mu: [number, number] = cfg.knownRate ? [PRIOR_MEAN, PRIOR_MEAN] : [rng.normal(PRIOR_MEAN, PRIOR_SD), rng.normal(PRIOR_MEAN, PRIOR_SD)].map((x) => Math.min(1.35, Math.max(0.8, x))) as [number, number];
  const play = (m: number) => { const d = pppDist(m); const u = rng.next(); return u < d.p3 ? 3 : u < d.p3 + d.p2 ? 2 : 0; };
  const quarters = Array.from({ length: 4 }, () => ({ home: Array.from({ length: cfg.possPerQ }, () => play(mu[0])), away: Array.from({ length: cfg.possPerQ }, () => play(mu[1])) }));
  return { seed, cfg, mu, quarters, q: 0, pos: 0, cash: 0, logs: [], done: false };
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export function scoreAfter(s: LiveState, q: number): { home: number; away: number } {
  const qs = s.quarters.slice(0, q);
  return { home: sum(qs.map((x) => sum(x.home))), away: sum(qs.map((x) => sum(x.away))) };
}

/** posterior on one team's rate after n possessions totalling x points */
export function posterior(n: number, x: number): { mean: number; sd: number } {
  const s2 = pppVar(PRIOR_MEAN);
  const prec = 1 / PRIOR_SD ** 2 + n / s2;
  return { mean: (PRIOR_MEAN / PRIOR_SD ** 2 + x / s2) / prec, sd: Math.sqrt(1 / prec) };
}

/** fair value of the final total after q quarters; `oracle` uses the true rates */
export function liveFair(s: LiveState, q: number, oracle = false): { mean: number; sd: number } {
  const sc = scoreAfter(s, q);
  const done = q * s.cfg.possPerQ, rem = (4 - q) * s.cfg.possPerQ;
  let mean = sc.home + sc.away, v = 0;
  ([['home', 0], ['away', 1]] as const).forEach(([side, i]) => {
    const x = side === 'home' ? sc.home : sc.away;
    const r = oracle || s.cfg.knownRate ? { mean: s.mu[i], sd: 0 } : posterior(done, x);
    mean += rem * r.mean;
    v += rem * pppVar(r.mean) + rem * rem * r.sd * r.sd;
  });
  return { mean, sd: Math.sqrt(v) };
}

export function liveMaxSpread(s: LiveState): number { return Math.max(2, Math.round(liveFair(s, 0).sd * s.cfg.spreadFactor)); }

export function liveRound(s: LiveState, bid: number, ask: number): LiveState {
  const rng = new Rng((s.seed * 17 + s.q * 101 + 3) >>> 0);
  const fair = liveFair(s, s.q);
  const informed = rng.bool(s.cfg.informed);
  const nextSc = scoreAfter(s, s.q + 1);
  // informed flow knows the true rates AND how the coming quarter will go
  const est = informed ? nextSc.home + nextSc.away + (3 - s.q) * s.cfg.possPerQ * (s.mu[0] + s.mu[1]) : fair.mean + rng.normal(0, fair.sd * 0.7);
  const size = rng.int(1, 2);
  let trade = 0, price = 0;
  const lim = s.cfg.limit;
  if (est > ask && s.pos > -lim) { trade = -Math.min(size, lim + s.pos); price = ask; }
  else if (est < bid && s.pos < lim) { trade = Math.min(size, lim - s.pos); price = bid; }
  const q = s.q + 1;
  return { ...s, q, pos: s.pos + trade, cash: s.cash - trade * price, logs: [...s.logs, { q: s.q, fair, bid, ask, trade, price, informed }], done: q >= 4 };
}

export function settleLive(s: LiveState): { total: number; pnl: number; edge: number; midErr: number } {
  const f = scoreAfter(s, 4);
  const total = f.home + f.away;
  const pnl = s.cash + s.pos * total;
  const edge = s.logs.reduce((a, l) => a + (l.fair.mean - l.price) * l.trade, 0);
  const midErr = s.logs.reduce((a, l) => a + Math.abs((l.bid + l.ask) / 2 - l.fair.mean) / Math.max(1, l.fair.sd), 0) / Math.max(1, s.logs.length);
  return { total, pnl, edge, midErr };
}
