/**
 * Market-making simulator.
 *
 * A hidden fundamental value V ~ N(μ₀, σ₀²) is drawn at the start. Each round the
 * market maker sees a new noisy public signal sᵢ = V + εᵢ, εᵢ ~ N(0, σₛ²), and must quote
 * a two-sided market (bid, ask). Order flow then arrives:
 *   - informed traders (probability α per arrival) observe V with small noise and
 *     lift the ask if their estimate > ask, hit the bid if < bid (adverse selection);
 *   - noise traders arrive with probability decaying in the half-spread and trade on a
 *     random side.
 * Fills update cash and inventory (average-cost accounting), fees are charged per lot,
 * and inventory beyond the limit is blocked. At the end V is revealed and the book
 * is settled: P&L = cash + inventory × V.
 *
 * The coach compares every quote with the Bayesian posterior mean
 *   μₙ = (μ₀/σ₀² + Σsᵢ/σₛ²) / (1/σ₀² + n/σₛ²)
 * and explains adverse selection, skew and spread decisions.
 */
import { Rng } from '../../core/rng';
import { L, Lf } from '../../i18n/core';

export interface MMConfig {
  rounds: number;
  arrivalsPerRound: number;
  informedProb: number; // α
  informedNoise: number; // sd of informed traders' estimate
  priorMean: number;
  priorSd: number;
  signalSd: number;
  invLimit: number;
  feePerLot: number;
  maxSpread: number;
  minSpread: number;
  noiseDecay: number; // λ in exp(−halfSpread/λ)
  lotSize: number;
  /** hidden value moves by N(0, driftSd²) between rounds (0 = fixed value) */
  driftSd?: number;
  /** from this round on the drift is multiplied by regimeMult (volatility regime change) */
  regimeRound?: number;
  regimeMult?: number;
}

export interface Fill {
  round: number;
  side: 'buy' | 'sell'; // from the MARKET MAKER's perspective
  price: number;
  qty: number;
  informed: boolean;
  blocked?: boolean;
}

export interface RoundLog {
  round: number;
  signal: number;
  bid: number;
  ask: number;
  posteriorMean: number;
  posteriorSd: number;
  fills: Fill[];
  invAfter: number;
  cashAfter: number;
}

export interface MMState {
  config: MMConfig;
  seed: number;
  V: number;
  signals: number[]; // revealed so far (signals[r] is shown before quoting round r)
  round: number; // 0-based index of the round being quoted
  inventory: number;
  cash: number;
  avgCost: number; // average cost of open inventory
  realised: number;
  fees: number;
  logs: RoundLog[];
  done: boolean;
}

export const MM_PRESETS: Record<string, MMConfig> = {
  junior: { rounds: 10, arrivalsPerRound: 4, informedProb: 0.15, informedNoise: 1.5, priorMean: 100, priorSd: 10, signalSd: 6, invLimit: 10, feePerLot: 0.02, maxSpread: 6, minSpread: 0.5, noiseDecay: 2.5, lotSize: 1 },
  quant: { rounds: 12, arrivalsPerRound: 5, informedProb: 0.3, informedNoise: 1, priorMean: 100, priorSd: 12, signalSd: 5, invLimit: 8, feePerLot: 0.03, maxSpread: 5, minSpread: 0.4, noiseDecay: 2, lotSize: 1 },
  marketMaker: { rounds: 15, arrivalsPerRound: 6, informedProb: 0.4, informedNoise: 0.8, priorMean: 100, priorSd: 15, signalSd: 5, invLimit: 6, feePerLot: 0.05, maxSpread: 4, minSpread: 0.25, noiseDecay: 1.6, lotSize: 1 },
  derivatives: { rounds: 12, arrivalsPerRound: 5, informedProb: 0.35, informedNoise: 1, priorMean: 50, priorSd: 6, signalSd: 3, invLimit: 6, feePerLot: 0.02, maxSpread: 3, minSpread: 0.2, noiseDecay: 1.2, lotSize: 1 },
};

