/**
 * Content inventory by ID (Dec 2026 brief §6): every generator and game id builds questions for its levels,
 * ids are unique, and the screens read counts from these lists instead of hard-coded numbers.
 */
import { describe, expect, it } from 'vitest';
import { ALL_GENERATORS, ANY_GEN, buildQuestion } from '../src/engines/registry';
import { TOPICS, genGQ, checkGQ, gAnswerText } from '../src/engines/gamble/questions';
import { PRESETS } from '../src/engines/math/presets';
import { checkAnswer } from '../src/engines/math/check';

describe('inventory', () => {
  it('generator ids are unique and every one builds and accepts its own answer', () => {
    const ids = ALL_GENERATORS.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const g of ALL_GENERATORS) {
      for (const lv of [g.minLevel, 5, 10]) {
        const q = buildQuestion(g.id, 1234 + lv, Math.max(lv, g.minLevel));
        expect(q.prompt.en.length, g.id).toBeGreaterThan(0);
        expect(q.answerText.tr.length, g.id).toBeGreaterThan(0);
        if (q.nature === 'exact' && q.exact && q.unit === 'plain' && Number.isInteger(q.exact.toNumber())) expect(checkAnswer(q, String(q.exact.toNumber())).ok, g.id).toBe(true);
      }
    }
  });
  it('gambling topics: unique ids, every one builds, checks its own answer and prints it', () => {
    const ids = TOPICS.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const tp of TOPICS) for (let s = 1; s <= 3; s++) {
      const q = genGQ(tp.id, s);
      expect(gAnswerText(q).length, tp.id).toBeGreaterThan(0);
      if (q.answer.kind === 'choice') expect(checkGQ(q, q.answer.correct), tp.id).toBe(true);
    }
  });
  it('preset plans reference existing generators and match their stated counts', () => {
    for (const p of PRESETS) {
      const plan = p.plan(99);
      expect(plan.length, p.id).toBe(p.count);
      for (const it of plan) expect(ANY_GEN[it.gen], `${p.id}:${it.gen}`).toBeTruthy();
    }
  });
});
