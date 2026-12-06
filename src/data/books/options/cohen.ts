import type { CohenNote } from './types';
import { COHEN_1 } from './cohen1';
import { COHEN_2, COHEN_2_INTRO } from './cohen2';
import { COHEN_2B, COHEN_3_INTRO } from './cohen2b';
import { COHEN_3, COHEN_4_INTRO } from './cohen3';
import { COHEN_4, COHEN_4B, COHEN_5_INTRO } from './cohen4';
import { COHEN_5, COHEN_6_INTRO } from './cohen5';
import { COHEN_6, COHEN_7_INTRO } from './cohen6';
import { COHEN_7, COHEN_8_TAX } from './cohen7';

export const COHEN_NOTES: Record<string, CohenNote> = {
  ...COHEN_1, ...COHEN_2, ...COHEN_2B, ...COHEN_3, ...COHEN_4, ...COHEN_4B, ...COHEN_5, ...COHEN_6, ...COHEN_7,
};

/** Cohen's preface, "How to use this book" and chapter-1 introduction (paraphrased). */
export const COHEN_INTRO = `### Why options
Cohen lists what options let you do:
- **Control more for less.** One contract covers 100 shares.
  - Example: stock at \\$26.20, call at \\$2.60. One contract costs $100 \\times 2.60 = \\$260$, against \\$2,620 for 100 shares.
  - That is about 10% of the cost to control the same stock until expiry.
- **Leverage.** A low cost basis makes the position far more sensitive to the stock, so percentage returns can be much larger.
- **Income.** Strategies built to pay you regularly.
- **Profit from falling stocks.** Calls and puts let you make money up, down or sideways.
- **Profit from (or hedge) volatility, time decay and other factors.**
- **Reduce or even remove risk.** Rarely it can be eliminated, but then the profit is tiny.

Why don't more people use them? The learning curve is steep at first, though they become more fascinating once you are past it, and there are plenty of simpler-looking investments to choose instead. Cohen's method is **pictures**: once you can see a strategy's risk profile, it clicks.

### How the book labels each strategy
- **Proficiency:** novice, intermediate, advanced, expert.
  - A subjective mix of complexity, risk and desirability.
  - Some simple but dangerous or undesirable trades are put in "expert" to warn people off.
  - Novice strategies suit everyone.
  - Cohen's motto, borrowed from Joe DiNapoli: **losing an opportunity is better than losing capital.**
- **Outlook:** bullish, bearish or direction-neutral.
- **Volatility:** whether the trade wants high or low volatility *after* you enter. A straddle, for example, needs high volatility.
- **Risk:** capped or uncapped.
  - "Capped" can still mean 100% of the outlay, and some option trades can lose *more* than 100%.
  - Uncapped risk isn't automatically bad: a stop loss usually limits it, and the extreme cases (the stock going to zero or "infinity") are rare. Just know about it in advance.
- **Reward:** capped or uncapped. Neither label makes a strategy good or bad.
- **Type:** income (usually short-term) or capital gain. The covered call is the classic monthly income trade.
- **Legs:** one to four, each a long or short call, put or stock.
- Every strategy ends with a real-data example. The stock is renamed "ABCD" so you focus on the structure.

### The seven modules of every strategy
1. **Description:** words, pictures and the steps for each leg.
2. **Context:** outlook, rationale, net position, time decay, holding period, and how to choose the stock and the options.
3. **Risk profile:** max risk, max reward, breakevens.
4. **Greeks:** charts of the sensitivities.
5. **Advantages and disadvantages.**
6. **Exiting the trade:** closing, and cutting losses.
7. **Example.**

### The Greeks as Cohen defines them
- **Delta:** how much the position moves per \\$1 in the stock.
  - Delta 1 moves one-for-one; delta −1 moves inversely.
  - ATM calls are about $+0.5$ and ATM puts about $-0.5$. That is half a dollar per dollar, not half the percentage move.
  - Delta also roughly measures the **chance of finishing ITM**: about 50% ATM, near 100% deep ITM, near 0 far OTM.
  - **Delta-neutral** trading (portfolio delta of zero) profits regardless of direction but is not risk-free. It suits professionals with the best technology.
- **Gamma:** the rate of change of delta, i.e. the position's "acceleration", and an early warning that delta is about to change. Long calls and long puts both have positive gamma.
- **Theta:** sensitivity to time decay. Bought options have negative theta; sold options have positive theta.
- **Vega:** sensitivity to volatility. Volatility helps option owners and hurts writers; vega is positive when long options and negative when short.
- **Rho:** sensitivity to interest rates. It is the least important Greek for stock options.

### General comments
- You should know basic **fundamental analysis** (economies, sectors, company assets, liabilities, revenues and profits) and **technical analysis** (pennants, flags, head and shoulders, support, resistance, Fibonacci retracements).
- An option is derived from the stock, so understand how and why the stock might move.
- The book is a reference to dip into, not to read once.

### Reading a risk profile chart
1. The **y-axis** is profit or loss.
2. The **x-axis** is the underlying price.
3. Draw the **breakeven line** at zero.
4. Draw the **P&L line** of the position.

- **Long stock:** profit above the purchase price. The risk is capped at what you paid (the stock can only go to zero) and the reward is unlimited.
- **Short stock:** the mirror image. Unlimited risk as the stock rises; the maximum reward is the price you shorted at.

### The four basics and the "rule of opposites"
- If time decay hurts the buyer, it must help the seller.
- Decay speeds up sharply in the final month, so:
  - **buy** options with three months or more to run, and don't hold them into the last month;
  - **sell** options with about a month or less to run.

| | Buy a call | Buy a put | Write a call | Write a put |
|---|---|---|---|---|
| View | rise | fall | fall | rise |
| Risk | premium | premium | unlimited | strike − premium |
| Reward | unlimited | strike − premium | premium | premium |

Written options can be combined with another position to limit their risk.

### Boilerplate repeated in every strategy
These lines appear in nearly every strategy; they are stated once here.
- **Stock:** adequate liquidity, preferably an average daily volume above 500,000 shares.
- **Options:** adequate liquidity, with open interest of at least 100, preferably 500.
- **Trade management:** follow the rules in your trading plan. Use the underlying's chart to place your stop loss.
- **Bid/ask spreads** can hurt the quality of a trade.
- **Exiting a spread:** buy back what you sold and sell what you bought. Advanced traders may leg out one side at a time, or move legs up and down as the stock fluctuates to take small profits along the way.
- **Commissions:** include them in every calculation.
- **Contract size:** a US equity contract covers 100 shares; an S&P futures option settles into one futures contract (\\$250 multiplier).`;

