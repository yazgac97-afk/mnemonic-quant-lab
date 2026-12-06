import { describe, expect, it } from 'vitest';
import { COHEN_NOTES, COHEN_CHAPTERS } from '../src/data/books/options/cohen';
import { OVERBY_NOTES, OVERBY_FRONT, OVERBY_BACK } from '../src/data/books/options/overby';
import { STRUCTS, STRUCT_BY_ID, isTimeSpread } from '../src/engines/optstruct/catalog';
import { analyzeExpiry, bookInstance } from '../src/engines/optstruct/analyze';
import { genOQ, checkOQ } from '../src/engines/optstruct/questions';

describe('book notes (Cohen + Overby)', () => {
  it('every catalogued Cohen / Overby structure has notes, and every note maps to a structure', () => {
    for (const s of STRUCTS) {
      if (s.cohen) expect(COHEN_NOTES[s.id], s.id).toBeTruthy();
      if (s.overby) expect(OVERBY_NOTES[s.id], s.id).toBeTruthy();
    }
    for (const id of [...Object.keys(COHEN_NOTES), ...Object.keys(OVERBY_NOTES)]) expect(STRUCT_BY_ID[id], id).toBeTruthy();
    const inChapters = new Set(COHEN_CHAPTERS.flatMap((c) => c.structs));
    for (const id of Object.keys(COHEN_NOTES)) expect(inChapters.has(id), id).toBe(true);
    expect(OVERBY_FRONT.length).toBeGreaterThanOrEqual(6);
    expect(OVERBY_BACK.length).toBeGreaterThanOrEqual(8);
  });

  it('book example inputs have the right shape and reproduce the books\' printed results', () => {
    const r2 = (x: number) => Math.round(x * 100) / 100;
    for (const [id, n] of Object.entries(COHEN_NOTES)) {
      const s = STRUCT_BY_ID[id];
      expect(n.ex, id).toBeTruthy();
      expect(n.ex!.prem.length, id).toBe(s.legs.filter((l) => l.kind !== 'stock').length);
      const inst = bookInstance(id, n.ex!.S, n.ex!.K, n.ex!.prem, { days: n.ex!.days, farDays: n.ex!.farDays });
      if (!isTimeSpread(s)) analyzeExpiry(inst);
    }
    const a = (id: string) => { const n = COHEN_NOTES[id].ex!; return analyzeExpiry(bookInstance(id, n.S, n.K, n.prem)); };
    // spot checks against figures printed in Cohen
    expect(r2(a('long-iron-butterfly').maxProfit.value / -a('long-iron-butterfly').maxLoss.value)).toBeCloseTo(1.17, 2); // 117.39%
    expect(a('long-straddle').breakevens.map((b) => r2(b.value))).toEqual([20.9, 29.1]);
    expect(a('strip').breakevens.map((b) => r2(b.value))).toEqual([22.1, 30.8]);
    expect(a('strap').breakevens.map((b) => r2(b.value))).toEqual([18.5, 28.25]);
    expect(r2(-a('collar').maxLoss.value)).toBe(0.95);
    expect(a('long-call-synthetic-straddle').breakevens.map((b) => r2(b.value))).toEqual([29.07, 40.93]);
    expect(a('covered-short-strangle').breakevens.map((b) => r2(b.value))).toEqual([26.8]);
    expect(r2(-a('covered-short-straddle').maxLoss.value)).toBe(54.7);
    expect(a('long-box').breakevens).toEqual([]);
  });

  it('book-example questions are generated from the exact book inputs and self-check', () => {
    for (const [id, n] of Object.entries(COHEN_NOTES)) {
      const inst = bookInstance(id, n.ex!.S, n.ex!.K, n.ex!.prem, { days: n.ex!.days, farDays: n.ex!.farDays });
      const types = isTimeSpread(inst.struct) ? (['net', 'contract-cost'] as const) : (['net', 'max-profit', 'max-loss', 'breakeven', 'pnl-at'] as const);
      for (const t of types) {
        const q = genOQ(t, 11, 3, id, inst);
        expect(q.inst, `${id} ${t}`).toBe(inst);
        if (q.answer.kind === 'num') expect(checkOQ(q, q.answer.unlimited ? 'unlimited' : q.answer.value), `${id} ${t}`).toBe(true);
      }
    }
  });

  it('currency dollars in prompts are escaped so they never open a TeX span', () => {
    for (let i = 0; i < 200; i++) {
      const q = genOQ((['net', 'pnl-at', 'intrinsic', 'leverage', 'moneyness'] as const)[i % 5], i + 1, 1 + (i % 5));
      // every unescaped $ must pair up as TeX on the same line
      for (const line of q.prompt.split('\n')) {
        const unescaped = line.replace(/\\\$/g, '').split('$').length - 1;
        expect(unescaped % 2, line).toBe(0);
      }
    }
  });
});
