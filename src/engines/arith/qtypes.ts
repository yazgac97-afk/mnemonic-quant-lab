/**
 * Question bank for trading-firm style mental-math tests. Every question is generated from a seed
 * (unlimited, reproducible) and has an exact rational answer (Fraction), so grading never drifts.
 *
 * Kinds follow what preparation sites and candidate reports describe for these tests: integer
 * + − × ÷, decimals, fractions, percentages, missing-number ("fill the gap") forms, chained and large
 * multiplications, fraction ↔ decimal conversions and estimation questions with spread-out choices.
 */
import { Fraction } from '../../core/fraction';
import { Rng } from '../../core/rng';
import { L, type L as LT } from '../../i18n/core';
import type { MathQuestion } from '../math/types';
import { checkAnswer } from '../math/check';

export type Diff = 'easy' | 'medium' | 'hard';
export type QKind =
  | 'int-add' | 'int-sub' | 'int-mul' | 'int-div'
  | 'dec-add' | 'dec-sub' | 'dec-mul' | 'dec-div'
  | 'frac-add' | 'frac-sub' | 'frac-mul' | 'frac-div' | 'frac-of'
  | 'frac-dec' | 'pct-of' | 'pct-chg' | 'missing' | 'chain' | 'large' | 'estimate'
  | 'powers' | 'compare' | 'ratio' | 'missing-digit' | 'sqrt' | 'long-sum' | 'dec-big' | 'prob-basic';

export const KIND_NAME: Record<QKind, LT> = {
  'int-add': L('Integer addition', 'Tam sayı toplama'), 'int-sub': L('Integer subtraction', 'Tam sayı çıkarma'),
  'int-mul': L('Integer multiplication', 'Tam sayı çarpma'), 'int-div': L('Integer division', 'Tam sayı bölme'),
  'dec-add': L('Decimal addition', 'Ondalık toplama'), 'dec-sub': L('Decimal subtraction', 'Ondalık çıkarma'),
  'dec-mul': L('Decimal multiplication', 'Ondalık çarpma'), 'dec-div': L('Decimal division', 'Ondalık bölme'),
  'frac-add': L('Fraction addition', 'Kesir toplama'), 'frac-sub': L('Fraction subtraction', 'Kesir çıkarma'),
  'frac-mul': L('Fraction multiplication', 'Kesir çarpma'), 'frac-div': L('Fraction division', 'Kesir bölme'),
  'frac-of': L('Fraction of a number', 'Bir sayının kesri'), 'frac-dec': L('Fraction → decimal', 'Kesir → ondalık'),
  'pct-of': L('Percentage of a number', 'Bir sayının yüzdesi'), 'pct-chg': L('Percentage change', 'Yüzde değişim'),
  missing: L('Missing number', 'Eksik sayı'), chain: L('Chained multiplication', 'Zincir çarpım'),
  large: L('Large numbers', 'Büyük sayılar'), estimate: L('Estimation (closest option)', 'Tahmin (en yakın seçenek)'),
  powers: L('Powers', 'Kuvvetler'), compare: L('Largest / smallest value', 'En büyük / en küçük değer'), ratio: L('Ratios', 'Oranlar'),
  'missing-digit': L('Missing digit', 'Eksik rakam'), sqrt: L('Square roots', 'Karekökler'), 'long-sum': L('Long sums with decimals', 'Ondalıklı uzun toplamlar'),
  'dec-big': L('4-digit + − with decimals', 'Ondalıklı 4 basamaklı + −'), 'prob-basic': L('Quick probability', 'Hızlı olasılık'),
};

export const ALL_KINDS = Object.keys(KIND_NAME) as QKind[];

export interface TMQ {
  kind: QKind;
  diff: Diff;
  text: string;
  answer: Fraction;
  /** canonical answer as shown */
  display: string;
  /** typed answers: accept decimals rounded to this many places (non-terminating answers) */
  dp?: number;
  /** estimation / comparison: only multiple choice */
  mcOnly?: boolean;
  /** fixed options (comparison questions: the expressions themselves) */
  choices?: string[];
  /** a worded prompt shown above the expression (both languages) */
  prompt?: LT;
  /** question taken from the app's generators: graded with its own checker */
  mq?: MathQuestion;
}

