import type { PassChapter } from './passarelli1';

export const PASS_15: PassChapter = {
  id: 'p15', ch: 15, title: '15 · Straddles and strangles',
  md: `Straddles and strangles are the **purest ways to buy and sell volatility**, both realised and implied.

### Long straddle: buy a call and a put, same strike and expiry
- **When:** you expect a big move but don't know the direction. Breakout hints: CCI, Bollinger bands, pennants, or a fundamental catalyst.
- **Example:** \\$70 stock, one-month 70 call 2.25 + 70 put 2.00 = **4.25**. At expiry, worthless at 70; **breakevens 65.75 and 74.25**. One option can only fall to zero; the other has open-ended profit.
- **Active traders don't hold to expiry.** Movement is better *earlier* (time value remains). Positive gamma gives the smiley-face P&L; **scalp gamma** as the stock oscillates. Theta is the rent: pay it only while the volatility lasts.
- **The big V (vega):** two long options at one strike means double vega. A 0.05 vega call plus a 0.05 put is about \\$10 per IV point per straddle.
  - Buy realised vol and you also buy implied vol, like it or not. A winning gamma trade can lose on IV; a vega bet can be eaten by theta.
- **Choose the month:** short-dated means more gamma and less vega (good for an expected burst of movement). For a vega view, buy the month that is cheap.
- **Don't buy right before earnings:** that's buying after the rush and before the crush. Buy volatility *before* the move is priced in. Buy the rumour, sell the news; buy low, sell high on the vol chart.
- **Legging out:** take profits by selling calls after rallies and puts after declines (instead of trading stock). That locks gains and reduces risk together.

### Susan's Acme Brokerage straddle (stock 74.80)
- **30-day context:** price 66.94–78.66; realised 36–47%, now 36; IV 34–55%, now 36. Still high for a broker, with a Fed meeting ahead. She buys "vol on the dip".
- **The trade:** 20 × July 75 straddles (call 2.90 + put 2.85) = **5.75**. Δ +0.85, Γ +2.16, **Θ −\\$207/day, vega +\\$335/point**.
- **Week 1:** realised 34, IV 36. Scalps +\\$1,100; the straddle is 5.10 bid, so −\\$200 net if sold.
- **Week 2:**
  - By Tuesday IV is 40 and the straddle 5.20, a scratch (−\\$1,100 + \\$1,100).
  - After the FOMC the stock jumps \\$4+ and falls back: **+\\$5,200 of scalps**.
  - IV is crushed to 30; the straddle is sold at **3.50**. Week-two profit +\\$2,000.
- **Lesson:** gamma saved it, mostly from one or two wild days. IV rose, but not fast enough to beat theta. Without the Fed jolt it would have lost.

### Short straddle: sell a call and a put, same strike
- **Highest return of the vol-selling strategies, and one of the riskiest trades.**
- **The 70 straddle sold for 4.25:** max gain 4.25 at exactly 70; losses below **65.75** and above **74.25**, open-ended. Negative gamma bleeds before expiry.
- **Pin risk:** at-the-money options may or may not be assigned. Pay 0.05–0.10 to close before expiry rather than wake up Monday with an unknown stock position.
- **Risk is a matter of perspective:** the gamma/theta numbers can look comfortable, but the rare blow-up can end a career.
- **Manage it:**
  - Hedge adverse deltas with stock or by buying back options. Every hedge locks in a loss.
  - Keep the **at-expiry diagram** in mind; time is the payout.
  - Exception: when IV is extreme versus both realised and its own history, a short straddle gives concentrated negative vega for a quick IV drop (with double the gamma).

### John's XYZ short straddle
- **Context:** usually IV ≈ 20 and realised 15–20. Recently realised 22 (high 26), IV 26 (range 24–30), stock 104.75 in a 102.05–111.71 channel.
- **The trade:** sell 10 Sept 105 straddles at **5.40** (2.70 + 2.70). Δ +0.26, Γ −1.18, Θ +\\$120/day, vega −2.09.
  - The goal is IV → 20: $6 \\times 2.09 \\approx +\\$1{,}254$.
- **Week 1:** the stock rises to 106, then 107.30 (Δ ≈ −3). Instead of hedging he places a stop to buy at 107.50; it isn't hit. The stock retraces to 105.50; IV 23; the straddle is offered at **4.10**.
- **Week 2:** a gap to **109** (+\\$3.50), but IV *fell* to 22 (IV often drops as stocks rise). The straddle is offered at **4.75**, still a winner. He closes: nobody went broke taking a profit.
  - A gap to 115 would have been ugly.

### Synthetic straddles
- **Any single leg becomes a straddle with stock** (a call is a put, chapter 6).
- **Example:** \\$40 stock, 60 days, 25 vol, 4%. The 40 call has Δ 0.55, Γ 0.096, Θ −0.016, vega 0.064. Two 40 calls plus short 100 shares behave almost exactly like a 40 straddle.
- **The only difference** is the cash or margin for the stock, small under portfolio margining.

### Long strangle: buy an OTM call and an OTM put
- **Cheaper, and needs a bigger move** than a straddle. (Buying ITM call + ITM put is a "long guts" strangle.)
- **On the \\$70 stock:** buy the 75 call 0.60 + 65 put 0.40 = **1.00**. Breakevens **64 and 76**; nothing between 65 and 75.
- **Susan's alternative:** 20 × Acme 70–80 strangles (80 call 1.05 + 70 put 1.30) = **2.35**, about 40% of the straddle's cost. Γ +1.70 vs +2.16, with smaller vega and theta.
  - A \\$5 rally to 79.80 earns the straddle about 1.50 (≈ +25%) and the strangle about 1.15 (≈ +50%).
  - Rallies usually soften IV. Near the strangle's call strike the vegas converge (2.66 vs 2.67).

### Short strangle: sell an OTM call and an OTM put
- **More wiggle room than a straddle, for less premium.** (Selling ITM options is a "short guts" strangle.)
- **Sold at 1.00:** max gain between 65 and 75; losses below **64** and above **76**.
- **Vega losses are temporary** (all time value dies at expiry). **Gamma losses can be permanent and profound.** The real goal is theta.
- **John's version:** sell 10 three-week 100–110 strangles at **1.80**. Γ −0.91 and vega −1.61 (vs −1.18 and −2.09 for the straddle). Breakevens **98.20 / 111.80** (straddle: 99.60 / 110.40).
  - He picks the month with the highest theta (the front, −0.71 and −0.58 for the next two) and can roll monthly.
  - **Devil's advocate:** scan the news for reasons *not* to sell.
- **Check IV against realised:**
  - Much higher IV may mean the market knows something, though it pays more if nothing happens.
  - Lower IV means selling too cheaply.
  - Ideal: IV above realised by roughly 2–20%.

### Limiting risk and price sense
- **Takeovers, political shocks and lawsuits** cause 3σ+ moves. Buy farther-OTM wings, turning the straddle into an **iron butterfly** or the strangle into an **iron condor**, so a disaster isn't a catastrophe.
- **How cheap is too cheap?** Selling a two-month 45–55 strangle for 0.10 risks dollars to make a dime, whatever realised volatility says.`,
  examples: [
    { struct: 'long-straddle', ex: { S: 70, K: [70], prem: [2.0, 2.25], note: 'Passarelli ch.15: one-month 70 straddle bought for 4.25 (breakevens 65.75 / 74.25).' } },
    { struct: 'short-straddle', ex: { S: 104.75, K: [105], prem: [2.7, 2.7], note: 'Passarelli ch.15: John sells 10 XYZ September 105 straddles at 5.40 (breakevens 99.60 / 110.40).', days: 21 } },
    { struct: 'long-strangle', ex: { S: 70, K: [65, 75], prem: [0.4, 0.6], note: 'Passarelli ch.15: 65–75 strangle bought for 1.00 (breakevens 64 / 76).' } },
    { struct: 'short-strangle', ex: { S: 104.75, K: [100, 110], prem: [0.85, 0.95], note: 'Passarelli ch.15: John sells 10 XYZ 100–110 strangles at 1.80 (breakevens 98.20 / 111.80); the 100 put at 0.85 is implied by the 1.80 total.', days: 21 } },
  ],
};
