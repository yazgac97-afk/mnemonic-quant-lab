// MQL 2.0 financial engines: independent reference values, identities and edge cases.
import { annualize, businessDaysBetween, FinError, periodReturn, yearFraction } from '../src/engines/fin/core';
import { carryPnL, cipForward, crossChain, crossCommonQuote, impliedQuoteFunding, impliedQuoteYield, invert } from '../src/engines/fin/fx';
import { dividendSchedule, executableCarry, fairFuture, maturities, sameSideBasis } from '../src/engines/fin/futures';
import { analyseStrategy, black76, bsm, crr, deltaHedgeSim, impliedVol, monteCarloEuropean, strategyTemplate } from '../src/engines/fin/options';
import { bondFromYield, dfAt, shockTable, swapValue, yieldFromClean, type ZeroCurve } from '../src/engines/fin/fixedincome';
import { cholesky, eigSym, historicalVaR, irr, kellyBinary, luInverse, minVarianceWeights, parametricVaR, performance, portfolioStats, simulatePaths } from '../src/engines/fin/quant';
import { adjustDivisor, indexLevel, replicate, type Constituent } from '../src/engines/fin/index';
import { bridges, excelToExpr, excelTR, pythonToExpr } from '../src/engines/fin/bridge';
import { evaluate } from '../src/core/expr';

const close = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(tol * Math.max(1, Math.abs(b)));

describe('normal CDF precision', () => {
  it('matches reference values to 1e-13', async () => {
    const { normCdf } = await import('../src/core/expr');
    close(normCdf(0), 0.5, 1e-15);
    close(normCdf(1), 0.8413447460685429, 1e-13);
    close(normCdf(1.96), 0.9750021048517795, 1e-13);
    close(normCdf(-3), 0.0013498980316300946, 1e-13);
    close(normCdf(-8), 6.22096057427178e-16, 1e-13);
  });
});

describe('day counts (ISDA examples)', () => {
  it('ACT/ACT ISDA splits by calendar year: 2003-11-01 → 2004-05-01 = 61/365 + 121/366', () => close(yearFraction('2003-11-01', '2004-05-01', 'ACT/ACT-ISDA'), 61 / 365 + 121 / 366));
  it('30/360 Bond Basis keeps D2 = 31 when D1 < 30, 30E/360 does not', () => {
    close(yearFraction('2007-02-28', '2007-03-31', '30/360-BB'), 33 / 360);
    close(yearFraction('2007-02-28', '2007-03-31', '30E/360'), 32 / 360);
    close(yearFraction('2007-01-31', '2007-03-31', '30/360-BB'), 60 / 360);
  });
  it('ACT/365F and ACT/360 differ by exactly 365/360', () => close(yearFraction('2026-01-15', '2026-07-15', 'ACT/360') / yearFraction('2026-01-15', '2026-07-15', 'ACT/365F'), 365 / 360));
  it('BUS/252 excludes weekends and supplied holidays (start ≤ d < end)', () => {
    expect(businessDaysBetween('2026-11-23', '2026-11-30')).toBe(5); // Mon → next Mon
    expect(businessDaysBetween('2026-11-23', '2026-11-30', new Set(['2026-11-25']))).toBe(4);
  });
  it('rejects impossible dates', () => expect(() => yearFraction('2026-02-30', '2026-03-01', 'ACT/365F')).toThrow(FinError));
});

describe('annualisation', () => {
  it('four conventions on R = 1% over 30 days, B = 365', () => {
    close(annualize(0.01, 30, 'simple'), 0.01 * 365 / 30);
    close(annualize(0.01, 30, 'effective'), Math.pow(1.01, 365 / 30) - 1);
    close(annualize(0.01, 30, 'continuous'), (365 / 30) * Math.log(1.01));
    close(annualize(0.01, 30, 'daily'), 365 * (Math.pow(1.01, 1 / 30) - 1));
  });
  it('ordering for a positive return: continuous < daily < simple < effective', () => {
    const r = (c: 'simple' | 'effective' | 'continuous' | 'daily') => annualize(0.04, 91, c);
    expect(r('continuous')).toBeLessThan(r('daily'));
    expect(r('daily')).toBeLessThan(r('simple'));
    expect(r('simple')).toBeLessThan(r('effective'));
  });
  it('periodReturn inverts annualize for every convention', () => {
    for (const c of ['simple', 'effective', 'continuous', 'daily'] as const) close(periodReturn(annualize(0.023, 47, c, 360), 47, c, 360), 0.023, 1e-12);
  });
  it('zero days and R ≤ −100% are errors, not NaN', () => {
    expect(() => annualize(0.01, 0, 'simple')).toThrow(FinError);
    expect(() => annualize(-1, 30, 'effective')).toThrow(FinError);
  });
});