const fr = (n: number, d = 1) => new Fraction(BigInt(n), BigInt(d));
const dec = (s: string) => Fraction.parse(s)!;
/** k-decimal number with value in [lo, hi] (k decimals exactly, last digit non-zero) */
function decNum(rng: Rng, lo: number, hi: number, k: number): string {
  for (;;) {
    const v = rng.int(Math.round(lo * 10 ** k), Math.round(hi * 10 ** k));
    if (k > 0 && v % 10 === 0) continue;
    return (v / 10 ** k).toFixed(k);
  }
}
function show(f: Fraction): string {
  if (f.isInteger()) return f.n.toString();
  if (f.terminates()) return trimDec(f.toDecimalString(10));
  return `${f.n}/${f.d}`;
}
const trimDec = (s: string) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);
const nz = (rng: Rng, lo: number, hi: number, round: boolean) => { for (;;) { const v = rng.int(lo, hi); if (round || v % 10 !== 0) return v; } };

/** Unit fractions and common fractions with their decimals — the table these tests lean on. */
const DENOMS: Record<Diff, number[]> = { easy: [2, 4, 5, 8, 10], medium: [3, 6, 8, 12, 16, 20, 25], hard: [7, 9, 11, 12, 13, 15, 16, 32, 40] };

function fraction(rng: Rng, d: Diff): Fraction {
  const den = rng.pick(DENOMS[d]);
  const num = rng.int(1, den - 1);
  return fr(num, den);
}

type Gen = (rng: Rng, d: Diff) => Omit<TMQ, 'kind' | 'diff' | 'display'> & { display?: string };

