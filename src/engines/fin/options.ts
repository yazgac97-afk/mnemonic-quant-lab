/**
 * Options engine. Units are explicit:
 *  - vega per 1 volatility point (σ +0.01), theta per calendar day and per year, rho per 1 percentage point (r +0.01).
 *  - all rates continuously compounded; T in years.
 * Models: BSM with continuous dividend yield (European), Black-76 on futures, CRR binomial (European/American),
 * Monte Carlo (European, seeded, antithetic). American problems are never priced with the European formula silently.
 */
import { normCdf as N, normPdf as phi } from '../../core/expr';
import { Rng } from '../../core/rng';
import { fail, finite, nonneg, pos, req } from './core';

export type OptType = 'call' | 'put';
export interface BsInput { S: number; K: number; T: number; r: number; q: number; sigma: number; type: OptType }
export interface Greeks { price: number; delta: number; gamma: number; vegaPerPoint: number; thetaPerYear: number; thetaPerDay: number; rhoPerPoint: number; d1: number | null; d2: number | null }

function validate(i: BsInput) {
  pos(i.S, 'S'); pos(i.K, 'K'); nonneg(i.T, 'T'); nonneg(i.sigma, 'σ'); finite(i.r, 'r'); finite(i.q, 'q');
}

/** Generalised Black–Scholes–Merton with dividend yield q. Handles T = 0 and σ = 0 by their limits. */
export function bsm(i: BsInput): Greeks {
  validate(i);
  const { S, K, T, r, q, sigma, type } = i;
  const dq = Math.exp(-q * T), dr = Math.exp(-r * T);
  const w = type === 'call' ? 1 : -1;
  if (T === 0 || sigma === 0) {
    // Deterministic limit: forward F = S e^{(r−q)T}; value = e^{−rT}·max(w(F−K),0)
    const F = S * Math.exp((r - q) * T);
    const itm = w * (F - K) > 0;
    const price = dr * Math.max(w * (F - K), 0);
    return { price, delta: itm ? w * dq : 0, gamma: 0, vegaPerPoint: 0, thetaPerYear: itm ? (T === 0 ? 0 : w * (q * S * dq - r * K * dr)) : 0, thetaPerDay: itm && T > 0 ? (w * (q * S * dq - r * K * dr)) / 365 : 0, rhoPerPoint: itm ? (w * K * T * dr) / 100 : 0, d1: null, d2: null };
  }
  const sq = sigma * Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r - q + 0.5 * sigma * sigma) * T) / sq;
  const d2 = d1 - sq;
  const price = w * (S * dq * N(w * d1) - K * dr * N(w * d2));
  const delta = w * dq * N(w * d1);
  const gamma = (dq * phi(d1)) / (S * sq);
  const vega = S * dq * phi(d1) * Math.sqrt(T);
  const theta = (-S * dq * phi(d1) * sigma) / (2 * Math.sqrt(T)) - w * r * K * dr * N(w * d2) + w * q * S * dq * N(w * d1);
  const rho = w * K * T * dr * N(w * d2);
  return { price, delta, gamma, vegaPerPoint: vega / 100, thetaPerYear: theta, thetaPerDay: theta / 365, rhoPerPoint: rho / 100, d1, d2 };
}

/** Black-76 on a futures/forward price F (European; discounting at r). */
export function black76(F: number, K: number, T: number, r: number, sigma: number, type: OptType): Greeks {
  const g = bsm({ S: F, K, T, r, q: r, sigma, type });
  return g; // BSM with q = r is exactly Black-76: S·e^{−rT}N(d1) − K·e^{−rT}N(d2)
}

/** No-arbitrage bounds for a European option price. */
export function priceBounds(i: Omit<BsInput, 'sigma'>): { lo: number; hi: number } {
  const dq = Math.exp(-i.q * i.T), dr = Math.exp(-i.r * i.T);
  return i.type === 'call' ? { lo: Math.max(i.S * dq - i.K * dr, 0), hi: i.S * dq } : { lo: Math.max(i.K * dr - i.S * dq, 0), hi: i.K * dr };
}

