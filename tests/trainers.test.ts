import { describe, expect, it } from 'vitest';
import { bjEVs, dealBJ, dealerNoBJ, countOuts, drawClass, dealPoker, pByRiver, potOddsNeed, simulateBankroll, kellyBinary, ruinEvenMoney, betEV } from '../src/engines/gamble/trainers';
import { basicStrategy, dealerDist } from '../src/engines/gamble/math';
import { Rng } from '../src/core/rng';

const best = (e: ReturnType<typeof bjEVs>) => (Object.entries(e) as [string, number][]).sort((a, b) => b[1] - a[1])[0][0];

describe('blackjack engine', () => {
  it('dealer distribution without blackjack sums to 1 and matches the unconditioned one for small upcards', () => {
    for (let up = 1; up <= 10; up++) {
      const d = dealerNoBJ(up);
      expect(d[17] + d[18] + d[19] + d[20] + d[21] + d.bust).toBeCloseTo(1, 10);
    }
    const a = dealerNoBJ(6), b = dealerDist(6);
    expect(a.bust).toBeCloseTo(b.bust, 12);
  });
  it('EV-best action agrees with textbook cells', () => {
    expect(best(bjEVs(10, 6, 10))).toBe('Hit'); // 16 v 10
    expect(best(bjEVs(10, 2, 2))).toBe('Hit'); // 12 v 2
    expect(best(bjEVs(10, 2, 4))).toBe('Stand'); // 12 v 4
    expect(best(bjEVs(6, 5, 6))).toBe('Double'); // 11 v 6
    expect(best(bjEVs(8, 8, 10))).toBe('Split');
    expect(best(bjEVs(1, 1, 6))).toBe('Split');
    expect(best(bjEVs(10, 10, 6))).toBe('Stand');
    expect(best(bjEVs(1, 7, 2))).toBe('Stand'); // soft 18 v 2, S17
    expect(best(bjEVs(1, 7, 9))).toBe('Hit'); // soft 18 v 9
    expect(best(bjEVs(5, 5, 6))).toBe('Double');
    expect(best(bjEVs(9, 9, 7))).toBe('Stand');
    expect(best(bjEVs(9, 9, 9))).toBe('Split');
  });
  it("Bollman's table and the infinite-deck EVs agree on almost every decision", () => {
    let n = 0, same = 0;
    for (let a = 1; a <= 10; a++) for (let b = a; b <= 10; b++) for (let up = 1; up <= 10; up++) {
      if (a === 1 && b === 10) continue;
      n++;
      const key = basicStrategy(a, b, up);
      if (best(bjEVs(a, b, up)) === key) same++;
    }
    expect(same / n).toBeGreaterThan(0.95);
  });
  it('deals decisions in the requested category', () => {
    const r = new Rng(3);
    for (let i = 0; i < 50; i++) expect(dealBJ(r, 'pairs').kind).toBe('pair');
    for (let i = 0; i < 50; i++) expect(dealBJ(r, 'soft').kind).toBe('soft');
  });
});

describe('poker outs', () => {
  const c = (s: string) => '23456789TJQKA'.indexOf(s[0]) + 13 * '♠♥♦♣'.indexOf(s[1]);
  it('classifies straights, flushes and wheels', () => {
    expect(drawClass(['A♠', '2♥', '3♦', '4♣', '5♠'].map(c))).toBe(4);
    expect(drawClass(['2♠', '7♠', '9♠', 'J♠', 'K♠'].map(c))).toBe(5);
    expect(drawClass(['2♠', '7♥', '9♠', 'J♠', 'K♠'].map(c))).toBe(0);
  });
  it('counts textbook outs', () => {
    // flush draw: 9 outs
    expect(countOuts([c('A♠'), c('K♠')], [c('7♠'), c('2♠'), c('9♦')]).length).toBe(9);
    // open-ended straight draw 8-9 on 7-T-2 rainbow: 8 outs
    expect(countOuts([c('8♥'), c('9♦')], [c('7♣'), c('T♠'), c('2♥')]).length).toBe(8);
    // gutshot 8-9 on J-T-2: 4 outs (sevens), queens make J-Q too: Q-J-T-9-8 → 8 outs; use 5-6 on 8-9-K: only 7s → 4
    expect(countOuts([c('5♥'), c('6♦')], [c('8♣'), c('9♠'), c('K♥')]).length).toBe(4);
  });
  it('generated spots have a draw and consistent odds', () => {
    const r = new Rng(11);
    for (let i = 0; i < 30; i++) {
      const s = dealPoker(r);
      expect(s.outs.length).toBeGreaterThanOrEqual(4);
      expect(drawClass([...s.hole, ...s.board])).toBeLessThan(4);
    }
    expect(pByRiver(9)).toBeCloseTo(1 - (38 * 37) / (47 * 46), 12);
    expect(potOddsNeed(100, 50)).toBeCloseTo(0.25, 12);
  });
});

describe('bankroll simulator', () => {
  it('closed forms', () => {
    expect(kellyBinary(0.55, 1)).toBeCloseTo(0.1, 12);
    expect(kellyBinary(18 / 37, 1)).toBeLessThan(0);
    expect(ruinEvenMoney(0.6, 2)).toBeCloseTo((0.4 / 0.6) ** 2, 12);
    expect(ruinEvenMoney(18 / 37, 50)).toBe(1);
    expect(betEV({ outcomes: [{ p: 18 / 37, x: 1 }, { p: 19 / 37, x: -1 }] })).toBeCloseTo(-1 / 37, 12);
  });
  it('simulated ruin for a fair-ish game is near the gambler’s-ruin value', () => {
    // favourable even-money bet, p = 0.55, 10 units, long horizon: ruin ≈ (0.45/0.55)^10 ≈ 0.134
    const r = simulateBankroll({ bet: { outcomes: [{ p: 0.55, x: 1 }, { p: 0.45, x: -1 }] }, bankroll: 10, rounds: 2000, paths: 4000, sizing: 'flat', stake: 1, seed: 7 });
    expect(Math.abs(r.pRuin - ruinEvenMoney(0.55, 10))).toBeLessThan(0.03);
    expect(r.bands.length).toBeGreaterThan(10);
  });
});