const G: Record<QKind, Gen> = {
  'int-add': (r, d) => { const [lo, hi] = d === 'easy' ? [10, 99] : d === 'medium' ? [100, 999] : [1000, 9999]; const a = nz(r, lo, hi, d === 'easy'), b = nz(r, lo, hi, d === 'easy'); return { text: `${a} + ${b}`, answer: fr(a + b) }; },
  'int-sub': (r, d) => { const [lo, hi] = d === 'easy' ? [10, 99] : d === 'medium' ? [100, 999] : [1000, 9999]; let a = nz(r, lo, hi, d === 'easy'), b = nz(r, lo, hi, d === 'easy'); if (b > a) [a, b] = [b, a]; if (a === b) a++; return { text: `${a} − ${b}`, answer: fr(a - b) }; },
  'int-mul': (r, d) => { const a = d === 'easy' ? r.int(2, 12) : d === 'medium' ? nz(r, 11, 99, false) : nz(r, 101, 999, false); const b = d === 'easy' ? r.int(2, 12) * (r.bool(0.4) ? 10 : 1) : d === 'medium' ? r.int(3, 19) : nz(r, 11, 99, false); return { text: `${a} × ${b}`, answer: fr(a * b) }; },
  'int-div': (r, d) => { const b = d === 'easy' ? r.int(2, 12) : d === 'medium' ? r.int(3, 19) : nz(r, 11, 49, false); const q = d === 'easy' ? r.int(2, 12) : d === 'medium' ? r.int(12, 99) : r.int(21, 199); return { text: `${b * q} ÷ ${b}`, answer: fr(q) }; },
  'dec-add': (r, d) => { const k = d === 'easy' ? 1 : d === 'medium' ? 2 : 3; const a = decNum(r, 0.01, d === 'hard' ? 9.99 : 99, k), b = decNum(r, 0.01, 99, d === 'easy' ? 1 : r.int(1, k)); return { text: `${a} + ${b}`, answer: dec(a).add(dec(b)) }; },
  'dec-sub': (r, d) => { const k = d === 'easy' ? 1 : d === 'medium' ? 2 : 3; let a = decNum(r, 1, 99, k), b = decNum(r, 0.01, 99, r.int(1, k)); if (dec(b).cmp(dec(a)) > 0) [a, b] = [b, a]; return { text: `${a} − ${b}`, answer: dec(a).sub(dec(b)) }; },
  'dec-mul': (r, d) => {
    if (d === 'easy') { const a = r.int(2, 99), b = r.pick(['0.5', '0.25', '1.5', '0.2', '0.1', '2.5', '0.75']); return { text: `${a} × ${b}`, answer: fr(a).mul(dec(b)) }; }
    if (d === 'medium') { const a = decNum(r, 1, 9.9, 1), b = decNum(r, 0.1, 9.9, r.int(1, 2)); return { text: `${a} × ${b}`, answer: dec(a).mul(dec(b)) }; }
    const a = r.pick([r.int(11, 999), decNum(r, 10, 99, 1)]), b = r.pick(['0.0625', '0.125', '0.375', '3.65', '0.875', '1.25', '0.045', '2.75', decNum(r, 0.01, 0.99, 2)]);
    return { text: `${a} × ${b}`, answer: dec(String(a)).mul(dec(b)) };
  },
  'dec-div': (r, d) => {
    // exact quotients: dividend = quotient × divisor
    const div = d === 'easy' ? r.pick(['0.5', '0.25', '0.2', '0.1', '2.5']) : d === 'medium' ? r.pick(['0.4', '0.8', '1.5', '0.04', '1.25', '0.75', '0.6']) : r.pick(['0.125', '0.0625', '0.075', '1.6', '0.375', '0.048', '2.25']);
    const q = d === 'easy' ? r.int(2, 40) : d === 'medium' ? r.int(4, 120) : r.int(8, 400);
    const dividend = fr(q).mul(dec(div));
    return { text: `${show(dividend)} ÷ ${div}`, answer: fr(q) };
  },
  'frac-add': (r, d) => { const a = fraction(r, d), b = fraction(r, d); return { text: `${a.n}/${a.d} + ${b.n}/${b.d}`, answer: a.add(b) }; },
  'frac-sub': (r, d) => { let a = fraction(r, d), b = fraction(r, d); if (b.cmp(a) > 0) [a, b] = [b, a]; if (a.eq(b)) a = a.add(fr(1)); return { text: `${a.n}/${a.d} − ${b.n}/${b.d}`, answer: a.sub(b) }; },
  'frac-mul': (r, d) => { const a = fraction(r, d), b = fraction(r, d); return { text: `${a.n}/${a.d} × ${b.n}/${b.d}`, answer: a.mul(b) }; },
  'frac-div': (r, d) => { const a = fraction(r, d), b = fraction(r, d); return { text: `${a.n}/${a.d} ÷ ${b.n}/${b.d}`, answer: a.div(b) }; },
  'frac-of': (r, d) => { const f = fraction(r, d); const m = Number(f.d) * (d === 'easy' ? r.int(2, 12) : d === 'medium' ? r.int(5, 40) : r.int(11, 125)); return { text: `${f.n}/${f.d} × ${m}`, answer: f.mul(fr(m)) }; },
  'frac-dec': (r, d) => {
    const den = r.pick(d === 'easy' ? [2, 4, 5, 8, 10, 20, 25] : d === 'medium' ? [3, 6, 8, 12, 16, 40, 50] : [7, 9, 11, 12, 13, 15, 32, 64]);
    const f = fr(r.int(1, den - 1), den);
    const dp = f.terminates() ? undefined : 4;
    return { text: `${f.n}/${f.d} = ${dp ? '0.????' : '?'}`, answer: f, dp, display: f.terminates() ? show(f) : f.toDecimalString(4) };
  },
  'pct-of': (r, d) => {
    const p = d === 'easy' ? r.pick([5, 10, 20, 25, 50, 75]) : d === 'medium' ? r.pick([15, 12, 35, 45, 18, 65, 2.5, 7.5]) : r.pick([17, 23, 37, 0.5, 12.5, 3.75, 1.2, 135]);
    const x = d === 'easy' ? r.int(2, 40) * 10 : d === 'medium' ? r.int(11, 400) * (r.bool() ? 10 : 1) : r.int(101, 9999);
    return { text: `${p}% × ${x}`, answer: Fraction.parse(String(p))!.mul(fr(x)).div(fr(100)) };
  },
  'pct-chg': (r, d) => {
    const base = d === 'easy' ? r.int(2, 20) * 10 : d === 'medium' ? r.int(20, 500) : r.int(101, 2000);
    const p = d === 'easy' ? r.pick([10, 20, 25, 50, -10, -20, -50]) : d === 'medium' ? r.pick([5, 15, 30, -5, -15, -25, 12.5]) : r.pick([1.5, 2.5, -3.5, 7.5, -12.5, 17, -8]);
    const v = fr(base).mul(fr(100).add(Fraction.parse(String(p))!)).div(fr(100));
    return { text: `${base} ${p >= 0 ? '+' : '−'} ${Math.abs(p)}%`, answer: v };
  },
  missing: (r, d) => {
    const t = r.int(0, d === 'easy' ? 1 : 3);
    if (t === 0) { const a = r.int(2, d === 'easy' ? 12 : 25), b = r.int(2, d === 'easy' ? 12 : 40); return { text: `? × ${a} = ${a * b}`, answer: fr(b) }; }
    if (t === 1) { const a = r.int(10, d === 'easy' ? 99 : 999), b = r.int(10, 999); return { text: `${a} + ? = ${a + b}`, answer: fr(b) }; }
    if (t === 2) { const den = r.pick([4, 8, 16, 20, 25, 40]); const n = r.int(1, den - 1); const f = fr(n, den); return { text: `? / ${den} = ${show(f)}`, answer: fr(n) }; }
    const a = decNum(r, 1, 20, 2), b = decNum(r, 1, 20, 2); return { text: `${a} + ? = ${show(dec(a).add(dec(b)))}`, answer: dec(b) };
  },
  chain: (r, d) => {
    const xs = d === 'easy' ? [r.pick([2, 4, 5, 25]), r.int(2, 12), r.pick([2, 4, 5])] : d === 'medium' ? [r.int(2, 15), r.int(2, 15), r.int(2, 15)] : [r.int(3, 19), r.pick(['0.5', '1.5', '2.5', '0.25', '1.2']), r.int(11, 49)];
    let a = fr(1); for (const x of xs) a = a.mul(Fraction.parse(String(x))!);
    return { text: xs.join(' × '), answer: a };
  },
  large: (r, d) => {
    const t = r.int(0, 2);
    if (t === 0) { const a = r.int(d === 'easy' ? 100 : 1000, d === 'hard' ? 99999 : 9999), b = r.int(3, d === 'hard' ? 99 : 12); return { text: `${a} × ${b}`, answer: fr(a * b) }; }
    if (t === 1) { const b = r.pick([7, 11, 13, 25, 125, 37]); const q = r.int(d === 'easy' ? 100 : 1000, d === 'hard' ? 99999 : 20020); return { text: `${b * q} ÷ ${b}`, answer: fr(q) }; }
    const a = r.int(101, 999), b = Fraction.parse(`${r.int(1, 9)}.${r.int(10, 99)}`)!; return { text: `${a} × ${show(b)}`, answer: fr(a).mul(b) };
  },
  powers: (r, d) => {
    const [b, e] = d === 'easy' ? [r.pick([2, 3, 5, 10]), r.int(2, 4)] : d === 'medium' ? r.pick([[2, r.int(5, 12)], [3, r.int(3, 6)], [r.int(11, 19), 2], [r.pick([4, 5, 6, 7]), 3]]) : r.pick([[2, r.int(10, 16)], [r.int(11, 15), 3], [r.pick(['1.1', '1.2', '1.5', '0.2', '0.5', '0.3']), r.int(2, 3)], [r.int(21, 35), 2]]);
    const v = Fraction.parse(String(b))!.pow(Number(e));
    return { text: `${b}^${e}`, answer: v };
  },
  compare: (r, d) => {
    // four expressions with distinct values; ask for the largest or smallest
    const mk = (): [string, Fraction] => {
      const t = r.int(0, d === 'easy' ? 1 : 3);
      if (t === 0) { const a = r.int(11, 49), b = r.int(11, 49); return [`${a} × ${b}`, fr(a * b)]; }
      if (t === 1) { const a = r.int(12, 40); return [`${a}²`, fr(a * a)]; }
      if (t === 2) { const f = fraction(r, 'medium'); const m = r.int(100, 2000); return [`${f.n}/${f.d} × ${m}`, f.mul(fr(m))]; }
      const p = r.pick([12, 15, 35, 45, 65, 85]); const x = r.int(10, 400) * 10; return [`${p}% × ${x}`, fr(p * x, 100)];
    };
    const items: [string, Fraction][] = [];
    while (items.length < 4) { const it = mk(); if (!items.some(([, v]) => v.eq(it[1]))) items.push(it); }
    const largest = r.bool();
    const best = items.reduce((a, b) => (largest ? (b[1].cmp(a[1]) > 0 ? b : a) : (b[1].cmp(a[1]) < 0 ? b : a)));
    return { text: `${largest ? 'max' : 'min'} { ${items.map(([t]) => t).join(' ; ')} }`, answer: best[1], display: best[0], mcOnly: true, choices: items.map(([t]) => t), prompt: largest ? L('Which is the largest?', 'Hangisi en büyük?') : L('Which is the smallest?', 'Hangisi en küçük?') };
  },
  ratio: (r, d) => {
    const a = r.int(2, d === 'easy' ? 9 : 19), b = r.int(2, d === 'easy' ? 9 : 25), k = d === 'hard' ? r.pick([1.5, 2.5, 0.4, 0.75, 1.25]) : r.int(2, 12);
    const c = Fraction.parse(String(k))!.mul(fr(a));
    return { text: `${a} : ${b} = ${show(c)} : ?`, answer: Fraction.parse(String(k))!.mul(fr(b)) };
  },
  'missing-digit': (r, d) => {
    const n = d === 'easy' ? 3 : 4;
    const minus = d === 'hard' && r.bool();
    const a = r.int(minus ? 5 * 10 ** (n - 1) : 10 ** (n - 1), 10 ** n - 1);
    const b = minus ? r.int(10 ** (n - 2), a - 1) : r.int(10 ** (n - 1), 10 ** n - 1);
    const pos = r.int(1, n - 1), s = String(a);
    return { text: `${s.slice(0, pos)}?${s.slice(pos + 1)} ${minus ? '−' : '+'} ${b} = ${minus ? a - b : a + b}`, answer: fr(+s[pos]) };
  },
  sqrt: (r, d) => { const x = d === 'easy' ? r.int(4, 20) : d === 'medium' ? r.int(21, 99) : r.int(101, 400); return { text: `√${x * x}`, answer: fr(x) }; },
  'long-sum': (r, d) => {
    const k = d === 'easy' ? 3 : 4; let acc = fr(0); const parts: string[] = [];
    for (let i = 0; i < k; i++) {
      const v = decNum(r, 1, d === 'hard' ? 999 : 99, r.int(0, 2)); const neg = i > 0 && r.bool(0.35) && acc.cmp(dec(v)) > 0;
      acc = neg ? acc.sub(dec(v)) : acc.add(dec(v)); parts.push(i === 0 ? v : `${neg ? '−' : '+'} ${v}`);
    }
    return { text: parts.join(' '), answer: acc };
  },
  'dec-big': (r, d) => {
    const a = decNum(r, 1000, 9999, r.pick([0, 1, 2])), b = decNum(r, d === 'easy' ? 10 : 100, d === 'hard' ? 9999 : 999, r.pick([1, 2]));
    const sub = r.bool();
    if (sub) { const [x, y] = dec(a).cmp(dec(b)) >= 0 ? [a, b] : [b, a]; return { text: `${x} − ${y}`, answer: dec(x).sub(dec(y)) }; }
    return { text: `${a} + ${b}`, answer: dec(a).add(dec(b)) };
  },
  'prob-basic': (r) => {
    const t = r.int(0, 4);
    if (t === 0) { const k = r.int(2, 12); const f = fr(6 - Math.abs(k - 7), 36); return { text: `P(Σ2🎲 = ${k})`, answer: f, prompt: L(`Two dice: probability that the sum is ${k}?`, `İki zar: toplamın ${k} olma olasılığı?`), dp: f.terminates() ? undefined : 4 }; }
    if (t === 1) { const n = r.int(2, 4); const f = fr(1).sub(fr(5 ** n, 6 ** n)); return { text: `P(≥1 six | ${n}🎲)`, answer: f, prompt: L(`At least one six in ${n} rolls?`, `${n} atışta en az bir altı?`), dp: 4 }; }
    if (t === 2) { const n = r.int(3, 6), k = r.int(0, n); let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); const f = fr(c, 2 ** n); return { text: `P(${k}H / ${n})`, answer: f, prompt: L(`${n} fair coins: probability of exactly ${k} heads?`, `${n} hilesiz para: tam ${k} yazı olasılığı?`) }; }
    if (t === 3) { const f = fr(12, 51); return { text: 'P(same suit, 2 cards)', answer: f, prompt: L('Two cards from a deck: probability they have the same suit?', 'Desteden iki kart: aynı renk (takım) olma olasılığı?'), dp: 4 }; }
    const m = r.int(2, 5), w = r.int(2, 6); const f = fr(m, m + w); return { text: `P(red | ${m}R ${w}B)`, answer: f, prompt: L(`Urn with ${m} red and ${w} blue balls: probability one draw is red?`, `${m} kırmızı ve ${w} mavi top: bir çekilişte kırmızı gelme olasılığı?`), dp: f.terminates() ? undefined : 4 };
  },
  estimate: (r, d) => {
    const a = r.int(d === 'easy' ? 1000 : 10000, d === 'hard' ? 999999 : 99999), b = r.pick(['0.13', '0.27', '0.043', '1.7', '0.0085', '3.3', '0.62']);
    return { text: `${a} × ${b} ≈ ?`, answer: fr(a).mul(dec(b)), mcOnly: true };
  },
};

