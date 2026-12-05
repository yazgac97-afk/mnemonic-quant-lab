/**
 * Number sequences (original generator): 24 rule families, "next term" and "missing term" questions,
 * exact answers. Every generated "next term" question is checked for ambiguity: if a simpler rule
 * (polynomial of degree ≤ 3, or a constant ratio) also fits every shown term but predicts a different
 * next term, the question is thrown away and regenerated.
 */
import { Fraction } from '../../core/fraction';
import { Rng } from '../../core/rng';
import { L, Lf, type L as LT } from '../../i18n/core';

export interface SeqQ { family: string; terms: (Fraction | null)[]; answer: Fraction; rule: LT; missingAt: number; level: number }
type Gen = { id: string; min: number; name: LT; make: (rng: Rng, m: number) => { xs: Fraction[]; rule: LT } | null };

const F = (n: number | bigint, d: number | bigint = 1) => new Fraction(BigInt(n), BigInt(d));
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113];
const dsum = (n: number) => String(Math.abs(n)).split('').reduce((a, b) => a + +b, 0);
const ints = (a: number[]) => a.map((x) => F(x));

export const FAMILIES: Gen[] = [
  { id: 'arith', min: 1, name: L('Arithmetic', 'Aritmetik'), make: (r, m) => { const a = r.int(-20, 60), d = r.pick([-9, -7, -4, 3, 4, 6, 7, 8, 9, 11, 12, 13, 15]); return { xs: ints(Array.from({ length: m }, (_, i) => a + i * d)), rule: Lf('add {0} each time', 'her seferinde {0} ekle', d) }; } },
  { id: 'geom', min: 1, name: L('Geometric', 'Geometrik'), make: (r, m) => { const a = r.int(1, 7), q = r.pick([2, 3, -2, -3]); return { xs: ints(Array.from({ length: m }, (_, i) => a * q ** i)), rule: Lf('multiply by {0}', '{0} ile çarp', q) }; } },
  { id: 'squares', min: 2, name: L('Squares ± c', 'Kareler ± c'), make: (r, m) => { const s = r.int(1, 6), c = r.int(-6, 6); return { xs: ints(Array.from({ length: m }, (_, i) => (i + s) ** 2 + c)), rule: Lf('n² {0} (n from {1})', 'n² {0} (n, {1}’den)', c >= 0 ? `+ ${c}` : `− ${-c}`, s) }; } },
  { id: 'incdiff', min: 2, name: L('Growing differences', 'Büyüyen farklar'), make: (r, m) => { const a = r.int(1, 30), d = r.int(1, 6), k = r.int(1, 4); const xs = [a]; for (let i = 1; i < m; i++) xs.push(xs[i - 1] + d + (i - 1) * k); return { xs: ints(xs), rule: Lf('differences {0}, {1}, {2}, … (grow by {3})', 'farklar {0}, {1}, {2}, … ({3} artar)', d, d + k, d + 2 * k, k) }; } },
  { id: 'interleave', min: 3, name: L('Two interleaved sequences', 'İç içe iki dizi'), make: (r, m) => { const a = r.int(1, 20), d = r.pick([2, 3, 4, 5]), b = r.int(20, 60), e = r.pick([-3, -2, 2, 5, 7]); return { xs: ints(Array.from({ length: m }, (_, i) => (i % 2 === 0 ? a + (i / 2) * d : b + ((i - 1) / 2) * e))), rule: Lf('odd positions +{0}, even positions {1}', 'tek sıralar +{0}, çift sıralar {1}', d, e > 0 ? `+${e}` : e) }; } },
  { id: 'fib', min: 3, name: L('Add the previous two', 'Önceki ikisini topla'), make: (r, m) => { const xs = [r.int(1, 9), r.int(1, 12)]; for (let i = 2; i < m; i++) xs.push(xs[i - 1] + xs[i - 2]); return { xs: ints(xs), rule: L('each term = sum of the previous two', 'her terim = önceki iki terimin toplamı') }; } },
  { id: 'muladd', min: 3, name: L('Multiply then add', 'Çarp sonra ekle'), make: (r, m) => { const a = r.int(1, 6), k = r.pick([2, 3]), c = r.pick([-3, -2, -1, 1, 2, 3, 4]); const xs = [a]; for (let i = 1; i < m; i++) xs.push(xs[i - 1] * k + c); return { xs: ints(xs), rule: Lf('×{0} then {1}', '×{0} sonra {1}', k, c > 0 ? `+${c}` : c) }; } },
  { id: 'altops', min: 4, name: L('Alternating operations', 'Sırayla işlemler'), make: (r, m) => { const a = r.int(1, 9), p = r.int(2, 9), q = r.pick([2, 3]); const xs = [a]; for (let i = 1; i < m; i++) xs.push(i % 2 === 1 ? xs[i - 1] + p : xs[i - 1] * q); return { xs: ints(xs), rule: Lf('alternately +{0} and ×{1}', 'sırayla +{0} ve ×{1}', p, q) }; } },
  { id: 'cubes', min: 4, name: L('Cubes ± c', 'Küpler ± c'), make: (r, m) => { const s = r.int(1, 4), c = r.int(-5, 5); return { xs: ints(Array.from({ length: m }, (_, i) => (i + s) ** 3 + c)), rule: Lf('n³ {0} (n from {1})', 'n³ {0} (n, {1}’den)', c >= 0 ? `+ ${c}` : `− ${-c}`, s) }; } },
  { id: 'primes', min: 4, name: L('Primes', 'Asal sayılar'), make: (r, m) => { const o = r.int(0, 12); return { xs: ints(PRIMES.slice(o, o + m)), rule: L('consecutive primes', 'ardışık asallar') }; } },
  { id: 'geodiff', min: 5, name: L('Geometric differences', 'Geometrik farklar'), make: (r, m) => { const a = r.int(1, 20), d = r.int(1, 4), q = r.pick([2, 3]); const xs = [a]; for (let i = 1; i < m; i++) xs.push(xs[i - 1] + d * q ** (i - 1)); return { xs: ints(xs), rule: Lf('differences {0}, {1}, {2}, … (×{3})', 'farklar {0}, {1}, {2}, … (×{3})', d, d * q, d * q * q, q) }; } },
  { id: 'trib', min: 5, name: L('Add the previous three', 'Önceki üçünü topla'), make: (r, m) => { const xs = [r.int(0, 3), r.int(1, 4), r.int(1, 6)]; for (let i = 3; i < m; i++) xs.push(xs[i - 1] + xs[i - 2] + xs[i - 3]); return { xs: ints(xs), rule: L('each term = sum of the previous three', 'her terim = önceki üç terimin toplamı') }; } },
  { id: 'factmul', min: 5, name: L('Multiply by 2, 3, 4, …', '2, 3, 4, … ile çarp'), make: (r, m) => { const a = r.int(1, 5), s = r.int(1, 2); const xs = [a]; for (let i = 1; i < m; i++) xs.push(xs[i - 1] * (i + s)); return { xs: ints(xs), rule: Lf('multiply by {0}, {1}, {2}, …', '{0}, {1}, {2}, … ile çarp', 1 + s, 2 + s, 3 + s) }; } },
  { id: 'pow2n', min: 6, name: L('Powers of 2 plus n', '2’nin kuvvetleri artı n'), make: (r, m) => { const s = r.int(0, 3), k = r.pick([1, -1, 2]); return { xs: ints(Array.from({ length: m }, (_, i) => 2 ** (i + s) + k * (i + s))), rule: Lf('2ⁿ {0} n', '2ⁿ {0} n', k === 1 ? '+' : k === -1 ? '−' : '+ 2 ×') }; } },
  { id: 'digitsum', min: 6, name: L('Add the digit sum', 'Rakamlar toplamını ekle'), make: (r, m) => { const xs = [r.int(10, 60)]; for (let i = 1; i < m; i++) xs.push(xs[i - 1] + dsum(xs[i - 1])); return { xs: ints(xs), rule: L('add the sum of the digits of the previous term', 'önceki terimin rakamları toplamını ekle') }; } },
  { id: 'primediff', min: 6, name: L('Differences are primes', 'Farklar asal'), make: (r, m) => { const a = r.int(1, 30); const xs = [a]; for (let i = 1; i < m; i++) xs.push(xs[i - 1] + PRIMES[i - 1]); return { xs: ints(xs), rule: L('add 2, 3, 5, 7, 11, …', '2, 3, 5, 7, 11, … ekle') }; } },
  { id: 'altsign', min: 6, name: L('Alternating sign', 'Değişen işaret'), make: (r, m) => { const a = r.int(2, 9), d = r.int(2, 6); return { xs: ints(Array.from({ length: m }, (_, i) => (i % 2 ? -1 : 1) * (a + i * d))), rule: Lf('±({0} + {1}n), sign alternates', '±({0} + {1}n), işaret değişir', a, d) }; } },
  { id: 'fractions', min: 7, name: L('Fractions', 'Kesirler'), make: (r, m) => { const a = r.int(1, 3), b = r.int(a + 1, a + 4), c = r.int(1, 2), d = r.int(1, 3); return { xs: Array.from({ length: m }, (_, i) => F(a + c * i, b + d * i)), rule: Lf('numerator +{0}, denominator +{1}', 'pay +{0}, payda +{1}', c, d) }; } },
  { id: 'ntimes', min: 7, name: L('n(n+1)·k', 'n(n+1)·k'), make: (r, m) => { const k = r.int(1, 4), s = r.int(1, 3); return { xs: ints(Array.from({ length: m }, (_, i) => (i + s) * (i + s + 1) * k)), rule: Lf('{0} × n(n+1)', '{0} × n(n+1)', k) }; } },
  { id: 'sqsub', min: 8, name: L('Square the previous, subtract', 'Öncekinin karesi eksi'), make: (r) => { const xs = [r.int(2, 3)]; const c = r.int(1, 3); for (let i = 1; i < 5; i++) xs.push(xs[i - 1] ** 2 - c); if (xs[4] > 1e7 || xs.some((x) => x <= 0)) return null; return { xs: ints(xs), rule: Lf('square the previous term, subtract {0}', 'önceki terimin karesi eksi {0}', c) }; } },
  { id: 'mulinc', min: 8, name: L('×2 and +1, +2, +3, …', '×2 ve +1, +2, +3, …'), make: (r, m) => { const a = r.int(1, 4); const xs = [a]; for (let i = 1; i < m; i++) xs.push(xs[i - 1] * 2 + i); return { xs: ints(xs), rule: L('×2 then +1, +2, +3, …', '×2 sonra +1, +2, +3, …') }; } },
  { id: 'interleave-geo', min: 8, name: L('Arithmetic and geometric interleaved', 'Aritmetik ve geometrik iç içe'), make: (r, m) => { const a = r.int(1, 4), q = r.pick([2, 3]), b = r.int(5, 30), e = r.pick([3, 4, 5, 6]); return { xs: ints(Array.from({ length: m }, (_, i) => (i % 2 === 0 ? a * q ** (i / 2) : b + ((i - 1) / 2) * e))), rule: Lf('odd positions ×{0}, even positions +{1}', 'tek sıralar ×{0}, çift sıralar +{1}', q, e) }; } },
  { id: 'prodprev', min: 9, name: L('Product of the previous two', 'Önceki ikisinin çarpımı'), make: (r) => { const xs = [r.int(1, 3), r.int(2, 3)]; for (let i = 2; i < 6; i++) xs.push(xs[i - 1] * xs[i - 2]); if (xs[5] > 1e7) return null; return { xs: ints(xs), rule: L('each term = product of the previous two', 'her terim = önceki ikisinin çarpımı') }; } },
  { id: 'diff2geo', min: 9, name: L('Second differences double', 'İkinci farklar ikiye katlanır'), make: (r, m) => { const a = r.int(1, 10), d = r.int(1, 5), s = r.int(1, 3); const xs = [a, a + d]; let dd = d; for (let i = 2; i < m; i++) { dd += s * 2 ** (i - 2); xs.push(xs[i - 1] + dd); } return { xs: ints(xs), rule: Lf('differences grow by {0}, {1}, {2}, …', 'farklar {0}, {1}, {2}, … artar', s, 2 * s, 4 * s) }; } },
];

