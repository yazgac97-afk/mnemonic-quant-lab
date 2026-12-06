import type { PassChapter } from './passarelli1';

export const PASS_17: PassChapter = {
  id: 'p17', ch: 17, title: '17 · Putting the greeks into action',
  md: `The book is a "how-come" more than a "how-to". Learning has three steps:
1. **Study:** books, articles, classes.
2. **Paper trade:** real markets, fake money. See how strategies behave in reality versus theory.
3. **Showtime:** real money changes how you trade. Start with 1–2 lots until decisions are rational and emotions are in check.

It takes years. Getting rich quick is a poor motive. Trading is about winning, beating the market and being smart; wealth is a by-product of hard work.

### Choosing between strategies with the greeks
**Trading is situational:** the same bullish view can call for different trades.

**Arlo and Agilent (A):**
- **The setup:** a six-week uptrend; close-to-close vol is flat but intraday ranges are much larger. Earnings in a week, but IV is still **cheap** against its history.
- **The constraints:** a short-term trade, not held through earnings, so theta matters little. He wants **big positive vega** and **positive gamma**.
  - That rules out short puts, put credit spreads and verticals, which spread off gamma and vega and need time.
- **The choice: buy a call,** in the **front month** (about three weeks). Most gamma, and the front month's IV should rise most into earnings.

**Luke and US Steel (X):**
- **The setup:** a steady uptrend, earnings done, no events. Target 31 → 34 over a few weeks. Vol is **mid-priced**.
- **The constraints:** a multi-week hold means theta matters; he wants vega as close to zero as possible. Just a delta play.
- **The choice: a debit call spread** with the long call somewhat ITM and the short call at **34**.
  - It starts with almost no theta or vega. As the stock approaches 34, positive theta kicks in.
  - Better than a long call (optimised greeks) and better than an OTM bull put spread (vega, and a bigger delta).
- **For every scenario there is one position whose greeks best exploit it.**

### Managing trades: Know Thy Risk
- **Know the greeks of every trade and of the whole portfolio, always.** At-expiry diagrams give the end-point risks; the greeks give the incremental ones.
- **Always know your up and down risk** at benchmark moves. 3σ+ moves are rare but happen (the 2010 flash crash: the Dow fell 1,000+ points in moments).
  - "I hit unexpected traffic" works for being late, not for losing the savings. **Plan for the unexpected.**
- **The HAPI (Hope And Pray Index)** is a contra-indicator. When you're bargaining with the options gods, take the loss and move on.
- **You control two numbers: entry price and exit price.**
  - Enter with a forecast, an estimate of the probability of success, the payout vs the loss, and your risk tolerance. That prevents knee-jerk reactions.
  - **Good traders are good at losing money:** they cut losses quickly and let profits run. Thinking in probabilities is the hardest skill.
- **The Would I Do It Now? rule** (chapter 5): with no position, would I put this on now at these prices? It filters out the noise when deciding to hold, close or adjust.

### Adjusting
- **The trade:** HAL at 36.85, 10 days. Sell 10 February **35–36–38–39 iron condors at 0.45**.
  - Greeks: Δ −6.80, Γ −119.20, Θ +21.90, vega −12.82. Neutral.
- **If HAL rises,** negative gamma builds a short delta, and theta fades as the stock nears a long strike.
  - **Now bullish:** close it. **Now bearish:** let the short delta work. **Still neutral at the new level:** re-centre.
- **A common adjustment — roll the call spread up:**
  - Buy 10 × 38 calls and sell 10 × 39 calls (closing the old call spread).
  - Buy 10 × 39 calls and sell 10 × 40 calls (opening the new one).
  - The result is short 10 Feb **35–36–39–40** iron condors.
- **The principle:** the **position's greeks must reflect your outlook.** When the market changes the greeks so they no longer match, adjust them back.

The greeks help with finding trades, planning execution, managing, adjusting and exiting. Use them on every trade.`,
  examples: [
    { struct: 'long-iron-condor', ex: { S: 36.85, K: [35, 36, 38, 39], prem: [0.15, 0.3, 0.35, 0.05], note: 'Passarelli ch.17: HAL February 35–36–38–39 iron condor sold for 0.45 with 10 days left (leg prices are illustrative splits of the 0.45 total; only the total is given in the book).', days: 10 } },
  ],
};
