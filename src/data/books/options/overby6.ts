import type { OverbyNote } from './types';

const FLY_IV2 = (mid: string, wings: string) => `**Implied volatility:**
- **Near ${mid}:** you want IV to fall. It shrinks the near-the-money shorts and suggests the stock will stay put.
- **Near or beyond ${wings}:** you generally want IV to rise. It lifts the long option nearest the money more than the shorts.`;

/** Overby plays 34–40 (paraphrased). */
export const OVERBY_6: Record<string, OverbyNote> = {
  'inverse-skip-put-butterfly': { md: `**Play 34 · Inverse skip-strike butterfly with puts** (also called an inverse broken-wing or split-strike butterfly)
**Setup:** sell a put at D, **buy two at C**, skip B, sell a put at A. Equally spaced strikes, one expiry; the stock is generally around D.
**Who:** "seasoned" Veterans and up.
**When:** extremely bearish on a highly volatile stock.

**Strategy.** A put back spread (Play 23) with an extra put sold at A.
- **Why sell the A put:** when IV is high, options are expensive regardless of the stock, so the extra sale cuts the cost. It also sets a floor on your profit.
- **When it fits:** you expect an enormous fall, in very volatile times.
- **Ideally a credit,** so you make a little even if the stock rallies. A small debit may be unavoidable.
- **Wider strikes** make a credit easier but raise the risk.
- **The ugly expiry chart:** a small fall gives the maximum loss. Early on, a quick drop to C with rising IV can show a profit, but lingering there lets decay bite. You need a fall to A or below.

**Tip:** consider it when ATM IV is **150% or more**. Overby cites the banks in the 2008 sub-prime crisis as a real case where it would have made sense.

**At expiry**
- **Breakevens:**
  - for a debit: $B - \\text{debit}$;
  - for a credit: $D - \\text{credit}$ and $B + \\text{credit}$.
- **Sweet spot:** at or below A.
- **Max profit:** $(B - A) - \\text{debit}$, or $+\\,\\text{credit}$.
- **Max loss:** $(D - C) + \\text{debit}$, or $-\\,\\text{credit}$.
- **Margin:** see the appendix.

**Time decay depends on the setup**
- **Credit trade:**
  - Above D, decay is a friend, since you keep the credit.
  - Between D and B, it is the enemy, worst at C where the maximum loss sits.
  - Below B towards A, it is a friend again, eroding the A short.
- **Debit trade:** the enemy above B, then a friend from B towards A.

**Implied volatility**
- **Right** (near or below A): you want IV to fall, which shrinks the D and A shorts.
- **Wrong** (stuck around C): you want IV to rise. It lifts the near-the-money C puts more than the shorts and hints at a bigger swing.
- **Credit trade above D:** you want IV to fall, so everything expires.` },
  'christmas-tree-call-butterfly': { md: `**Play 35 · Christmas tree butterfly with calls**
**Setup:** buy a call at A, **skip B**, **sell three at C**, buy two at D. Equally spaced strikes, one expiry; the stock is generally around A.
**Who:** "seasoned" Veterans and up.
**When:** slightly bullish; you want a rise to C and then a stop.

**Strategy.** One long call spread A–C (Play 10) plus **two** short call spreads C–D (Play 12).
- **Unequal widths:** the long spread skips B, so it is twice as wide as each short spread. For example, a 5.00-wide A–C spread against 2.50-wide C–D spreads.
- **Directional:** where a normal call butterfly is neutral, this one leans bullish. The stock needs to rise a little to reach the sweet spot.
- **Cheaper, but riskier:** it is usually cheaper than a normal butterfly. Above C, though, profit falls away **twice as fast**, because you are short two narrower spreads, so it can turn into a loss quickly.
- **The ideal:** the C and D options expire while the A call keeps its full value.

**Tips:**
- **Start lower for more bullishness:** the further the stock is below A when you open, the more bullish the trade. It costs less, so the maximum loss is lower, but the stock needs a bigger move.
- **When calls are pricey:** with its bullish bias, it can be a cheap substitute for a long call (Play 1) when IV makes calls too expensive, especially if you expect IV to **fall** after the move. A call owner wants IV to rise; here you want it to fall.

**At expiry**
- **Breakevens:** $A + \\text{debit}$ and $D - \\tfrac{1}{2}\\,\\text{debit}$.
- **Sweet spot:** exactly at C.
- **Max profit:** $(C - A) - \\text{debit}$.
- **Max loss:** the debit.

**Time and volatility**
- **Time:** your friend. You want everything except the A call to expire.
- ${FLY_IV2('C', 'A or D')}` },
  'christmas-tree-put-butterfly': { md: `**Play 36 · Christmas tree butterfly with puts**
**Setup:** buy a put at D, **skip C**, **sell three at B**, buy two at A. Equally spaced strikes, one expiry; the stock is generally around D.
**Who:** "seasoned" Veterans and up.
**When:** slightly bearish; you want a fall to B and then a stop.

**Strategy.** One long put spread D–B (Play 11) plus **two** short put spreads B–A (Play 13).
- **Unequal widths:** the long spread is twice as wide as each short spread (for example 5.00 against 2.50).
- **Directional:** it leans bearish; the stock must drop a little to reach the sweet spot.
- **Cheaper, but riskier:** below B, the profit erodes twice as fast and the trade can quickly lose.
- **The ideal:** the A and B options expire while the D put keeps its full value.

**Tips:**
- **Start higher for more bearishness:** the further the stock is above D when you open, the more bearish, cheaper and lower-risk it is, but you need a bigger fall.
- **When puts are pricey:** it is an affordable substitute for a long put (Play 2) when high IV makes puts too expensive, especially if you expect IV to fall after the move.

**At expiry**
- **Breakevens:** $D - \\text{debit}$ and $A + \\tfrac{1}{2}\\,\\text{debit}$.
- **Sweet spot:** exactly at B.
- **Max profit:** $(D - B) - \\text{debit}$.
- **Max loss:** the debit.

**Time and volatility**
- **Time:** your friend. You want everything except the D put to expire.
- ${FLY_IV2('B', 'D or A')}` },
  'long-call-condor': { md: `**Play 37 · Long condor spread with calls**
**Setup:** buy a call at A, sell at B, sell at C, buy at D, with one expiry. The stock is generally between B and C.
**Who:** Veterans and up.
**When:** minimal movement within a set time frame.

**Strategy.** An **ITM long call spread** (Play 10) plus an **OTM short call spread** (Play 12).
- **The ideal:** the short spread expires worthless while the long spread reaches full value, with A and B both ITM.
- **Placement:** usually the stock sits halfway between B and C; off-centre gives a bullish or bearish tilt.
- **Strike gaps:** A–B usually equals C–D, but the **B–C gap can be widened** for a bigger sweet spot.
- **Versus a butterfly:** a wider sweet spot, but a smaller potential profit.

**Tips:**
- **Short strikes:** place B and C about one standard deviation from the stock. That raises the chance of success but lowers the profit.
- **Timing:** about 30–45 days out, to catch the accelerating decay.

**At expiry**
- **Breakevens:** $A + \\text{debit}$ and $D - \\text{debit}$.
- **Sweet spot:** anywhere between B and C.
- **Max profit:** $(B - A) - \\text{debit}$.
- **Max loss:** the debit.

**Time and volatility**
- **Time:** your friend. You want C and D to expire while A and B keep their intrinsic value.
- ${FLY_IV2('or between B and C', 'A or D')}

**Tool checks.** Confirm that B and C are about one standard deviation away.` },
  'long-put-condor': { md: `**Play 38 · Long condor spread with puts**
**Setup:** buy a put at A, sell at B, sell at C, buy at D, with one expiry. The stock is generally between B and C.
**Who:** Veterans and up.
**When:** minimal movement within a set time frame.

**Strategy.** An **ITM short put spread** (Play 13) plus an **OTM long put spread** (Play 11).
- **The ideal:** the short spread expires worthless while the long spread reaches full value, with C and D ITM.
- **Placement:** the stock is usually centred between B and C; off-centre gives a directional tilt.
- **Strike gaps:** A–B usually equals C–D; the B–C gap can be widened for a bigger sweet spot.
- **Versus a butterfly:** a wider sweet spot, less profit.

**Tips:** B and C about one standard deviation away; about 30–45 days out.

**At expiry**
- **Breakevens:** $A + \\text{debit}$ and $D - \\text{debit}$.
- **Sweet spot:** between B and C.
- **Max profit:** $(D - C) - \\text{debit}$.
- **Max loss:** the debit.

**Time and volatility**
- **Time:** your friend. You want A and B to expire while C and D keep their intrinsic value.
- ${FLY_IV2('or between C and B', 'D or A')}` },
  'long-iron-condor': { md: `**Play 39 · Iron condor**
**Setup:** buy a put at A, sell a put at B, sell a call at C, buy a call at D, with one expiry. The stock is generally between B and C.
**Who:** Veterans and up.
**When:** minimal movement within a set time frame.

**Strategy.** An **OTM short put spread** (Play 13) plus an **OTM short call spread** (Play 12).
- **Why some prefer it:** it is more attractive to some than the long call or put condor because you **receive a credit** straight away.
- **Placement:** the stock is usually centred between B and C; off-centre gives a directional tilt.
- **Strike gaps:** A–B usually equals C–D; the B–C gap can be widened for a bigger sweet spot.
- **Versus an iron butterfly:** a wider sweet spot, less profit.

**Tips:**
- **Let it expire:** you want all four options to expire worthless, which means no commission to exit.
- **Short strikes:** B and C one standard deviation or more away. That raises the chance of success but lowers the profit.
- **Timing:** about 30–45 days out.

**At expiry**
- **Breakevens:** $B - \\text{credit}$ and $C + \\text{credit}$.
- **Sweet spot:** between B and C.
- **Max profit:** the credit.
- **Max loss:** $(B - A) - \\text{credit}$.

**Time and volatility**
- **Time:** your friend. You want all four options to expire worthless.
- **Implied volatility:**
  - Near or between B and C, you want IV to fall. Everything shrinks, ideally to zero, and a calm stock is more likely.
  - Near or beyond A or D, a rise helps the near-the-money long option more than the shorts, which makes the position cheaper to close.

**Tool checks.** Confirm that B and C are about one standard deviation away.` },
  'double-diagonal': { md: `**Play 40 · Double diagonal**
**Setup:**
- buy an OTM put at A, about 60 days out (back month);
- sell an OTM put at B, about 30 days out (front month);
- sell an OTM call at C, about 30 days out;
- buy an OTM call at D, about 60 days out.

The stock is generally between B and C. If it is still there when the front month expires, **sell another B put and another C call** with the back-month expiry.
**Who:** All-Stars only.
**When:** minimal movement over **at least two expiry cycles**.

**Strategy.** It starts as a call diagonal (Play 26) plus a put diagonal (Play 27): two time-decay plays that exploit the front month decaying faster.
- **Not as hard as it looks:** it is simply a bet on the stock staying quiet over several cycles.
- **Placement:** the stock is usually centred between B and C; off-centre gives a directional bias.
- **The goal:** the stock stays between B and C, so the shorts expire and you keep the premium. The bought A put and D call cap the risk if the stock moves more than expected.
- **Debit or credit?** Try for a credit. The front-month shorts have less time value than the back-month longs, though, so you may need a small debit, recovered when you sell the second round.
- **Rolling:** near front-month expiry, buy back the front-month shorts and sell a new B put and C call with the back-month expiry. Most traders close the front month *before* it expires, to avoid the risk of a price gap over the weekend after expiry.
- **The result:** once every leg shares one expiry, you have an **iron condor** (Play 39). The goal is unchanged: everything expires OTM and you keep the total credit.
- **Why prefer it to a long-dated iron condor?** You collect the B and C premiums **twice**.

**Tips:**
- **Intervals:** the playbook uses 30/60 days. Longer back months are possible, but you need to understand rolling.
- **"Gamma week":** when short, be very careful in the final week before expiry. A front-month short that is ITM gains value much faster than the back-month longs. If a short looks like it will finish ITM, consider rolling it *before* that last week.
- **Early assignment:** know how to manage it on the shorts.

**Breakevens:** approximate only, using a pricing model with several expiries and assuming IV and rates stay constant, which they may not.

**Sweet spot.** It is not straightforward.
- Finishing near B or C at the first expiry helps a little, because the replacement option you sell is nearer the money and has more time value.
- But it also raises the risk of the trade turning bad if the move continues past the short strike.
- It is easiest to manage if the stock sits right between B and C throughout.

**Profit and loss**
- **Max profit:** the front-month B and C credit plus the second-round B and C credit, minus the cost of the A and D longs. It can only be "guesstimated" at the start.
- **Max loss at the start:**
  - for a credit, $(B - A) - \\text{credit}$;
  - for a debit, $(B - A) + \\text{debit}$.
  - Deduct the second-round premium once you have sold it. It can't be computed exactly at the start.

**Time and volatility**
- **Time:** your friend. Ideally everything expires worthless.
- **Implied volatility:**
  - A rise around front-month expiry is welcome, because the second round sells for more.
  - After that it behaves like an iron condor. Between B and C, you want IV to fall. Near or beyond A or D, a rise helps the near-the-money long.` },
};
