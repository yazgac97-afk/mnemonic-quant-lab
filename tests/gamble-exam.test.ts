import { describe, expect, it } from 'vitest';
import { genGQ, checkGQ, gDiagnose, parseGNum, TOPICS, type GQ } from '../src/engines/gamble/questions';
import { planExam, EXAM_LEN } from '../src/ui/screens/gamble/Exam';
import { suggestCard, cardIdFor } from '../src/ui/screens/gamble/AddCard';

const withNum = (value: number, tol: number, unit?: string, asPct?: boolean): GQ => ({ id: 'x-1', topic: 'dice-sum', level: 3, prompt: 'p', solution: ['s'], rationale: 'r', answer: { kind: 'num', value, tol, unit, asPct } } as GQ);

describe('answer parsing', () => {
  it('reads decimals, percents, fractions and x : 1 odds', () => {
    expect(parseGNum('0.375')).toBe(0.375);
    expect(parseGNum('3/8')).toBe(0.375);
    expect(parseGNum('37.5%')).toBe(37.5);
    expect(parseGNum('%37.5')).toBe(37.5);
    expect(parseGNum('5 : 1')).toBe(5);
    expect(parseGNum('5:1', 'p')).toBeNull(); // a ratio is not a probability
    expect(parseGNum('3/0')).toBeNull();
    expect(parseGNum('abc')).toBeNull();
  });
  it('accepts 0.375, %37.5, 37.5% and 3/8 for the same probability', () => {
    const q = withNum(0.375, 0.002, 'p');
    for (const a of ['0.375', '%37.5', '37.5%', '3/8', '37.5']) expect(checkGQ(q, a)).toBe(true);
  });
  it('diagnoses format, division by zero, rounding, flipped ratios and ×100 slips', () => {
    const p = withNum(0.375, 0.002, 'p');
    expect(gDiagnose(p, 'x')).toBe('format');
    expect(gDiagnose(p, '3/0')).toBe('zero');
    expect(gDiagnose(p, '0.38')).toBe('rounding');
    const odds = withNum(4, 0.04);
    expect(checkGQ(odds, '4 : 1')).toBe(true);
    expect(gDiagnose(odds, '1 : 4')).toBe('ratio-swap');
    const pct = withNum(5.26, 0.02, '%', true);
    expect(gDiagnose(pct, '526')).toBe('pct-scale');
    expect(gDiagnose(p, '0.375')).toBeNull();
  });
});

describe('tests (exams)', () => {
  it('fixes 20 questions spread across the chosen topics and rebuilds them identically', () => {
    const topics = TOPICS.filter((t) => t.group === 'roulette').map((t) => t.id);
    const items = planExam(topics, 123456);
    expect(items.length).toBe(EXAM_LEN);
    expect(new Set(items.map((i) => i.topic)).size).toBe(topics.length);
    for (const it of items) expect(genGQ(it.topic as never, it.seed, it.level)).toEqual(genGQ(it.topic as never, it.seed, it.level));
    expect(new Set(items.map((i) => i.seed)).size).toBe(EXAM_LEN);
  });
});

describe('add to cards', () => {
  it('suggests a one-question front and an answer-first back, with a stable id per question', () => {
    const q = genGQ('rl-ha', 42);
    const c = suggestCard(q);
    expect(c.front.length).toBeGreaterThan(0);
    expect(c.front.length).toBeLessThanOrEqual(221);
    expect(c.back.startsWith('**')).toBe(true);
    expect(cardIdFor(q)).toBe(`uc-${q.id}`);
  });
});