/* ------------------------------------------------------------------------------------- ambiguity */

/** next term predicted by the lowest-degree polynomial (≤ 3) that fits all terms, or null */
export function polyNext(xs: Fraction[]): Fraction | null {
  let rows: Fraction[][] = [xs];
  for (let d = 0; d <= Math.min(3, xs.length - 2); d++) {
    const last = rows[rows.length - 1];
    if (last.length >= 2 && last.every((v) => v.eq(last[0]))) {
      // extend the difference table
      let next = last[0];
      for (let k = rows.length - 2; k >= 0; k--) next = rows[k][rows[k].length - 1].add(next);
      return next;
    }
    rows = [...rows, last.slice(1).map((v, i) => v.sub(last[i]))];
  }
  return null;
}
export function ratioNext(xs: Fraction[]): Fraction | null {
  if (xs.some((x) => x.isZero())) return null;
  const q = xs[1].div(xs[0]);
  for (let i = 2; i < xs.length; i++) if (!xs[i].div(xs[i - 1]).eq(q)) return null;
  return xs[xs.length - 1].mul(q);
}
export function ambiguous(shown: Fraction[], answer: Fraction): boolean {
  const p = polyNext(shown);
  if (p && !p.eq(answer)) return true;
  const g = ratioNext(shown);
  if (g && !g.eq(answer)) return true;
  return false;
}

