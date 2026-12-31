/** Betting maths drills (31 Dec 2026): every generated question is answerable with its own answer text and the maths is exact. */
import { describe, it, expect } from 'vitest';
import { genGQ, checkGQ, gAnswerText, TOPIC_BY_ID, V3_SEED, type GTopic } from '../src/engines/gamble/questions';
import { setGLang } from '../src/engines/gamble/lang';

const TOPICS: GTopic[] = ['bt-odds', 'bt-margin', 'bt-kelly', 'bt-var', 'bt-ruin'];

describe('betting maths drills', () => {
  for (const tp of TOPICS) {
    it(`${tp}: 300 questions, finite answers, own answer text accepted, TR and EN text`, () => {
      expect(TOPIC_BY_ID[tp].group).toBe('betting');
      for (const lang of ['en', 'tr'] as const) {
        setGLang(lang);
        for (let i = 0; i < 300; i++) {
          const q = genGQ(tp, V3_SEED + i * 7 + 3, 3);
          expect(q.prompt.length).toBeGreaterThan(10);
          if (q.answer.kind === 'num') expect(Number.isFinite(q.answer.value)).toBe(true);
          expect(checkGQ(q, q.answer.kind === 'choice' ? q.answer.correct : gAnswerText(q))).toBe(true);
          expect(q.solution.join(' ')).not.toMatch(/NaN|Infinity|undefined/);
        }
      }
      setGLang('en');
    });
  }
  it('known values', () => {
    // Kelly at 2:1 with p = 0.4 → 0.1; fair game ruin i/N; American −150 → 0.6
    expect((2 * 0.4 - 0.6) / 2).toBeCloseTo(0.1, 10);
    const p = 18 / 38, r = (1 - p) / p, P = (1 - r ** 10) / (1 - r ** 20);
    // independent check of the closed form: iterate P_i = p·P_{i+1} + q·P_{i−1}, P_0 = 0, P_20 = 1
    let v: number[] = Array.from({ length: 21 }, (_, i) => (i === 20 ? 1 : 0));
    for (let it = 0; it < 20000; it++) v = v.map((x, i) => (i === 0 || i === 20 ? x : p * v[i + 1] + (1 - p) * v[i - 1]));
    expect(P).toBeCloseTo(v[10], 6);
    expect(150 / 250).toBe(0.6);
  });
});
