/**
 * Correlated multi-instrument market making (2–3 instruments).
 *
 * Factor model (all instruments on a ~100 price scale):
 *   F ~ N(μ_F, σ_F²)                       common hidden factor (instrument A is the factor itself)
 *   V_i = β_i·F + c_i + η_i,  η_i ~ N(0, σ_ηi²)   hidden value of instrument i (η_A = 0)
 * so Cov(V_i, V_j) = β_iβ_j σ_F² + δ_ij σ_ηi² and Corr(A, i) = β_i σ_F / √(β_i²σ_F² + σ_ηi²).
 *
 * Each round every instrument may show a noisy signal s_i = V_i + ε_i (ε_i ~ N(0, σ_si²)); at higher
 * levels some signals are missing, so the fair value of that instrument has to come from the others
 * through the correlation. You quote bid/ask on every instrument. Flow per instrument: informed traders
 * (estimate V_i with small noise) and noise traders (probability exp(−half-spread/λ)).
 *
 * Risk: a per-instrument inventory limit and a limit on the factor exposure Σ β_i·inv_i (a long A /
 * short B position with β_B = 1 is hedged). Fills that would breach either limit are blocked.
 * From the drift levels on, the factor moves each round: F ← F + N(0, σ_d²), all values move with β_i.
 *
 * Fair value benchmark: exact Gaussian posterior (Kalman filter) of the joint vector V given all
 * signals seen so far — prediction step Σ += σ_d²·ββᵀ, update with the observed subset.
 * Settlement: P&L = cash + Σ inv_i·V_i.
 */
import { Rng } from '../../core/rng';
import { L, Lf } from '../../i18n/core';

export interface Instrument { sym: string; beta: number; c: number; idioSd: number; signalSd: number }
export interface MultiConfig {
  instruments: Instrument[];
  factorMean: number;
  factorSd: number;
  rounds: number;
  arrivalsPerRound: number; // per instrument
  informedProb: number;
  informedNoise: number;
  invLimit: number; // per instrument
  riskLimit: number; // |Σ β_i inv_i|
  feePerLot: number;
  maxSpread: number;
  minSpread: number;
  noiseDecay: number;
  missProb: number; // probability that an instrument's signal is missing in a round (never all at once)
  driftSd: number;
}

export interface MultiFill { inst: number; side: 'buy' | 'sell'; price: number; informed: boolean; blocked?: 'inv' | 'risk' }
export interface MultiRoundLog {
  round: number;
  signals: (number | null)[];
  quotes: { bid: number; ask: number }[];
  post: number[]; // posterior means used as benchmark for this round
  postSd: number[];
  fills: MultiFill[];
  invAfter: number[];
  exposureAfter: number;
  V: number[]; // true values during this round (revealed at the end)
}
export interface MultiState {
  config: MultiConfig;
  seed: number;
  F: number;
  V: number[];
  signals: (number | null)[][]; // signals[r] shown before quoting round r
  round: number;
  inv: number[];
  cash: number;
  fees: number;
  logs: MultiRoundLog[];
  done: boolean;
}

const n = (c: MultiConfig) => c.instruments.length;
export const exposure = (c: MultiConfig, inv: number[]) => inv.reduce((a, q, i) => a + c.instruments[i].beta * q, 0);
export function correlation(c: MultiConfig, i: number): number {
  const b = c.instruments[i].beta, s = c.factorSd, e = c.instruments[i].idioSd;
  return (b * s) / Math.sqrt(b * b * s * s + e * e);
}

function drawSignals(c: MultiConfig, V: number[], rng: Rng, round: number): (number | null)[] {
  const out = V.map((v, i) => v + rng.normal(0, c.instruments[i].signalSd));
  if (round === 0 || c.missProb <= 0) return out;
  const miss = V.map(() => rng.bool(c.missProb));
  if (miss.every(Boolean)) miss[rng.int(0, V.length - 1)] = false;
  return out.map((x, i) => (miss[i] ? null : x));
}

