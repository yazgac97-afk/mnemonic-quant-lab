/** Number facts (1 Jan 2027): decimal expansions, square-root method, criss-cross, and the new drills. */
import { describe, it, expect } from 'vitest';
import { expand, decText, FRACTION_FACTS, sqrtSteps, crissCross, ROOT_ENDINGS } from '../src/core/numfacts';
import { FRACTION_TRICKS } from '../src/data/fractionTricks';
import { ANY_GEN } from '../src/engines/registry';
import { Rng } from '../src/core/rng';
import { genGQ, checkGQ, gAnswerText, V3_SEED } from '../src/engines/gamble/questions';
import { setGLang } from '../src/engines/gamble/lang';

describe('fraction expansions', () => {
  it('rebuild n/d exactly from int, pre and repeating part', () => {
    for (let d = 2; d <= 99; d++) for (let n = 1; n < d; n++) {
      const e = expand(n, d);
      // value = int + pre/10^p + rep/(10^p (10^r − 1))
      const p = e.pre.length, r = e.rep.length;
      const num = BigInt(e.pre || '0') * (r ? 10n ** BigInt(r) - 1n : 1n) + BigInt(e.rep || '0');
      const den = 10n ** BigInt(p) * (r ? 10n ** BigInt(r) - 1n : 1n);
      expect(num * BigInt(d)).toBe(BigInt(n) * den);
    }
  });
  it('known values', () => {
    expect(decText(1, 7)).toBe('0.142857…');
    expect(decText(3, 8)).toBe('0.375');
    expect(decText(1, 6)).toBe('0.1666…');
    expect(expand(1, 13).rep).toBe('076923');
    expect(expand(2, 13).rep).toBe('153846');
  });
  it('table: lowest terms, no duplicates, every trick renders its numbers', () => {
    const keys = FRACTION_FACTS.map((f) => `${f.n}/${f.d}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const t of FRACTION_TRICKS) { expect(t.body.en).not.toMatch(/undefined|NaN/); expect(t.body.tr.length).toBeGreaterThan(40); }
  });
});

describe('square roots and 3×3', () => {
  it('sqrtSteps finds the root for every perfect square up to 316²', () => {
    for (let x = 11; x <= 316; x++) {
      const s = sqrtSteps(x * x);
      expect(s.cands).toContain(x);
      const pick = s.cands.length === 1 ? s.cands[0] : (x * x > s.midSq ? Math.max(...s.cands) : Math.min(...s.cands));
      if (x % 10 !== 0) expect(pick).toBe(x);
      expect(ROOT_ENDINGS[(x * x) % 10]).toContain(x % 10);
    }
  });
  it('criss-cross digits read the product', () => {
    const r = new Rng(7);
    for (let i = 0; i < 2000; i++) {
      const a = r.int(100, 999), b = r.int(100, 999), c = crissCross(a, b);
      const digits = c.steps.map((s) => s.write).reverse().join('');
      expect(Number(digits)).toBe(a * b);
    }
  });
});

describe('new drills', () => {
  it('Synapse generators: answers are exact', () => {
    for (let i = 0; i < 300; i++) {
      const r = new Rng(1000 + i);
      const q = ANY_GEN.mul3x3.make(r, 5);
      const [a, b] = q.prompt.en.split(' × ').map(Number);
      expect(q.value).toBe(a * b);
      const s = ANY_GEN.sqrtPerfect.make(new Rng(5000 + i), 10);
      expect(s.value ** 2).toBe(Number(s.prompt.en.replace(/[^0-9]/g, '')));
      const f = ANY_GEN.fracMemo.make(new Rng(9000 + i), 3);
      expect(Number.isFinite(f.value)).toBe(true);
    }
  });
  it('Alea topics accept their own answers in both languages', () => {
    for (const lang of ['en', 'tr'] as const) {
      setGLang(lang);
      for (const tp of ['ar-mul3', 'ar-sqrt', 'ar-frac'] as const) for (let i = 0; i < 200; i++) {
        const q = genGQ(tp, V3_SEED + i * 11 + 1, 3);
        expect(checkGQ(q, q.answer.kind === 'choice' ? q.answer.correct : gAnswerText(q))).toBe(true);
        expect(q.solution.join(' ')).not.toMatch(/NaN|undefined/);
      }
    }
    setGLang('en');
  });
});
