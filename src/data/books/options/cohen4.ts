import type { CohenNote } from './types';

const STRADDLE_RULES = `### Cohen's six straddle rules (they also gate strangles, strips, straps and guts)
1. **Price range.** Cohen prefers stocks above \\$20 and no higher than about \\$60. That is his comfort zone, not a law.
2. **Catalyst.** Only trade a stock that is close to an announcement, for example the week before earnings.
3. **Options.** Buy ATM calls and puts at least two months out, preferably three. Four months is acceptable if nothing else is available.
4. **Cost test.** The straddle must cost **less than half** of (recent high − recent low).
   - "Recent" means the last 40 trading days for a 2-month straddle, 60 for 3 months and 80 for 4 months.
   - In other words, the price must be cheap relative to how far the stock can move.
5. **Exit timing.** Get out within two weeks after the news. Avoid holding into the final month, when decay accelerates.
6. **Chart setup.** Look for a consolidation pattern (a flag or pennant) where the price range and volatility have tightened ahead of a big move. You need at least basic technical analysis.

**The psychology.** Straddles are hard to sit through, and it is easy to invent reasons to bail out against your plan. You entered for specific reasons, so stay until one of your *exit* reasons fires.

**Practical costs.** Options are wasting assets, and decay is fastest in the last month. Bid/ask spreads are wide, so trading the same straddle in and out repeatedly bleeds money.`;

const VOL_EXITS = `### Exiting
- If nothing has moved a few days after the news, get out. If there has been a profitable move after the news, take it.
- **Legging out.**
  - On a sharp rise, sell the call side. That usually makes the *whole* position profitable. Keep the near-worthless put and hope for a pullback to sell it at a better price.
  - On a sharp fall, do the reverse: sell the put side and keep the call.
- **Cutting losses.** With one month left, sell everything. Don't hold on and hope, or you risk losing the whole stake.`;