/** Implied volatility: Newton with safeguarded bisection on [1e-6, 5]. Rejects prices outside no-arbitrage bounds. */
export function impliedVol(price: number, i: Omit<BsInput, 'sigma'>): { sigma: number; iterations: number } {
  finite(price, 'price');
  pos(i.T, 'T');
  const { lo, hi } = priceBounds(i);
  req(price > lo + 1e-12 && price < hi - 1e-12, 'iv-bounds', `Price ${price.toFixed(6)} is outside the no-arbitrage range (${lo.toFixed(6)}, ${hi.toFixed(6)}) — no implied volatility exists.`, `Fiyat ${price.toFixed(6)} arbitrajsız aralığın (${lo.toFixed(6)}, ${hi.toFixed(6)}) dışında — zımni volatilite yok.`);
  let a = 1e-6, b = 5, s = 0.25;
  for (let k = 1; k <= 100; k++) {
    const g = bsm({ ...i, sigma: s });
    const diff = g.price - price;
    if (Math.abs(diff) < 1e-10) return { sigma: s, iterations: k };
    if (diff > 0) b = s; else a = s;
    const vega = g.vegaPerPoint * 100;
    let next = vega > 1e-12 ? s - diff / vega : NaN;
    if (!(next > a && next < b)) next = (a + b) / 2;
    s = next;
  }
  return { sigma: s, iterations: 100 };
}

/** Cox–Ross–Rubinstein tree. American exercise checked at every node. */
export function crr(i: BsInput & { steps: number; american: boolean }): { price: number; earlyExercisePremium: number } {
  validate(i);
  pos(i.T, 'T'); pos(i.sigma, 'σ');
  const n = Math.max(1, Math.min(5000, Math.round(i.steps)));
  const dt = i.T / n, u = Math.exp(i.sigma * Math.sqrt(dt)), d = 1 / u;
  const p = (Math.exp((i.r - i.q) * dt) - d) / (u - d);
  req(p > 0 && p < 1, 'crr-p', 'Risk-neutral probability outside (0,1): use more steps or check r, q, σ.', 'Risk-nötr olasılık (0,1) dışında: adım sayısını artırın veya r, q, σ’yı kontrol edin.');
  const disc = Math.exp(-i.r * dt);
  const w = i.type === 'call' ? 1 : -1;
  const solve = (american: boolean) => {
    const v = new Float64Array(n + 1);
    for (let j = 0; j <= n; j++) v[j] = Math.max(w * (i.S * Math.pow(u, j) * Math.pow(d, n - j) - i.K), 0);
    for (let step = n - 1; step >= 0; step--) {
      for (let j = 0; j <= step; j++) {
        const cont = disc * (p * v[j + 1] + (1 - p) * v[j]);
        v[j] = american ? Math.max(cont, w * (i.S * Math.pow(u, j) * Math.pow(d, step - j) - i.K)) : cont;
      }
    }
    return v[0];
  };
  const eu = solve(false);
  const price = i.american ? solve(true) : eu;
  return { price, earlyExercisePremium: price - eu };
}

