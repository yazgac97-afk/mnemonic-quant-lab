/** all "must know" sheets by id, plus engine-made worked examples for the gambling game modules */
import type { Sheet, SheetExample } from './types';
import { SHEETS_GAMBLE } from './gamble';
import { SHEETS_MEMORY } from './memory';
import { SHEETS_MATH } from './math';
import { SHEETS_FINANCE } from './finance';
import { SHEETS_TRADING } from './trading';
import { L } from '../../i18n/core';
import { TOPICS, genGQ, gAnswerText, type GGroup } from '../../engines/gamble/questions';
import { setGLang } from '../../engines/gamble/lang';

export const SHEETS: Record<string, Sheet> = Object.fromEntries([...SHEETS_GAMBLE, ...SHEETS_MEMORY, ...SHEETS_MATH, ...SHEETS_FINANCE, ...SHEETS_TRADING].map((s) => [s.id, s]));
export const sheetById = (id: string): Sheet | undefined => SHEETS[id];

/** two more worked examples straight from the drill engine (exact numbers, the engine's own solution steps) */
export function engineExamples(sheetId: string, lang: 'en' | 'tr'): SheetExample[] {
  const m = /^g-(\w+)$/.exec(sheetId);
  if (!m) return [];
  const topics = TOPICS.filter((x) => x.group === (m[1] as GGroup));
  if (!topics.length) return [];
  setGLang(lang);
  const pick = [topics[0], topics[Math.min(topics.length - 1, Math.floor(topics.length / 2))]].filter((x, i, a) => a.indexOf(x) === i);
  return pick.map((tp, i) => {
    const q = genGQ(tp.id, 9_100_001 + i);
    const steps = [...q.solution, q.rationale].filter(Boolean);
    return { q: L(q.prompt, q.prompt), steps: steps.map((x) => L(x, x)), answer: L(gAnswerText(q), gAnswerText(q)) };
  });
}