export function genTM(kind: QKind, diff: Diff, seed: number): TMQ {
  const rng = new Rng(seed >>> 0);
  const q = G[kind](rng, diff);
  return { kind, diff, ...q, display: q.display ?? show(q.answer) };
}

/** Four options, close to each other (typical slips: last digit, decimal shift, ±step); estimation: spread ±20–60 %. */
export function mcOptions(q: TMQ, seed: number): string[] {
  const rng = new Rng((seed ^ 0x5bd1e995) >>> 0);
  const v = q.answer;
  if (q.choices) return rng.shuffle([...q.choices]);
  const out = new Set<string>([q.display]);
  const add = (f: Fraction) => { const s = q.dp && !f.terminates() ? f.toDecimalString(q.dp) : show(f); if (s !== q.display && !s.startsWith('-')) out.add(s); };
  if (q.mcOnly) {
    for (const k of rng.shuffle([0.7, 0.8, 1.25, 1.4, 0.55, 1.6])) { if (out.size >= 4) break; add(new Fraction(BigInt(Math.round(v.toNumber() * k * 100)), 100n)); }
  }
  const n = v.toNumber();
  const step = v.isInteger() ? (Math.abs(n) >= 1000 ? rng.pick([1, 10, 100]) : rng.pick([1, 2, 10])) : 10 ** -Math.min(4, (q.display.split('.')[1] ?? '').length || 2);
  const cands: Fraction[] = [
    v.add(Fraction.parse(String(step))!), v.sub(Fraction.parse(String(step))!), v.mul(fr(10)), v.div(fr(10)),
    v.add(Fraction.parse(String(step * 2))!), v.sub(Fraction.parse(String(step * 3))!), v.mul(fr(11, 10)), v.mul(fr(9, 10)),
  ];
  for (const c of rng.shuffle(cands)) { if (out.size >= 4) break; if (c.cmp(fr(0)) > 0) add(c); }
  let k = 2; while (out.size < 4) add(v.add(fr(k++)));
  return rng.shuffle([...out]);
}

