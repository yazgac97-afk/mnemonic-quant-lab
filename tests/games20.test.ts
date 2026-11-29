import { GAMES20 } from '../src/engines/games20';
import { buildQuestion } from '../src/engines/registry';
import { checkAnswer } from '../src/engines/math/check';
import type { MathQuestion } from '../src/engines/math/types';

const truthInput = (q: MathQuestion) => (q.exact ? (q.requireLowestTerms || !q.exact.terminates() ? q.exact.toString() : q.exact.toDecimalString(12)) : String(q.value));
const shape = (s: string) => s.replace(/\d[\d.,]*/g, (m) => `#${m.replace(/[.,]/g, '').length}`);
const SEEDS = 60;

for (const g of GAMES20) {
  describe(g.id, () => {
    it('has exactly 20 described levels, bilingual guide', () => {
      expect(g.levels).toHaveLength(20);
      for (const l of g.levels) { expect(l.changes.length).toBeGreaterThan(0); for (const c of l.changes) { expect(c.en.length).toBeGreaterThan(3); expect(c.tr.length).toBeGreaterThan(3); } }
      expect(new Set(g.levels.map((l) => l.changes.map((c) => c.en).join('|'))).size).toBe(20);
      for (const k of ['trains', 'rules', 'steps', 'scoring', 'mistakes', 'techniques'] as const) expect(g.guide[k].length).toBeGreaterThan(0);
    });
    for (let level = 1; level <= 20; level++) {
      it(`level ${level}: valid, verifiable, bilingual`, () => {
        for (let s = 1; s <= SEEDS; s++) {
          const q = buildQuestion(g.id, s * 7919 + level * 104729, level);
          for (const txt of [q.prompt.en, q.prompt.tr, q.answerText.en, q.answerText.tr]) expect(txt).not.toMatch(/NaN|undefined|Infinity|\[object/);
          expect(Number.isFinite(q.value)).toBe(true);
          const res = checkAnswer(q, truthInput(q));
          if (!res.ok) throw new Error(`${g.id} L${level} s${s}: "${q.prompt.en}" truth ${truthInput(q)} rejected (${res.errorTag})`);
          const wrong = q.value + Math.max(1, Math.abs(q.value)) * 0.5 + 1;
          expect(checkAnswer(q, String(wrong)).ok).toBe(false);
          if (q.exhibit?.kind === 'books') for (const b of q.exhibit.books) { expect(b.bids[0][0]).toBeLessThan(b.asks[0][0]); }
        }
      });
    }
    it('adjacent levels produce different content', () => {
      const sig = (lv: number) => new Set(Array.from({ length: SEEDS }, (_, s) => { const q = buildQuestion(g.id, s * 31 + 7, lv); return `${q.variant ?? ''}::${shape(q.prompt.en)}`; }));
      for (let lv = 1; lv < 20; lv++) {
        const a = sig(lv), b = sig(lv + 1);
        const overlap = [...a].filter((x) => b.has(x)).length / Math.min(a.size, b.size);
        expect(overlap, `L${lv} vs L${lv + 1}`).toBeLessThan(0.5);
      }
    });
  });
}

describe('independent cross-checks', () => {
  it('multiplication: every integer product equals a BigInt recomputation from the prompt', () => {
    for (let lv = 1; lv <= 20; lv++) for (let s = 1; s <= 80; s++) {
      const q = buildQuestion('g20:mul', s * 13 + lv, lv);
      const nums = q.prompt.en.replace(/,/g, '').split('×').map((x) => x.trim());
      if (nums.some((x) => x.includes('.'))) { const v = nums.reduce((a, x) => a * Number(x), 1); expect(Math.abs(v - q.value)).toBeLessThan(1e-9 * Math.max(1, v)); continue; }
      expect(nums.reduce((a, x) => a * BigInt(x), 1n)).toBe(BigInt(q.exact!.toString()));
    }
  });
  it('probability: known closed forms', () => {
    const find = (lv: number, re: RegExp) => { for (let s = 1; s < 3000; s++) { const q = buildQuestion('g20:prob', s, lv); if (re.test(q.prompt.en)) return q; } throw new Error('not found'); };
    expect(find(19, /up to 3 times/).exact!.toString()).toBe('14/3');
    expect(find(19, /up to 2 times/).exact!.toString()).toBe('17/4');
    expect(find(17, /larger of the two/).exact!.toString()).toBe('161/36');
    expect(find(17, /Expected total given/).exact!.toString()).toBe('102/11');
  });
  it('percentages: the spec example structure (−18%, +23%, cost) matches float arithmetic', () => {
    for (let s = 1; s < 200; s++) {
      const q = buildQuestion('g20:pct', s, 16);
      const m = q.prompt.en.match(/falls (\d+)%, then rises (\d+)%, .* cost of ([\d.]+)%/);
      if (!m) continue;
      const v = ((1 - +m[1] / 100) * (1 + +m[2] / 100) * (1 - +m[3] / 100) - 1) * 100;
      expect(Math.abs(v - q.value)).toBeLessThan(1e-9);
    }
  });
});
