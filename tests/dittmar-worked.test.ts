import { describe, it, expect } from 'vitest';
import { DITTMAR_WORKED } from '../src/data/books/gambling/dittmarWorked';
import { genGQ, checkGQ } from '../src/engines/gamble/questions';

const bookX = (s: string) => Number(s.split(':')[0].replace(/,/g, '').trim());

describe('Dittmar worked calculations (ch. 3 and ch. 5)', () => {
  it('every row reduces to the book’s odds (or carries a note)', () => {
    for (const r of DITTMAR_WORKED) {
      const x = (r.total - r.wills) / r.wills;
      const ok = Math.abs(x - bookX(r.book)) <= Math.max(0.051, 0.015 * x);
      if (!ok) expect(r.note, `${r.hand} → ${r.target}: ${x.toFixed(3)} vs ${r.book}`).toBeTruthy();
    }
  });
  it('exact Omaha counts quoted in the notes', () => {
    const c = { a2: 0, a23: 0, aa2: 0, two: 0 };
    for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) for (let d = b + 1; d < 52; d++) for (let e = d + 1; e < 52; e++) {
      const rk = [a, b, d, e].map((x) => x >> 2);
      const n = (k: number) => rk.filter((v) => v === k).length;
      if (n(0) && n(1)) c.a2++;
      if (n(0) && n(1) && n(2)) c.a23++;
      if (n(0) === 2 && n(1)) c.aa2++;
      const cnt = [...new Set(rk)].map(n).sort().join();
      if (cnt === '2,2') c.two++;
    }
    expect(c).toEqual({ a2: 17316, a23: 2848, aa2: 1092, two: 2808 });
  });
  it('generators accept their own answers', () => {
    for (const t of ['pk-worked', 'om-worked'] as const) for (let i = 1; i < 80; i++) {
      const q = genGQ(t, i);
      expect(checkGQ(q, q.answer.kind === 'num' ? String(q.answer.value) : q.answer.correct)).toBe(true);
    }
  });
});
