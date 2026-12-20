import { describe, expect, it } from 'vitest';
import { cellsFor, diceFraction, whyFewer } from '../src/ui/components/DiceGrid';

describe('two-dice table (spec §3b, §9)', () => {
  it('7 = 6/36, 8 = 5/36, 9 = 4/36; all totals sum to 1', () => {
    expect(cellsFor(7).length).toBe(6);
    expect(cellsFor(8).length).toBe(5);
    expect(cellsFor(9).length).toBe(4);
    let n = 0; for (let s = 2; s <= 12; s++) n += cellsFor(s).length;
    expect(n).toBe(36);
    expect(n / 36).toBe(1);
  });
  it('lights (2,6), (3,5), (4,4), (5,3), (6,2) for 8 — rows = first die', () => {
    expect(cellsFor(8)).toEqual([[2, 6], [3, 5], [4, 4], [5, 3], [6, 2]]);
  });
  it('explains 8 vs 7 with the first die = 1 case', () => {
    expect(whyFewer(8).tr).toContain('İlk zar 1 ise diğer zarın 7 gelmesi gerekirdi');
    expect(whyFewer(5).en).toContain('first die is 5 or 6');
  });
  it('fractions', () => {
    expect(diceFraction(5)).toBe('5/36');
    expect(diceFraction(6)).toBe('6/36 = 1/6');
  });
});
