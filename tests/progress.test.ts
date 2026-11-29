import { benchmark, periodReport, recommend, records, recurringErrors, summarize, weakPoints, DAY } from '../src/core/progress';
import { adaptiveStep, progressiveStep, levelMatrix, DEFAULT_POLICY } from '../src/core/difficulty';
import type { SessionRecord } from '../src/core/store';

const now = Date.UTC(2026, 10, 29, 12);
const item = (correct: boolean, lv: number, t: number, extra: Partial<SessionRecord['items'][number]> = {}) => ({ prompt: 'q', answer: '1', given: correct ? '1' : '2', correct, ms: 3000, category: 'c', difficulty: lv, t, gen: 'g20:mul', ...extra });
const sess = (id: string, startedAt: number, items: SessionRecord['items'], levels?: number[]): SessionRecord => ({ id, module: 'math', game: 'g20:mul', startedAt, durationMs: 60000, items, score: items.filter((i) => i.correct).length, levels, status: 'completed' });

describe('adaptive policy', () => {
  it('never moves on one answer; moves up only after a full window at ≥ 90%', () => {
    expect(adaptiveStep([{ correct: true, ms: 1000, level: 5 }], 5).next).toBe(5);
    expect(adaptiveStep([{ correct: false, ms: 1000, level: 5 }], 5).next).toBe(5);
    const nine = Array.from({ length: 10 }, (_, i) => ({ correct: i !== 0, ms: 1000, level: 5, targetMs: 2000 }));
    const s = adaptiveStep(nine, 5);
    expect(s.next).toBe(6); expect(s.reason!.en).toContain('90%'); expect(s.reason!.en).toContain('10 attempts');
  });
  it('holds when fast-but-slow: median above the speed limit', () => {
    const slow = Array.from({ length: 10 }, () => ({ correct: true, ms: 9000, level: 5, targetMs: 2000 }));
    expect(adaptiveStep(slow, 5).next).toBe(5);
  });
  it('moves down only after repeated difficulty; ignores other levels', () => {
    const bad = Array.from({ length: 8 }, (_, i) => ({ correct: i < 3, ms: 1000, level: 7 }));
    expect(adaptiveStep(bad, 7).next).toBe(6);
    expect(adaptiveStep(bad.map((a) => ({ ...a, level: 3 })), 7).next).toBe(7);
    expect(DEFAULT_POLICY.window).toBeGreaterThan(1);
  });
  it('progressive: +1 after a block of 5 with ≥ 4 correct', () => {
    const b = Array.from({ length: 5 }, (_, i) => ({ correct: i !== 2, ms: 1, level: 4 }));
    expect(progressiveStep(b, 4).next).toBe(5);
    expect(progressiveStep(b.slice(0, 4), 4).next).toBe(4);
  });
});

