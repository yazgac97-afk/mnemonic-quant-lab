/**
 * Hidden-information markets (original designs): a settlement value made of hidden cards and/or dice is
 * revealed item by item. Each round the player either makes a two-sided market (a counterparty trades
 * against it) or takes a counterparty's market. Fair values are computed exactly from the remaining
 * distribution, so the coach can grade every quote and every decision.
 */
import { Rng } from '../../core/rng';
import { L, Lf, type L as LT } from '../../i18n/core';

export type ItemKind = 'card' | 'die' | 'a' | 'b';
export interface Item { kind: ItemKind; value: number; label: string }
export interface Stats { mean: number; sd: number }

export interface Scenario {
  id: 'cards' | 'product' | 'mixed';
  title: LT;
  rule: LT;
  items: Item[];
  settle: number;
  /** fair value and uncertainty with the first k items revealed */
  stats(k: number): Stats;
}

/* --------------------------------------------------------------------------------------- helpers */

const SUITS = ['♠', '♥', '♦', '♣'];
const FACE: Record<number, string> = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
export interface Card { rank: number; suit: number }
export const cardLabel = (c: Card) => `${FACE[c.rank] ?? c.rank}${SUITS[c.suit]}`;
export const isRed = (c: Card) => c.suit === 1 || c.suit === 2;

export function makeDeck(maxRank: number): Card[] {
  const d: Card[] = [];
  for (let s = 0; s < 4; s++) for (let r = 1; r <= maxRank; r++) d.push({ rank: r, suit: s });
  return d;
}

/** mean and sd of the sum of m cards drawn without replacement from a finite pool of values */
export function poolSumStats(pool: number[], m: number): Stats {
  const N = pool.length;
  if (m <= 0 || N === 0) return { mean: 0, sd: 0 };
  const mu = pool.reduce((a, b) => a + b, 0) / N;
  const v = pool.reduce((a, b) => a + (b - mu) ** 2, 0) / N;
  const fpc = N > 1 ? (N - m) / (N - 1) : 0;
  return { mean: m * mu, sd: Math.sqrt(Math.max(0, m * v * fpc)) };
}

const DIE_VAR = 35 / 12;

/* ------------------------------------------------------------------------------------- scenarios */

export interface CardsOpts { maxRank: number; n: number; redNegative: boolean }
export function cardsScenario(rng: Rng, o: CardsOpts): Scenario {
  const deck = rng.shuffle(makeDeck(o.maxRank));
  const val = (c: Card) => (o.redNegative && isRed(c) ? -c.rank : c.rank);
  const drawn = deck.slice(0, o.n);
  const items: Item[] = drawn.map((c) => ({ kind: 'card', value: val(c), label: cardLabel(c) }));
  const fullPool = makeDeck(o.maxRank).map(val);
  return {
    id: 'cards',
    title: L('Hidden cards — sum', 'Gizli kartlar — toplam'),
    rule: Lf(
      '{0} cards are dealt face down from a deck of {1} (A = 1{2}, four suits){3}. The market settles on the SUM of the {0} cards. One card is turned over after each round.',
      '{1} kartlık desteden (A = 1{2}, dört renk) {0} kart kapalı dağıtılır{3}. Piyasa {0} kartın TOPLAMINDAN uzlaşır. Her turdan sonra bir kart açılır.',
      o.n, 4 * o.maxRank, o.maxRank === 13 ? ', J = 11, Q = 12, K = 13' : '', o.redNegative ? L('; red cards (♥ ♦) count NEGATIVE', '; kırmızı kartlar (♥ ♦) EKSİ sayılır') : '',
    ),
    items,
    settle: items.reduce((a, b) => a + b.value, 0),
    stats(k) {
      const known = items.slice(0, k).reduce((a, b) => a + b.value, 0);
      const pool = [...fullPool];
      for (const it of items.slice(0, k)) pool.splice(pool.indexOf(it.value), 1);
      const s = poolSumStats(pool, o.n - k);
      return { mean: known + s.mean, sd: s.sd };
    },
  };
}

