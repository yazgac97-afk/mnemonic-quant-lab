/**
 * Acceptance examples from the Dec 2026 brief (§9). Expected values are written out by hand here — they are not
 * recomputed with the function under test.
 */
import { describe, expect, it } from 'vitest';
import { lossStreakP, pHit, potOddsEquity, ways2d6 } from '../src/engines/gamble/math';
import { genGQ } from '../src/engines/gamble/questions';
import { analyzeExpiry, bookInstance } from '../src/engines/optstruct/analyze';
import { mergeStates } from '../src/core/sync';

describe('two dice', () => {
  it('7 = 6/36, 8 = 5/36, 9 = 4/36; totals sum to 1', () => {
    expect(ways2d6(7) / 36).toBeCloseTo(0.1666667, 6);
    expect(ways2d6(8) / 36).toBeCloseTo(0.1388889, 6);
    expect(ways2d6(9) / 36).toBeCloseTo(0.1111111, 6);
    let s = 0; for (let t = 2; t <= 12; t++) s += ways2d6(t) / 36;
    expect(s).toBeCloseTo(1, 12);
  });
});

describe('double-zero roulette, 10 reds lost in a row', () => {
  it('(20/38)^10 ≈ 0.00163104 ≈ 0.163104%, whatever the stake', () => {
    expect(lossStreakP(10, 2)).toBeCloseTo(0.00163104, 8);
    expect(100 * lossStreakP(10, 2)).toBeCloseTo(0.163104, 5);
    // the stake is not an input of the probability: the same question at different stakes gives one value
    expect(lossStreakP.length).toBe(2);
  });
});

describe('poker: 9 outs among 47 unseen cards', () => {
  it('next card 9/47; by the river 1 − 38/47 × 37/46 ≈ 34.97%', () => {
    expect(pHit(9, 47, 1)).toBeCloseTo(0.19148936, 7);
    expect(pHit(9, 47, 2)).toBeCloseTo(0.34967623, 7);
    expect(Math.round(1000 * pHit(9, 47, 2)) / 10).toBe(35.0);
    expect(pHit(9, 47, 2)).not.toBeCloseTo(pHit(9, 47, 1), 2); // next card and two cards are different questions
  });
});

describe('pot odds', () => {
  it('pot 100, bet 50, call 50 → 50/200 = 25%', () => {
    expect(potOddsEquity(100, 50, 50)).toBe(0.25);
  });
  it('the pot-odds question uses the same rule', () => {
    for (let s = 1; s < 40; s++) {
      const q = genGQ('pk-potodds', s);
      const m = /pot holds \*\*(\d+)\*\* and your opponent bets \*\*(\d+)\*\*.*?\*\*(\d+) outs\*\*/.exec(q.prompt);
      if (!m) continue;
      const need = potOddsEquity(+m[1], +m[2]);
      const call = +m[3] / 46 > need;
      expect(q.answer.kind === 'choice' && q.answer.correct).toBe(call ? 0 : 1);
    }
  });
});

describe('bear call spread: sell 100C, buy 110C, credit 3', () => {
  it('+3 at 95, 0 at 103, −4 at 107, −7 at 115', () => {
    // premiums chosen so the net credit is 3 (sell for 5, buy for 2)
    const inst = bookInstance('bear-call-spread', 100, [100, 110], [5, 2]);
    expect(inst.net).toBe(-3);
    const a = analyzeExpiry(inst);
    expect(a.pnl(95)).toBeCloseTo(3, 9);
    expect(a.pnl(103)).toBeCloseTo(0, 9);
    expect(a.pnl(107)).toBeCloseTo(-4, 9);
    expect(a.pnl(115)).toBeCloseTo(-7, 9);
    expect(a.maxProfit.value).toBeCloseTo(3, 9);
    expect(a.maxLoss.value).toBeCloseTo(-7, 9);
    expect(a.breakevens.map((b) => b.value)).toEqual([103]);
  });
});

void mergeStates;
