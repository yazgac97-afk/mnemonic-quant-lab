/**
 * Exact expiry analysis of an option structure, numerically AND symbolically.
 *
 * At expiry every single-expiry structure is piecewise linear in the stock price S_T, with kinks only at
 * strikes. So the extreme values sit at S_T = 0, at a strike, or at +∞ (if the final slope is non-zero),
 * and every breakeven is the root of one linear piece. We evaluate those points numerically for the
 * instance and also carry the same computation symbolically (in terms of strike letters A–D, the stock
 * entry price S₀ and the net premium), which gives a formula that is correct by construction.
 */
import { bsm } from '../fin/options';
import { Rng } from '../../core/rng';
import { STRUCT_BY_ID, type LegSpec, type StructDef } from './catalog';

/* ------------------------------------------------------------------------------ linear expressions */

/** linear combination of symbols with numeric coefficients, plus a constant */
export type Lin = Record<string, number>; // '' = constant
const add = (a: Lin, b: Lin, m = 1): Lin => {
  const o: Lin = { ...a };
  for (const [k, v] of Object.entries(b)) o[k] = (o[k] ?? 0) + m * v;
  for (const k of Object.keys(o)) if (Math.abs(o[k]) < 1e-12) delete o[k];
  return o;
};
const scale = (a: Lin, m: number): Lin => add({}, a, m);
const sym = (k: string, c = 1): Lin => ({ [k]: c });
const ORDER = ['S0', 'A', 'B', 'C', 'D', 'P', ''];

/** pretty LaTeX for a linear expression, e.g. "B - A - P" */
export function linTex(a: Lin, names: Record<string, string> = {}): string {
  const keys = Object.keys(a).sort((x, y) => ORDER.indexOf(x) - ORDER.indexOf(y));
  if (!keys.length) return '0';
  let out = '';
  keys.forEach((k, i) => {
    const v = a[k];
    const neg = v < 0, abs = Math.abs(v);
    const name = names[k] ?? (k === 'S0' ? 'S_0' : k);
    const coef = k === '' ? fmtNum(abs) : abs === 1 ? '' : abs === 0.5 ? '\\tfrac12 ' : `${fmtNum(abs)}`;
    const term = k === '' ? coef : `${coef}${name}`;
    out += i === 0 ? (neg ? `-${term}` : term) : neg ? ` - ${term}` : ` + ${term}`;
  });
  return out;
}
const fmtNum = (x: number) => (Number.isInteger(x) ? String(x) : Number(x.toFixed(4)).toString());
export function linEval(a: Lin, env: Record<string, number>): number { return Object.entries(a).reduce((s, [k, v]) => s + v * (k === '' ? 1 : env[k]), 0); }

/* ------------------------------------------------------------------------------------- instances */

export interface Leg extends LegSpec { K?: number; premium: number; days: number; iv: number }
export interface Instance {
  struct: StructDef; S: number; step: number; strikes: number[]; legs: Leg[];
  r: number; iv: number; days: number; farDays: number;
  /** net premium paid per share (debit > 0, credit < 0); stock legs are not premiums */
  net: number;
  multiplier: number; // shares per contract (100)
}

export interface InstanceOpts { S?: number; step?: number; iv?: number; days?: number; farDays?: number; r?: number; round?: number; multiplier?: number }

const LABELS = ['A', 'B', 'C', 'D'];

/** price every leg with Black–Scholes (rounded to `round`) at the given market */
export function makeInstance(id: string, seed: number, o: InstanceOpts = {}): Instance {
  const struct = STRUCT_BY_ID[id];
  const rng = new Rng(seed);
  const S = o.S ?? rng.pick([20, 25, 30, 40, 45, 50, 60, 75, 80, 100, 120, 150, 200]) + rng.pick([0, 0.5, 1, 1.5, 2, -1, -2]);
  const step = o.step ?? (S < 30 ? 2.5 : S < 120 ? 5 : 10);
  const atm = Math.round(S / step) * step;
  const strikes = struct.off.map((d) => Math.max(step, atm + d * step));
  const iv = o.iv ?? rng.pick([0.2, 0.25, 0.3, 0.35, 0.4, 0.5]);
  const days = o.days ?? rng.pick([30, 45, 60, 90]);
  const farDays = o.farDays ?? days + rng.pick([30, 60, 90]);
  const r = o.r ?? rng.pick([0, 0.02, 0.03, 0.05]);
  const round = o.round ?? 0.05;
  const legs: Leg[] = struct.legs.map((l) => {
    if (l.kind === 'stock') return { ...l, premium: S, days: 0, iv };
    const K = strikes[l.k!];
    const d = l.far ? farDays : days;
    const raw = bsm({ S, K, T: d / 365, r, q: 0, sigma: iv, type: l.kind }).price;
    const premium = Math.max(round, Math.round(raw / round) * round);
    return { ...l, K, premium: +premium.toFixed(4), days: d, iv };
  });
  const net = +legs.filter((l) => l.kind !== 'stock').reduce((a, l) => a + l.side * l.qty * l.premium, 0).toFixed(6);
  return { struct, S, step, strikes, legs, r, iv, days, farDays, net, multiplier: o.multiplier ?? 100 };
}