describe('FX', () => {
  it('inversion swaps bid and ask', () => { const q = invert({ bid: 2, ask: 2.5 }); close(q.bid, 0.4); close(q.ask, 0.5); });
  it('chain and common-quote crosses are consistent', () => {
    const eurusd = { bid: 1.08, ask: 1.0802 }, usdtry = { bid: 34.2, ask: 34.25 };
    const eurtry = crossChain(eurusd, usdtry);
    close(eurtry.bid, 1.08 * 34.2); close(eurtry.ask, 1.0802 * 34.25);
    const viaCommon = crossCommonQuote(eurtry, usdtry); // EUR/TRY ÷ USD/TRY = EUR/USD with widened spread
    expect(viaCommon.bid).toBeLessThanOrEqual(eurusd.bid + 1e-12);
    expect(viaCommon.ask).toBeGreaterThanOrEqual(eurusd.ask - 1e-12);
  });
  it('implied quote yield inverts CIP', () => {
    const F = cipForward({ spot: 34.2, rQuote: 0.42, rBase: 0.045, days: 92, basisQuote: 365, basisBase: 360 });
    close(impliedQuoteYield(34.2, F, 0.045, 92, 365, 360), 0.42, 1e-12);
  });
  it('executable lending rate ≤ mid ≤ executable borrowing rate; same-side figures lie between', () => {
    const r = impliedQuoteFunding({ spot: { bid: 34.2, ask: 34.22 }, fwd: { bid: 37.6, ask: 37.7 }, rBaseBid: 0.043, rBaseAsk: 0.047, days: 92, basisQuote: 365, basisBase: 360 });
    expect(r.lend.rates.simple).toBeLessThan(r.mid.rates.simple);
    expect(r.mid.rates.simple).toBeLessThan(r.borrow.rates.simple);
    expect(r.lend.legs.spot).toBe('buy');
    expect(r.borrow.legs.fwd).toBe('buy');
  });
  it('a fully hedged carry at the CIP forward earns exactly the base rate (no arbitrage)', () => {
    const days = 90, S0 = 34, rq = 0.4, rb = 0.05;
    const F = cipForward({ spot: S0, rQuote: rq, rBase: rb, days, basisQuote: 365, basisBase: 365 });
    for (const ST of [30, 34, 45]) {
      const res = carryPnL({ amount: 1e6, spot0: S0, spotT: ST, rInvest: rq, rFund: rb, days, basisInvest: 365, basisFund: 365, hedge0: { ratio: 1, fwd: F }, hedge1: null, costBp: 0 });
      close(res.pnl, 0, 1e-8);
      close(res.components.reduce((a, c) => a + c.value, 0), res.pnl, 1e-9);
    }
  });
  it('break-even spot of an unhedged carry gives zero P&L', () => {
    const base = { amount: 1e6, spot0: 34, rInvest: 0.4, rFund: 0.05, days: 90, basisInvest: 365, basisFund: 360, hedge0: null, hedge1: null, costBp: 0 };
    const be = carryPnL({ ...base, spotT: 34 }).breakevenSpot!;
    close(carryPnL({ ...base, spotT: be }).pnl, 0, 1e-6);
  });
});

