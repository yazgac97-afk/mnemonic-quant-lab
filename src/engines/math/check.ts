import { Fraction } from '../../core/fraction';
import { L } from '../../i18n/core';
import type { MathQuestion } from './types';

export interface CheckResult {
  ok: boolean;
  parsed: number | null;
  errorTag?: ErrorTag;
  note?: L;
}
export type ErrorTag = 'unparsed' | 'sign' | 'magnitude' | 'rounding' | 'transposition' | 'notLowest' | 'convention' | 'calculation' | 'timeout' | 'skipped';

export const ERROR_LABELS: Record<ErrorTag, L> = {
  unparsed: L('Could not read the answer', 'Cevap okunamadı'),
  timeout: L('Time ran out', 'Süre doldu'),
  skipped: L('Skipped', 'Atlandı'),
  sign: L('Sign error', 'İşaret hatası'),
  magnitude: L('Decimal-place / magnitude error', 'Ondalık basamak / büyüklük hatası'),
  rounding: L('Close — rounding or precision', 'Yakın — yuvarlama veya hassasiyet'),
  transposition: L('Digit transposition', 'Rakam yer değiştirmesi'),
  notLowest: L('Correct value, but not in lowest terms', 'Değer doğru ama en sade halde değil'),
  convention: L('Convention / unit mix-up', 'Konvansiyon / birim karışıklığı'),
  calculation: L('Calculation error', 'Hesaplama hatası'),
};

/** Parse user input honouring the question's unit. "7.5" and "7.5%" both mean 7.5% for pct questions. */
export function parseAnswer(raw: string, unit: MathQuestion['unit']): Fraction | null {
  let s = raw.trim();
  if (unit === 'pct') s = s.replace(/%$/, '');
  if (unit === 'bp') s = s.replace(/bp$/i, '');
  s = s.replace(/\s/g, '').replace(/−/g, '-');
  // Turkish decimal comma: "7,5" means 7.5. A comma together with a point is ambiguous → rejected by the parser.
  if (s.includes(',') && !s.includes('.') && (s.match(/,/g) ?? []).length === 1) s = s.replace(',', '.');
  return Fraction.parse(s);
}

export function checkAnswer(q: MathQuestion, raw: string): CheckResult {
  const given = parseAnswer(raw, q.unit);
  if (!given) return { ok: false, parsed: null, errorTag: 'unparsed' };
  const g = given.toNumber();
  let ok: boolean;
  if (q.tolerance.kind === 'exact' && q.exact) {
    ok = given.eq(q.exact);
    if (!ok && q.decimalFallback != null) ok = Math.abs(g - q.exact.toNumber()) <= q.decimalFallback;
    if (ok && q.requireLowestTerms) {
      // lowest-terms check on the literal input
      const m = /^\s*(-?\d+)\s*\/\s*(\d+)\s*$/.exec(raw);
      if (!m) return { ok: false, parsed: g, errorTag: 'notLowest', note: L('Enter as a fraction a/b', 'a/b kesri olarak girin') };
      const lit = new Fraction(BigInt(m[1]), BigInt(m[2]));
      if (lit.n.toString() !== m[1].replace(/^\+/, '') || lit.d.toString() !== m[2]) return { ok: false, parsed: g, errorTag: 'notLowest' };
    }
  } else if (q.tolerance.kind === 'abs') {
    ok = Math.abs(g - q.value) <= q.tolerance.value + 1e-12;
  } else if (q.tolerance.kind === 'rel') {
    ok = Math.abs(g - q.value) <= q.tolerance.value * Math.abs(q.value) + 1e-12;
  } else {
    ok = Math.abs(g - q.value) < 1e-9;
  }
  return ok ? { ok, parsed: g } : { ok, parsed: g, errorTag: classifyError(g, q) };
}

export function classifyError(g: number, q: MathQuestion): ErrorTag {
  const t = q.value;
  if (t !== 0 && Math.abs(g + t) <= Math.abs(t) * 1e-9) return 'sign';
  if (q.unit === 'pct' && t !== 0) {
    // typed a decimal (0.075) instead of percent (7.5) or vice versa
    if (Math.abs(g * 100 - t) < Math.abs(t) * 1e-6 || Math.abs(g / 100 - t) < Math.abs(t) * 1e-6) return 'convention';
  }
  if (t !== 0 && g !== 0) {
    const r = Math.log10(Math.abs(g / t));
    if (Math.abs(r - Math.round(r)) < 1e-6 && Math.round(r) !== 0) return 'magnitude';
  }
  const ds = (x: number) => String(Math.abs(Math.round(x))).split('').sort().join('');
  if (Number.isInteger(g) && Number.isInteger(t) && ds(g) === ds(t) && g !== t) return 'transposition';
  if (t !== 0 && Math.abs(g - t) / Math.abs(t) < 0.01) return 'rounding';
  return 'calculation';
}