export function createMulti(config: MultiConfig, seed = Rng.freshSeed()): MultiState {
  const rng = new Rng(seed);
  const F = rng.normal(config.factorMean, config.factorSd);
  const V = config.instruments.map((ins) => ins.beta * F + ins.c + (ins.idioSd ? rng.normal(0, ins.idioSd) : 0));
  return { config, seed, F, V, signals: [drawSignals(config, V, rng, 0)], round: 0, inv: V.map(() => 0), cash: 0, fees: 0, logs: [], done: false };
}

// ---- small dense linear algebra (n ≤ 3)
function inv(M: number[][]): number[][] {
  const k = M.length;
  const A = M.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]);
  for (let col = 0; col < k; col++) {
    let p = col;
    for (let r = col + 1; r < k; r++) if (Math.abs(A[r][col]) > Math.abs(A[p][col])) p = r;
    [A[col], A[p]] = [A[p], A[col]];
    const d = A[col][col];
    for (let j = 0; j < 2 * k; j++) A[col][j] /= d;
    for (let r = 0; r < k; r++) if (r !== col) { const f = A[r][col]; for (let j = 0; j < 2 * k; j++) A[r][j] -= f * A[col][j]; }
  }
  return A.map((r) => r.slice(k));
}

/** Joint Gaussian posterior of V after the given signal history (Kalman filter). */
export function posteriorMulti(c: MultiConfig, signals: (number | null)[][]): { mean: number[]; cov: number[][] } {
  const k = n(c);
  const b = c.instruments.map((x) => x.beta);
  let m = c.instruments.map((x) => x.beta * c.factorMean + x.c);
  let P = b.map((bi, i) => b.map((bj, j) => bi * bj * c.factorSd ** 2 + (i === j ? c.instruments[i].idioSd ** 2 : 0)));
  signals.forEach((z, r) => {
    if (r > 0 && c.driftSd) P = P.map((row, i) => row.map((v, j) => v + c.driftSd ** 2 * b[i] * b[j]));
    const S = z.map((x, i) => (x == null ? -1 : i)).filter((i) => i >= 0);
    if (!S.length) return;
    const Pss = S.map((i) => S.map((j) => P[i][j] + (i === j ? c.instruments[i].signalSd ** 2 : 0)));
    const Si = inv(Pss);
    const K = Array.from({ length: k }, (_, i) => S.map((_, a) => S.reduce((acc, j, bIdx) => acc + P[i][j] * Si[bIdx][a], 0)));
    const innov = S.map((i) => (z[i] as number) - m[i]);
    m = m.map((mi, i) => mi + K[i].reduce((acc, kv, a) => acc + kv * innov[a], 0));
    P = P.map((row, i) => row.map((v, j) => v - K[i].reduce((acc, kv, a) => acc + kv * P[S[a]][j], 0)));
  });
  return { mean: m, cov: P };
}

export type MultiQuoteError = { inst: number; err: 'crossed' | 'tooWide' | 'tooNarrow' | 'nan' };
export function validateMulti(c: MultiConfig, quotes: { bid: number; ask: number }[]): MultiQuoteError | null {
  for (let i = 0; i < n(c); i++) {
    const q = quotes[i];
    if (!q || !Number.isFinite(q.bid) || !Number.isFinite(q.ask)) return { inst: i, err: 'nan' };
    if (q.bid >= q.ask) return { inst: i, err: 'crossed' };
    if (q.ask - q.bid > c.maxSpread + 1e-9) return { inst: i, err: 'tooWide' };
    if (q.ask - q.bid < c.minSpread - 1e-9) return { inst: i, err: 'tooNarrow' };
  }
  return null;
}

