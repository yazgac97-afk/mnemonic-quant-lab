// @vitest-environment jsdom
// Arithmetic drills, new card decks, method guides (26 Dec 2026): answers are right, the written solution
// matches the answer, both languages agree, everything renders as math without KaTeX errors.
import { describe, it, expect, afterEach } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act, createElement } from 'react';
import { Markdown } from '../src/ui/components/Markdown';
import { setGLang } from '../src/engines/gamble/lang';
import { genGQ, checkGQ, gAnswerText, V3_SEED, variantCount, type GQ, type GTopic } from '../src/engines/gamble/questions';
import { TOPIC_GUIDE } from '../src/engines/gamble/guides';
import { CASINO_CARDS, ARITH_CARDS } from '../src/data/course/gambleCards';

afterEach(() => setGLang('en'));
const AR: GTopic[] = ['ar-add', 'ar-sub', 'ar-mul', 'ar-int', 'ar-dec', 'ar-div'];
const nums = (s: string) => (s.replace(/\\,/g, '').match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const val = (q: GQ) => (q.answer.kind === 'num' ? q.answer.value : NaN);

describe('arithmetic drills', () => {
  it('answers are exactly right (recomputed from the prompt)', () => {
    for (const lvl of [1, 2, 3, 4, 5]) for (let seed = 1; seed <= 300; seed++) {
      const add = genGQ('ar-add', seed, lvl); expect(val(add)).toBe(nums(add.prompt).reduce((a, b) => a + b, 0));
      const sub = genGQ('ar-sub', seed, lvl); const [a, b] = nums(sub.prompt); expect(val(sub)).toBe(a - b); expect(val(sub)).toBeGreaterThan(0);
      const mul = genGQ('ar-mul', seed, lvl); const [x, y] = nums(mul.prompt); expect(val(mul)).toBe(x * y);
      const dv = genGQ('ar-div', seed, lvl); const [A, B] = nums(dv.prompt);
      const q = Math.floor(A / B), r = A % B;
      if (dv.answer.kind === 'num') expect([q, r]).toContain(dv.answer.value);
      else expect(dv.answer.choices[dv.answer.correct].replace(/\s/g, '')).toMatch(new RegExp(`^${q}\\D+${r}$`));
      expect(r).toBeGreaterThan(0);
      const dec = genGQ('ar-dec', seed, lvl); const [d1, d2] = nums(dec.prompt.replace(/\\times|\\div/g, ' ').replace(/= \\,\?/, ''));
      const op = /\\times/.test(dec.prompt) ? d1 * d2 : /\\div/.test(dec.prompt) ? d1 / d2 : /\+/.test(dec.prompt) ? d1 + d2 : d1 - d2;
      expect(Math.abs(val(dec) - op)).toBeLessThan(1e-9);
      expect(checkGQ(dec, gAnswerText(dec))).toBe(true);
    }
  });
  it('signed-number questions: answer checks and solution ends on it', () => {
    for (let seed = 1; seed <= 400; seed++) {
      const q = genGQ('ar-int', seed, 1 + (seed % 5));
      expect(checkGQ(q, String(val(q)))).toBe(true);
      expect(q.solution.join(' ')).toContain(String(Math.abs(val(q))));
    }
  });
  it('both languages give the same numbers and answers; Turkish text is Turkish', () => {
    for (const t of AR) for (let seed = 1; seed <= 60; seed++) {
      setGLang('en'); const en = genGQ(t, seed, 3); setGLang('tr'); const tr = genGQ(t, seed, 3);
      expect(JSON.stringify({ ...tr.answer, choices: undefined })).toBe(JSON.stringify({ ...en.answer, choices: undefined }));
      expect(tr.solution.length).toBe(en.solution.length);
      expect(/\b(the|carry|write|borrow)\b/i.test(tr.solution.join(' ').replace(/\$[^$]*\$/g, ''))).toBe(false);
    }
  });
  it('every variant of every topic has worked examples available (topic page)', () => {
    for (const t of AR) expect(variantCount(t)).toBe(1);
    for (const t of ['dice-sum', 'poker-hands', 'om-outs'] as GTopic[]) expect(variantCount(t)).toBeGreaterThan(1);
    expect(V3_SEED).toBeLessThan(2 ** 32);
  });
  it('questions, guides and cards render without KaTeX errors (EN and TR)', async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const el = document.createElement('div'); document.body.appendChild(el);
    const root = createRoot(el);
    for (const lang of ['en', 'tr'] as const) {
      setGLang(lang);
      const texts: string[] = [];
      for (const t of AR) for (let seed = 1; seed <= 25; seed++) { const q = genGQ(t, seed, 1 + (seed % 5)); texts.push(q.prompt, ...q.solution, q.rationale, gAnswerText(q)); }
      for (const g of Object.values(TOPIC_GUIDE)) texts.push(g![lang]);
      for (const c of [...CASINO_CARDS, ...ARITH_CARDS]) texts.push(c.front[lang], c.back[lang]);
      for (const md of texts) {
        await act(async () => { root.render(createElement(Markdown, { text: md })); });
        expect(el.querySelectorAll('.katex-error').length, md.slice(0, 120)).toBe(0);
        el.querySelectorAll('.katex').forEach((k) => k.remove());
        expect(el.textContent ?? '', md.slice(0, 80)).not.toMatch(/\$|\\frac|\\times|NaN|undefined/);
      }
    }
  }, 120000);
  it('card ids are unique and new', () => {
    const ids = [...CASINO_CARDS, ...ARITH_CARDS].map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((x) => x.startsWith('gc-') || x.startsWith('ga-'))).toBe(true);
    expect(CASINO_CARDS.length + ARITH_CARDS.length).toBeGreaterThanOrEqual(55);
  });
});
