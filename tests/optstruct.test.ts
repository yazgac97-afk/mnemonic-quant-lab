import { describe, expect, it } from 'vitest';
import { STRUCTS, isTimeSpread } from '../src/engines/optstruct/catalog';
import { makeInstance, analyzeExpiry, linEval, netGreeks, pnlAt, STRIKE_LABELS } from '../src/engines/optstruct/analyze';

describe('option structures — exact expiry analysis', () => {
  it('symbolic results equal brute force for every structure', () => {
    for (const s of STRUCTS.filter((x) => !isTimeSpread(x))) {
      for (let seed = 1; seed <= 25; seed++) {
        const inst = makeInstance(s.id, seed * 97 + s.id.length);
        const a = analyzeExpiry(inst);
        const env: Record<string, number> = { S0: inst.S, P: inst.net };
        inst.strikes.forEach((k, i) => { env[STRIKE_LABELS[i]] = k; });
        const top = Math.max(inst.S, ...inst.strikes) * 4;
        const grid: number[] = [];
        for (let i = 0; i <= 4000; i++) grid.push((top * i) / 4000);
        grid.push(...inst.strikes);
        const vals = grid.map(a.pnl);
        const gmax = Math.max(...vals), gmin = Math.min(...vals);
        if (Number.isFinite(a.maxProfit.value)) { expect(a.maxProfit.value).toBeCloseTo(gmax, 6); expect(linEval(a.maxProfit.expr!, env)).toBeCloseTo(a.maxProfit.value, 9); }
        else expect(a.pnl(top * 10)).toBeGreaterThan(gmax - 1e-9);
        if (Number.isFinite(a.maxLoss.value)) { expect(a.maxLoss.value).toBeCloseTo(gmin, 6); expect(linEval(a.maxLoss.expr!, env)).toBeCloseTo(a.maxLoss.value, 9); }
        else expect(a.pnl(top * 10)).toBeLessThan(gmin + 1e-9);
        for (const b of a.breakevens) { expect(Math.abs(a.pnl(b.value))).toBeLessThan(1e-7); expect(linEval(b.expr, env)).toBeCloseTo(b.value, 9); }
        // every sign change on the grid has a breakeven nearby
        let changes = 0;
        for (let i = 1; i < grid.length - inst.strikes.length; i++) if (vals[i - 1] * vals[i] < 0 && Math.abs(vals[i - 1]) > 1e-7 && Math.abs(vals[i]) > 1e-7) changes++;
        expect(a.breakevens.length).toBeGreaterThanOrEqual(changes);
      }
    }
  });
  it('model P&L at expiry matches the expiry payoff; greeks are finite', () => {
    for (const s of STRUCTS) {
      const inst = makeInstance(s.id, 7);
      const g = netGreeks(inst);
      for (const v of Object.values(g)) expect(Number.isFinite(v)).toBe(true);
      if (!isTimeSpread(s)) {
        const a = analyzeExpiry(inst);
        for (const x of [inst.S * 0.8, inst.S, inst.S * 1.2]) expect(pnlAt(inst, x, inst.days)).toBeCloseTo(a.pnl(x), 6);
      }
    }
  });
});

import { genOQ, checkOQ, STRUCT_QTYPES, GENERAL_QTYPES, answerText } from '../src/engines/optstruct/questions';
describe('option question bank', () => {
  it('every type generates valid, self-consistent questions at every level', () => {
    const seen = new Set<string>();
    for (const t of [...STRUCT_QTYPES, ...GENERAL_QTYPES]) for (let lv = 1; lv <= 5; lv++) for (let seed = 1; seed <= 40; seed++) {
      const q = genOQ(t, seed * 1009 + lv, lv);
      expect(q.prompt.length).toBeGreaterThan(20);
      expect(q.solution.length).toBeGreaterThan(0);
      expect(q.rationale.length).toBeGreaterThan(20);
      if (q.answer.kind === 'choice') { expect(q.answer.choices.length).toBeGreaterThanOrEqual(2); expect(new Set(q.answer.choices).size).toBe(q.answer.choices.length); expect(checkOQ(q, q.answer.correct)).toBe(true); }
      else if (q.answer.unlimited) expect(checkOQ(q, 'unlimited')).toBe(true);
      else { expect(Number.isFinite(q.answer.value)).toBe(true); expect(checkOQ(q, answerText(q))).toBe(true); }
      expect(q.prompt).not.toMatch(/NaN|undefined|Infinity/);
      expect(q.solution.join(' ')).not.toMatch(/NaN|undefined/);
      seen.add(q.prompt);
    }
    expect(seen.size).toBeGreaterThan(3000);
  });
  it('per-structure practice works for every structure', async () => {
    for (const s of (await import('../src/engines/optstruct/catalog')).STRUCTS) for (const t of STRUCT_QTYPES) { const q = genOQ(t, 11, 3, s.id); expect(q.answer).toBeTruthy(); }
  });
});
