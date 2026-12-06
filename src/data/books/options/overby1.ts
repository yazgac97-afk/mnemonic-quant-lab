import type { OverbyNote } from './types';

/** Overby, The Options Playbook — plays 1–3 (paraphrased). Skill levels: Rookies → Veterans → All-Stars. */
export const OVERBY_1: Record<string, OverbyNote> = {
  'long-call': { md: `**Play 1 · Setup:** buy a call at strike A. The stock is generally at or above A.
**Who should run it:** Veterans and up. Overby warns that many rookies start with cheap, short-dated OTM calls bought in bulk; they are not a good first trade. See his Rookies' Corner for better ones.
**When:** you are very bullish ("bullish as a matador").

**Strategy.** The right to buy at A. A call is an alternative to buying the stock: you profit from a rise without carrying all of the downside, and because calls cost less than the stock you can control more shares.
- **Beware over-buying,** especially short-dated OTM calls. Too many contracts *increases* your risk. An option can expire worthless and you lose everything, whereas stock usually keeps some value (Overby jokes about certain bank stocks).

**Options Guy's tips:**
- **Size like stock.** If you normally trade 100 shares, buy one contract; 200 shares, two contracts.
- **Consider an ITM call.** Its higher delta means its value tracks the stock more closely; aim for delta ≥ 0.80. It costs more because of intrinsic value, but "you get what you pay for".

**At expiry**
- **Breakeven:** $A + c$.
- **Sweet spot:** the stock goes through the roof.
- **Max profit:** unlimited in theory (Overby notes he has never seen a stock reach infinity).
- **Max loss:** the premium.
- **Margin:** none once the trade is paid for.

**Time and volatility**
- **Time:** decay is the enemy.
- **Implied volatility:** you want it to rise. That lifts the option and signals a bigger possible swing, which you hope is upward.

**Tool checks.** Use a P&L calculator for breakevens, how the trade changes towards expiry, and the Greeks. Cheap OTM options are usually cheap for a reason, so check the probability of finishing ITM. Look for bullish technical signals.` },
  'long-put': { md: `**Play 2 · Setup:** buy a put at strike A. The stock is generally at or below A.
**Who:** Veterans and up.
**When:** you are very bearish ("bearish as a grizzly").

**Strategy.** The right to sell at A.
- Without puts, the only way to profit from a fall is to short the stock, which has unlimited risk if the price rises.
- With puts the risk is just the premium. If the stock rises you deliver nothing: let the puts expire, or sell them if they still have value.
- **Beware over-buying,** especially short-dated OTM puts; you can lose the whole investment.
- Puts can also protect stock you own ("protective puts", Play 7).

**Tips:**
- **Size like a short sale.** 100 shares short corresponds to one put; 200 shares to two.
- **Consider an ITM put** for a delta of −0.80 or beyond. It costs more because of intrinsic value, but you get what you pay for.

**At expiry**
- **Breakeven:** $A - p$.
- **Sweet spot:** the stock tanks.
- **Max profit:** large, $A - p$ if the stock goes to zero. Stocks rarely go to zero, though, so don't plan to buy an Italian sports car after one trade.
- **Max loss:** the premium.
- **Margin:** none once the trade is paid for.

**Time and volatility**
- **Time:** the enemy.
- **Implied volatility:** you want it to rise; you hope the swing is downward.

**Tool checks.** A P&L calculator for breakevens and Greeks; a probability calculator, since cheap OTM puts are cheap for a reason; bearish technical signals.` },
  'short-call': { md: `**Play 3 · Short call** (also called a naked or uncovered call)
**Setup:** sell a call at strike A. The stock is generally below A.
**Who:** All-Stars only. Selling calls on stock you don't own is only for the most advanced traders, "not for the faint of heart".
**When:** bearish to neutral.

**Strategy.** You are obliged to sell stock at A if assigned. You want the call to expire worthless, which is why most people sell OTM.
- **Payoff:** a small profit if the stock stays below A, but **unlimited** risk if it rises.
- **Why traders do it:** selling far-OTM options has a high probability of success.
- **Discipline:** have a stop-loss plan and watch the trade closely.

**Tips:**
- **Put A about one standard deviation OTM** at the start. That raises the probability of success, but the further out the strike, the less premium you collect.
- **Consider index options** instead of single stocks. Indexes have historically been less volatile, because moves in their component stocks partly cancel.

**At expiry**
- **Breakeven:** $A + c$.
- **Sweet spot:** large. Anywhere at or below A gives the maximum profit, which is why the trade tempts people.
- **Max profit:** the premium.
- **Max loss:** unlimited in theory. Above A you keep losing money ("and some hair"), so stick to your stop.
- **Margin:** see Overby's margin appendix.

**Time and volatility**
- **Time:** your friend. You want the option's price to head to zero, which also makes buying it back cheaper.
- **Implied volatility:** you want it to fall, for the same reason.

**Tool checks.** A P&L calculator; a probability calculator to confirm A is about one standard deviation OTM; bearish technical signals.` },
};
