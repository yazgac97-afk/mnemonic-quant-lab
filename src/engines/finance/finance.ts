/**
 * Deterministic financial mathematics. Every function is pure and convention-explicit:
 * annualisation and compounding conventions are separate named functions and are
 * never substituted for one another.
 */
import { normCdf, normPdf } from '../../core/expr';

// ---------------------------------------------------------------- Annualisation
/** Simple (linear): r = (F/S − 1) × basis/days */
export function annualiseLinear(periodReturn: number, days: number, basis = 365): number {
  return (periodReturn * basis) / days;
}
/** Compound (annual compounding): r = (1 + R)^{basis/days} − 1 */
export function annualiseCompound(periodReturn: number, days: number, basis = 365): number {
  return Math.pow(1 + periodReturn, basis / days) - 1;
}
/** Continuously compounded: r = ln(1 + R) × basis/days */
export function annualiseContinuous(periodReturn: number, days: number, basis = 365): number {
  return (Math.log(1 + periodReturn) * basis) / days;
}

// ---------------------------------------------------------------- Interest & discounting
export const simpleInterest = (P: number, r: number, t: number) => P * (1 + r * t);
export const compoundValue = (P: number, r: number, t: number, m = 1) => P * Math.pow(1 + r / m, m * t);
export const continuousValue = (P: number, r: number, t: number) => P * Math.exp(r * t);
export const effectiveAnnualRate = (r: number, m: number) => Math.pow(1 + r / m, m) - 1;
export const continuousToEffective = (rc: number) => Math.exp(rc) - 1;
export const dfSimple = (r: number, t: number) => 1 / (1 + r * t);
export const dfCompound = (r: number, t: number, m = 1) => Math.pow(1 + r / m, -m * t);
export const dfContinuous = (r: number, t: number) => Math.exp(-r * t);
export const presentValue = (fv: number, df: number) => fv * df;
export const zeroCouponPrice = (face: number, y: number, t: number, m = 1) => face * dfCompound(y, t, m);

// ---------------------------------------------------------------- Bonds
export interface BondSpec {
  face: number;
  couponRate: number; // annual
  years: number;
  freq: number; // payments per year
}
export function bondCashflows(b: BondSpec): { t: number; cf: number }[] {
  const n = Math.round(b.years * b.freq);
  const c = (b.face * b.couponRate) / b.freq;
  return Array.from({ length: n }, (_, i) => ({ t: (i + 1) / b.freq, cf: c + (i === n - 1 ? b.face : 0) }));
}
/** Price, Macaulay & modified duration, convexity, DV01 at yield y (compounded at bond frequency). */
export function bondAnalytics(b: BondSpec, y: number) {
  const cfs = bondCashflows(b);
  const m = b.freq;
  let price = 0;
  let wt = 0;
  let conv = 0;
  for (const { t, cf } of cfs) {
    const df = Math.pow(1 + y / m, -m * t);
    price += cf * df;
    wt += t * cf * df;
    conv += cf * df * t * (t + 1 / m);
  }
  const macaulay = wt / price;
  const modified = macaulay / (1 + y / m);
  const convexity = conv / (price * Math.pow(1 + y / m, 2));
  const dv01 = (modified * price) / 10000;
  return { price, macaulay, modified, convexity, dv01 };
}
/** Price change estimate: ΔP ≈ −D_mod·P·Δy + ½·C·P·Δy² */
export function priceChangeApprox(price: number, modDur: number, convexity: number, dy: number) {
  return -modDur * price * dy + 0.5 * convexity * price * dy * dy;
}

/** Forward rate between t1 and t2 from zero rates (continuous): f = (r2 t2 − r1 t1)/(t2 − t1) */
export function forwardRateContinuous(r1: number, t1: number, r2: number, t2: number) {
  return (r2 * t2 - r1 * t1) / (t2 - t1);
}
/** Simple-compounded forward rate from discount factors. */
export function forwardRateSimple(df1: number, df2: number, t1: number, t2: number) {
  return (df1 / df2 - 1) / (t2 - t1);
}

// ---------------------------------------------------------------- FX
/**
 * Covered interest parity with simple money-market interest:
 *   F = S × (1 + r_quote × d/B_quote) / (1 + r_base × d/B_base)
 * for a pair quoted BASE/QUOTE (units of quote per 1 base), e.g. USD/TRY: base USD, quote TRY.
 * Day-count bases are explicit parameters (e.g. ACT/360 or ACT/365) — the user chooses.
 */
