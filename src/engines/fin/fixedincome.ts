/**
 * Fixed income: dated coupon schedule, accrued interest, clean/dirty price, yield ↔ price,
 * Macaulay/modified duration, convexity, DV01; zero curves with stated interpolation; single-curve swaps.
 * Street convention: yield compounded at the coupon frequency, fractional first period w.
 */
import { addMonths, daysBetween, finite, nonneg, parseDate, pos, req, yearFraction, type DayCount, type ISODate } from './core';

export interface BondSpec { settlement: ISODate; maturity: ISODate; couponRate: number; freq: 1 | 2 | 4 | 12; face: number; dayCount: DayCount; redemption?: number }
export interface CashFlow { date: ISODate; amount: number; tYears: number; periods: number }

export function schedule(b: BondSpec): { prev: ISODate; next: ISODate; flows: CashFlow[]; accrualFraction: number } {
  parseDate(b.settlement); parseDate(b.maturity);
  req(b.maturity > b.settlement, 'maturity', 'Maturity must be after settlement.', 'Vade takas tarihinden sonra olmalı.');
  pos(b.face, 'face'); nonneg(b.couponRate, 'coupon');
  const months = 12 / b.freq;
  const dates: ISODate[] = [b.maturity];
  let k = 1;
  while (dates[0] > b.settlement) { dates.unshift(addMonths(b.maturity, -months * k)); k++; req(k < 2000, 'schedule', 'Schedule too long.', 'Ödeme planı çok uzun.'); }
  const prev = dates[0];
  const coupons = dates.slice(1);
  const next = coupons[0];
  const full = yearFraction(prev, next, b.dayCount);
  const accrualFraction = full > 0 ? yearFraction(prev, b.settlement, b.dayCount) / full : 0;
  const w = 1 - accrualFraction;
  const cpn = (b.couponRate / b.freq) * b.face;
  const flows = coupons.map((d, i) => ({ date: d, amount: cpn + (i === coupons.length - 1 ? (b.redemption ?? b.face) : 0), periods: i + w, tYears: (i + w) / b.freq }));
  return { prev, next, flows, accrualFraction };
}

export function bondFromYield(b: BondSpec, y: number) {
  finite(y, 'yield');
  req(1 + y / b.freq > 0, 'domain', 'Yield below −100% per period.', 'Getiri dönem başına −%100’ün altında.');
  const s = schedule(b);
  const v = 1 / (1 + y / b.freq);
  let dirty = 0, macN = 0, convN = 0;
  const rows = s.flows.map((f) => {
    const df = Math.pow(v, f.periods);
    const pv = f.amount * df;
    dirty += pv;
    macN += f.tYears * pv;
    convN += f.tYears * (f.tYears + 1 / b.freq) * pv;
    return { ...f, df, pv };
  });
  const accrued = (b.couponRate / b.freq) * b.face * s.accrualFraction;
  const macaulay = macN / dirty;
  const modified = macaulay / (1 + y / b.freq);
  const convexity = convN / (dirty * Math.pow(1 + y / b.freq, 2));
  return { dirty, clean: dirty - accrued, accrued, accrualFraction: s.accrualFraction, prevCoupon: s.prev, nextCoupon: s.next, macaulay, modified, convexity, dv01: modified * dirty * 1e-4, rows };
}

/** Yield from a CLEAN price (bisection on [−0.99·f, 10], monotone for positive cash flows). */
export function yieldFromClean(b: BondSpec, clean: number): number {
  pos(clean, 'clean price');
  let lo = -0.99 * b.freq + 1e-9, hi = 10;
  const f = (y: number) => bondFromYield(b, y).clean - clean;
  req(f(lo) > 0 && f(hi) < 0, 'ytm', 'No yield in [−99%, 1000%] reproduces this price.', 'Bu fiyatı veren getiri [−%99, %1000] aralığında yok.');
  for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; if (hi - lo < 1e-12) break; }
  return (lo + hi) / 2;
}

export function shockTable(b: BondSpec, y: number, shocksBp: number[]) {
  const base = bondFromYield(b, y);
  return shocksBp.map((bp) => {
    const dy = bp / 1e4;
    const exact = bondFromYield(b, y + dy).dirty;
    const durOnly = base.dirty * (1 - base.modified * dy);
    const durConv = base.dirty * (1 - base.modified * dy + 0.5 * base.convexity * dy * dy);
    return { bp, exact, durOnly, durConv, errDur: durOnly - exact, errDurConv: durConv - exact };
  });
}

// ------------------------------------------------------------------ zero curves

export type CurveInterp = 'linear-zero' | 'log-linear-df';
export interface ZeroCurve { tenors: number[]; zeros: number[]; comp: 'continuous' | 'annual'; interp: CurveInterp }

