import type { OverbyNote } from './types';

const FLY_IV = (mid: string, wings: string) => `**Implied volatility depends on where the stock is.**
- **Near ${mid}:** you want IV to **fall**. It shrinks the near-the-money options you sold at ${mid}, which raises the spread's value, and it suggests the stock will stay put.
- **Near or beyond ${wings}:** you generally want IV to **rise**, especially close to expiry. It lifts the long option nearest the money more than the shorts.`;

const INDEX_TIP = `**Tip:** consider index options; indexes have historically been less volatile, because component moves partly cancel.`;

/** Overby plays 27–33 (paraphrased). */
export const OVERBY_5: Record<string, OverbyNote> = {
  'diagonal-put-otm': { md: `**Play 27 · Diagonal spread with puts**
**Setup:**
1. Sell an OTM put at B in the front month.
2. Buy a **further OTM** put at A one month later (back month).
3. When the front month expires, sell another B put with the back-month expiry.

The stock is generally above B.
**Who:** "seasoned" Veterans and up.
**When:** neutral during the front month, then neutral to bullish.

The P&L lines are curved because the back-month put is still open.

**Strategy.** A two-step play: a calendar with puts (Play 25) that becomes a short put spread (Play 13) once you sell the second B put. Ideally it is put on for a credit or a small debit. With intervals longer than one month you need to understand rolling.

**Tips:**
- **The same paradox as Play 26:** you want some volatility, for better prices on the two puts you sell, but a stable stock.
- **Early assignment:** know how to manage it.

**Breakevens:** model-based approximations only.

**Sweet spot**
- **Step one:** the stock around B until the front month expires.
- **Step two:** above B at back-month expiry.

**Profit and loss**
- **Max profit:** the credit from both B puts minus the cost of the A put. It is known only after the second sale.
- **Max loss:** $(B-A) - \\text{credit}$, or $+\\,\\text{debit}$. It also depends on the second sale.

**Time and volatility**
- **Time:** a friend before front-month expiry, then roughly neutral.
- **Implied volatility:**
  - A rise near front-month expiry helps you sell the second put for more.
  - After that it behaves like a short put spread. If you are right (near or above B), you want IV to fall. If you are wrong (near or below A), a rise helps.

**Tool checks.** Use an option pricing calculator to "guesstimate" the value of the second B put.` },
  'long-call-butterfly': { md: `**Play 28 · Long butterfly spread with calls**
**Setup:** buy a call at A, **sell two at B**, buy one at C. Equally spaced strikes, one expiry; the stock is generally at B.
**Who:** "seasoned" Veterans and up. The sweet spot is narrow and there are three different options to trade.
**When:** you expect minimal movement within a set time frame.

**Strategy.** A long call spread (Play 10) plus a short call spread (Play 12), meeting at B.
- **The ideal:** the B and C calls expire worthless while you capture the intrinsic value of the A call.
- **Cheap but unlikely:** selling two B options makes it low-cost, so the risk/reward is tempting, but the odds of hitting the sweet spot are fairly low.
- **Directional bias:** placing B slightly ITM or OTM can make it cheaper and gives it a direction. B above the stock is bullish; B below is bearish, though for a bearish butterfly you would usually use puts.

${INDEX_TIP}

**At expiry**
- **Breakevens:** $A + \\text{debit}$ and $C - \\text{debit}$.
- **Sweet spot:** exactly at B.
- **Max profit:** $(B - A) - \\text{debit}$.
- **Max loss:** the debit.

**Time and volatility**
- **Time:** your friend. You want everything except the A call to expire, with the stock exactly at B.
- ${FLY_IV('B', 'A or C')}` },
  'long-put-butterfly': { md: `**Play 29 · Long butterfly spread with puts**
**Setup:** buy a put at A, **sell two at B**, buy one at C. Equally spaced strikes, one expiry; the stock is generally at B.
**Who:** "seasoned" Veterans and up, for the same reasons as Play 28.
**When:** minimal movement within a set time frame.

**Strategy.** A short put spread (Play 13) plus a long put spread (Play 11), meeting at B.
- **The ideal:** the A and B puts expire while you capture the C put's intrinsic value.
- **Cheap but unlikely,** like the call version.
- **Directional bias:** B above the stock is bullish (you would usually use calls for that); B below is bearish.

${INDEX_TIP}

**At expiry**
- **Breakevens:** $A + \\text{debit}$ and $C - \\text{debit}$.
- **Sweet spot:** exactly at B.
- **Max profit:** $(C - B) - \\text{debit}$.
- **Max loss:** the debit.

**Time and volatility**
- **Time:** your friend.
- ${FLY_IV('B', 'A or C')}` },
  'long-iron-butterfly': { md: `**Play 30 · Iron butterfly**
**Setup:** buy a put at A, sell a put at B, sell a call at B, buy a call at C. Equally spaced strikes, one expiry; the stock is generally at B.
**Who:** "seasoned" Veterans and up; it has a narrow sweet spot and four legs.
**When:** minimal movement within a set time frame.

**Strategy.** A short put spread (Play 13) plus a short call spread (Play 12), meeting at B. Because both are short spreads, it can be put on for a **credit**.
- **The ideal:** every option expires worthless with the stock at B. That is unlikely, so you will probably pay something to close.
- **Directional bias:** B above the stock is bullish; B below is bearish.

**Tips:**
- **Commissions:** four legs usually cost more than a long butterfly, so some investors prefer the long butterfly. Overby notes this hurts less with a low-cost broker.
- **Indexes:** consider index options.

**At expiry**
- **Breakevens:** $B \\pm \\text{credit}$.
- **Sweet spot:** exactly at B, so all four options expire.
- **Max profit:** the credit.
- **Max loss:** $(B - A) - \\text{credit}$.

**Time and volatility**
- **Time:** your friend.
- **Implied volatility:**
  - Near B, you want IV to fall. The two short options shrink, which makes the position cheaper to close, and a calm stock is more likely to stay at B.
  - Below A or above C, a rise helps, especially near expiry, because the near-the-money long option gains more than the shorts. That also makes the position cheaper to close.` },
  'skip-strike-call-butterfly': { md: `**Play 31 · Skip-strike butterfly with calls** (also called a broken-wing or split-strike butterfly)
**Setup:** buy a call at A, **sell two at B**, **skip C**, buy a call at D. Equally spaced strikes, one expiry; the stock is generally at or below A.
**Who:** "seasoned" Veterans and up; it has a narrow sweet spot and four legs.
**When:** slightly bullish; you want a rise to B and then a stop.

**Strategy.** A short call spread (Play 12) tucked inside a long call butterfly (Play 28).
- **The dead strike:** you would buy *and* sell a C call, so the two cancel and C becomes a "dead strike".
- **Cheap to enter:** the embedded short spread funds the butterfly, so it can be done for a **credit** or a small debit.
- **More risk:** that embedded short spread adds risk compared with a normal butterfly.
- **More directional:** you want a modest rise, but not beyond B. Then the B and D calls approach zero and you keep the A call's value.
- **Managing risk:** it is usually opened with the stock at or near A, so a big rally is needed before you reach the maximum loss.

${INDEX_TIP}

**At expiry**
- **Breakevens:**
  - for a credit: $C + \\text{credit}$;
  - for a debit: $A + \\text{debit}$ and $C - \\text{debit}$.
- **Sweet spot:** exactly at B.
- **Max profit:** $(B - A) - \\text{debit}$, or $+\\,\\text{credit}$.
- **Max loss:** $(D - C) - \\text{credit}$, or $+\\,\\text{debit}$.

**Time and volatility**
- **Time:** your friend.
- ${FLY_IV('B', 'A or D')}

**Tool checks.** When using it as a bullish play, look for directional technical signals.` },
  'skip-strike-put-butterfly': { md: `**Play 32 · Skip-strike butterfly with puts** (also called a broken-wing or split-strike butterfly)
**Setup:** buy a put at A, **skip B**, **sell two at C**, buy a put at D. Equally spaced strikes, one expiry; the stock is generally at or above D.
**Who:** "seasoned" Veterans and up.
**When:** slightly bearish; you want a fall to C and then a stop.

**Strategy.** A short put spread (Play 13) tucked inside a long put butterfly (Play 29).
- **The dead strike:** the B legs would cancel, so B is the dead strike.
- **Cheap to enter, more risk:** it can be done for a credit or a small debit, with more risk than a normal butterfly.
- **The ideal:** a modest fall, but not beyond C. The A and C puts approach zero and you keep the D put's value.
- **Managing risk:** it is usually opened with the stock near D, so a big fall is needed before the maximum loss.

${INDEX_TIP}

**At expiry**
- **Breakevens:**
  - for a credit: $B - \\text{credit}$;
  - for a debit: $D - \\text{debit}$ and $B + \\text{debit}$.
- **Sweet spot:** exactly at C.
- **Max profit:** $(D - C) - \\text{debit}$, or $+\\,\\text{credit}$.
- **Max loss:** $(B - A) - \\text{credit}$, or $+\\,\\text{debit}$.

**Time and volatility**
- **Time:** your friend.
- ${FLY_IV('C', 'D or A')}` },
  'inverse-skip-call-butterfly': { md: `**Play 33 · Inverse skip-strike butterfly with calls** (also called an inverse broken-wing or split-strike butterfly)
**Setup:** sell a call at A, **buy two at B**, skip C, sell a call at D. Equally spaced strikes, one expiry; the stock is generally around A.
**Who:** "seasoned" Veterans and up.
**When:** extremely bullish on a highly volatile stock.

**Strategy.** A call back spread (Play 22) with a twist: selling an extra call at D lowers the cost but **caps the profit**.
- **When it fits:** you are expecting an enormous rally, in very volatile times when wide moves are more likely.
- **Why sell the D call:** when IV is high, option prices rise regardless of the stock, so you need help paying for the trade.
- **Ideally a credit,** so you make a little even if you are completely wrong. A small debit may be unavoidable, depending on the market, time to expiry and the strike gap.
- **Wider strikes** make a credit easier but raise the risk.
- **The ugly expiry chart:** a small rise gives the maximum loss. Early on, a quick move to B with rising IV can show a profit, but lingering there lets decay bite. You generally need a rally to D or beyond.

**Tip:** consider it on stocks with ATM implied volatility of **150% or more** in your expiry month, such as a drug company awaiting FDA approval of a "miracle drug" when you expect good news.

**At expiry**
- **Breakevens:**
  - for a debit: $C + \\text{debit}$;
  - for a credit: $A + \\text{credit}$ and $C - \\text{credit}$.
- **Sweet spot:** at or above D.
- **Max profit:** $(D - C) - \\text{debit}$, or $+\\,\\text{credit}$.
- **Max loss:** $(B - A) + \\text{debit}$, or $-\\,\\text{credit}$.

**Time decay depends on the setup**
- **Credit trade:**
  - Below A, decay is a friend, since you keep the credit.
  - Between A and C, it is the enemy, worst at B where the maximum loss sits.
  - From above C towards D, it is a friend again, eroding the D short.
- **Debit trade:** the enemy below C, then a friend from C towards D.

**Implied volatility**
- **Right** (near or above D): you want IV to fall, which shrinks the A and D shorts.
- **Wrong** (stuck around B): you want IV to rise. It lifts the near-the-money B calls more than the shorts and hints at a bigger swing.
- **Credit trade below A:** you want IV to fall, so that everything expires.

**Tool checks.** How likely is a big enough move?` },
};
