import { describe, it, expect } from 'vitest';
import { baccarat, bacEV, dealerDist, passWin, passRolls, passWithOddsHA, pNatural, basicStrategy, pHit, nCr, evBet } from '../src/engines/gamble/math';
import { TOPICS, genGQ, checkGQ, gAnswerText } from '../src/engines/gamble/questions';
import { BOLLMAN } from '../src/data/books/gambling/bollman';
import { DITTMAR, DITTMAR_TABLES } from '../src/data/books/gambling/dittmar';

describe('gambling engines reproduce the books', () => {
  it('craps (Bollman 3.1)', () => {
    expect(passWin()).toBeCloseTo(244 / 495, 12);
    expect(passRolls()).toBeCloseTo(557 / 165, 12);
    expect(1 - 2 * passWin()).toBeCloseTo(7 / 495, 12); // 1.41%
    expect(passWithOddsHA(5)).toBeCloseTo(0.003263, 5);
  });
  it('roulette (Bollman Table 2.2)', () => {
    expect(-evBet(1, 38, 35)).toBeCloseTo(2 / 38, 12);
    expect(-evBet(5, 38, 6)).toBeCloseTo(3 / 38, 12); // basket 7.89%
    expect(-evBet(18, 39, 1)).toBeCloseTo(3 / 39, 12); // Sands 7.69%
  });
  it('baccarat 8 decks: Banker 1.06%, Player 1.24%, Tie 14.36% (9-1: 4.84%)', () => {
    const r = baccarat(8);
    expect(r.banker + r.player + r.tie).toBeCloseTo(1, 10);
    expect(r.banker).toBeCloseTo(0.458597, 5);
    const e = bacEV(8, 8);
    expect(-e.banker).toBeCloseTo(0.01058, 4);
    expect(-e.player).toBeCloseTo(0.01235, 4);
    expect(-e.tie).toBeCloseTo(0.1436, 3);
    expect(-bacEV(8, 9).tie).toBeCloseTo(0.0484, 3);
    expect(-e.ezBanker).toBeCloseTo(0.0102, 3);
    expect(-e.dragon7).toBeCloseTo(0.0761, 3);
  });
  it('blackjack', () => {
    expect(pNatural(1)).toBeCloseTo(0.0483, 4);
    expect(pNatural(6)).toBeCloseTo(0.0475, 4);
    expect(pNatural(Infinity)).toBeCloseTo(8 / 169, 12);
    for (let u = 1; u <= 10; u++) { const d = dealerDist(u); expect(Object.values(d).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10); }
    expect(dealerDist(6).bust).toBeGreaterThan(0.4);
    expect(basicStrategy(8, 8, 1)).toBe('Split');
    expect(basicStrategy(10, 2, 2)).toBe('Hit'); // hit 12 vs 2
    expect(basicStrategy(10, 2, 4)).toBe('Stand');
    expect(basicStrategy(1, 7, 2)).toBe('Stand'); // soft 18 vs 2 (Bollman)
    expect(basicStrategy(1, 7, 9)).toBe('Hit');
    expect(basicStrategy(5, 5, 9)).toBe('Double');
    expect(basicStrategy(4, 4, 5)).toBe('Hit'); // no DAS
  });
  it('poker (Dittmar)', () => {
    expect(nCr(52, 2)).toBe(1326);
    expect((19600 - 2304) / 2304).toBeCloseTo(7.5, 1); // set or boat 7.5:1
    expect((1 - pHit(8, 47, 2)) / pHit(8, 47, 2)).toBeCloseTo(741 / 340, 10); // 2.18:1
    expect((1081 - 48) / 48).toBeCloseTo(21.52, 2);
    expect((270725 - 6768) / 6768).toBeCloseTo(39, 0);
  });
});

describe('gambling question library', () => {
  it('every topic generates self-consistent questions', () => {
    for (const t of TOPICS) for (let s = 1; s <= 60; s++) {
      const q = genGQ(t.id, s * 104729 + 11);
      expect(q.prompt.length).toBeGreaterThan(10);
      expect(q.solution.length).toBeGreaterThan(0);
      expect(/undefined|NaN/.test(q.prompt + q.solution.join(' '))).toBe(false);
      if (q.answer.kind === 'num') expect(checkGQ(q, gAnswerText(q))).toBe(true);
      else { expect(q.answer.correct).toBeGreaterThanOrEqual(0); expect(checkGQ(q, q.answer.correct)).toBe(true); }
    }
  });
  it('accepts fractions and percentages for probabilities', () => {
    const q = genGQ('dice-sum', 5);
    if (q.answer.kind === 'num') { expect(checkGQ(q, String(q.answer.value * 100) + '%')).toBe(true); }
  });
  it('lessons and tables exist', () => {
    expect(BOLLMAN.length).toBeGreaterThanOrEqual(12);
    expect(DITTMAR.length).toBeGreaterThanOrEqual(4);
    expect(DITTMAR_TABLES.length).toBeGreaterThan(60);
    for (const l of [...BOLLMAN, ...DITTMAR]) for (const p of l.practice ?? []) expect(TOPICS.some((t) => t.id === p)).toBe(true);
  });
});