export function createMM(config: MMConfig, seed = Rng.freshSeed()): MMState {
  const rng = new Rng(seed);
  const V = rng.normal(config.priorMean, config.priorSd);
  const first = V + rng.normal(0, config.signalSd);
  return { config, seed, V, signals: [first], round: 0, inventory: 0, cash: 0, avgCost: 0, realised: 0, fees: 0, logs: [], done: false };
}

const driftAt = (c: MMConfig, round: number) => (c.driftSd ?? 0) * (c.regimeRound != null && round >= c.regimeRound ? c.regimeMult ?? 1 : 1);
export function posterior(c: MMConfig, signals: number[]): { mean: number; sd: number } {
  if (c.driftSd) {
    // Kalman filter for a random-walk hidden value observed with Gaussian noise
    let m = c.priorMean, P = c.priorSd * c.priorSd;
    const R = c.signalSd * c.signalSd;
    signals.forEach((z, i) => { if (i > 0) P += driftAt(c, i) ** 2; const K = P / (P + R); m += K * (z - m); P *= 1 - K; });
    return { mean: m, sd: Math.sqrt(P) };
  }
  const precPrior = 1 / (c.priorSd * c.priorSd);
  const precSig = 1 / (c.signalSd * c.signalSd);
  const prec = precPrior + signals.length * precSig;
  const mean = (c.priorMean * precPrior + signals.reduce((a, b) => a + b, 0) * precSig) / prec;
  return { mean, sd: Math.sqrt(1 / prec) };
}

export type QuoteError = 'crossed' | 'tooWide' | 'tooNarrow' | 'nan';
export function validateQuote(c: MMConfig, bid: number, ask: number): QuoteError | null {
  if (!Number.isFinite(bid) || !Number.isFinite(ask)) return 'nan';
  if (bid >= ask) return 'crossed';
  if (ask - bid > c.maxSpread + 1e-9) return 'tooWide';
  if (ask - bid < c.minSpread - 1e-9) return 'tooNarrow';
  return null;
}

/** Apply one fill with average-cost accounting. Mutates state. */
function applyFill(s: MMState, f: Fill) {
  const qty = f.side === 'buy' ? f.qty : -f.qty;
  const fee = s.config.feePerLot * f.qty;
  s.fees += fee;
  s.cash -= qty * f.price + fee;
  const inv = s.inventory;
  if (inv === 0 || Math.sign(inv) === Math.sign(qty)) {
    s.avgCost = (s.avgCost * Math.abs(inv) + f.price * Math.abs(qty)) / (Math.abs(inv) + Math.abs(qty));
  } else {
    const closing = Math.min(Math.abs(inv), Math.abs(qty));
    s.realised += closing * (f.price - s.avgCost) * Math.sign(inv);
    if (Math.abs(qty) > Math.abs(inv)) s.avgCost = f.price; // flipped
  }
  s.inventory = inv + qty;
  if (s.inventory === 0) s.avgCost = 0;
}

/** Quote the current round. Pure w.r.t. input state (returns a new state). */
export function quoteRound(prev: MMState, bid: number, ask: number): MMState {
  const err = validateQuote(prev.config, bid, ask);
  if (err) throw new Error(`invalid quote: ${err}`);
  if (prev.done) return prev;
  const s: MMState = structuredClone(prev);
  const c = s.config;
  // independent stream per round → replays are deterministic regardless of UI timing
  const rng = new Rng((s.seed ^ ((s.round + 1) * 0x9e3779b1)) >>> 0);
  const post = posterior(c, s.signals);
  const fills: Fill[] = [];
  const half = (ask - bid) / 2;
  for (let k = 0; k < c.arrivalsPerRound; k++) {
    const informed = rng.bool(c.informedProb);
    let side: 'buy' | 'sell' | null = null; // market maker's side
    if (informed) {
      const est = s.V + rng.normal(0, c.informedNoise);
      if (est > ask) side = 'sell';
      else if (est < bid) side = 'buy';
    } else if (rng.bool(Math.exp(-half / c.noiseDecay))) {
      side = rng.bool() ? 'buy' : 'sell';
    }
    if (!side) continue;
    const price = side === 'buy' ? bid : ask;
    const nextInv = s.inventory + (side === 'buy' ? c.lotSize : -c.lotSize);
    if (Math.abs(nextInv) > c.invLimit) {
      fills.push({ round: s.round, side, price, qty: c.lotSize, informed, blocked: true });
      continue;
    }
    const f: Fill = { round: s.round, side, price, qty: c.lotSize, informed };
    applyFill(s, f);
    fills.push(f);
  }
  s.logs.push({ round: s.round, signal: s.signals[s.round], bid, ask, posteriorMean: post.mean, posteriorSd: post.sd, fills, invAfter: s.inventory, cashAfter: s.cash });
  s.round += 1;
  if (s.round >= c.rounds) s.done = true;
  else {
    if (c.driftSd) s.V += rng.normal(0, driftAt(c, s.round));
    s.signals.push(s.V + rng.normal(0, c.signalSd));
  }
  return s;
}

