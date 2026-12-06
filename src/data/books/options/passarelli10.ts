import type { PassChapter } from './passarelli1';

export const PASS_10: PassChapter = {
  id: 'p10', ch: 10, title: '10 · Wing spreads: condors and butterflies',
  md: `Wing spreads do something stock can't: **profit from a truly neutral market**, month after month. They have many moving parts, but at heart they are **break-even analysis trades**. Each is simply two vertical spreads.

### The family (A < B < C < D, equal wing widths, same expiry)
- **Long condor:** +A, −B, −C, +D, all calls or all puts (e.g. +70 / −75 / −90 / +95 calls). **Short condor:** the reverse.
- **Short iron condor:** +A put, −B put, −C call, +D call (put credit spread + call credit spread). **Long iron condor:** the reverse (two debit spreads).
- **Long butterfly:** +A, −2B, +C, all calls or all puts (e.g. 50 / 60 / 70). **Short butterfly:** the reverse.
- **Short iron butterfly:** +A put, −B put, −B call, +C call. **Long iron butterfly:** the reverse.
- **"Long" means opened for a debit, "short" for a credit.** What really matters is which strikes you own.
  - **Naming warning:** Cohen (and this app's structure catalogue) names the iron spreads the other way round. Cohen's *long* iron condor / butterfly (long wings, short guts, credit) is Passarelli's *short* one.
  - Long condor ≡ short iron condor, and long butterfly ≡ short iron butterfly (same strikes), because a call debit spread ≡ a put credit spread.
  - The best case: debit spreads finish fully ITM, credit spreads fully OTM.
- **Income traders sell the guts and buy the wings:** they want low realised volatility. Butterflies need the stock *at* the middle strike; condors need it *between* the short strikes. The wings cap the loss.

### Kathleen's UPS butterfly (UPS 70.65, sideways view to July)
- **Trade:** buy July 65 call 6.60, sell 2 × 70 calls 2.50, buy 75 call 0.40 = **debit 2.00**.
- **Two verticals:** a 65–70 bull call spread (wants ≥ 70) and a 70–75 bear call spread (wants ≤ 70). Ideal close: exactly 70.
- **At expiry:**
  - Below 65: lose 2.00.
  - At 70: $5 - 2 = 3.00$ profit.
  - Above 75: lose 2.00.
  - **Breakevens 67 and 73** (65 + 2; 70 + 3).
- **Alternatives:**
  - The **iron butterfly** has the same profile, using OTM puts (often tighter bid–ask).
  - The **iron condor** (buy 60 put 0.20, sell 65 put 0.50, sell 75 call 0.40, buy 80 call 0.05) = **credit 0.65**, i.e. the 60–65 put spread at 0.30 plus the 75–80 call spread at 0.35.
    - Max loss **4.35**: below 60 the put spread loses 4.70 but the call spread earns 0.35; above 80, symmetric.
    - Breakevens **64.35 / 75.65**, 2.65 wider on each side than the fly.
  - **Risk and reward stay parallel:** a wider range and a higher win rate mean a smaller payout.

### Keys to success
1. **Technicals:** a flat, non-volatile chart; trendlines, support and resistance; ADX or MACD showing no trend.
2. **Fundamentals:** nothing on the agenda — no earnings, no FDA decision.
3. **The numbers must make sense for your risk tolerance.** Is 0.65 to make worth 4.35 at risk here?

### Greeks and wing spreads
- **Vega is small** (and four legs means commissions and margin), so retail traders rarely trade IV with wings; pros and portfolio-margin accounts can.
- **Their real strength is the breakevens.** Only one vertical can lose at expiry, since the stock can't be both higher and lower. Iron condor sellers "double dip" by selling two credit spreads, but must still watch both sides.

### Directional butterflies: Ross and Walgreen
- **Trade:** WAG at 33.50, target 36 in a month, 31 days. Buy the 35 call 1.15, sell 2 × 36 calls 0.80, buy the 37 call 0.55 = **debit 0.10**. It is the 35–36 bull spread (0.35) paid for by selling the 36–37 spread (0.25).
- **Fly vs call spread:** risk 0.10 vs 0.35, max reward 0.90 vs 0.65. But a big overshoot above 37 makes the fly a loser. That suits trending, *low-volatility* stocks.
- **Greeks at 33.50:** Δ +0.008, Γ −0.004, Θ +0.001, vega −0.001.
  - At expiry the fly gains 0.90 over a 2.50 move, an "average delta" of $0.90/2.50 \\approx 0.36$, yet today's delta is only 0.008.
  - A quick jump to 36 shows almost no profit. **Theta has to deliver it.** Butterflies are never purely directional.
- **Bearish version:** all OTM puts (or ITM calls), with the guts at the target.

### Strike selection: three looks at the condor
- **Too close:** QQQ 55.95, 31 days: 54–55–57–58 iron condor for a 0.63 credit (max risk 0.37). Breakevens 54.37 / 57.63, only about −2.8% / +3%. A likely long-run loser.
- **Too far:** DJX 135.20, 51 days, low-IV 2007: a 120–123–142–145 iron condor.
  - The 120 put is offered at 0.25 and the 123 is bid 0.25, so the put spread sells for **zero**. The call spread brings a dime, against 3.00 of risk.
  - About a year later the DJX was roughly 50% lower. Unexpected volatility happens.
- **About one standard deviation:** treat IV as an annualised σ (10% IV on \\$100 gives a ±1σ range of 90–110 over a year, about 68%). De-annualise to expiry:

$$\\sigma_{\\text{price}} \\approx \\frac{IV}{\\sqrt{256}} \\times \\sqrt{\\text{trading days to expiry}} \\times S$$

  - **SPX 1241, IV 23.2%, 50 calendar days = 35 trading days:** $\\frac{0.232}{16}\\sqrt{35} \\times 1241 \\approx 106.45$.
  - The ±1σ range is **1134.55–1347.45** (≈ 68%), so sell the **1135 puts and the 1350 calls** for about a two-thirds chance.
  - This is the traders' shortcut ($\\sqrt{256} = 16$), not an exact formula.

### Be selective
- **The payoff is lopsided:** a 1σ iron condor wins about 2/3 of the time, but max profit to max loss is often below 1:3 (risk \\$4–5 to make \\$1).
- **The edge problem:** if options are priced efficiently, trading at fair value breaks even. Non-market-makers sell the bid and buy the offer ("giving up the edge"), so the strategy loses on average **unless** you have a reason to think the stock will be *quieter than implied*.
- **Sell 1σ condors only when you believe in more than a two-thirds chance of neutrality,** based on technicals, fundamentals, vol analysis and feel.

### Managing an iron condor
- **Setup:** stock 90, IV 16.5%, 41 days (σ ≈ 5). Sell 10 × (buy 80 put 0.05, sell 85 put 0.35, sell 95 call 0.55, buy 100 call 0.05) = **credit 0.80** (\\$800). Max loss \\$4,200, about a 2/3 chance to keep the \\$800.
- **A week later the stock rallies to 93.** The spread is worth about 1.10 (−\\$300). Delta is now **−2.54** (like short 254 shares); theta +0.230.
- **Choices:**
  - **Do nothing** (take your lumps). Only for proven traders.
  - **Close everything.** No opinion means no position.
  - **Close piecemeal:**
    - Buy back the 85 puts at 0.07 (a no-brainer).
    - Keep the worthless 80 puts as a free lottery ticket.
    - The danger is the 95–100 call spread: closing it for a small loss beats risking \\$4,200.
  - **If you now expect a rally,** buy back the 85 puts and the 95 calls. What is left is a **long strangle** (80 puts + 100 calls), effectively long ten 100 calls with Δ +0.96. That positions you for the move.

### Retail vs pro
- **Retail likes iron condors:** limited risk, high probability, and a rare way to profit from non-movement (in stocks only delta can be traded). People tell the winning stories.
- **Pros trade volatility with wings,** sometimes **buying the guts and selling the wings.**
  - **Joe's CRM condor** (stock 104.32, 59 days, ×100): sell Feb 90 calls 17.40, buy 95s 13.75, buy 115s 3.80, sell 120s 2.55 = **credit 2.40**.
  - Delta and gamma are flat; **vega ≈ +\\$400 per IV point; theta ≈ −\\$150 a day.**
  - A 5-point IV pop must come within about **13 days**: $5 \\times 400 = \\$2{,}000$ of vega vs $13 \\times 150 = \\$1{,}950$ of theta.
  - Use it ahead of uncertainty (product launch, recall, management change). **Buy the rumour, sell the news:** once the news is out, IV falls.`,
  examples: [
    { struct: 'long-call-butterfly', ex: { S: 70.65, K: [65, 70, 75], prem: [6.6, 2.5, 0.4], note: 'Passarelli ch.10: Kathleen buys the UPS July 65–70–75 call butterfly for 2.00 (breakevens 67 / 73, max 3.00).' } },
    { struct: 'long-iron-condor', ex: { S: 70.65, K: [60, 65, 75, 80], prem: [0.2, 0.5, 0.4, 0.05], note: 'Passarelli ch.10 (his “short iron condor”, Cohen’s long iron condor): the UPS 60–65–75–80 iron condor for a 0.65 credit (breakevens 64.35 / 75.65, max loss 4.35).' } },
    { struct: 'long-call-butterfly', ex: { S: 33.5, K: [35, 36, 37], prem: [1.15, 0.8, 0.55], note: 'Passarelli ch.10: Ross’s directional Walgreen 35–36–37 call fly for 0.10 (max 0.90 at 36).', days: 31 } },
    { struct: 'long-iron-condor', ex: { S: 90, K: [80, 85, 95, 100], prem: [0.05, 0.35, 0.55, 0.05], note: 'Passarelli ch.10: 80–85–95–100 iron condor for 0.80 with the stock at 90, 41 days (max loss 4.20).', days: 41 } },
  ],
};
