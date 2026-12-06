export type Lang = 'en' | 'tr';

/** A bilingual string. All user-facing content in the app is typed as L, so a missing
 *  translation is a compile error rather than a silent English fallback. */
export interface L {
  en: string;
  tr: string;
}
export const L = (en: string, tr: string): L => ({ en, tr });

export function tx(v: L | string, lang: Lang): string {
  return typeof v === 'string' ? v : v[lang];
}

/** Locale-aware number formatting. EN: 12,500.25  TR: 12.500,25 */
export function fmtNum(x: number, lang: Lang, maxFrac = 6, minFrac = 0): string {
  if (!Number.isFinite(x)) return String(x);
  void lang; // decimals always with a point (user preference)
  return x.toLocaleString('en-US', { maximumFractionDigits: maxFrac, minimumFractionDigits: minFrac });
}

/** Bilingual template: Lf('Add {0} and {1}', '{0} ile {1} toplayın', 12, 3.5) — numbers are
 *  formatted for each language separately. Pass strings to insert verbatim. */
export function Lf(en: string, tr: string, ...args: (number | string | L)[]): L {
  const fill = (tpl: string, lang: Lang) =>
    tpl.replace(/\{(\d+)\}/g, (_, i) => {
      const a = args[+i];
      if (typeof a === 'number') return fmtNum(a, lang, 6);
      if (typeof a === 'object') return a[lang];
      return a ?? '';
    });
  return { en: fill(en, 'en'), tr: fill(tr, 'tr') };
}