export function markToMarket(s: MMState, mark: number) {
  return { unrealised: s.inventory === 0 ? 0 : s.inventory * (mark - s.avgCost), total: s.cash + s.inventory * mark };
}

export function settle(s: MMState) {
  const final = s.cash + s.inventory * s.V;
  const fills = s.logs.flatMap((l) => l.fills.filter((f) => !f.blocked));
  // edge vs true value per fill: positive = good for the market maker
  const edge = fills.map((f) => (f.side === 'buy' ? s.V - f.price : f.price - s.V) * f.qty);
  const informedEdge = fills.filter((f) => f.informed).reduce((a, f) => a + (f.side === 'buy' ? s.V - f.price : f.price - s.V) * f.qty, 0);
  const noiseEdge = fills.filter((f) => !f.informed).reduce((a, f) => a + (f.side === 'buy' ? s.V - f.price : f.price - s.V) * f.qty, 0);
  const quoteErr = s.logs.map((l) => (l.bid + l.ask) / 2 - s.V);
  const bayesErr = s.logs.map((l) => (l.bid + l.ask) / 2 - l.posteriorMean);
  return {
    V: s.V,
    pnl: final,
    realised: s.realised,
    fees: s.fees,
    inventoryAtEnd: s.inventory,
    nFills: fills.length,
    nInformed: fills.filter((f) => f.informed).length,
    nBlocked: s.logs.flatMap((l) => l.fills).filter((f) => f.blocked).length,
    informedEdge,
    noiseEdge,
    totalEdge: edge.reduce((a, b) => a + b, 0),
    meanAbsQuoteErr: quoteErr.reduce((a, b) => a + Math.abs(b), 0) / Math.max(1, quoteErr.length),
    meanAbsBayesErr: bayesErr.reduce((a, b) => a + Math.abs(b), 0) / Math.max(1, bayesErr.length),
    maxAbsInventory: Math.max(0, ...s.logs.map((l) => Math.abs(l.invAfter))),
  };
}

export type CoachNote = { kind: 'good' | 'warn' | 'bad'; key: string; values: Record<string, number> };

/** Deterministic, data-driven explanations of the game (rendered bilingually by the UI). */
export function coachNotes(s: MMState): CoachNote[] {
  const r = settle(s);
  const notes: CoachNote[] = [];
  if (r.informedEdge < 0) notes.push({ kind: 'bad', key: 'pickedOff', values: { n: r.nInformed, loss: -r.informedEdge } });
  if (r.noiseEdge > 0) notes.push({ kind: 'good', key: 'spreadCapture', values: { gain: r.noiseEdge } });
  if (r.meanAbsBayesErr > s.config.signalSd * 0.5) notes.push({ kind: 'warn', key: 'offBayes', values: { err: r.meanAbsBayesErr } });
  else notes.push({ kind: 'good', key: 'onBayes', values: { err: r.meanAbsBayesErr } });
  if (r.maxAbsInventory >= s.config.invLimit) notes.push({ kind: 'warn', key: 'invLimit', values: { max: r.maxAbsInventory, limit: s.config.invLimit } });
  // skew check: did the user lean their quotes against inventory?
  let skewOk = 0;
  let skewN = 0;
  for (let i = 1; i < s.logs.length; i++) {
    const inv = s.logs[i - 1].invAfter;
    if (inv === 0) continue;
    skewN++;
    const mid = (s.logs[i].bid + s.logs[i].ask) / 2;
    if ((inv > 0 && mid <= s.logs[i].posteriorMean) || (inv < 0 && mid >= s.logs[i].posteriorMean)) skewOk++;
  }
  if (skewN >= 3) notes.push({ kind: skewOk / skewN >= 0.6 ? 'good' : 'warn', key: 'skew', values: { pct: Math.round((100 * skewOk) / skewN) } });
  if (r.fees > Math.abs(r.pnl) * 0.5 && r.fees > 0) notes.push({ kind: 'warn', key: 'fees', values: { fees: r.fees } });
  return notes;
}

