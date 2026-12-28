// "What you must know" sheets (28 Dec 2026): every catalog module has one, minimum counts, both languages,
// every {{number}} computes, every formula renders in KaTeX.
import { describe, it, expect } from 'vitest';
import katex from 'katex';
import '../src/ui/routes';
import { catalog, gambleCatalog } from '../src/core/curriculum';
import { SHEETS, engineExamples } from '../src/data/sheets';
import { fill, placeholders, evalPlaceholder } from '../src/data/sheets/fill';
import type { Sheet } from '../src/data/sheets/types';

function texts(s: Sheet): string[] {
  return [
    ...s.tricks.flatMap((x) => [x.en, x.tr]),
    ...s.mental.flatMap((f) => [`$${f.tex}$`, f.what.en, f.what.tr]),
    ...s.formulas.flatMap((f) => [`$$${f.tex}$$`, f.what.en, f.what.tr]),
    ...s.examples.flatMap((e) => [e.q.en, e.q.tr, e.answer.en, e.answer.tr, ...e.steps.flatMap((x) => [x.en, x.tr])]),
    ...s.mistakes.flatMap((x) => [x.en, x.tr]),
  ];
}
function maths(md: string): { tex: string; display: boolean }[] {
  const out: { tex: string; display: boolean }[] = [];
  const rest = md.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => { out.push({ tex: t, display: true }); return ' '; });
  rest.replace(/\$([^$]+?)\$/g, (_, t) => { out.push({ tex: t, display: false }); return ' '; });
  return out;
}

describe('sheets', () => {
  const ids = new Set([...catalog(), ...gambleCatalog()].map((m) => m.sheet));
  it('every module of both apps has a sheet', () => {
    const missing = [...ids].filter((id) => !SHEETS[id]);
    expect(missing).toEqual([]);
  });
  for (const id of Object.keys(SHEETS)) {
    const s = SHEETS[id];
    it(`${id}: minimum content, both languages`, () => {
      expect(s.tricks.length).toBeGreaterThanOrEqual(3);
      expect(s.mental.length).toBeGreaterThanOrEqual(3);
      expect(s.formulas.length).toBeGreaterThanOrEqual(3);
      expect(s.examples.length).toBeGreaterThanOrEqual(2);
      expect(s.mistakes.length).toBeGreaterThanOrEqual(2);
      for (const t of texts(s)) expect(t.trim().length).toBeGreaterThan(0);
    });
    it(`${id}: every number computes and every formula renders`, () => {
      for (const t of texts(s)) {
        for (const p of placeholders(t)) expect(Number.isFinite(evalPlaceholder(p)), `${id}: ${p}`).toBe(true);
        const filled = fill(t);
        expect(filled).not.toMatch(/\{\{/);
        for (const m of maths(filled)) {
          expect(() => katex.renderToString(m.tex, { throwOnError: true, displayMode: m.display, strict: 'ignore' }), `${id}: ${m.tex}`).not.toThrow();
        }
        // dollar signs must pair up, otherwise the text would render as maths by accident
        expect((filled.replace(/\$\$/g, '').match(/\$/g) ?? []).length % 2, `${id}: unpaired $ in ${t}`).toBe(0);
      }
    });
  }
  it('gambling game sheets add two engine-made worked examples', () => {
    expect(engineExamples('g-roulette', 'tr').length).toBe(2);
    expect(engineExamples('options', 'en').length).toBe(0);
  });
});
