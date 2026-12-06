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

const SHORT_FLY_COMMON = `### Why Cohen calls these unpopular
Short butterflies and condors are breakout trades, the opposite of the range-bound long versions.
- They pay very little compared with straddles and strangles, while carrying only slightly less risk.
- The reward is tightly capped and dwarfed by the loss if the stock stays put.
- **Enter** on a pennant or consolidation pattern that may be about to break out.
- **Time decay:** harmful while you wait, helpful once the trade is profitable. Use at least three months, trading time against the credit (or debit) and the profit potential. One expiry for all legs.
- **Exiting:** unwind all the legs. Advanced traders may leg out partially to create other risk profiles.`;

/** Cohen ch. 4 — volatility strategies, part 2 (4.7 – 4.11). */
export const COHEN_4B: Record<string, CohenNote> = {
  'short-put-butterfly': {
    profile: 'Intermediate · Neutral · Long volatility · Risk capped · Reward capped · Capital gain',
    md: `### Idea
The put twin of the Short Call Butterfly and the opposite of the range-bound Long Put Butterfly.
1. Sell a low-strike (OTM) put.
2. Buy two ATM puts.
3. Sell a high-strike (ITM) put.

All puts, equally spaced strikes. It earns a **net credit** and profits on a big move either way. The **maximum loss** is with the stock at the middle strike.

${SHORT_FLY_COMMON}

### Context
- **Outlook:** neutral; you expect large volatility.
- **Net position:** credit.
  - Max risk = width − credit.
  - Max reward = credit, earned if the stock ends outside the outer strikes.
- **Strikes:**
  - Lower: below the stock.
  - Middle: ATM, where you think the stock will *not* finish.
  - Upper: the same distance above.

### Risk profile
- Max risk $= (B-A) - \\text{credit}$.
- Max reward $= \\text{credit}$.
- Breakevens: $A + \\text{credit}$ and $C - \\text{credit}$.

### Pros and cons
- **Pros:** no capital outlay; capped risk; a reasonable chance of profit on an explosive move.
- **Cons:** wider strikes are needed for more profit; the loss far exceeds the gain.

### The book's example
The credit is $2.57 + 7.85 - 2 \\times 4.83 = 0.76$ and the max risk is 4.24, so the max ROI is about 17.92% if the stock ends below 45 or above 55.`,
    ex: { S: 50, K: [45, 50, 55], prem: [2.57, 4.83, 7.85], note: 'ABCD at $50.00 on 17 May 2004; sell Aug 45 put 2.57, buy two Aug 50 puts at 4.83, sell Aug 55 put 7.85 (book max ROI 17.92%).', days: 95 },
  },
  'short-call-condor': {
    profile: 'Advanced · Neutral · Long volatility · Risk capped · Reward capped · Capital gain',
    md: `### Idea
A short butterfly whose two bought middle options have **different strikes**. It is the opposite of the range-bound Long Call Condor.
1. Sell a low-strike (ITM) call.
2. Buy a lower-middle (ITM) call.
3. Buy a higher-middle (OTM) call.
4. Sell a high-strike (OTM) call.

All calls, equally spaced strikes. The **maximum loss** is anywhere between the middle strikes.

${SHORT_FLY_COMMON}

### Context
- **Net position:** credit.
  - Max risk = width − credit.
  - Max reward = credit, earned if the stock ends outside the outer strikes.
- **Strikes:**
  - Lowest: at least two strikes below the stock.
  - Lower-middle: at least one strike below.
  - Upper-middle: at least one strike above.
  - Highest: at least two strikes above.

### Risk profile
- Max risk $= (B-A) - \\text{credit}$.
- Max reward $= \\text{credit}$.
- Breakevens: $A + \\text{credit}$ and $D - \\text{credit}$.

### Pros and cons
- **Pros:** no capital outlay; capped risk.
- **Cons:** more profit needs wider middle strikes; the loss far exceeds the gain.

### The book's example
The credit is $10.16 + 3.02 - 7.05 - 4.70 = 1.43$ and the max risk is 3.57, so the max ROI is about 40.06% if the stock ends below 45 or above 60.`,
    ex: { S: 52.87, K: [45, 50, 55, 60], prem: [10.16, 7.05, 4.7, 3.02], note: 'ABCD at $52.87 on 17 May 2004; sell Aug 45 call 10.16, buy Aug 50 call 7.05, buy Aug 55 call 4.70, sell Aug 60 call 3.02 (book max ROI 40.06%).', days: 95 },
  },
  'short-put-condor': {
    profile: 'Advanced · Neutral · Long volatility · Risk capped · Reward capped · Capital gain',
    md: `### Idea
The put version of the Short Call Condor and the opposite of the Long Put Condor.
1. Sell a low (OTM) put.
2. Buy a lower-middle (OTM) put.
3. Buy a higher-middle (ITM) put.
4. Sell a high (ITM) put.

All puts, equally spaced strikes. The maximum loss is between the middle strikes.

${SHORT_FLY_COMMON}

### Context
- **Net position:** credit.
  - Max risk = width − credit.
  - Max reward = credit.
- **Strikes:** at least two strikes below, one below, one above and two above the stock.

### Risk profile
- Max risk $= (B-A) - \\text{credit}$.
- Max reward $= \\text{credit}$.
- Breakevens: $A + \\text{credit}$ and $D - \\text{credit}$.

### Pros and cons
- **Pros:** no capital outlay; capped risk.
- **Cons:** the profit needs wide strikes; the loss far exceeds the gain.

### The book's example
The book prints the trade but no summary table. The engine computes: credit $1.88 + 9.60 - 3.73 - 6.33 = 1.42$, max risk 3.58.`,
    ex: { S: 52.87, K: [45, 50, 55, 60], prem: [1.88, 3.73, 6.33, 9.6], note: 'ABCD at $52.87 on 17 May 2004; sell Aug 45 put 1.88, buy Aug 50 put 3.73, buy Aug 55 put 6.33, sell Aug 60 put 9.60.', days: 95 },
  },
  'short-iron-butterfly': {
    profile: 'Advanced · Neutral · Long volatility · Risk capped · Reward capped · Capital gain',
    md: `### Idea
The opposite of the range-bound Long Iron Butterfly: a **Bear Put Spread plus a Bull Call Spread** whose long legs share the middle strike.
- It costs a **net debit**.
- It profits on a big move either way, but the reward is small next to straddles and strangles while the risk is only slightly lower. Hence its unpopularity.

### How to put it on
1. Sell one lower (OTM) put.
2. Buy one middle (ATM) put.
3. Buy one middle (ATM) call.
4. Sell one higher (OTM) call.

Calls and puts; equally spaced strikes. It can be unwound in two-leg chunks. Enter on a pennant or consolidation pattern.

### Context
- **Outlook:** neutral; you expect rising volatility.
- **Why:** a cheap, capped-yield trade that pays most if the stock ends outside the outer strikes.
- **Net position:** debit.
  - Max risk = debit.
  - Max reward = width − debit.
- **Time decay:** harmful until the trade is profitable. Use at least three months and exit before the final month.
- **Strikes:**
  - Lower: below the stock.
  - Middle: ATM, where you think the stock will *not* be.
  - Upper: the same distance above.

### Risk profile
- Max risk $= \\text{debit}$.
- Max reward $= (B-A) - \\text{debit}$.
- Breakevens: $B \\pm \\text{debit}$.

### Pros and cons
- **Pros:** profits from a volatile stock with little capital; capped risk; a reasonable chance of profit if the stock moves.
- **Cons:** needs wider strikes for more profit; the loss far exceeds the gain; complicated for intermediate traders.

### The book's example
The debit is $3.73 + 7.03 - 1.88 - 4.67 = 4.21$ and the max reward is 0.79, so the max ROI is about 18.76% if the stock ends below 45 or above 55.`,
    ex: { S: 52.87, K: [45, 50, 55], prem: [1.88, 3.73, 7.03, 4.67], note: 'ABCD at $52.87 on 17 May 2004; sell Aug 45 put 1.88, buy Aug 50 put 3.73, buy Aug 50 call 7.03, sell Aug 55 call 4.67 (book max ROI 18.76%).', days: 95 },
  },
  'short-iron-condor': {
    profile: 'Advanced · Neutral · Long volatility · Risk capped · Reward capped · Capital gain',
    md: `### Idea
The opposite of the Long Iron Condor: a Bear Put Spread plus a **higher** Bull Call Spread. The long put strike sits below the long call strike, so the middle strikes are separated.
- Net debit.
- It profits on a big move either way, but the reward is small next to straddles and strangles.

### How to put it on
1. Sell one lower (OTM) put.
2. Buy one middle (OTM) put.
3. Buy one middle (OTM) call.
4. Sell one higher (OTM) call.

Equally spaced strikes. It can be unwound in two-leg chunks. Enter on a consolidation pattern.

### Context
- **Outlook:** neutral; you expect rising volatility.
- **Net position:** debit.
  - Max risk = debit.
  - Max reward = width − debit.
- **Time decay:** harmful until the trade is profitable. Use at least three months and exit before the final month.
- **Strikes:** the puts below the stock, the calls above it.

### Risk profile
- Max risk $= \\text{debit}$.
- Max reward $= (B-A) - \\text{debit}$.
- Breakevens: $B - \\text{debit}$ and $C + \\text{debit}$.

### Pros and cons
- **Pros:** profits from a volatile stock with little capital; capped risk; a reasonable chance of profit if the stock moves.
- **Cons:** more profit needs wider strikes; the loss far exceeds the gain; complicated for intermediate traders.

### The book's example
The debit is $3.73 + 4.70 - 1.88 - 3.02 = 3.53$ and the max reward is 1.47, so the max ROI is about 41.64% if the stock ends below 45 or above 60.`,
    ex: { S: 52.87, K: [45, 50, 55, 60], prem: [1.88, 3.73, 4.7, 3.02], note: 'ABCD at $52.87 on 17 May 2004; sell Aug 45 put 1.88, buy Aug 50 put 3.73, buy Aug 55 call 4.70, sell Aug 60 call 3.02 (book max ROI 41.64%).', days: 95 },
  },
};

/** Cohen ch. 5 introduction — sideways strategies. */
export const COHEN_5_INTRO = `### What a sideways strategy is
A trade that profits as long as the stock stays **range-bound**. You want a stock that will drift in a tight channel between clear support and resistance, not explode.
- **Never put one on right before news** such as earnings. Let the news pass first; then the stock is more likely to drift.
- **They are psychologically tough.** When the stock touches support or resistance, you don't know whether the level will hold.
- **Beginners should avoid the uncapped-risk versions**: the short straddle, short strangle and short guts, which are the exact opposites of the chapter-4 trades. The chapter covers those first, then shows how adding bought wings creates better-balanced risk/reward.

### The sideways staircase
- Short straddle + a wider long strangle → **Long Iron Butterfly** (equivalently, bull put + bear call).
- Short strangle + wider long options → **Long Iron Condor**.
- Use calls only → **Long Call Butterfly** or **Condor**; use puts only → **Long Put Butterfly** or **Condor**.
- Separate the middle strikes → a condor instead of a butterfly.
- New strategies are built simply by adding or removing legs.`;
