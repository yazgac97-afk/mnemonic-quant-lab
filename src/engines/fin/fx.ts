/**
 * FX: quotation algebra, covered interest parity, implied yields from executable sides, carry P&L.
 * Pair notation BASE/QUOTE: price = units of QUOTE per 1 unit of BASE (USD/TRY 34.20 = 34.20 TRY per USD).
 */
import { annualize, finite, pos, req, type Annualization } from './core';

export interface TwoWay { bid: number; ask: number }
export function twoWay(q: TwoWay, name = 'quote'): TwoWay {
  pos(q.bid, `${name} bid`);
  pos(q.ask, `${name} ask`);
  req(q.ask >= q.bid, 'crossed', `${name}: ask is below bid (crossed quote).`, `${name}: satış alışın altında (ters kotasyon).`);
  return q;
}
export const mid = (q: TwoWay) => (q.bid + q.ask) / 2;

/** BASE/QUOTE → QUOTE/BASE. Bid and ask swap sides: new bid = 1/ask, new ask = 1/bid. */
export function invert(q: TwoWay): TwoWay {
  twoWay(q);
  return { bid: 1 / q.ask, ask: 1 / q.bid };
}

/**
 * Cross rate A/C from A/B and B/C (chain): bid = bid×bid, ask = ask×ask.
 * If you hold A/B and C/B (common quote currency), A/C = (A/B) ÷ (C/B): bid = bid1/ask2, ask = ask1/bid2.
 */
export function crossChain(ab: TwoWay, bc: TwoWay): TwoWay {
  twoWay(ab, 'A/B');
  twoWay(bc, 'B/C');
  return { bid: ab.bid * bc.bid, ask: ab.ask * bc.ask };
}
export function crossCommonQuote(ab: TwoWay, cb: TwoWay): TwoWay {
  twoWay(ab, 'A/B');
  twoWay(cb, 'C/B');
  return { bid: ab.bid / cb.ask, ask: ab.ask / cb.bid };
}

/** Value of one pip for a position of `baseAmount` units of BASE. */
export function pipValue(baseAmount: number, pipSize: number, spot: number) {
  pos(pipSize, 'pip size');
  pos(spot, 'spot');
  finite(baseAmount, 'amount');
  return { inQuote: baseAmount * pipSize, inBase: (baseAmount * pipSize) / spot };
}

export interface CipInput {
  spot: number;
  rQuote: number; // simple annual rate of the QUOTE currency (decimal)
  rBase: number; // simple annual rate of the BASE currency
  days: number;
  basisQuote: number; // 360 / 365
  basisBase: number;
}
/** F = S·(1 + r_q·d/B_q) / (1 + r_b·d/B_b). */
export function cipForward(i: CipInput): number {
  pos(i.spot, 'spot');
  pos(i.days, 'days');
  const num = 1 + i.rQuote * (i.days / i.basisQuote);
  const den = 1 + i.rBase * (i.days / i.basisBase);
  req(num > 0 && den > 0, 'domain', 'Rates too negative for this tenor (1 + r·T ≤ 0).', 'Bu vade için oranlar fazla negatif (1 + r·T ≤ 0).');
  return (i.spot * num) / den;
}
/** F = S·e^{(r_q − r_b)T} with continuously compounded rates on a common time fraction T. */
export function cipForwardContinuous(spot: number, rQc: number, rBc: number, T: number): number {
  pos(spot, 'spot');
  finite(T, 'T');
  return spot * Math.exp((rQc - rBc) * T);
}
export const forwardPoints = (spot: number, fwd: number, pipFactor: number) => (fwd - spot) * pipFactor;

/** Simple implied QUOTE-currency yield: r_q = [(F/S)(1 + r_b·d/B_b) − 1]·B_q/d. */
export function impliedQuoteYield(spot: number, fwd: number, rBase: number, days: number, basisQuote: number, basisBase: number): number {
  pos(spot, 'spot');
  pos(fwd, 'forward');
  pos(days, 'days');
  return ((fwd / spot) * (1 + rBase * (days / basisBase)) - 1) * (basisQuote / days);
}
/** Simple implied BASE-currency yield: r_b = [(S/F)(1 + r_q·d/B_q) − 1]·B_b/d. */
export function impliedBaseYield(spot: number, fwd: number, rQuote: number, days: number, basisQuote: number, basisBase: number): number {
  pos(spot, 'spot');
  pos(fwd, 'forward');
  pos(days, 'days');
  return ((spot / fwd) * (1 + rQuote * (days / basisQuote)) - 1) * (basisBase / days);
}

