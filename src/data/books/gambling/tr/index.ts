/**
 * Turkish lesson texts for the Gambling Math Lab (all 34 Bollman/Dittmar lessons), keyed by lesson id.
 * The ids, figures and formulas are the same as the English lessons; only the prose is Turkish.
 */
import { BOLLMAN_TR, GROUP_TR, type GLessonTr } from './bollman.tr';
import { DITTMAR_TR } from './dittmar.tr';
import { VAR_ROULETTE_TR } from './var-roulette.tr';
import { VAR_CRAPS_TR } from './var-craps.tr';
import { VAR_BACCARAT_TR } from './var-baccarat.tr';
import { VAR_BLACKJACK_TR } from './var-blackjack.tr';

export type { GLessonTr };
export { GROUP_TR };
export const LESSON_TR: Record<string, GLessonTr> = { ...BOLLMAN_TR, ...VAR_ROULETTE_TR, ...VAR_CRAPS_TR, ...VAR_BACCARAT_TR, ...VAR_BLACKJACK_TR, ...DITTMAR_TR };

/** The lesson in the reader's language (falls back to English when a Turkish text is missing). */
export function localLesson<T extends { id: string; group: string; title: string; md: string }>(l: T, lang: string): T {
  if (lang !== 'tr') return l;
  const tr = LESSON_TR[l.id];
  return tr ? { ...l, title: tr.title, md: tr.md, group: GROUP_TR[l.group] ?? l.group } : l;
}
