/**
 * Calculator engine (27 Dec 2026) for the "Hesap makinesi" screen in both apps. Its own safe parser (no eval):
 *  - + − × ÷ ^ (right-assoc), unary ±, postfix ! and %, implicit multiplication ("2pi", "3(4+1)", "2sqrt(9)")
 *  - DEG / RAD for trigonometry, Ans, user variables ("x = 5"), constants pi, e, phi
 *  - scientific, combinatorics, statistics and distribution functions (see FN_HELP)
 * Kept separate from core/expr.ts, which verifies AI arithmetic and must not change.
 */
import { normCdf, normPdf } from './expr';

export class CalcError extends Error {}
export type AngleMode = 'deg' | 'rad';
export interface CalcEnv { angle: AngleMode; ans: number; vars: Record<string, number> }

type Node =
  | { k: 'num'; v: number }
  | { k: 'id'; name: string }
  | { k: 'un'; op: '-' | '+'; a: Node }
  | { k: 'post'; op: '!' | '%'; a: Node }
  | { k: 'bin'; op: '+' | '-' | '*' | '/' | '^'; a: Node; b: Node }
  | { k: 'call'; fn: string; args: Node[] };
type Tok = { t: 'num'; v: number } | { t: 'id'; v: string } | { t: 'op'; v: string };

// ---------- math helpers ----------
export function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0) throw new CalcError('n! needs n ≥ 0');
  if (Number.isInteger(n)) { if (n > 170) return Infinity; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
  return gamma(n + 1);
}
/** Lanczos approximation (g = 7), accurate to ~15 digits */
export function gamma(z: number): number {
  if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  z -= 1;
  let x = c[0];
  for (let i = 1; i < 9; i++) x += c[i] / (z + i);
  const t = z + 7.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
}
const needInt = (x: number, what: string) => { if (!Number.isInteger(x) || x < 0) throw new CalcError(`${what} must be a whole number ≥ 0`); };
export function nCr(n: number, r: number): number {
  needInt(n, 'n'); needInt(r, 'r');
  if (r > n) return 0;
  r = Math.min(r, n - r);
  let x = 1;
  for (let i = 1; i <= r; i++) x = (x * (n - r + i)) / i;
  return Math.round(x) === x || x > 1e15 ? x : Math.round(x);
}
export function nPr(n: number, r: number): number {
  needInt(n, 'n'); needInt(r, 'r');
  if (r > n) return 0;
  let x = 1;
  for (let i = 0; i < r; i++) x *= n - i;
  return x;
}
export function gcd(a: number, b: number): number { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) [a, b] = [b, a % b]; return a; }
export const lcm = (a: number, b: number) => (a && b ? Math.abs(Math.round(a) * Math.round(b)) / gcd(a, b) : 0);

const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);
export const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
export const mean = (xs: number[]) => { if (!xs.length) throw new CalcError('empty list'); return sum(xs) / xs.length; };
export function median(xs: number[]) { const s = sorted(xs); if (!s.length) throw new CalcError('empty list'); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
/** sample variance (n − 1) unless pop */
export function variance(xs: number[], pop = false) { const n = xs.length; if (n < (pop ? 1 : 2)) throw new CalcError(pop ? 'empty list' : 'need at least 2 values'); const m = mean(xs); return sum(xs.map((x) => (x - m) ** 2)) / (pop ? n : n - 1); }
export const stdev = (xs: number[], pop = false) => Math.sqrt(variance(xs, pop));
/** quantile with linear interpolation (Excel QUARTILE.INC / numpy default) */
export function quantile(xs: number[], q: number) { const s = sorted(xs); if (!s.length) throw new CalcError('empty list'); const h = (s.length - 1) * q, lo = Math.floor(h); return s[lo] + (h - lo) * ((s[Math.min(lo + 1, s.length - 1)]) - s[lo]); }
export function modes(xs: number[]): number[] { const m = new Map<number, number>(); xs.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1)); const top = Math.max(...m.values()); return top < 2 ? [] : [...m].filter(([, c]) => c === top).map(([v]) => v).sort((a, b) => a - b); }