export type QuoteSides = 'executable' | 'same-side' | 'mid';
export interface ImpliedFundingInput {
  spot: TwoWay;
  fwd: TwoWay;
  rBaseBid: number; // rate you earn depositing BASE
  rBaseAsk: number; // rate you pay borrowing BASE
  days: number;
  basisQuote: number;
  basisBase: number;
}
export interface ImpliedLeg {
  /** gross TRY-per-TRY growth factor over the period */
  factor: number;
  holdingReturn: number;
  rates: Record<Annualization, number>;
  legs: { spot: 'buy' | 'sell'; spotPx: number; fwd: 'buy' | 'sell'; fwdPx: number; baseRate: number };
}
function implied(spotPx: number, fwdPx: number, rBase: number, i: ImpliedFundingInput, spot: 'buy' | 'sell', fwd: 'buy' | 'sell'): ImpliedLeg {
  const factor = (fwdPx / spotPx) * (1 + rBase * (i.days / i.basisBase));
  const R = factor - 1;
  return {
    factor,
    holdingReturn: R,
    rates: {
      simple: annualize(R, i.days, 'simple', i.basisQuote),
      effective: annualize(R, i.days, 'effective', i.basisQuote),
      continuous: annualize(R, i.days, 'continuous', i.basisQuote),
      daily: annualize(R, i.days, 'daily', i.basisQuote),
    },
    legs: { spot, spotPx, fwd, fwdPx, baseRate: rBase },
  };
}
/**
 * Implied QUOTE-currency rates (e.g. TRY in USD/TRY) through the FX swap.
 *  - executable LEND quote ccy: buy BASE spot at ask, deposit BASE at rBaseBid, sell BASE forward at bid.
 *  - executable BORROW quote ccy: sell BASE spot at bid, borrow BASE at rBaseAsk, buy BASE forward at ask.
 *  - same-side (diagnostic only): bid/bid and ask/ask — NOT achievable rates.
 *  - mid: mid/mid with the mid base rate.
 */
export function impliedQuoteFunding(i: ImpliedFundingInput) {
  twoWay(i.spot, 'spot');
  twoWay(i.fwd, 'forward');
  pos(i.days, 'days');
  req(i.rBaseAsk >= i.rBaseBid, 'crossed', 'Base borrowing rate is below its deposit rate.', 'Baz para borçlanma oranı mevduat oranının altında.');
  const rMid = (i.rBaseBid + i.rBaseAsk) / 2;
  return {
    lend: implied(i.spot.ask, i.fwd.bid, i.rBaseBid, i, 'buy', 'sell'),
    borrow: implied(i.spot.bid, i.fwd.ask, i.rBaseAsk, i, 'sell', 'buy'),
    sameSideBid: implied(i.spot.bid, i.fwd.bid, rMid, i, 'buy', 'sell'),
    sameSideAsk: implied(i.spot.ask, i.fwd.ask, rMid, i, 'buy', 'sell'),
    mid: implied(mid(i.spot), mid(i.fwd), rMid, i, 'buy', 'sell'),
    pointsBid: i.fwd.bid - i.spot.bid,
    pointsAsk: i.fwd.ask - i.spot.ask,
    premium: (mid(i.fwd) - mid(i.spot)) / mid(i.spot),
  };
}

// ------------------------------------------------------------------ carry