describe('equity futures', () => {
  it('dividends with ex-date before expiry are included and discounted from payment date', () => {
    const d = dividendSchedule([{ amount: 2, exDate: '2026-12-10', payDate: '2026-12-15' }, { amount: 3, exDate: '2027-03-10', payDate: '2027-03-15' }], '2026-11-28', '2026-12-31', 0.4, 365);
    expect(d[0].included).toBe(true);
    expect(d[1].included).toBe(false);
    close(d[0].pv, 2 / (1 + 0.4 * (17 / 365)));
  });
  it('futures quoted at fair value give ~zero executable carry with no spread, costs or fees', () => {
    const fair = fairFuture({ spot: 100, rate: 0.4, days: 61, basis: 365, pvDividends: 0 }).fair;
    const c = executableCarry({ spot: { bid: 100, ask: 100 }, fut: { bid: fair, ask: fair }, days: 61, basis: 365, fundRate: 0.4, lendRate: 0.4, dividends: [], costs: { spotCommissionBp: 0, futCommissionBp: 0, exchangeFeePerContract: 0, borrowFeeRate: 0 }, multiplier: 100 }, 'cash-and-carry');
    close(c.netPerShare, 0, 1e-9);
    close(c.impliedRate.simple, 0.4, 1e-12);
    close(c.breakevenFundingRate, 0.4, 1e-12);
  });
  it('executable carry uses opposite sides and is worse than the same-side indicator', () => {
    const spot = { bid: 99.9, ask: 100.1 }, fut = { bid: 106.4, ask: 106.6 };
    const ss = sameSideBasis(spot, fut);
    const ex = executableCarry({ spot, fut, days: 61, basis: 365, fundRate: 0.35, lendRate: 0.35, dividends: [], costs: { spotCommissionBp: 0, futCommissionBp: 0, exchangeFeePerContract: 0, borrowFeeRate: 0 }, multiplier: 100 }, 'cash-and-carry');
    expect(ex.legs[0].price).toBe(100.1);
    expect(ex.legs[1].price).toBe(106.4);
    expect(fut.bid - spot.ask).toBeLessThan(ss.bidBid);
  });
  it('M1/M2/M3 are computed per month (last business day) and respect supplied holidays', () => {
    const m = maturities('2026-05-15', 'last-business-day', 3, new Set(['2026-05-29']));
    expect(m.map((x) => x.expiry)).toEqual(['2026-05-28', '2026-06-30', '2026-07-31']);
    expect(new Set(m.map((x) => x.days)).size).toBe(3);
  });
});

