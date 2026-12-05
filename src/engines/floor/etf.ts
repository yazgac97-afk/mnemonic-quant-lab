/**
 * ETF creation / redemption arbitrage (original design). A creation unit is a basket of component shares
 * plus a cash amount; the authorised participant can create ETF shares (deliver the basket, pay a fee)
 * or redeem them (receive the basket, pay a fee). All prices are in cents (integers) so answers are exact.
 */
import { Rng } from '../../core/rng';
import { L, Lf, type L as LT } from '../../i18n/core';

export interface Component { sym: string; qty: number; bid: number; ask: number; usd?: boolean }
export interface EtfCase {
  unit: number; // ETF shares per creation unit
  comps: Component[];
  cash: number; // cash component per unit, cents (TRY)
  fee: number; // creation / redemption fee per unit, cents
  etfBid: number; etfAsk: number; // cents per ETF share
  fx?: { bid: number; ask: number }; // USDTRY in 1/10000, for USD components (level 5+)
}
export type EtfAction = 'create' | 'redeem' | 'none';

const SYMS = ['ALFA', 'BETA', 'GAMA', 'DELT', 'EPSI', 'ZETA'];

export interface EtfLevel { level: number; comps: number; fx: boolean; note: LT }
export const ETF_LEVELS: EtfLevel[] = [
  { level: 1, comps: 2, fx: false, note: L('2 components', '2 bileşen') },
  { level: 2, comps: 3, fx: false, note: L('3 components', '3 bileşen') },
  { level: 3, comps: 3, fx: false, note: L('3 components, thinner edges', '3 bileşen, ince avantaj') },
  { level: 4, comps: 4, fx: false, note: L('4 components', '4 bileşen') },
  { level: 5, comps: 3, fx: true, note: L('one component in USD (USDTRY bid / ask)', 'bir bileşen USD (USDTRY alış / satış)') },
  { level: 6, comps: 4, fx: true, note: L('4 components, one in USD', '4 bileşen, biri USD') },
];

/** TRY cents of component value when SELLING (bids) or BUYING (asks); USD legs converted at the right FX side */
export function basketValue(c: EtfCase, side: 'bid' | 'ask'): number {
  let v = 0;
  for (const x of c.comps) {
    const px = side === 'bid' ? x.bid : x.ask;
    if (x.usd && c.fx) {
      const fx = side === 'bid' ? c.fx.bid : c.fx.ask; // sell USD proceeds at the FX bid, buy USD at the FX ask
      v += Math.round((x.qty * px * fx) / 10000);
    } else v += x.qty * px;
  }
  return v;
}

/** profit in cents per creation unit for each route */
export function etfProfits(c: EtfCase): { create: number; redeem: number } {
  const create = c.unit * c.etfBid - (basketValue(c, 'ask') + c.cash + c.fee); // buy basket, deliver, sell ETF
  const redeem = basketValue(c, 'bid') + c.cash - c.fee - c.unit * c.etfAsk; // buy ETF, redeem, sell basket
  return { create, redeem };
}
export function etfAnswer(c: EtfCase): { action: EtfAction; profit: number } {
  const p = etfProfits(c);
  if (p.create > 0) return { action: 'create', profit: p.create };
  if (p.redeem > 0) return { action: 'redeem', profit: p.redeem };
  return { action: 'none', profit: 0 };
}

export function makeEtf(level: number, seed = Rng.freshSeed()): EtfCase {
  const cfg = ETF_LEVELS[Math.max(0, Math.min(ETF_LEVELS.length - 1, level - 1))];
  const rng = new Rng(seed);
  for (let attempt = 0; attempt < 200; attempt++) {
    const unit = rng.pick([10, 20, 25, 50, 100]);
    const fx = cfg.fx ? (() => { const mid = rng.int(320000, 420000); const h = rng.pick([20, 50, 100]); return { bid: mid - h, ask: mid + h }; })() : undefined;
    const comps: Component[] = Array.from({ length: cfg.comps }, (_, i) => {
      const usd = !!fx && i === cfg.comps - 1;
      const mid = usd ? rng.int(20, 90) * 100 : rng.int(10, 250) * 10;
      const h = usd ? rng.pick([1, 2, 5]) : rng.pick([5, 10, 20]);
      return { sym: SYMS[i], qty: rng.int(1, 8) * (usd ? 1 : 5), bid: mid - h, ask: mid + h, usd };
    });
    const cash = rng.int(0, 50) * 100;
    const fee = rng.pick([500, 1000, 2000, 2500]);
    const midBasket = (basketValue({ unit, comps, cash, fee, etfBid: 0, etfAsk: 0, fx }, 'bid') + basketValue({ unit, comps, cash, fee, etfBid: 0, etfAsk: 0, fx }, 'ask')) / 2 + cash;
    const nav = midBasket / unit;
    // mispricing: sometimes none, sometimes rich (create), sometimes cheap (redeem)
    const kind = rng.pick(['create', 'redeem', 'none'] as const);
    const thin = level >= 3 ? 0.4 : 1;
    const shift = kind === 'create' ? nav * rng.pick([0.004, 0.008, 0.015]) * thin * 2 : kind === 'redeem' ? -nav * rng.pick([0.004, 0.008, 0.015]) * thin * 2 : nav * rng.pick([-0.0015, -0.0008, 0.0008, 0.0015]);
    const h = Math.max(1, Math.round(nav * 0.0008));
    const mid = Math.round(nav + shift);
    const c: EtfCase = { unit, comps, cash, fee, etfBid: mid - h, etfAsk: mid + h, fx };
    const a = etfAnswer(c);
    if (a.action === kind && (kind === 'none' || a.profit >= 100)) return c;
  }
  throw new Error('makeEtf: no case');
}

export const cents = (v: number) => (v / 100).toFixed(2);
export const fx4 = (v: number) => (v / 10000).toFixed(4);

/** parse a TRY amount typed by the user into cents (accepts comma or dot decimals) */
export function parseCents(raw: string): number | null {
  const s = raw.trim().replace(/\s/g, '').replace(',', '.');
  if (!/^-?\d+(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(parseFloat(s) * 100);
}

export const ETF_HOW = Lf(
  'Create: buy the basket at the asks, pay cash + fee, sell the ETF shares at the bid. Redeem: buy the ETF shares at the ask, redeem, sell the basket at the bids, receive cash, pay the fee.',
  'Yaratma: sepeti satış fiyatlarından alın, nakit + ücret ödeyin, ETF paylarını alış fiyatından satın. İtfa: ETF paylarını satış fiyatından alın, itfa edin, sepeti alış fiyatlarından satın, nakdi alın, ücreti ödeyin.',
);
