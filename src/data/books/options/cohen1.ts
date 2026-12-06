import type { CohenNote } from './types';

/** Cohen ch. 1 — the four basic strategies (notes paraphrased). */
export const COHEN_1: Record<string, CohenNote> = {
  'long-call': {
    profile: 'Novice · Bullish · Long volatility · Risk capped · Reward uncapped · Capital gain',
    md: `### Idea
Buying a call is usually the first options trade people make after trading shares. A call is a right to buy, so the buyer wants the share price to go up.

Moneyness for a call: **ITM** when $S > K$, **ATM** when $S = K$, **OTM** when $S < K$.

### How to put it on and take it off
- One leg: buy the call. A US equity contract covers 100 shares, so a quoted price of $1.00 costs $100 per contract. An S&P futures option is exercisable into one futures contract and has a multiplier of $250.
- Enter when the trend is up and you can point to a clear support level.
- Exit according to your trading plan. To avoid the steepest time decay, sell before the final month. If the stock breaks your stop, sell the calls.

### Context
- **Outlook:** bullish.
- **Why:** a better percentage return than owning the stock. Give the trade time — at least six months, or one- to two-year LEAPS. Cohen's test for "LEAPS look expensive": divide the price by the months remaining and compare it with short-dated options. The long-dated option is usually cheaper per month.
- **Net position:** debit. Risk is capped at the premium; reward is uncapped.
- **Time decay:** hurts you. A short option is not a bargain: compare a 1-month price with a 12-month price divided by 12.
- **Holding period:** at least three months, preferably longer.
- **Option choice:** the ATM strike, or the ITM strike just below the stock. Buy at least three months out, knowing you will sell before the last month, which leaves at least two months for the move.

### Risk profile
- Max risk $= c$ (the premium).
- Max reward: unlimited.
- Breakeven $= K + c$.

### Greeks
- **Delta** is positive. It rises fastest around the strike, tends to $1$ deep ITM and to $0$ deep OTM.
- **Gamma** is always positive. It is largest where delta changes fastest, near the strike.
- **Theta** is negative: time decay hurts.
- **Vega** is positive: higher volatility raises the value.
- **Rho** is positive: higher rates raise call values.
- The P&L curve accelerates into profit once $S > K$.

### Pros and cons
- **Pros:** cheaper than buying the stock; much more leverage; capped risk with uncapped profit.
- **Cons:** a badly chosen stock, strike or expiry can lose 100%; leverage works against you on adverse moves.

### Exiting
Sell the calls. Place the stop loss using the underlying's chart.`,
    ex: { S: 28.88, K: [27.5], prem: [4.38], note: 'ABCD at $28.88 on 19 Feb 2004; buy the Jan 2005 27.50 call for 4.38.', days: 337 },
  },
  'short-call': {
    profile: 'Advanced · Bearish · Short volatility · Risk uncapped · Reward capped · Income',
    md: `### Idea
Selling a call with no cover is simple to execute but dangerous, which is why Cohen rates it advanced. If the stock rockets, the loss has no ceiling, and brokers only allow experienced traders to do it. The seller wants the opposite of the call buyer: a falling, or at least non-rising, stock.

### How to put it on and take it off
- One leg: sell a call with a strike **above** the current price. Each $1.00 of premium brings in $100 per contract.
- Enter when the trend is down or range-bound and there is a clear resistance level.
- Best case: the option expires worthless and you keep all the premium. If the stock rises through your stop, buy the calls back.
- Decay shrinks the call every day, so with nothing else changing you can buy it back cheaper, unless the stock has risen.

### Context
- **Outlook:** bearish. You are certainly not expecting a rise.
- **Why:** to collect short-term premium while the stock is weak.
- **Net position:** credit. Risk is uncapped; reward is capped at the premium.
- **Time decay:** your friend. Decay is fastest in the last month, so sell options with one month or less to run. Twelve one-month premiums usually add up to more than one 12-month premium. Keeping the expiry short also leaves the buyer as little time as possible to be right, and you as little time as possible to be wrong.
- **Holding period:** one month or less.
- **Option choice:** an OTM strike above the stock, with at most one month to expiry.

### Risk profile
- Max risk: unlimited.
- Max reward $= c$.
- Breakeven $= K + c$.

### Greeks
- **Delta** is negative. It moves fastest around the strike and tends to $-1$ deep ITM and $0$ deep OTM.
- **Gamma** is negative. It is most negative where delta moves fastest and zero deep ITM or OTM.
- **Theta** is positive: decay helps the seller.
- **Vega** is negative: rising volatility inflates the option you are short.
- **Rho** is negative: higher rates hurt.
- Losses accelerate once $S > K$.

### Pros and cons
- **Pros:** profits from falling or sideways stocks; a form of income.
- **Cons:** unlimited risk on a rally; hard to recommend on its own.

### Exiting
Buy the calls back, or let them expire worthless if the stock stays below the strike. Base your stop on the underlying.`,
    ex: { S: 28.2, K: [30], prem: [0.9], note: 'ABCD at $28.20 on 19 Feb 2004; sell the Mar 2004 30.00 call for 0.90.', days: 29 },
  },
  'long-put': {
    profile: 'Novice · Bearish · Long volatility · Risk capped · Reward high (capped at K − p) · Capital gain',
    md: `### Idea
The mirror image of the long call. A put is a right to sell, so buying one is a bearish bet.

Moneyness for a put: **ITM** when $S < K$, **ATM** when $S = K$, **OTM** when $S > K$.

### How to put it on and take it off
- One leg: buy the put ($1.00 quoted costs $100 per contract; the S&P futures option multiplier is $250).
- Enter when the trend is down and there is a clear resistance level.
- Sell before the final month to dodge the steepest decay, or sell if the stock rises through your stop.

### Context
- **Outlook:** bearish.
- **Why:** to beat the return of shorting the stock. Give yourself time: six months or more, or LEAPS. Use the same price-per-month comparison as for the long call.
- **Net position:** debit. Risk is capped at the premium. The reward grows as the stock falls until it hits zero, where the profit is $K - p$.
- **Time decay:** hurts you.
- **Holding period:** at least three months.
- **Option choice:** the ATM strike, or the ITM strike just above the stock, at least three months out.

### Risk profile
- Max risk $= p$.
- Max reward $= K - p$, reached at $S_T = 0$.
- Breakeven $= K - p$.

### Greeks
- **Delta** is negative. It moves fastest around the strike and tends to $-1$ deep ITM and $0$ deep OTM.
- **Gamma** is positive.
- **Theta** is negative.
- **Vega** is positive.
- **Rho** is negative: higher rates make puts cheaper.
- Profit accelerates once $S < K$.

### Pros and cons
- **Pros:** profits from a falling stock; more leverage than shorting; capped risk.
- **Cons:** a bad choice of stock, strike or expiry can lose 100%; leverage cuts both ways.

### Exiting
Sell the puts. Place the stop using the underlying.`,
    ex: { S: 28.88, K: [30], prem: [4.38], note: 'ABCD at $28.88 on 19 Feb 2004; buy the Jan 2005 30.00 put for 4.38.', days: 337 },
  },
  'short-put': {
    profile: 'Intermediate · Bullish · Short volatility · Risk "capped" at K − p · Reward capped · Income',
    md: `### Idea
A simple short-term income trade. By selling a put you sell someone the right to put the stock to you, so if the stock falls you may be assigned and have to buy it. Cohen's rule: only sell OTM puts, on stocks you would be happy to own at that lower strike.

Is the risk limited? It equals the strike minus the premium. Some call that unlimited, some limited. Cohen's compromise is "unlimited until the stock reaches zero".

### How to put it on and take it off
- One leg: sell a put with a strike **below** the current price.
- Enter when the trend is up or sideways and there is a clear support level.
- Ideally it expires worthless and you keep the premium. If the stock breaks your stop, buy the put back. Decay cheapens the put every day unless the stock falls.

### Context
- **Outlook:** bullish, or at least sideways.
- **Why:** short-term income while the stock is strong. If you are assigned, your effective purchase price is lowered by the premium.
- **Net position:** credit. Max risk is $K - p$, which Cohen calls high risk. Reward is capped at the premium.
- **Time decay:** helps you, so sell in the final month. Twelve one-month premiums beat one 12-month premium.
- **Holding period:** one month or less.
- **Option choice:** an OTM (lower) strike, with at most one month to run.

### Risk profile
- Max risk $= K - p$.
- Max reward $= p$.
- Breakeven $= K - p$.

### Greeks
- **Delta** is positive. It falls to zero once the stock is above the strike and max profit is locked in.
- **Gamma** is negative, most negative ATM.
- **Theta** is positive.
- **Vega** is negative.
- **Rho** is positive: higher rates help.
- Losses accelerate once $S < K$.

### Pros and cons
- **Pros:** regular income from rising or flat stocks; a way to buy the stock below today's price, since assignment happens at the lower strike after you have already banked the premium.
- **Cons:** large risk if the stock collapses; not for beginners. If assigned, you are buying a falling stock. To reduce that risk, put the strike at strong support within an uptrend; Cohen suggests a Fibonacci retracement level as a candidate.

### Exiting
Buy the put back, or let it expire worthless.

### The book's extra metrics
- Return on risk $= \\dfrac{p}{K-p}$.
- Cushion $= S - (K-p)$, also given as a percentage of $S$.`,
    ex: { S: 27.35, K: [25], prem: [1.05], note: 'ABCD at $27.35 on 12 May 2004; sell the Jun 2004 25.00 put for 1.05 (book: return on risk 4.38%, cushion $3.40 = 12.43%).', days: 37 },
  },
};
