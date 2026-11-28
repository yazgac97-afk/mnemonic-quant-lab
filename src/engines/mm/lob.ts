/**
 * Limit order book (price-time priority) and parent-order execution simulation.
 * Everything here runs on SIMULATED data. Prices are in ticks internally to avoid float drift.
 */
import { Rng } from '../../core/rng';

export type Side = 'buy' | 'sell';
export interface Order { id: number; side: Side; px: number; qty: number; t: number; owner: 'me' | 'mkt' }
export interface Trade { px: number; qty: number; aggressor: Side; makerId: number; takerId: number; makerOwner: 'me' | 'mkt'; takerOwner: 'me' | 'mkt' }

export class Book {
  bids: Order[] = []; // sorted: best (highest) first, then time
  asks: Order[] = []; // sorted: best (lowest) first, then time
  private seq = 1;
  private clock = 0;
  readonly tick: number;
  constructor(tick = 0.01) { this.tick = tick; }

  get bestBid() { return this.bids[0]?.px ?? null; }
  get bestAsk() { return this.asks[0]?.px ?? null; }
  /** Mid in price units, or null on a one-sided book. */
  mid() { return this.bestBid != null && this.bestAsk != null ? ((this.bestBid + this.bestAsk) / 2) * this.tick : null; }
  depth(levels = 5) {
    const agg = (os: Order[]) => {
      const m = new Map<number, number>();
      for (const o of os) { if (!m.has(o.px) && m.size >= levels) break; m.set(o.px, (m.get(o.px) ?? 0) + o.qty); }
      return [...m].map(([px, qty]) => ({ px: px * this.tick, qty }));
    };
    return { bids: agg(this.bids), asks: agg(this.asks) };
  }

  /** Limit order: matches against the opposite side first (price-time priority), rests the remainder. */
  limit(side: Side, price: number, qty: number, owner: 'me' | 'mkt' = 'mkt'): { id: number; trades: Trade[]; rested: number } {
    if (!(qty > 0) || !Number.isFinite(price)) throw new RangeError('invalid order');
    const px = Math.round(price / this.tick);
    const o: Order = { id: this.seq++, side, px, qty: Math.floor(qty), t: this.clock++, owner };
    const trades = this.match(o, (p) => (side === 'buy' ? p <= px : p >= px));
    if (o.qty > 0) {
      const book = side === 'buy' ? this.bids : this.asks;
      const better = side === 'buy' ? (a: Order) => a.px < px : (a: Order) => a.px > px;
      const i = book.findIndex(better);
      book.splice(i < 0 ? book.length : i, 0, o);
    }
    return { id: o.id, trades, rested: o.qty };
  }
  /** Market order: takes liquidity until filled or the book is empty. Unfilled remainder is reported, not rested. */
  market(side: Side, qty: number, owner: 'me' | 'mkt' = 'mkt'): { trades: Trade[]; unfilled: number } {
    const o: Order = { id: this.seq++, side, px: side === 'buy' ? Infinity : -Infinity, qty: Math.floor(qty), t: this.clock++, owner };
    const trades = this.match(o, () => true);
    return { trades, unfilled: o.qty };
  }
  cancel(id: number) {
    for (const b of [this.bids, this.asks]) { const i = b.findIndex((o) => o.id === id); if (i >= 0) return b.splice(i, 1)[0]; }
    return null;
  }
  open(owner: 'me' | 'mkt' = 'me') { return [...this.bids, ...this.asks].filter((o) => o.owner === owner); }

  private match(o: Order, crosses: (px: number) => boolean): Trade[] {
    const opp = o.side === 'buy' ? this.asks : this.bids;
    const trades: Trade[] = [];
    while (o.qty > 0 && opp.length && crosses(opp[0].px)) {
      const m = opp[0];
      const q = Math.min(o.qty, m.qty);
      trades.push({ px: m.px * this.tick, qty: q, aggressor: o.side, makerId: m.id, takerId: o.id, makerOwner: m.owner, takerOwner: o.owner });
      o.qty -= q; m.qty -= q;
      if (m.qty === 0) opp.shift();
    }
    return trades;
  }
}

export const vwap = (ts: { px: number; qty: number }[]) => { const q = ts.reduce((a, x) => a + x.qty, 0); return q ? ts.reduce((a, x) => a + x.px * x.qty, 0) / q : NaN; };