export interface ProductOpts { a: number; b: number }
/** settlement = (sum of a dice) × (sum of b dice); dice are revealed alternately A, B, A, B … */
export function productScenario(rng: Rng, o: ProductOpts): Scenario {
  const A = Array.from({ length: o.a }, () => rng.int(1, 6));
  const B = Array.from({ length: o.b }, () => rng.int(1, 6));
  const order: Item[] = [];
  for (let i = 0; i < Math.max(o.a, o.b); i++) {
    if (i < o.a) order.push({ kind: 'a', value: A[i], label: `A${i + 1}=${A[i]}` });
    if (i < o.b) order.push({ kind: 'b', value: B[i], label: `B${i + 1}=${B[i]}` });
  }
  const sum = (xs: number[]) => xs.reduce((x, y) => x + y, 0);
  return {
    id: 'product',
    title: L('Dice product', 'Zar çarpımı'),
    rule: Lf(
      'Group A has {0} dice, group B has {1} dice, all hidden. The market settles on (sum of A) × (sum of B). One die is shown after each round, alternating A and B.',
      'A grubunda {0}, B grubunda {1} zar var, hepsi gizli. Piyasa (A toplamı) × (B toplamı) üzerinden uzlaşır. Her turdan sonra sırayla A ve B’den bir zar gösterilir.',
      o.a, o.b,
    ),
    items: order,
    settle: sum(A) * sum(B),
    stats(k) {
      const shown = order.slice(0, k);
      const ka = shown.filter((x) => x.kind === 'a'), kb = shown.filter((x) => x.kind === 'b');
      const ua = o.a - ka.length, ub = o.b - kb.length;
      const EA = sum(ka.map((x) => x.value)) + 3.5 * ua, EB = sum(kb.map((x) => x.value)) + 3.5 * ub;
      const VA = ua * DIE_VAR, VB = ub * DIE_VAR;
      return { mean: EA * EB, sd: Math.sqrt(VA * VB + VA * EB * EB + VB * EA * EA) };
    },
  };
}

export interface MixedOpts { dice: number; cards: number; maxRank: number }
/** settlement = sum of dice + sum of cards; items revealed die, card, die, card … */
export function mixedScenario(rng: Rng, o: MixedOpts): Scenario {
  const deck = rng.shuffle(makeDeck(o.maxRank));
  const dice = Array.from({ length: o.dice }, () => rng.int(1, 6));
  const cards = deck.slice(0, o.cards);
  const order: Item[] = [];
  for (let i = 0; i < Math.max(o.dice, o.cards); i++) {
    if (i < o.dice) order.push({ kind: 'die', value: dice[i], label: `🎲${dice[i]}` });
    if (i < o.cards) order.push({ kind: 'card', value: cards[i].rank, label: cardLabel(cards[i]) });
  }
  const fullPool = makeDeck(o.maxRank).map((c) => c.rank);
  return {
    id: 'mixed',
    title: L('Dice and cards', 'Zar ve kart'),
    rule: Lf(
      '{0} dice are rolled and {1} cards are dealt from a {2}-card deck (A = 1), all hidden. The market settles on the sum of everything. One item is shown after each round.',
      '{0} zar atılır ve {2} kartlık desteden (A = 1) {1} kart dağıtılır, hepsi gizli. Piyasa hepsinin toplamından uzlaşır. Her turdan sonra bir öğe gösterilir.',
      o.dice, o.cards, 4 * o.maxRank,
    ),
    items: order,
    settle: order.reduce((a, b) => a + b.value, 0),
    stats(k) {
      const shown = order.slice(0, k);
      const kd = shown.filter((x) => x.kind === 'die'), kc = shown.filter((x) => x.kind === 'card');
      const pool = [...fullPool];
      for (const c of kc) pool.splice(pool.indexOf(c.value), 1);
      const cs = poolSumStats(pool, o.cards - kc.length);
      const ud = o.dice - kd.length;
      const known = shown.reduce((a, b) => a + b.value, 0);
      return { mean: known + 3.5 * ud + cs.mean, sd: Math.sqrt(ud * DIE_VAR + cs.sd ** 2) };
    },
  };
}

/* ---------------------------------------------------------------------------------------- levels */

