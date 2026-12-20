/**
 * Engines behind the gambling trainers and the bankroll simulator.
 * - Blackjack: the answer key is Bollman's basic-strategy table (math.ts, 6 decks, S17, no DAS, no surrender);
 *   the expected value of each action is computed exactly for an infinite deck under the same rules, with the
 *   dealer's hole card checked for blackjack first (decisions only matter when the dealer has no natural).
 * - Poker: random Hold'em flop situations with a draw; outs are counted by trying every unseen card.
 * - Bankroll: Monte Carlo paths of repeated bets (labelled as simulation) next to the closed-form numbers.
 */
import { Rng } from '../../core/rng';
import { BJ_P, basicStrategy, pHit, potOddsEquity, type BJAction } from './math';

// ───────────────────────── Blackjack ─────────────────────────
export type DealerFinal = { 17: number; 18: number; 19: number; 20: number; 21: number; bust: number };

const dealerCache = new Map<string, DealerFinal>();
/** Dealer final totals given the upcard, conditioned on the dealer NOT having blackjack (hole card checked). */
export function dealerNoBJ(up: number, h17 = false): DealerFinal {
  const key = `${up}:${h17 ? 1 : 0}`;
  const hit = dealerCache.get(key);
  if (hit) return hit;
  const out: DealerFinal = { 17: 0, 18: 0, 19: 0, 20: 0, 21: 0, bust: 0 };
  const go = (tot: number, ace: boolean, w: number) => {
    const soft = ace && tot + 10 <= 21;
    const t = soft ? tot + 10 : tot;
    if (t > 21) { out.bust += w; return; }
    if (t >= 17 && !(h17 && t === 17 && soft)) { out[t as 17] += w; return; }
    for (let v = 1; v <= 10; v++) go(tot + v, ace || v === 1, w * BJ_P(v));
  };
  // hole card: a ten under an ace (or an ace under a ten) would be blackjack, so it is excluded and the rest renormalised
  const banned = up === 1 ? 10 : up === 10 ? 1 : 0;
  const norm = 1 - (banned ? BJ_P(banned) : 0);
  for (let v = 1; v <= 10; v++) if (v !== banned) go(up + v, up === 1 || v === 1, BJ_P(v) / norm);
  dealerCache.set(key, out);
  return out;
}

/** EV of standing on `total` (per unit bet). */
export function standEV(total: number, d: DealerFinal): number {
  if (total > 21) return -1;
  let ev = d.bust;
  for (const k of [17, 18, 19, 20, 21] as const) ev += k < total ? d[k] : k > total ? -d[k] : 0;
  return ev;
}

/** Best EV of a hand that may still hit or stand (no double): total counts aces as 1, `ace` = holds an ace. */
function playEV(tot: number, ace: boolean, d: DealerFinal, memo: Map<string, number>): number {
  const soft = ace && tot + 10 <= 21;
  const t = soft ? tot + 10 : tot;
  if (t > 21) return -1;
  const k = `${tot}:${ace ? 1 : 0}`;
  const m = memo.get(k);
  if (m != null) return m;
  const s = standEV(t, d);
  let h = 0;
  for (let v = 1; v <= 10; v++) h += BJ_P(v) * playEV(tot + v, ace || v === 1, d, memo);
  const r = Math.max(s, h);
  memo.set(k, r);
  return r;
}
function hitEV(tot: number, ace: boolean, d: DealerFinal, memo: Map<string, number>): number {
  let h = 0;
  for (let v = 1; v <= 10; v++) h += BJ_P(v) * playEV(tot + v, ace || v === 1, d, memo);
  return h;
}
function doubleEV(tot: number, ace: boolean, d: DealerFinal): number {
  let e = 0;
  for (let v = 1; v <= 10; v++) {
    const t2 = tot + v, a2 = ace || v === 1;
    e += BJ_P(v) * standEV(a2 && t2 + 10 <= 21 ? t2 + 10 : t2, d);
  }
  return 2 * e;
}
const hard = (tot: number, ace: boolean) => (ace && tot + 10 <= 21 ? tot + 10 : tot);

export interface BJEvs { Hit: number; Stand: number; Double: number; Split?: number }
/** Exact infinite-deck EV of every allowed action on the first two cards (1 = ace, 10 = ten-count). */
export function bjEVs(c1: number, c2: number, up: number, h17 = false): BJEvs {
  const d = dealerNoBJ(up, h17);
  const memo = new Map<string, number>();
  const tot = c1 + c2, ace = c1 === 1 || c2 === 1;
  const r: BJEvs = { Hit: hitEV(tot, ace, d, memo), Stand: standEV(hard(tot, ace), d), Double: doubleEV(tot, ace, d) };
  if (c1 === c2) {
    // each split hand starts with one card; no resplit, no double after split (as in the table), split aces get one card
    let one = 0;
    for (let v = 1; v <= 10; v++) {
      const t2 = c1 + v, a2 = c1 === 1 || v === 1;
      one += BJ_P(v) * (c1 === 1 ? standEV(hard(t2, a2), d) : Math.max(standEV(hard(t2, a2), d), hitEV(t2, a2, d, memo)));
    }
    r.Split = 2 * one;
  }
  return r;
}

