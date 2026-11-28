import { GENERATORS2, GENERATOR_VERSION } from '../src/engines/math/generators2';
import { MATH_GENERATORS } from '../src/engines/math/all';
import { GENERATORS } from '../src/engines/math/generators';
import { ANY_GEN } from '../src/engines/registry';
import { checkAnswer } from '../src/engines/math/check';
import { Rng } from '../src/core/rng';
import type { MathQuestion } from '../src/engines/math/types';

const build = (id: string, seed: number, level: number): MathQuestion => {
  const g = GENERATORS2.find((x) => x.id === id)!;
  return { ...g.make(new Rng(seed), level), gen: g.id, category: g.category, seed, level };
};
function truthInput(q: MathQuestion): string {
  if (q.exact) return q.requireLowestTerms || !q.exact.terminates() ? q.exact.toString() : q.exact.toDecimalString(12);
  return String(q.value);
}

describe('v2 question families', () => {
  it('keeps every v1 generator and adds the v2 ones without id clashes', () => {
    expect(GENERATORS.length).toBe(42);
    const ids = MATH_GENERATORS.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const g of GENERATORS2) { expect(ANY_GEN[g.id]).toBe(g); expect(GENERATOR_VERSION[g.id]).toBe('2'); }
  });
  for (const g of GENERATORS2) {
    it(`${g.id}: verifiable at every level`, () => {
      for (let level = 1; level <= 10; level++) for (let s = 1; s <= 80; s++) {
        const q = build(g.id, s * 104729 + level, level);
        expect(q.prompt.en).not.toMatch(/NaN|undefined|Infinity/);
        expect(q.prompt.tr).not.toMatch(/NaN|undefined|Infinity/);
        expect(Number.isFinite(q.value)).toBe(true);
        if (q.exact) expect(Math.abs(q.exact.toNumber() - q.value)).toBeLessThan(1e-9 * Math.max(1, Math.abs(q.value)));
        const res = checkAnswer(q, truthInput(q));
        if (!res.ok) throw new Error(`${g.id} L${level} s${s}: "${q.prompt.en}" truth=${truthInput(q)} rejected (${res.errorTag})`);
        expect(checkAnswer(q, String(q.value + Math.max(1, Math.abs(q.value)) * 0.5 + 1)).ok).toBe(false);
      }
    });
  }
  it('same seed → same question (determinism)', () => {
    for (const g of GENERATORS2) expect(build(g.id, 42, 5).prompt.en).toBe(build(g.id, 42, 5).prompt.en);
  });
  it('annualised basis matches the spec example 67.15 / 69.65 / 43 days (ACT/365 simple)', () => {
    const v = ((69.65 - 67.15) / 67.15) * (365 / 43) * 100;
    expect(v).toBeCloseTo(31.6, 1);
  });
  it('percent answers are typed in percent, not decimals', () => {
    const q = build('basisAnnual', 7, 5);
    expect(q.unit).toBe('pct');
    expect(checkAnswer(q, String(q.value / 100)).ok).toBe(false);
  });
});
