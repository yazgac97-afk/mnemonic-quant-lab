import type { PassChapter } from './passarelli1';

export const PASS_13: PassChapter = {
  id: 'p13', ch: 13, title: '13 · Delta-neutral trading: trading realized volatility',
  md: `Realised volatility is the annualised standard deviation of **daily** moves, not net direction.
- **Stock A** moves ±\\$0.10 a day and **stock B** ±\\$5 a day, and both end the month unchanged. B is far more volatile.
- **Delta-neutral buyers** profit from movement through **gamma scalping**. **Sellers** profit from quiet through theta, losing less to delta/gamma than theta pays.

### Gamma scalping
- **"Delta neutral" is really gamma trading.** Long gamma means delta grows with a rise and shrinks with a fall.
- **Lock gains by re-hedging:** sell stock after a rise, buy after a fall. That is a scalp: **sell high, buy low**, automatically. **Theta is the daily rent** of this business.
- **The P&L of re-hedging after a move** $\\Delta S$ (gamma held constant):

$$\\text{gain} \\approx \\tfrac12\\,\\Gamma\\,(\\Delta S)^2 \\times 100 \\quad\\text{(per position-gamma unit, per move)}$$

  - **Profits grow with the *square* of the move:** a move twice as big earns four times as much.

### Harry's week (long 20 × 40 calls, short 1,000 shares; Γ +2.80, Θ −\\$50/day, vega +1.15)

| Day | What happened | Hedges | Net |
|---|---|---|---|
| 1 | 40 → 42 → 40 | sell 560 at 42, buy 560 at 40 | **+\\$1,070** (\\$1,120 scalp − \\$50 theta) |
| 2 | dip to 39.60, back to 40 | buy 112, sell 112 | **−\\$5** |
| 3 | steady trend 40 → 42 | sell 140 at each of 40.50, 41, 41.50, 42 | **+\\$90** (4 × \\$35 − \\$50) |
| 4 | **gap open −\\$4** to 38 | buy 1,120 | **+\\$2,190** ($\\tfrac12 \\times 11.2 \\times 4 \\times 100 = 2{,}240$, − 50) |
| 5–6 | weekend | — | **−\\$100** |
| 7 | drift +0.25 | sell 70 | **−\\$41** |

- **A winning week despite four losing days.** Weekends and holidays are a big hurdle for long gamma.
- **The gap made the week:** a big move, and deltas weren't covered too early. On day 3 every hedge was "wrong" (sold below the close), yet the day still made money.
- **Art and science:** you never buy the low and sell the high. Common hedge triggers:
  - the daily standard deviation
  - a fixed percentage or dollar move
  - a time of day
  - "market feel"
  - Find what works for you and your stocks.
- **Go home flat:** cover deltas at the close. You are trading volatility, not direction.

### Gamma, theta and IV
- **More volatile stocks aren't automatically better for scalping:** higher IV means **lower gamma and higher theta** for ATM options.
- **At 25% IV,** \\$50 of theta buys 2.80 gamma. **At 50%,** about \\$90 of theta buys only 1.40 gamma. Gamma is pricier, which pays only if the stock really moves much more.
- **The IV used is your benchmark:**
  - Long gamma bought at 25 needs realised vol above 25 to profit; below it is hard.
  - Short gamma sold at 25 is the mirror image.
  - Hedging skill matters either way: covering too soon cuts profit, too late misses chances.

### Mary's week (short 20 × 40 calls, long 1,000 shares — the mirror trade)
- **Day 1 (40 → 42 → 40):** at −560 deltas she judged the move overbought and did nothing, so theta won: **+\\$50**. *Sometimes the best trades are the ones you don't make.*
- **Day 2 (small dip):** no action, **+\\$50**.
- **Day 3 (trend to 42):** she hedged by buying 280 at 41 and 280 at 42, cutting the runaway delta. Without the 41 hedge it would have been \\$280 worse.
- **Day 4 (gap −\\$4):** delta +11.20. She sold **half** (560 shares) and deliberately went into the weekend long 560, betting on a partial rebound. ≈ **−\\$2,190**.
- **Weekend +\\$100; day 7 (+0.25):** the long 560 deltas helped, gamma bit a little: ≈ **+\\$181**.
- **She ended down.** She sold volatility in a stock that proved volatile (\\$4 on \\$42 is far above 25%).
  - Hindsight: the day-3 purchases lost \\$1,050 (280 bought at 42) and \\$770 (280 at 41) with the stock at 38.25. If the rally had continued, they would have been good buys.
- **Not zero-sum:** Harry's gain ≠ Mary's loss, because each hedged differently.
- **Short-gamma hedging styles:** partial hedges, over-hedging into a trend, daily-σ trigger points, market feel. Selling vol works in quiet markets; **big moves blow you out of the water**.

### Smileys and frowns
- **Before expiry, delta-neutral P&L curves take two shapes:**
  - **Long gamma = smiley:** profit grows as the stock moves either way. Time sinks the middle; at expiry it becomes the kinked V. Higher IV lifts the curve.
  - **Short gamma = frown:** the peak is zero today and falls away on both sides. Time lifts the middle (maximum at the strike at expiry). Lower IV lifts the curve.
- **They show only price, not time or IV.** Judge these trades daily on **gamma vs theta**:
  - Long gamma must scalp enough to pay the day's theta.
  - Short gamma must lose less to movement than theta earns.
- **Chapters 12 and 13 use the same trades with different philosophies:** implied vs realised volatility go hand in hand.`,
};
