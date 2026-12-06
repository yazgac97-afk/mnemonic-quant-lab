import type { OverbyNote } from './types';

const CAL_COMMON = (o: 'call' | 'put') => `- **Mechanics:** buy and sell the same strike, with the bought ${o} expiring later. You are exploiting the **accelerating decay** of the front-month ${o}. Just before the front month expires, buy it back for next to nothing and sell the back-month ${o}, which ideally still has plenty of time value.
- **Only time value:** both legs share a strike, so you capture no intrinsic value. Time value shrinks as options go deep ITM or far OTM and peaks ATM, so you need the stock to stay near A.
- **Interval:** the playbook uses one-month calendars. With longer gaps between the months you need to understand "rolling".

**Tips:**
- **"Risk one to make two":** for each \\$1 of debit, aim to get \\$2 back when you close. Check that this looks achievable with a P&L calculator.
- **Early assignment:** you must know how to manage the risk on the short leg (read Overby's early-exercise section).

**At front-month expiry**
- **Breakevens:** can only be approximated. A pricing model must "guesstimate" the back-month value, assuming IV and rates stay constant, which they may not.
- **Sweet spot:** the stock at A when the front month expires.
- **Max profit:** (back-month ${o} value − cost to buy back the front month) − the debit.
- **Max loss:** the debit, though it can't be pinned down exactly at the start because it depends on how the back month performs.

**Time and volatility**
- **Time:** your friend. The front month decays faster.
- **Implied volatility:** you want the stock quiet, but a **rise in IV near front-month expiry** helps. It lifts the back month while barely touching the front month, which has almost no time value left.`;

