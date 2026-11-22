import * as f from '../src/engines/finance/finance';
import { FORMULAS } from '../src/data/formulas';
import { evaluate, freeVars, parseExpr } from '../src/core/expr';

describe('finance engine — textbook reference values', () => {
  it('BSM matches the classic S=K=100, T=1, r=5%, σ=20% example', () => {
    const c = f.bsm({ S: 100, K: 100, T: 1, r: 0.05, q: 0, sigma: 0.2, type: 'call' });
    const p = f.bsm({ S: 100, K: 100, T: 1, r: 0.05, q: 0, sigma: 0.2, type: 'put' });
    expect(c.price).toBeCloseTo(10.4506, 3);
    expect(p.price).toBeCloseTo(5.5735, 3);
    expect(c.delta).toBeCloseTo(0.6368, 3);
    expect(f.parityResidual(c.price, p.price, 100, 100, 0.05, 0, 1)).toBeCloseTo(0, 6);
  });
  it('implied vol inverts BSM', () => {
    const px = f.bsm({ S: 50, K: 55, T: 0.5, r: 0.03, q: 0.01, sigma: 0.37, type: 'call' }).price;
    expect(f.impliedVol(px, { S: 50, K: 55, T: 0.5, r: 0.03, q: 0.01, type: 'call' })).toBeCloseTo(0.37, 6);
  });
  it('Black-76 equals BSM with q = r on the forward', () => {
    const b = f.black76(100, 95, 0.75, 0.04, 0.3, 'call').price;
    const s = f.bsm({ S: 100, K: 95, T: 0.75, r: 0.04, q: 0.04, sigma: 0.3, type: 'call' }).price;
    expect(b).toBeCloseTo(s, 8);
  });
  it('annualisation conventions are distinct and ordered', () => {
    const R = 0.03, d = 90;
    const lin = f.annualiseLinear(R, d), cmp = f.annualiseCompound(R, d), cont = f.annualiseContinuous(R, d);
    expect(cont).toBeLessThan(lin);
    expect(lin).toBeLessThan(cmp);
    expect(lin).toBeCloseTo(0.03 * 365 / 90, 12);
  });
  it('zero-coupon Macaulay duration equals maturity; DV01 consistent', () => {
    const a = f.bondAnalytics({ face: 100, couponRate: 0, years: 5, freq: 1 }, 0.06);
    expect(a.macaulay).toBeCloseTo(5, 10);
    expect(a.price).toBeCloseTo(100 / 1.06 ** 5, 10);
    const up = f.bondAnalytics({ face: 100, couponRate: 0.05, years: 10, freq: 2 }, 0.0601).price;
    const base = f.bondAnalytics({ face: 100, couponRate: 0.05, years: 10, freq: 2 }, 0.06);
    expect(base.price - up).toBeCloseTo(base.dv01, 3);
  });
  it('par bond prices at 100', () => {
    expect(f.bondAnalytics({ face: 100, couponRate: 0.08, years: 7, freq: 2 }, 0.08).price).toBeCloseTo(100, 9);
  });
  it('CIP forward and its inversion are consistent', () => {
    const F = f.fxForwardCIP(35, 0.45, 0.05, 91, 365, 360);
    expect(f.impliedQuoteYield(35, F, 0.05, 91, 365, 360)).toBeCloseTo(0.45, 10);
  });
  it('VaR/ES and invNorm', () => {
    expect(f.invNorm(0.99)).toBeCloseTo(2.326348, 5);
    expect(f.invNorm(0.5)).toBeCloseTo(0, 9);
    const v = f.parametricVaR(1_000_000, 0.01, 0.99);
    expect(v.var).toBeCloseTo(23263.48, 0);
    expect(v.es).toBeCloseTo(26652.1, -1);
  });
  it('Kelly & swap rate', () => {
    expect(f.kellyBinary(0.6, 1)).toBeCloseTo(0.2, 12);
    const dfs = [0.97, 0.94, 0.91];
    const S = f.parSwapRate(dfs, [1, 1, 1]);
    expect(S * (0.97 + 0.94 + 0.91)).toBeCloseTo(1 - 0.91, 12);
  });
});

describe('Formula Vault integrity', () => {
  it('every formula expression parses and evaluates on its own variable ranges', () => {
    for (const fm of FORMULAS) {
      const fv = [...freeVars(parseExpr(fm.expr))];
      const declared = fm.vars.map((v) => v.sym);
      for (const v of fv) expect(declared, `${fm.id} uses undeclared ${v}`).toContain(v);
      const vars = Object.fromEntries(fm.vars.map((v) => [v.sym, (v.range[0] + v.range[1]) / 2]));
      expect(Number.isFinite(evaluate(fm.expr, vars)), fm.id).toBe(true);
    }
  });
  it('vault BSM expression agrees with the engine', () => {
    const bs = FORMULAS.find((x) => x.id === 'bsm-call')!;
    const v = evaluate(bs.expr, { S: 100, K: 100, T: 1, r: 0.05, q: 0, s: 0.2 });
    expect(v).toBeCloseTo(10.4506, 3);
  });
  it('ids are unique and related links resolve', () => {
    const ids = new Set(FORMULAS.map((x) => x.id));
    expect(ids.size).toBe(FORMULAS.length);
    for (const fm of FORMULAS) for (const r of fm.related) expect(ids.has(r), `${fm.id} → ${r}`).toBe(true);
  });
});
