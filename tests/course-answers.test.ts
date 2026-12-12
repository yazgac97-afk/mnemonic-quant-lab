// Every course answer is checked against an independent calculation, and a wrong answer
// is shown back over the question's own denominator (0.1667 on "total of 8" → 6/36).
import { describe, expect, it } from 'vitest';
import { COURSES } from '../src/data/course';
import { answerAsFraction, checkNum, type Step } from '../src/data/course/probability';

type Num = Extract<Step, { k: 'num' }>;
const nums = COURSES.flatMap((c) => c.lessons.flatMap((l) => l.steps.filter((s): s is Num => s.k === 'num').map((s) => ({ l: l.id, s }))));
const find = (lesson: string, frag: string) => nums.find((x) => x.l === lesson && x.s.md.en.includes(frag))!.s;
const C = (n: number, k: number) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r; };

describe('course numeric answers', () => {
  it('two dice, total of 8 is 5/36 (not 1/6)', () => {
    let ways = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === 8) ways++;
    const s = find('c7', 'Total of **8**');
    expect(s.value).toBeCloseTo(ways / 36, 12);
    expect(checkNum(s, '5/36')).toBe(true);
    expect(checkNum(s, '0.139')).toBe(true);
    expect(checkNum(s, '0.1667')).toBe(false);
    expect(answerAsFraction(s, '0.1667')).toEqual({ k: 6, d: 36 });
  });
  it('independent checks of the other answers', () => {
    expect(find('c9', 'Three dice').value).toBeCloseTo(1 - (5 / 6) ** 3, 12);
    expect(find('c14', 'loaded').value).toBeCloseTo((100 * 0.5) / (100 * 0.5 + 900 / 6), 12);
    expect(find('k5', 'Keno').value).toBeCloseTo(C(20, 2) / C(80, 2), 12);
    expect(find('k7', 'Flush draw').value).toBeCloseTo(1 - C(38, 2) / C(47, 2), 12);
    expect(find('k7', 'Backdoor').value).toBeCloseTo(C(10, 2) / C(47, 2), 12);
    expect(find('k9', 'natural').value).toBeCloseTo((4 * 16) / C(52, 2), 12);
    expect(find('k9', 'Pair').value).toBeCloseTo((13 * C(32, 2)) / C(416, 2), 12);
    expect(find('k10', 'exactly 3 heads').value).toBeCloseTo(C(5, 3) / 32, 12);
    expect(find('k10', 'at least once').value).toBeCloseTo(1 - (37 / 38) ** 38, 12);
    expect(find('k11', 'at least one heart').value).toBeCloseTo(1 - C(39, 5) / C(52, 5), 12);
    expect(find('k12', 'exactly two 6s').value).toBeCloseTo(C(4, 2) * (1 / 36) * (25 / 36), 12);
    let ten = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) if (a + b + c === 10) ten++;
    expect(find('k8', 'total is 10').value).toBeCloseTo(ten / 216, 12);
    expect(find('k6', 'four of a kind').value).toBeCloseTo(C(52, 5) / (13 * 48), 6);
  });
  it('the stored value is always accepted', () => {
    for (const { s } of nums) expect(checkNum(s, String(s.value))).toBe(true);
  });
});
