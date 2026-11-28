import { itoChecks, mcCall } from '../src/engines/stoch';
import { brier, intervalScore, reliability, intervalQuestion } from '../src/engines/calibration';
import { Rng } from '../src/core/rng';

describe('stochastic studio', () => {
  it('every Brownian identity agrees with theory within 4 standard errors', () => {
    for (const seed of [1, 2, 3]) for (const r of itoChecks(1.5, 0.4, 20000, 50, seed)) {
      expect(Number.isFinite(r.estimate)).toBe(true);
      expect(Math.abs(r.z)).toBeLessThan(4);
    }
  });
  it('Stratonovich midpoint sum telescopes exactly', () => {
    const s = itoChecks(1, 0.3, 500, 20, 9).find((x) => x.id === 'strat')!;
    expect(Math.abs(s.estimate)).toBeLessThan(1e-9);
  });
  it('MC call price brackets Black–Scholes and SE shrinks like 1/√n', () => {
    const a = mcCall(100, 105, 0.5, 0.3, 0.25, 4000, 11), b = mcCall(100, 105, 0.5, 0.3, 0.25, 64000, 11);
    expect(Math.abs(b.mean - b.exact)).toBeLessThan(4 * b.se);
    expect(a.se / b.se).toBeGreaterThan(3); expect(a.se / b.se).toBeLessThan(5);
  });
});

describe('calibration scoring', () => {
  it('interval score: width only when inside, plus 2/α penalty outside (log scale)', () => {
    expect(intervalScore(10, 100, 50)).toBeCloseTo(Math.log(10), 12);
    expect(intervalScore(10, 100, 200)).toBeCloseTo(Math.log(10) + 20 * Math.log(2), 12);
    expect(intervalScore(-5, 5, 0)).toBe(10);
    expect(Number.isNaN(intervalScore(5, 1, 3))).toBe(true);
  });
  it('Brier only over resolved forecasts; null when none', () => {
    expect(brier([{ p: 0.7 }])).toBeNull();
    const b = brier([{ p: 0.7, outcome: 1 }, { p: 0.2, outcome: 1 }, { p: 0.9 }])!;
    expect(b.n).toBe(2); expect(b.score).toBeCloseTo(0.365, 12);
    const rel = reliability([{ p: 0.75, outcome: 1 }, { p: 0.72, outcome: 0 }, { p: 1, outcome: 1 }]);
    expect(rel[7].n).toBe(2); expect(rel[7].freq).toBe(0.5); expect(rel[9].n).toBe(1);
  });
  it('interval questions are finite and positive', () => {
    const r = new Rng(5);
    for (let i = 0; i < 400; i++) { const q = intervalQuestion(r); expect(Number.isFinite(q.truth)).toBe(true); expect(q.truth).toBeGreaterThan(0); expect(q.prompt.tr).not.toMatch(/NaN|undefined/); }
  });
});
