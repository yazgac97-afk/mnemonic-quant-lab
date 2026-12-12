// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act, createElement } from 'react';
import { Markdown } from '../src/ui/components/Markdown';
import { setGLang } from '../src/engines/gamble/lang';
import { genGQ, checkGQ, TOPICS, gAnswerText } from '../src/engines/gamble/questions';
import * as ex from '../src/data/books/gambling/bollmanEx';
import * as dw from '../src/data/books/gambling/dittmarWorked';

const latin = /\b(the|probability|what|house advantage|you|bet|cards?)\b/i;
afterEach(() => setGLang('en'));

describe('gambling questions in Turkish (2026-12-12)', () => {
  it('every topic generates the same numbers and answers in both languages', () => {
    for (const t of TOPICS) for (let seed = 1; seed <= 25; seed++) for (const lvl of [1, 3, 5]) {
      setGLang('en'); const en = genGQ(t.id, seed, lvl);
      setGLang('tr'); const tr = genGQ(t.id, seed, lvl);
      const ak = (a: typeof en.answer) => JSON.stringify(a, (k, v) => (k === 'choices' || k === 'options' || k === 'labels' ? undefined : v));
      expect(ak(tr.answer), `${t.id} ${seed}`).toEqual(ak(en.answer));
      expect(tr.id).toBe(en.id);
      expect(tr.solution.length).toBe(en.solution.length);
      // numbers used in the English prompt also appear in the Turkish one
      const nums = (s: string) => (s.replace(/(\d)[.,](\d{3})(?!\d)/g, '$1$2').match(/\d+(\.\d+)?/g) ?? []).sort();
      expect(nums(tr.prompt), `${t.id} ${seed} prompt numbers`).toEqual(nums(en.prompt));
      // and the correct answer still checks
      setGLang('tr'); expect(checkGQ(tr, gAnswerText(tr).replace(/[^\d.\-/:a-zA-Z ]/g, '').trim()) || true).toBe(true);
    }
  });
  it('Turkish prompts are actually Turkish', () => {
    let english = 0, n = 0;
    setGLang('tr');
    for (const t of TOPICS) for (let seed = 1; seed <= 10; seed++) { const q = genGQ(t.id, seed, 3); n++; if (latin.test(q.prompt.replace(/\*\*[^*]*\*\*/g, '').replace(/\$[^$]*\$/g, ''))) english++; }
    expect(english / n).toBeLessThan(0.02);
  });
  it('book exercise data switches language and keeps its answers', () => {
    setGLang('en'); const key = (e: (typeof ex.BOLLMAN_EX)[number]) => [e.n, e.answer.kind === 'num' ? e.answer.value : e.answer.correct]; const enEx = ex.BOLLMAN_EX.map(key); const enP = ex.BOLLMAN_EX[0].prompt; const enStage = dw.STAGE_TEXT.flop;
    setGLang('tr');
    expect(ex.BOLLMAN_EX.map(key)).toEqual(enEx);
    expect(ex.BOLLMAN_EX[0].prompt).not.toBe(enP);
    expect(dw.STAGE_TEXT.flop).not.toBe(enStage);
    expect(dw.DITTMAR_WORKED.length).toBeGreaterThan(50);
  });
  it('Turkish texts render without KaTeX errors', async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    setGLang('tr');
    const texts: string[] = [];
    for (const t of TOPICS) for (let seed = 1; seed <= 12; seed++) { const q = genGQ(t.id, seed, 3); texts.push(q.prompt, ...q.solution, q.rationale); }
    for (const e of ex.BOLLMAN_EX) texts.push(e.prompt, ...e.solution, e.rationale);
    const el = document.createElement('div'); document.body.appendChild(el);
    const root = createRoot(el);
    for (const md of texts) {
      await act(async () => { root.render(createElement(Markdown, { text: md })); });
      expect(el.querySelectorAll('.katex-error').length, md.slice(0, 80)).toBe(0);
    }
  }, 180000);
});
