/**
 * The courses as plain text for the AI assistant: every lesson's goal and summary, its memory hooks
 * (with the method used), the flash cards, and the toolkit table — so the assistant can answer
 * "rules / shortcuts / memory techniques / examples / intuition" in line with what the app teaches.
 */
import { COURSES } from '../data/course';
import { CARDS, HOOKS, METHODS } from '../data/course/memory';
import type { L } from '../i18n/core';

const pick = (x: L, lang: string) => (lang === 'tr' ? x.tr : x.en);

let cache: Record<string, string> = {};
export function courseKnowledge(lang: string): string {
  if (cache[lang]) return cache[lang];
  const out: string[] = [];
  out.push(`MEMORY METHODS: ${Object.values(METHODS).map((m) => `${pick(m.name, lang)} — ${pick(m.how, lang)}`).join(' | ')}`);
  for (const c of COURSES) {
    out.push(`\n# COURSE: ${pick(c.title, lang)}`);
    for (const l of c.lessons) {
      const last = l.steps[l.steps.length - 1];
      out.push(`\n## ${pick(l.title, lang)}\nGoal: ${pick(l.goal, lang)}`);
      if (last.k === 'say') out.push(pick(last.md, lang));
      for (const h of HOOKS[l.id] ?? []) out.push(`Memory hook (${pick(METHODS[h.m].name, lang)}): ${pick(h.md, lang)}`);
      for (const k of CARDS.filter((x) => x.lesson === l.id)) out.push(`Card: ${pick(k.front, lang)} → ${pick(k.back, lang)}`);
    }
  }
  cache = { ...cache, [lang]: out.join('\n') };
  return cache[lang];
}