/** Overby plays 19–26 (paraphrased). */
export const OVERBY_4: Record<string, OverbyNote> = {
  'short-synthetic-future': { md: `**Play 19 · Short combination** (also called synthetic short stock or a combo)
**Setup:** sell a call at A and buy a put at A. The stock should be at or very near A.
**Who:** All-Stars only, because the short call carries unlimited risk.
**When:** bearish.

**Strategy.** The right to sell at A plus the obligation to sell at A if assigned. It behaves almost exactly like short stock.
- Held to expiry, you will probably sell the stock either way: assigned on the call above A, or exercising the put below A. Most people close it before expiry.
- **Usually a credit.** The margin for the short call is small compared with the margin for an actual short sale, which is why people use it: less cash tied up.

**Tips:**
- **Debit or credit?**
  - Stock above A: the call brings in more than the put costs, so a credit.
  - Stock below A: usually a debit.
- **Dividends and carry costs** shift the call/put prices. A newly announced dividend raises puts and lowers calls straight away, which can turn this into a debit.
- **The flip side:** for a stock you want to short ahead of a dividend, this play is useful. A short seller must **pay the dividend** out of their own account; this position doesn't.

**At expiry**
- **Breakeven:** $A + \\text{credit}$ (or $-\\,\\text{debit}$).
- **Sweet spot:** the stock completely tanks.
- **Max profit:** large but limited to $A + \\text{credit}$ (or $-\\,\\text{debit}$), at zero.
- **Max loss:** unlimited.

**Time and volatility**
- **Time:** roughly neutral.
- **Implied volatility:** roughly neutral.` },
  'ratio-call-spread': { md: `**Play 20 · Front spread with calls** (also called a ratio vertical spread)
**Setup:** buy one call at A and **sell two calls at B**, all with the same expiry. The stock is generally at or below A.
**Who:** All-Stars only, because of the unlimited risk on a big rally. Otherwise use a skip-strike butterfly with calls.
**When:** slightly bullish; you want the stock to rise to B and **stop**.

**Strategy.** The right to buy at A and the obligation to sell twice at B.
- **The aim:** buy an ATM or slightly OTM call without paying full price, ideally for a credit or a tiny debit, by selling two B calls.
- **The danger:** one short call is "covered" by the long A call; the **second is naked**, with unlimited risk. If the stock rockets, you're "in for a world of hurt". Watch for abnormal moves and have a stop.

**Tips:**
- **Indexes:** consider index options; they are less volatile.
- **Timing:** the spread is usually worth most near expiry, so run it about 30–45 days out.
- **No naked-call approval?** Buy the stock at the same time, so the second call is covered. It becomes a "covered call on steroids".

**At expiry**
- **Breakevens:**
  - for a debit: $A + \\text{debit}$ and $B + \\text{max profit}$;
  - for a credit: only $B + \\text{max profit}$.
- **Sweet spot:** exactly at B.
- **Max profit:** $(B-A) - \\text{debit}$, or $+\\,\\text{credit}$.
- **Max loss:** for a debit, the debit if the stock falls; for either version, unlimited if the stock goes "way, way up".

**Time and volatility**
- **Time:** your friend. Two short options decay more than one long.
- **Implied volatility:** you generally want it to fall, and more so the closer the stock is to B. A fall shrinks the near-the-money shorts more than the ITM long, and signals a calmer stock that is more likely to finish at B.` },
  'ratio-put-spread': { md: `**Play 21 · Front spread with puts** (also called a ratio vertical spread)
**Setup:** **sell two puts at A** and buy one put at B, all with the same expiry. The stock is generally at or above B.
**Who:** All-Stars only, because of the big risk on a sharp fall. Otherwise use a skip-strike butterfly with puts.
**When:** slightly bearish; you want a dip to A and then a stop.

**Strategy.** The right to sell at B and the obligation to buy twice at A.
- **The aim:** get the B put for a credit or a tiny debit.
- **The danger:** the second short put is uncovered, which creates big downside risk. Use a stop-loss plan.

**Tips:**
- **Indexes:** consider index options.
- **Timing:** about 30–45 days out; the spread is worth most near expiry.

**At expiry**
- **Breakevens:**
  - for a debit: $B - \\text{debit}$ and $A - \\text{max profit}$;
  - for a credit: only $A - \\text{max profit}$.
- **Sweet spot:** exactly at A.
- **Max profit:** $(B-A) - \\text{debit}$, or $+\\,\\text{credit}$.
- **Max loss:**
  - for a debit: the debit if the stock rises, and large but limited to $A + \\text{debit}$ if it goes to zero;
  - for a credit: $A - \\text{credit}$ at zero.

**Time and volatility**
- **Time:** your friend.
- **Implied volatility:** you want it to fall, especially near A.` },
  'call-ratio-backspread': { md: `**Play 22 · Back spread with calls** (also called a ratio volatility spread or "pay later call")
**Setup:** sell one call at A and **buy two calls at B**, with the same expiry. The stock is generally around A.
**Who:** "seasoned" Veterans and up.
**When:** extremely bullish on a highly volatile stock.

**Strategy.** You are selling an ATM short call spread (Play 12) to help pay for the extra OTM call at B.
- **Ideally a small credit,** so that if you are flat wrong and the stock falls you still make a little. Market conditions, time to expiry and the strike gap may force a small debit.
- **Longer expiries** give the stock time to move, but "the marketplace isn't stupid", so they usually cost a debit.
- **Wider strikes** make a credit easier but raise the risk, because the stock must rally further.
- **The expiry chart looks ugly:** a small rise gives the **maximum loss**. That is only the expiry picture, though. Before expiry, a quick move to B with rising IV can already be profitable, but sitting there lets decay bite. Usually you need the stock to keep rising well past B.

**Tip:** consider it just before a big binary event: an FDA decision on a "miracle drug", a major court case or a patent approval.

**At expiry**
- **Breakevens:**
  - for a debit: $B + \\text{max risk}$, where max risk is $(B-A) + \\text{debit}$;
  - for a credit: $A + \\text{credit}$ and $B + \\text{max risk}$, where max risk is $(B-A) - \\text{credit}$.
- **Sweet spot:** the stock goes through the roof.
- **Max profit:** unlimited in theory; "let's just say a lot".
- **Max loss:** $(B-A) - \\text{credit}$ (or $+\\,\\text{debit}$).

**Time decay depends on the setup**
- **Credit trade:**
  - At or above A, decay is the enemy, worst around B where the maximum loss sits.
  - Below A, decay is a friend: you want everything to expire and to keep the credit.
- **Debit trade:** decay is the enemy everywhere.

**Implied volatility.** A rise is almost always good: two long calls against one short, and it signals a swing. The exception is a credit trade with the stock below A, where you would rather IV falls so that everything expires.

**Tool checks.** A probability calculator: is a big enough move likely?` },
  'put-ratio-backspread': { md: `**Play 23 · Back spread with puts** (also called a ratio volatility spread or "pay later put")
**Setup:** sell one put at B and **buy two puts at A**, with the same expiry. The stock is generally around B.
**Who:** "seasoned" Veterans and up.
**When:** extremely bearish on a highly volatile stock.

**Strategy.** You sell an ATM short put spread (Play 13) to fund the extra OTM put at A.
- **Ideally a small credit,** so you still profit a little if the stock rallies.
- **Longer expiries** usually mean a debit; **wider strikes** make a credit easier but raise the risk.
- **The ugly expiry chart:** a small fall gives the maximum loss. Before expiry, a quick drop to A with rising IV can pay off, but you usually need the stock to keep falling well past A.

**Tips:**
- **Cheap protection:** if you own a volatile stock, this can protect against a big drop for less cash than a protective put.
- **Bad news ahead:** consider it before an event you expect to go badly, such as an FDA rejection or a lost lawsuit. Overby cites the banks during the 2008 sub-prime crisis as a real case where it would have made sense.

**At expiry**
- **Breakevens:**
  - for a debit: $A - \\text{max risk}$, with max risk $(B-A) + \\text{debit}$;
  - for a credit: $A - \\text{max risk}$ and $B - \\text{credit}$, with max risk $(B-A) - \\text{credit}$.
- **Sweet spot:** the stock completely tanks.
- **Max profit:** large if the stock goes to zero, though stocks rarely do. "Choose your stock wisely and be realistic."
- **Max loss:** $(B-A) - \\text{credit}$ (or $+\\,\\text{debit}$).

**Time decay**
- **Credit trade:** the enemy below B (worst around A); a friend at or above B.
- **Debit trade:** the enemy everywhere.

**Implied volatility.** A rise is almost always good. The exception is a credit trade with the stock above B, where you would rather everything expires.

**Tool checks.** How likely is the stock to reach your target?` },
  'calendar-call': { md: `**Play 24 · Long calendar spread with calls** (also called a time spread or horizontal spread)
**Setup:**
- sell a call at A in the near month ("front month");
- buy a call at A one month later ("back month").

The stock is generally around A.
**Who:** "seasoned" Veterans and up. Two different expiries demand considerable knowledge.
**When:** you expect minimal movement within a set time frame.

The P&L lines are curved because the back month is still open when the front month expires.

**Strategy**
${CAL_COMMON('call')}
- **Strike choice:** use ATM calls if you expect no move; use slightly OTM calls if mildly bullish, which also lowers the cost.` },
  'calendar-put': { md: `**Play 25 · Long calendar spread with puts** (also called a time spread or horizontal spread)
**Setup:** sell a front-month put at A and buy a back-month put at A one month later. The stock is generally around A.
**Who:** "seasoned" Veterans and up.
**When:** minimal movement within a set time frame.

**Strategy**
${CAL_COMMON('put')}
- **Strike choice:** use ATM puts if you expect no move; use slightly OTM puts if mildly bearish, which also lowers the cost.` },
  'diagonal-call-otm': { md: `**Play 26 · Diagonal spread with calls**
**Setup:**
1. Sell an OTM call at A, about 30 days out (front month).
2. Buy a **further OTM** call at B, about 60 days out (back month).
3. When the front month expires, **sell another call at A** with the same expiry as the B call.

The stock is generally below A.
**Who:** "seasoned" Veterans and up; it needs considerable knowledge.
**When:** neutral during the front month, then neutral to bearish during the back month.

**Strategy.** A **two-step play**, part calendar (Play 24) and part short call spread (Play 12).
- **Step one** is a time-decay play.
- **Step two:** once you sell the second A call, you have **legged into a short call spread**.
- **Pricing:** ideally the whole thing costs nothing or brings in a credit at the start, so the second sale is "all gravy".
- **Interval:** the playbook uses one-month gaps; longer gaps require understanding rolling.

**Tips:**
- **The paradox:** you want some volatility at the start, so you get good prices for the two calls you sell, but you also want the stock to stay stable. That contradiction is why the play is for advanced traders.
- **Early assignment:** know how to manage it on the short legs.

**Breakevens:** can only be approximated with a model ("guesstimate" the back-month value).

**Sweet spot**
- **Step one:** the stock at or around A until the front month expires.
- **Step two:** the stock below A when the back month expires.

**Profit and loss**
- **Max profit:** the credit from selling *both* A calls minus the cost of the B call. It is only known once the second call has been sold.
- **Max loss:** $(B-A) - \\text{credit}$, or $+\\,\\text{debit}$. It also depends on the second sale.

**Time and volatility**
- **Time:**
  - Before front-month expiry it is a friend.
  - After you have sold the second A call, it is roughly neutral.
- **Implied volatility:**
  - Near front-month expiry, a rise helps, because you will get a better price for the second A call.
  - After that it behaves like a short call spread. If you are right (near or below A), you want IV to fall. If you are wrong (near or above B), a rise lifts the long call faster than the short one and hints at a reversal.` },
};