describe('options', () => {
  it('Black–Scholes reference: S=42, K=40, r=10%, σ=20%, T=0.5 → call 4.76, put 0.81 (Hull)', () => {
    close(bsm({ S: 42, K: 40, T: 0.5, r: 0.1, q: 0, sigma: 0.2, type: 'call' }).price, 4.759422, 1e-5);
    close(bsm({ S: 42, K: 40, T: 0.5, r: 0.1, q: 0, sigma: 0.2, type: 'put' }).price, 0.808600, 1e-5);
  });
  it('put–call parity holds with dividend yield', () => {
    const p = { S: 37, K: 40, T: 0.75, r: 0.05, q: 0.03, sigma: 0.32 };
    const c = bsm({ ...p, type: 'call' }).price, pu = bsm({ ...p, type: 'put' }).price;
    close(c - pu, p.S * Math.exp(-p.q * p.T) - p.K * Math.exp(-p.r * p.T), 1e-12);
  });
  it('Greeks match finite differences in their stated units', () => {
    const p = { S: 100, K: 105, T: 0.4, r: 0.03, q: 0.01, sigma: 0.25, type: 'call' as const };
    const g = bsm(p), h = 1e-4;
    close(g.delta, (bsm({ ...p, S: p.S + h }).price - bsm({ ...p, S: p.S - h }).price) / (2 * h), 1e-6);
    close(g.vegaPerPoint, (bsm({ ...p, sigma: p.sigma + h }).price - bsm({ ...p, sigma: p.sigma - h }).price) / (2 * h) / 100, 1e-6);
    close(g.rhoPerPoint, (bsm({ ...p, r: p.r + h }).price - bsm({ ...p, r: p.r - h }).price) / (2 * h) / 100, 1e-6);
    close(g.thetaPerYear, -(bsm({ ...p, T: p.T + h }).price - bsm({ ...p, T: p.T - h }).price) / (2 * h), 1e-5);
  });
  it('Black-76 equals the discounted forward-price formula', () => {
    const F = 105, K = 100, T = 0.5, r = 0.04, s = 0.3;
    const d1 = (Math.log(F / K) + 0.5 * s * s * T) / (s * Math.sqrt(T));
    const N = (x: number) => bsm({ S: 1, K: 1, T: 0, r: 0, q: 0, sigma: 0, type: 'call' }) && 0.5 * (1 + erf(x / Math.SQRT2));
    close(black76(F, K, T, r, s, 'call').price, Math.exp(-r * T) * (F * N(d1) - K * N(d1 - s * Math.sqrt(T))), 1e-6);
  });
  it('T = 0 and σ = 0 give intrinsic / discounted-forward values, never NaN', () => {
    expect(bsm({ S: 110, K: 100, T: 0, r: 0.05, q: 0, sigma: 0.2, type: 'call' }).price).toBe(10);
    close(bsm({ S: 100, K: 90, T: 1, r: 0.05, q: 0, sigma: 0, type: 'call' }).price, 100 - 90 * Math.exp(-0.05));
  });
  it('implied volatility round-trips and rejects arbitrage-violating prices', () => {
    const p = { S: 100, K: 95, T: 0.3, r: 0.02, q: 0, type: 'put' as const };
    const price = bsm({ ...p, sigma: 0.37 }).price;
    close(impliedVol(price, p).sigma, 0.37, 1e-8);
    expect(() => impliedVol(200, p)).toThrow(FinError);
  });
  it('CRR converges to BSM; American put carries an early-exercise premium, American call without dividends does not', () => {
    const p = { S: 50, K: 52, T: 2, r: 0.05, q: 0, sigma: 0.3 };
    close(crr({ ...p, type: 'put', steps: 2000, american: false }).price, bsm({ ...p, type: 'put' }).price, 2e-3);
    expect(crr({ ...p, type: 'put', steps: 500, american: true }).earlyExercisePremium).toBeGreaterThan(0.05);
    expect(crr({ ...p, type: 'call', steps: 500, american: true }).earlyExercisePremium).toBeLessThan(1e-9);
  });
  it('Monte Carlo is within 4 standard errors of BSM and reproducible from its seed', () => {
    const p = { S: 100, K: 100, T: 1, r: 0.03, q: 0, sigma: 0.2, type: 'call' as const };
    const a = monteCarloEuropean({ ...p, paths: 200000, seed: 7, antithetic: true });
    expect(Math.abs(a.price - bsm(p).price)).toBeLessThan(4 * a.stdError);
    expect(monteCarloEuropean({ ...p, paths: 200000, seed: 7, antithetic: true }).price).toBe(a.price);
  });
  it('strategies: bull call spread has bounded profit and loss, straddle has two breakevens, short call unbounded loss', () => {
    const base = { S: 100, r: 0.03, q: 0, multiplier: 1 };
    const bull = analyseStrategy({ ...base, legs: strategyTemplate('bull-call', 100, 0.25, 0.03, 0) });
    expect(Number.isFinite(bull.maxProfit) && Number.isFinite(bull.maxLoss)).toBe(true);
    close(bull.maxProfit - bull.maxLoss, 5, 1e-6);
    expect(analyseStrategy({ ...base, legs: strategyTemplate('straddle', 100, 0.25, 0.03, 0) }).breakevens).toHaveLength(2);
    expect(analyseStrategy({ ...base, legs: strategyTemplate('short-call', 100, 0.25, 0.03, 0) }).maxLoss).toBe(-Infinity);
    expect(analyseStrategy({ ...base, legs: strategyTemplate('calendar', 100, 0.25, 0.03, 0) }).singleExpiry).toBe(false);
  });
  it('delta hedging with realised = implied vol and frequent rehedging nearly offsets the option P&L', () => {
    const r = deltaHedgeSim({ S0: 100, K: 100, T: 0.25, r: 0, q: 0, sigmaImplied: 0.2, sigmaRealized: 0.2, mu: 0.05, steps: 2000, rehedgeEvery: 1, costBpPerTrade: 0, position: -1, type: 'call', seed: 3, contracts: 1 });
    expect(Math.abs(r.total)).toBeLessThan(0.5);
  });
});

