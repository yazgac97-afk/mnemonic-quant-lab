// @vitest-environment jsdom
import { it, expect } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act, createElement } from 'react';
import { Markdown } from '../src/ui/components/Markdown';
import { COURSE, checkNum, parseAnswer } from '../src/data/course/probability';
import { COMBI } from '../src/data/course/combinatorics';
const ALL_LESSONS = [...COURSE, ...COMBI];
import { CARDS, HOOKS, METHODS } from '../src/data/course/memory';

it('every question is well formed and accepts its own answer', () => {
  const ids = new Set<string>();
  for (const l of ALL_LESSONS) {
    expect(ids.has(l.id)).toBe(false); ids.add(l.id);
    expect(l.steps.length).toBeGreaterThan(3);
    for (const s of l.steps) {
      if (s.k === 'ask') { expect(s.correct).toBeGreaterThanOrEqual(0); expect(s.correct).toBeLessThan(s.choices.length); }
      if (s.k === 'num') { expect(checkNum(s, String(s.value))).toBe(true); expect(checkNum(s, String(s.value * 2 + 1))).toBe(false); }
    }
  }
});

it('answers can be typed as fractions, decimals with commas, or percentages', () => {
  expect(parseAnswer('3/8')).toBeCloseTo(0.375);
  expect(parseAnswer('0,375')).toBeCloseTo(0.375);
  expect(parseAnswer('%37,5')).toBeCloseTo(0.375);
  expect(parseAnswer('37.5%')).toBeCloseTo(0.375);
  expect(parseAnswer('abc')).toBeNull();
  const s = COURSE.flatMap((l) => l.steps).find((x) => x.k === 'num' && Math.abs(x.value - 5 / 36) < 1e-9)!;
  expect(s.k === 'num' && checkNum(s, '5/36') && checkNum(s, '0,14') && checkNum(s, '%13,9')).toBe(true);
});

it('all course text renders in both languages without KaTeX errors', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const texts: string[] = [];
  for (const l of ALL_LESSONS) for (const s of l.steps) {
    const ls = [s.md, ...(s.k === 'ask' ? [s.hint, s.why, ...s.choices] : s.k === 'num' ? [s.hint, s.why] : [])];
    for (const x of ls) typeof x === 'string' ? texts.push(x) : texts.push(x.en, x.tr);
  }
  for (const hs of Object.values(HOOKS)) for (const h of hs) texts.push(h.md.en, h.md.tr);
  for (const c of CARDS) texts.push(c.front.en, c.front.tr, c.back.en, c.back.tr);
  const el = document.createElement('div'); document.body.appendChild(el);
  const root = createRoot(el);
  for (const md of texts) {
    await act(async () => { root.render(createElement(Markdown, { text: md })); });
    expect(el.querySelectorAll('.katex-error').length, md.slice(0, 80)).toBe(0);
  }
}, 120000);

it('every lesson has a memory hook with a known method, and every card belongs to a lesson', () => {
  const ids = new Set(ALL_LESSONS.map((l) => l.id));
  for (const l of ALL_LESSONS) expect(HOOKS[l.id]?.length, l.id).toBeGreaterThan(0);
  for (const hs of Object.values(HOOKS)) for (const h of hs) expect(METHODS[h.m]).toBeTruthy();
  const seen = new Set<string>();
  for (const c of CARDS) { expect(ids.has(c.lesson), c.id).toBe(true); expect(seen.has(c.id)).toBe(false); seen.add(c.id); }
});
