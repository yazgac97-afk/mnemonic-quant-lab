import type { CohenNote } from './types';

/** Cohen ch. 3 — vertical spreads and ladders (paraphrased). 3.3/3.4 point back to 2.3/2.4. */
export const COHEN_3: Record<string, CohenNote> = {
  'bull-call-spread': {
    profile: 'Intermediate · Bullish · (vol mixed) · Risk capped · Reward capped · Capital gain',
    md: `### Idea
A debit vertical: buy a near-the-money call, usually more than six months out, and sell a higher-strike (usually OTM) call with the same expiry.
- **Cheaper than a long call.** The cost and the breakeven are both lower than buying the call alone.
- **Give it time.** The bought leg is closer to the money, so it costs more and has the higher delta. Decay bites hardest in the last month, and the stock must still rise to reach breakeven. That makes this a longer-term trade.
- **Leverage with a cap.** The long leg gives leverage; the short leg cuts the cost and adds more leverage, but caps the upside.

**Cohen's warning about "potential".** Instructors like this spread because it shows spectacular potential returns. Making 400% means little if the stock must rise 50% to get there. He always checks the **breakeven first**, and only then asks whether the yield is attractive enough.

**At expiry:**
- below the lower strike → maximum loss;
- at or above the upper strike → maximum profit;
- breakeven = lower strike + debit.

### How to put it on and take it off
1. Buy the lower-strike calls.
2. Sell the same number of higher-strike calls with the same expiry.

- **Enter** in an uptrend, with clear support.
- **Exit:**
  - If the stock breaks your stop, sell the long call. If you cannot hold naked calls, unwind everything.
  - Either way, close at least one month before expiry, to bank the profit or contain the loss.

### Context
- **Outlook:** bullish; you need a rise.
- **Why:** a capital-gain trade with less risk. The short call caps the upside but lowers the cost basis, the risk and the breakeven.
- **Net position:** debit.
  - Max risk = debit.
  - Max reward = width − debit.
- **Time decay:**
  - It hurts while the trade is losing, because each day brings you nearer the maximum loss.
  - It helps once the trade is profitable, because it moves you towards the maximum profit.
  - Prefer at least six months.
- **Lower strike:** ATM or slightly OTM.
- **Higher strike:** above it. Use tools to compare yields and breakevens before and at expiry.

### Risk profile
- Max risk $= \\text{debit}$.
- Max reward $= (B-A) - \\text{debit}$.
- Breakeven $= A + \\text{debit}$.

### Greeks
- **Delta** is positive, largest between the strikes.
- **Gamma:** positive near $A$, negative near $B$.
- **Theta and vega** change sign: like a long call near $A$, like a short call near $B$.

### Pros and cons
- **Pros:**
  - less risk, a lower cost and a lower breakeven than a lone call;
  - capped downside, though still 100% of the outlay;
  - the further from expiry, the more cushion if the stock drops sharply.
- **Cons:**
  - high yields need strikes far apart *and* a move all the way to the upper strike;
  - the upside is capped;
  - far from expiry, profits build slowly. That is the price of the protection.

### Exiting
- Unwind both legs.
- Advanced traders leg in and out as the stock moves, or partly unwind and leave one leg open.

### The book's example
- Net debit $1.40 - 0.25 = 1.15$, max reward 3.85, max ROI ≈ 334.78%.
- But the stock must reach \\$32.50 within seven to eight months to earn it.
- In practice you would close about a month before expiry, or earlier.`,
    ex: { S: 26, K: [27.5, 32.5], prem: [1.4, 0.25], note: 'ABCD at $26.00 on 13 May 2004; buy Jan 2005 27.50 call 1.40, sell Jan 2005 32.50 call 0.25 (book max ROI ≈ 334.78%).', days: 254 },
  },
  'bear-put-spread': {
    profile: 'Intermediate · Bearish · (vol mixed) · Risk capped · Reward capped · Capital gain',
    md: `### Idea
A debit vertical with puts: buy a near-the-money put, typically more than six months out, and sell a lower-strike (usually OTM) put with the same expiry.
- Cheaper than a long put, with a higher breakeven, which is better for a bearish trade.
- The bought leg is pricier, decay is worst in the last month, and the stock must fall to reach breakeven. Like the bull call, this is a longer-term trade.
- The same warning applies: 400% potential means little if the stock must fall 50%.

**At expiry:**
- above the higher strike → maximum loss;
- at or below the lower strike → maximum profit;
- breakeven = higher strike − debit.

### How to put it on and take it off
1. Sell the lower-strike puts.
2. Buy the same number of higher-strike puts with the same expiry.

- **Enter** in a downtrend, with clear resistance.
- **Exit:** if the stock rises through your stop, sell the long put (or unwind everything if naked puts are not allowed). Close at least one month before expiry.

### Context
- **Outlook:** bearish; you need a fall.
- **Why:** a bearish capital-gain trade with less risk. The short put lowers the cost basis, the risk and the breakeven distance.
- **Net position:** debit.
  - Max risk = debit.
  - Max reward = width − debit.
- **Time decay:** hurts while losing, helps once profitable. Prefer more than six months.
- **Higher strike:** ATM or slightly OTM.
- **Lower strike:** below it, chosen with tools.

### Risk profile
- Max risk $= \\text{debit}$.
- Max reward $= (B-A) - \\text{debit}$.
- Breakeven $= B - \\text{debit}$.

### Greeks
- **Delta** is negative, largest between the strikes.
- **Gamma:** positive near $B$, negative near $A$.

### Pros and cons
- **Pros:** less risk, a lower cost and a better breakeven than a lone put; capped risk (still 100% of the outlay); more cushion far from expiry if the stock rallies hard.
- **Cons:** high yields need a wide spread and a fall all the way to the lower strike; the profit is capped; maximum returns build slowly far from expiry.

### Exiting
Unwind both legs. Advanced traders leg in and out, or partly unwind.

### The book's example
- Net debit $1.80 - 0.35 = 1.45$, max reward 3.55, max ROI ≈ 244.83%.
- But the stock must fall to \\$20 within seven to eight months to earn it.`,
    ex: { S: 26, K: [20, 25], prem: [0.35, 1.8], note: 'ABCD at $26.00 on 13 May 2004; sell Jan 2005 20 put 0.35, buy Jan 2005 25 put 1.80 (book max ROI ≈ 244.83%).', days: 254 },
  },
  'bull-call-ladder': {
    profile: 'Advanced · Neutral (conservatively bullish) · Short volatility · Risk uncapped · Reward capped · Income',
    md: `### Idea
A Bull Call Spread with a **second short call at a higher strike**.
- That extra call creates **unlimited risk** if the stock soars, and it blurs the direction. Cohen therefore labels it direction-neutral.
- The ideal is the stock rising to the middle strike and finishing anywhere between the middle and upper strikes.
- The extra short call lowers the cost and the breakeven of the bull call spread.
- Because of the unlimited risk, Cohen treats it as a short-term income trade.

**At expiry:**
- below the long strike → a loss;
- between the middle and upper strikes → maximum profit;
- above the upper strike → unlimited loss.
- There can be **two breakevens**.

### How to put it on and take it off
1. Buy the lower-strike calls.
2. Sell the same number of middle-strike calls.
3. Sell the same number of higher-strike calls. All three share one expiry.

- **Enter** in an uptrend, with support and resistance identified.
- **Exit:** if the stock falls through your stop, sell the long call, or unwind everything if you cannot hold naked calls.

### Context
- **Outlook:** it depends on where the stock sits relative to the first strike. As an extension of a bull call it is conservatively bullish; Cohen classes it as neutral.
- **Why:** enhanced income.
  - The middle short call caps the upside.
  - The top short call lowers the cost and the breakeven further, at the price of an uncapped loss.
- **Net position:** debit or credit. More options are sold than bought, but the long leg is the most expensive, so it is usually a debit.
  - Max risk: uncapped.
  - Max reward $= (B - A) - \\text{debit}$, or $+\\,\\text{credit}$.
- **Time decay:** hurts around the lower strike, helps around the top strike. Keep it short-dated to limit the uncapped risk.
- **Strikes:** the choice depends on whether you are repairing a bull call spread or trading the ladder on its own. Use tools.
  - Lower strike: ATM or slightly OTM.
  - Middle strike: further OTM.
  - Upper strike: further still.
- **Expiry:** a bull call wants more than six months, but as a net seller of options a ladder is safer short-dated. One expiry for all legs.

### Risk profile
- Max risk: uncapped.
- Interim risk (on the downside) = debit.
- Max reward $= B - A - \\text{debit}$.
- Breakevens:
  - down: $A + \\text{debit}$;
  - up: $C + B - A - \\text{debit}$.

### Pros and cons
- **Pros:** a lower cost and breakeven than a bull call spread.
- **Cons:** it is unclear whether it is bullish or bearish; the loss is uncapped if the stock rises; it is mostly used to repair a bull call spread, so it suits advanced traders only.

### The book's example
Net debit $1.60 - 0.20 - 0.10 = 1.30$, max reward 1.20, max ROI ≈ 92.31%.`,
    ex: { S: 26.1, K: [25, 27.5, 30], prem: [1.6, 0.2, 0.1], note: 'ABCD at $26.10 on 14 May 2004; buy Jun 25 call 1.60, sell Jun 27.50 call 0.20, sell Jun 30 call 0.10 (book max ROI ≈ 92.31%).', days: 36 },
  },
  'bull-put-ladder': {
    profile: 'Advanced · Bearish · Long volatility · Risk capped · Reward uncapped (to zero) · Income',
    md: `### Idea
Cohen's joke: a "Bull" Put Ladder that is actually **bearish**, which shows why ladders confuse people.
- It is a Bull Put Spread plus **another bought put at a lower strike**, giving unlimited profit as the stock falls (until it reaches zero).
- Whether it is bullish or bearish depends on why you trade it and where the stock sits relative to the strikes.
- It is net long options, mostly OTM, so trade it longer-dated to fight decay.

**At expiry:**
- below the lowest strike → open-ended profit (to zero);
- between the middle and upper strikes → maximum loss;
- there can be **two breakevens**.

### How to put it on and take it off
1. Buy the lower-strike puts.
2. Buy the same number of middle-strike puts.
3. Sell the same number of higher-strike puts. One expiry.

- **Enter** when you understand the trend and have identified clear support and resistance.
- **Exit:** close at least one month before expiry, to bank the gain or contain the loss.

### Context
- **Outlook:** it depends on the stock versus the upper strike. Because an extra put is bought, Cohen classes it as bearish. It usually appears when a bull put spread has gone wrong and the trader turns bearish.
- **Why:** a bearish capital-gain trade. The extra long put uncaps the profit; the short put lowers the cost basis.
- **Net position:** debit or credit.
  - Max reward: uncapped.
  - Max risk is limited: the middle-to-upper strike width plus the debit (minus a credit).
- **Time decay:** hurts when the trade is losing, especially around the middle strike. Choose a medium-to-long expiry so the stock has time to move before decay ruins the long puts.
- **Strikes**, assuming you are repairing a bull put:
  - Lower: one or two strikes below the middle.
  - Middle: one or two strikes below the upper (this is the original bull put).
  - Upper: below support, preferably OTM.
- **Expiry:** a repaired bull put was a one-month trade. As a ladder in its own right you are long two puts, so a medium term is safer. One expiry for all legs.

### Risk profile
- Max risk $= (C - B) + \\text{debit}$ (or $-\\,\\text{credit}$).
- Interim risk = debit.
- Max reward $= A - \\text{max risk}$, reached at $S_T = 0$.
- Breakevens:
  - down: $A - \\text{max risk}$;
  - up: Cohen writes "higher strike + debit (or − credit)". On the payoff, an upper breakeven only exists when the trade was put on for a credit, and it sits at $C - \\text{credit}$. With a debit, everything above the lower breakeven is a loss.

### Pros and cons
- **Pros:** uncapped profit; capped risk.
- **Cons:** the direction is confusing; it may cost a debit, whereas a bull put earns a credit; it is mostly a repair trade for advanced traders.`,
    ex: { S: 52, K: [40, 45, 50], prem: [1.2, 2.4, 4.6], note: 'ABCD at $52.00 on 15 May 2004; buy Aug 40 put 1.20, buy Aug 45 put 2.40, sell Aug 50 put 4.60.', days: 97 },
  },
  'bear-call-ladder': {
    profile: 'Advanced · Bullish · Long volatility · Risk capped · Reward uncapped · Capital gain',
    md: `### Idea
The mirror joke: a "Bear" Call Ladder that is actually **bullish**.
- It is a Bear Call Spread plus **another bought call at a higher strike**, giving unlimited upside.
- It is net long OTM options, so trade it longer-dated.

**At expiry:**
- above the top strike → open-ended profit;
- between the lower and middle strikes → maximum loss;
- there can be **two breakevens**.

### How to put it on and take it off
1. Sell the lower-strike calls.
2. Buy the same number of middle-strike calls.
3. Buy the same number of higher-strike calls. One expiry.

- **Enter:** decide whether you are repairing a bear call or trading the ladder on its own. Understand the trend and identify support and resistance.
- **Exit:** close at least one month before expiry.

### Context
- **Outlook:** it depends on the stock versus the lower strike. With an extra call bought, Cohen classes it as bullish. It usually appears when a bear call spread has gone wrong and the trader turns bullish.
- **Why:** a bullish capital-gain trade with capped risk. The top long call uncaps the upside.
- **Net position:** debit or credit.
  - Max risk is capped.
  - Max reward is unlimited.
- **Time decay:** hurts when losing, helps when profitable. A medium-to-long expiry, around six months, gives the stock time to move.
- **Strikes**, assuming you are repairing a bear call:
  - Lower: slightly OTM, just above resistance.
  - Middle: one or two strikes higher.
  - Upper: higher still.
- **Expiry:** a repaired bear call was a one-month trade. Long two calls, about six months is safer.

### Risk profile
- Max risk $= (B - A) + \\text{debit}$ (or $-\\,\\text{credit}$).
- Interim risk = debit. With a credit, there is no interim risk.
- Max reward: unlimited.
- Breakevens:
  - down: $A - \\text{debit}$ (or $+\\,\\text{credit}$);
  - up: $C + \\text{max risk}$.

### Pros and cons
- **Pros:** uncapped profit; capped risk.
- **Cons:** the direction is confusing; it may cost a debit, unlike a bear call; it is mostly a repair trade.

### The book's example
- Credit $4.20 - 2.40 - 0.80 = 1.00$, so there is no interim risk.
- Max risk $5 - 1 = 4$.
- Interim ROI if the stock falls below the lower strike ≈ 25%.`,
    ex: { S: 48, K: [50, 55, 60], prem: [4.2, 2.4, 0.8], note: 'ABCD at $48.00 on 15 May 2004; sell Aug 50 call 4.20, buy Aug 55 call 2.40, buy Aug 60 call 0.80 (book interim ROI 25%).', days: 97 },
  },
  'bear-put-ladder': {
    profile: 'Advanced · Neutral (conservatively bearish) · Short volatility · Risk uncapped (to zero) · Reward capped · Income',
    md: `### Idea
A Bear Put Spread with a **second short put at a lower strike**.
- That brings unlimited risk (down to zero) on a collapse, so Cohen calls it direction-neutral.
- The ideal is a fall to the middle strike and a finish between the middle and lower strikes, the two short legs.
- The extra short put lowers the cost and the breakeven. Because of the uncapped risk, keep it short-term.

**At expiry:**
- above the long (top) strike → a loss;
- between the two short strikes → maximum profit;
- below the lowest strike → losses grow towards zero.
- There can be **two breakevens**.

### How to put it on and take it off
1. Sell the lower-strike puts.
2. Sell the same number of middle-strike puts.
3. Buy the same number of higher-strike puts. One expiry.

- **Enter** in a downtrend, with support and resistance identified.
- **Exit:** if the stock rises through your stop, sell the long put (or unwind everything if naked puts are not allowed).

### Context
- **Outlook:** conservatively bearish; classed as neutral.
- **Why:** enhanced income, with the extra short put adding uncapped risk.
- **Net position:** usually a debit.
  - Max risk is uncapped to the downside.
  - Max reward $= (C - B) - \\text{debit}$, or $+\\,\\text{credit}$.
- **Time decay:** helps when profitable, especially around the middle strike. Keep it short-dated to avoid a disaster on a crash.
- **Strikes:** use tools.
  - Lower: one or two strikes below the middle, depending on the premium available.
  - Middle: one or two strikes below the upper.
  - Upper: around ATM.
- **Expiry:** a bear put wants more than six months, but a net-short ladder is safer short-dated.

### Risk profile
- Max risk $= A - (C - B) + \\text{debit}$, reached at $S_T = 0$.
- Interim risk = debit.
- Max reward $= (C - B) - \\text{debit}$.
- Breakevens:
  - down: $A - \\text{max reward}$;
  - up: $C - \\text{debit}$ (see the note below).

### Pros and cons
- **Pros:** a cheaper cost and a better breakeven than a bear put spread; more protection the further from expiry.
- **Cons:** confusing; capped upside; uncapped downside; mostly a repair trade.

### The book's example
- Debit $2.40 - 1.00 - 0.30 = 1.10$, max reward 1.40, max risk 21.10, max ROI ≈ 6.64%.
- There is no interim reward here, only interim risk, so no interim ROI.

**Note on Cohen's upside breakeven.** His risk-profile table prints it as "higher strike + net debit", but the payoff only breaks even at $C - \\text{debit}$. Trust the engine's computed value.`,
    ex: { S: 26.1, K: [22.5, 25, 27.5], prem: [0.3, 1.0, 2.4], note: 'ABCD at $26.10 on 14 May 2004; sell Jun 22.50 put 0.30, sell Jun 25 put 1.00, buy Jun 27.50 put 2.40 (book max ROI ≈ 6.64%).', days: 36 },
  },
};

