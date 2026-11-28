/**
 * Index mathematics and basket replication.
 * Index weights at one date do not determine future index changes on their own: corporate actions,
 * rebalancing, free-float/capping updates and divisor changes all matter. This module states which inputs it uses.
 */
import { nonneg, pos, prob, req } from './core';
import { isSymmetric, type Mat } from './quant';

export interface Constituent { ticker: string; price: number; shares: number; freeFloat: number; capFactor: number; fx: number }
export type IndexMethod = 'price' | 'cap' | 'float-cap' | 'equal';

export function validateConstituents(cs: Constituent[]) {
  req(cs.length > 0, 'empty', 'Add at least one constituent.', 'En az bir bileşen ekleyin.');
  const seen = new Set<string>();
  for (const c of cs) {
    req(!!c.ticker.trim(), 'ticker', 'Every constituent needs a ticker.', 'Her bileşenin bir kodu olmalı.');
    req(!seen.has(c.ticker), 'dup', `Duplicate ticker ${c.ticker}.`, `Tekrarlanan kod ${c.ticker}.`);
    seen.add(c.ticker);
    pos(c.price, `${c.ticker} price`); nonneg(c.shares, `${c.ticker} shares`); prob(c.freeFloat, `${c.ticker} free float`); prob(c.capFactor, `${c.ticker} capping factor`); pos(c.fx, `${c.ticker} FX`);
  }
}

/** Index "market value" per constituent under each methodology (before dividing by the divisor). */
export function contributions(cs: Constituent[], m: IndexMethod, units?: number[]): number[] {
  validateConstituents(cs);
  switch (m) {
    case 'price': return cs.map((c) => c.price * c.fx);
    case 'cap': return cs.map((c) => c.price * c.shares * c.fx);
    case 'float-cap': return cs.map((c) => c.price * c.shares * c.freeFloat * c.capFactor * c.fx);
    case 'equal':
      req(!!units && units.length === cs.length, 'units', 'Equal-weight needs the units fixed at the last rebalance.', 'Eşit ağırlık, son yeniden dengelemede sabitlenen birimleri gerektirir.');
      return cs.map((c, i) => units![i] * c.price * c.fx);
  }
}
export function indexLevel(cs: Constituent[], m: IndexMethod, divisor: number, units?: number[]) {
  pos(divisor, 'divisor');
  const mv = contributions(cs, m, units);
  const total = mv.reduce((a, b) => a + b, 0);
  return { level: total / divisor, marketValue: total, weights: mv.map((x) => x / total) };
}
/** Units for an equal-weight rebalance that keeps the current level: each name gets level·divisor/n of value. */
export function equalWeightUnits(cs: Constituent[], level: number, divisor: number): number[] {
  pos(level, 'level'); pos(divisor, 'divisor');
  return cs.map((c) => (level * divisor) / cs.length / (c.price * c.fx));
}
/** Divisor change that keeps the index level continuous across a corporate action / composition change: D' = D·MV_after/MV_before. */
export function adjustDivisor(divisor: number, mvBefore: number, mvAfter: number) {
  pos(divisor, 'divisor'); pos(mvBefore, 'MV before'); pos(mvAfter, 'MV after');
  return divisor * (mvAfter / mvBefore);
}
/** Divisor that makes the index equal to a chosen base level. */
export const divisorForLevel = (marketValue: number, baseLevel: number) => (pos(baseLevel, 'base level'), pos(marketValue, 'market value') / baseLevel);

// ------------------------------------------------------------------ basket replication
export type Rounding = 'floor' | 'nearest' | 'largest-remainder';
export interface BasketLine { ticker: string; weight: number; price: number; lot: number }
export interface BasketRow { ticker: string; targetNotional: number; targetShares: number; shares: number; notional: number; realizedWeight: number; deviation: number }

export function replicate(lines: BasketLine[], targetNotional: number, rounding: Rounding, cov?: Mat) {
  pos(targetNotional, 'target notional');
  req(lines.length > 0, 'empty', 'Add constituents.', 'Bileşen ekleyin.');
  lines.forEach((l) => { nonneg(l.weight, `${l.ticker} weight`); pos(l.price, `${l.ticker} price`); pos(l.lot, `${l.ticker} lot`); });
  const wsum = lines.reduce((a, l) => a + l.weight, 0);
  req(Math.abs(wsum - 1) < 1e-6, 'weights', `Weights sum to ${(wsum * 100).toFixed(4)}%, not 100%.`, `Ağırlıklar toplamı %${(wsum * 100).toFixed(4)}, %100 değil.`);
  const target = lines.map((l) => (l.weight * targetNotional) / l.price);
  let shares = lines.map((l, i) => {
    const lots = target[i] / l.lot;
    return (rounding === 'nearest' ? Math.round(lots) : Math.floor(lots)) * l.lot;
  });
  if (rounding === 'largest-remainder') {
    // Spend residual cash one lot at a time on the most under-weight names that still fit the budget.
    for (let guard = 0; guard < 100000; guard++) {
      const spent = shares.reduce((a, s, i) => a + s * lines[i].price, 0);
      const cash = targetNotional - spent;
      const cand = lines.map((l, i) => ({ i, gap: l.weight * targetNotional - shares[i] * l.price, cost: l.lot * l.price })).filter((c) => c.cost <= cash + 1e-9 && c.gap > 0).sort((a, b) => b.gap - a.gap);
      if (!cand.length) break;
      shares = shares.map((s, i) => (i === cand[0].i ? s + lines[i].lot : s));
    }
  }
  const notional = shares.map((s, i) => s * lines[i].price);
  const invested = notional.reduce((a, b) => a + b, 0);
  const rows: BasketRow[] = lines.map((l, i) => ({ ticker: l.ticker, targetNotional: l.weight * targetNotional, targetShares: target[i], shares: shares[i], notional: notional[i], realizedWeight: invested > 0 ? notional[i] / invested : 0, deviation: (invested > 0 ? notional[i] / invested : 0) - l.weight }));
  const active = rows.map((r) => r.deviation);
  let trackingError: number | null = null;
  if (cov) {
    req(cov.length === lines.length && isSymmetric(cov), 'cov', 'Covariance must be a symmetric matrix matching the basket.', 'Kovaryans sepetle eşleşen simetrik bir matris olmalı.');
    trackingError = Math.sqrt(Math.max(0, active.reduce((a, x, i) => a + x * cov[i].reduce((s, c, j) => s + c * active[j], 0), 0)));
  }
  return { rows, invested, residualCash: targetNotional - invested, activeShare: active.reduce((a, x) => a + Math.abs(x), 0) / 2, trackingError };
}

/** Basket bid/ask expressed in index points: buying uses asks, selling uses bids (units × price / divisor). */
export function basketTwoWay(lines: { units: number; bid: number; ask: number; fx?: number }[], divisor: number) {
  pos(divisor, 'divisor');
  let bid = 0, ask = 0;
  for (const l of lines) { req(l.ask >= l.bid && l.bid > 0, 'crossed', 'Every constituent needs bid ≤ ask.', 'Her bileşende alış ≤ satış olmalı.'); bid += (l.units * l.bid * (l.fx ?? 1)) / divisor; ask += (l.units * l.ask * (l.fx ?? 1)) / divisor; }
  return { bid, ask };
}