/** build an instance from explicit book numbers (stock price, strikes, premiums) */
export function bookInstance(id: string, S: number, strikes: number[], premiums: number[], o: { days?: number; farDays?: number; r?: number; iv?: number } = {}): Instance {
  const struct = STRUCT_BY_ID[id];
  let pi = 0;
  const legs: Leg[] = struct.legs.map((l) => {
    if (l.kind === 'stock') return { ...l, premium: S, days: 0, iv: o.iv ?? 0.3 };
    return { ...l, K: strikes[l.k!], premium: premiums[pi++], days: l.far ? o.farDays ?? 180 : o.days ?? 30, iv: o.iv ?? 0.3 };
  });
  const net = +legs.filter((l) => l.kind !== 'stock').reduce((a, l) => a + l.side * l.qty * l.premium, 0).toFixed(6);
  const uniq = [...new Set(strikes)].sort((a, b) => a - b);
  const gaps = uniq.slice(1).map((k, i) => k - uniq[i]).filter((g) => g > 0);
  const step = gaps.length ? Math.min(...gaps) : Math.max(0.5, Math.round(S * 0.05 * 2) / 2);
  return { struct, S, step, strikes, legs, r: o.r ?? 0, iv: o.iv ?? 0.3, days: o.days ?? 30, farDays: o.farDays ?? 180, net, multiplier: 100 };
}

/* ------------------------------------------------------------------------------- expiry analysis */

export interface Point { x: Lin; xv: number; label: string } // a candidate S_T
export interface ExpiryAnalysis {
  /** P&L per share at S_T (single expiry only) */
  pnl: (ST: number) => number;
  /** symbolic P&L at each kink point and at S_T = 0 */
  points: { label: string; at: Lin; atV: number; pnl: Lin; pnlV: number }[];
  slopeRight: number; // slope beyond the highest strike
  slopes: number[]; // slope on each segment [0,k1], [k1,k2], …, [kn, ∞)
  maxProfit: { value: number; expr: Lin | null; at: string } ; // value Infinity if unlimited
  maxLoss: { value: number; expr: Lin | null; at: string }; // value -Infinity if unlimited (stored as negative P&L)
  breakevens: { value: number; expr: Lin }[];
}

const isSingle = (inst: Instance) => !inst.legs.some((l) => l.far);

/** symbolic intrinsic payoff of a leg at a point identified by its label index (−1 = S_T = 0) */
function legPayoffSym(l: Leg, ptLabel: number, ptSym: Lin): Lin {
  if (l.kind === 'stock') return scale(add(ptSym, sym('S0'), -1), l.side * l.qty);
  const k = l.k!;
  if (l.kind === 'call') return ptLabel > k ? scale(add(ptSym, sym(LABELS[k]), -1), l.side * l.qty) : ptLabel === k ? {} : {};
  return ptLabel < k ? scale(add(sym(LABELS[k]), ptSym, -1), l.side * l.qty) : {};
}