export type BJMode = 'all' | 'hard' | 'soft' | 'pairs';
export interface BJHand { c1: number; c2: number; up: number; key: BJAction; evs: BJEvs; kind: 'hard' | 'soft' | 'pair' }
const drawV = (rng: Rng) => Math.min(10, rng.int(1, 13));
/** A random first-two-card decision (no player blackjack), drawn as from an infinite deck. */
export function dealBJ(rng: Rng, mode: BJMode = 'all', h17 = false): BJHand {
  for (;;) {
    const c1 = drawV(rng), c2 = drawV(rng), up = drawV(rng);
    if ((c1 === 1 && c2 === 10) || (c1 === 10 && c2 === 1)) continue;
    const kind = c1 === c2 ? 'pair' : c1 === 1 || c2 === 1 ? 'soft' : 'hard';
    if (mode === 'hard' && kind !== 'hard') continue;
    if (mode === 'soft' && kind !== 'soft') continue;
    if (mode === 'pairs' && kind !== 'pair') continue;
    // trivial hard totals (≤ 8 or ≥ 17) appear less often so practice time goes to real decisions
    if (kind === 'hard' && (c1 + c2 <= 8 || c1 + c2 >= 17) && rng.next() < 0.7) continue;
    return { c1, c2, up, key: basicStrategy(c1, c2, up), evs: bjEVs(c1, c2, up, h17), kind };
  }
}
export const cardLabel = (v: number) => (v === 1 ? 'A' : v === 10 ? '10' : String(v));

// ───────────────────────── Poker outs ─────────────────────────
/** Cards 0..51: rank = c % 13 (0 = deuce … 12 = ace), suit = ⌊c / 13⌋. */
export const RANKS = '23456789TJQKA';
export const SUITS = ['♠', '♥', '♦', '♣'];
export const pcard = (c: number) => `${RANKS[c % 13]}${SUITS[Math.floor(c / 13)]}`;

/** Hand class good enough for draws: 4 = straight, 5 = flush, 6 = full house, 7 = quads, 8 = straight flush; 0 below a straight. */
export function drawClass(cards: number[]): number {
  const rc = new Array(13).fill(0), sc = [0, 0, 0, 0];
  for (const c of cards) { rc[c % 13]++; sc[Math.floor(c / 13)]++; }
  const straightIn = (ranks: Set<number>) => {
    for (let hi = 12; hi >= 3; hi--) {
      let ok = true;
      for (let k = 0; k < 5; k++) { const r = hi - k; if (!ranks.has(r < 0 ? 12 : r === -1 ? 12 : r)) { ok = false; break; } }
      if (ok) return true;
    }
    return ranks.has(12) && ranks.has(0) && ranks.has(1) && ranks.has(2) && ranks.has(3); // wheel A-2-3-4-5
  };
  const fs = sc.findIndex((n) => n >= 5);
  if (fs >= 0 && straightIn(new Set(cards.filter((c) => Math.floor(c / 13) === fs).map((c) => c % 13)))) return 8;
  const counts = rc.filter((n) => n > 0).sort((a, b) => b - a);
  if (counts[0] >= 4) return 7;
  if (counts[0] >= 3 && counts[1] >= 2) return 6;
  if (fs >= 0) return 5;
  if (straightIn(new Set(cards.map((c) => c % 13)))) return 4;
  return 0;
}

export type DrawKind = 'flush' | 'oesd' | 'gutshot' | 'combo' | 'other';
export interface PokerSpot { hole: [number, number]; board: number[]; outs: number[]; kind: DrawKind; pot: number; bet: number }

/** Unseen cards that give a straight or better (straight, flush, full house, quads, straight flush). */
export function countOuts(hole: number[], board: number[]): number[] {
  const seen = new Set([...hole, ...board]);
  const now = drawClass([...hole, ...board]);
  const outs: number[] = [];
  for (let c = 0; c < 52; c++) if (!seen.has(c) && drawClass([...hole, ...board, c]) > Math.max(3, now)) outs.push(c);
  return outs;
}

function kindOf(hole: number[], board: number[], outs: number[]): DrawKind {
  const all = [...hole, ...board];
  const sc = [0, 0, 0, 0];
  for (const c of all) sc[Math.floor(c / 13)]++;
  const fd = sc.some((n) => n === 4);
  const flushOuts = fd ? outs.filter((c) => sc[Math.floor(c / 13)] === 4).length : 0;
  const straightOuts = outs.length - flushOuts;
  const sRanks = new Set(outs.filter((c) => !fd || sc[Math.floor(c / 13)] !== 4).map((c) => c % 13)).size;
  if (fd && straightOuts > 0) return 'combo';
  if (fd) return 'flush';
  if (sRanks >= 2) return 'oesd';
  if (sRanks === 1) return 'gutshot';
  return 'other';
}