/** Seeded Monte Carlo for a European option under GBM; antithetic variates optional. */
export function monteCarloEuropean(i: BsInput & { paths: number; seed: number; antithetic: boolean }) {
  validate(i);
  pos(i.T, 'T');
  const n = Math.max(100, Math.min(2_000_000, Math.round(i.paths)));
  const rng = new Rng(i.seed);
  const drift = (i.r - i.q - 0.5 * i.sigma * i.sigma) * i.T, vol = i.sigma * Math.sqrt(i.T), disc = Math.exp(-i.r * i.T);
  const w = i.type === 'call' ? 1 : -1;
  let sum = 0, sum2 = 0;
  const conv: { n: number; est: number }[] = [];
  const pairs = i.antithetic ? Math.floor(n / 2) : n;
  for (let k = 1; k <= pairs; k++) {
    const z = rng.normal();
    let x = disc * Math.max(w * (i.S * Math.exp(drift + vol * z) - i.K), 0);
    if (i.antithetic) x = 0.5 * (x + disc * Math.max(w * (i.S * Math.exp(drift - vol * z) - i.K), 0));
    sum += x; sum2 += x * x;
    if ((k & (k - 1)) === 0 || k === pairs) conv.push({ n: i.antithetic ? 2 * k : k, est: sum / k });
  }
  const m = sum / pairs;
  const se = Math.sqrt(Math.max(0, sum2 / pairs - m * m) / (pairs - 1));
  return { price: m, stdError: se, ci95: [m - 1.959964 * se, m + 1.959964 * se] as [number, number], samples: pairs * (i.antithetic ? 2 : 1), convergence: conv };
}

// ------------------------------------------------------------------ multi-leg strategies

export interface Leg { kind: OptType | 'stock'; side: 1 | -1; K: number; premium: number; qty: number; days: number; iv: number }
export interface StrategyInput { legs: Leg[]; S: number; r: number; q: number; multiplier: number }

/** P&L of the whole position when the EARLIEST expiry arrives; longer-dated legs are valued with BSM at their own IV. */
export function strategyPnL(s: StrategyInput, STraw: number): number {
  const ST = Math.max(STraw, 1e-9); // S → 0 limit (BSM needs S > 0)
  const t0 = Math.min(...s.legs.filter((l) => l.kind !== 'stock').map((l) => l.days), Infinity);
  let pnl = 0;
  for (const l of s.legs) {
    const sign = l.side * l.qty * s.multiplier;
    if (l.kind === 'stock') { pnl += sign * (ST - l.premium); continue; }
    const remain = Math.max(0, l.days - (Number.isFinite(t0) ? t0 : 0)) / 365;
    const value = remain > 0 ? bsm({ S: ST, K: l.K, T: remain, r: s.r, q: s.q, sigma: l.iv, type: l.kind }).price : Math.max((l.kind === 'call' ? 1 : -1) * (ST - l.K), 0);
    pnl += sign * (value - l.premium);
  }
  return pnl;
}

export function analyseStrategy(s: StrategyInput) {
  req(s.legs.length > 0, 'legs', 'Add at least one leg.', 'En az bir bacak ekleyin.');
  pos(s.S, 'S'); pos(s.multiplier, 'multiplier');
  for (const l of s.legs) { if (l.kind !== 'stock') { pos(l.K, 'K'); pos(l.days, 'days'); nonneg(l.iv, 'IV'); } nonneg(l.premium, 'premium'); pos(l.qty, 'qty'); }
  const expiries = [...new Set(s.legs.filter((l) => l.kind !== 'stock').map((l) => l.days))];
  const singleExpiry = expiries.length <= 1;
  const netPremium = s.legs.reduce((a, l) => a + (l.kind === 'stock' ? 0 : -l.side * l.premium * l.qty * s.multiplier), 0); // + = credit received
  const strikes = s.legs.filter((l) => l.kind !== 'stock').map((l) => l.K);
  const hiS = Math.max(s.S, ...strikes) * 2.5;
  const grid: number[] = [];
  for (let k = 0; k <= 600; k++) grid.push((hiS * k) / 600);
  for (const K of strikes) grid.push(K);
  grid.sort((a, b) => a - b);
  const pts = grid.map((x) => ({ S: x, pnl: strategyPnL(s, x) }));
  // breakevens by sign change + bisection
  const be: number[] = [];
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k];
    if (a.pnl === 0) be.push(a.S);
    else if (a.pnl * b.pnl < 0) {
      let lo = a.S, hi = b.S;
      for (let it = 0; it < 60; it++) { const m = (lo + hi) / 2; if (strategyPnL(s, lo) * strategyPnL(s, m) <= 0) hi = m; else lo = m; }
      be.push((lo + hi) / 2);
    }
  }
  // asymptotic slope as S → ∞ (calls + stock); finite value at S = 0
  const slopeInf = s.legs.reduce((a, l) => a + (l.kind === 'put' ? 0 : l.side * l.qty * s.multiplier), 0);
  const vals = pts.map((p) => p.pnl);
  const maxProfit = slopeInf > 1e-12 ? Infinity : Math.max(...vals);
  const maxLoss = slopeInf < -1e-12 ? -Infinity : Math.min(...vals);
  const greeks = s.legs.reduce((g, l) => {
    const m = l.side * l.qty * s.multiplier;
    if (l.kind === 'stock') return { ...g, delta: g.delta + m };
    const x = bsm({ S: s.S, K: l.K, T: l.days / 365, r: s.r, q: s.q, sigma: l.iv, type: l.kind });
    return { delta: g.delta + m * x.delta, gamma: g.gamma + m * x.gamma, vegaPerPoint: g.vegaPerPoint + m * x.vegaPerPoint, thetaPerDay: g.thetaPerDay + m * x.thetaPerDay, rhoPerPoint: g.rhoPerPoint + m * x.rhoPerPoint, value: g.value + m * x.price };
  }, { delta: 0, gamma: 0, vegaPerPoint: 0, thetaPerDay: 0, rhoPerPoint: 0, value: 0 });
  return { singleExpiry, evaluatedAtDays: singleExpiry ? expiries[0] ?? 0 : Math.min(...expiries), netPremium, breakevens: be.filter((x, k, arr) => k === 0 || Math.abs(x - arr[k - 1]) > 1e-6), maxProfit, maxLoss, curve: pts.filter((_, k) => k % 3 === 0), greeks };
}