describe('fixed income', () => {
  const bond = { settlement: '2026-06-15', maturity: '2031-06-15', couponRate: 0.06, freq: 2 as const, face: 100, dayCount: 'ACT/ACT-ISDA' as const };
  it('a par bond on a coupon date prices at 100 with zero accrued', () => {
    const b = bondFromYield(bond, 0.06);
    close(b.clean, 100, 1e-10);
    expect(b.accrued).toBe(0);
  });
  it('zero-coupon Macaulay duration equals maturity', () => close(bondFromYield({ ...bond, couponRate: 0, freq: 1 }, 0.05).macaulay, 5, 1e-10));
  it('yield ↔ clean price round-trips mid-period; price falls as yield rises', () => {
    const b2 = { ...bond, settlement: '2026-09-01' };
    close(yieldFromClean(b2, bondFromYield(b2, 0.071).clean), 0.071, 1e-9);
    expect(bondFromYield(b2, 0.08).dirty).toBeLessThan(bondFromYield(b2, 0.07).dirty);
  });
  it('duration + convexity beats duration alone for a 100 bp move', () => {
    const t = shockTable(bond, 0.06, [100])[0];
    expect(Math.abs(t.errDurConv)).toBeLessThan(Math.abs(t.errDur));
  });
  it('single-curve swap at the par rate is worth zero; DV01 sign by side', () => {
    const curve: ZeroCurve = { tenors: [0.5, 1, 2, 5, 10], zeros: [0.04, 0.042, 0.045, 0.048, 0.05], comp: 'continuous', interp: 'log-linear-df' };
    const par = swapValue({ notional: 1e6, fixedRate: 0.05, years: 5, freq: 2, curve, side: 'payer' }).par;
    close(swapValue({ notional: 1e6, fixedRate: par, years: 5, freq: 2, curve, side: 'payer' }).pv, 0, 1e-8);
    expect(swapValue({ notional: 1e6, fixedRate: par, years: 5, freq: 2, curve, side: 'payer' }).dv01).toBeGreaterThan(0);
    expect(swapValue({ notional: 1e6, fixedRate: par, years: 5, freq: 2, curve, side: 'receiver' }).dv01).toBeLessThan(0);
    close(dfAt(curve, 2), Math.exp(-0.045 * 2));
  });
});

describe('portfolio, risk, performance', () => {
  it('detects an inconsistent (non-PSD) correlation matrix', () => {
    const cov = [[1, 0.9, 0.9], [0.9, 1, -0.9], [0.9, -0.9, 1]];
    expect(() => portfolioStats([1 / 3, 1 / 3, 1 / 3], [0, 0, 0], cov)).toThrow(FinError);
    expect(cholesky(cov)).toBeNull();
  });
  it('risk contributions sum to portfolio volatility; two-asset min-variance matches the closed form', () => {
    const s1 = 0.2, s2 = 0.3, rho = 0.25;
    const cov = [[s1 * s1, rho * s1 * s2], [rho * s1 * s2, s2 * s2]];
    const st = portfolioStats([0.6, 0.4], [0.08, 0.1], cov);
    close(st.contrib[0] + st.contrib[1], st.vol, 1e-12);
    const w1 = (s2 * s2 - rho * s1 * s2) / (s1 * s1 + s2 * s2 - 2 * rho * s1 * s2);
    close(minVarianceWeights(cov).w[0], w1, 1e-10);
  });
  it('eigenvalues of [[2,1],[1,2]] are 3 and 1; singular matrices are reported', () => {
    const e = eigSym([[2, 1], [1, 2]]);
    close(e.values[0], 3); close(e.values[1], 1);
    expect(luInverse([[1, 2], [2, 4]]).inverse).toBeNull();
  });
  it('normal VaR/ES at 99%: z = 2.3263, ES/σ = 2.6652', () => {
    const v = parametricVaR(0, 1, 0.99);
    close(v.var, 2.326348, 1e-5); close(v.es, 2.665214, 1e-5);
  });
  it('historical VaR uses losses as positive numbers', () => {
    const pnl = Array.from({ length: 100 }, (_, i) => i - 49); // −49 … 50
    expect(historicalVaR(pnl, 0.95).var).toBe(44); // 95 of 100 losses are ≤ 44
  });
  it('Kelly: p = 0.6 at even odds bets 20%; no edge → no bet', () => {
    close(kellyBinary(0.6, 1).f, 0.2); close(kellyBinary(0.5, 1).f, 0);
  });
  it('performance: +10% then −10% → geometric < arithmetic, max drawdown 10%; IRR of −100/+110 = 10%', () => {
    const p = performance([0.1, -0.1], 'annual');
    close(p.arithmeticMean, 0); close(p.geometricMean, Math.sqrt(0.99) - 1); close(p.maxDrawdown, 0.1);
    close(irr([{ t: 0, cf: -100 }, { t: 1, cf: 110 }]), 0.1, 1e-9);
  });
  it('GBM simulation: sample mean within 4 SE of S₀e^{μT}', () => {
    const s = simulatePaths({ model: 'gbm', x0: 100, mu: 0.08, sigma: 0.25, T: 1, steps: 50, paths: 20000, seed: 11 });
    expect(Math.abs(s.sample.mean - s.theory.mean)).toBeLessThan(4 * s.sample.se);
  });
});

