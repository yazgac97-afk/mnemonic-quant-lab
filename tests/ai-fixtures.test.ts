// @vitest-environment jsdom
// 28 Dec 2026: raw AI answers with the usual faults (raw calc tags, \( \), plain-text maths, double escapes,
// code-fenced LaTeX, cut-off formulas…) must all come out clean: no raw tags, every formula renders, no stray $.
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import katex from 'katex';
import { formatAiText } from '../src/ai/format';
import { Markdown } from '../src/ui/components/Markdown';
import { systemPrompt, PAGE_MAX, KNOWLEDGE_MAX } from '../server/prompts.mjs';

const dir = join(__dirname, 'fixtures/ai');
const files = readdirSync(dir).filter((f) => f.endsWith('.md')).sort();

function maths(md: string): { tex: string; display: boolean }[] {
  const out: { tex: string; display: boolean }[] = [];
  const rest = md.replace(/(?<!\\)\$\$([\s\S]+?)\$\$/g, (_, t) => { out.push({ tex: t, display: true }); return ' '; });
  rest.replace(/(?<!\\)\$([^$]+?)(?<!\\)\$/g, (_, t) => { out.push({ tex: t, display: false }); return ' '; });
  return out;
}
const outside = (md: string) => md.replace(/(?<!\\)\$\$[\s\S]+?\$\$/g, ' ').replace(/(?<!\\)\$[^$]+?(?<!\\)\$/g, ' ').replace(/`[^`]*`/g, ' ');

describe('AI output fixtures', () => {
  it('there are at least 25 fixtures', () => expect(files.length).toBeGreaterThanOrEqual(25));
  for (const f of files) {
    it(f, () => {
      const out = formatAiText(readFileSync(join(dir, f), 'utf8'));
      expect(out).not.toMatch(/\[\[calc/);
      expect(out).not.toMatch(/\\\(|\\\)|\\\[|\\\]/);
      expect(out).not.toMatch(/```(latex|tex|math)/);
      const plain = outside(out);
      expect(plain, 'plain-text sqrt').not.toMatch(/\bsqrt\(/);
      expect(plain, 'plain-text power').not.toMatch(/\b\w+\^\w/);
      expect(plain, 'plain-text *').not.toMatch(/\d\s?\*\s?\d/);
      // dollars pair up (escaped \$ is a dollar sign)
      expect((out.replace(/\\\$/g, '').replace(/\$\$/g, '').match(/\$/g) ?? []).length % 2).toBe(0);
      for (const m of maths(out)) expect(() => katex.renderToString(m.tex, { throwOnError: true, displayMode: m.display, strict: 'ignore' }), m.tex).not.toThrow();
      const html = renderToStaticMarkup(createElement(Markdown, { text: out }));
      expect(html).not.toMatch(/katex-error/);
    });
  }
});

describe('prompt size', () => {
  it('screen text and module material are trimmed', () => {
    const p = systemPrompt('copilot', 'tr', '', '§'.repeat(20000), 'App', '¤'.repeat(50000));
    expect(p.split('§').length - 1).toBe(PAGE_MAX);
    expect(p.split('¤').length - 1).toBe(KNOWLEDGE_MAX);
    expect(p).toContain('ANSWER SHAPE');
  });
  it('no API key ever goes into the prompt', () => {
    const key = 'sk-ant-api03-SECRET';
    localStorage.setItem('mql.state.v1', JSON.stringify({ settings: { apiKey: key } }));
    const p = systemPrompt('copilot', 'en', 'ctx', 'page', 'App', 'k');
    expect(p).not.toContain(key);
  });
});
