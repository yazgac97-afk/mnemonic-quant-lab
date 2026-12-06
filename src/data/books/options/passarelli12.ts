import type { PassChapter } from './passarelli1';

export const PASS_12: PassChapter = {
  id: 'p12', ch: 12, title: '12 · Delta-neutral trading: trading implied volatility',
  md: `Most earlier strategies sold realised volatility for theta, with gamma as the nuisance. From here on, the book is about trading **realised and implied volatility** directly, and how the two interact.

### Direction neutral vs direction indifferent
- **Direction neutral:** you expect no trend. Short iron condors, long calendars, OTM credit spreads. Δ ≈ 0, and movement is the enemy (negative gamma).
- **Direction indifferent:** you want movement (or don't care) but not a particular direction.
  - Rate and dividend plays (conversions, reversals, boxes, dividend plays).
  - Long-gamma trades (bullish realised vol).
  - Implied-vol positions.
- **Delta neutral** is Δ = 0: no immediate gain or loss from small moves. Any option position becomes delta neutral by trading stock.

### The basic example: long calls, short stock
- **Position:** buy 20 ATM 50-delta calls (+1,000 deltas), short 1,000 shares. Stock changes only delta.
- **Greeks:** Γ +2.80, Θ −0.50 (−\\$50/day), vega +1.15 (\\$115 per IV point).
  - Holding long enough can lose even if IV rises. A big move either way can win regardless of IV.
- **At expiry:** below the strike you are short 1,000 shares; above it, long 1,000 (2,000 from exercise − 1,000). The P&L is a **V**. The move must pay for the premium. The bigger and faster, the better.

### Why delta neutral now?
- **Pros used to dominate** because of commissions and margin. Online brokers cut commissions, and **portfolio margining** (since 2007) replaced Reg-T strategy margin for eligible accounts.
  - Margin is based on up/down risk; correlated products such as SPX and SPY offset.
  - A Reg-T protective put needed 50% of the stock plus up to 100% of the put — more than you could lose.
- **The real reason:** to take a position in **volatility**, implied and realised. Delta normally swamps vega, so remove delta.

### Volatility behaves differently from prices
- **IV has no infinity and no zero in practice.** 100–200 happens, but it is not sustainable.
- **Each stock's IV lives in its own range** and **reverts to the mean**, like a rubber band.
- **The rush and the crush:** buyers bid IV up before an anticipated event (earnings, FDA decision), then it collapses 10–20+ points within minutes afterwards ("whacked").
- **The inertia of volatility:** absent a catalyst, a stock keeps its usual daily fluctuation, so IV ≈ realised. Catalysts create divergences you can trade: earnings, the Fed, holidays, lulls, conflict, rumours, takeovers.

### Volatility selling: Susie and the chip stock
- **The pattern:** IV rushed and crushed around the October, January and April earnings. Normal IV without an event is about **25%**; pre-earnings it reached 35 while realised fell to about 13 as the stock waited.
- **The trade, just before the close before the report:** stock 50. Sell 20 one-month 50 calls at **2.10 (35 vol)**, buy **1,100 shares**.
  - Per contract Δ −0.54, so −10.80 + 11.00 = **+0.20**. Γ −1.60, Θ +0.75, vega −1.15.
- **The plan:** "in and out and nobody gets hurt" — hold under a day. The prize is **vega**: −10 points × 1.15 = **+\\$1,150**.
- **Next morning:** IV fell just over 10 points, but the stock rallied \\$2. She bought the calls back at **2.80 (25 vol)** and sold the stock at 52.
  - Calls: $(2.10 - 2.80) \\times 20 \\times 100 = -\\$1{,}400$. Stock: $+2 \\times 1{,}100 = +\\$2{,}200$. **Net +\\$800.**
- **Attribution by greek** (an estimate):
  - Delta $0.20 \\times 2 = +\\$40$.
  - Gamma: delta drifts from 0 to $-1.6 \\times 2 = -3.2$, average −1.6 over \\$2, so ≈ **−\\$320**.
  - Theta **+\\$75** (one day). Vega **+\\$1,150**.
  - Total ≈ \\$945 vs \\$800 actual.
- **Why the estimate is off:** gamma isn't constant (nonlinear for big moves), the greeks are theoretical (no slippage), and IV is rounded (25 vol = 2.796 vs a 2.80 fill).
- **Caveat venditor:** the mean can shift. A disastrous quarter could reset IV higher, and gamma and vega would both hurt. Every ship on the bottom of the ocean had a chart.

### Volatility buying: Bobby, same stock
- **Three days before earnings,** IV is 30 and Bobby expects at least +5 into the report.
- **The trade:** stock 49.70. Buy 20 × 33-day 50 calls at **1.75 (30 vol)**, short **1,000 shares**.
  - Δ +0.51 per contract → +10.2 − 10.0 = **+0.20**. Γ +1.8, Θ −0.64 (−\\$64/day), vega +1.20.
- **The plan:** close just **before** the report, avoiding the crush and the jump.
- **The day before earnings:** IV is 35. Sell the calls at **2.10** and buy the stock back at 50.
  - Calls +\\$700, stock −\\$300 = **+\\$400**.
- **Attribution:**
  - Delta $0.20 \\times 0.30 = +0.06$. Gamma: 1.8 × 0.30 = 0.54 extra delta, average 0.27 × 0.30 ≈ +0.08.
  - Theta $3 \\times -0.64 = -1.92$. Vega $5 \\times 1.20 = +6.00$.
  - ≈ **+\\$422**.
- **Timing via the greeks:** two weeks earlier IV was about 26 (4 points cheaper = +\\$480 of vega), but 14 days of theta would have cost \\$896. Waiting was right.
- **Risks:** IV needed to rise about 1.6 points just to cover three days of theta ($1.92 / 1.20$). An early announcement or an indifferent market could leave IV flat or lower. IV is a function of the market, not of logic.

**The lesson:** judge a delta-neutral trade by the **volatility** at which you get in and out, weighed against the P&L from the other greeks — not just the option prices.`,
};
