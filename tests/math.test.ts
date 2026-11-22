import { GENERATORS, makeQuestion } from '../src/engines/math/generators';
import { checkAnswer, classifyError } from '../src/engines/math/check';
import { Rng } from '../src/core/rng';

function truthInput(q: ReturnType<typeof makeQuestion>): string {
  if (q.exact) {
    if (q.requireLowestTerms || (!q.exact.terminates())) return q.exact.toString();
    return q.exact.toDecimalString(12);
  }
  return String(q.value);
}

describe('every generator, every level, many seeds', () => {
  for (const g of GENERATORS) {
    it(`${g.id} produces self-consistent, verifiable questions`, () => {
      for (let level = 1; level <= 10; level++) {
        for (let seed = 1; seed <= 60; seed++) {
          const q = makeQuestion(g.id, new Rng(seed * 7919 + level), level);
          expect(q.prompt.en.length).toBeGreaterThan(0);
          expect(q.prompt.tr.length).toBeGreaterThan(0);
          expect(Number.isFinite(q.value)).toBe(true);
          expect(q.fastest.steps.length).toBeGreaterThan(0);
          if (q.exact) expect(Math.abs(q.exact.toNumber() - q.value)).toBeLessThan(1e-9 * Math.max(1, Math.abs(q.value)));
          const res = checkAnswer(q, truthInput(q));
          if (!res.ok) throw new Error(`${g.id} L${level} s${seed}: "${q.prompt.en}" truth=${truthInput(q)} rejected (${res.errorTag})`);
          // a clearly wrong answer must be rejected
          const wrong = String(q.value + Math.max(1, Math.abs(q.value)) * 0.5 + 1);
          expect(checkAnswer(q, wrong).ok).toBe(false);
        }
      }
    });
  }
});

describe('checker semantics', () => {
  it('accepts % suffix on pct questions and flags convention errors', () => {
    let q;
    for (let s = 1; ; s++) { q = makeQuestion('pctChange', new Rng(s), 3); if (q.value !== 0) break; }
    expect(checkAnswer(q, `${q.value}%`).ok).toBe(true);
    expect(checkAnswer(q, String(q.value / 100)).errorTag).toBe('convention');
  });
  it('requires lowest terms for simplification', () => {
    const q = makeQuestion('simplify', new Rng(3), 3);
    const n = Number(q.exact!.n) * 2, d = Number(q.exact!.d) * 2;
    expect(checkAnswer(q, `${n}/${d}`).errorTag).toBe('notLowest');
  });
  it('classifies sign/magnitude/transposition', () => {
    const q = makeQuestion('mul', new Rng(5), 4);
    expect(classifyError(-q.value, q)).toBe('sign');
    expect(classifyError(q.value * 10, q)).toBe('magnitude');
    expect(classifyError(1243, { ...q, value: 1234 })).toBe('transposition');
  });
});