/* ------------------------------------------------------------------------------------- questions */

export function seqQuestion(level: number, seed: number, missing = false): SeqQ {
  const rng = new Rng(seed);
  const pool = FAMILIES.filter((f) => f.min <= level);
  const len = level <= 3 ? 6 : 7;
  for (let t = 0; t < 400; t++) {
    const fam = rng.pick(pool);
    const out = fam.make(rng, len);
    if (!out) continue;
    const xs = out.xs;
    if (xs.some((x) => Math.abs(x.toNumber()) > 5e6)) continue;
    if (missing && xs.length >= 6) {
      const at = rng.int(1, xs.length - 2);
      return { family: fam.id, terms: xs.map((x, i) => (i === at ? null : x)), answer: xs[at], rule: out.rule, missingAt: at, level };
    }
    const shown = xs.slice(0, xs.length - 1), answer = xs[xs.length - 1];
    if (ambiguous(shown, answer)) continue;
    return { family: fam.id, terms: [...shown, null], answer, rule: out.rule, missingAt: shown.length, level };
  }
  throw new Error('seqQuestion: no question');
}

export function seqText(q: SeqQ): string { return q.terms.map((x) => (x ? x.toString() : '?')).join(', '); }
export function checkSeq(q: SeqQ, raw: string): boolean { const f = Fraction.parse(raw); return !!f && f.eq(q.answer); }