export function binomPdf(n: number, p: number, k: number) { needInt(n, 'n'); checkP(p); if (!Number.isInteger(k) || k < 0 || k > n) return 0; return nCr(n, k) * p ** k * (1 - p) ** (n - k); }
export function binomCdf(n: number, p: number, k: number) { let s = 0; for (let i = 0; i <= Math.min(Math.floor(k), n); i++) s += binomPdf(n, p, i); return Math.min(1, s); }
export function poissonPdf(lam: number, k: number) { if (lam <= 0) throw new CalcError('λ must be > 0'); if (!Number.isInteger(k) || k < 0) return 0; return Math.exp(-lam + k * Math.log(lam) - logFact(k)); }
export function poissonCdf(lam: number, k: number) { let s = 0; for (let i = 0; i <= Math.floor(k); i++) s += poissonPdf(lam, i); return Math.min(1, s); }
export function geomPdf(p: number, k: number) { checkP(p); return !Number.isInteger(k) || k < 1 ? 0 : (1 - p) ** (k - 1) * p; }
export function geomCdf(p: number, k: number) { checkP(p); return k < 1 ? 0 : 1 - (1 - p) ** Math.floor(k); }
function logFact(k: number) { let s = 0; for (let i = 2; i <= k; i++) s += Math.log(i); return s; }
function checkP(p: number) { if (!(p >= 0 && p <= 1)) throw new CalcError('p must be between 0 and 1'); }
export const normalCdf = (x: number, mu = 0, sd = 1) => { if (sd <= 0) throw new CalcError('σ must be > 0'); return normCdf((x - mu) / sd); };
export const normalPdf = (x: number, mu = 0, sd = 1) => { if (sd <= 0) throw new CalcError('σ must be > 0'); return normPdf((x - mu) / sd) / sd; };
/** inverse normal — Acklam's rational approximation refined by one Halley step (|err| ~ 1e-15) */
export function invNorm(p: number, mu = 0, sd = 1): number {
  if (!(p > 0 && p < 1)) throw new CalcError('p must be strictly between 0 and 1');
  const a = [-39.69683028665376, 220.9460984245205, -275.928510446969, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  let x: number;
  if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  else if (p <= 1 - pl) { const q = p - 0.5, r = q * q; x = ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
  else { const q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  const e = normCdf(x) - p, u = e * Math.sqrt(2 * Math.PI) * Math.exp((x * x) / 2);
  x = x - u / (1 + (x * u) / 2);
  return mu + sd * x;
}

// ---------- function table ----------
type Fn = { n: [number, number]; f: (args: number[], env: CalcEnv) => number };
const toRad = (x: number, env: CalcEnv) => (env.angle === 'deg' ? (x * Math.PI) / 180 : x);
const fromRad = (x: number, env: CalcEnv) => (env.angle === 'deg' ? (x * 180) / Math.PI : x);
/** trig of exact multiples of 90° gives exact 0 / ±1 instead of 6e-17 */
const clean = (x: number) => (Math.abs(x) < 1e-15 ? 0 : Math.abs(x - Math.round(x)) < 1e-15 ? Math.round(x) : x);
const one = (f: (x: number) => number): Fn => ({ n: [1, 1], f: ([x]) => f(x) });
const LIST = 99;
export const FUNCS: Record<string, Fn> = {
  sin: { n: [1, 1], f: ([x], e) => clean(Math.sin(toRad(x, e))) },
  cos: { n: [1, 1], f: ([x], e) => clean(Math.cos(toRad(x, e))) },
  tan: { n: [1, 1], f: ([x], e) => { const r = toRad(x, e); if (Math.abs(Math.cos(r)) < 1e-15) throw new CalcError('tan is undefined here'); return clean(Math.tan(r)); } },
  asin: { n: [1, 1], f: ([x], e) => { if (Math.abs(x) > 1) throw new CalcError('asin needs −1 ≤ x ≤ 1'); return fromRad(Math.asin(x), e); } },
  acos: { n: [1, 1], f: ([x], e) => { if (Math.abs(x) > 1) throw new CalcError('acos needs −1 ≤ x ≤ 1'); return fromRad(Math.acos(x), e); } },
  atan: { n: [1, 1], f: ([x], e) => fromRad(Math.atan(x), e) },
  atan2: { n: [2, 2], f: ([y, x], e) => fromRad(Math.atan2(y, x), e) },
  sinh: one(Math.sinh), cosh: one(Math.cosh), tanh: one(Math.tanh), asinh: one(Math.asinh), acosh: one(Math.acosh), atanh: one(Math.atanh),
  sqrt: { n: [1, 1], f: ([x]) => { if (x < 0) throw new CalcError('√ of a negative number'); return Math.sqrt(x); } },
  cbrt: one(Math.cbrt),
  root: { n: [2, 2], f: ([x, k]) => { if (x < 0 && Number.isInteger(k) && k % 2) return -Math.pow(-x, 1 / k); if (x < 0) throw new CalcError('even root of a negative number'); return Math.pow(x, 1 / k); } },
  ln: { n: [1, 1], f: ([x]) => { if (x <= 0) throw new CalcError('ln needs x > 0'); return Math.log(x); } },
  log: { n: [1, 2], f: ([x, b]) => { if (x <= 0) throw new CalcError('log needs x > 0'); return b === undefined ? Math.log10(x) : Math.log(x) / Math.log(b); } },
  log2: { n: [1, 1], f: ([x]) => { if (x <= 0) throw new CalcError('log needs x > 0'); return Math.log2(x); } },
  exp: one(Math.exp),
  abs: one(Math.abs), sign: one(Math.sign),
  floor: one(Math.floor), ceil: one(Math.ceil), trunc: one(Math.trunc),
  round: { n: [1, 2], f: ([x, d = 0]) => { const m = 10 ** d; return Math.round(x * m) / m; } },
  mod: { n: [2, 2], f: ([a, b]) => { if (b === 0) throw new CalcError('mod by zero'); return ((a % b) + b) % b; } },
  fact: one(factorial), gamma: one(gamma),
  nCr: { n: [2, 2], f: ([n, r]) => nCr(n, r) }, C: { n: [2, 2], f: ([n, r]) => nCr(n, r) },
  nPr: { n: [2, 2], f: ([n, r]) => nPr(n, r) }, P: { n: [2, 2], f: ([n, r]) => nPr(n, r) },
  gcd: { n: [2, LIST], f: (a) => a.reduce(gcd) }, lcm: { n: [2, LIST], f: (a) => a.reduce(lcm) },
  min: { n: [1, LIST], f: (a) => Math.min(...a) }, max: { n: [1, LIST], f: (a) => Math.max(...a) },
  sum: { n: [1, LIST], f: sum }, mean: { n: [1, LIST], f: mean }, avg: { n: [1, LIST], f: mean }, median: { n: [1, LIST], f: median },
  var: { n: [2, LIST], f: (a) => variance(a) }, varp: { n: [1, LIST], f: (a) => variance(a, true) },
  stdev: { n: [2, LIST], f: (a) => stdev(a) }, stdevp: { n: [1, LIST], f: (a) => stdev(a, true) },
  binompdf: { n: [3, 3], f: ([n, p, k]) => binomPdf(n, p, k) }, binomcdf: { n: [3, 3], f: ([n, p, k]) => binomCdf(n, p, k) },
  poissonpdf: { n: [2, 2], f: ([l, k]) => poissonPdf(l, k) }, poissoncdf: { n: [2, 2], f: ([l, k]) => poissonCdf(l, k) },
  geompdf: { n: [2, 2], f: ([p, k]) => geomPdf(p, k) }, geomcdf: { n: [2, 2], f: ([p, k]) => geomCdf(p, k) },
  normpdf: { n: [1, 3], f: ([x, m, s]) => normalPdf(x, m, s) }, normcdf: { n: [1, 3], f: ([x, m, s]) => normalCdf(x, m, s) },
  invnorm: { n: [1, 3], f: ([p, m, s]) => invNorm(p, m, s) },
  rand: { n: [0, 0], f: () => Math.random() },
  randint: { n: [2, 2], f: ([a, b]) => Math.floor(a + Math.random() * (Math.floor(b) - Math.ceil(a) + 1)) },
};
export const CONSTS: Record<string, number> = { pi: Math.PI, π: Math.PI, e: Math.E, phi: (1 + Math.sqrt(5)) / 2, φ: (1 + Math.sqrt(5)) / 2, tau: 2 * Math.PI };
const RESERVED = new Set([...Object.keys(FUNCS), ...Object.keys(CONSTS), 'ans', 'Ans']);

// ---------- parser ----------
function tokenize(src: string): Tok[] {
  const s = src.replace(/×|·/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/\*\*/g, '^').replace(/√/g, 'sqrt');
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i));
      if (!m) throw new CalcError('bad number');
      out.push({ t: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue;
    }
    if (/[A-Za-z_πφ]/.test(c)) { const m = /^([πφ]|[A-Za-z_][A-Za-z_0-9]*)/.exec(s.slice(i))!; out.push({ t: 'id', v: m[0] }); i += m[0].length; continue; }
    if ('+-*/^(),;%!'.includes(c)) { out.push({ t: 'op', v: c === ';' ? ',' : c }); i++; continue; }
    throw new CalcError(`unexpected character “${c}”`);
  }
  return out;
}

export function parse(src: string): Node {
  const toks = tokenize(src);
  if (!toks.length) throw new CalcError('empty');
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === 'op' && (peek() as { v: string }).v === v;
  const startsPrimary = () => { const t = peek(); return !!t && (t.t === 'num' || t.t === 'id' || (t.t === 'op' && t.v === '(')); };
  const expr = (): Node => {
    let a = term();
    while (isOp('+') || isOp('-')) { const op = (toks[p++] as { v: string }).v as '+' | '-'; a = { k: 'bin', op, a, b: term() }; }
    return a;
  };
  const term = (): Node => {
    let a = unary();
    for (;;) {
      if (isOp('*') || isOp('/')) { const op = (toks[p++] as { v: string }).v as '*' | '/'; a = { k: 'bin', op, a, b: unary() }; }
      else if (startsPrimary()) a = { k: 'bin', op: '*', a, b: power() }; // implicit multiplication
      else return a;
    }
  };
  const unary = (): Node => {
    if (isOp('-')) { p++; return { k: 'un', op: '-', a: unary() }; }
    if (isOp('+')) { p++; return unary(); }
    return power();
  };
  const power = (): Node => {
    const base = postfix();
    if (isOp('^')) { p++; return { k: 'bin', op: '^', a: base, b: unary() }; } // right-assoc, −2^2 = −4, 2^−1 ok
    return base;
  };
  const postfix = (): Node => {
    let a = primary();
    while (isOp('!') || isOp('%')) { const op = (toks[p++] as { v: string }).v as '!' | '%'; a = { k: 'post', op, a }; }
    return a;
  };
  const primary = (): Node => {
    const t = toks[p++];
    if (!t) throw new CalcError('incomplete expression');
    if (t.t === 'num') return { k: 'num', v: t.v };
    if (t.t === 'id') {
      if (isOp('(') && FUNCS[t.v]) {
        p++;
        const args: Node[] = [];
        if (!isOp(')')) { args.push(expr()); while (isOp(',')) { p++; args.push(expr()); } }
        if (!isOp(')')) throw new CalcError('missing )');
        p++;
        return { k: 'call', fn: t.v, args };
      }
      if (FUNCS[t.v] && FUNCS[t.v].n[0] === 1 && startsPrimary()) return { k: 'call', fn: t.v, args: [power()] }; // "sin 30", "sqrt 9"
      return { k: 'id', name: t.v };
    }
    if (t.v === '(') { const e = expr(); if (isOp(')')) p++; /* tolerate missing closing ) at the end */ else if (p < toks.length) throw new CalcError('missing )'); return e; }
    throw new CalcError(`unexpected “${t.v}”`);
  };
  const e = expr();
  if (p < toks.length) throw new CalcError(`unexpected “${(toks[p] as { v: unknown }).v}”`);
  return e;
}

function ev(n: Node, env: CalcEnv): number {
  switch (n.k) {
    case 'num': return n.v;
    case 'id': {
      if (n.name === 'ans' || n.name === 'Ans') return env.ans;
      if (n.name in env.vars) return env.vars[n.name];
      if (n.name in CONSTS) return CONSTS[n.name];
      if (FUNCS[n.name]) throw new CalcError(`${n.name}( ) needs brackets`);
      throw new CalcError(`unknown name “${n.name}”`);
    }
    case 'un': return n.op === '-' ? -ev(n.a, env) : ev(n.a, env);
    case 'post': { const a = ev(n.a, env); return n.op === '!' ? factorial(a) : a / 100; }
    case 'call': {
      const f = FUNCS[n.fn];
      if (n.args.length < f.n[0] || n.args.length > f.n[1]) throw new CalcError(`${n.fn} takes ${f.n[0] === f.n[1] ? f.n[0] : `${f.n[0]}–${f.n[1] === LIST ? 'many' : f.n[1]}`} value(s)`);
      return f.f(n.args.map((a) => ev(a, env)), env);
    }
    case 'bin': {
      // "200 + 10%" = 220, "200 − 10%" = 180 (percent of the left side, like a desk calculator)
      if ((n.op === '+' || n.op === '-') && n.b.k === 'post' && n.b.op === '%') { const a = ev(n.a, env), pc = ev(n.b.a, env) / 100; return n.op === '+' ? a * (1 + pc) : a * (1 - pc); }
      const a = ev(n.a, env), b = ev(n.b, env);
      switch (n.op) {
        case '+': return a + b;
        case '-': return a - b;
        case '*': return a * b;
        case '/': if (b === 0) throw new CalcError('division by zero'); return a / b;
        case '^': { const r = Math.pow(a, b); if (Number.isNaN(r)) throw new CalcError('not a real number'); return r; }
      }
    }
  }
}

export interface CalcResult { value: number; assigned?: string }
/** evaluates one line; "name = expr" stores a variable */
export function calculate(line: string, env: CalcEnv): CalcResult {
  const m = /^\s*([A-Za-z_][A-Za-z_0-9]*)\s*=(?!=)(.*)$/.exec(line);
  if (m) {
    if (RESERVED.has(m[1])) throw new CalcError(`“${m[1]}” is a built-in name`);
    const value = ev(parse(m[2]), env);
    if (!Number.isFinite(value)) throw new CalcError('result is not finite');
    return { value, assigned: m[1] };
  }
  const value = ev(parse(line), env);
  if (Number.isNaN(value)) throw new CalcError('not a real number');
  return { value };
}

/** display: up to 12 significant digits, no float noise (0.1+0.2 → 0.3), exponent form for very large/small */
export function fmt(x: number, sig = 12): string {
  if (!Number.isInteger(sig) || sig < 1 || sig > 17) sig = 12;
  if (!Number.isFinite(x)) return x > 0 ? '∞' : x < 0 ? '−∞' : 'NaN';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e15 || a < 1e-9) return x.toExponential(Math.min(sig - 1, 11)).replace(/\.?0+e/, 'e').replace('e+', 'e');
  return String(parseFloat(x.toPrecision(sig)));
}
/** thousands grouping for the big display */
export function fmtGrouped(x: number): string {
  const s = fmt(x);
  if (/e/.test(s)) return s;
  const [i, d] = s.split('.');
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d ? `.${d}` : '');
}

