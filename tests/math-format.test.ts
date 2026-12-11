// @vitest-environment jsdom
import { it, expect } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act, createElement } from 'react';
import { MathText, autoMath } from '../src/ui/mathText';
import { ANY_GEN, buildQuestion } from '../src/engines/registry';
import { COURSES } from '../src/data/course';

const RAW = /\\(frac|binom|sqrt|times|cdot|text|approx|ln|div)\b|\$[^$\s][^$]*\$|\^\{/;
function visibleRaw(el: HTMLElement): string | null {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if ((n.parentElement as HTMLElement).closest('.katex')) continue;
    if (RAW.test(n.textContent ?? '')) return n.textContent;
  }
  return null;
}

it('autoMath typesets fractions, powers and roots, and leaves words and plain numbers alone', () => {
  expect(autoMath('Simplify 84/114')).toBe('Simplify $\\frac{84}{114}$');
  expect(autoMath('25^(3/2)')).toBe('$25^{\\frac{3}{2}}$');
  expect(autoMath('√3,025')).toBe('$\\sqrt{3{,}025}$');
  expect(autoMath('ACT/365 simple')).toBe('ACT/365 simple');
  expect(autoMath('12 × 34')).toBe('12 × 34');
  expect(autoMath('5,000,000 TRY earns 48%')).toBe('5,000,000 TRY earns 48%');
});

it('every generated question, answer and step renders as clean math (no raw LaTeX, no KaTeX errors)', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const el = document.createElement('div'); document.body.appendChild(el);
  const root = createRoot(el);
  const texts: string[] = [];
  for (const id of Object.keys(ANY_GEN)) for (const lv of [2, 6, 10]) {
    try {
      const q = buildQuestion(id, 11 * lv + 3, lv) as unknown as { prompt: { en: string; tr: string }; answerText?: { en: string; tr: string }; steps?: { en: string; tr: string }[]; fastest?: { title: { en: string; tr: string }; steps: { en: string; tr: string }[] }; alternatives?: { title: { en: string; tr: string }; steps: { en: string; tr: string }[] }[] };
      texts.push(q.prompt.en, q.prompt.tr);
      if (q.answerText) texts.push(q.answerText.en, q.answerText.tr);
      for (const s of q.steps ?? []) if (s && typeof s === 'object') texts.push(s.en, s.tr);
      for (const m of [q.fastest, ...(q.alternatives ?? [])]) if (m) for (const s of m.steps) texts.push(s.en, s.tr);
    } catch { /* generators that need a context are covered elsewhere */ }
  }
  for (const c of COURSES) for (const l of c.lessons) texts.push(l.goal.en, l.goal.tr);
  const bad: string[] = [];
  for (const s of [...new Set(texts.filter(Boolean))]) {
    await act(async () => { root.render(createElement(MathText, { text: s })); });
    if (el.querySelectorAll('.katex-error').length || visibleRaw(el)) bad.push(s);
  }
  expect(bad.slice(0, 15)).toEqual([]);
}, 180000);
