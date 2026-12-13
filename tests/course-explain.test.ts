// @vitest-environment jsdom
// Every course question has a worked explanation in both languages, and it renders cleanly.
import { describe, expect, it } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act, createElement } from 'react';
import { Markdown } from '../src/ui/components/Markdown';
import { COURSES } from '../src/data/course';
import { EXPLAIN, explainStep } from '../src/data/course/explain';

describe('course explanations (2026-12-13)', () => {
  it('every ask/num step has a step-by-step explanation; no stray keys', () => {
    const keys: string[] = [];
    for (const c of COURSES) for (const l of c.lessons) {
      let q = 0;
      for (const s of l.steps) if (s.k === 'ask' || s.k === 'num') {
        keys.push(`${l.id}#${q++}`);
        const e = explainStep(s);
        expect(e, `${l.id}`).toBeTruthy();
        expect(e!.steps.en.length).toBeGreaterThan(40);
        expect(e!.steps.tr.length).toBeGreaterThan(40);
      }
    }
    expect(Object.keys(EXPLAIN).sort()).toEqual(keys.sort());
  });
  it('renders without KaTeX errors in EN and TR', async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const el = document.createElement('div'); document.body.appendChild(el);
    const root = createRoot(el);
    for (const [k, e] of Object.entries(EXPLAIN)) for (const md of [e.steps.en, e.steps.tr, e.trap?.en, e.trap?.tr, e.hint?.en, e.hint?.tr]) {
      if (!md) continue;
      await act(async () => { root.render(createElement(Markdown, { text: md })); });
      expect(el.querySelectorAll('.katex-error').length, `${k}: ${md.slice(0, 60)}`).toBe(0);
    }
  }, 120000);
});