/** Seed a symmetric book around `mid` with geometric-ish random depth. */
export function seedBook(rng: Rng, mid: number, tick = 0.01, levels = 10, baseQty = 500): Book {
  const b = new Book(tick);
  const m = Math.round(mid / tick);
  for (let i = 1; i <= levels; i++) {
    const n = 1 + rng.int(0, 2);
    for (let k = 0; k < n; k++) {
      b.limit('buy', (m - i) * tick, Math.max(1, Math.round(baseQty * (0.5 + rng.next()) * (1 + i / 4))));
      b.limit('sell', (m + i) * tick, Math.max(1, Math.round(baseQty * (0.5 + rng.next()) * (1 + i / 4))));
    }
  }
  return b;
}

// ------------------------------------------------------------------ execution (Almgren–Chriss)
export interface ExecParams { X: number; T: number; N: number; S0: number; sigma: number; eta: number; gamma: number; spread: number; lambda: number }
/**
 * Almgren–Chriss optimal holdings x_j = X·sinh(κ(T − t_j))/sinh(κT), with κ from η̃ = η − γτ/2 and
 * κ̃² = λσ²/η̃ (discrete form: cosh(κτ) = 1 + κ̃²τ²/2). λ → 0 gives the straight-line (TWAP) schedule.
 */
export function acTrajectory(p: ExecParams): number[] {
  const tau = p.T / p.N;
  const etaT = p.eta - (p.gamma * tau) / 2;
  if (!(etaT > 0)) throw new RangeError('η − γτ/2 must be positive');
  const kt2 = (p.lambda * p.sigma ** 2) / etaT;
  const xs: number[] = [];
  if (kt2 < 1e-12) { for (let j = 0; j <= p.N; j++) xs.push(p.X * (1 - j / p.N)); return xs; }
  const kappa = Math.acosh(1 + (kt2 * tau * tau) / 2) / tau;
  for (let j = 0; j <= p.N; j++) xs.push((p.X * Math.sinh(kappa * (p.T - j * tau))) / Math.sinh(kappa * p.T));
  return xs;
}
/** Expected cost and variance of a holdings schedule under the AC linear-impact model (sell programme). */
export function acCost(p: ExecParams, xs: number[]) {
  const tau = p.T / p.N;
  const n = xs.slice(1).map((x, j) => xs[j] - x);
  const etaT = p.eta - (p.gamma * tau) / 2;
  const E = 0.5 * p.gamma * p.X ** 2 + (p.spread / 2) * n.reduce((a, v) => a + Math.abs(v), 0) + (etaT / tau) * n.reduce((a, v) => a + v * v, 0);
  const V = p.sigma ** 2 * tau * xs.slice(1).reduce((a, x) => a + x * x, 0);
  return { expected: E, variance: V, sd: Math.sqrt(V) };
}

export type Strategy = 'immediate' | 'twap' | 'ac' | 'frontload';
export function schedule(p: ExecParams, s: Strategy): number[] {
  if (s === 'immediate') return [p.X, ...Array(p.N).fill(0)];
  if (s === 'twap') return Array.from({ length: p.N + 1 }, (_, j) => p.X * (1 - j / p.N));
  if (s === 'frontload') {
    // half in the first interval, the rest evenly over the remaining N − 1
    if (p.N === 1) return [p.X, 0];
    return Array.from({ length: p.N + 1 }, (_, j) => (j === 0 ? p.X : (p.X / 2) * (1 - (j - 1) / (p.N - 1))));
  }
  return acTrajectory(p);
}

/**
 * Monte Carlo implementation shortfall of a SELL programme: arithmetic price with volatility σ per √time,
 * permanent impact γ per share, temporary impact η per share-per-time plus half-spread. IS is measured
 * against the arrival price, in currency and in bp of arrival notional. Positive = cost.
 */
export function simulateIS(p: ExecParams, xs: number[], runs: number, seed: number) {
  const rng = new Rng(seed), tau = p.T / p.N;
  const n = xs.slice(1).map((x, j) => xs[j] - x);
  const out: number[] = [];
  for (let r = 0; r < Math.max(1, runs); r++) {
    let S = p.S0, cash = 0;
    for (let j = 0; j < p.N; j++) {
      const sell = n[j];
      const px = S - p.spread / 2 * Math.sign(sell) - (p.eta * sell) / tau;
      cash += sell * px;
      S += p.sigma * Math.sqrt(tau) * rng.normal() - p.gamma * sell;
    }
    out.push(p.X * p.S0 - cash);
  }
  const m = out.reduce((a, b) => a + b, 0) / out.length;
  const sd = Math.sqrt(out.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, out.length - 1));
  const notional = p.X * p.S0;
  return { mean: m, sd, meanBp: (m / notional) * 1e4, sdBp: (sd / notional) * 1e4, samples: out };
}