export interface CarryInput {
  /** amount of FUNDING currency (BASE, e.g. USD) converted at inception */
  amount: number;
  spot0: number; // BASE/QUOTE at inception (execution side already chosen by the user)
  spotT: number; // at maturity (scenario)
  rInvest: number; // simple rate earned on QUOTE currency
  rFund: number; // simple rate paid on BASE funding
  days: number;
  basisInvest: number;
  basisFund: number;
  /** existing hedge opened at inception */
  hedge0: { ratio: number; fwd: number } | null;
  /** hedge opened or resized later: ratio is the NEW total hedge ratio */
  hedge1: { ratio: number; fwd: number; atDay: number } | null;
  costBp: number; // all-in conversion cost in bp of each converted notional
}
export interface CarryResult {
  quoteAtMaturity: number;
  interestQuote: number;
  components: { label: 'fx' | 'interest' | 'financing' | 'hedge0' | 'hedge1' | 'costs'; value: number }[];
  finalBase: number;
  pnl: number;
  /** maturity spot where P&L = 0 (costs held at their scenario value); null when fully hedged / no positive root */
  breakevenSpot: number | null;
}
/**
 * Long QUOTE-currency carry funded in BASE (e.g. borrow USD, buy TRY, earn TRY rate).
 * P&L in BASE units = FX effect + interest (valued at the maturity rate) − financing + hedge settlements − costs.
 * A hedge sells QUOTE forward (= buys BASE forward) for `ratio` × the QUOTE amount due at maturity.
 * Resizing (hedge1) adds the difference at the new forward; it never rewrites the original hedge.
 */
export function carryPnL(c: CarryInput): CarryResult {
  pos(c.amount, 'amount'); pos(c.spot0, 'spot₀'); pos(c.spotT, 'spot_T'); pos(c.days, 'days');
  const h0 = c.hedge0?.ratio ?? 0;
  const h1 = c.hedge1 ? c.hedge1.ratio : h0;
  req(h0 >= 0 && h0 <= 1 && h1 >= 0 && h1 <= 1, 'ratio', 'Hedge ratios must be between 0% and 100%.', 'Hedge oranları %0 ile %100 arasında olmalı.');
  if (c.hedge0) pos(c.hedge0.fwd, 'forward₀');
  if (c.hedge1) { pos(c.hedge1.fwd, 'forward₁'); req(c.hedge1.atDay > 0 && c.hedge1.atDay < c.days, 'day', 'A later hedge must be added strictly between inception and maturity.', 'Sonradan eklenen hedge başlangıç ile vade arasında olmalı.'); }
  const quote0 = c.amount * c.spot0;
  const quoteT = quote0 * (1 + c.rInvest * (c.days / c.basisInvest));
  const interestQuote = quoteT - quote0;
  const fx = quote0 / c.spotT - c.amount;
  const interest = interestQuote / c.spotT;
  const financing = -c.amount * c.rFund * (c.days / c.basisFund);
  const hedge0v = c.hedge0 ? h0 * quoteT * (1 / c.hedge0.fwd - 1 / c.spotT) : 0;
  const hedge1v = c.hedge1 ? (h1 - h0) * quoteT * (1 / c.hedge1.fwd - 1 / c.spotT) : 0;
  const cost = (c.costBp / 1e4) * (c.amount + quoteT / c.spotT + (c.hedge1 ? Math.abs(h1 - h0) * quoteT / c.hedge1.fwd : 0));
  const pnl = fx + interest + financing + hedge0v + hedge1v - cost;
  // Break-even maturity spot for the unhedged part (solve pnl(S)=0; P&L is monotone in 1/S).
  const unhedged = 1 - h1;
  const fixedPart = -c.amount * (1 + c.rFund * (c.days / c.basisFund)) + (c.hedge0 ? h0 * quoteT / c.hedge0.fwd : 0) + (c.hedge1 ? (h1 - h0) * quoteT / c.hedge1.fwd : 0) - cost;
  const breakevenSpot = unhedged > 1e-12 ? (unhedged * quoteT) / -fixedPart : fixedPart >= 0 ? Infinity : NaN;
  return {
    quoteAtMaturity: quoteT,
    interestQuote,
    components: [
      { label: 'fx', value: fx },
      { label: 'interest', value: interest },
      { label: 'financing', value: financing },
      { label: 'hedge0', value: hedge0v },
      { label: 'hedge1', value: hedge1v },
      { label: 'costs', value: -cost },
    ],
    finalBase: c.amount + pnl,
    pnl,
    breakevenSpot: Number.isFinite(breakevenSpot) && breakevenSpot > 0 ? breakevenSpot : null,
  };
}
