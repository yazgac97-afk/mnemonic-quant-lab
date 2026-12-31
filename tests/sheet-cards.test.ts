/** Sheet → memory cards (31 Dec 2026): stable unique ids, no unfilled placeholders, both languages. */
import { describe, it, expect } from 'vitest';
import { sheetCards } from '../src/ui/components/SheetView';
import { sheetById } from '../src/data/sheets';

describe('sheet cards', () => {
  it('g-betting gives formula, mental and example cards with filled numbers', () => {
    const sh = sheetById('g-betting')!;
    for (const lang of ['en', 'tr'] as const) {
      const a = sheetCards(sh, lang, 'Bahis'), b = sheetCards(sh, lang, 'Bahis');
      expect(a.length).toBe(sh.mental.length + sh.formulas.length + sh.examples.length);
      expect(a.map((c) => c.id)).toEqual(b.map((c) => c.id));
      expect(new Set(a.map((c) => c.id)).size).toBe(a.length);
      for (const c of a) { expect(c.front + c.back).not.toMatch(/\{\{|NaN|undefined/); expect(c.id.endsWith(`-${lang}`)).toBe(true); }
    }
    expect(sheetCards(sh, 'tr', 'x').find((c) => c.id.includes('-e1-'))!.back).toContain('4.71');
  });
});
