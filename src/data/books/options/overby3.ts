import type { OverbyNote } from './types';

const VERT_IV = (good: string, bad: string, dir: string) => `**Implied volatility depends on where the stock is.**
- **If you are right** (the stock is near or beyond ${good}): you want IV to **fall**, ${dir}
- **If you are wrong** (the stock is near or beyond ${bad}): you want IV to **rise**, for two reasons. It lifts the near-the-money option faster than the far one, which helps the spread, and it signals a bigger possible swing, hopefully in your direction.`;

/** Overby plays 10–18 (paraphrased). */
export const OVERBY_3: Record<string, OverbyNote> = {
  'bull-call-spread': { md: `**Play 10 · Long call spread** (also called a bull call spread or vertical spread)
**Setup:** buy a call at A and sell a call at B, with the same expiry. The stock is generally at or above A and below B.
**Who:** Veterans and up.
**When:** bullish, with an upside target.

**Strategy.** You have the right to buy at A and the obligation to sell at B if assigned. It is an alternative to a long call (Play 1): the cheaper B call offsets part of the A call's cost. Your risk falls, and you give up some potential profit in return.

**Tips:**
- **Volatility drop:** owning one call and being short another largely neutralises a fall in IV.
- **Timing:** the spread usually reaches full value near expiry. If you close early, you want little time value left in the short call, so consider shorter spreads, about 30–45 days out.

**At expiry**
- **Breakeven:** $A + \\text{debit}$.
- **Sweet spot:** at or above B, but not so far above that you regret not just buying a call. Even then, you played it smart and made money.
- **Max profit:** $(B - A) - \\text{debit}$.
- **Max loss:** the debit.
- **Margin:** none once the trade is paid for.

**Time and volatility**
- **Time:** roughly neutral. It erodes the long (bad) and the short (good).
- ${VERT_IV('B', 'A', 'which shrinks the near-the-money short call faster than the ITM long call and lifts the spread\'s value.')}` },
  'bear-put-spread': { md: `**Play 11 · Long put spread** (also called a bear put spread or vertical spread)
**Setup:** sell a put at A and buy a put at B, with the same expiry. The stock is generally at or below B and above A.
**Who:** Veterans and up.
**When:** bearish, with a downside target.

**Strategy.** You have the right to sell at B and the obligation to buy at A if assigned. It is an alternative to a long put (Play 2): the cheaper A put offsets part of the cost, reducing your risk at the price of some profit.

**Tips:**
- **High IV:** when implied volatility is unusually high, for example around earnings, prefer this spread to a lone put, because the short put largely neutralises a later fall in IV.
- **Timing:** the spread is worth most near expiry. Consider about 30–45 days out, so little time value remains in the short put if you close early.

**At expiry**
- **Breakeven:** $B - \\text{debit}$.
- **Sweet spot:** at or below A.
- **Max profit:** $(B - A) - \\text{debit}$.
- **Max loss:** the debit.
- **Margin:** none once the trade is paid for.

**Time and volatility**
- **Time:** roughly neutral.
- ${VERT_IV('A', 'B', 'which shrinks the near-the-money short put faster than the ITM long put.')}` },
  'bear-call-spread': { md: `**Play 12 · Short call spread** (also called a bear call spread or vertical spread)
**Setup:** sell a call at A and buy a call at B, with the same expiry. The stock is generally below A.
**Who:** "seasoned" Veterans and up.
**When:** bearish, or neutral if A is OTM.

**Strategy.** You are obliged to sell at A if assigned and have the right to buy at B. It is an alternative to a naked short call (Play 3): the cheaper B call caps the risk on a rally, but it also reduces your credit.

**Tips:**
- **Let it expire:** the goal is for both options to expire worthless, which also means **no commission to exit**.
- **Strike A:** about one standard deviation OTM raises the probability of success. The further OTM, the smaller the credit.
- **Timing:** about 30–45 days out to catch the accelerating decay, depending on the stock and IV.

**At expiry**
- **Breakeven:** $A + \\text{credit}$.
- **Sweet spot:** at or below A, so both options expire.
- **Max profit:** the credit.
- **Max loss:** $(B - A) - \\text{credit}$.
- **Margin:** see the appendix.

**Time and volatility**
- **Time:** somewhat positive. It erodes the short (good) more than the long (bad).
- **Implied volatility:**
  - If you are right (near or below A), you want IV to fall, shrinking both options towards expiring worthless.
  - If you are wrong (near or above B), you want IV to rise, which lifts the near-the-money long call faster than the ITM short one, and signals a possible swing back down.

**Tool checks.** A probability calculator to confirm A is about one standard deviation OTM.` },
  'bull-put-spread': { md: `**Play 13 · Short put spread** (also called a bull put spread or vertical spread)
**Setup:** buy a put at A and sell a put at B, with the same expiry. The stock is generally above B.
**Who:** "seasoned" Veterans and up.
**When:** bullish, or neutral if B is OTM.

**Strategy.** You are obliged to buy at B if assigned and have the right to sell at A. It is an alternative to a naked short put (Play 4): the cheaper A put caps the risk on a fall, but reduces the credit.

**Tips:**
- **Let it expire:** both options ideally expire worthless, so there is no commission to exit.
- **Strike B:** about one standard deviation OTM; further out means a smaller credit.
- **Timing:** about 30–45 days out.

**At expiry**
- **Breakeven:** $B - \\text{credit}$.
- **Sweet spot:** at or above B.
- **Max profit:** the credit.
- **Max loss:** $(B - A) - \\text{credit}$.
- **Margin:** see the appendix.

**Time and volatility**
- **Time:** somewhat positive.
- **Implied volatility:**
  - If you are right (near or above B), you want IV to fall.
  - If you are wrong (near or below A), you want IV to rise, which lifts the near-the-money long put faster than the ITM short and signals a swing, hopefully upward.

**Tool checks.** A probability calculator to confirm B is about one standard deviation OTM.` },
  'long-straddle': { md: `**Play 14 · Long straddle**
**Setup:** buy a call and a put, both at A, with the same expiry. The stock is generally at A.
**Who:** "seasoned" Veterans and up. It looks simple, but making money needs fairly advanced forecasting skill.
**When:** you expect a big swing but don't know the direction.

**Strategy.** The best of both worlds: the right to buy *and* the right to sell at A, but those rights are not cheap.
- It is usually built ATM, or at the nearest strike.
- Owning both options is expensive, especially on a volatile stock, so you need a sizeable swing just to break even.
- **The volatility play:** advanced traders buy straddles when IV is abnormally low for no obvious reason, so the options may be undervalued. They buy cheap, wait for IV to rise and close at a profit.

**Tips:**
- **News events:** look for news that could cause an unusually big move, such as earnings.
- **The earnings test:** for a short straddle (two weeks or less) ahead of earnings, chart the stock's past earnings dates. Did it move at least **1.5 times the cost of your straddle**? If it didn't on any of the last three announcements, don't trade it. "Lie down until the urge goes away."

**At expiry**
- **Breakevens:** $A \\pm \\text{debit}$.
- **Sweet spot:** the stock shoots to the moon or goes straight down the toilet.
- **Max profit:** unlimited on the upside; on the downside, $A - \\text{debit}$.
- **Max loss:** the debit.
- **Margin:** none once the trade is paid for.

**Time and volatility**
- **Time:** your "mortal enemy". It erodes both options, so it works doubly against you.
- **Implied volatility:** you really want it to rise, lifting both options and signalling a swing. A **volatility crunch** hurts twice over.

**Tool checks.** For a volatility play, you want IV abnormally low compared with historical volatility.` },
  'short-straddle': { md: `**Play 15 · Short straddle**
**Setup:** sell a call and a put, both at A, with the same expiry. The stock is generally at A.
**Who:** All-Stars only. It is mainly for professionals who watch their accounts full-time, "not a trade you manage from the golf course".
**When:** you expect minimal movement, and you should be very sure the stock will stay near A.

**Strategy.** You are obliged to sell at A and obliged to buy at A if assigned.
- Two premiums mean much more income than selling a single option, but the risk is unlimited on the upside and substantial on the downside.
- **The volatility play:** advanced traders sell when IV is abnormally high for no obvious reason, so the options may be overpriced. They wait for IV to fall and close at a profit.

**Tip:** even if you accept high risk, consider a **short strangle** (Play 17), which has a wider sweet spot.

**At expiry**
- **Breakevens:** $A \\pm \\text{credit}$.
- **Sweet spot:** exactly at A, so both options expire. That is very hard to predict. "Good luck with that."
- **Max profit:** the credit.
- **Max loss:** unlimited on a rally; on a fall, large but capped at $A - \\text{credit}$.
- **Margin:** see the appendix.

**Time and volatility**
- **Time:** your best friend, working doubly for you.
- **Implied volatility:** you really want it to fall. A rise hurts twice and signals a swing.

**Tool checks.** For a volatility play, you want IV abnormally high compared with historical volatility.` },
  'long-strangle': { md: `**Play 16 · Long strangle**
**Setup:** buy a put at A and a call at B, with the same expiry. The stock is generally between A and B.
**Who:** "seasoned" Veterans and up; it needs advanced forecasting skill.
**When:** you expect a swing but don't know the direction.

**Strategy.** The right to sell at A and the right to buy at B. Compared with the straddle (Play 14), the strikes are split. Both options are OTM, so it costs less, but the stock must move **even further** before you profit.

**Tips:**
- **News events:** look for news such as earnings.
- **Straddle or strangle?** Unless you are very sure of a very large move, consider a straddle instead. It costs more, but the stock does not need to move as far to reach the breakevens.

**At expiry**
- **Breakevens:** $A - \\text{debit}$ and $B + \\text{debit}$.
- **Sweet spot:** the moon or the toilet.
- **Max profit:** unlimited on the upside; on the downside, $A - \\text{debit}$.
- **Max loss:** the debit.
- **Margin:** none once the trade is paid for.

**Time and volatility**
- **Time:** your mortal enemy.
- **Implied volatility:** you really want it to rise; a volatility crunch is doubly painful.` },
  'short-strangle': { md: `**Play 17 · Short strangle**
**Setup:** sell a put at A and a call at B, with the same expiry. The stock is generally between A and B.
**Who:** All-Stars only, for traders who "like to live dangerously" and watch their accounts constantly.
**When:** you expect minimal movement.

**Strategy.** You are obliged to buy at A and to sell at B if assigned, betting that the stock stays between them and both options expire.
- Two premiums mean more income, but unlimited upside risk and substantial downside risk.
- To avoid that, consider an **iron condor** (Play 39).
- Like the short straddle, it can be a bet on IV falling from abnormally high levels.

**Tip:** put A and B at least one standard deviation from the stock price at the start. That raises the chance of success but lowers the credit.

**At expiry**
- **Breakevens:** $A - \\text{credit}$ and $B + \\text{credit}$.
- **Sweet spot:** at or between A and B.
- **Max profit:** the credit.
- **Max loss:** unlimited on a rally; on a fall, capped at $A - \\text{credit}$.
- **Margin:** see the appendix.

**Time and volatility**
- **Time:** your best friend.
- **Implied volatility:** you really want it to fall.

**Tool checks.** Confirm that both options are about one standard deviation OTM, and that IV is abnormally high compared with historical volatility.` },
  'long-synthetic-future': { md: `**Play 18 · Long combination** (also called synthetic long stock or a combo)
**Setup:** buy a call at A and sell a put at A. The stock should be at or very near A.
**Who:** All-Stars only, because the short put carries substantial risk.
**When:** bullish.

**Strategy.** The right to buy at A plus the obligation to buy at A if assigned.
- It is called **synthetic long stock** because its risk/reward is nearly identical to owning the stock.
- Held to expiry, you will probably end up buying the stock at A either way: exercise the call if the stock is above A, or be assigned on the put if it is below.
- **Why not just buy the stock? Leverage.** There is no up-front cost for the shares. You need some margin for the short put and usually pay a small debit, but both are small next to the stock price.
- Most people close it before expiry; they are only after the leverage.

**Tips:**
- **Debit or credit?** The stock is rarely exactly at A.
  - Above A, the call usually costs more than the put, so you pay a debit.
  - Below A, the put brings in more, so you get a credit.
- **Dividends and carry costs matter.** If a company that has never paid a dividend announces one, the stock is expected to drop by the dividend on the ex-date. Puts rise and calls fall immediately, regardless of the stock price. If the puts then cost more than the calls, you can put the trade on for a credit. Keep an eye on dividends.

**At expiry**
- **Breakeven:** $A + \\text{debit}$ (or $-\\,\\text{credit}$).
- **Sweet spot:** the stock goes through the roof.
- **Max profit:** unlimited.
- **Max loss:** large but limited to $A + \\text{debit}$ (or $-\\,\\text{credit}$).
- **Margin:** see the appendix.

**Time and volatility**
- **Time:** roughly neutral.
- **Implied volatility:** roughly neutral.` },
};
