import { describe, expect, it } from 'vitest';
import { makeRound, near } from '../src/engines/memory/tradeRecall';

describe('trade and memory rounds', () => {
  it('deterministic, answers consistent with the shown orders', () => {
    for (let s = 1; s < 200; s++) {
      const r = makeRound(s, 1 + (s % 3));
      expect(makeRound(s, 1 + (s % 3))).toEqual(r);
      const qty = r.orders.map((o) => o.qty), px = r.orders.map((o) => o.price);
      expect(qty.includes(r.recall.answer) || px.includes(r.recall.answer)).toBe(true);
      if (/Net position/.test(r.calc.q.en)) expect(r.calc.answer).toBe(r.orders.reduce((a, o) => a + (o.side === 'buy' ? o.qty : -o.qty), 0));
      const m = /order (\d+) \(quantity/.exec(r.calc.q.en);
      if (m) { const o = r.orders[+m[1] - 1]; expect(r.calc.answer).toBeCloseTo(o.qty * o.price, 6); }
    }
  });
  it('tolerance', () => {
    expect(near('12.50', 12.5, 0)).toBe(true);
    expect(near('', 0, 0)).toBe(false);
    expect(near('3', 4, 0)).toBe(false);
  });
});

import { analyzeSequence } from '../src/engines/memory/memory';
describe('memory: order errors vs missing items', () => {
  it('separates misplaced from absent', () => {
    const a = analyzeSequence(['A', 'B', 'C', 'D'], ['B', 'A', 'D']);
    expect(a.misplaced).toBe(3); // B, A swapped; D in place of C
    expect(a.absent).toBe(1); // C never recalled
  });
});