/** the function list shown under the keypad */
export const FN_HELP: { fn: string; en: string; tr: string }[] = [
  { fn: 'sin(x) cos(x) tan(x)', en: 'trig (DEG/RAD)', tr: 'trigonometri (DEG/RAD)' },
  { fn: 'asin acos atan atan2(y,x)', en: 'inverse trig', tr: 'ters trigonometri' },
  { fn: 'sinh cosh tanh', en: 'hyperbolic', tr: 'hiperbolik' },
  { fn: 'sqrt(x) cbrt(x) root(x,n)', en: 'roots', tr: 'kökler' },
  { fn: 'ln(x) log(x) log(x,b) log2(x) exp(x)', en: 'logs & e^x', tr: 'logaritma ve e^x' },
  { fn: 'n! fact(x) gamma(x)', en: 'factorial, Γ', tr: 'faktöriyel, Γ' },
  { fn: 'nCr(n,r) nPr(n,r)', en: 'combinations, permutations', tr: 'kombinasyon, permütasyon' },
  { fn: 'gcd lcm mod(a,b)', en: 'number theory', tr: 'EBOB, EKOK, mod' },
  { fn: 'round(x,d) floor ceil abs', en: 'rounding', tr: 'yuvarlama' },
  { fn: 'sum mean median var stdev varp stdevp min max', en: 'statistics of a list', tr: 'liste istatistikleri' },
  { fn: 'binompdf(n,p,k) binomcdf(n,p,k)', en: 'binomial', tr: 'binom' },
  { fn: 'poissonpdf(λ,k) poissoncdf(λ,k)', en: 'Poisson', tr: 'Poisson' },
  { fn: 'geompdf(p,k) geomcdf(p,k)', en: 'geometric', tr: 'geometrik' },
  { fn: 'normcdf(x,μ,σ) normpdf invnorm(p,μ,σ)', en: 'normal distribution', tr: 'normal dağılım' },
  { fn: '200+10%  50%  x = 5  ans', en: 'percent, variables, last answer', tr: 'yüzde, değişken, son sonuç' },
];