export interface RevealLevel { level: number; make: (rng: Rng) => Scenario; informed: number; spreadFactor: number; limit: number; maxSize: number; note: LT }

export const REVEAL_LEVELS: RevealLevel[] = [
  { level: 1, make: (r) => cardsScenario(r, { maxRank: 10, n: 3, redNegative: false }), informed: 0, spreadFactor: 1.2, limit: 5, maxSize: 1, note: L('3 cards from 1–10, random counterparty', '1–10 arası 3 kart, rastgele karşı taraf') },
  { level: 2, make: (r) => cardsScenario(r, { maxRank: 10, n: 4, redNegative: false }), informed: 0, spreadFactor: 1.0, limit: 5, maxSize: 1, note: L('4 cards from 1–10', '1–10 arası 4 kart') },
  { level: 3, make: (r) => productScenario(r, { a: 2, b: 2 }), informed: 0.1, spreadFactor: 1.0, limit: 6, maxSize: 2, note: L('product of two 2-dice sums', 'iki adet 2 zar toplamının çarpımı') },
  { level: 4, make: (r) => cardsScenario(r, { maxRank: 13, n: 5, redNegative: false }), informed: 0.2, spreadFactor: 0.9, limit: 6, maxSize: 2, note: L('5 cards from a full deck, some informed flow', 'tam desteden 5 kart, kısmen bilgili akış') },
  { level: 5, make: (r) => mixedScenario(r, { dice: 3, cards: 3, maxRank: 13 }), informed: 0.25, spreadFactor: 0.85, limit: 8, maxSize: 2, note: L('3 dice + 3 cards', '3 zar + 3 kart') },
  { level: 6, make: (r) => productScenario(r, { a: 2, b: 3 }), informed: 0.3, spreadFactor: 0.8, limit: 8, maxSize: 3, note: L('2 dice × 3 dice', '2 zar × 3 zar') },
  { level: 7, make: (r) => cardsScenario(r, { maxRank: 13, n: 6, redNegative: true }), informed: 0.35, spreadFactor: 0.75, limit: 8, maxSize: 3, note: L('6 cards, red cards negative', '6 kart, kırmızılar eksi') },
  { level: 8, make: (r) => productScenario(r, { a: 3, b: 3 }), informed: 0.4, spreadFactor: 0.7, limit: 10, maxSize: 3, note: L('3 dice × 3 dice, more informed flow', '3 zar × 3 zar, daha bilgili akış') },
  { level: 9, make: (r) => mixedScenario(r, { dice: 4, cards: 4, maxRank: 13 }), informed: 0.45, spreadFactor: 0.65, limit: 10, maxSize: 3, note: L('4 dice + 4 cards', '4 zar + 4 kart') },
  { level: 10, make: (r) => cardsScenario(r, { maxRank: 13, n: 8, redNegative: true }), informed: 0.5, spreadFactor: 0.6, limit: 12, maxSize: 4, note: L('8 cards, red negative, half the flow informed', '8 kart, kırmızılar eksi, akışın yarısı bilgili') },
];

/* ---------------------------------------------------------------------------------------- market */

export type Side = 'maker' | 'taker';
export type SideMode = Side | 'mixed';
export interface RoundLog {
  k: number; side: Side; fair: Stats;
  quote?: { bid: number; ask: number }; // player's market (maker)
  offer?: { bid: number; ask: number }; // counterparty's market (taker)
  trade: number; // signed size from the PLAYER's point of view (+ bought, − sold)
  price: number;
  informed: boolean;
  edge: number; // (fair.mean − price) × trade: expected value of the trade at the time
  bestEdge: number; // taker only: best available expected value this round
}
export interface RevealState {
  seed: number; level: number; mode: SideMode; sc: Scenario; cfg: RevealLevel;
  k: number; pos: number; cash: number; logs: RoundLog[]; done: boolean; maxSpread: number;
}

