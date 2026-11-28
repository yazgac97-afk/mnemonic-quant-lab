/**
 * Shared financial convention engine: validated inputs, ISO dates, day counts, annualisation.
 * Every function either returns a finite number or throws FinError with a bilingual message —
 * no silent NaN / Infinity reaches the UI.
 */
import { L } from '../../i18n/core';

export class FinError extends Error {
  constructor(public code: string, public msg: L) {
    super(msg.en);
  }
}
export const fail = (code: string, en: string, tr: string): never => {
  throw new FinError(code, L(en, tr));
};
export function req(cond: boolean, code: string, en: string, tr: string): asserts cond {
  if (!cond) fail(code, en, tr);
}
export function finite(x: number, name: string): number {
  if (!Number.isFinite(x)) fail('nonfinite', `${name} is not a finite number.`, `${name} sonlu bir sayı değil.`);
  return x;
}
export const pos = (x: number, name: string) => (req(Number.isFinite(x) && x > 0, 'positive', `${name} must be greater than zero.`, `${name} sıfırdan büyük olmalı.`), x);
export const nonneg = (x: number, name: string) => (req(Number.isFinite(x) && x >= 0, 'nonneg', `${name} cannot be negative.`, `${name} negatif olamaz.`), x);
export const prob = (x: number, name: string) => (req(Number.isFinite(x) && x >= 0 && x <= 1, 'prob', `${name} must be a probability between 0 and 1.`, `${name} 0 ile 1 arasında bir olasılık olmalı.`), x);

// ------------------------------------------------------------------ dates (UTC, ISO YYYY-MM-DD)

export type ISODate = string;
const DAY = 86_400_000;

export function parseDate(s: ISODate): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '');
  if (!m) fail('date', `“${s}” is not a date in YYYY-MM-DD form.`, `“${s}” YYYY-AA-GG biçiminde bir tarih değil.`);
  const [y, mo, d] = [+m![1], +m![2], +m![3]];
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) fail('date', `${s} does not exist in the calendar.`, `${s} takvimde yok.`);
  return t;
}
export const fmtDate = (t: number): ISODate => new Date(t).toISOString().slice(0, 10);
export const addDays = (d: ISODate, n: number): ISODate => fmtDate(parseDate(d) + n * DAY);
export function daysBetween(a: ISODate, b: ISODate): number {
  return Math.round((parseDate(b) - parseDate(a)) / DAY);
}
export function addMonths(d: ISODate, n: number): ISODate {
  const t = new Date(parseDate(d));
  const y = t.getUTCFullYear(), m = t.getUTCMonth() + n, day = t.getUTCDate();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return fmtDate(Date.UTC(y, m, Math.min(day, last)));
}
const isWeekend = (t: number) => { const w = new Date(t).getUTCDay(); return w === 0 || w === 6; };
export function isBusinessDay(d: ISODate, holidays: Set<string> = new Set()): boolean {
  return !isWeekend(parseDate(d)) && !holidays.has(d);
}
/** Modified-following / following / preceding business-day adjustment. Holidays are user-supplied, never invented. */
export function adjust(d: ISODate, rule: 'following' | 'modified-following' | 'preceding' | 'none', holidays: Set<string> = new Set()): ISODate {
  if (rule === 'none') return d;
  let x = d;
  const step = rule === 'preceding' ? -1 : 1;
  while (!isBusinessDay(x, holidays)) x = addDays(x, step);
  if (rule === 'modified-following' && x.slice(0, 7) !== d.slice(0, 7)) {
    x = d;
    while (!isBusinessDay(x, holidays)) x = addDays(x, -1);
  }
  return x;
}
/** Business days d with start ≤ d < end (weekends and the supplied holidays excluded). */
export function businessDaysBetween(a: ISODate, b: ISODate, holidays: Set<string> = new Set()): number {
  const ta = parseDate(a), tb = parseDate(b);
  const sign = tb >= ta ? 1 : -1;
  let n = 0;
  for (let t = Math.min(ta, tb); t < Math.max(ta, tb); t += DAY) if (!isWeekend(t) && !holidays.has(fmtDate(t))) n++;
  return sign * n;
}
export function lastBusinessDayOfMonth(year: number, month1: number, holidays: Set<string> = new Set()): ISODate {
  return adjust(fmtDate(Date.UTC(year, month1, 0)), 'preceding', holidays);
}
export function nthWeekdayOfMonth(year: number, month1: number, weekday: number, n: number): ISODate {
  const first = new Date(Date.UTC(year, month1 - 1, 1)).getUTCDay();
  const day = 1 + ((weekday - first + 7) % 7) + 7 * (n - 1);
  return fmtDate(Date.UTC(year, month1 - 1, day));
}
export const parseHolidays = (txt: string): Set<string> => new Set((txt.match(/\d{4}-\d{2}-\d{2}/g) ?? []).filter((d) => { try { parseDate(d); return true; } catch { return false; } }));

// ------------------------------------------------------------------ day counts