export function analyzeExpiry(inst: Instance): ExpiryAnalysis {
  if (!isSingle(inst)) throw new Error('analyzeExpiry: time spread');
  const env: Record<string, number> = { S0: inst.S, P: inst.net };
  inst.strikes.forEach((k, i) => { env[LABELS[i]] = k; });
  const usedLabels = [...new Set(inst.legs.filter((l) => l.kind !== 'stock').map((l) => l.k!))].sort((a, b) => a - b);
  const pnl = (ST: number) => inst.legs.reduce((a, l) => {
    if (l.kind === 'stock') return a + l.side * l.qty * (ST - inst.S);
    const iv = l.kind === 'call' ? Math.max(ST - l.K!, 0) : Math.max(l.K! - ST, 0);
    return a + l.side * l.qty * iv;
  }, 0) - inst.net;
  // points: S_T = 0 and each used strike
  const pts: { label: string; idx: number; at: Lin }[] = [{ label: 'S_T = 0', idx: -1, at: {} }, ...usedLabels.map((i) => ({ label: `S_T = ${LABELS[i]}`, idx: i, at: sym(LABELS[i]) }))];
  const points = pts.map((p) => {
    let v: Lin = {};
    for (const l of inst.legs) v = add(v, legPayoffSym(l, p.idx, p.at));
    v = add(v, sym('P'), -1);
    return { label: p.label, at: p.at, atV: linEval(p.at, env), pnl: v, pnlV: linEval(v, env) };
  });
  // slopes per segment
  const slopeAt = (x: number) => inst.legs.reduce((a, l) => {
    if (l.kind === 'stock') return a + l.side * l.qty;
    if (l.kind === 'call') return a + (x > l.K! ? l.side * l.qty : 0);
    return a + (x < l.K! ? -l.side * l.qty : 0);
  }, 0);
  const bounds = [0, ...usedLabels.map((i) => inst.strikes[i])];
  const slopes = bounds.map((b, i) => slopeAt(i + 1 < bounds.length ? (b + bounds[i + 1]) / 2 : b + 1));
  const slopeRight = slopes[slopes.length - 1];
  // extremes
  const cand = points.map((p) => ({ v: p.pnlV, e: p.pnl, at: p.label }));
  let maxProfit: ExpiryAnalysis['maxProfit'], maxLoss: ExpiryAnalysis['maxLoss'];
  if (slopeRight > 1e-12) maxProfit = { value: Infinity, expr: null, at: 'S_T → ∞' };
  else { const b = cand.reduce((x, y) => (y.v > x.v + 1e-9 ? y : x)); maxProfit = { value: b.v, expr: b.e, at: b.at }; }
  if (slopeRight < -1e-12) maxLoss = { value: -Infinity, expr: null, at: 'S_T → ∞' };
  else { const b = cand.reduce((x, y) => (y.v < x.v - 1e-9 ? y : x)); maxLoss = { value: b.v, expr: b.e, at: b.at }; }
  // breakevens: roots inside each segment, plus the open right segment
  const breakevens: { value: number; expr: Lin }[] = [];
  const near0 = (x: number) => Math.abs(x) < 1e-9;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    if (near0(a.pnlV) && i > 0) {
      // a zero at a kink is a breakeven unless the P&L is flat zero on both sides (e.g. a box)
      if (!(Math.abs(slopes[i - 1]) < 1e-12 && Math.abs(slopes[i]) < 1e-12)) breakevens.push({ value: a.atV, expr: a.at });
      continue;
    }
    const slope = slopes[i];
    if (Math.abs(slope) < 1e-12) continue;
    const right = i + 1 < points.length ? points[i + 1] : null;
    const rootV = a.atV - a.pnlV / slope;
    const inside = right ? rootV > a.atV + 1e-9 && rootV < right.atV - 1e-9 : rootV > a.atV + 1e-9;
    if (inside) breakevens.push({ value: rootV, expr: add(a.at, scale(a.pnl, -1 / slope)) });
  }
  return { pnl, points, slopeRight, slopes, maxProfit, maxLoss, breakevens };
}

/* ------------------------------------------------------------------------------------- greeks */

export interface NetGreeks { value: number; delta: number; gamma: number; theta: number; vega: number; rho: number }
/** net greeks per share-equivalent (multiply by 100 for one contract) at spot S, `daysPassed` after entry, vol shift */
export function netGreeks(inst: Instance, S = inst.S, daysPassed = 0, volShift = 0): NetGreeks {
  return inst.legs.reduce((g, l) => {
    if (l.kind === 'stock') return { ...g, value: g.value + l.side * l.qty * S, delta: g.delta + l.side * l.qty };
    const T = Math.max(0, l.days - daysPassed) / 365;
    const x = bsm({ S, K: l.K!, T, r: inst.r, q: 0, sigma: Math.max(0.01, l.iv + volShift), type: l.kind });
    const m = l.side * l.qty;
    return { value: g.value + m * x.price, delta: g.delta + m * x.delta, gamma: g.gamma + m * x.gamma, theta: g.theta + m * x.thetaPerDay, vega: g.vega + m * x.vegaPerPoint, rho: g.rho + m * x.rhoPerPoint };
  }, { value: 0, delta: 0, gamma: 0, theta: 0, vega: 0, rho: 0 });
}

/** P&L per share at spot S after `daysPassed` (model value minus entry cost); works for time spreads too */
export function pnlAt(inst: Instance, S: number, daysPassed: number, volShift = 0): number {
  const entry = inst.legs.reduce((a, l) => a + l.side * l.qty * (l.kind === 'stock' ? inst.S : l.premium), 0);
  return netGreeks(inst, S, daysPassed, volShift).value - entry;
}

export const STRIKE_LABELS = LABELS;