export type StrategyId = 'long-call' | 'short-call' | 'long-put' | 'short-put' | 'covered-call' | 'protective-put' | 'bull-call' | 'bear-call' | 'bull-put' | 'bear-put' | 'straddle' | 'strangle' | 'butterfly' | 'condor' | 'iron-condor' | 'calendar' | 'diagonal' | 'ratio' | 'collar' | 'risk-reversal';
/** Template legs around spot S (strikes rounded to `step`); premiums are BSM values at the given IV — the user can overwrite them. */
export function strategyTemplate(id: StrategyId, S: number, iv: number, r: number, q: number, days = 30, step = 1): Leg[] {
  const k = (m: number) => Math.max(step, Math.round((S * m) / step) * step);
  const L = (kind: Leg['kind'], side: 1 | -1, K: number, d = days, qty = 1): Leg => ({ kind, side, K, qty, days: d, iv, premium: kind === 'stock' ? S : bsm({ S, K, T: d / 365, r, q, sigma: iv, type: kind }).price });
  switch (id) {
    case 'long-call': return [L('call', 1, k(1))];
    case 'short-call': return [L('call', -1, k(1))];
    case 'long-put': return [L('put', 1, k(1))];
    case 'short-put': return [L('put', -1, k(1))];
    case 'covered-call': return [L('stock', 1, 0), L('call', -1, k(1.05))];
    case 'protective-put': return [L('stock', 1, 0), L('put', 1, k(0.95))];
    case 'bull-call': return [L('call', 1, k(1)), L('call', -1, k(1.05))];
    case 'bear-call': return [L('call', -1, k(1)), L('call', 1, k(1.05))];
    case 'bull-put': return [L('put', -1, k(1)), L('put', 1, k(0.95))];
    case 'bear-put': return [L('put', 1, k(1)), L('put', -1, k(0.95))];
    case 'straddle': return [L('call', 1, k(1)), L('put', 1, k(1))];
    case 'strangle': return [L('call', 1, k(1.05)), L('put', 1, k(0.95))];
    case 'butterfly': return [L('call', 1, k(0.95)), L('call', -1, k(1), days, 2), L('call', 1, k(1.05))];
    case 'condor': return [L('call', 1, k(0.9)), L('call', -1, k(0.95)), L('call', -1, k(1.05)), L('call', 1, k(1.1))];
    case 'iron-condor': return [L('put', 1, k(0.9)), L('put', -1, k(0.95)), L('call', -1, k(1.05)), L('call', 1, k(1.1))];
    case 'calendar': return [L('call', -1, k(1), days), L('call', 1, k(1), days * 2)];
    case 'diagonal': return [L('call', -1, k(1.05), days), L('call', 1, k(1), days * 2)];
    case 'ratio': return [L('call', 1, k(1)), L('call', -1, k(1.05), days, 2)];
    case 'collar': return [L('stock', 1, 0), L('put', 1, k(0.95)), L('call', -1, k(1.05))];
    case 'risk-reversal': return [L('put', -1, k(0.95)), L('call', 1, k(1.05))];
  }
  return fail('strategy', 'Unknown strategy.', 'Bilinmeyen strateji.');
}

