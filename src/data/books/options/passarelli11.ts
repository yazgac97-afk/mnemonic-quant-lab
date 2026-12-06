import type { PassChapter } from './passarelli1';

export const PASS_11: PassChapter = {
  id: 'p11', ch: 11, title: '11 · Calendar and diagonal spreads',
  md: `Calendar-family spreads limit risk while profiting from time, and they let you trade the **volatility difference between expiries**. At-expiry diagrams help little: when the short option expires, the long one still has time value that must be modelled with the greeks.

### Buying a calendar for income
- **Definition:** sell the short-dated and buy the long-dated option at the **same strike** (both calls or both puts). It is a debit, so "buying the calendar". The short option decays faster, so **net theta is positive**.
- **Ideal outcome:** the stock sits at the strike when the short option expires.
- **Richard's BBBY call calendar** (stock 57.50, range view): sell Jan 57.50 call 1.30 (25 days), buy Feb 57.50 call 2.10 (53 days) = **debit 0.80**.
  - **Downside:** max loss 0.80 if the stock falls far enough.
  - **Upside:** both calls go to parity. The Feb call is worth parity plus interest (≈ 0.17 at 2%), so the max loss is about $0.80 - 0.17 = 0.63$, ignoring time value.
  - **Best case** (57.50 at January expiry, IV 23% unchanged): Feb call ≈ **1.53**, a +91% gain.
  - **Greeks at entry:** Δ +0.009, Γ −0.036, Θ +0.009, vega +0.027, rho +0.022.
- **Gamma and vega can have opposite signs** — unique to calendars. Richard is long vega but wants *low realised* volatility.
- **Rising IV is not welcome:** the front month usually rises more, and higher IV signals movement. Buy only when back-month IV is in the **lower third of its 12-month range**, with no events pending. "Buy low, stay low."
- **The put calendar** (0.75 debit) is nearly identical (Δ −0.009, Γ −0.046, Θ +0.004, vega +0.023). Feb put ≈ 1.45 in the best case (+93%); rho is negative but immaterial.

### Managing it: 20 lots
- **Size:** \\$1,600 outlay. Δ +0.18 (≈ 18 shares), Γ −0.72, Θ +\\$18/day, vega +0.54.
- **After a week the stock is 56.50.** About \\$133 of theta was earned (≈ \\$19/day average).
  - Delta is *more* positive than gamma alone suggests (about +90): the short-dated call's delta shrinks faster as time passes.
  - Roughly breakeven so far. **Sell about 100 shares** to flatten delta and keep the theta trade at the new level.
- **The hedge cuts both ways:** further falls are offset, and so is a rebound.

### Rolling and earning a "free" call
- **Some traders buy a 6–12-month option and sell one-month options repeatedly.**
- **XYZ 60, neutral for six months:** sell Jul 60 call 1.45 (29 days), buy Dec 60 call 4.00 (180 days) = **debit 2.55**.
  - **Month 1:** if XYZ is still 60 at July expiry, the Dec call is worth 3.60: +1.05 (+41%). That's less than a short-dated long leg would make.
  - **Roll:** sell the August 60s at 1.45, either after July expires or as a spread when the Julys are 0.05–0.10. Then the Septembers (36 days) at 1.60.
  - **Total collected:** 1.45 + 1.45 + 1.60 = **4.50 > 4.00** paid for the December call. It is now "free" — **earned**, with risk and sleepless nights.
- **Then:** sell the call (bearish), hold it (bullish), or keep writing calls against it (neutral).
- **Reality check:** a stock rarely sits still for five months. It's like Russian roulette — you don't know which month moves. A long calendar is a gamma/theta trade; flatten unwanted deltas with stock.

### Trading the volatility term structure
- **Sell the front, buy the back** (front IV above back): George's stock is 164.15.
  - Sell 10 Jul 165 calls 7.10 (45% IV, 22 days), buy 10 Sep 165 calls 12.60 (38% IV, 85 days) = **debit 5.50**.
  - Δ +0.369, Γ −0.089, Θ +0.945, vega +1.522 (≈ \\$152 per point if both months move together).
  - **Per leg:** July vega ≈ −1.604, Sept ≈ +3.127.
- **The goal** is the July IV converging down to about 38: 8 points × 1.604 × 100 ≈ **\\$1,283**.
- **What can go wrong:**
  1. The vols diverge further: July up, Sept flat, about −\\$160 per point.
  2. **Both fall.** Sept vega is about twice July's, so July −8 with Sept −4 wipes out the gain.
     - A classic market-maker trap: makers who sell front-month options buy back-month ones as a hedge, lifting back IV. When the front is sold back to them, the back-month hedge demand disappears and that IV falls too.
- **Study historical IV.** Buy back-month vol only in the lower third of its range, and filter out one-off spikes with news and charts. The question is always "cheap or expensive?"
- **Buy the front, sell the back** (front 17 vs back 25):
  - Greeks are reversed: negative theta, positive gamma, short vega. A quiet market bleeds it.
  - **Two causes of a cheap front month:** short-term complacency (sellers prefer short-dated theta), where you want the front to recover; or an expected event *after* the front expiry (lawsuit, product launch), where you want the back to deflate.
  - **Biggest risk:** back IV keeps rising into the event while the stock doesn't move. You lose on theta and on vega.

### Directional calendars
- **A strike above the stock is bullish, below it bearish.** Pete's WMT at 48.50 targets 50 in 5–6 weeks.
  - Sell 10 Aug 50 calls 0.60 (39 days), buy 10 Sep 50 calls 1.10 (74 days) = **debit 0.50**.
  - Δ +0.563 (10 lots), Γ −0.323, Θ +0.030, vega +0.214.
- **Like an outfielder,** judge both distance (the strike) and time (the short expiry). Too far or too fast in either direction hurts.
  - Delta by stock price: 47.00 → 0.871 · 48.50 → 0.563 · 49.50 → 0.196. Theta peaks at 50 (0.044) and is about flat at 47.
  - **The place to be is 50 on expiration Friday.**
- **ITM vs OTM calendars** behave alike, but **ITM legs have wider markets**. A May 50 call at 3.00–3.20 (theo 3.10) concedes 0.10; the put at 0.90–1.00 (theo 0.95) concedes 0.05. That edge doubles on two legs and compounds when rolling.
- **ITM short legs** also risk early assignment (dividends for calls, interest for puts). It may not change much: a deep ITM short put assigned leaves long stock plus a long deep ITM put, still flat-ish.

### Double calendars
- **Definition:** two calendars, same months, two strikes (e.g. Feb/Mar 70 and 75). Uses: vega plays without concentrating risk at one strike, or a gamma/theta trade with two "target" strikes. Put calendar low + call calendar high = a **strangle swap**.
- **MMM** (range 85–97, now 87.90, no news, Aug IV 1 point above Oct, Oct IV ≈ 30-day HV):
  - Sell 10 Aug 85 calls 4.30 and 10 Aug 90 calls 1.50; buy 10 Oct 85 calls 5.90 and 10 Oct 90 calls 3.10 = **debit 3.20**.
  - Max loss \\$3,200. Δ ≈ 0.04, **Γ −0.468, Θ +\\$19/day, vega +1.471** (\\$147 per point).
  - Breakevens can't be known with certainty; the peaks are at 85 and 90. Sell the slightly dearer month, buy vol in line with HV.

### Diagonals
- **Different strike *and* expiry:** a calendar with a delta tilt.
- **John's AAPL diagonal** (405.10, uptrend toward 420, HV 28%):
  - Sell Jan 420 call 5.35 (29% IV, 22 days), buy Feb 400 call 21.80 (32% IV, 50 days) = **debit 16.45**.
  - Δ +0.255, Γ −0.005, Θ +0.037, vega +0.239.
- **Volatility looks wrong at first glance:** buying 32 and selling 29, both above HV 28.
  - But **skew** says a higher strike *should* have lower IV, and the bid–ask spreads are worth about 0.29 (Jan) and 0.18 (Feb) vol points. Acceptable unless the skew is abnormal.
- **As AAPL climbs toward 420,** delta shrinks and negative gamma grows. Buying stock to keep delta risks negative scalps.
- **Versus a straight 420 calendar:** the Feb 400 call has Δ ≈ 0.57 vs 0.39 for the Feb 420. The calendar's delta is only ≈ 0.07 (vs 0.25) but it costs less (Feb 420 at 12.15). More risk buys more payoff if you are right.

### Double diagonals
- **Two diagonals:** e.g. buy May 70 put, sell Mar 75 put, sell Mar 85 call, buy May 90 call.
  - It is also long a May strangle and short a March strangle, or **an iron condor with front-month guts and back-month wings**.
  - Advantages: higher theta, the short strangle can be rolled, and term-structure plays.
- **Paul's JPM** (49.85, tight range for a month):
  - Buy 10 Sep 55 calls 0.30 (19%), sell 10 Aug 52.50 calls 0.40 (20.5%), sell 10 Aug 47.50 puts (≈ 0.50, implied by the total), buy 10 Sep 45 puts 0.45 (26%) = **credit 0.15**.
  - ATM IV 22.9% ≈ HV 23%; the months are fairly priced after skew.
  - Greeks: Δ ≈ 0.03, Γ −0.842, Θ +0.146, vega +0.183. Iron-condor-like, but with positive vega; Paul wants it small.
- **After August expiry:** sell the Septembers, hold them, or sell the Sep 47.50s and 52.50s to make an iron condor, depending on the vol outlook.

**The calendar's strength:** besides direction and realised/implied vol, these spreads trade the **vol spread between months** — true volatility spreads.`,
  examples: [
    { struct: 'calendar-call', ex: { S: 57.5, K: [57.5], prem: [1.3, 2.1], note: 'Passarelli ch.11: Richard’s BBBY Jan–Feb 57.50 call calendar for 0.80 (25/53 days).', days: 25, farDays: 53 } },
    { struct: 'calendar-call', ex: { S: 60, K: [60], prem: [1.45, 4.0], note: 'Passarelli ch.11: XYZ Jul–Dec 60 call calendar for 2.55, rolled monthly into a “free” call.', days: 29, farDays: 180 } },
    { struct: 'calendar-call', ex: { S: 48.5, K: [50], prem: [0.6, 1.1], note: 'Passarelli ch.11: Pete’s bullish WMT Aug–Sep 50 call calendar for 0.50.', days: 39, farDays: 74 } },
  ],
};