export function createReveal(level: number, mode: SideMode, seed = Rng.freshSeed()): RevealState {
  const cfg = REVEAL_LEVELS[Math.max(0, Math.min(REVEAL_LEVELS.length - 1, level - 1))];
  const rng = new Rng(seed);
  const sc = cfg.make(rng);
  const sd0 = sc.stats(0).sd;
  const maxSpread = Math.max(2, Math.round(sd0 * cfg.spreadFactor));
  return { seed, level: cfg.level, mode, sc, cfg, k: 0, pos: 0, cash: 0, logs: [], done: false, maxSpread };
}

/** side for the current round */
export function sideOf(s: RevealState): Side {
  return s.mode === 'mixed' ? (s.k % 2 === 0 ? 'maker' : 'taker') : s.mode;
}

const rngFor = (s: RevealState, salt: number) => new Rng((s.seed * 31 + s.k * 7919 + salt) >>> 0);

/** the counterparty's view: informed flow peeks at the next hidden item */
function cpEstimate(s: RevealState, rng: Rng): { est: number; informed: boolean } {
  const informed = rng.bool(s.cfg.informed) && s.k < s.sc.items.length;
  if (informed) return { est: s.sc.stats(s.k + 1).mean, informed };
  const f = s.sc.stats(s.k);
  return { est: f.mean + rng.normal(0, Math.max(0.5, f.sd * 0.7)), informed };
}

export function validateQuote(s: RevealState, bid: number, ask: number): LT | null {
  if (!Number.isFinite(bid) || !Number.isFinite(ask)) return L('Enter a bid and an ask.', 'Alış ve satış girin.');
  if (bid >= ask) return L('The bid must be below the ask.', 'Alış satıştan düşük olmalı.');
  if (ask - bid > s.maxSpread + 1e-9) return Lf('Spread at most {0}.', 'Spread en fazla {0}.', s.maxSpread);
  return null;
}

function room(s: RevealState, dir: 1 | -1): number {
  return Math.max(0, dir === 1 ? s.cfg.limit - s.pos : s.cfg.limit + s.pos);
}

function finishRound(s: RevealState, log: RoundLog): RevealState {
  const logs = [...s.logs, log];
  const k = s.k + 1;
  return { ...s, logs, k, pos: s.pos + log.trade, cash: s.cash - log.trade * log.price, done: k >= s.sc.items.length };
}

/** player quotes; the counterparty may trade against it */
export function makerRound(s: RevealState, bid: number, ask: number): RevealState {
  const rng = rngFor(s, 1);
  const { est, informed } = cpEstimate(s, rng);
  const size = rng.int(1, s.cfg.maxSize);
  let trade = 0, price = 0;
  if (est > ask) { trade = -Math.min(size, room(s, -1)); price = ask; } // counterparty buys → player sells
  else if (est < bid) { trade = Math.min(size, room(s, 1)); price = bid; } // counterparty sells → player buys
  const fair = s.sc.stats(s.k);
  return finishRound(s, { k: s.k, side: 'maker', fair, quote: { bid, ask }, trade, price, informed, edge: trade ? (fair.mean - price) * trade : 0, bestEdge: 0 });
}

/** the counterparty's market shown to a taker this round (deterministic per round) */
export function takerOffer(s: RevealState): { bid: number; ask: number; informed: boolean } {
  const rng = rngFor(s, 2);
  const f = s.sc.stats(s.k);
  const { est, informed } = cpEstimate(s, rng);
  const half = Math.max(0.5, Math.round(Math.max(1, s.maxSpread * 0.6)) / 2);
  const centre = informed ? est : f.mean + rng.normal(0, Math.max(0.5, f.sd * 0.5));
  const c = Math.round(centre * 2) / 2;
  return { bid: c - half, ask: c + half, informed };
}

export function takerRound(s: RevealState, action: 'buy' | 'sell' | 'pass', size: number): RevealState {
  const o = takerOffer(s);
  const f = s.sc.stats(s.k);
  const sz = Math.max(0, Math.min(Math.round(size) || 0, s.cfg.maxSize));
  let trade = 0, price = 0;
  if (action === 'buy') { trade = Math.min(sz, room(s, 1)); price = o.ask; }
  if (action === 'sell') { trade = -Math.min(sz, room(s, -1)); price = o.bid; }
  const buyEdge = (f.mean - o.ask) * Math.min(s.cfg.maxSize, room(s, 1));
  const sellEdge = (o.bid - f.mean) * Math.min(s.cfg.maxSize, room(s, -1));
  return finishRound(s, { k: s.k, side: 'taker', fair: f, offer: { bid: o.bid, ask: o.ask }, trade, price, informed: o.informed, edge: trade ? (f.mean - price) * trade : 0, bestEdge: Math.max(0, buyEdge, sellEdge) });
}

