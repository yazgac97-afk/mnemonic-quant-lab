import type { CohenNote } from './types';

/** Cohen ch. 6 — leveraged strategies (ratio backspreads & ratio spreads), paraphrased. */
export const COHEN_6: Record<string, CohenNote> = {
  'call-ratio-backspread': {
    profile: 'Advanced · Bullish (aggressively) · Long volatility · Risk capped · Reward uncapped · Capital gain',
    md: `### Idea
Sell fewer lower-strike calls and buy more higher-strike calls, all with the same expiry, typically in a **2:1 or 3:2** ratio (bought : sold).
- You are always a net buyer, so the upside is unlimited and accelerating.
- The sold calls fund most of the purchase. You can often do it for nothing or even a small **credit**, and the risk is capped.
- **Worst case: the stock goes nowhere.** A sharp fall is fine, or at least better than no move. Rising volatility helps.

### How to put it on
1. Sell one or two lower-strike calls.
2. Buy two or three higher-strike calls with the same expiry, in a 2:1 or 3:2 ratio.

- Aim for zero cost or a small credit.
- **Enter** in an uptrend, with support.
- **Exit:** if the stock falls through your stop, unwind everything. In any case, close at least one month before expiry.

### Context
- **Outlook:** aggressively bullish; volatility rising and an explosive move up.
- **Why:** a cheap or free bullish bet with limited risk.
- **Net position:** ideally a credit or zero cost.
  - Max risk = (strike width × number of short calls) − credit (or + debit).
  - Reward: unlimited.
- **Time decay:** harmful. You need a big move, so give it time: six months or more.
- **Strikes:** the lower one about ATM; the upper one or two strikes higher. Use tools to optimise.

### Risk profile (with $n_s$ short and $n_l$ long calls)
- Max risk $= n_s (B-A) - \\text{credit}$, reached at $S_T = B$.
- Breakeven down $= A + \\tfrac{\\text{credit}}{n_s}$. It exists only if there is a credit.
- Breakeven up $= B + \\dfrac{n_s(B-A) - \\text{credit}}{n_l - n_s}$.
- Cohen notes that the formulas differ between 2:1 and 3:2.

### Pros and cons
- **Pros:** cheap to put on; capped risk (especially if the stock moves violently); unlimited, highly leveraged upside.
- **Cons:** more risk if the stock doesn't move; complicated for intermediate traders.

### The book's two versions
- **2:1** (sell one 25 call at 4.90, buy two 30 calls at 2.50):
  - debit 0.10, so there is no lower breakeven;
  - max risk 5.10 at 30;
  - upper breakeven 35.10.
- **3:2** (sell two at 4.90, buy three at 2.50):
  - credit 2.30;
  - max risk 7.70;
  - breakevens 26.15 and 37.70.
- Cohen would choose the **2:1** "without a shadow of doubt": it costs only 0.10, risks less and has a lower breakeven.
- In practice, try several ITM, ATM and OTM strike combinations and compare their **upper breakevens** and **maximum risks**.`,
    ex: { S: 27.65, K: [25, 30], prem: [4.9, 2.5], note: 'ABCD at $27.65 on 25 May 2004; sell one Jan 2005 25 call at 4.90, buy two Jan 2005 30 calls at 2.50 (2:1). Book also shows 3:2: sell two, buy three.', days: 241 },
  },
  'put-ratio-backspread': {
    profile: 'Advanced · Bearish (aggressively) · Long volatility · Risk capped · Reward uncapped (to zero) · Capital gain',
    md: `### Idea
The mirror of the call backspread: **buy more lower-strike puts than you sell higher-strike puts**, 2:1 or 3:2, with one expiry.
- Accelerating profit on a sharp fall; rising volatility helps.
- The worst case is no movement. A sharp rally is fine, or at least better than nothing.
- It can often be done for zero cost or a small credit, with capped risk.

### How to put it on
1. Buy two or three lower-strike puts.
2. Sell one or two higher-strike puts with the same expiry.

- Aim for zero cost or a small credit.
- **Enter** in a downtrend, with resistance.
- **Exit:** if the stock rises through your stop, unwind everything. Close at least one month before expiry.

### Context
- **Outlook:** aggressively bearish, explosive.
- **Net position:** ideally a credit or zero cost.
  - Max risk = (width × number of short puts) − credit.
  - Reward: uncapped until the stock reaches zero.
- **Time decay:** harmful. Six months or more.
- **Strikes:** the upper one about ATM; the lower one or two strikes below.

### Risk profile (with $n_l$ long and $n_s$ short puts)
- Max risk $= n_s(B-A) - \\text{credit}$, reached at $S_T = A$.
- Breakeven down $= A - \\dfrac{n_s(B-A) - \\text{credit}}{n_l - n_s}$.
- Breakeven up $= B - \\tfrac{\\text{credit}}{n_s}$, only if there is a credit.
- Max reward is reached at $S_T = 0$.

### Pros and cons
- **Pros:** cheap; capped risk; unlimited, leveraged downside profit.
- **Cons:** more risk if the stock doesn't move; complicated.

### The book's two versions
- **2:1** (buy two 25 puts at 2.15, sell one 30 put at 4.20):
  - debit 0.10, so there is no upper breakeven;
  - max risk 5.10;
  - lower breakeven and max reward both 19.90.
- **3:2** (buy three at 2.15, sell two at 4.20):
  - credit 1.95;
  - max risk 8.05;
  - lower breakeven 16.95; upper breakeven $30 - 0.975 \\approx 29.03$.
- Again Cohen picks the 2:1: cheaper, less risk and a better breakeven. Compare the **lower breakevens** and **maximum risks** across strike choices.`,
    ex: { S: 27.98, K: [25, 30], prem: [2.15, 4.2], note: 'ABCD at $27.98 on 25 May 2004; buy two Jan 2005 25 puts at 2.15, sell one Jan 2005 30 put at 4.20 (2:1). Book also shows 3:2.', days: 241 },
  },
  'ratio-call-spread': {
    profile: 'Expert · Bearish (neutral-to-bearish) · Short volatility · Risk uncapped · Reward capped · Income',
    md: `### Idea
The opposite of the call backspread: you are **net short** calls.
1. Buy one or two lower-strike calls.
2. Sell two or three higher-strike calls (1:2 or 2:3).

- The risk is unlimited and the reward limited, so Cohen calls it **undesirable**: "you'd be better off trading one of the long butterflies."
- Rising volatility hurts. The best case is that the stock doesn't move.

### How to put it on
1. Buy one or two lower-strike calls.
2. Sell two or three higher-strike calls with the same expiry.

- Aim for a credit.
- **Enter** in a downtrend, with resistance.
- **Exit:** if the stock rises through your stop, unwind everything. Close at least one month before expiry.

### Context
- **Outlook:** neutral to bearish; falling volatility and a range-bound stock.
- **Why:** a credit trade that keeps the stock below the upper breakeven.
- **Net position:** ideally a credit.
  - Max risk: unlimited.
  - Max reward = (width × number of long calls) + credit.
- **Time decay:** helps. Keep the exposure short, about a month or less, because the risk is unlimited.
- **Strikes:** the lower one ITM (at or below the stock); the upper one about ATM, one or two strikes higher.

### Risk profile (with $n_l$ long and $n_s$ short calls)
- Max reward $= n_l(B-A) + \\text{credit}$, at $S_T = B$.
- Breakeven down $= A + \\tfrac{\\text{debit}}{n_l}$, only if there is a debit.
- Breakeven up $= B + \\dfrac{\\text{max reward}}{n_s - n_l}$.

### Pros and cons
- **Pros:** raises a credit; profits in a range.
- **Cons:** unlimited risk if the stock rises; more risk if the stock moves; complicated.

### The book's two versions
- **1:2** (buy one 25 call at 3.11, sell two 27.50 calls at 1.52): about a 0.07 debit.
- **2:3** (buy two, sell three): debit 1.66.
  - Lower breakeven $25 + 0.83 = 25.83$.
  - Upper breakeven = 27.50 + max reward.
- Cohen: neither is an attractive trade.`,
    ex: { S: 27.65, K: [25, 27.5], prem: [3.11, 1.52], note: 'ABCD at $27.65 on 25 May 2004; buy one Jun 2004 25 call at 3.11, sell two Jun 2004 27.50 calls at 1.52 (1:2). Book also shows 2:3.', days: 24 },
  },
  'ratio-put-spread': {
    profile: 'Expert · Bullish (neutral-to-bullish) · Short volatility · Risk uncapped (to zero) · Reward capped · Income',
    md: `### Idea
The opposite of the put backspread: **net short** puts.
1. Sell two or three lower-strike puts.
2. Buy one or two higher-strike puts (1:2 or 2:3).

- The risk is open-ended down to zero and the reward limited.
- Cohen calls it undesirable; a long butterfly is better.
- Rising volatility hurts; the best case is no movement.

### How to put it on
1. Sell two or three lower-strike puts.
2. Buy one or two higher-strike puts with the same expiry.

- Aim for a credit.
- **Enter** in an uptrend, with support.
- **Exit:** if the stock falls through your stop, unwind everything, or at least buy back the short puts. Close at least one month before expiry.

### Context
- **Outlook:** neutral to bullish; falling volatility and a range.
- **Why:** a credit trade that keeps the stock at or above the upper breakeven.
- **Net position:** ideally a credit.
  - Max risk is effectively unlimited (to zero).
  - Max reward = (width × number of long puts) + credit.
- **Time decay:** helps. About a month or less.
- **Strikes:** the lower one about ATM; the upper one or two strikes higher.

### Risk profile (with $n_l$ long and $n_s$ short puts)
- Max reward $= n_l(B-A) + \\text{credit}$, at $S_T = A$.
- Breakeven up $= B - \\tfrac{\\text{debit}}{n_l}$, if there is a debit.
- Breakeven down $= A - \\dfrac{\\text{max reward}}{n_s - n_l}$.
- Max risk = the loss at $S_T = 0$.

### Pros and cons
- **Pros:** raises a credit; profits in a range.
- **Cons:** large risk if the stock collapses; more risk if it moves; complicated.

### The book's two versions
- **2:1** (sell two 25 puts at 0.42, buy one 27.50 put at 1.33): debit 0.49.
  - Upper breakeven 27.01; max reward 2.01 at 25.
- **3:2** (sell three, buy two): debit 1.40.
  - Upper breakeven $27.50 - 0.70 = 26.80$.
- Cohen: neither is attractive.
- (Cohen's printed formulas for the lower breakeven and max risk are muddled. The engine computes them exactly from the payoff.)`,
    ex: { S: 27.65, K: [25, 27.5], prem: [0.42, 1.33], note: 'ABCD at $27.65 on 25 May 2004; sell two Jun 2004 25 puts at 0.42, buy one Jun 2004 27.50 put at 1.33 (2:1). Book also shows 3:2.', days: 24 },
  },
};

/** Cohen ch. 7 introduction — synthetic strategies. */
export const COHEN_7_INTRO = `### What a synthetic is
A position built from *other* instruments to copy the payoff of a stock, a futures contract or another option strategy.
- Options alone can recreate the underlying (synthetic futures).
- Stock plus options can recreate a straddle.
- Other combinations can recreate a long call or long put.
- Synthetics often appear when you **repair** an existing trade by adding or removing a leg.

### Cohen's advice
- You can build almost any risk profile, but that beauty is mostly academic.
- Trade **"within yourself"**: keep the live trade simple and do your intellectual stretching outside market hours.
- Use tools for the arithmetic and focus on whether the risk profile fits your plan.
- Many of these trades have significant **tax** consequences; involve your accountant.

### What the chapter covers
1. **Collar:** long stock + long put + short higher call. It is like a long-dated covered call with downside insurance, the call financing the put. When volatility is high and sentiment bullish you can sometimes build a **risk-free** collar, setting aside the cash tied up in the stock.
2. **Synthetic call and synthetic put.**
3. **Four synthetic straddles:** long and short versions, built with calls or with puts.
4. **Long and short synthetic futures**, plus the **combos** that vary them.
5. **Long box.**`;