/** A flop (or turn) spot where hero has a straight or flush draw and no straight yet. */
export function dealPoker(rng: Rng, street: 'flop' | 'turn' = 'flop'): PokerSpot {
  for (let tries = 0; tries < 5000; tries++) {
    const deck = rng.shuffle(Array.from({ length: 52 }, (_, i) => i));
    const hole: [number, number] = [deck[0], deck[1]];
    const board = deck.slice(2, street === 'flop' ? 5 : 6);
    if (drawClass([...hole, ...board]) >= 4) continue;
    const outs = countOuts(hole, board);
    if (outs.length < 4 || outs.length > 15) continue;
    const kind = kindOf(hole, board, outs);
    if (kind === 'other') continue;
    const pot = 10 * rng.int(4, 30);
    const bet = 5 * rng.int(2, Math.max(3, Math.floor(pot / 5)));
    return { hole, board, outs, kind, pot, bet };
  }
  throw new Error('no draw found');
}

/** Probability that at least one out arrives: flop with two cards to come, or exactly the next card. */
/** one engine for every screen: the same helpers as the question bank (engines/gamble/math) */
export const pByRiver = (outs: number) => pHit(outs, 47, 2);
export const pNext = (outs: number, unseen: number) => pHit(outs, unseen, 1);
/** Share of the final pot you must win for a call to break even: call / (pot + bet + call). */
export const potOddsNeed = (pot: number, bet: number) => potOddsEquity(pot, bet);

// ───────────────────────── Bankroll ─────────────────────────
/** One bet: each outcome has a probability and a net result in units of the stake (+35, +1, 0, −1 …). */
export interface BetSpec { outcomes: { p: number; x: number }[] }
export const betEV = (b: BetSpec) => b.outcomes.reduce((a, o) => a + o.p * o.x, 0);
export const betSD = (b: BetSpec) => { const m = betEV(b); return Math.sqrt(b.outcomes.reduce((a, o) => a + o.p * (o.x - m) ** 2, 0)); };
/** Kelly fraction for a bet that wins `b` units with probability p and otherwise loses the stake: (bp − q)/b (≤ 0 → do not bet). */
export const kellyBinary = (p: number, b: number) => (b * p - (1 - p)) / b;
/** Infinite-horizon ruin probability for flat even-money bets of 1 unit starting with `units`: (q/p)^units if p > ½, else 1. */
export const ruinEvenMoney = (p: number, units: number) => (p > 0.5 ? ((1 - p) / p) ** units : 1);

export interface SimParams { bet: BetSpec; bankroll: number; rounds: number; paths: number; sizing: 'flat' | 'fraction'; stake: number; seed: number }
export interface SimResult {
  pRuin: number; ruinSE: number; pAhead: number; meanFinal: number; medianFinal: number;
  /** per checkpoint: 10th, 50th, 90th percentile bankroll */
  bands: { step: number; p10: number; p50: number; p90: number }[];
  /** a few sample paths at the checkpoints */
  samples: number[][];
}
/**
 * Monte Carlo of repeated bets. flat: `stake` units every round; fraction: `stake` × current bankroll (min 1 unit).
 * A path is ruined when the bankroll cannot cover the minimum bet of 1 unit.
 */
export function simulateBankroll(p: SimParams): SimResult {
  const rng = new Rng(p.seed);
  const cps = Math.min(60, p.rounds);
  const at = Array.from({ length: cps + 1 }, (_, i) => Math.round((i * p.rounds) / cps));
  const cols: number[][] = at.map(() => []);
  const samples: number[][] = [];
  const cum: number[] = [];
  let acc = 0;
  for (const o of p.bet.outcomes) { acc += o.p; cum.push(acc); }
  let ruined = 0, ahead = 0;
  const finals: number[] = [];
  for (let k = 0; k < p.paths; k++) {
    let b = p.bankroll, ci = 0, dead = false;
    const path: number[] = [];
    for (let r = 0; r <= p.rounds; r++) {
      if (r === at[ci]) { cols[ci].push(b); if (k < 6) path.push(b); ci++; }
      if (r === p.rounds) break;
      if (!dead) {
        const stake = p.sizing === 'flat' ? p.stake : Math.max(1, p.stake * b);
        if (b < 1 || stake > b) { dead = true; continue; }
        const u = rng.next();
        let j = cum.findIndex((c) => u < c);
        if (j < 0) j = cum.length - 1;
        b += stake * p.bet.outcomes[j].x;
        if (b < 1) { b = Math.max(0, b); dead = true; }
      }
    }
    if (dead) ruined++;
    if (b > p.bankroll) ahead++;
    finals.push(b);
    if (k < 6) samples.push(path);
  }
  const q = (xs: number[], f: number) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; };
  const pr = ruined / p.paths;
  return {
    pRuin: pr, ruinSE: Math.sqrt((pr * (1 - pr)) / p.paths), pAhead: ahead / p.paths,
    meanFinal: finals.reduce((a, b) => a + b, 0) / finals.length, medianFinal: q(finals, 0.5),
    bands: at.map((step, i) => ({ step, p10: q(cols[i], 0.1), p50: q(cols[i], 0.5), p90: q(cols[i], 0.9) })),
    samples,
  };
}
