// @vitest-environment jsdom
// Every lesson and note renders (guards against parser stalls such as one-line $$…$$ blocks).
import { it, expect } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act, createElement } from 'react';
import { Markdown } from '../src/ui/components/Markdown';
import { BOLLMAN } from '../src/data/books/gambling/bollman';
import { DITTMAR } from '../src/data/books/gambling/dittmar';
import { PASS_CHAPTERS } from '../src/data/books/options/passarelli';
import { COHEN_CHAPTERS, COHEN_NOTES } from '../src/data/books/options/cohen';
import { OVERBY_BACK, OVERBY_FRONT, OVERBY_NOTES } from '../src/data/books/options/overby';

it('all book lessons render without stalling', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const texts = [
    ...BOLLMAN.map((l) => l.md), ...DITTMAR.map((l) => l.md), ...PASS_CHAPTERS.map((l) => l.md),
    ...COHEN_CHAPTERS.map((c) => c.intro).filter(Boolean), ...OVERBY_FRONT.map((x) => x.md), ...OVERBY_BACK.map((x) => x.md),
    ...Object.values(COHEN_NOTES).map((n) => n.md), ...Object.values(OVERBY_NOTES).map((n) => n.md),
  ] as string[];
  const el = document.createElement('div'); document.body.appendChild(el);
  const root = createRoot(el);
  for (const md of texts) {
    await act(async () => { root.render(createElement(Markdown, { text: md })); });
    expect(el.textContent!.length).toBeGreaterThan(20);
    expect(el.querySelectorAll('.katex-error').length, md.slice(0, 60)).toBe(0);
  }
}, 120000);
