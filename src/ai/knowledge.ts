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

// ---------------- 28 Dec 2026: what the assistant gets with each question ----------------
import { moduleFor } from '../core/curriculum';
import { sheetById, engineExamples } from '../data/sheets';
import { sheetMarkdown } from '../ui/components/SheetView';

/** current route and sub-route from the address (#/route/sub) */
export function currentRoute(): { r: string; sub?: string } {
  const h = (typeof location !== 'undefined' ? location.hash : '').replace(/^#\/?/, '');
  const [r, ...rest] = h.split('/');
  return { r: r || '', sub: rest.length ? decodeURIComponent(rest.join('/')) : undefined };
}

/** the material of the module on screen: its "must know" sheet (numbers filled in) — plus the courses for course pages */
export function moduleKnowledge(lang: 'en' | 'tr'): string {
  const { r, sub } = currentRoute();
  const hit = moduleFor(r, sub);
  const parts: string[] = [];
  if (hit) {
    const sh = sheetById(hit.mod.sheet);
    const title = lang === 'tr' ? hit.mod.title.tr : hit.mod.title.en;
    parts.push(`CURRENT MODULE: ${title}${hit.unit ? ` › ${lang === 'tr' ? hit.unit.title.tr : hit.unit.title.en}` : ''}`);
    // a lesson with its own sheet (Memory Palace, Major, PAO) is explained from that sheet first
    const own = hit.unit && hit.mod.extraSheets?.includes(hit.unit.id) ? sheetById(hit.unit.id) : undefined;
    if (own) parts.push(sheetMarkdown(own, lang, lang === 'tr' ? hit.unit!.title.tr : hit.unit!.title.en, []));
    if (sh) parts.push(sheetMarkdown(sh, lang, title, engineExamples(hit.mod.sheet, lang)));
    if (hit.mod.id.startsWith('mod:course-')) parts.push(courseKnowledge(lang));
  } else parts.push(courseKnowledge(lang));
  return parts.join('\n\n').slice(0, 6000);
}

/** the screen text without menus, buttons, inputs and panels — never on the settings page (keys live there) */
export function cleanPageText(): string {
  const { r } = currentRoute();
  if (r === 'settings') return '';
  const root = document.querySelector('.main .content');
  if (!root) return '';
  const c = root.cloneNode(true) as HTMLElement;
  c.querySelectorAll('nav, button, input, textarea, select, script, style, svg, .mstrip, .mfoot, .mbar, .msum, .resume-card, .tm-tools, .tm-hc, .tm-sf, [class^="cp-"], [class*=" cp-"], .calc-float').forEach((x) => x.remove());
  // KaTeX: keep the TeX source, drop the rendered duplicate
  c.querySelectorAll('.katex').forEach((k) => { const tex = k.querySelector('annotation')?.textContent; k.replaceWith(document.createTextNode(tex ? ` $${tex}$ ` : (k.textContent ?? ''))); });
  return (c.innerText || c.textContent || '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 3000);
}
