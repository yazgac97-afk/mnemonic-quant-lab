import { Book, vwap, seedBook, acTrajectory, acCost, schedule, simulateIS, type ExecParams } from '../src/engines/mm/lob';
import { Rng } from '../src/core/rng';

describe('limit order book', () => {
  it('price-time priority, partial fills and resting remainder', () => {
    const b = new Book(0.01);
    const a1 = b.limit('sell', 10.02, 100), a2 = b.limit('sell', 10.01, 50), a3 = b.limit('sell', 10.01, 70);
    expect(b.bestAsk! * 0.01).toBeCloseTo(10.01, 10);
    const r = b.limit('buy', 10.01, 100, 'me');
    expect(r.trades.map((x) => [x.makerId, x.qty])).toEqual([[a2.id, 50], [a3.id, 50]]);
    expect(r.rested).toBe(0);
    const r2 = b.limit('buy', 10.015, 40, 'me'); // rounds to 10.02? no: 1001.5 → 1002 ticks → crosses a1
    expect(r2.trades[0].makerId).toBe(a3.id); // 20 left at 10.01 first
    expect(r2.trades.reduce((s, x) => s + x.qty, 0)).toBe(40);
    expect(b.depth().asks[0]).toEqual({ px: 10.02, qty: 80 });
    expect(b.cancel(a1.id)!.qty).toBe(80);
    expect(b.bestAsk).toBeNull();
  });
  it('market order sweeps levels; VWAP of the fills; unfilled reported', () => {
    const b = new Book(0.01);
    b.limit('buy', 9.99, 100); b.limit('buy', 9.98, 200);
    const m = b.market('sell', 250, 'me');
    expect(vwap(m.trades)).toBeCloseTo((9.99 * 100 + 9.98 * 150) / 250, 10);
    expect(m.unfilled).toBe(0);
    expect(b.market('sell', 100).unfilled).toBe(50);
  });
  it('seeded book is uncrossed and symmetric around mid', () => {
    const b = seedBook(new Rng(3), 50, 0.01);
    expect(b.bestBid!).toBeLessThan(b.bestAsk!);
    expect(b.mid()).toBeCloseTo(50, 10);
  });
});

const P: ExecParams = { X: 1e6, T: 5, N: 20, S0: 50, sigma: 0.95, eta: 2.5e-6, gamma: 2.5e-7, spread: 0.0625, lambda: 2e-6 };
describe('Almgren–Chriss execution', () => {
  it('trajectory: starts at X, ends at 0, decreasing; λ→0 is TWAP; larger λ trades faster', () => {
    const xs = acTrajectory(P);
    expect(xs[0]).toBeCloseTo(P.X, 6); expect(xs[P.N]).toBeCloseTo(0, 6);
    for (let j = 1; j <= P.N; j++) expect(xs[j]).toBeLessThan(xs[j - 1]);
    const tw = acTrajectory({ ...P, lambda: 0 });
    tw.forEach((x, j) => expect(x).toBeCloseTo(P.X * (1 - j / P.N), 6));
    expect(acTrajectory({ ...P, lambda: 1e-5 })[1]).toBeLessThan(xs[1]);
  });
  it('AC schedule minimises E + λV against TWAP, immediate and front-loaded schedules', () => {
    const obj = (xs: number[]) => { const c = acCost(P, xs); return c.expected + P.lambda * c.variance; };
    const ac = obj(schedule(P, 'ac'));
    for (const s of ['twap', 'immediate', 'frontload'] as const) expect(ac).toBeLessThanOrEqual(obj(schedule(P, s)) + 1e-6);
  });
  it('simulated shortfall matches the model’s expected cost and variance', () => {
    for (const s of ['twap', 'ac', 'frontload'] as const) {
      const xs = schedule(P, s);
      const sim = simulateIS(P, xs, 20000, 17), th = acCost(P, xs);
      expect(Math.abs(sim.mean - th.expected)).toBeLessThan(4 * sim.sd / Math.sqrt(20000));
      expect(sim.sd / th.sd).toBeGreaterThan(0.97); expect(sim.sd / th.sd).toBeLessThan(1.03);
    }
  });
});