export function fxForwardCIP(spot: number, rQuote: number, rBase: number, days: number, basisQuote: number, basisBase: number) {
  return (spot * (1 + (rQuote * days) / basisQuote)) / (1 + (rBase * days) / basisBase);
}
/** Implied quote-currency yield from a traded forward (inverting CIP, simple interest). */
export function impliedQuoteYield(spot: number, fwd: number, rBase: number, days: number, basisQuote: number, basisBase: number) {
  return ((fwd / spot) * (1 + (rBase * days) / basisBase) - 1) * (basisQuote / days);
}
export const forwardPoints = (spot: number, fwd: number, pipFactor = 10000) => (fwd - spot) * pipFactor;

// ---------------------------------------------------------------- Futures
/** Cost-of-carry fair value with continuous rates: F = S·e^{(r − q)T} */
export function futuresFairContinuous(S: number, r: number, q: number, T: number) {
  return S * Math.exp((r - q) * T);
}
/** Simple-interest fair value with discrete dividends: F = (S − PV(div))·(1 + r·d/B) */
export function futuresFairSimple(S: number, r: number, days: number, basis: number, pvDividends = 0) {
  return (S - pvDividends) * (1 + (r * days) / basis);
}
/** Implied financing yield from a futures price, all three conventions explicitly labelled. */
export function impliedFinancing(S: number, F: number, days: number, basis = 365, pvDividends = 0) {
  const R = F / (S - pvDividends) - 1;
  return {
    periodReturn: R,
    linear: annualiseLinear(R, days, basis),
    compound: annualiseCompound(R, days, basis),
    continuous: annualiseContinuous(R, days, basis),
  };
}