// ------------------------------------------------------------------ delta hedging

export interface HedgeSimInput { S0: number; K: number; T: number; r: number; q: number; sigmaImplied: number; sigmaRealized: number; mu: number; steps: number; rehedgeEvery: number; costBpPerTrade: number; position: 1 | -1; type: OptType; seed: number; contracts: number }
/**
 * Sells/buys one option at implied vol and delta-hedges discretely along one simulated GBM path
 * with realised vol. Reports option P&L, hedge P&L, financing, costs, total. A model exercise:
 * discrete hedging, vol mismatch and costs leave residual risk — hedging does not remove all risk.
 */
export function deltaHedgeSim(i: HedgeSimInput) {
  pos(i.S0, 'S₀'); pos(i.K, 'K'); pos(i.T, 'T'); pos(i.sigmaImplied, 'σ implied'); pos(i.sigmaRealized, 'σ realised');
  const steps = Math.max(1, Math.min(2000, Math.round(i.steps)));
  const every = Math.max(1, Math.round(i.rehedgeEvery));
  const dt = i.T / steps, rng = new Rng(i.seed), n = i.contracts * i.position;
  let S = i.S0;
  const g0 = bsm({ S, K: i.K, T: i.T, r: i.r, q: i.q, sigma: i.sigmaImplied, type: i.type });
  const optionPremium = g0.price * n; // paid if long (n>0), received if short
  let shares = -n * g0.delta;
  let cash = -optionPremium - shares * S;
  let costs = Math.abs(shares * S) * (i.costBpPerTrade / 1e4);
  cash -= costs;
  let financing = 0, hedgeTrades = 1;
  const path = [{ t: 0, S, shares, delta: g0.delta }];
  for (let k = 1; k <= steps; k++) {
    const z = rng.normal();
    const interest = cash * (Math.exp(i.r * dt) - 1);
    financing += interest; cash += interest;
    cash += shares * S * (Math.exp(i.q * dt) - 1); // dividend yield on held shares
    S *= Math.exp((i.mu - i.q - 0.5 * i.sigmaRealized ** 2) * dt + i.sigmaRealized * Math.sqrt(dt) * z);
    const tLeft = i.T - k * dt;
    if (k % every === 0 && k < steps) {
      const d = bsm({ S, K: i.K, T: tLeft, r: i.r, q: i.q, sigma: i.sigmaImplied, type: i.type }).delta;
      const target = -n * d, trade = target - shares;
      const c = Math.abs(trade * S) * (i.costBpPerTrade / 1e4);
      cash -= trade * S + c; costs += c; shares = target; hedgeTrades++;
      path.push({ t: k * dt, S, shares, delta: d });
    }
  }
  const payoff = Math.max((i.type === 'call' ? 1 : -1) * (S - i.K), 0) * n;
  const hedgeLiquidation = shares * S;
  const total = cash + payoff + hedgeLiquidation;
  return { ST: S, optionPnL: payoff - optionPremium, hedgePnL: total - (payoff - optionPremium) - financing + costs, financing, costs, total, hedgeTrades, path, initialPrice: g0.price };
}
