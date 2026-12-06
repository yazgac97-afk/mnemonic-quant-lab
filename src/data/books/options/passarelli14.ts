import type { PassChapter } from './passarelli1';

export const PASS_14: PassChapter = {
  id: 'p14', ch: 14, title: '14 · Studying volatility charts',
  md: `A **volatility chart** plots implied volatility (IV) and realised volatility (30-day historical) together. It shows whether IV is high or low against its own history, and answers three questions about realised vol:
1. Have the last 30 days been more or less volatile than usual?
2. What is the stock's typical volatility range?
3. How volatile was it around past recurring events?

The **divergences and convergences** of the two lines tell the volatility story. Passarelli groups the near-infinite patterns into nine.

### The nine patterns

| # | Realised | Implied | Typical meaning and trade |
|---|---|---|---|
| 1 | ↑ | ↑ | News-heavy "stocks du jour" (tech bubble, iPhone launch, the 2011 sell-off). Long vol bought early wins. At IV 50 vs realised 35, is gamma worth its theta? With news coming, high IV is reasonable; with no news it may be irrational exuberance, a (white-knuckle) vol-selling candidate. |
| 2 | ↑ | → | A one-off move not expected to repeat, or realised catching up to steady IV. Buying long before the rise means theta bleeds you first; selling just before it means gamma losses with no crush. |
| 3 | ↑ | ↓ | Stock more volatile, options cheaper. When the lines cross with IV in the low part of its range, there is value in buying vol (gamma/theta favourable, IV historically cheap). Also the post-earnings crush: vega loses about 10 points, but gamma can win as realised doubles (28 → 53). |
| 4 | → | ↑ | Atypical: realised 20–24 while IV climbs 24 → 30+ with no news. Possibly just high tide. Sell vol 5–10 points above realised, expecting convergence. |
| 5 | → | → | Boring stock. IV in the high teens vs realised in the low teens for months is a **seller's environment** (delta-neutral short calls, calendars, iron condors). The edge is statistical, so beware negative scalping and trends. |
| 6 | → | ↓ | Convergence: IV 33 collapses to realised ≈ 22 within days, or slowly as long-vol market makers capitulate and lower their offers. A 1–3 point gap can last; 7–10 points can't last without reason. **Arbitrage** forces it closed. |
| 7 | ↓ | ↑ | The classic **rush** before earnings or an FDA decision (hundreds of vol points in small biotechs). Predictable but hard to trade: on the news IV is crushed while the stock jumps, so vega and gamma fight. Many traders skip these events. |
| 8 | ↓ | → | Realised drifts 30 → 23 while IV holds about 25, often just a lack of news. It is hard to sell vol that is cheap historically, or to buy vol priced above realised. |
| 9 | ↓ | ↓ | A scary period ends (lawsuit settled, rumour denied, unpopular CEO leaves): IV 75 → 55, then realised 50s → below 25, with IV following. Mean reversion. |

### Reading tips
- **Spikes and mesas:**
  - A sharp temporary jump in IV is a **spike** (news of an event to come).
  - A one-day jump in 30-day realised vol forms a **mesa**: one big move stays in the 30-day window for 30 days (e.g. 20 → 40), then drops out just as abruptly. The whole month wasn't necessarily volatile.
- **The options market reacts to stock volatility, not the reverse.** When IV moves, look for the reason in the stock. Reasons for rising vol are easier to find than for falling vol (usually just no news).
- **Hedging intervals must adapt** (pattern 8).
  - Covering at IV-based one-day σ points covers too early when realised exceeds implied, and too late when it falls below.
  - Fixed intervals (say every \\$0.50) may need to shrink as volatility ebbs (to \\$0.40).
- **When history is unusable** (long turmoil, a spin-off, a merger), use **peers**. Substitutable stocks in one industry trade at similar realised, and so implied, volatilities.
- **Combine the vol chart with a price chart** to see trends and decide when to hedge.
- **The bottom line:** vol charts plus current-vs-past comparisons tell you whether options are **cheap or expensive**.`,
};