// ---------------------------------------------------------------- Options
export type OptType = 'call' | 'put';
export interface BsmInput {
  S: number;
  K: number;
  T: number; // years
  r: number; // continuous risk-free
  q: number; // continuous dividend / foreign rate
  sigma: number;
  type: OptType;
}
export function bsm(i: BsmInput) {
  const { S, K, T, r, q, sigma, type } = i;
  if (T <= 0 || sigma <= 0) {
    const intrinsic = Math.max(0, type === 'call' ? S - K : K - S);
    return { price: intrinsic, delta: type === 'call' ? (S > K ? 1 : 0) : S < K ? -1 : 0, gamma: 0, vega: 0, theta: 0, rho: 0, d1: NaN, d2: NaN };
  }
  const sq = sigma * Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r - q + 0.5 * sigma * sigma) * T) / sq;
  const d2 = d1 - sq;
  const dq = Math.exp(-q * T);
  const dr = Math.exp(-r * T);
  const call = type === 'call';
  const price = call ? S * dq * normCdf(d1) - K * dr * normCdf(d2) : K * dr * normCdf(-d2) - S * dq * normCdf(-d1);
  const delta = call ? dq * normCdf(d1) : dq * (normCdf(d1) - 1);
  const gamma = (dq * normPdf(d1)) / (S * sq);
  const vega = S * dq * normPdf(d1) * Math.sqrt(T); // per 1.00 vol
  const theta = call
    ? (-S * dq * normPdf(d1) * sigma) / (2 * Math.sqrt(T)) - r * K * dr * normCdf(d2) + q * S * dq * normCdf(d1)
    : (-S * dq * normPdf(d1) * sigma) / (2 * Math.sqrt(T)) + r * K * dr * normCdf(-d2) - q * S * dq * normCdf(-d1);
  const rho = call ? K * T * dr * normCdf(d2) : -K * T * dr * normCdf(-d2);
  return { price, delta, gamma, vega, theta, rho, d1, d2 };
}
/** Black-76 on a forward/futures price F. */
export function black76(F: number, K: number, T: number, r: number, sigma: number, type: OptType) {
  const sq = sigma * Math.sqrt(T);
  const d1 = (Math.log(F / K) + 0.5 * sigma * sigma * T) / sq;
  const d2 = d1 - sq;
  const df = Math.exp(-r * T);
  const price = type === 'call' ? df * (F * normCdf(d1) - K * normCdf(d2)) : df * (K * normCdf(-d2) - F * normCdf(-d1));
  const delta = type === 'call' ? df * normCdf(d1) : -df * normCdf(-d1);
  return { price, delta, d1, d2 };
}
/** Put–call parity residual: C − P − (S e^{−qT} − K e^{−rT}); zero when consistent. */
export function parityResidual(C: number, P: number, S: number, K: number, r: number, q: number, T: number) {
  return C - P - (S * Math.exp(-q * T) - K * Math.exp(-r * T));
}
/** Implied vol by bisection on BSM (robust, monotone in σ). */
export function impliedVol(price: number, i: Omit<BsmInput, 'sigma'>): number {
  let lo = 1e-4;
  let hi = 5;
  for (let k = 0; k < 120; k++) {
    const mid = (lo + hi) / 2;
    if (bsm({ ...i, sigma: mid }).price > price) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}
/** ATM straddle rule of thumb: ≈ 0.8 · S · σ · √T. */
export const atmStraddleApprox = (S: number, sigma: number, T: number) => 0.8 * S * sigma * Math.sqrt(T);

// ---------------------------------------------------------------- Risk
export const zScores: Record<string, number> = { '0.95': 1.6448536, '0.975': 1.959964, '0.99': 2.3263479 };
/** Parametric (normal) VaR and Expected Shortfall for a position value and daily vol. */
export function parametricVaR(value: number, dailyVol: number, conf: number, days = 1) {
  const z = invNorm(conf);
  const sd = value * dailyVol * Math.sqrt(days);
  const varAmt = z * sd;
  const es = (sd * normPdf(z)) / (1 - conf);
  return { var: varAmt, es, z };
}
/** Historical VaR/ES from a P&L sample (losses positive). */
export function historicalVaR(pnl: number[], conf: number) {
  const losses = pnl.map((x) => -x).sort((a, b) => a - b);
  const idx = Math.min(losses.length - 1, Math.ceil(conf * losses.length) - 1);
  const v = losses[idx];
  const tail = losses.slice(idx);
  return { var: v, es: tail.reduce((s, x) => s + x, 0) / tail.length };
}
/** Kelly fraction for a binary bet: f* = (bp − q)/b, b = net odds. */
export const kellyBinary = (p: number, b: number) => (b * p - (1 - p)) / b;
/** Kelly for a continuous asset (approx): f* = μ / σ². */
export const kellyContinuous = (mu: number, sigma: number) => mu / (sigma * sigma);

/** Acklam's inverse normal CDF approximation (rel. error < 1.15e-9). */
export function invNorm(p: number): number {
  if (p <= 0 || p >= 1) throw new RangeError('invNorm: p in (0,1)');
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  let q: number, r: number;
  if (p < pl) {
    q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 1 - pl) {
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  q = p - 0.5;
  r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

// ---------------------------------------------------------------- Swaps / sensitivities
/** Par swap rate from discount factors at fixed-leg payment dates with accrual fractions. */
export function parSwapRate(dfs: number[], accruals: number[]) {
  const annuity = dfs.reduce((s, df, i) => s + df * accruals[i], 0);
  return (1 - dfs[dfs.length - 1]) / annuity;
}
/** PV01 of a fixed leg: notional × annuity × 1bp. */
export function swapPV01(notional: number, dfs: number[], accruals: number[]) {
  return notional * dfs.reduce((s, df, i) => s + df * accruals[i], 0) * 1e-4;
}

// ---------------------------------------------------------------- Portfolio
export const portfolioReturn = (w: number[], r: number[]) => w.reduce((s, wi, i) => s + wi * r[i], 0);
export function portfolioVol2(w1: number, s1: number, w2: number, s2: number, rho: number) {
  return Math.sqrt(w1 * w1 * s1 * s1 + w2 * w2 * s2 * s2 + 2 * w1 * w2 * rho * s1 * s2);
}
export const annualiseVol = (dailyVol: number, days = 252) => dailyVol * Math.sqrt(days);
export const hedgeRatioMinVar = (rho: number, sigmaS: number, sigmaF: number) => (rho * sigmaS) / sigmaF;
export function deltaNotional(delta: number, contracts: number, multiplier: number, S: number) {
  return delta * contracts * multiplier * S;
}
