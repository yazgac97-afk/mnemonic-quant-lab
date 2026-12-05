/**
 * Card table against bots (original design): every player holds one private card, community cards are
 * turned over round by round, and the market settles on the sum of ALL cards (private + community).
 * Bots quote around their own conditional expectation, so their quotes leak their cards — reading the
 * table is the skill. Higher levels add bot noise and a wider deck of possibilities.
 */
import { Rng } from '../../core/rng';
import { L, type L as LT } from '../../i18n/core';
import { cardLabel, makeDeck, type Card } from './reveal';

export interface TableLevel { level: number; bots: number; community: number; noise: number; width: number; limit: number; note: LT }
export const TABLE_LEVELS: TableLevel[] = [
  { level: 1, bots: 2, community: 2, noise: 0, width: 4, limit: 4, note: L('2 bots, honest quotes', '2 bot, dürüst kotalar') },
  { level: 2, bots: 3, community: 2, noise: 0, width: 4, limit: 5, note: L('3 bots, honest quotes', '3 bot, dürüst kotalar') },
  { level: 3, bots: 3, community: 3, noise: 0, width: 3, limit: 5, note: L('3 community cards', '3 ortak kart') },
  { level: 4, bots: 4, community: 3, noise: 0.5, width: 3, limit: 6, note: L('4 bots, slight noise', '4 bot, hafif gürültü') },
  { level: 5, bots: 4, community: 3, noise: 1, width: 3, limit: 6, note: L('noisier bots', 'daha gürültülü botlar') },
  { level: 6, bots: 4, community: 4, noise: 1, width: 2, limit: 8, note: L('4 community cards, tighter quotes', '4 ortak kart, dar kotalar') },
  { level: 7, bots: 5, community: 4, noise: 1.5, width: 2, limit: 8, note: L('5 bots', '5 bot') },
  { level: 8, bots: 5, community: 4, noise: 2, width: 2, limit: 10, note: L('bots bluff more', 'botlar daha çok blöf yapar') },
];

export interface Bot { name: string; card: Card; noise: number[] }
export interface Quote { bid: number; ask: number }
export interface TableTrade { round: number; with: string; size: number; price: number; by: 'you' | 'bot' }
export interface TableState {
  seed: number; cfg: TableLevel; you: Card; bots: Bot[]; community: Card[];
  round: number; // = number of community cards revealed
  pos: number; cash: number; trades: TableTrade[]; done: boolean; settle: number;
  yourQuotes: (Quote | null)[];
  /** expectation with every private card known, per round (the grading benchmark) */
  evs: number[];
}

const NAMES = ['Ada', 'Bora', 'Cem', 'Deniz', 'Ece'];
export const DECK_TOTAL = makeDeck(13).reduce((a, c) => a + c.rank, 0); // 364

export function createTable(level: number, seed = Rng.freshSeed()): TableState {
  const cfg = TABLE_LEVELS[Math.max(0, Math.min(TABLE_LEVELS.length - 1, level - 1))];
  const rng = new Rng(seed);
  const deck = rng.shuffle(makeDeck(13));
  const you = deck[0];
  const bots: Bot[] = Array.from({ length: cfg.bots }, (_, i) => ({
    name: NAMES[i], card: deck[1 + i],
    noise: Array.from({ length: cfg.community + 1 }, () => Math.round(rng.normal(0, cfg.noise) * 2) / 2),
  }));
  const community = deck.slice(1 + cfg.bots, 1 + cfg.bots + cfg.community);
  const settle = you.rank + bots.reduce((a, b) => a + b.card.rank, 0) + community.reduce((a, c) => a + c.rank, 0);
  return { seed, cfg, you, bots, community, round: 0, pos: 0, cash: 0, trades: [], done: false, settle, yourQuotes: [], evs: [] };
}

const players = (s: TableState) => 1 + s.cfg.bots;
const totalCards = (s: TableState) => players(s) + s.cfg.community;

/** expectation of the total given one private card and r revealed community cards */
export function condEV(own: number, revealed: number[], total: number): number {
  const seen = 1 + revealed.length;
  const unknown = total - seen;
  const rest = (DECK_TOTAL - own - revealed.reduce((a, b) => a + b, 0)) / (52 - seen);
  return own + revealed.reduce((a, b) => a + b, 0) + unknown * rest;
}

export function revealedRanks(s: TableState): number[] { return s.community.slice(0, s.round).map((c) => c.rank); }

/** a bot's market this round: its own expectation (plus noise), rounded to 0.5, fixed width */
export function botQuote(s: TableState, b: Bot): Quote {
  const ev = condEV(b.card.rank, revealedRanks(s), totalCards(s)) + b.noise[s.round];
  const mid = Math.round(ev * 2) / 2;
  return { bid: mid - s.cfg.width / 2, ask: mid + s.cfg.width / 2 };
}

