import type { PassChapter } from './passarelli1';

export const PASS_5: PassChapter = {
  id: 'p5', ch: 5, title: '5 · Introduction to volatility-selling strategies',
  md: `Besides death and taxes, one thing is certain: **every option's time value goes to zero**. Profiting from that is not easy, because there is only profit where there is risk.

### The trade-off
- **Selling volatility** means **negative vega** (the risk that IV rises) and **negative gamma** (the risk that the stock moves too much). You want the stock *not* to move.
- **The reward comes through theta.** Positive theta means time works for you; you are **paid to take the risk of movement**.
- **Gamma and theta go together.** Long options are +Γ and −θ; short options are −Γ and +θ. Bigger |Γ| comes with bigger |θ|. For many strategies, gamma-versus-theta is what drives the P&L most.
- **Why sellers should still watch the Greeks.**
  - Many income traders ignore them, with some logic: if you hold to expiry to collect *all* the time value, interim IV changes and daily decay don't matter. At expiry the stock is either past breakeven or it isn't.
  - But plans change. A momentum stock trader who sees bad news break support cuts the loss early. **The Greeks give an option seller the same flexibility to exit early.**

### Naked call: Brendan and Johnson & Johnson
- **The setup:**
  - JNJ has traded in a 60–65 channel for months. Near the 65 resistance, Brendan considers selling calls.
  - He checks for no trend (an ADX/DMI filter), any news that might spark a rally (a takeover?), and that earnings are almost two months away.
- **The trade:** the Nov 65 call (four weeks out, before earnings) is 0.66 / 0.68 with the stock at 64. He sells **10 at 0.66**.
  - Max profit \\$660; breakeven **65.66**; unlimited risk.
- **Pre-plan the pain threshold.** He will buy back at **1.10**, using a GTC stop order or a mental stop. How far can JNJ rise before the calls are *offered* at 1.10?
  - The offer must rise $1.10 - 0.68 = 0.42$.
  - Using delta only (Δ = −0.34):

$$\\Delta S \\approx \\frac{\\Delta \\text{option}}{|\\Delta|} = \\frac{0.42}{0.34} \\approx 1.24$$

  - **Including gamma** (Γ = −0.15), use the **average** delta over the move:

$$\\Delta S \\approx \\frac{\\Delta \\text{option}}{|\\Delta| + |\\Gamma|/2} = \\frac{0.42}{0.34 + 0.075} \\approx 1.01$$

  - So a rise of about **\\$1.01** hits his stop.
- **Slippage:** the gap between the assumed price and the actual fill, caused by the bid/ask spread.
  - JNJ's near-dated options are only 0.01–0.03 wide, which leaves room.
  - With a 0.70-wide market (say 0.40 / 1.10), even a few cents' rise would put 1.10 out of reach. Tight markets mean lower transaction costs.
- **The "Would I Do It Now?" rule.** If material news changes your view, ask: *if I had no position, would I put this on now at current prices?* If not, get out.
  - Example: after news, JNJ is 64.50 and the call 0.75. Would he short at 0.75 now, for 0.09 more premium with the stock 0.50 nearer the strike?
  - If the news made him bullish: no, so exit with a small loss now rather than a bigger one later.
- **Theta helps the decision.** Theta grows as expiry nears and as the call approaches ATM.
  - At 64.50 he would collect about **\\$18 a day** (1.80 × 10 contracts). Is \\$18 a day worth the risk of a continued rise?
  - As the reward (theta) grows, so does the risk (gamma).
- **Vega:** small but real. A rise in IV makes the 1.10 stop arrive sooner. It matters less, because the trade only loses at expiry if the stock goes through the strike.

### Naked put: Stacie
- **The view:** JNJ will test 65 again, maybe break it on strong fundamentals.
- **The trade:** the Nov 65 put is 1.75 / 1.80 with the stock at 64. She sells **10 at 1.75**.
  - It is slightly ITM, so it has a high delta, which allows an early profit if the move comes quickly.
  - Max profit \\$1,750; breakeven **63.25**.
- **Delta +0.65 per contract** behaves like being long about **650 shares**. This is a directional trade, not just Brendan's trade flipped.
- **Taking profit early** ("nobody ever went broke taking a profit"):
  - A \\$1 rise cuts the put by about $[0.65 + (-0.15)/2] \\times 1 = 0.73$, with theta small by comparison.
  - **Allow for slippage:** measure from the 1.80 **offer**, not the 1.75 fill, so the put would be offered at about $1.80 - 0.73 = 1.07$. That is a profit of 0.68.
  - Would I do it now, short 65 puts at 1.07 with JNJ at 65, the move already done and 28 days left for it to reverse? Unless she now expects a strong breakout, **take the money and run**.
- **If it goes wrong,** she exits if JNJ bounces off about **64 resistance**, and rides it if it drifts above.
  - She will lose at most 1.00 a contract. Ignoring theta and vega, that happens at about 63.28.
  - Theta helps over time and more as the stock rises; if the stock falls, deeper ITM means less theta.

### The double whammy
- **Vega:** about −0.07 a contract at 64.
- **A fall hurts twice.** A falling JNJ probably comes with **rising IV**, so delta and vega both work against her.

| Vega of the 65 put | stock ↑ → |
|---|---|
| 28 days | 0.046, 0.053, 0.060, 0.066, 0.070, 0.072, 0.071 |
| 21 days | 0.035, 0.043, 0.050, 0.056, 0.060, 0.062, 0.061 |
| 14 days | 0.022, 0.029, 0.037, 0.044, 0.049, 0.051, 0.050 |

- **A gap down** to 63 after a week (vega 0.043) plus a 5-point IV rise adds 0.215 to each put, **\\$215** on 10 contracts, on top of the delta/gamma loss.
  - A gap can skip her stop entirely.
  - A slow drift still reaches the stop early.
- **IV distorts the feel of delta:** rising IV in a sell-off makes delta *feel* bigger; softening IV in a rally makes it feel smaller.
- **IV as the market's view:** higher IV means the market sees more risk. Is the extra premium worth it?
  - That depends on her forecast for volatility and her risk tolerance.
  - Higher IV brings more **whipsaws** (stopped out just before a reversal) and more chance of unwanted assignment.

### Cash-secured put: Stacie again
- **If she would like to own JNJ, just not at 64:** sell 10 × 65 puts at 1.75 and deposit **\\$63,250** ($(65 - 1.75) \\times 100 \\times 10$).
- **The effective purchase price is 63.25,** a discount to the current 64. **The higher the IV, the bigger the discount.**
- **But the discount depends on the stock not moving too much.**
  - Above 65 she isn't assigned and earns only 1.75.
  - Below 63.25 the "discount" becomes a loss. She is still selling volatility.

### Covered call: Bill and Harley-Davidson
- **Covered versus naked:** buying 100 shares per call sold removes the unlimited upside risk.
  - Theta, gamma and vega are **identical** to the naked call. Stock has delta 1 and no other Greeks, so only **delta** changes.
  - The naked call earns most **below** the strike; the covered call earns most **above** it, with large downside risk to zero.
- **Putting it on.** A conservative seller prefers low IV (low implied risk); a speculative one prefers rich premium. Choose the month and strike by looking at theta **and** delta. HOG is at 69 and Bill is neutral to slightly bullish for three months.

| Call | Bid/ask | Δ | θ |
|---|---|---|---|
| Mar 70 (22 d) | 0.85–0.95 | 0.412 | 0.032 |
| Mar 75 | 0–0.10 | 0.049 | 0.008 |
| Apr 70 (57 d) | 2.20–2.30 | 0.483 | 0.026 |
| Apr 75 | 0.60–0.70 | 0.204 | 0.017 |
| May 70 (85 d) | 2.80–2.95 | 0.503 | 0.022 |
| May 75 | 0.95–1.00 | 0.249 | 0.015 |

- **The May 70 at 2.80:** $2.80/69 \\approx 4\\%$ in 85 days, about **17% annualised** ($0.04/85 \\times 365$).
- **Comparing like with like: theta.** The March has the highest theta (0.032 against 0.026 and 0.022). Sell March, then **roll** into April and May to keep exploiting the non-linear decay.
- **IV term structure:** March 19.2%, April 23.3%, May 23%. March is the cheapest by IV, which isn't ideal for a short. Here the extra theta outweighs it, and low IV may mean the market expects HOG to be calm.
- **Strike choice.** The March 70 covered call has net Δ $= 1 - 0.412 = 0.588$, about 0.591 per the Greeks table.
  - **Indifference point** $= 70 + 0.85 = 70.85$: the effective sale price if assigned, where holding stock alone or the covered call make no difference.
  - Selling the 75s gives more upside, with covered-call deltas of 0.796 (April) or 0.751 (May). March 75s are zero bid.
  - Bill is only mildly bullish, so **high theta beats high delta**.
- **The trade:** buy 1,000 HOG at 69 and sell 10 Mar 70 calls at 0.85.
  - Max profit 1.85; breakeven **68.15**.
  - Greeks per contract: Δ 0.591, Γ −0.121, θ 0.032, vega −0.066.
- **Taking it off.**
  - **Perfect:** HOG at exactly 70 in 22 days, profiting on both delta and theta. **Good:** anywhere above 68.15.
  - **Hope for the best, plan for the worst.** A rally only costs opportunity above 70.85; a decline is the real danger.
  - IV tends to rise as the stock falls, bringing the stop closer. **Delta versus theta** is the key trade-off. Set the exit in advance.
  - **Legging out:** if closing early, close the call first. Closing only the stock would leave a naked call, which is barely less risky than a covered call.
- **Rolling.** He plans to sell April calls after March, then May.
  - When the March calls are nearly worthless (offered at about 0.05) with time still left, the model no longer matters. Is a nickel worth waiting for? Probably not.
  - So **roll early**: buy back March at 0.05–0.15 and sell April at the bid in **one order**. That combined order is a **calendar (time) spread**.

### Covered put: Libby
- **What it is:** short stock + short put, one for one. "Covered" is a misnomer: adding short stock turns a limited-risk short put into **unlimited** risk. It behaves like a naked call and is **synthetically equal** to one (next chapter).
- **The setup:** Libby is short 1,000 HOG at 69, now neutral, and would buy back on a dip. She leaves on a cruise in two weeks and wants to be flat by then.
- **The trade:** sell 10 Mar 70 puts at **1.85** (22 days).
  - Max profit if assigned: $0.85 \\times 100 \\times 10 = \\$850$.
  - She will close in two weeks, with eight days left, win or lose.
  - Greeks per contract: Δ −0.419, Γ −0.106, θ 0.031, vega −0.066.
- **Think in premium over parity.** Below the strike, intrinsic losses on the put are offset by gains on the stock, so only **time value** matters. She sold at **0.85 over parity**.
  - Put values with eight days left:

| HOG | 67.50 | 68.00 | 68.50 | 69.00 | 69.50 | 70.00 |
|---|---|---|---|---|---|---|
| put | 2.55 | 2.12 | 1.71 | 1.35 | 1.03 | 0.76 |

  - At 68 she can buy back at **0.12 over parity**, a **0.73 profit** (\\$730), then close the whole thing.
- **The risk is a rally,** with unlimited loss above the strike. Keep a mental stop and act with discipline.

### Curious similarities
- **Simple forecasts, simple trades:** "won't go above X" means sell a call; "won't go below X" means sell a put.
- **Covered versions** generate income on stock you already hold, with the same price thresholds.
- **The pairs match:** the covered call looks like a naked put and the covered put like a naked call. That is no coincidence, as chapter 6 explains.`,
  examples: [
    { struct: 'short-call', ex: { S: 64, K: [65], prem: [0.66], note: 'Passarelli ch.5: Brendan sells 10 JNJ November 65 calls at 0.66 with JNJ ≈ 64 (breakeven 65.66; stop at 1.10).', days: 28 } },
    { struct: 'short-put', ex: { S: 64, K: [65], prem: [1.75], note: 'Passarelli ch.5: Stacie sells 10 JNJ November 65 puts at 1.75 (breakeven 63.25).', days: 28 } },
    { struct: 'covered-call', ex: { S: 69, K: [70], prem: [0.85], note: 'Passarelli ch.5: Bill buys 1,000 HOG at 69, sells 10 March 70 calls at 0.85 (max profit 1.85, breakeven 68.15).', days: 22 } },
    { struct: 'covered-put', ex: { S: 69, K: [70], prem: [1.85], note: 'Passarelli ch.5: Libby, short 1,000 HOG at 69, sells 10 March 70 puts at 1.85 (max profit 0.85/share = $850).', days: 22 } },
  ],
};