export interface RevealResult { pnl: number; edge: number; luck: number; meanMidErr: number; quotesCovering: number; takerCapture: number; trades: number; maxAbsPos: number }
export function settleReveal(s: RevealState): RevealResult {
  const pnl = s.cash + s.pos * s.sc.settle;
  const edge = s.logs.reduce((a, l) => a + l.edge, 0);
  const mk = s.logs.filter((l) => l.side === 'maker');
  const tk = s.logs.filter((l) => l.side === 'taker');
  const meanMidErr = mk.length ? mk.reduce((a, l) => a + Math.abs((l.quote!.bid + l.quote!.ask) / 2 - l.fair.mean) / Math.max(0.5, l.fair.sd), 0) / mk.length : 0;
  const quotesCovering = mk.length ? mk.filter((l) => l.quote!.bid <= l.fair.mean && l.fair.mean <= l.quote!.ask).length / mk.length : 1;
  const best = tk.reduce((a, l) => a + l.bestEdge, 0);
  const takerCapture = best > 0 ? tk.reduce((a, l) => a + l.edge, 0) / best : 1;
  let p = 0, maxAbsPos = 0;
  for (const l of s.logs) { p += l.trade; maxAbsPos = Math.max(maxAbsPos, Math.abs(p)); }
  return { pnl, edge, luck: pnl - edge, meanMidErr, quotesCovering, takerCapture, trades: s.logs.filter((l) => l.trade).length, maxAbsPos };
}

/** coach line for one round */
export function coachRound(l: RoundLog): LT {
  if (l.side === 'maker') {
    const mid = (l.quote!.bid + l.quote!.ask) / 2;
    const z = (mid - l.fair.mean) / Math.max(0.5, l.fair.sd);
    const where = Math.abs(z) < 0.25 ? L('centred on fair value', 'adil değere ortalı') : z > 0 ? Lf('{0} σ above fair value', 'adil değerin {0} σ üstünde', z.toFixed(1)) : Lf('{0} σ below fair value', 'adil değerin {0} σ altında', (-z).toFixed(1));
    const tr = l.trade === 0 ? L('no trade', 'işlem yok') : Lf('{0} {1} at {2}{3}', '{2}’den {1} {0}{3}', Math.abs(l.trade), l.trade > 0 ? L('bought', 'alındı') : L('sold', 'satıldı'), l.price, l.informed ? L(' (informed counterparty)', ' (bilgili karşı taraf)') : '');
    return Lf('Fair {0} ± {1}; your mid {2} is {3}; {4}.', 'Adil {0} ± {1}; ortanız {2}, {3}; {4}.', l.fair.mean.toFixed(2), l.fair.sd.toFixed(2), mid.toFixed(2), where, tr);
  }
  const o = l.offer!;
  const best = l.fair.mean > o.ask ? L('buy', 'almak') : l.fair.mean < o.bid ? L('sell', 'satmak') : L('pass', 'pas geçmek');
  return Lf('Offered {0} / {1} vs fair {2}: best was to {3}; your trade’s expected value {4}.', 'Teklif {0} / {1}, adil {2}: en iyisi {3} idi; işleminizin beklenen değeri {4}.', o.bid, o.ask, l.fair.mean.toFixed(2), best, l.edge.toFixed(2));
}

/** next level from a finished game: up on positive edge and good pricing, down on a clear loss of edge */
export function nextRevealLevel(level: number, r: RevealResult): number {
  if (r.edge > 0 && r.meanMidErr <= 0.5 && r.takerCapture >= 0.5) return Math.min(REVEAL_LEVELS.length, level + 1);
  if (r.edge < 0 && r.meanMidErr > 1) return Math.max(1, level - 1);
  return level;
}