/* ------------------------------------------------------------------------------------------ tests */

export interface SeqTest { id: string; name: LT; questions: number | null; seconds: number; level: number | 'mixed'; missingShare: number; source?: LT }
export const SEQ_TESTS: SeqTest[] = [
  { id: 'seq-24in18', name: L('24 sequences in 18 minutes', '18 dakikada 24 dizi'), questions: 24, seconds: 18 * 60, level: 'mixed', missingShare: 0.2, source: L('Format as listed by QuantVault for the IMC sequences round (reported, not official).', 'Format, QuantVault’un IMC dizi turu için listelediği şekildedir (bildirilen, resmî değil).') },
  { id: 'seq-26in25', name: L('26 sequences in 25 minutes', '25 dakikada 26 dizi'), questions: 26, seconds: 25 * 60, level: 'mixed', missingShare: 0.2, source: L('Format as listed by QuantVault for Optiver’s Number Logic test (reported, not official).', 'Format, QuantVault’un Optiver Number Logic testi için listelediği şekildedir (bildirilen, resmî değil).') },
  { id: 'seq-sprint', name: L('Sequences sprint — 5 minutes', 'Dizi sprinti — 5 dakika'), questions: null, seconds: 300, level: 'mixed', missingShare: 0.15 },
];

/** level of question i in a mixed test: ramps from easy to hard */
export function mixedLevel(i: number, n: number): number { return Math.min(10, 1 + Math.floor((i / Math.max(1, n - 1)) * 9)); }