/** Typed answer check: exact value; for non-terminating answers also decimals rounded to `dp` places. */
export function checkTM(q: TMQ, raw: string): boolean {
  if (q.mq) return checkAnswer(q.mq, raw).ok;
  let s = raw.trim().replace(/\s/g, '').replace(/−/g, '-');
  if (s.includes(',') && !s.includes('.')) s = s.replace(',', '.');
  const g = Fraction.parse(s);
  if (!g) return false;
  if (g.eq(q.answer)) return true;
  if (q.dp != null) return Math.abs(g.toNumber() - q.answer.toNumber()) <= 0.5 * 10 ** -q.dp + 1e-12 && (s.split('.')[1]?.length ?? 0) >= q.dp;
  return false;
}

/** Difficulty modes in the style described by TradingInterview: easy = round numbers, medium = non-round, hard = fractions and fill-the-gap. */
export const MODE_KINDS: Record<Diff, QKind[]> = {
  easy: ['int-add', 'int-sub', 'int-mul', 'int-div', 'dec-mul', 'pct-of'],
  medium: ['int-add', 'int-sub', 'int-mul', 'int-div', 'dec-add', 'dec-sub', 'dec-mul', 'dec-div', 'pct-of', 'pct-chg'],
  hard: ['int-mul', 'int-div', 'dec-mul', 'dec-div', 'frac-add', 'frac-sub', 'frac-mul', 'frac-div', 'frac-of', 'frac-dec', 'missing', 'chain', 'large'],
};