/** Cohen ch. 4 introduction — volatility strategies. */
export const COHEN_4_INTRO = `### What a volatility strategy is
A trade that can make money **whichever way** the stock moves, as long as it moves explosively. The hard part is spotting a stock about to make that move.

### Cohen's "stock tip" story
- Most people have acted on a hot tip, and most admit those tips usually went the wrong way.
- We listen to persuasive, confident people. CEOs are paid on profits and the share price, so they will never tell you their company is junk. Cohen says the CEO is the last person to ask, Warren Buffett excepted.
- A tip usually comes before a big move: rumours are flying and trading is busy. You simply don't know the **timing** or the **direction**. Three things can happen:
  1. the news arrives as promised and the stock moves that way;
  2. the news arrives the opposite way and the stock explodes in the other direction;
  3. the news never arrives and the stock moves against the tip.
- The stock rarely does nothing. Even no news triggers disappointment or relief.

### Cohen's two tools for tips
- **Straddle:** a call and a put with the same strike and expiry. It profits either way on a big move.
- **Synthetic Call** (chapter 7): long stock plus a protective put. It insures a bullish bet against a fall.

Moving the strikes OTM gives a **Strangle**: cheaper, so the percentage return is bigger if the move comes. Cohen calls the rest of the chapter "nice-to-haves" that he rarely uses.

### The volatility staircase
- Straddle with extra puts → **Strip**; with extra calls → **Strap**.
- Straddle with OTM strikes → **Strangle**; with ITM strikes → **Guts**.
- The chapter also covers short butterflies and condors (call, put and iron), which profit when the stock breaks out of a range.`;