export interface CohenChapter { id: string; title: string; intro: string; structs: string[] }
/** Chapter map of the book, used for the "Cohen" reading order. */
export const COHEN_CHAPTERS: CohenChapter[] = [
  { id: 'c0', title: 'How to use the book · Greeks · risk-profile charts', intro: COHEN_INTRO, structs: [] },
  { id: 'c1', title: '1 · The four basic strategies', intro: '', structs: ['long-call', 'short-call', 'long-put', 'short-put'] },
  { id: 'c2', title: '2 · Income strategies', intro: COHEN_2_INTRO, structs: ['covered-call', 'short-put', 'bull-put-spread', 'bear-call-spread', 'long-iron-butterfly', 'long-iron-condor', 'covered-short-straddle', 'covered-short-strangle', 'calendar-call', 'diagonal-call', 'calendar-put', 'diagonal-put', 'covered-put'] },
  { id: 'c3', title: '3 · Vertical spreads & ladders', intro: COHEN_3_INTRO, structs: ['bull-call-spread', 'bear-put-spread', 'bull-put-spread', 'bear-call-spread', 'bull-call-ladder', 'bull-put-ladder', 'bear-call-ladder', 'bear-put-ladder'] },
  { id: 'c4', title: '4 · Volatility strategies', intro: COHEN_4_INTRO, structs: ['long-straddle', 'long-strangle', 'strip', 'strap', 'long-guts', 'short-call-butterfly', 'short-put-butterfly', 'short-call-condor', 'short-put-condor', 'short-iron-butterfly', 'short-iron-condor'] },
  { id: 'c5', title: '5 · Sideways strategies', intro: COHEN_5_INTRO, structs: ['short-straddle', 'short-strangle', 'short-guts', 'long-call-butterfly', 'long-put-butterfly', 'long-call-condor', 'long-put-condor', 'modified-call-butterfly', 'modified-put-butterfly', 'long-iron-butterfly', 'long-iron-condor'] },
  { id: 'c6', title: '6 · Leveraged strategies', intro: COHEN_6_INTRO, structs: ['call-ratio-backspread', 'put-ratio-backspread', 'ratio-call-spread', 'ratio-put-spread'] },
  { id: 'c7', title: '7 · Synthetic strategies', intro: COHEN_7_INTRO, structs: ['collar', 'protective-put', 'synthetic-put', 'long-call-synthetic-straddle', 'long-put-synthetic-straddle', 'short-call-synthetic-straddle', 'short-put-synthetic-straddle', 'long-synthetic-future', 'short-synthetic-future', 'long-combo', 'short-combo', 'long-box'] },
  { id: 'c8', title: '8 · Taxation (US, 2005 — historical)', intro: COHEN_8_TAX, structs: [] },
];
