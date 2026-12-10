import { it, expect } from 'vitest';
import { COMBI } from '../src/data/course/combinatorics';
import { genGQ, checkGQ } from '../src/engines/gamble/questions';

const C = (n: number, k: number): number => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };

it('the numbers quoted in the combinatorics course are exact', () => {
  expect(C(52, 5)).toBe(2598960); expect(C(52, 2)).toBe(1326); expect(C(52, 4)).toBe(270725); expect(C(49, 6)).toBe(13983816);
  expect(C(6, 3) * C(43, 3)).toBe(246820); expect(C(20, 2)).toBe(190); expect(C(80, 2)).toBe(3160);
  expect(13 * 48).toBe(624); expect(13 * 4 * 12 * 6).toBe(3744); expect(4 * C(13, 5) - 40).toBe(5108); expect(10 * 4 ** 5 - 40).toBe(10200);
  expect(13 * 4 * C(12, 2) * 16).toBe(54912); expect(C(13, 2) * 36 * 44).toBe(123552); expect(13 * 6 * C(12, 3) * 64).toBe(1098240);
  expect(C(52, 5) - (40 + 624 + 3744 + 5108 + 10200 + 54912 + 123552 + 1098240)).toBe(1302540);
  expect(C(50, 3)).toBe(19600); expect(C(48, 3)).toBe(17296); expect(C(47, 2)).toBe(1081); expect(C(38, 2)).toBe(703); expect(C(10, 2)).toBe(45);
  let t10 = 0, t9 = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) { if (a + b + c === 10) t10++; if (a + b + c === 9) t9++; }
  expect([t10, t9]).toEqual([27, 25]);
  expect(C(312, 2)).toBe(48516); expect(C(416, 2)).toBe(86320); expect(13 * C(32, 2) * 415).toBe(31 * 86320);
  expect(C(48, 5)).toBe(1712304); expect(C(39, 5)).toBe(575757); expect(C(44, 5)).toBe(1086008);
  expect(12 * 31 / 415 - 1).toBeCloseTo(-0.1036, 4);
  expect(COMBI.length).toBe(12);
});

it('combinatorics drills accept their own answers', () => {
  for (const t of ['cb-rules', 'cb-lottery', 'cb-cards', 'cb-binom'] as const) for (let i = 1; i < 150; i++) {
    const q = genGQ(t, i);
    expect(checkGQ(q, q.answer.kind === 'num' ? String(q.answer.value) : q.answer.correct), `${t} #${i}: ${q.prompt}`).toBe(true);
  }
});