/** Quote all instruments for the current round. Pure: returns a new state. */
export function quoteMulti(prev: MultiState, quotes: { bid: number; ask: number }[]): MultiState {
  const e = validateMulti(prev.config, quotes);
  if (e) throw new Error(`invalid quote on ${e.inst}: ${e.err}`);
  if (prev.done) return prev;
  const s: MultiState = structuredClone(prev);
  const c = s.config;
  const rng = new Rng((s.seed ^ ((s.round + 1) * 0x9e3779b1)) >>> 0);
  const post = posteriorMulti(c, s.signals);
  const fills: MultiFill[] = [];
  // arrivals interleaved across instruments, deterministic order
  for (let a = 0; a < c.arrivalsPerRound; a++) {
    for (let i = 0; i < n(c); i++) {
      const { bid, ask } = quotes[i];
      const informed = rng.bool(c.informedProb);
      let side: 'buy' | 'sell' | null = null;
      if (informed) {
        const est = s.V[i] + rng.normal(0, c.informedNoise);
        if (est > ask) side = 'sell';
        else if (est < bid) side = 'buy';
      } else if (rng.bool(Math.exp(-(ask - bid) / 2 / c.noiseDecay))) side = rng.bool() ? 'buy' : 'sell';
      if (!side) continue;
      const price = side === 'buy' ? bid : ask;
      const nextInv = s.inv.map((q, j) => (j === i ? q + (side === 'buy' ? 1 : -1) : q));
      if (Math.abs(nextInv[i]) > c.invLimit) { fills.push({ inst: i, side, price, informed, blocked: 'inv' }); continue; }
      if (Math.abs(exposure(c, nextInv)) > c.riskLimit + 1e-9 && Math.abs(exposure(c, nextInv)) > Math.abs(exposure(c, s.inv))) { fills.push({ inst: i, side, price, informed, blocked: 'risk' }); continue; }
      s.inv = nextInv;
      s.cash += side === 'buy' ? -price : price;
      s.cash -= c.feePerLot;
      s.fees += c.feePerLot;
      fills.push({ inst: i, side, price, informed });
    }
  }
  s.logs.push({ round: s.round, signals: s.signals[s.round], quotes: quotes.map((q) => ({ ...q })), post: post.mean, postSd: post.cov.map((r, i) => Math.sqrt(Math.max(0, r[i]))), fills, invAfter: [...s.inv], exposureAfter: exposure(c, s.inv), V: [...s.V] });
  s.round += 1;
  if (s.round >= c.rounds) s.done = true;
  else {
    if (c.driftSd) { const d = rng.normal(0, c.driftSd); s.F += d; s.V = s.V.map((v, i) => v + c.instruments[i].beta * d); }
    s.signals.push(drawSignals(c, s.V, rng, s.round));
  }
  return s;
}

export function markMulti(s: MultiState, marks: number[]) { return s.cash + s.inv.reduce((a, q, i) => a + q * marks[i], 0); }

export function settleMulti(s: MultiState) {
  const c = s.config;
  const live = s.logs.flatMap((l) => l.fills.filter((f) => !f.blocked).map((f) => ({ ...f, V: l.V[f.inst] })));
  const edgeOf = (f: (typeof live)[number]) => (f.side === 'buy' ? f.V - f.price : f.price - f.V);
  // value moves of open inventory (drift) also change P&L: P&L = Σ edges at fill time + Σ inv·ΔV − fees
  let carry = 0;
  for (let r = 1; r < s.logs.length; r++) s.logs[r - 1].invAfter.forEach((q, i) => (carry += q * (s.logs[r].V[i] - s.logs[r - 1].V[i])));
  if (s.logs.length) s.logs[s.logs.length - 1].invAfter.forEach((q, i) => (carry += q * (s.V[i] - s.logs[s.logs.length - 1].V[i])));
  const per = c.instruments.map((ins, i) => {
    const fi = live.filter((f) => f.inst === i);
    const errs = s.logs.map((l) => (l.quotes[i].bid + l.quotes[i].ask) / 2 - l.post[i]);
    const missed = s.logs.filter((l) => l.signals[i] == null);
    const missErr = missed.map((l) => Math.abs((l.quotes[i].bid + l.quotes[i].ask) / 2 - l.post[i]));
    return {
      sym: ins.sym,
      V: s.V[i],
      nFills: fi.length,
      informedEdge: fi.filter((f) => f.informed).reduce((a, f) => a + edgeOf(f), 0),
      noiseEdge: fi.filter((f) => !f.informed).reduce((a, f) => a + edgeOf(f), 0),
      meanAbsBayesErr: errs.reduce((a, x) => a + Math.abs(x), 0) / Math.max(1, errs.length),
      missedRounds: missed.length,
      meanAbsErrWhenMissing: missErr.length ? missErr.reduce((a, b) => a + b, 0) / missErr.length : null,
      inventoryAtEnd: s.inv[i],
    };
  });
  const pnl = markMulti(s, s.V);
  const edge = live.reduce((a, f) => a + edgeOf(f), 0);
  return {
    pnl,
    fees: s.fees,
    edge,
    carry,
    per,
    nBlockedInv: s.logs.flatMap((l) => l.fills).filter((f) => f.blocked === 'inv').length,
    nBlockedRisk: s.logs.flatMap((l) => l.fills).filter((f) => f.blocked === 'risk').length,
    maxAbsExposure: Math.max(0, ...s.logs.map((l) => Math.abs(l.exposureAfter))),
    maxGross: Math.max(0, ...s.logs.map((l) => l.invAfter.reduce((a, q) => a + Math.abs(q), 0))),
  };
}

