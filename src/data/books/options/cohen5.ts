import type { CohenNote } from './types';

const SHORT_VOL_COMMON = `### Cohen's warnings
- **Don't sell it before news.** Never put this on just before an announcement such as earnings; you don't want surprises lurking.
- **Steps in:** a range-bound trend with clear support and resistance, and no news due soon.
- **Steps out:**
  - If the stock breaks support or resistance, buy back the losing side.
  - If you are in profit but suspect news is coming, buy back both sides.
- **Cutting losses:** buy back the options you sold.`;

const LONG_FLY_COMMON = `### Cohen's notes on long butterflies and condors
- **Why they are popular:** a good risk/reward for a low cost. The bought outer wings cap the risk on both sides, making them far more conservative than short straddles or strangles.
- **Steps in:** a range with clear support and resistance, and no news coming.
- **Steps out:** if the stock leaves your stop-loss zone on either side, unwind the whole position.
- **Time decay:**
  - Helpful when the trade is profitable, harmful when it is not.
  - At entry the stock is usually already in the profitable zone, so from that point of view decay *hurts* at first.
  - Preferably one month or less, trading time against profit potential.
- **Stock price:** some traders avoid stocks under \\$20, wanting enough "wingspan" between the breakevens. What matters most is that the stock stays in its range.
- **Exiting:** unwind the legs. Advanced traders leg in and out as the stock moves, or partly unwind.`;

