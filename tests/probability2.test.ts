import { PROB_GENERATORS, patternWait, repeatProb, ruinProb } from '../src/engines/arena/probability2';
import { buildQuestion, ANY_GEN } from '../src/engines/registry';
import { checkAnswer } from '../src/engines/math/check';
import { Fraction } from '../src/core/fraction';

/** Expected flips by solving the KMP-state linear system with Gaussian elimination. */
function patternWaitExact(p: string): number {
  const n = p.length;
  const next = (state: number, c: string) => { let s = p.slice(0, state) + c; while (s.length && !p.startsWith(s)) s = s.slice(1); return s.length; };
  const A = Array.from({ length: n }, () => Array(n + 1).fill(0));
  for (let s = 0; s < n; s++) {
    A[s][s] += 1; A[s][n] = 1;
    for (const c of 'HT') { const t = next(s, c); if (t < n) A[s][t] -= 0.5; }
  }
  for (let i = 0; i < n; i++) { const piv = A[i][i]; for (let j = i; j <= n; j++) A[i][j] /= piv; for (let k = 0; k < n; k++) if (k !== i) { const f = A[k][i]; for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j]; } }
  return A[0][n];
}

describe('probability gym families', () => {
  it('pattern waiting times match the Markov-chain solution', () => {
    expect(patternWait('HH')).toBe(6); expect(patternWait('HT')).toBe(4); expect(patternWait('HTH')).toBe(10); expect(patternWait('HHH')).toBe(14);
    for (let len = 2; len <= 4; len++) for (let m = 0; m < 2 ** len; m++) {
      const p = Array.from({ length: len }, (_, i) => ((m >> i) & 1 ? 'H' : 'T')).join('');
      expect(patternWaitExact(p)).toBeCloseTo(patternWait(p), 9);
    }
  });
  it('repeat probability equals brute-force enumeration', () => {
    for (const [n, d] of [[2, 6], [3, 6], [4, 8], [3, 10]]) {
      let rep = 0, tot = 0;
      const rec = (k: number, seen: number[]) => { if (k === n) { tot++; if (new Set(seen).size < n) rep++; return; } for (let v = 0; v < d; v++) rec(k + 1, [...seen, v]); };
      rec(0, []);
      expect(repeatProb(n, d).eq(new Fraction(BigInt(rep), BigInt(tot)))).toBe(true);
    }
  });
  it('gambler’s ruin satisfies the first-step recurrence exactly', () => {
    for (const p of [new Fraction(1n, 2n), new Fraction(2n, 3n), new Fraction(2n, 5n)]) for (const N of [3, 5, 7]) {
      const q = new Fraction(1n).sub(p);
      expect(ruinProb(0, N, p).eq(new Fraction(0n))).toBe(true);
      expect(ruinProb(N, N, p).eq(new Fraction(1n))).toBe(true);
      for (let i = 1; i < N; i++) expect(ruinProb(i, N, p).eq(p.mul(ruinProb(i + 1, N, p)).add(q.mul(ruinProb(i - 1, N, p))))).toBe(true);
    }
  });
  it('coupon collector for a d6 is 147/10', () => {
    for (let s = 1; s < 400; s++) { const q = buildQuestion('couponCollector', s, 6); if (q.prompt.en.includes('6-sided')) { expect(q.exact!.toString()).toBe('147/10'); return; } }
    throw new Error('no d6 sample');
  });
  for (const g of PROB_GENERATORS) {
    it(`${g.id}: registered and verifiable at every level`, () => {
      expect(ANY_GEN[g.id]).toBe(g);
      for (let lv = 1; lv <= 10; lv++) for (let s = 1; s <= 60; s++) {
        const q = buildQuestion(g.id, s * 7907 + lv, lv);
        expect(q.prompt.en).not.toMatch(/NaN|undefined|object Object/);
        expect(q.prompt.tr).not.toMatch(/NaN|undefined|object Object/);
        expect(Number.isFinite(q.value)).toBe(true);
        expect(q.value).toBeGreaterThanOrEqual(0);
        const inp = q.exact!.isInteger() || !q.exact!.terminates() ? q.exact!.toString() : q.exact!.toDecimalString(12);
        expect(checkAnswer(q, inp).ok).toBe(true);
        expect(checkAnswer(q, String(q.value + 0.25 + q.value)).ok).toBe(false);
      }
    });
  }
});