export type MultiNote = { kind: 'good' | 'warn' | 'bad'; text: L };
export function coachMulti(s: MultiState): MultiNote[] {
  const r = settleMulti(s);
  const notes: MultiNote[] = [];
  for (const p of r.per) {
    if (p.informedEdge < 0) notes.push({ kind: 'bad', text: Lf('{0}: informed traders took {1} from you — your {0} quotes lagged the fair value.', '{0}: bilgili traderlar sizden {1} aldı — {0} kotalarınız adil değerin gerisinde kaldı.', p.sym, +(-p.informedEdge).toFixed(2)) });
    if (p.meanAbsErrWhenMissing != null) {
      const good = p.meanAbsErrWhenMissing <= 1.5 * s.config.instruments[r.per.indexOf(p)].signalSd * 0.5;
      notes.push({ kind: good ? 'good' : 'warn', text: Lf('{0}: in {1} rounds without a {0} signal your mid was on average {2} away from the posterior — {3}', '{0}: {0} sinyali olmayan {1} turda ortanız sonsaldan ortalama {2} uzaktı — {3}', p.sym, p.missedRounds, +p.meanAbsErrWhenMissing.toFixed(2), good ? L('you used the other instruments well.', 'diğer enstrümanları iyi kullandınız.') : L('move it with the correlated instruments (β × their change).', 'korelasyonlu enstrümanlarla birlikte (β × onların değişimi) kaydırın.')) });
    }
  }
  if (r.maxGross > 0 && r.maxAbsExposure <= 0.5 * r.maxGross) notes.push({ kind: 'good', text: Lf('Your factor exposure stayed small relative to gross inventory (max {0} vs gross {1}): inventory in one instrument was offset in another.', 'Faktör pozisyonunuz brüt envantere göre küçük kaldı (maks {0}, brüt {1}): bir enstrümandaki envanter diğerinde dengelendi.', +r.maxAbsExposure.toFixed(2), r.maxGross) });
  else if (r.maxGross > 0) notes.push({ kind: 'warn', text: Lf('Max factor exposure {0} with gross inventory {1}: lean quotes so that inventory in correlated instruments offsets (Σ β·inv ≈ 0).', 'Maks faktör pozisyonu {0}, brüt envanter {1}: korelasyonlu enstrümanlardaki envanter birbirini dengeleyecek şekilde kotaları eğin (Σ β·env ≈ 0).', +r.maxAbsExposure.toFixed(2), r.maxGross) });
  if (r.nBlockedRisk) notes.push({ kind: 'warn', text: Lf('{0} fills were blocked by the factor-risk limit.', '{0} dolum faktör risk limiti nedeniyle engellendi.', r.nBlockedRisk) });
  return notes;
}

// ------------------------------------------------------------------ 20 levels
/**
 * Multi-instrument levels 1–20: L1–6 two instruments that move one-for-one (β = 1, e.g. the same asset
 * on two venues); L7–12 a hedge-ratio pair (β = 0.5); L13–20 three instruments incl. an inverse one
 * (β = −1). Correlation, missing signals, informed flow, fees, limits and factor drift tighten together.
 */
