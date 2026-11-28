/**
 * Equity (single-stock / index) futures: carry fair value with discrete dividends, same-side basis
 * diagnostics, executable cash-and-carry in both directions, implied funding, contract economics,
 * maturity schedule (M1/M2/M3) and transaction legs with explicit funding direction.
 *
 * Expiry rule source (Borsa İstanbul VİOP booklets): single-stock futures expire on the last business
 * day of the contract month; index/option contracts move to the previous business day when that day
 * is a half-day because of an official holiday. Holidays/half-days are supplied by the user.
 */
import { addDays, addMonths, annualize, daysBetween, lastBusinessDayOfMonth, nthWeekdayOfMonth, adjust, nonneg, parseDate, pos, req, type Annualization, type ISODate } from './core';
import { twoWay, type TwoWay } from './fx';

export interface Dividend { amount: number; exDate: ISODate; payDate: ISODate }

export interface DivPV { amount: number; exDate: ISODate; payDate: ISODate; included: boolean; tPay: number; df: number; pv: number; fvAtExpiry: number }
/** Dividends with ex-date in (valuation, expiry] belong to the cash holder; discounted from their payment date. */
export function dividendSchedule(divs: Dividend[], valuation: ISODate, expiry: ISODate, rate: number, basis: number): DivPV[] {
  return divs.map((d) => {
    nonneg(d.amount, 'dividend');
    parseDate(d.exDate); parseDate(d.payDate);
    req(d.payDate >= d.exDate, 'div-dates', 'A dividend payment date cannot precede its ex-date.', 'Temettü ödeme tarihi hak kullanım tarihinden önce olamaz.');
    const included = d.exDate > valuation && d.exDate <= expiry;
    const tPay = daysBetween(valuation, d.payDate) / basis;
    const tRemain = daysBetween(d.payDate, expiry) / basis;
    const df = 1 / (1 + rate * tPay);
    return { ...d, included, tPay, df, pv: included ? d.amount * df : 0, fvAtExpiry: included ? d.amount * (1 + rate * Math.max(0, tRemain)) : 0 };
  });
}

export interface CarryFairInput { spot: number; rate: number; days: number; basis: number; pvDividends: number; divYield?: number; continuous?: boolean }
/** F* = (S − PV(D))·(1 + r·d/B)  — or S·e^{(r−q)T} with continuous rate and dividend yield. */
export function fairFuture(i: CarryFairInput): { fair: number; adjustedSpot: number } {
  pos(i.spot, 'spot'); nonneg(i.days, 'days');
  if (i.continuous) {
    const T = i.days / i.basis;
    return { fair: i.spot * Math.exp((i.rate - (i.divYield ?? 0)) * T), adjustedSpot: i.spot * Math.exp(-(i.divYield ?? 0) * T) };
  }
  const adj = i.spot - i.pvDividends;
  req(adj > 0, 'div', 'Present value of dividends exceeds the spot price.', 'Temettülerin bugünkü değeri spot fiyatı aşıyor.');
  return { fair: adj * (1 + i.rate * (i.days / i.basis)), adjustedSpot: adj };
}

export interface ContractSpec { multiplier: number; tickSize: number; contracts: number }
export function contractEconomics(price: number, c: ContractSpec) {
  pos(c.multiplier, 'multiplier'); pos(c.tickSize, 'tick size');
  return { notional: price * c.multiplier * c.contracts, tickValue: c.tickSize * c.multiplier, tickValuePosition: c.tickSize * c.multiplier * Math.abs(c.contracts), shares: c.multiplier * c.contracts };
}

export interface CostSpec {
  spotCommissionBp: number; // of spot notional, per side
  futCommissionBp: number; // of futures notional, per side
  exchangeFeePerContract: number;
  borrowFeeRate: number; // stock-loan fee (annual, simple) for reverse carry
}

export interface ExecInput {
  spot: TwoWay;
  fut: TwoWay;
  days: number;
  basis: number; // 360 / 365
  fundRate: number; // rate you pay to finance a long spot position
  lendRate: number; // rate you earn on short-sale proceeds
  dividends: DivPV[];
  costs: CostSpec;
  multiplier: number;
}