/** Cohen ch. 5 — sideways strategies (paraphrased). 5.10/5.11 point back to 2.5/2.6. */
export const COHEN_5: Record<string, CohenNote> = {
  'short-straddle': {
    profile: 'Advanced · Neutral · Short volatility · Risk uncapped · Reward capped · Income',
    md: `### Idea
The exact opposite of a long straddle: **sell an ATM put and an ATM call**, one month or less out, to collect income.
- Decay works for you, and the risk is unlimited, so keep the trade short.
- **Cohen does not recommend it to inexperienced traders.** You can win modest amounts month after month, then one big move wipes it all out.
- Each leg has unlimited downside. If the stock stays in its range you make a limited profit, which Cohen finds unexciting; if it gaps either way, "we're history".
- He hopes the section stays mostly academic for you. It is there for comparison with the other range-bound trades.

${SHORT_VOL_COMMON}

### How to put it on
1. Sell ATM puts, one month or less out.
2. Sell ATM calls with the same expiry.

### Context
- **Outlook:** neutral; you want no movement.
- **Ideal setup:** implied volatility has been high, so premiums are rich, and you expect the stock to calm down and stay in its range. You are betting on falling volatility.
- **Net position:** credit.
  - Max risk: unlimited.
  - Max reward: the credit.
- **Time decay:** helpful. Because the risk is unlimited, stay in the trade as briefly as possible: one month or less.

### Risk profile
- Max risk: unlimited.
- Max reward $= p + c$.
- Breakevens $= K \\pm (p+c)$.

### Greeks
- **Gamma** is negative, most negative at $K$.
- **Theta** is positive.
- **Vega** is negative.

### Pros and cons
- **Pros:** profits from a range; a comparatively high income yield.
- **Cons:** unlimited risk either way; capped reward; exercise of one leg is almost certain; high risk, not for novices or intermediates.

### The book's example
The credit is $1.20 + 1.50 = 2.70$, so the breakevens are 22.30 and 27.70. Cohen: any surprise could leave you in serious trouble, and it isn't worth the risk without a lot of experience.`,
    ex: { S: 25.37, K: [25], prem: [1.2, 1.5], note: 'ABCD at $25.37 on 17 May 2004; sell Jun 2004 25 put 1.20 and Jun 2004 25 call 1.50.', days: 32 },
  },
  'short-strangle': {
    profile: 'Advanced · Neutral · Short volatility · Risk uncapped · Reward capped · Income',
    md: `### Idea
A short straddle with **OTM strikes**.
- You collect less credit but get wider breakevens, so a profit is more likely.
- It is the exact opposite of a long strangle: short-dated, unlimited risk, and not for inexperienced traders.
- The same story applies: months of modest wins, then a single loss that wipes them out.

${SHORT_VOL_COMMON}

### How to put it on
1. Sell OTM (lower-strike) puts, one month or less out.
2. Sell OTM (higher-strike) calls with the same expiry.

### Context
- **Outlook:** neutral; you expect volatility to fall after a spell of high IV.
- **Net position:** credit.
  - Max risk: unlimited.
  - Max reward: the credit.
- **Time decay:** helpful. One month or less.

### Risk profile
- Max reward $= p + c$.
- Breakevens: $A - (p+c)$ and $B + (p+c)$.

### Pros and cons
- **Pros:** profits from a range; a high income yield.
- **Cons:** unlimited risk; capped reward; high risk, not for novices or intermediates.

### The book's example
- The credit is $0.35 + 0.65 = 1.00$, so the breakevens are 21.50 and 28.50.
- Compared with the short straddle, you give up some credit for more room on both sides.
- The unlimited risk still makes it not worth it.`,
    ex: { S: 25.37, K: [22.5, 27.5], prem: [0.35, 0.65], note: 'ABCD at $25.37 on 17 May 2004; sell Jun 2004 22.50 put 0.35 and Jun 2004 27.50 call 0.65.', days: 32 },
  },
  'short-guts': {
    profile: 'Expert · Neutral · Short volatility · Risk uncapped · Reward capped · Income',
    md: `### Idea
A short strangle with **ITM** options: sell an ITM call at the lower strike and an ITM put at the higher strike.
- It brings in a much bigger credit, but the risk is still unlimited on both sides.
- There is an **extra danger**: both options are ITM, so you can be **assigned early**. Cohen says stay away.
- Short-dated (one month or less); never before news.

${SHORT_VOL_COMMON}

### How to put it on
1. Sell ITM (lower-strike) calls, one month or less out.
2. Sell ITM (higher-strike) puts with the same expiry.

### Context
- **Outlook:** neutral; you expect volatility to fall after high IV.
- **Credit:** the large credit makes it a possible **hedge** against a long straddle or long strangle.
- **Net position:** credit.
  - Max risk: unlimited.
  - Max reward = credit − strike width. At least one option always finishes ITM by the width.

### Risk profile
- Max reward $= (c+p) - (B-A)$.
- Breakevens: $A - (c+p) + (B-A)$ and $B + (c+p) - (B-A)$.

### Pros and cons
- **Pros:** profits from a range; a high yield; big premiums because both options are ITM.
- **Cons:** unlimited risk; capped reward; certain exercise at expiry whatever happens; high risk.

### The book's example
The credit is $3.30 + 2.80 = 6.10$ and the width is 5, so the max reward is 1.10 and the breakevens are 21.40 and 28.60.`,
    ex: { S: 25.37, K: [22.5, 27.5], prem: [3.3, 2.8], note: 'ABCD at $25.37 on 17 May 2004; sell Jun 2004 22.50 call 3.30 and Jun 2004 27.50 put 2.80.', days: 32 },
  },
  'long-call-butterfly': {
    profile: 'Intermediate · Neutral · Short volatility · Risk capped · Reward capped · Capital gain',
    md: `### Idea
A range-bound trade and the opposite of the Short Call Butterfly.
1. Buy a low-strike (ITM) call.
2. Sell two ATM calls.
3. Buy a high-strike (OTM) call.

- The risk/reward is attractive and the cost is low.
- The catch: the **maximum** profit only comes with the stock exactly at the middle strike at expiry.

${LONG_FLY_COMMON}

### Context
- **Outlook:** neutral; you expect very little movement and very low volatility.
- **Why:** a potentially high-yield trade at very low cost, peaking at the middle strike.
- **Net position:** a small debit.
  - Max risk = debit.
  - Max reward = one strike width − debit (the wings are equidistant).
- **Strikes:**
  - Lower: below the stock.
  - Middle: ATM, or your expected expiry price.
  - Upper: the same distance above.

### Risk profile
- Max risk $= \\text{debit}$.
- Max reward $= (B-A) - \\text{debit}$.
- Breakevens: $A + \\text{debit}$ and $C - \\text{debit}$.

### Greeks
- **Delta** is about $0$ at $B$.
- **Gamma** is negative near $B$.
- **Theta** is positive near $B$.
- **Vega** is negative.

### Pros and cons
- **Pros:** profits from a range at very little cost; low, capped risk; a comparatively high reward-to-risk ratio.
- **Cons:** the higher the potential profit, the narrower the range between the wings.

### The book's example
The debit is $6.12 + 1.30 - 2 \\times 3.07 = 1.28$ and the max reward is 3.72, so the max ROI is about 290.63% with the stock at 50 at expiry.`,
    ex: { S: 50, K: [45, 50, 55], prem: [6.12, 3.07, 1.3], note: 'ABCD at $50.00 on 17 May 2004; buy Jun 45 call 6.12, sell two Jun 50 calls at 3.07, buy Jun 55 call 1.30 (book max ROI 290.63%).', days: 32 },
  },
  'long-put-butterfly': {
    profile: 'Intermediate · Neutral · Short volatility · Risk capped · Reward capped · Capital gain',
    md: `### Idea
The put twin of the Long Call Butterfly and the opposite of the Short Put Butterfly.
1. Buy a low (OTM) put.
2. Sell two ATM puts.
3. Buy a high (ITM) put.

The maximum profit comes only at the middle strike.

${LONG_FLY_COMMON}

### Context
- **Outlook:** neutral; very low volatility expected.
- **Net position:** a small debit.
  - Max risk = debit.
  - Max reward = width − debit.

### Risk profile
- Max risk $= \\text{debit}$.
- Max reward $= (B-A) - \\text{debit}$.
- Breakevens: $A + \\text{debit}$ and $C - \\text{debit}$.

### Pros and cons
- **Pros:** cheap; low, capped risk; a high reward-to-risk ratio in a range.
- **Cons:** the profit zone is narrow.

### The book's example
The debit is $0.98 + 6.12 - 2 \\times 2.91 = 1.28$, the same as the call version, so the max ROI is again about 290.63% at 50. That is put–call parity at work: equal-strike call and put butterflies cost the same.`,
    ex: { S: 50, K: [45, 50, 55], prem: [0.98, 2.91, 6.12], note: 'ABCD at $50.00 on 17 May 2004; buy Jun 45 put 0.98, sell two Jun 50 puts at 2.91, buy Jun 55 put 6.12 (book max ROI 290.63%).', days: 32 },
  },
  'long-call-condor': {
    profile: 'Advanced · Neutral · Short volatility · Risk capped · Reward capped · Capital gain',
    md: `### Idea
A long butterfly whose two short middle calls have **different strikes**. It is the opposite of the Short Call Condor.
1. Buy a low (ITM) call.
2. Sell a lower-middle (ITM) call.
3. Sell a higher-middle (OTM) call.
4. Buy a high (OTM) call.

It is cheap with a good risk/reward, and the profit zone is **wider** than a butterfly's. It is far more conservative than a short strangle.

${LONG_FLY_COMMON}

### Context
- **Net position:** a small debit.
  - Max risk = debit.
  - Max reward = width − debit, anywhere between the middle strikes.
- **Strikes:** at least two strikes below, one below, one above and two above the stock.

### Risk profile
- Max risk $= \\text{debit}$.
- Max reward $= (B-A) - \\text{debit}$.
- Breakevens: $A + \\text{debit}$ and $D - \\text{debit}$.

### Pros and cons
- **Pros:** cheap; low, capped risk; a high reward-to-risk ratio.
- **Cons:** a higher profit potential means narrower wings.

### The book's example
The book prints the trade only. The engine computes a debit of $8.52 + 0.98 - 4.82 - 2.34 = 2.34$ and a max reward of 2.66.`,
    ex: { S: 52.87, K: [45, 50, 55, 60], prem: [8.52, 4.82, 2.34, 0.98], note: 'ABCD at $52.87 on 17 May 2004; buy Jun 45 call 8.52, sell Jun 50 call 4.82, sell Jun 55 call 2.34, buy Jun 60 call 0.98.', days: 32 },
  },
  'long-put-condor': {
    profile: 'Advanced · Neutral · Short volatility · Risk capped · Reward capped · Capital gain',
    md: `### Idea
The put version of the long condor and the opposite of the Short Put Condor.
1. Buy a low (OTM) put.
2. Sell a lower-middle (OTM) put.
3. Sell a higher-middle (ITM) put.
4. Buy a high (ITM) put.

The profit zone is wider than a butterfly's.

${LONG_FLY_COMMON}

### Context
- **Net position:** a small debit.
  - Max risk = debit.
  - Max reward = width − debit.

### Risk profile
- Max risk $= \\text{debit}$.
- Max reward $= (B-A) - \\text{debit}$.
- Breakevens: $A + \\text{debit}$ and $D - \\text{debit}$.

### The book's example
The debit is $0.51 + 7.92 - 1.80 - 4.30 = 2.33$ and the max reward is 2.67, so the max ROI is about 114.59% with the stock between 50 and 55.`,
    ex: { S: 52.87, K: [45, 50, 55, 60], prem: [0.51, 1.8, 4.3, 7.92], note: 'ABCD at $52.87 on 17 May 2004; buy Jun 45 put 0.51, sell Jun 50 put 1.80, sell Jun 55 put 4.30, buy Jun 60 put 7.92 (book max ROI 114.59%).', days: 32 },
  },
  'modified-call-butterfly': {
    profile: 'Expert · Bullish (neutral-to-moderately-bullish) · Short volatility · Risk capped · Reward capped · Capital gain',
    md: `### Idea
A long call butterfly whose **upper wing is closer** to the middle strike than the lower wing is.
- That tilts it bullish: the biggest profit is still around the middle strike, but you can also make money if the stock breaks upward.
- **Fiddly:** only trade it with an analyser to hand, or you can easily misjudge the risk profile. Useful for butterfly fans who want flexibility.

### How to put it on
1. Buy one lower (ITM) call.
2. Sell two middle (ATM) calls.
3. Buy one higher (OTM) call. The gap from middle to upper is smaller than from lower to middle.

- **Enter** in a range, with clear support.
- **Exit:** if the stock falls through your stop, unwind everything.

### Context
- **Outlook:** neutral to moderately bullish; a modest rise and moderately low volatility.
- **Net position:** debit.
  - Max risk = debit.
  - Max reward = (middle − lower) − debit.
- **Time decay:** as for butterflies. One month or less.
- **Strikes:**
  - Lower: below the stock.
  - Middle: about ATM.
  - Upper: closer to the middle than the lower strike is.

### Risk profile
- Max risk $= \\text{debit}$.
- Max reward $= (B-A) - \\text{debit}$.
- Breakeven $= A + \\text{debit}$.
- Interim result above $C$: $(C-B) - (B-A) - \\text{debit}$.
  - If that is positive, there is **no upper breakeven**, which is the preferred design.
  - It would make no sense to lose money when the stock breaks the way you expected.

### Pros and cons
- **Pros:** profits from a flat or rising stock at little cost; low, capped risk; a high reward-to-risk ratio.
- **Cons:** a narrow profit zone.

### The book's example
- The debit is $6.12 + 0.50 - 2 \\times 1.30 = 4.02$.
- Max reward 5.98 at 55, a max ROI of about 148.76%.
- Above 60 the interim reward is $10 - 5 - 4.02 = 0.98$, about 24.38%.
- There is no upper breakeven.`,
    ex: { S: 50, K: [45, 55, 60], prem: [6.12, 1.3, 0.5], note: 'ABCD at $50.00 on 17 May 2004; buy Jun 45 call 6.12, sell two Jun 55 calls at 1.30, buy Jun 60 call 0.50 (book max ROI 148.76%, interim ROI 24.38%).', days: 32 },
  },
  'modified-put-butterfly': {
    profile: 'Expert · Bullish (neutral-to-moderately-bullish) · Short volatility · Risk capped · Reward capped · Capital gain',
    md: `### Idea
The put version of the modified butterfly, with the **upper wing closer** to the middle.
- It is also tilted bullish: the biggest profit is around the middle strike, and you still profit on an upside break.
- Same warning: it is fiddly, so use an analyser.
- **Aim for a net credit.** Cohen says you should always try to put this on for a credit.

### How to put it on
1. Buy one lower (OTM) put.
2. Sell two middle (ATM) puts.
3. Buy one higher (ITM) put, closer to the middle than the lower strike is.

- **Enter** in a range, with support.
- **Exit:** if the stock falls through your stop, unwind everything.

### Context
- **Outlook:** neutral to moderately bullish.
- **Net position:** ideally a credit.
  - Max risk = (middle − lower) − (upper − middle), plus any debit or minus any credit.
  - Max reward = (upper − middle), plus any credit or minus any debit.

### Risk profile
- Max risk $= (B-A) - (C-B) - \\text{credit}$.
- Max reward $= (C-B) + \\text{credit}$.
- Breakeven $= A + \\text{max risk}$.
- Interim result above $C$ = the credit.

### The book's example
- The credit is $2 \\times 6.12 - 0.98 - 10.28 = 0.98$ and the max risk is $10 - 5 - 0.98 = 4.02$.
- Max reward 5.98 at 55, a max ROI of about 148.76%.
- Above 60 the result is the credit of 0.98, about 24.38%.
- These are exactly the call version's numbers.
- (Cohen's printed max-reward line says "− net credit"; the payoff gives $(C-B) + \\text{credit}$.)`,
    ex: { S: 50, K: [45, 55, 60], prem: [0.98, 6.12, 10.28], note: 'ABCD at $50.00 on 17 May 2004; buy Jun 45 put 0.98, sell two Jun 55 puts at 6.12, buy Jun 60 put 10.28 (book max ROI 148.76%, interim ROI 24.38%).', days: 32 },
  },
};

/** Cohen ch. 6 introduction — leveraged strategies. */
export const COHEN_6_INTRO = `### What "leveraged" means here
Cohen uses the word for **ratio backspreads** and **ratio spreads**: trades where an unequal number of bought and sold options makes profits or losses grow at an accelerating rate.
- **Ratio backspreads** buy more options than they sell. The upside (or downside, for puts) is uncapped and accelerates. The risk is limited, but they need rising volatility and a large move.
- **Ratio spreads** sell more options than they buy. The *losses* are uncapped and accelerate. "No prizes for guessing which type is preferable."
- Backspreads are advanced but fun once you have mastered the simpler strategies. Whichever way the stock goes, you want the move to be dramatic.`;