export function mmMultiLevel(level: number): { config: MultiConfig; changes: L[] } {
  const k = Math.max(1, Math.min(20, Math.round(level))) - 1;
  const bB = k < 6 ? 1 : 0.5;
  const idio = +(Math.max(0.6, 3 - 0.12 * k)).toFixed(2);
  const sig = +(2 + 0.18 * k).toFixed(2);
  const instruments: Instrument[] = [
    { sym: 'A', beta: 1, c: 0, idioSd: 0, signalSd: sig },
    { sym: 'B', beta: bB, c: 100 * (1 - bB), idioSd: idio, signalSd: sig },
  ];
  if (k >= 12) instruments.push({ sym: 'C', beta: -1, c: 200, idioSd: idio, signalSd: sig });
  const config: MultiConfig = {
    instruments,
    factorMean: 100,
    factorSd: +(4 + 0.5 * k).toFixed(1),
    rounds: 6 + Math.round(k * 0.4),
    arrivalsPerRound: 2 + Math.floor(k / 5),
    informedProb: +(0.05 + 0.02 * k).toFixed(3),
    informedNoise: +(2 - 0.07 * k).toFixed(2),
    invLimit: 10 - Math.floor(k / 3),
    riskLimit: k < 8 ? 99 : 8 - Math.floor((k - 8) / 3),
    feePerLot: +(0.003 * k).toFixed(3),
    maxSpread: +(8 - 0.25 * k).toFixed(2),
    minSpread: +(0.6 - 0.02 * k).toFixed(2),
    noiseDecay: +(3 - 0.08 * k).toFixed(2),
    missProb: k < 3 ? 0 : +Math.min(0.55, 0.05 * (k - 2)).toFixed(2),
    driftSd: k >= 14 ? +(0.25 * (k - 13)).toFixed(2) : 0,
  };
  const corr = instruments.slice(1).map((x, j) => `${x.sym} ${+correlation(config, j + 1).toFixed(2)}`);
  return {
    config,
    changes: [
      Lf('{0} instruments: {1}', '{0} enstrüman: {1}', instruments.length, instruments.map((x) => `${x.sym} = ${x.beta === 1 && !x.c ? 'F' : `${x.beta}·F + ${x.c}`}${x.idioSd ? ' + η' : ''}`).join(', ')),
      Lf('Correlation with A: {0}', 'A ile korelasyon: {0}', corr.join(', ')),
      Lf('Factor σ = {0}; signal noise σ = {1}; idiosyncratic σ = {2}', 'Faktör σ = {0}; sinyal gürültüsü σ = {1}; özgün σ = {2}', config.factorSd, sig, idio),
      config.missProb ? Lf('Each signal is missing with probability {0}% (never all at once)', 'Her sinyal %{0} olasılıkla eksik (hepsi birden asla)', Math.round(config.missProb * 100)) : L('All signals are shown every round', 'Her tur tüm sinyaller gösterilir'),
      Lf('{0}% informed traders; inventory limit ±{1} per instrument; factor-risk limit ±{2}; fee {3}/lot', '%{0} bilgili trader; enstrüman başı envanter limiti ±{1}; faktör risk limiti ±{2}; lot başı ücret {3}', Math.round(config.informedProb * 100), config.invLimit, config.riskLimit >= 99 ? '∞' : config.riskLimit, config.feePerLot),
      Lf('{0} rounds × {1} arrivals per instrument; spread {2}–{3}', '{0} tur × enstrüman başı {1} geliş; spread {2}–{3}', config.rounds, config.arrivalsPerRound, config.minSpread, config.maxSpread),
      config.driftSd ? Lf('The factor moves every round (σ = {0}); all values move with their β', 'Faktör her tur hareket eder (σ = {0}); tüm değerler β’larıyla birlikte hareket eder', config.driftSd) : L('Hidden values are fixed for the game', 'Gizli değerler oyun boyunca sabit'),
    ],
  };
}
