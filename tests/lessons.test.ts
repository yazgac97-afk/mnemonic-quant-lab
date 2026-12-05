import { describe, expect, it } from 'vitest';
import { Fraction } from '../src/core/fraction';
import { LESSONS, checkNum, GLOSSARY, type Step } from '../src/engines/floor/lessons';
import { poolSumStats } from '../src/engines/floor/reveal';
import { condEV, impliedCard, createTable, type TableState } from '../src/engines/floor/table';
import { posterior } from '../src/engines/floor/live';
import { pGoals } from '../src/engines/floor/match';
import { kellyFraction, edgeOf } from '../src/engines/floor/betting';
import { etfProfits } from '../src/engines/floor/etf';
import { polyNext } from '../src/engines/floor/seq';

type Num = Extract<Step, { kind: 'num' }>;
const step = (lesson: string, i: number) => LESSONS.find((l) => l.id === lesson)!.steps[i] as Num;
const val = (a: number | string) => (typeof a === 'string' ? Fraction.parse(a)!.toNumber() : a);
const near = (lesson: string, i: number, v: number) => { const s = step(lesson, i); expect(s.kind).toBe('num'); expect(Math.abs(val(s.answer) - v)).toBeLessThanOrEqual(s.tol ?? 1e-9); };

describe('lessons', () => {
  it('structure', () => {
    for (const l of LESSONS) {
      expect(l.steps.length).toBeGreaterThanOrEqual(3);
      for (const s of l.steps) {
        if (s.kind === 'num') expect(checkNum(s, String(typeof s.answer === 'string' ? s.answer : s.answer))).toBe(true);
        if (s.kind === 'choice') { expect(s.correct).toBeLessThan(s.choices.length); }
      }
    }
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    expect(GLOSSARY.length).toBeGreaterThan(15);
  });
  it('accepts comma decimals and equivalent fractions', () => {
    expect(checkNum(step('basics', 6), '20,77')).toBe(true);
    expect(checkNum(step('kelly', 2), '0.25')).toBe(true); // 0.25 = 1/4 exactly
    expect(checkNum(step('kelly', 2), '0.3')).toBe(false);
  });
  it('answers agree with the engines', () => {
    near('basics', 6, 10 + poolSumStats([...Array(40)].map((_, i) => (i % 10) + 1).filter((_, i) => i !== 9), 2).mean);
    near('table', 2, condEV(10, [], 5));
    const s = createTable(1, 1) as TableState; // 2 bots, 2 community → 5 cards
    expect(Math.round(impliedCard({ ...s, round: 0 }, { bid: 37.5, ask: 41.5 }))).toBe(12);
    near('table', 4, 22 + 3 * (364 - 22) / 50);
    near('live', 1, 120 * 1.05);
    near('live', 2, 34 + 90 * 1.05);
    near('live', 3, posterior(15, 21).mean);
    near('match', 3, pGoals({ a: 0, b: 0, known: 1 }, 0) ** 2);
    near('kelly', 6, kellyFraction(0.55, 1));
    near('kelly', 7, kellyFraction(1 / 3, 3));
    near('nextcard', 3, edgeOf(0.7, 0.6));
    const c = { unit: 10, comps: [{ sym: 'A', qty: 2, bid: 4990, ask: 5010 }, { sym: 'B', qty: 3, bid: 1990, ask: 2010 }], cash: 500, fee: 200, etfBid: 1720, etfAsk: 1730 };
    const p = etfProfits(c);
    near('etf', 2, p.create / 100);
    expect(p.redeem).toBe(-1050);
    const f = (xs: number[]) => xs.map((x) => new Fraction(BigInt(x)));
    near('seq', 0, polyNext(f([3, 7, 13, 21, 31]))!.toNumber());
  });
});