describe('index & basket', () => {
  const cs: Constituent[] = [
    { ticker: 'AAA', price: 50, shares: 1e6, freeFloat: 0.5, capFactor: 1, fx: 1 },
    { ticker: 'BBB', price: 20, shares: 5e6, freeFloat: 0.8, capFactor: 1, fx: 1 },
  ];
  it('divisor adjustment keeps the level continuous across a share issue', () => {
    const before = indexLevel(cs, 'float-cap', 1000);
    const after = cs.map((c) => (c.ticker === 'AAA' ? { ...c, shares: 1.2e6 } : c));
    const mvAfter = indexLevel(after, 'float-cap', 1).marketValue;
    close(indexLevel(after, 'float-cap', adjustDivisor(1000, before.marketValue, mvAfter)).level, before.level);
  });
  it('largest-remainder rounding never overspends and leaves less cash than floor', () => {
    const lines = [{ ticker: 'A', weight: 0.5, price: 37.3, lot: 1 }, { ticker: 'B', weight: 0.3, price: 112.4, lot: 1 }, { ticker: 'C', weight: 0.2, price: 9.87, lot: 10 }];
    const f = replicate(lines, 100000, 'floor'), lr = replicate(lines, 100000, 'largest-remainder');
    expect(lr.invested).toBeLessThanOrEqual(100000 + 1e-9);
    expect(lr.residualCash).toBeLessThanOrEqual(f.residualCash);
    expect(() => replicate([{ ...lines[0], weight: 0.4 }], 1000, 'floor')).toThrow(FinError);
  });
});

describe('Excel / Python bridge agrees with the engine', () => {
  const cases = [
    bridges.annualSimple(0.0372, 43, 365), bridges.annualEffective(0.0372, 43, 365), bridges.annualContinuous(0.0372, 43, 365), bridges.annualDaily(0.0372, 43, 365),
    bridges.cipForward(34.2, 0.42, 0.045, 92, 365, 360), bridges.impliedQuoteYield(34.2, 37.6, 0.045, 92, 365, 360), bridges.basisYieldEffective(67.15, 69.65, 43, 365),
    bridges.futuresFair(100, 1.5, 0.4, 61, 365), bridges.bsmCall(42, 40, 0.5, 0.1, 0, 0.2), bridges.parametricVaR(1e6, 0.012, 2.326348, 10), bridges.portfolioVol2(0.6, 0.2, 0.4, 0.3, 0.25), bridges.kelly(0.55, 1.2),
  ];
  it.each(cases.map((c, i) => [i, c] as const))('case %i: Excel and Python strings evaluate to the engine value', (_, c) => {
    close(evaluate(excelToExpr(c.excel)), c.value, 1e-7);
    close(evaluate(pythonToExpr(c.python)), c.value, 1e-7);
  });
  it('BSM bridge value equals the engine', () => close(bridges.bsmCall(42, 40, 0.5, 0.1, 0, 0.2).value, bsm({ S: 42, K: 40, T: 0.5, r: 0.1, q: 0, sigma: 0.2, type: 'call' }).price, 1e-6));
  it('effective basis yield bridge equals annualize()', () => close(bridges.basisYieldEffective(67.15, 69.65, 43, 365).value, annualize(69.65 / 67.15 - 1, 43, 'effective'), 1e-12));
  it('Turkish locale rendering swaps separators', () => expect(excelTR('=1.5*SQRT(2.25)+NORM.S.DIST(0.5,TRUE)')).toBe('=1,5*SQRT(2,25)+NORM.S.DIST(0,5;TRUE)'));
});

function erf(x: number) {
  // Abramowitz–Stegun 7.1.26 is too coarse for 1e-6; use series/continued fraction via high-precision approach
  const t = 1 / (1 + 0.5 * Math.abs(x));
  const y = 1 - t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? y : -y;
}