export interface CarryLeg { leg: 'spot' | 'futures' | 'funding' | 'dividend' | 'stockloan'; action: { en: string; tr: string }; price?: number; cashNow: number; cashAtExpiry: number }
export interface CarryResult {
  direction: 'cash-and-carry' | 'reverse';
  legs: CarryLeg[];
  grossPerShare: number;
  costsPerShare: number;
  netPerShare: number;
  netPerContract: number;
  impliedRate: Record<Annualization, number>; // rate earned (c&c) or paid (reverse) through the trade
  breakevenFundingRate: number; // funding rate at which net = 0
  funding: { en: string; tr: string };
}

/**
 * Long basis (cash-and-carry): BUY spot at ask, SELL futures at bid, finance the spot purchase.
 *   You pay cash now and receive the futures price at expiry → economically you LEND cash at the implied rate.
 * Reverse: SELL spot at bid (borrowed stock), BUY futures at ask, invest proceeds.
 *   You receive cash now and pay the futures price at expiry → economically you BORROW cash at the implied rate.
 * Same-side quotes are never used here.
 */
export function executableCarry(i: ExecInput, direction: 'cash-and-carry' | 'reverse'): CarryResult {
  twoWay(i.spot, 'spot'); twoWay(i.fut, 'futures'); pos(i.days, 'days'); pos(i.multiplier, 'multiplier');
  const T = i.days / i.basis;
  const divFV = i.dividends.filter((d) => d.included).reduce((a, d) => a + d.fvAtExpiry, 0);
  const c = i.costs;
  if (direction === 'cash-and-carry') {
    const S = i.spot.ask, F = i.fut.bid;
    const funding = S * i.fundRate * T;
    const gross = F + divFV - S - funding;
    const costs = (c.spotCommissionBp / 1e4) * S + (c.futCommissionBp / 1e4) * F + c.exchangeFeePerContract / i.multiplier;
    const R = (F + divFV) / S - 1;
    const legs: CarryLeg[] = [
      { leg: 'spot', action: { en: 'Buy stock at the spot ASK', tr: 'Hisseyi spot SATIŞ fiyatından al' }, price: S, cashNow: -S, cashAtExpiry: 0 },
      { leg: 'futures', action: { en: 'Sell futures at the futures BID', tr: 'Vadeliyi vadeli ALIŞ fiyatından sat' }, price: F, cashNow: 0, cashAtExpiry: F },
      { leg: 'funding', action: { en: 'Borrow the purchase price at your funding rate (you PAY interest)', tr: 'Alım tutarını fonlama oranınızdan borçlanın (faiz ÖDERSİNİZ)' }, cashNow: S, cashAtExpiry: -S - funding },
      { leg: 'dividend', action: { en: 'Receive dividends with ex-date before expiry', tr: 'Vadeden önce hak kullanımı olan temettüleri alın' }, cashNow: 0, cashAtExpiry: divFV },
    ];
    return {
      direction, legs, grossPerShare: gross, costsPerShare: costs, netPerShare: gross - costs, netPerContract: (gross - costs) * i.multiplier,
      impliedRate: { simple: annualize(R, i.days, 'simple', i.basis), effective: annualize(R, i.days, 'effective', i.basis), continuous: annualize(R, i.days, 'continuous', i.basis), daily: annualize(R, i.days, 'daily', i.basis) },
      breakevenFundingRate: ((F + divFV - costs) / S - 1) / T,
      funding: { en: 'You pay cash today and receive the futures price at expiry: you are a LENDER of cash at the implied rate (receiver of the implied funding rate).', tr: 'Bugün nakit ödersiniz, vadede vadeli fiyatı alırsınız: zımni oranla nakit BORÇ VERENsiniz (zımni fonlama oranının alıcısı).' },
    };
  }
  const S = i.spot.bid, F = i.fut.ask;
  const interest = S * (i.lendRate - c.borrowFeeRate) * T;
  const gross = S + interest - F - divFV;
  const costs = (c.spotCommissionBp / 1e4) * S + (c.futCommissionBp / 1e4) * F + c.exchangeFeePerContract / i.multiplier;
  const R = (F + divFV) / S - 1;
  const legs: CarryLeg[] = [
    { leg: 'stockloan', action: { en: 'Borrow the stock (pay the stock-loan fee)', tr: 'Hisseyi ödünç alın (ödünç ücreti ödersiniz)' }, cashNow: 0, cashAtExpiry: -S * c.borrowFeeRate * T },
    { leg: 'spot', action: { en: 'Sell stock at the spot BID', tr: 'Hisseyi spot ALIŞ fiyatından sat' }, price: S, cashNow: S, cashAtExpiry: 0 },
    { leg: 'funding', action: { en: 'Invest the proceeds at your lending rate (you RECEIVE interest)', tr: 'Satış gelirini borç verme oranınızdan yatırın (faiz ALIRSINIZ)' }, cashNow: -S, cashAtExpiry: S + S * i.lendRate * T },
    { leg: 'futures', action: { en: 'Buy futures at the futures ASK', tr: 'Vadeliyi vadeli SATIŞ fiyatından al' }, price: F, cashNow: 0, cashAtExpiry: -F },
    { leg: 'dividend', action: { en: 'Pay manufactured dividends to the stock lender', tr: 'Hisseyi ödünç verene temettü karşılığını ödeyin' }, cashNow: 0, cashAtExpiry: -divFV },
  ];
  return {
    direction, legs, grossPerShare: gross, costsPerShare: costs, netPerShare: gross - costs, netPerContract: (gross - costs) * i.multiplier,
    impliedRate: { simple: annualize(R, i.days, 'simple', i.basis), effective: annualize(R, i.days, 'effective', i.basis), continuous: annualize(R, i.days, 'continuous', i.basis), daily: annualize(R, i.days, 'daily', i.basis) },
    breakevenFundingRate: ((F + divFV + costs) / S - 1) / T + c.borrowFeeRate,
    funding: { en: 'You receive cash today and pay the futures price at expiry: you are a BORROWER of cash at the implied rate (payer of the implied funding rate).', tr: 'Bugün nakit alırsınız, vadede vadeli fiyatı ödersiniz: zımni oranla nakit BORÇ ALANsınız (zımni fonlama oranının ödeyicisi).' },
  };
}