describe('progress analytics', () => {
  const ss = [
    sess('a', now - 40 * DAY, Array.from({ length: 30 }, (_, i) => item(i % 4 !== 0, 6, now - 40 * DAY + i))),
    sess('b', now - 2 * DAY, Array.from({ length: 30 }, (_, i) => item(i % 10 !== 0, 6, now - 2 * DAY + i)), [6, 7]),
  ];
  it('summary and per-level matrix separate levels', () => {
    const s = summarize(ss, now);
    expect(s.attempts).toBe(60); expect(s.matrix[5].attempts).toBe(60); expect(s.matrix[19].status).toBe('never');
    expect(levelMatrix([{ correct: true, ms: 1, difficulty: 20, t: 1, session: 'x' }])[19].status).toBe('attempted');
  });
  it('benchmark compares first vs latest attempts at the same level', () => {
    const b = benchmark(ss)!;
    expect(b.level).toBe(6); expect(b.first.acc).toBeLessThan(b.now.acc);
  });
  it('records keep their date and level', () => {
    const r = records(ss);
    expect(r.find((x) => x.name.en.startsWith('Best session'))!.value).toBe('90%');
  });
  it('one mistake is not a weakness; repeated ones are', () => {
    const one = [sess('c', now - DAY, [item(false, 3, now - DAY), ...Array.from({ length: 9 }, (_, i) => item(true, 3, now - DAY + i + 1))])];
    expect(weakPoints(one, now)).toHaveLength(0);
    const many = [sess('d', now - DAY, Array.from({ length: 10 }, (_, i) => item(i < 5, 3, now - DAY + i)))];
    expect(weakPoints(many, now)[0].n).toBe(10);
    expect(recurringErrors([sess('e', now - DAY, Array.from({ length: 6 }, (_, i) => item(false, 3, now - DAY + i, { errorTag: 'sign' })))], now)[0].tag).toBe('sign');
  });
  it('period report only counts the period; recommendation explains itself', () => {
    const r = periodReport(ss, now - 7 * DAY, now);
    expect(r.sessions).toBe(1); expect(r.questions).toBe(30); expect(r.games['g20:mul'].levels).toEqual([6, 7]);
    expect(recommend(ss[1], 4000)!.id).toBe('up');
    expect(recommend(sess('f', now, Array.from({ length: 10 }, (_, i) => item(i < 3, 8, now + i)), [8]))!.id).toBe('down');
  });
});

import { futuresChallenge, grade } from '../src/engines/games20/stages';
import { Rng } from '../src/core/rng';
describe('multi-stage grading', () => {
  it('recognises carried-forward errors and does not re-penalise them', () => {
    for (const lv of [1, 8, 15, 20]) {
      const ch = futuresChallenge(new Rng(lv * 7), lv);
      const truth = grade(ch.stages, []).truth;
      expect(grade(ch.stages, truth).verdicts.every((v) => v === 'correct')).toBe(true);
      const wrongBasis = truth[0] + 1;
      const carried = [wrongBasis, ch.stages[1].calc([wrongBasis])];
      carried.push(ch.stages[2].calc(carried), truth[3]);
      carried.push(ch.stages[4].calc(carried));
      const v = grade(ch.stages, carried).verdicts;
      expect(v[0]).toBe('wrong'); expect(v[1]).toBe('carried'); expect(v[2]).toBe('carried'); expect(v[3]).toBe('correct'); expect(v[4]).toBe('carried');
      const nonsense = [...truth]; nonsense[2] = truth[2] + 5;
      expect(grade(ch.stages, nonsense).verdicts[2]).toBe('wrong');
    }
  });
});

import { CHALLENGES } from '../src/engines/games20/stages';
describe('interview follow-up chains', () => {
  it('dice chain: known values for a d6 with fee 3', () => {
    for (let s = 1; s < 200; s++) { const ch = CHALLENGES.dice(new Rng(s), 3); if (!/pay 3 TRY/.test(ch.scenario.en)) continue; const t = grade(ch.stages, []).truth; expect(t[0]).toBeCloseTo(0.5, 12); expect(t[1]).toBeCloseTo(35 / 12, 12); expect(t[2]).toBeCloseTo(4.25, 12); return; }
    throw new Error('no d6/fee-3 sample');
  });
  it('every chain grades its own truth as correct and finds carried errors', () => {
    for (const k of ['dice', 'fx'] as const) for (const lv of [1, 10, 20]) {
      const ch = CHALLENGES[k](new Rng(lv), lv); const t = grade(ch.stages, []).truth;
      expect(t.every(Number.isFinite)).toBe(true);
      expect(grade(ch.stages, t).verdicts.every((v) => v === 'correct')).toBe(true);
    }
    const ch = CHALLENGES.fx(new Rng(9), 12); const t = grade(ch.stages, []).truth;
    const a = [t[0] + 0.5]; a.push(ch.stages[1].calc(a)); a.push(ch.stages[2].calc(a));
    expect(grade(ch.stages, a).verdicts).toEqual(['wrong', 'carried', 'carried']);
  });
});
