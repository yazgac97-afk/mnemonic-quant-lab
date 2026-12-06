import type { PassChapter } from './passarelli1';

export const PASS_9: PassChapter = {
  id: 'p9', ch: 9, title: '9 · Vertical spreads',
  md: `Risk is what trading revolves around. The basic strategies carry risks that often serve no purpose.
- **A covered call** suits an investment plan, but for a neutral-to-moderately-bullish *trade*, owning stock that can collapse is unnecessary risk.
- **Verticals** limit directional risk, cut theta and vega risk, free margin and use capital more efficiently.

### The four verticals
- **Definition:** buy one option and sell another of the same type and expiry, with different strikes.
- **The four:** bull call (debit), bear call (credit), bear put (debit), bull put (credit). By convention the lower strike is named first ("the 75–80 put spread").

### Bull call spread: Apple
- **The trade:** AAPL ≈ 391, 40 days. Buy Feb 395 call 14.60, sell Feb 405 call 10.20: **debit 4.40** (\\$440).
- **At expiry:**
  - Below 395: lose 4.40.
  - Between the strikes: long stock at an effective **399.40** (the breakeven).
  - Above 405: $10 - 4.40 = 5.60$ profit.
- **Greeks vs the outright 395 call:**

| | 395 call | 395–405 spread |
|---|---|---|
| Delta | 0.484 | 0.100 |
| Gamma | 0.0097 | 0.0001 |
| Theta | −0.208 | −0.014 |
| Vega | 0.513 | 0.020 |

  - The spread keeps about 20% of the delta but only about 7% of the theta and under 4% of the vega. It sheds unwanted risks while keeping proportionally more of the wanted one (direction).
- **The greeks change with the stock:**
  - At the long strike: long gamma and vega, short theta.
  - Midway: everything balances, a pure directional play.
  - At the short strike: short gamma and vega, long theta.
  - Average delta from 395 to 405 is about 0.10.
  - **The stock must move toward the short strike, then time does the rest.**
- **Spread vs call, price and time:**
  - AAPL at 405 *at expiry*: the call is worth 10 (loss of 4.60 on 14.60); the spread is worth 10 (**+127%**).
  - The same move in **two weeks**: the call is worth 19.85 (+36%); the spread 5.70 (+30%). The spread needs time to pay out fully.
  - A fast, big move beyond 405 favours the outright call.

### Bear call spread (sell the same spread for a 4.40 credit)
- **At expiry:** below 395 keep 4.40; breakeven 399.40; above 405 lose 5.60. The greeks are the bull spread's with opposite signs.
- **Income use:** sell the closer-to-the-money call and buy farther OTM. At 395 it collects about \\$0.90 a day per spread, rising over time. **Sit and wait.** It is really a *non-bullish* trade: a naked call with a cap on the loss.
- **Closing early, partially:** after a crash to 325 (405s at 0.05–0.10, 395s at 0.50–0.55), buy back the **395s** to remove the risk, but **keep the 405s.** They are nearly free calls in case of a rebound ("if it can fall \\$70 it can rise \\$70").

### Credit vs debit is not a fundamental difference
- **Sell the 395–405 call spread with AAPL at 405** for 5.65 (breakeven 400.65). The greeks are the same as before, but with both calls ITM the trader is actually **buying volatility**: long gamma, long vega, short theta. It works like a debit spread, needing a sell-off instead of a rally.

### Bear put spread: ExxonMobil
- **The trade:** XOM ran to 80.55; overbought (slow stochastics + RSI) with the trend slowing (ADX). Expecting a pullback to about 75, buy the June 80 put 1.75 and sell the 75 put 0.45: **debit 1.30** (vs 1.75 for the put alone), 40 days.
- **At expiry:** above 80 lose 1.30; breakeven **78.70**; below 75 gain $5 - 1.30 = 3.70$.

| | 80 put | 75–80 spread |
|---|---|---|
| Delta | −0.445 | −0.300 |
| Gamma | 0.080 | 0.041 |
| Theta | −0.018 | −0.006 |
| Vega | 0.110 | 0.046 |

  - Two-thirds of the delta, with half the gamma, a third of the theta and 42% of the vega.
- **A fast \\$5 drop** at an average Δ ≈ −0.36 earns about 1.80 (\\$180, +138%). The rest of the 3.70 only comes from **time decay**.
  - The position turned from long vol at 80 to short vol at 75. Ask: *would I put this on now?* Nobody went broke taking a profit.

### Bull put spread (sell the 75–80 puts for 1.30)
- **At expiry:** above 80 keep 1.30; breakeven **78.70** (assigned stock at 80 minus the credit); below 75 lose 3.70.
- **The table of greeks** (delta about +0.36 to +0.39 across 75–80) could belong to a bull put spread *or* a bull call spread. That is the character of verticals.
- **Three ways to use it:**
  - Both puts ITM (stock near 75): long delta, long gamma, short theta. It needs a rally.
  - Between the strikes (77): Δ ≈ +0.388 with the other greeks negligible, almost pure leveraged delta.
  - At or above 80: sell future realised volatility (sell gamma, earn theta). Theta is 0.004 a day at first and accelerates.

### Verticals and volatility
- **Vega sign:** negative when the stock sits at the short strike, positive at the long strike.
- **Three vol plays:**
  1. **Speculate on IV with the stock flat:** sell the ATM option, buy OTM, lean call or put with your bias. At 80, the bull put spread gains 0.04 per IV point lost. Delta remains the bigger risk (chapter 13 hedges it).
  2. **Bull spreads also profit from the vol pattern.** IV usually falls in rallies (negative vega near the short strike) and rises in sell-offs (positive vega near the long strike). You pay for this through **skew**: lower strikes carry higher IV.
  3. **Takeover rumours:** calls are already bid up, so buy an ITM–OTM call spread (e.g. XYZ 52, rumoured \\$60 bid, buy the 50–60).
     - Positive delta with negligible vega.
     - On a cash deal at 60 the stock pins under 60 and IV collapses. The short 60 call then earns on vega and theta. Win, win, win.

### Credit and debit spreads are the same thing
- **Both need the stock to finish near the short strike** and both need time to pass.
- **Under Reg-T margin** the maximum loss is deposited, so every vertical is effectively a debit.
- **Parity links them:** a credit call spread and a debit put spread with the same strikes and expiry share one risk profile.

### Building a box: Sam and Isabel (JNJ 63.35, 38 days)
- **Sam** buys the 62.50–65 call spread for 1.28: max loss 1.28, max gain 1.22. Δ +0.290, Γ +0.001, Θ −0.004, vega +0.006.
- **Isabel** buys the 62.50–65 put spread for 1.22: max loss 1.22, max gain 1.28. Δ −0.273, Γ −0.001, Θ +0.005, vega −0.006.
- **Together:** long 62.50 call 1.84, short 65 call 0.56, long 65 put 2.19, short 62.50 put 0.97 = **2.50 debit**, a **box**. It is zero-sum at expiry and the greeks nearly cancel.
- **A box is worth the present value of the strike gap.** At 1% that is under a penny of interest for 38 days; with a year left, $2.50 - 2.50 \\times 0.01 = 2.475$.
- **Consequence:** an ITM call (put) spread is synthetically an OTM put (call) spread. Selling the 55–60 call spread on a \\$50 stock is the same exposure as buying the 55–60 put spread (adjusted for interest).`,
  examples: [
    { struct: 'bull-call-spread', ex: { S: 391, K: [395, 405], prem: [14.6, 10.2], note: 'Passarelli ch.9: buy AAPL Feb 395 call 14.60, sell 405 call 10.20 (debit 4.40, breakeven 399.40, max 5.60).', days: 40 } },
    { struct: 'bear-call-spread', ex: { S: 391, K: [395, 405], prem: [14.6, 10.2], note: 'Passarelli ch.9: sell the AAPL 395–405 call spread for a 4.40 credit (breakeven 399.40, max loss 5.60).', days: 40 } },
    { struct: 'bear-put-spread', ex: { S: 80.55, K: [75, 80], prem: [0.45, 1.75], note: 'Passarelli ch.9: buy XOM June 80 put 1.75, sell 75 put 0.45 (debit 1.30, breakeven 78.70, max 3.70).', days: 40 } },
    { struct: 'bull-put-spread', ex: { S: 80.55, K: [75, 80], prem: [0.45, 1.75], note: 'Passarelli ch.9: sell XOM June 80 put 1.75, buy 75 put 0.45 (credit 1.30, breakeven 78.70, max loss 3.70).', days: 40 } },
    { struct: 'bull-call-spread', ex: { S: 63.35, K: [62.5, 65], prem: [1.84, 0.56], note: 'Passarelli ch.9: Sam buys the JNJ January 62.50–65 call spread for 1.28 (max gain 1.22).', days: 38 } },
  ],
};