/** Same-side basis indicators — diagnostic only, never an executable P&L. */
export function sameSideBasis(spot: TwoWay, fut: TwoWay) {
  twoWay(spot, 'spot'); twoWay(fut, 'futures');
  return { bidBid: fut.bid - spot.bid, askAsk: fut.ask - spot.ask, midMid: (fut.bid + fut.ask - spot.bid - spot.ask) / 2, bidBidPct: (fut.bid - spot.bid) / spot.bid, askAskPct: (fut.ask - spot.ask) / spot.ask };
}

// ------------------------------------------------------------------ maturities

export type ExpiryRule = 'last-business-day' | 'third-friday' | 'custom';
export interface Maturity { label: string; month: string; expiry: ISODate; days: number }
/**
 * Contract months M1..Mn from the valuation date. Each maturity is computed for its own month —
 * M2 never reuses M1's date. Half-days (official holiday half sessions) push expiry to the previous business day when `halfDayRule` is on.
 */
export function maturities(valuation: ISODate, rule: ExpiryRule, n: number, holidays: Set<string>, halfDays: Set<string> = new Set(), halfDayRule = true): Maturity[] {
  parseDate(valuation);
  req(rule !== 'custom', 'rule', 'Custom expiries are entered directly.', 'Özel vadeler doğrudan girilir.');
  const expiryFor = (ym: ISODate) => {
    const y = +ym.slice(0, 4), m = +ym.slice(5, 7);
    let e = rule === 'last-business-day' ? lastBusinessDayOfMonth(y, m, holidays) : adjust(nthWeekdayOfMonth(y, m, 5, 3), 'preceding', holidays);
    if (halfDayRule && halfDays.has(e)) e = adjust(addDays(e, -1), 'preceding', holidays);
    return e;
  };
  const out: Maturity[] = [];
  let ym = valuation.slice(0, 7) + '-01';
  while (out.length < n) {
    const e = expiryFor(ym);
    if (e >= valuation) out.push({ label: `M${out.length + 1}`, month: ym.slice(0, 7), expiry: e, days: daysBetween(valuation, e) });
    ym = addMonths(ym, 1);
  }
  return out;
}
