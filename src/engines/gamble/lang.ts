/**
 * Language switch for the gambling question generators and the book exercise data. Generators call tl(en, tr) while they
 * build a question, so the text follows the reader's language; numbers, formulas and answers are identical in both.
 * The Turkish wording is the app's own translation of the English text (not a published translation of the books).
 */
export type GLang = 'en' | 'tr';
let LANG: GLang = 'en';
const listeners = new Set<() => void>();
export const tl = (en: string, tr: string): string => (LANG === 'tr' ? tr : en);
export const getGLang = (): GLang => LANG;
export function setGLang(l: string): void {
  const n: GLang = l === 'tr' ? 'tr' : 'en';
  if (n === LANG) return;
  LANG = n;
  listeners.forEach((f) => f());
}
/** Static data built from tl() at load time re-builds itself through this hook when the language changes. */
export function onGLang(f: () => void): void { listeners.add(f); }
