import type { OverbyNote } from './types';

/** Overby plays 4–9 (paraphrased). */
export const OVERBY_2: Record<string, OverbyNote> = {
  'short-put': { md: `**Play 4 · Short put** (also called a naked or uncovered put)
**Setup:** sell a put at strike A. The stock is generally above A.
**Who:** All-Stars only. Selling puts purely to speculate, with no wish to own the stock, is "not for the faint of heart".
**When:** bullish to neutral.

**Strategy.** You must buy the stock at A if assigned. Without any intention of owning the stock, you want the put to expire worthless.
- **Payoff:** a small profit if the stock stays above A, but a large risk if it falls.
- **Why traders do it:** far-OTM puts have a high probability of success.
- **Discipline:** have a stop-loss plan and watch the trade.

**Tips:**
- Put A about one standard deviation OTM at the start. The lower the strike, the less premium you collect.
- Consider index options, which are historically less volatile than single stocks because component moves partly cancel.

**At expiry**
- **Breakeven:** $A - p$.
- **Sweet spot:** large; anywhere at or above A gives the maximum profit.
- **Max profit:** the premium.
- **Max loss:** large but limited to $A - p$, if the stock goes to zero.
- **Margin:** see the appendix.

**Time and volatility**
- **Time:** your friend.
- **Implied volatility:** you want it to fall.

**Tool checks.** A P&L calculator; a probability calculator to confirm A is about one standard deviation OTM; bullish technical signals.` },
  'cash-secured-put': { md: `**Play 5 · Cash-secured put**
**Setup:** sell a put at strike A **and keep enough cash to buy the stock** if assigned. The stock is generally above A.
**Who:** Rookies and up. Overby covers it in more depth in the Rookies' Corner.
**When:** slightly bearish short-term, bullish long-term.

**Strategy.** Here you sell the put *intending* to buy the stock on assignment.
- **Strike:** consider selling slightly OTM. You hope for a dip below A that stays there, so you are assigned and end up owning a stock you expect to rise over time.
- **Cost basis:** the premium lowers the price you effectively pay for the stock.
- **If the dip never comes,** you still keep the premium. It is one of the few times you can profit from being wrong.

**Tip:** don't over-lever. If you normally buy 100 shares, sell one put; 200 shares, two puts.

**At expiry**
- **Breakeven:** $A - p$.
- **Sweet spot:** the stock just below A at expiry, since the aim is to own the stock.
- **Max profit:** the premium. Once assigned, it becomes a long-stock position.
- **Max loss:** large but limited to A (less the premium) if the stock goes to zero. Once assigned, it becomes a long-stock position.
- **Margin:** see the appendix.

**Time and volatility**
- **Time:** your friend.
- **Implied volatility:** you want it to fall.

**Tool checks.** A P&L calculator. Check the company's fundamentals, because the plan is to hold the stock longer-term and you need to be comfortable with that.` },
  'covered-call': { md: `**Play 6 · Covered call**
**Setup:** you own the stock and sell a call at strike A. The stock is generally below A.
**Who:** Rookies and up (more detail in the Rookies' Corner).
**When:** neutral to bullish, and willing to sell the stock if it reaches a set price.

**Strategy.** You must sell shares you already own at A if assigned.
- **Exit at a target:** some investors do this after a good run, selling OTM calls so that if the stock rises further they happily sell and bank the profit.
- **Income:** others use it to earn income on top of dividends, hoping the calls expire worthless.
- **Buy/write:** buying the stock and selling the call together. Some use it to lower the cost basis of a stock they have just bought.

**Tips:**
- **Timing:** sell about 30–45 days before expiry to catch the accelerating decay, depending on the stock and on implied volatility.
- **Premium:** consider asking for at least 2% of the stock price ($c / S$), though what is worthwhile is your call.
- **Too good to be true:** an abnormally rich premium (too much time value) usually has a reason. Check the news. If it seems too good to be true, it usually is.

**At expiry**
- **Breakeven:** $S_0 - c$, measured from the current stock price.
- **Sweet spot:** depends on your goal.
  - For **income**, you want the stock as close to A as possible without going over.
  - To **sell the stock** at a profit, you want it above A at expiry so you are assigned. If it then rockets, don't fret: you still did fine. "Stop getting quotes on it."
- **Max profit:** $(A - S_0) + c$, when the call is first sold.
- **Max loss:** most of the risk comes from owning the stock, which can lose value; the premium cushions it. There is also **opportunity risk**: if the stock skyrockets you are assigned and miss the gain.
- **Margin:** none extra, because you own the stock.

**Time and volatility**
- **Time:** your friend.
- **Implied volatility:** you want it to fall.

**Tool checks.** A P&L calculator. In the option chain, compare the **static return** (the stock unchanged and the call expires) with the **if-called return** (the stock above A and the call assigned).` },
  'protective-put': { md: `**Play 7 · Protective put**
**Setup:** you own the stock and buy a put at strike A. The stock is generally above A.
**Who:** Rookies and up.
**When:** bullish but nervous.

**Strategy.** You have the right to sell the shares you own at A. It protects a portfolio in a downturn while you stay bullish, and Overby jokes it cuts your antacid intake.

**Puts versus stop orders.** Stops can fire when you don't want them to and fail when you do.
- **Whipsaw:** a jumpy but not collapsing stock can stop you out early, and then it bounces.
- **Gaps:** after overnight news the stock can open far below your stop, and you are filled at the next available price.
- **What the put gives you:** full control over when you exercise and a **guaranteed price** for your shares.
- **The cost:** a stop is free but a put is not, so ideally the stock rises at least enough to pay for the put.

**Married put:** buying the stock and the put at the same time. Overby suggests playing a wedding march and throwing rice.

**Tip:** many investors buy the put after a strong run-up, to lock in unrealised gains. It is easier to pay for insurance once you are already up.

**At expiry**
- **Breakeven:** $S_0 + p$, measured from when the put is bought.
- **Sweet spot:** the stock goes to infinity and the put expires worthless.
- **Max profit:** unlimited, since you still own the stock.
- **Max loss:** the "deductible" $(S_0 - A)$ plus the premium.
- **Margin:** none once the trade is paid for.

**Time and volatility**
- **Time:** the enemy.
- **Implied volatility:** you want it to rise.` },
  collar: { md: `**Play 8 · Collar**
**Setup:** you own the stock, **buy a put at A** and **sell a call at B**, with the same expiry. The stock is generally between A and B.
**Who:** Rookies and up.
**When:** bullish but nervous.

**Strategy.** The put gives you the right to sell at A; the short call obliges you to sell at B if assigned.
- It is a protective put (Play 7) plus a covered call (Play 6) at once. The call pays for some or all of the put, so the downside is limited more cheaply than with a put alone.
- **The trade-off:** the call caps your upside. Above B at expiry the stock will probably be called away, so you must be willing to sell there.

**Tips:**
- **After a run-up:** many investors collar a stock to protect unrealised profits.
- **Zero-cost collar:** a call that fully pays for the put. If the B call is worth more than the A put, you even get a credit.
- **One-step entry:** some set it up in a single order. For every 100 shares bought, buy one OTM put and sell one OTM call. The downside is limited at once, and so is the upside.

**At expiry** (measured from when the collar is put on)
- **Breakeven:**
  - for a credit, $S_0 - \\text{credit}$;
  - for a debit, $S_0 + \\text{debit}$.
- **Sweet spot:** the stock above B at expiry and called away.
- **Max profit:** $B - S_0 - \\text{debit}$ (or $+\\,\\text{credit}$).
- **Max loss:** $S_0 - A + \\text{debit}$ (or $-\\,\\text{credit}$).
- **Margin:** none extra; the call is covered by the stock.

**Time and volatility**
- **Time:** roughly neutral. It erodes the put (bad) and the call (good).
- **Implied volatility:** roughly neutral. A rise lifts the call (bad) and the put (good).` },
  'fig-leaf': { md: `**Play 9 · Fig leaf** (also called a leveraged covered call or LEAPS diagonal spread)
**Setup:**
- buy an **ITM LEAPS call** at strike A, typically one to two years out;
- sell a **short-term OTM call** at strike B, typically 30–45 days out.

The stock is usually nearer B than A.
**Who:** Veterans and up.
**When:** mildly bullish.

The P&L lines are curved, because the LEAPS is still open when the short call expires. Straight lines and sharp angles usually mean all legs share one expiry.

**Strategy.** It acts like a covered call (Play 6) with the LEAPS standing in for the stock. Two expiries make it trickier to manage.
- **Choosing the LEAPS:** it should move almost like the stock, so look for delta ≥ 0.80. Start with strikes at least 20% ITM, and go deeper for very volatile stocks.
- **The appeal:** you don't put up the full price of the shares, so each short-call premium is a larger percentage of your outlay. The return is leveraged.
- **The risks:**
  - The LEAPS **expires**, unlike stock, and you can lose the whole investment.
  - Unlike a covered call, you **don't want to be assigned**, because you don't own the shares, only the right to buy them at A.
  - You don't want to exercise the LEAPS either, as that wastes its time value.
- **The ideal:** each short call expires OTM, so you sell another, and another, until the LEAPS expires.

Overby makes reading "How we roll" and the early-exercise section mandatory before running this play.

**Tips:**
- **Expensive stocks:** it suits a stock you want exposure to without buying 100 shares.
- **Stock above B before expiry:** consider closing the whole position. If it was set up correctly, it should show a profit.
- **If assigned:** don't exercise the LEAPS. **Sell** it in the market, keeping any remaining time value as well as the intrinsic value, and at the same time buy stock to cover the new short. A broker who understands options helps here.

**At expiry of the short call**
- **Breakeven:** can only be approximated. A pricing model must "guesstimate" the LEAPS value when the front month expires, assuming volatility, rates and so on stay constant, which in reality they won't.
- **Sweet spot:** the stock as close to B as possible without going above it.
- **Max profit:** the front-month premium plus however the LEAPS performs. It can't be pinned down at the start, because it depends on the LEAPS and on any later calls you sell.
- **Max loss:** the debit paid. It also can't be pinned down exactly at the start.
- **Margin:** none once the trade is paid for.

**Time and volatility**
- **Time:** your friend. The front-month short decays faster than the LEAPS.
- **Implied volatility:** roughly neutral. It lifts both the short (bad) and the LEAPS (good).

**Tool checks.** A probability calculator for the chance that the short call expires OTM.

**About the name.** The play had no "official" name, so TradeKing named it. "Fig leaf", meaning you are only *kind of* covered, came from a member of TradeKing's online trader community; "leveraged covered call" was another member suggestion.` },
};
