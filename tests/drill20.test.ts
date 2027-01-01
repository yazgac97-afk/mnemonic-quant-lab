import { ALL_GENERATORS, buildQuestion } from '../src/engines/registry';
import { checkAnswer } from '../src/engines/math/check';
import { NATIVE20, drillStep, drillLevelInfo } from '../src/engines/drill20';
import type { MathQuestion } from '../src/engines/math/types';

function truthInput(q: MathQuestion): string {
  if (q.exact) {
    if (q.requireLowestTerms || !q.exact.terminates()) return q.exact.toString();
    return q.exact.toDecimalString(12);
  }
  return String(q.value);
}

describe('drill ladder 1–20', () => {
  it('covers every drill and every NATIVE20 id exists', () => {
    const ids = new Set(ALL_GENERATORS.map((g) => g.id));
    expect(ALL_GENERATORS.length).toBe(88) // +mul3x3, sqrtPerfect, fracMemo (1 Jan 2027);
    for (const id of NATIVE20) expect(ids.has(id), id).toBe(true);
  });

  for (const g of ALL_GENERATORS) {
    it(`${g.id}: levels 11–20 give valid, gradable questions`, () => {
      for (let lv = 11; lv <= 20; lv++) for (let s = 1; s <= 25; s++) {
        const q = buildQuestion(g.id, s * 104729 + lv, lv);
        expect(q.level).toBe(lv);
        expect(q.prompt.en.length && q.prompt.tr.length).toBeTruthy();
        expect(Number.isFinite(q.value)).toBe(true);
        if (q.exact) expect(Math.abs(q.exact.toNumber() - q.value)).toBeLessThan(1e-9 * Math.max(1, Math.abs(q.value)));
        const r = checkAnswer(q, truthInput(q));
        if (!r.ok) throw new Error(`${g.id} L${lv} s${s}: "${q.prompt.en}" truth=${truthInput(q)} rejected (${r.errorTag})`);
        expect(checkAnswer(q, String(q.value + Math.max(1, Math.abs(q.value)) * 0.5 + 1)).ok).toBe(false);
        expect(q.targetMs).toBeGreaterThanOrEqual(800);
        if (lv >= 14 && !q.exhibit) expect(q.holdMs).toBeGreaterThanOrEqual(1200);
        if (lv < 14) expect(q.holdMs).toBeUndefined();
      }
    });
  }

  it('target time shrinks level by level above 10 (same content level)', () => {
    for (const g of ALL_GENERATORS.filter((x) => !NATIVE20.has(x.id))) {
      let prev = buildQuestion(g.id, 777, 10).targetMs;
      for (let lv = 11; lv <= 20; lv++) {
        const q = buildQuestion(g.id, 777, lv);
        expect(q.targetMs, `${g.id} L${lv}`).toBeLessThan(prev);
        prev = q.targetMs;
      }
    }
    expect(drillStep(20, false).timeFactor).toBeCloseTo(0.55, 6);
    expect(drillStep(10, true).timeFactor).toBe(1);
  });

  it('adjacent levels always differ in at least one dimension', () => {
    for (let lv = 1; lv < 20; lv++) for (const native of [true, false]) {
      const a = drillStep(lv, native), b = drillStep(lv + 1, native);
      if (lv >= 10) expect(a.timeFactor !== b.timeFactor || a.holdFactor !== b.holdFactor || a.content !== b.content).toBe(true);
    }
  });

  for (const id of NATIVE20) {
    it(`${id}: level 20 content differs from level 10`, () => {
      let diff = 0;
      for (let s = 1; s <= 30; s++) if (buildQuestion(id, s * 31 + 5, 20).prompt.en !== buildQuestion(id, s * 31 + 5, 10).prompt.en) diff++;
      expect(diff).toBeGreaterThanOrEqual(20);
    });
  }

  it('describes levels in both languages', () => {
    expect(drillLevelInfo('add', 3).en).toContain('Level 3');
    expect(drillLevelInfo('add', 18).tr).toContain('gizlenir');
    expect(drillLevelInfo('logs', 12).en).toContain('level-10 content');
  });
});
