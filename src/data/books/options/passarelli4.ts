import type { PassChapter } from './passarelli1';

export const PASS_4: PassChapter = {
  id: 'p4', ch: 4, title: '4 · Option-specific risk and opportunity (long calls & puts through the Greeks)',
  md: `New option traders start with what they know: direction. A call bought instead of stock is bullish, but the Greeks add both **risk and opportunity**.

### Kim's long ATM call (Disney)
**The trade:** Kim is bullish on Disney (DIS) for about three weeks. Instead of 100 shares at 35.10 she buys 1 Mar 35 call at **1.10**, with 44 days to expiry.

| Greek | 35 call |
|---|---|
| Δ | 0.57 |
| Γ | 0.166 |
| θ | −0.013 |
| vega | 0.048 |
| ρ | 0.023 |

**Delta** is her immediate directional exposure, and the main reason for the trade.
- It is only "immediate" because **gamma** changes it: up as DIS rises, down as it falls.
- From the price–time table at 44 days:
  - 35 → 36 adds **0.62** (1.04 → 1.66);
  - 36 → 37 adds **0.78** (→ 2.44);
  - 35 → 34 loses only **0.47** (→ 0.57).
- It gains faster than it loses. **That is gamma.**

**Gamma** matters to Kim mainly as a way to predict her delta.
- At 37 the delta is about 0.83–0.91 depending on days left; at 33 it is about 0.11–0.22.
- As time passes, delta drifts towards 1 (ITM) or 0 (OTM).

**Theta: "option buying is a race against the clock."**
- With DIS unchanged at 35 after three weeks (23 days left), the call is worth about **0.73**, so roughly **30%** of the premium has decayed.
- A big move makes theta irrelevant. At 39, only about 0.12 of time value is left; at 33, about 0.10.

**Vega.** At 35.10 the 1.10 premium includes **1.00 of time value**, all of it exposed to IV.
- Inputs: S 35.10, K 35, 44 days, r 5.25%, no dividend. That gives **IV ≈ 19%** and vega ≈ 0.048.
- **Vega shrinks** as time passes and as the call moves ITM or OTM.
  - At 37 with 23 days left, the call is about 2.21 with vega about 0.018.
  - So even a 5-point IV drop (IV often falls as stocks rise) costs less than 0.10, under 5% of the option's value.
- **Dividend surprises:** a sudden large dividend (say \\$3) would make owning the stock far better than owning the call, and the call would fall. Kim treats it as possible but not probable, and only plans for it if there are rumours or a history of irregular dividends.

**Rho** is irrelevant here.
- In the Greenspan and Bernanke years, rate changes came mostly at scheduled FOMC meetings.
- A full 1-point change (four times the usual step) moves the call only about 0.023, or 0.011 with 23 days left.

### Tweaking the Greeks
- **What she might want:** less theta if the move may take longer, less vega if she fears an IV drop, more vega if she expects IV to rise.
- **How:**
  - buy more calls, which scales every Greek proportionally;
  - add stock or options to make a spread;
  - or, most simply, **pick a different strike**.

### Long OTM call: the 37.50 at 0.20
| | 35 call | 37.50 call |
|---|---|---|
| Δ | 0.57 | 0.185 |
| Γ | 0.166 | 0.119 |
| θ | −0.013 | −0.007 |
| vega | 0.048 | 0.032 |
| ρ | 0.023 | 0.007 |

- **Cost and breakeven:** much less money at risk (0.20). The breakeven at expiry is 37.70, though she plans to exit after about three weeks.
- **Half the theta and less vega,** but under a third of the delta.
- **It is really a gamma/theta trade.** Gamma is 72% of the ATM call's while theta is half. With such a cheap option, read theta with a grain of salt: **gamma makes or breaks it.**
- **Gamma peaks ATM, and so does theta.** Ideally DIS rallies *through* the strike, from the high-gamma zone into the low-theta zone.
  - At 37 with 23 days left, gamma is about **0.237**, nearly double. Delta grows from 0.185 to above 0.50 as the call goes ITM.
  - If DIS falls, gamma cuts delta and so softens the loss.
- **The payoff:**
  - Three weeks later, at 37 the call is worth about **0.50** (about +150%); at **38** about **1.04** (about **+420%**), from an 8% stock move.
  - Speed matters: the sooner the move, the less decay.
- **The reality check:** delta 0.185 means roughly an **18.5%** chance of finishing ITM. More than four times in five it ends below the strike. She "starts in the hole" and needs big winners to pay for the more frequent losers.
- **OTM calls are not just about direction.** They are about **gamma, time and the size of the move (volatility)**.

### Long ITM call: the 32.50 at 3.00
| | 32.50 | 35 | 37.50 |
|---|---|---|---|
| Δ | 0.862 | 0.570 | 0.185 |
| Γ | 0.079 | 0.166 | 0.119 |
| vega | 0.026 | 0.048 | 0.032 |
| ρ | 0.033 | 0.023 | 0.007 |

- **Time value:** $3 - (35.10 - 32.50) = 0.40$. That is more than the OTM call's 0.20, so theta matters somewhat, but its vega is the lowest of the three.
- **Gamma:** it fades as the stock rallies. On a fall it slows losses only once the call nears ATM, and by then the loss is already big.
- **The most purely directional choice:**
  - 35 → 36 takes the call from 2.91 to 3.81 (+0.90, about +30%);
  - 35 → 34 takes it down 0.80 (about −27%).
  - The deeper ITM, the more it behaves like stock and the less the other Greeks matter.

### Mick's long ATM put
**The trade:** Mick thinks DIS is overpriced and buys the Mar 35 put at **0.80** (44 days). Differing opinions are what drive price discovery.

| | 35 call | 35 put |
|---|---|---|
| Δ | 0.57 | −0.444 |
| Γ | 0.166 | 0.174 |
| θ | −0.013 | −0.009 |
| vega | 0.048 | 0.048 |
| ρ | 0.023 | −0.015 |

- |put Δ| ≈ 1 − call Δ. Gamma and vega are nearly the same as the call's. **Gamma always moves the put's delta in his favour.**
- **"Cut your losses early, let your profits run."** For option buyers this is a theta rule: ATM decay accelerates, so get out before expiry gets close.
- **Plan the decay you will accept.** With DIS unchanged at 35.10, the put decays like this:

| Days | 44 | 37 | 30 | 23 | 16 | 9 | 2 |
|---|---|---|---|---|---|---|---|
| Theo | 0.80 | 0.73 | 0.66 | 0.57 | 0.48 | 0.35 | 0.15 |

- **Average daily theta.** At his planned three-week exit, theta is about −0.013.

$$\\text{average daily } \\theta = \\frac{\\text{premium lost to decay}}{\\text{days held}}$$

  - Held 35 days to 9 days left: $(0.80 - 0.35)/35 \\approx 0.0129$ a day.
  - **Delta has to earn that much every day** just to break even. If the forecast fails or changes, act fast.

### Finding the right risk
- **Longer-dated puts:** lower theta, but lower gamma and higher vega.
- **OTM puts:** cheaper, with less theta, vega, gamma and delta. They need a bigger fall and are more speculative.
- **ITM puts:** lower theta, vega and gamma with a higher delta, more like short stock.
- **An option is never stock.** Stock has delta 1, zero gamma, no decay and no volatility input. Even deep ITM options differ in two ways:
  1. **Their Greeks are dynamic.** Today's ITM option can be OTM tomorrow, and dormant Greeks can come back into play.
  2. **They carry built-in leverage.** Triple-digit gains or 100% losses happen fast, though one contract has far less *nominal* exposure than the same position in stock.

### It's all about volatility
- **What Kim and Mick are really trading** is mainly **future realised volatility** in one direction, plus some IV (both are long vega).
- **Gamma makes volatility in the right direction pay more** and volatility in the wrong direction cost less.
- **Almost every option trade is a volatility trade,** apart from interest-rate and some arbitrage strategies. They split into two groups:
  - **Volatility-selling** (negative Γ and vega): short calls and puts, covered calls and puts, short straddles and strangles, guts, ratio call spreads, and the butterfly/condor/iron families as usually traded.
  - **Volatility-buying** (positive Γ and vega): long calls and puts, long straddles and strangles, guts, back spreads.
  - **Either group, depending on how they're traded and where the stock sits:** verticals, calendars, butterflies, condors, diagonals, double diagonals and risk reversals/collars. **Calendars** can have features of both at once.
- **Direction:**
  - Volatility *selling* is usually **direction-neutral**: it profits most if the stock stays in a range. Even a naked put's short-term delta has limited upside, so for a big expected move, buying is better.
  - Volatility *buying* is either **direction-biased** (a delta trade) or **direction-indifferent** (profits from a move either way).

### Buyer or seller?
- **It is personal preference.** Some instructors swear by income (selling) strategies; other gurus swear by buying.
- **Teenie buyers and teenie sellers.** On the 1990s CBOE floor, the minimum tick was 1/16 of a dollar, a "teenie".
  - **Teenie buyers** bought back far-OTM shorts at 1/16, or even opened longs there. Their reasoning: a short option has unlimited risk, while a 1/16 lottery ticket risks almost nothing.
  - **Teenie sellers** sold OTM longs at 1/16 (saving \\$6.25 a contract), or even opened shorts there. To them it was nearly free money, unless the unexpected happened.
- **The trade-off of limited-risk selling** (iron condors and the like): you win more often, but each loss is bigger than each win.
- **Buyers play like Babe Ruth,** who held the records for most home runs *and* most strikeouts: many small losses and occasional big wins. **Sellers** like steady monthly winners and accept that the occasional loser wipes out months of profit.

### Options and the fair game
- **No systematic edge either way.** Stocks may carry an edge for buyers because of positive long-run returns. Options shouldn't give a systematic edge to buyers or sellers, because the market prices IV efficiently. Individual options can still be mispriced.
- **Die game 1:** roll a die and win \\$1 on 1, 2 or 3. Fair price $= 1 \\times \\tfrac{1}{2} = \\$0.50$.
- **Die game 2:** win \\$1 only on a 1. Fair price $= 1 \\times \\tfrac{1}{6} \\approx \\$0.1667$.
- **The option market prices the "game" through IV.** If buying beat the odds, demand would push prices up until it didn't; if selling did, supply would push them down. **The market equalises any imbalance.**`,
  examples: [
    { struct: 'long-call', ex: { S: 35.1, K: [35], prem: [1.1], note: 'Passarelli ch.4: Kim buys 1 DIS March 35 call at 1.10, DIS 35.10, 44 days, r 5.25% (IV ≈ 19%).', days: 44 } },
    { struct: 'long-call', ex: { S: 35.1, K: [37.5], prem: [0.2], note: 'Passarelli ch.4: OTM alternative — DIS March 37.50 call at 0.20 (Δ 0.185).', days: 44 } },
    { struct: 'long-call', ex: { S: 35.1, K: [32.5], prem: [3.0], note: 'Passarelli ch.4: ITM alternative — DIS March 32.50 call at 3.00 (0.40 time value, Δ 0.862).', days: 44 } },
    { struct: 'long-put', ex: { S: 35.1, K: [35], prem: [0.8], note: 'Passarelli ch.4: Mick buys 1 DIS March 35 put at 0.80 (Δ −0.444).', days: 44 } },
  ],
};
