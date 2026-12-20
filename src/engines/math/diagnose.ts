/**
 * Multiplication mistake diagnosis (Dec 2026).
 * For a × b where both numbers sit the same distance d from a round number m (a multiple of 10):
 *   a × b = (m − d)(m + d) = m² − d².
 * The only error hypothesis offered is one that the entered number actually matches:
 *   given = m² + d²  →  "you may have added d² instead of subtracting it".
 * Pure functions; the numbers come from the question, never from a model.
 */
import { L } from '../../i18n/core';
type LT = L;

export interface MulDiagnosis {
  a: number; b: number;
  /** round midpoint and half-gap */
  m: number; d: number;
  product: number;
  /** one-line method sentence */
  sentence: LT;
  /** steps, opened one by one */
  steps: LT[];
  /** only when the entered number matches this error */
  hypothesis?: LT;
}

/** "47 × 53" / "47×53" / "47 x 53" → [47, 53] */
export function parseMul(prompt: string): [number, number] | null {
  const m = /^\s*\$?\s*(\d{1,6})\s*(?:×|x|\\times|\*)\s*(\d{1,6})\s*\$?\s*(?:=\s*\??)?\s*$/.exec(prompt);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

// ---- Turkish suffixes after a number written in digits ("50'ye", "9'u")
const UNITS = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const TENS = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
/** the last word you say when reading n aloud in Turkish */
export function lastWordTr(n: number): string {
  n = Math.abs(Math.trunc(n));
  if (n === 0) return 'sıfır';
  if (n % 10) return UNITS[n % 10];
  if (n % 100) return TENS[(n % 100) / 10];
  if (n % 1000) return 'yüz';
  if (n % 1e6) return 'bin';
  return 'milyon';
}
const lastVowel = (w: string) => { for (let i = w.length - 1; i >= 0; i--) if ('aeıioöuü'.includes(w[i])) return w[i]; return 'e'; };
const endsVowel = (w: string) => 'aeıioöuü'.includes(w[w.length - 1]);
/** dative: 50'ye, 40'a, 70'e, 100'e */
export function datTr(n: number): string {
  const w = lastWordTr(n), v = lastVowel(w);
  return `${n}'${endsVowel(w) ? 'y' : ''}${'aıou'.includes(v) ? 'a' : 'e'}`;
}
/** accusative: 9'u, 4'ü, 16'yı, 25'i */
export function accTr(n: number): string {
  const w = lastWordTr(n), v = lastVowel(w);
  const h = 'aı'.includes(v) ? 'ı' : 'ei'.includes(v) ? 'i' : 'ou'.includes(v) ? 'u' : 'ü';
  return `${n}'${endsVowel(w) ? 'y' : ''}${h}`;
}

// same number style as the rest of the app (fmtNum): grouping with commas, decimals with a point
const grp = (n: number, _lang: 'en' | 'tr') => n.toLocaleString('en-US');

/** Diagnose a × b (given = the entered number, or null). Returns null when the pair is not symmetric around a round number. */
export function diagnoseMul(a: number, b: number, given: number | null): MulDiagnosis | null {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a === b) return null;
  if ((a + b) % 2) return null;
  const m = (a + b) / 2, d = Math.abs(a - b) / 2;
  if (m % 10 !== 0 || m <= d) return null;
  const lo = Math.min(a, b), hi = Math.max(a, b);
  const product = a * b;
  const m2 = m * m, d2 = d * d;
  const en = (n: number) => grp(n, 'en'), tr = (n: number) => grp(n, 'tr');
  const sentence = L(
    `Both numbers are ${d} away from ${m}. ${m}² − ${d}² = ${en(m2)} − ${en(d2)} = ${en(product)}.`,
    `İki sayı ${datTr(m)} eşit uzaklıkta. ${m}² − ${d}² = ${tr(m2)} − ${tr(d2)} = ${tr(product)}.`,
  );
  const steps: LT[] = [
    L(`Find the middle: (${lo} + ${hi}) ÷ 2 = ${m}. Each number is ${d} away from it: ${lo} = ${m} − ${d}, ${hi} = ${m} + ${d}.`,
      `Ortayı bul: (${lo} + ${hi}) ÷ 2 = ${m}. Her sayı ona ${d} uzaklıkta: ${lo} = ${m} − ${d}, ${hi} = ${m} + ${d}.`),
    L(`(m − d)(m + d) = m² − d². Picture a ${m} × ${m} square with a ${d} × ${d} corner taken away.`,
      `(m − d)(m + d) = m² − d². ${m} × ${m} bir kareden ${d} × ${d} köşe çıkarılmış gibi düşün.`),
    L(`${m}² = ${en(m2)} and ${d}² = ${en(d2)}.`, `${m}² = ${tr(m2)} ve ${d}² = ${tr(d2)}.`),
    L(`Subtract: ${en(m2)} − ${en(d2)} = ${en(product)}.`, `Çıkar: ${tr(m2)} − ${tr(d2)} = ${tr(product)}.`),
  ];
  const out: MulDiagnosis = { a, b, m, d, product, sentence, steps };
  if (given != null && given === m2 + d2) out.hypothesis = L(`You may have added ${d2} instead of subtracting it.`, `${accTr(d2)} çıkarmak yerine eklemiş olabilirsin.`);
  return out;
}

/** A similar question: same middle, a different distance (47 × 53 → 48 × 52). */
export function similarPair(m: number, d: number): [number, number] {
  const d2 = d > 1 ? d - 1 : d + 1;
  return [m - d2, m + d2];
}