/** Cohen ch. 4 — volatility strategies, part 1 (4.1 – 4.6), paraphrased. */
export const COHEN_4: Record<string, CohenNote> = {
  'long-straddle': {
    profile: 'Intermediate · Neutral · Long volatility · Risk capped · Reward uncapped · Capital gain',
    md: `### Idea
The most popular volatility trade and the easiest to understand: buy a put and a call at the **same strike and expiry**.
- Each leg can lose at most its premium but has unlimited upside.
- If the stock moves more than the total cost, you profit.
- Buying options comes with two problems, decay and the bid/ask spread, so you need firm entry, holding and exit rules.
- You also need the price to be reasonable for how far this particular stock tends to move: the cheaper the better, as long as the stock can and will move explosively.

${STRADDLE_RULES}

### How to put it on
1. Buy ATM puts, about three months out.
2. Buy ATM calls with the same expiry.

### Context
- **Outlook:** neutral on direction; you expect volatility to rise and the stock to move explosively either way.
- **Ideal setup:** implied volatility is very low, so options are cheap, but a big move is coming in an unknown direction.
- **Net position:** debit.
  - Max risk = debit.
  - Max reward: unlimited.
- **Time decay:** harmful. Three months is the best balance of safety and cost. If no decisive move has come with one month left, sell.

### Risk profile
- Max risk $= c + p$.
- Max reward: unlimited.
- Breakevens $= K \\pm (c + p)$.

### Greeks
- **Delta** is about $0$ at the money.
- **Gamma** is positive, peaking at $K$.
- **Theta** is negative.
- **Vega** is positive.

### Pros and cons
- **Pros:** profits from a big move either way; capped risk; unlimited profit.
- **Cons:** expensive, since you buy both ATM options; needs a big move in the stock and in option prices; psychologically demanding.

${VOL_EXITS}

### The book's example and rule check
- **Trade:** the cost is $1.70 + 2.40 = 4.10$, so the expiry breakevens are 20.90 and 29.10. Before expiry the options still hold time value, so the effective breakevens are a little narrower.
- **Rule check:** say earnings are due on 21 May, the 3-month high was 26.49 and the low 16.39.
  - The range is 10.10, and half of it is 5.05.
  - 5.05 is above the straddle cost of 4.10, so the cost test passes (assuming the chart pattern is acceptable).`,
    ex: { S: 25.37, K: [25], prem: [1.7, 2.4], note: 'ABCD at $25.37 on 17 May 2004; buy Aug 2004 25 put 1.70 and Aug 2004 25 call 2.40 (book: breakevens 20.90 / 29.10; rule check: (26.49−16.39)/2 = 5.05 > 4.10).', days: 95 },
  },
  'long-strangle': {
    profile: 'Intermediate · Neutral · Long volatility · Risk capped · Reward uncapped · Capital gain',
    md: `### Idea
A cheaper straddle: buy an **OTM put and an OTM call** instead of ATM ones.
- The lower cost means bigger percentage returns if the move comes.
- The price is that the breakevens move further apart. Whether that is worth it is a judgment call; when the extra width is small, a strangle can be spectacular.
- Cohen only considers a strangle **after the straddle rules have passed**.

**How to adapt the straddle rules:**
1. Use the next strike below for the put and the next strike above for the call.
2. Compare the breakevens with the straddle's; they are usually slightly wider. Weigh the cheaper cost against the likelihood of a big move.

The same bid/ask, decay and psychology issues apply.

### How to put it on
1. Buy OTM (lower-strike) puts, about three months out.
2. Buy OTM (higher-strike) calls with the same expiry.

Steps in and out are as for the straddle: pennant patterns, news within two weeks, a price range you are comfortable with (some traders use \\$20–\\$60).

### Context
- **Outlook:** neutral; you expect rising volatility.
- **Why:** low IV and an imminent explosive move. It is cheaper than a straddle but has wider breakevens.
- **Net position:** debit.
  - Max risk = debit.
  - Max reward: unlimited.
- **Time decay:** harmful. Use about three months and sell with one month left.
- **Strikes:** the put below the stock, the call above it, with the same expiry.

### Risk profile
- Max risk $= p + c$.
- Breakevens: $A - (p+c)$ and $B + (p+c)$.

### Pros and cons
- **Pros:** profits from a big move either way; capped risk; unlimited profit; cheaper than a straddle.
- **Cons:** needs a big move; psychologically demanding.

${VOL_EXITS}

### The book's example
- Compared with the straddle above, the debit is smaller (2.25 versus 4.10) and the expiry breakevens are about \\$0.65 wider on each side.
- Which is better depends on the expected move, your experience and the news event. Since the straddle passed the rules, Cohen says he would be tempted by the strangle.`,
    ex: { S: 25.37, K: [22.5, 27.5], prem: [0.85, 1.4], note: 'ABCD at $25.37 on 17 May 2004; buy Aug 2004 22.50 put 0.85 and Aug 2004 27.50 call 1.40.', days: 95 },
  },
  strip: {
    profile: 'Expert · Bearish (neutral-to-bearish) · Long volatility · Risk capped · Reward uncapped · Capital gain',
    md: `### Idea
A straddle tilted **bearish**: buy **two ATM puts for every ATM call**.
- It is expensive, so it needs a big move, ideally down. The risk is bigger than a straddle's and the reward is still unlimited.
- With two puts the position gains twice as fast on the downside, so the lower breakeven is closer.
- The upper breakeven is $K + \\text{debit}$. That is further out than a straddle's, because the extra put adds to the debit.
- Apply all six straddle rules. The cost test is run on the straddle, and if it passes, the strip is acceptable. Look for a pennant within a **downtrend**. The same psychology and decay warnings apply.

### How to put it on
1. Buy two ATM puts, about three months out.
2. Buy one ATM call with the same expiry. Keep the ratio at 2:1.

### Context
- **Outlook:** neutral to bearish; you expect an explosive move, preferably down.
- **Why:** low IV, an explosive move coming, a downside bias.
- **Net position:** debit.
  - Max risk = debit.
  - Max reward: unlimited.
- **Time decay:** harmful. Three months; sell with one month left.

### Risk profile
- Max risk $= 2p + c$.
- Breakevens:
  - down: $K - \\tfrac{2p+c}{2}$ (two puts gain twice as fast);
  - up: $K + (2p+c)$.

### Pros and cons
- **Pros:** profits from a big move either way; capped risk; unlimited profit.
- **Cons:** expensive, since you buy three ATM options; needs a big move; psychologically demanding.

### Exiting
- On a sharp fall, sell the puts, which banks a profit on the whole trade, and hope the stock rebounds to lift the call.
- On a sharp rise, sell the call side and keep the puts.
- Sell everything with one month left.

### The book's example
The debit is $2 \\times 1.70 + 2.40 = 5.80$, so the expiry breakevens are 22.10 and 30.80. They are narrower before expiry because time value remains.`,
    ex: { S: 25.37, K: [25], prem: [1.7, 2.4], note: 'ABCD at $25.37 on 17 May 2004; buy two Aug 2004 25 puts at 1.70 and one Aug 2004 25 call at 2.40 (book breakevens 22.10 / 30.80).', days: 95 },
  },
  strap: {
    profile: 'Expert · Bullish (neutral-to-bullish) · Long volatility · Risk capped · Reward uncapped · Capital gain',
    md: `### Idea
A straddle tilted **bullish**: buy **two ATM calls for every ATM put**.
- Expensive, so it needs a big move, ideally up.
- Gains come twice as fast on the upside, so the upper breakeven is closer.
- The lower breakeven, $K - \\text{debit}$, is further out than a straddle's.
- Apply the six straddle rules. Look for a pennant within an **uptrend**.

### How to put it on
1. Buy one ATM put.
2. Buy two ATM calls, about three months out, with the same expiry. Keep the ratio at 2:1.

### Context
- **Outlook:** neutral to bullish, explosive.
- **Net position:** debit.
  - Max risk = debit.
  - Max reward: unlimited.
- **Time decay:** harmful. Never hold into the last month.

### Risk profile
- Max risk $= p + 2c$.
- Breakevens:
  - down: $K - (p+2c)$;
  - up: $K + \\tfrac{p+2c}{2}$.

### Pros and cons
- **Pros:** profits from a big move either way; capped risk; unlimited profit.
- **Cons:** expensive; needs a big move; psychologically demanding.

### Exiting
- On a sharp rise, sell the calls, which banks a profit on the whole trade, and keep the put in case the stock pulls back.
- On a sharp fall, sell the put and keep the calls.
- Sell everything with one month left.

### The book's example
The debit is $1.70 + 2 \\times 2.40 = 6.50$, so the expiry breakevens are 18.50 and 28.25.`,
    ex: { S: 25.37, K: [25], prem: [1.7, 2.4], note: 'ABCD at $25.37 on 17 May 2004; buy one Aug 2004 25 put at 1.70 and two Aug 2004 25 calls at 2.40 (book breakevens 18.50 / 28.25).', days: 95 },
  },
  'long-guts': {
    profile: 'Expert · Neutral · Long volatility · Risk capped · Reward uncapped · Capital gain',
    md: `### Idea
A strangle done with **ITM** options: buy an ITM call at the lower strike and an ITM put at the higher strike.
- It is much more expensive, and the breakevens can still be wider than a straddle's.
- Only consider it once the straddle rules pass. Use the next strike up for the put and the next strike down for the call, then compare the breakevens with the straddle's (usually slightly wider).
- Cohen says it is rarely attractive compared with a strangle.

### How to put it on
1. Buy ITM (lower-strike) calls, about three months out.
2. Buy ITM (higher-strike) puts with the same expiry.

### Context
- **Outlook:** neutral; you expect an explosive move.
- **Net position:** debit.
  - Since at least one option always finishes ITM by the strike width, the true risk is the debit **minus** the width.
  - Generally too expensive; a strangle is usually better.
- **Time decay:** harmful. Three months; sell with one month left.

### Risk profile
- Max risk $= (c + p) - (B - A)$.
- Breakevens: $A - \\text{max risk}$ and $B + \\text{max risk}$.

### Pros and cons
- **Pros:** profits from a big move either way; capped risk; unlimited profit.
- **Cons:** needs a big move; very expensive because both options are ITM; psychologically demanding.

${VOL_EXITS}

### The book's example
- The debit is $4.20 + 3.80 = 8.00$ and the width is 5, so the max risk is 3.00 and the breakevens are 19.50 and 30.50.
- Cohen: you would very rarely choose a guts over a strangle, because the cost basis is too high.`,
    ex: { S: 25.37, K: [22.5, 27.5], prem: [4.2, 3.8], note: 'ABCD at $25.37 on 17 May 2004; buy Aug 2004 22.50 call 4.20 and Aug 2004 27.50 put 3.80.', days: 95 },
  },
  'short-call-butterfly': {
    profile: 'Intermediate · Neutral · Long volatility · Risk capped · Reward capped · Capital gain',
    md: `### Idea
The opposite of the range-bound Long Call Butterfly.
1. Sell a low-strike (ITM) call.
2. Buy two ATM calls.
3. Sell a high-strike (OTM) call.

- It earns a **net credit** and profits on a big move either way.
- Cohen explains why it is unpopular: the returns are tiny compared with straddles and strangles, while the risk is only slightly lower. The capped reward is dwarfed by the loss if the stock stays put.
- All calls; equally spaced strikes. The **maximum loss** is with the stock at the middle strike at expiry.

### How to put it on
1. Sell one lower-strike (ITM) call.
2. Buy two middle-strike (ATM) calls.
3. Sell one higher-strike (OTM) call.

**Enter** on a pennant or consolidation pattern.

### Context
- **Outlook:** neutral; you expect large volatility, either way.
- **Why:** a limited-yield credit trade that pays most if the stock ends **outside** the outer strikes.
- **Net position:** credit.
  - Max risk = one strike width − credit.
  - Max reward = credit.
- **Time decay:** harmful while you wait for the move, helpful once the trade is profitable. Use at least three months.
- **Strikes:**
  - Lower: below the stock.
  - Middle: as close to ATM as possible, i.e. where you think the stock will *not* be at expiry.
  - Upper: the same distance above.
- **Expiry:** three months or more, trading time against credit and profit potential.

### Risk profile
- Max risk $= (B-A) - \\text{credit}$.
- Max reward $= \\text{credit}$.
- Breakevens: $A + \\text{credit}$ and $C - \\text{credit}$.

### Greeks
The mirror of a long butterfly:
- **Gamma** is positive near $B$.
- **Theta** is negative near $B$.
- **Vega** is positive.

### Pros and cons
- **Pros:** no capital outlay, since it is a credit; capped risk; a comparatively high chance of profit if the stock moves explosively. (Cohen's advantage list says "profit from a range-bound stock with no capital outlay", but the profit actually comes from a breakout.)
- **Cons:** the higher profit potential comes with wider strikes; the potential loss far exceeds the possible profit.

### Exiting
- Unwind all the legs.
- Advanced traders may leg out partially, creating other risk profiles.

### The book's example
The credit is $7.98 + 3.35 - 2 \\times 5.28 = 0.77$ and the max risk is 4.23, so the max ROI is about 18.20% if the stock is below 45 or above 55 at expiry.`,
    ex: { S: 50, K: [45, 50, 55], prem: [7.98, 5.28, 3.35], note: 'ABCD at $50.00 on 17 May 2004; sell Aug 45 call 7.98, buy two Aug 50 calls at 5.28, sell Aug 55 call 3.35 (book max ROI 18.20%).', days: 95 },
  },
};
