// @vitest-environment jsdom
import { it, expect } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act, createElement } from 'react';
import { MdInline } from '../src/ui/components/Markdown';

it('answer choices with $…$ render as typeset math, not raw LaTeX', async () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const el = document.createElement('div'); document.body.appendChild(el);
  const root = createRoot(el);
  for (const c of ['$\\binom{52}{5}$', '$P(52,5)$', '$52^{5}$']) {
    await act(async () => { root.render(createElement(MdInline, { text: c })); });
    expect(el.querySelector('.katex'), c).not.toBeNull();
    expect(el.textContent).not.toContain('$');
  }
});