export type DayCount = 'ACT/365F' | 'ACT/360' | 'ACT/ACT-ISDA' | '30/360-BB' | '30E/360' | 'BUS/252';
export const DAY_COUNTS: { id: DayCount; label: L; rule: L }[] = [
  { id: 'ACT/365F', label: L('ACT/365 Fixed', 'ACT/365 Sabit'), rule: L('Actual calendar days ÷ 365, leap years included.', 'Gerçek takvim günü ÷ 365; artık yıllarda da 365.') },
  { id: 'ACT/360', label: L('ACT/360', 'ACT/360'), rule: L('Actual calendar days ÷ 360 (money-market convention).', 'Gerçek takvim günü ÷ 360 (para piyasası konvansiyonu).') },
  { id: 'ACT/ACT-ISDA', label: L('ACT/ACT ISDA', 'ACT/ACT ISDA'), rule: L('Days in leap years ÷ 366 plus days in other years ÷ 365.', 'Artık yıldaki günler ÷ 366 + diğer yıllardaki günler ÷ 365.') },
  { id: '30/360-BB', label: L('30/360 Bond Basis', '30/360 Bond Basis'), rule: L('D1=31→30; D2=31→30 only if D1 ≥ 30 (ISDA 2006 §4.16(f)). No February end-of-month rule.', 'D1=31→30; D2=31→30 yalnızca D1 ≥ 30 ise (ISDA 2006 §4.16(f)). Şubat ay sonu kuralı yok.') },
  { id: '30E/360', label: L('30E/360 (Eurobond)', '30E/360 (Eurobond)'), rule: L('D1=31→30 and D2=31→30 unconditionally (ISDA 2006 §4.16(g)).', 'D1=31→30 ve D2=31→30 koşulsuz (ISDA 2006 §4.16(g)).') },
  { id: 'BUS/252', label: L('Business days / 252', 'İş günü / 252'), rule: L('Business days with start ≤ d < end ÷ 252; weekends and your holiday list excluded.', 'Başlangıç ≤ g < bitiş iş günleri ÷ 252; hafta sonları ve sizin tatil listeniz hariç.') },
];

function dmy(d: ISODate) {
  const t = new Date(parseDate(d));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

export function yearFraction(start: ISODate, end: ISODate, dc: DayCount, holidays?: Set<string>): number {
  const days = daysBetween(start, end);
  switch (dc) {
    case 'ACT/365F': return days / 365;
    case 'ACT/360': return days / 360;
    case 'BUS/252': return businessDaysBetween(start, end, holidays) / 252;
    case 'ACT/ACT-ISDA': {
      if (days < 0) return -yearFraction(end, start, dc);
      let t = 0;
      let cur = start;
      while (cur < end) {
        const y = +cur.slice(0, 4);
        const nextYear = `${y + 1}-01-01`;
        const segEnd = nextYear < end ? nextYear : end;
        const len = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
        t += daysBetween(cur, segEnd) / len;
        cur = segEnd;
      }
      return t;
    }
    case '30/360-BB':
    case '30E/360': {
      const a = dmy(start), b = dmy(end);
      let d1 = a.d, d2 = b.d;
      if (dc === '30E/360') { if (d1 === 31) d1 = 30; if (d2 === 31) d2 = 30; }
      else { if (d1 === 31) d1 = 30; if (d2 === 31 && d1 >= 30) d2 = 30; }
      return (360 * (b.y - a.y) + 30 * (b.m - a.m) + (d2 - d1)) / 360;
    }
  }
}

// ------------------------------------------------------------------ annualisation

export type Annualization = 'simple' | 'effective' | 'continuous' | 'daily';
export const ANNUALIZATIONS: { id: Annualization; label: L; tex: string; note: L }[] = [
  { id: 'simple', label: L('Simple (linear)', 'Basit (doğrusal)'), tex: 'R\\cdot\\dfrac{B}{d}', note: L('Money-market style; no compounding.', 'Para piyasası tarzı; bileşiklik yok.') },
  { id: 'effective', label: L('Effective annual', 'Efektif yıllık'), tex: '(1+R)^{B/d}-1', note: L('Compounds the period return to one year.', 'Dönem getirisini bir yıla bileşikler.') },
  { id: 'continuous', label: L('Continuous', 'Sürekli'), tex: '\\dfrac{B}{d}\\ln(1+R)', note: L('Log-return per year; adds across periods.', 'Yıllık log getiri; dönemler arasında toplanır.') },
  { id: 'daily', label: L('Daily-compounded nominal', 'Günlük bileşik nominal'), tex: 'B\\left[(1+R)^{1/d}-1\\right]', note: L('Nominal rate with daily compounding — NOT the effective annual yield.', 'Günlük bileşikli nominal oran — efektif yıllık getiri DEĞİLDİR.') },
];

/** Holding-period return R over d days → annual rate under convention c with day basis B. */
export function annualize(R: number, d: number, c: Annualization, B = 365): number {
  finite(R, 'R');
  req(R > -1, 'domain', 'The period return must be greater than −100%.', 'Dönem getirisi −%100’den büyük olmalı.');
  req(Number.isFinite(d) && d > 0, 'days', 'Days to maturity must be greater than zero (no annualised rate exists for d = 0).', 'Vadeye gün sıfırdan büyük olmalı (d = 0 için yıllık oran tanımsızdır).');
  pos(B, 'B');
  switch (c) {
    case 'simple': return (R * B) / d;
    case 'effective': return Math.pow(1 + R, B / d) - 1;
    case 'continuous': return (B / d) * Math.log1p(R);
    case 'daily': return B * (Math.pow(1 + R, 1 / d) - 1);
  }
}
/** Inverse: annual rate under convention c → holding-period return over d days. */
export function periodReturn(rate: number, d: number, c: Annualization, B = 365): number {
  finite(rate, 'rate');
  nonneg(d, 'd');
  switch (c) {
    case 'simple': return (rate * d) / B;
    case 'effective': req(rate > -1, 'domain', 'Effective rate must exceed −100%.', 'Efektif oran −%100’ü aşmalı.'); return Math.pow(1 + rate, d / B) - 1;
    case 'continuous': return Math.expm1((rate * d) / B);
    case 'daily': req(rate / B > -1, 'domain', 'Rate too negative for daily compounding.', 'Günlük bileşik için oran fazla negatif.'); return Math.pow(1 + rate / B, d) - 1;
  }
}
