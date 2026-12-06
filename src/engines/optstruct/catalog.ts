/**
 * Catalogue of option structures covered by Cohen, "The Bible of Options Strategies" (2005) and Overby,
 * "The Options Playbook" (2nd ed., 2009). Each entry lists its legs; strikes are labelled A < B < C < D and
 * placed relative to the at-the-money strike in steps. All analysis (payoff, max profit/loss, breakevens,
 * greeks) is computed from the legs — nothing here is a hand-typed number.
 */
export type Kind = 'call' | 'put' | 'stock';
export interface LegSpec {
  kind: Kind;
  side: 1 | -1;
  qty: number; // contracts; a stock leg of qty 1 = 100 shares for each 1-contract option leg
  k?: 0 | 1 | 2 | 3; // strike label A..D (options only)
  far?: boolean; // longer expiry (time spreads)
}
export type Family = 'basic' | 'income' | 'vertical' | 'volatility' | 'sideways' | 'leveraged' | 'synthetic' | 'stock' | 'time' | 'butterfly' | 'condor' | 'ladder';
export interface StructDef {
  id: string;
  name: string; // English name as used in the books
  aka?: string[];
  family: Family;
  legs: LegSpec[];
  /** offsets of strikes A..D from the ATM strike, in strike steps */
  off: number[];
  /** which book sections cover it */
  cohen?: string; // e.g. "1.1"
  overby?: number; // play number
  view: 'bullish' | 'bearish' | 'neutral' | 'volatile' | 'directional' | 'any';
}

const L = (kind: Kind, side: 1 | -1, k?: 0 | 1 | 2 | 3, qty = 1, far = false): LegSpec => ({ kind, side, qty, k, far });
const S = (side: 1 | -1, qty = 1): LegSpec => ({ kind: 'stock', side, qty });
const C = (side: 1 | -1, k: 0 | 1 | 2 | 3, qty = 1, far = false) => L('call', side, k, qty, far);
const P = (side: 1 | -1, k: 0 | 1 | 2 | 3, qty = 1, far = false) => L('put', side, k, qty, far);

