import { describe, it, expect } from 'vitest';
import { BOLLMAN_EX } from '../src/data/books/gambling/bollmanEx';
import { genGQ, checkGQ } from '../src/engines/gamble/questions';

describe('Bollman exercises match the book answer key', () => {
  for (const e of BOLLMAN_EX) {
    it(`${e.n} ${String(e.book)}`, () => {
      if (typeof e.book !== 'number' || e.answer.kind !== 'num') return;
      const v = e.answer.value;
      expect(Math.abs(v - e.book)).toBeLessThanOrEqual(e.answer.asPct ? 0.011 : e.answer.unit === 'p' ? Math.max(0.00051, e.answer.tol) : e.answer.tol);
    });
  }
  it('generators accept their own answers', () => {
    for (const t of ['ex-roulette', 'ex-craps', 'ex-bac', 'ex-bj'] as const) for (let i = 1; i < 60; i++) {
      const q = genGQ(t, i);
      expect(checkGQ(q, q.answer.kind === 'num' ? String(q.answer.value) : q.answer.correct)).toBe(true);
      expect(q.prompt).toContain('Bollman, Exercise');
    }
  });
});