/** invert an honest quote back to the bot's card (exact when the bot has no noise) */
export function impliedCard(s: TableState, q: Quote): number {
  const R = revealedRanks(s);
  const sumR = R.reduce((a, b) => a + b, 0);
  const seen = 1 + R.length;
  const u = totalCards(s) - seen;
  const mid = (q.bid + q.ask) / 2;
  const k = u / (52 - seen);
  return (mid - sumR - k * (DECK_TOTAL - sumR)) / (1 - k);
}

/** the best expectation available to you: your card, revealed cards and every bot card read from its quote */
export function fullInfoEV(s: TableState): { mean: number; inferred: number[] } {
  const inferred = s.bots.map((b) => Math.max(1, Math.min(13, Math.round(impliedCard(s, botQuote(s, b))))));
  const R = revealedRanks(s);
  const known = s.you.rank + inferred.reduce((a, b) => a + b, 0) + R.reduce((a, b) => a + b, 0);
  const seenN = 1 + s.cfg.bots + R.length;
  const rest = (DECK_TOTAL - known) / (52 - seenN);
  return { mean: known + (s.cfg.community - R.length) * rest, inferred };
}

/** expectation with every private card known (what a perfect reader of honest quotes would know) */
export function trueEV(s: TableState): number {
  const R = revealedRanks(s);
  const known = s.you.rank + s.bots.reduce((a, b) => a + b.card.rank, 0) + R.reduce((a, b) => a + b, 0);
  const seenN = 1 + s.cfg.bots + R.length;
  return known + (s.cfg.community - R.length) * ((DECK_TOTAL - known) / (52 - seenN));
}

/** the honest expectation using only your own information */
export function yourEV(s: TableState): number { return condEV(s.you.rank, revealedRanks(s), totalCards(s)); }

export type TakeAction = { bot: number; side: 'buy' | 'sell' };

/**
 * One round: you may take any bot's market (1 lot each), and you post your own market which each bot
 * hits or lifts (1 lot) when its expectation lies outside it. Then the next community card is revealed.
 */
export function playRound(s: TableState, takes: TakeAction[], your: Quote | null): TableState {
  const trades: TableTrade[] = [];
  let pos = s.pos, cash = s.cash;
  const lim = s.cfg.limit;
  for (const t of takes) {
    const q = botQuote(s, s.bots[t.bot]);
    if (t.side === 'buy' && pos < lim) { pos++; cash -= q.ask; trades.push({ round: s.round, with: s.bots[t.bot].name, size: 1, price: q.ask, by: 'you' }); }
    if (t.side === 'sell' && pos > -lim) { pos--; cash += q.bid; trades.push({ round: s.round, with: s.bots[t.bot].name, size: -1, price: q.bid, by: 'you' }); }
  }
  if (your && your.bid < your.ask) {
    for (const b of s.bots) {
      const ev = condEV(b.card.rank, revealedRanks(s), totalCards(s)) + b.noise[s.round];
      if (ev > your.ask && pos > -lim) { pos--; cash += your.ask; trades.push({ round: s.round, with: b.name, size: -1, price: your.ask, by: 'bot' }); }
      else if (ev < your.bid && pos < lim) { pos++; cash -= your.bid; trades.push({ round: s.round, with: b.name, size: 1, price: your.bid, by: 'bot' }); }
    }
  }
  const round = s.round + 1;
  return { ...s, pos, cash, trades: [...s.trades, ...trades], round, done: round > s.cfg.community, yourQuotes: [...s.yourQuotes, your], evs: [...s.evs, trueEV(s)] };
}

export interface TableResult { pnl: number; trades: number; tradeEdge: number; quoteErr: number }
/** edge of each trade measured against the full-information expectation at that round */
export function settleTable(s: TableState): TableResult {
  const evByRound = s.evs;
  const pnl = s.cash + s.pos * s.settle;
  const tradeEdge = s.trades.reduce((a, t) => a + (evByRound[t.round] - t.price) * t.size, 0);
  const qs = s.yourQuotes.map((q, r) => (q ? Math.abs((q.bid + q.ask) / 2 - evByRound[r]) : null)).filter((x): x is number => x != null);
  return { pnl, trades: s.trades.length, tradeEdge, quoteErr: qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : 0 };
}

export function nextTableLevel(level: number, r: TableResult): number {
  if (r.tradeEdge > 0 && r.quoteErr <= 3) return Math.min(TABLE_LEVELS.length, level + 1);
  if (r.tradeEdge < 0) return Math.max(1, level - 1);
  return level;
}

export const yourCardLabel = (s: TableState) => cardLabel(s.you);