export const STRUCTS: StructDef[] = [
  // ---------------------------------------------------------------- the four basics
  { id: 'long-call', name: 'Long Call', family: 'basic', legs: [C(1, 0)], off: [0], cohen: '1.1', overby: 1, view: 'bullish' },
  { id: 'short-call', name: 'Short (Naked) Call', aka: ['Short Call'], family: 'basic', legs: [C(-1, 0)], off: [1], cohen: '1.2', overby: 3, view: 'bearish' },
  { id: 'long-put', name: 'Long Put', family: 'basic', legs: [P(1, 0)], off: [0], cohen: '1.3', overby: 2, view: 'bearish' },
  { id: 'short-put', name: 'Short (Naked) Put', aka: ['Short Put'], family: 'basic', legs: [P(-1, 0)], off: [-1], cohen: '1.4', overby: 4, view: 'bullish' },
  { id: 'cash-secured-put', name: 'Cash-Secured Put', family: 'income', legs: [P(-1, 0)], off: [-1], overby: 5, view: 'bullish' },
  // ---------------------------------------------------------------- with stock
  { id: 'covered-call', name: 'Covered Call', aka: ['Buy-Write'], family: 'income', legs: [S(1), C(-1, 0)], off: [1], cohen: '2.1', overby: 6, view: 'bullish' },
  { id: 'protective-put', name: 'Protective Put', aka: ['Synthetic Call (Cohen)', 'Married Put'], family: 'stock', legs: [S(1), P(1, 0)], off: [0], cohen: '7.2', overby: 7, view: 'bullish' },
  { id: 'collar', name: 'Collar', family: 'stock', legs: [S(1), P(1, 0), C(-1, 1)], off: [-1, 1], cohen: '7.1', overby: 8, view: 'bullish' },
  { id: 'covered-put', name: 'Covered Put', aka: ['Married Put (Cohen 2.13)'], family: 'income', legs: [S(-1), P(-1, 0)], off: [-1], cohen: '2.13', view: 'bearish' },
  { id: 'covered-short-straddle', name: 'Covered Short Straddle', family: 'income', legs: [S(1), P(-1, 0), C(-1, 0)], off: [0], cohen: '2.7', view: 'bullish' },
  { id: 'covered-short-strangle', name: 'Covered Short Strangle', family: 'income', legs: [S(1), P(-1, 0), C(-1, 1)], off: [-1, 1], cohen: '2.8', view: 'bullish' },
  { id: 'synthetic-put', name: 'Synthetic Put', family: 'synthetic', legs: [S(-1), C(1, 0)], off: [0], cohen: '7.3', view: 'bearish' },
  { id: 'long-call-synthetic-straddle', name: 'Long Call Synthetic Straddle', family: 'synthetic', legs: [S(-1), C(1, 0, 2)], off: [0], cohen: '7.4', view: 'volatile' },
  { id: 'long-put-synthetic-straddle', name: 'Long Put Synthetic Straddle', family: 'synthetic', legs: [S(1), P(1, 0, 2)], off: [0], cohen: '7.5', view: 'volatile' },
  { id: 'short-call-synthetic-straddle', name: 'Short Call Synthetic Straddle', family: 'synthetic', legs: [S(1), C(-1, 0, 2)], off: [0], cohen: '7.6', view: 'neutral' },
  { id: 'short-put-synthetic-straddle', name: 'Short Put Synthetic Straddle', family: 'synthetic', legs: [S(-1), P(-1, 0, 2)], off: [0], cohen: '7.7', view: 'neutral' },
  // ---------------------------------------------------------------- verticals
  { id: 'bull-call-spread', name: 'Bull Call Spread', aka: ['Long Call Spread'], family: 'vertical', legs: [C(1, 0), C(-1, 1)], off: [0, 1], cohen: '3.1', overby: 10, view: 'bullish' },
  { id: 'bear-put-spread', name: 'Bear Put Spread', aka: ['Long Put Spread'], family: 'vertical', legs: [P(-1, 0), P(1, 1)], off: [-1, 0], cohen: '3.2', overby: 11, view: 'bearish' },
  { id: 'bear-call-spread', name: 'Bear Call Spread', aka: ['Short Call Spread'], family: 'vertical', legs: [C(-1, 0), C(1, 1)], off: [1, 2], cohen: '2.4', overby: 12, view: 'bearish' },
  { id: 'bull-put-spread', name: 'Bull Put Spread', aka: ['Short Put Spread'], family: 'vertical', legs: [P(1, 0), P(-1, 1)], off: [-2, -1], cohen: '2.3', overby: 13, view: 'bullish' },
  // ---------------------------------------------------------------- ladders (Cohen 3.5–3.8)
  { id: 'bull-call-ladder', name: 'Bull Call Ladder', aka: ['Call Christmas Tree'], family: 'ladder', legs: [C(1, 0), C(-1, 1), C(-1, 2)], off: [0, 1, 2], cohen: '3.5', view: 'neutral' },
  { id: 'bull-put-ladder', name: 'Bull Put Ladder', family: 'ladder', legs: [P(1, 0), P(1, 1), P(-1, 2)], off: [-2, -1, 0], cohen: '3.6', view: 'volatile' },
  { id: 'bear-call-ladder', name: 'Bear Call Ladder', family: 'ladder', legs: [C(-1, 0), C(1, 1), C(1, 2)], off: [0, 1, 2], cohen: '3.7', view: 'volatile' },
  { id: 'bear-put-ladder', name: 'Bear Put Ladder', aka: ['Put Christmas Tree'], family: 'ladder', legs: [P(-1, 0), P(-1, 1), P(1, 2)], off: [-2, -1, 0], cohen: '3.8', view: 'neutral' },
  // ---------------------------------------------------------------- volatility
  { id: 'long-straddle', name: 'Long Straddle', aka: ['Straddle'], family: 'volatility', legs: [P(1, 0), C(1, 0)], off: [0], cohen: '4.1', overby: 14, view: 'volatile' },
  { id: 'short-straddle', name: 'Short Straddle', family: 'sideways', legs: [P(-1, 0), C(-1, 0)], off: [0], cohen: '5.1', overby: 15, view: 'neutral' },
  { id: 'long-strangle', name: 'Long Strangle', aka: ['Strangle'], family: 'volatility', legs: [P(1, 0), C(1, 1)], off: [-1, 1], cohen: '4.2', overby: 16, view: 'volatile' },
  { id: 'short-strangle', name: 'Short Strangle', family: 'sideways', legs: [P(-1, 0), C(-1, 1)], off: [-1, 1], cohen: '5.2', overby: 17, view: 'neutral' },
  { id: 'strip', name: 'Strip', family: 'volatility', legs: [P(1, 0, 2), C(1, 0)], off: [0], cohen: '4.3', view: 'volatile' },
  { id: 'strap', name: 'Strap', family: 'volatility', legs: [P(1, 0), C(1, 0, 2)], off: [0], cohen: '4.4', view: 'volatile' },
  { id: 'long-guts', name: 'Guts', aka: ['Long Guts'], family: 'volatility', legs: [C(1, 0), P(1, 1)], off: [-1, 1], cohen: '4.5', view: 'volatile' },
  { id: 'short-guts', name: 'Short Guts', family: 'sideways', legs: [C(-1, 0), P(-1, 1)], off: [-1, 1], cohen: '5.3', view: 'neutral' },
  // ---------------------------------------------------------------- butterflies
  { id: 'long-call-butterfly', name: 'Long Call Butterfly', aka: ['Long Butterfly Spread w/ Calls'], family: 'butterfly', legs: [C(1, 0), C(-1, 1, 2), C(1, 2)], off: [-1, 0, 1], cohen: '5.4', overby: 28, view: 'neutral' },
  { id: 'long-put-butterfly', name: 'Long Put Butterfly', aka: ['Long Butterfly Spread w/ Puts'], family: 'butterfly', legs: [P(1, 0), P(-1, 1, 2), P(1, 2)], off: [-1, 0, 1], cohen: '5.5', overby: 29, view: 'neutral' },
  { id: 'short-call-butterfly', name: 'Short Call Butterfly', family: 'butterfly', legs: [C(-1, 0), C(1, 1, 2), C(-1, 2)], off: [-1, 0, 1], cohen: '4.6', view: 'volatile' },
  { id: 'short-put-butterfly', name: 'Short Put Butterfly', family: 'butterfly', legs: [P(-1, 0), P(1, 1, 2), P(-1, 2)], off: [-1, 0, 1], cohen: '4.7', view: 'volatile' },
  { id: 'long-iron-butterfly', name: 'Long Iron Butterfly', aka: ['Iron Butterfly (Overby)'], family: 'butterfly', legs: [P(1, 0), P(-1, 1), C(-1, 1), C(1, 2)], off: [-1, 0, 1], cohen: '2.5', overby: 30, view: 'neutral' },
  { id: 'short-iron-butterfly', name: 'Short Iron Butterfly', family: 'butterfly', legs: [P(-1, 0), P(1, 1), C(1, 1), C(-1, 2)], off: [-1, 0, 1], cohen: '4.10', view: 'volatile' },
  { id: 'modified-call-butterfly', name: 'Modified Call Butterfly', family: 'butterfly', legs: [C(1, 0), C(-1, 1, 2), C(1, 2)], off: [-2, 0, 1], cohen: '5.8', view: 'bullish' },
  { id: 'modified-put-butterfly', name: 'Modified Put Butterfly', family: 'butterfly', legs: [P(1, 0), P(-1, 1, 2), P(1, 2)], off: [-2, 0, 1], cohen: '5.9', view: 'bullish' },
  { id: 'skip-strike-call-butterfly', name: 'Skip Strike Butterfly w/ Calls', aka: ['Broken-Wing Butterfly (calls)'], family: 'butterfly', legs: [C(1, 0), C(-1, 1, 2), C(1, 3)], off: [0, 1, 2, 3], overby: 31, view: 'bullish' },
  { id: 'skip-strike-put-butterfly', name: 'Skip Strike Butterfly w/ Puts', aka: ['Broken-Wing Butterfly (puts)'], family: 'butterfly', legs: [P(1, 0), P(-1, 2, 2), P(1, 3)], off: [-3, -2, -1, 0], overby: 32, view: 'bearish' },
  { id: 'inverse-skip-call-butterfly', name: 'Inverse Skip Strike Butterfly w/ Calls', family: 'butterfly', legs: [C(-1, 0), C(1, 1, 2), C(-1, 3)], off: [0, 1, 2, 3], overby: 33, view: 'volatile' },
  { id: 'inverse-skip-put-butterfly', name: 'Inverse Skip Strike Butterfly w/ Puts', family: 'butterfly', legs: [P(-1, 0), P(1, 2, 2), P(-1, 3)], off: [-3, -2, -1, 0], overby: 34, view: 'volatile' },
  { id: 'christmas-tree-call-butterfly', name: 'Christmas Tree Butterfly w/ Calls', family: 'butterfly', legs: [C(1, 0), C(-1, 2, 3), C(1, 3, 2)], off: [0, 1, 2, 3], overby: 35, view: 'bullish' },
  { id: 'christmas-tree-put-butterfly', name: 'Christmas Tree Butterfly w/ Puts', family: 'butterfly', legs: [P(1, 3), P(-1, 1, 3), P(1, 0, 2)], off: [-3, -2, -1, 0], overby: 36, view: 'bearish' },
  // ---------------------------------------------------------------- condors
  { id: 'long-call-condor', name: 'Long Call Condor', aka: ['Long Condor Spread w/ Calls'], family: 'condor', legs: [C(1, 0), C(-1, 1), C(-1, 2), C(1, 3)], off: [-2, -1, 1, 2], cohen: '5.6', overby: 37, view: 'neutral' },
  { id: 'long-put-condor', name: 'Long Put Condor', aka: ['Long Condor Spread w/ Puts'], family: 'condor', legs: [P(1, 0), P(-1, 1), P(-1, 2), P(1, 3)], off: [-2, -1, 1, 2], cohen: '5.7', overby: 38, view: 'neutral' },
  { id: 'short-call-condor', name: 'Short Call Condor', family: 'condor', legs: [C(-1, 0), C(1, 1), C(1, 2), C(-1, 3)], off: [-2, -1, 1, 2], cohen: '4.8', view: 'volatile' },
  { id: 'short-put-condor', name: 'Short Put Condor', family: 'condor', legs: [P(-1, 0), P(1, 1), P(1, 2), P(-1, 3)], off: [-2, -1, 1, 2], cohen: '4.9', view: 'volatile' },
  { id: 'long-iron-condor', name: 'Long Iron Condor', aka: ['Iron Condor (Overby)'], family: 'condor', legs: [P(1, 0), P(-1, 1), C(-1, 2), C(1, 3)], off: [-2, -1, 1, 2], cohen: '2.6', overby: 39, view: 'neutral' },
  { id: 'short-iron-condor', name: 'Short Iron Condor', family: 'condor', legs: [P(-1, 0), P(1, 1), C(1, 2), C(-1, 3)], off: [-2, -1, 1, 2], cohen: '4.11', view: 'volatile' },
  // ---------------------------------------------------------------- ratios / backspreads
  { id: 'ratio-call-spread', name: 'Ratio Call Spread', aka: ['Front Spread w/ Calls'], family: 'leveraged', legs: [C(1, 0), C(-1, 1, 2)], off: [0, 1], cohen: '6.3', overby: 20, view: 'neutral' },
  { id: 'ratio-put-spread', name: 'Ratio Put Spread', aka: ['Front Spread w/ Puts'], family: 'leveraged', legs: [P(-1, 0, 2), P(1, 1)], off: [-1, 0], cohen: '6.4', overby: 21, view: 'neutral' },
  { id: 'call-ratio-backspread', name: 'Call Ratio Backspread', aka: ['Back Spread w/ Calls'], family: 'leveraged', legs: [C(-1, 0), C(1, 1, 2)], off: [0, 1], cohen: '6.1', overby: 22, view: 'bullish' },
  { id: 'put-ratio-backspread', name: 'Put Ratio Backspread', aka: ['Back Spread w/ Puts'], family: 'leveraged', legs: [P(1, 0, 2), P(-1, 1)], off: [-1, 0], cohen: '6.2', overby: 23, view: 'bearish' },
  // ---------------------------------------------------------------- synthetics / combos / box
  { id: 'long-synthetic-future', name: 'Long Synthetic Future', aka: ['Long Combination (Overby)', 'Synthetic Long Stock'], family: 'synthetic', legs: [P(-1, 0), C(1, 0)], off: [0], cohen: '7.8', overby: 18, view: 'bullish' },
  { id: 'short-synthetic-future', name: 'Short Synthetic Future', aka: ['Short Combination (Overby)', 'Synthetic Short Stock'], family: 'synthetic', legs: [P(1, 0), C(-1, 0)], off: [0], cohen: '7.9', overby: 19, view: 'bearish' },
  { id: 'long-combo', name: 'Long Combo', aka: ['Risk Reversal (bullish)'], family: 'synthetic', legs: [P(-1, 0), C(1, 1)], off: [-1, 1], cohen: '7.10', view: 'bullish' },
  { id: 'short-combo', name: 'Short Combo', aka: ['Risk Reversal (bearish)'], family: 'synthetic', legs: [P(1, 0), C(-1, 1)], off: [-1, 1], cohen: '7.11', view: 'bearish' },
  { id: 'long-box', name: 'Long Box', family: 'synthetic', legs: [P(-1, 0), C(1, 0), P(1, 1), C(-1, 1)], off: [-1, 1], cohen: '7.12', view: 'any' },
  // ---------------------------------------------------------------- time spreads
  { id: 'calendar-call', name: 'Calendar Call', aka: ['Long Calendar Spread w/ Calls'], family: 'time', legs: [C(-1, 0), C(1, 0, 1, true)], off: [0], cohen: '2.9', overby: 24, view: 'neutral' },
  { id: 'calendar-put', name: 'Calendar Put', aka: ['Long Calendar Spread w/ Puts'], family: 'time', legs: [P(-1, 0), P(1, 0, 1, true)], off: [0], cohen: '2.11', overby: 25, view: 'neutral' },
  { id: 'diagonal-call', name: 'Diagonal Call (Cohen)', aka: ['Deep ITM long-dated call, short OTM near call'], family: 'time', legs: [C(1, 0, 1, true), C(-1, 1)], off: [-2, 1], cohen: '2.10', view: 'bullish' },
  { id: 'diagonal-call-otm', name: 'Diagonal Spread w/ Calls (Overby)', family: 'time', legs: [C(-1, 0), C(1, 1, 1, true)], off: [1, 2], overby: 26, view: 'neutral' },
  { id: 'diagonal-put', name: 'Diagonal Put (Cohen)', family: 'time', legs: [P(-1, 0), P(1, 1, 1, true)], off: [-1, 0], cohen: '2.12', view: 'bearish' },
  { id: 'diagonal-put-otm', name: 'Diagonal Spread w/ Puts (Overby)', family: 'time', legs: [P(1, 0, 1, true), P(-1, 1)], off: [-2, -1], overby: 27, view: 'neutral' },
  { id: 'fig-leaf', name: 'Fig Leaf', aka: ['Leveraged covered call'], family: 'time', legs: [C(1, 0, 1, true), C(-1, 1)], off: [-2, 1], overby: 9, view: 'bullish' },
  { id: 'double-diagonal', name: 'Double Diagonal', family: 'time', legs: [P(1, 0, 1, true), P(-1, 1), C(-1, 2), C(1, 3, 1, true)], off: [-2, -1, 1, 2], overby: 40, view: 'neutral' },
];

export const STRUCT_BY_ID: Record<string, StructDef> = Object.fromEntries(STRUCTS.map((s) => [s.id, s]));
export const isTimeSpread = (s: StructDef) => s.legs.some((l) => l.far);
export const FAMILY_NAME: Record<Family, [string, string]> = {
  basic: ['The four basics', 'Dört temel strateji'],
  income: ['Income strategies', 'Gelir stratejileri'],
  stock: ['Stock + options', 'Hisse + opsiyon'],
  vertical: ['Vertical spreads', 'Dikey spreadler'],
  ladder: ['Ladders', 'Merdivenler'],
  volatility: ['Volatility (long)', 'Volatilite (uzun)'],
  sideways: ['Sideways (short volatility)', 'Yatay (kısa volatilite)'],
  butterfly: ['Butterflies', 'Kelebekler'],
  condor: ['Condors', 'Kondorlar'],
  leveraged: ['Ratios and backspreads', 'Oranlı spreadler ve backspreadler'],
  synthetic: ['Synthetics, combos and box', 'Sentetikler, kombolar ve kutu'],
  time: ['Calendars and diagonals', 'Takvim ve diyagonal spreadler'],
};