export function validateCurve(c: ZeroCurve) {
  req(c.tenors.length >= 2 && c.tenors.length === c.zeros.length, 'curve', 'A curve needs at least two tenor/rate pairs of equal length.', 'Bir eğri en az iki vade/oran çifti gerektirir.');
  for (let k = 0; k < c.tenors.length; k++) { pos(c.tenors[k], 'tenor'); finite(c.zeros[k], 'rate'); if (k) req(c.tenors[k] > c.tenors[k - 1], 'curve-order', 'Tenors must be strictly increasing.', 'Vadeler kesin artan olmalı.'); }
}
const toCont = (r: number, comp: ZeroCurve['comp']) => (comp === 'continuous' ? r : Math.log1p(r));

/** Continuously-compounded zero rate at t. Flat extrapolation outside the pillars (reported by `extrapolated`). */
export function zeroAt(c: ZeroCurve, t: number): { r: number; extrapolated: boolean } {
  const T = c.tenors, R = c.zeros.map((r) => toCont(r, c.comp));
  if (t <= T[0]) return { r: R[0], extrapolated: t < T[0] };
  if (t >= T[T.length - 1]) return { r: R[R.length - 1], extrapolated: t > T[T.length - 1] };
  let k = 1;
  while (T[k] < t) k++;
  const w = (t - T[k - 1]) / (T[k] - T[k - 1]);
  if (c.interp === 'linear-zero') return { r: R[k - 1] + w * (R[k] - R[k - 1]), extrapolated: false };
  const rt = R[k - 1] * T[k - 1] + w * (R[k] * T[k] - R[k - 1] * T[k - 1]); // linear in r·t ⇔ log-linear DF
  return { r: rt / t, extrapolated: false };
}
export const dfAt = (c: ZeroCurve, t: number) => Math.exp(-zeroAt(c, t).r * t);
export function forwardRate(c: ZeroCurve, t1: number, t2: number) {
  req(t2 > t1 && t1 >= 0, 'fwd', 'Forward period needs t₂ > t₁ ≥ 0.', 'Forward dönemi t₂ > t₁ ≥ 0 gerektirir.');
  const d1 = t1 === 0 ? 1 : dfAt(c, t1), d2 = dfAt(c, t2);
  return { continuous: Math.log(d1 / d2) / (t2 - t1), simple: (d1 / d2 - 1) / (t2 - t1) };
}
export type Shock = { kind: 'parallel'; bp: number } | { kind: 'twist'; pivot: number; bpPerYear: number } | { kind: 'key'; tenor: number; bp: number };
/** Shocks applied to the pillar zero rates (in the curve's own compounding). Key-rate = triangular bump between neighbouring pillars. */
export function shockCurve(c: ZeroCurve, s: Shock): ZeroCurve {
  const zeros = c.zeros.map((z, k) => {
    const t = c.tenors[k];
    if (s.kind === 'parallel') return z + s.bp / 1e4;
    if (s.kind === 'twist') return z + ((t - s.pivot) * s.bpPerYear) / 1e4;
    const j = c.tenors.indexOf(s.tenor);
    req(j >= 0, 'key', 'Key-rate tenor must be one of the curve pillars.', 'Anahtar vade eğri noktalarından biri olmalı.');
    return k === j ? z + s.bp / 1e4 : z;
  });
  return { ...c, zeros };
}

// ------------------------------------------------------------------ swaps (single-curve, educational)

export interface SwapInput { notional: number; fixedRate: number; years: number; freq: 1 | 2 | 4; curve: ZeroCurve; side: 'payer' | 'receiver' }
/**
 * Single-curve valuation (one curve both discounts and projects): float leg = N·(1 − DF(T)) for a swap starting today.
 * Multi-curve markets discount on OIS and project on IBOR/RFR curves — not modelled here.
 */
export function swapValue(s: SwapInput) {
  validateCurve(s.curve); pos(s.notional, 'notional'); pos(s.years, 'years');
  const n = Math.round(s.years * s.freq);
  req(Math.abs(n / s.freq - s.years) < 1e-9, 'swap-tenor', 'Maturity must be a whole number of payment periods.', 'Vade, ödeme dönemlerinin tam katı olmalı.');
  const tau = 1 / s.freq;
  const value = (curve: ZeroCurve) => {
    let annuity = 0;
    const rows = [];
    for (let k = 1; k <= n; k++) {
      const t = k * tau, df = dfAt(curve, t);
      annuity += tau * df;
      rows.push({ t, df, fwd: forwardRate(curve, (k - 1) * tau, t).simple });
    }
    const dfT = dfAt(curve, n * tau);
    const floatPV = s.notional * (1 - dfT);
    const fixedPV = s.notional * s.fixedRate * annuity;
    const par = (1 - dfT) / annuity;
    const pvPayer = floatPV - fixedPV;
    return { annuity, floatPV, fixedPV, par, pv: s.side === 'payer' ? pvPayer : -pvPayer, rows };
  };
  const base = value(s.curve);
  const up = value(shockCurve(s.curve, { kind: 'parallel', bp: 1 }));
  return { ...base, dv01: up.pv - base.pv, pv01Fixed: s.notional * base.annuity * 1e-4 };
}
export const daysToYears = (a: ISODate, b: ISODate) => daysBetween(a, b) / 365;