// ------------------------------------------------------------------ 20 levels
/**
 * Market-making difficulty 1–20. Every parameter that makes quoting harder moves together:
 * fair-value uncertainty, signal noise, share and precision of informed flow (adverse selection),
 * inventory limit, fees, allowed spread and the price sensitivity of noise traders.
 */
export function mmLevel(level: number): { config: MMConfig; changes: L[] } {
  const k = Math.max(1, Math.min(20, Math.round(level))) - 1;
  const c: MMConfig = {
    rounds: 6 + Math.round(k * 0.55), arrivalsPerRound: 2 + Math.floor((k + 1) / 3),
    informedProb: +(0.05 + 0.025 * k).toFixed(3), informedNoise: +(2 - 0.07 * k).toFixed(2),
    priorMean: 100, priorSd: +(4 + 0.6 * k).toFixed(1), signalSd: +(2 + 0.25 * k).toFixed(2),
    invLimit: 14 - Math.floor((k + 1) / 2), feePerLot: +(0.004 * k).toFixed(3),
    maxSpread: +(8 - 0.25 * k).toFixed(2), minSpread: +(0.6 - 0.02 * k).toFixed(2), noiseDecay: +(3 - 0.08 * k).toFixed(2), lotSize: 1,
  };
  if (k >= 12) c.driftSd = +(0.15 * (k - 11)).toFixed(2);
  if (k >= 16) { c.regimeRound = Math.floor(c.rounds / 2); c.regimeMult = +(1.5 + 0.4 * (k - 16)).toFixed(1); }
  return { config: c, changes: [
    Lf('Hidden value uncertainty σ = {0}; signal noise σ = {1}', 'Gizli değer belirsizliği σ = {0}; sinyal gürültüsü σ = {1}', c.priorSd, c.signalSd),
    Lf('{0}% informed traders (their estimate noise σ = {1})', '%{0} bilgili trader (tahmin gürültüsü σ = {1})', Math.round(c.informedProb * 100), c.informedNoise),
    Lf('{0} rounds × {1} arrivals; inventory limit ±{2}; fee {3}/lot', '{0} tur × {1} geliş; envanter limiti ±{2}; lot başı ücret {3}', c.rounds, c.arrivalsPerRound, c.invLimit, c.feePerLot),
    Lf('Spread allowed {0}–{1}; noise traders’ spread sensitivity λ = {2}', 'İzin verilen spread {0}–{1}; gürültü traderlarının spread duyarlılığı λ = {2}', c.minSpread, c.maxSpread, c.noiseDecay),
    ...(c.driftSd ? [Lf('The hidden value moves every round (σ = {0})', 'Gizli değer her tur hareket eder (σ = {0})', c.driftSd)] : [L('The hidden value is fixed for the game', 'Gizli değer oyun boyunca sabittir')]),
    ...(c.regimeRound != null ? [Lf('Volatility regime change: from round {0} the value moves {1}× faster', 'Volatilite rejimi değişimi: {0}. turdan itibaren değer {1}× hızlı hareket eder', c.regimeRound + 1, c.regimeMult!)] : []),
  ] };
}
