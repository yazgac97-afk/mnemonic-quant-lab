import type { PassChapter } from './passarelli1';

export const PASS_2: PassChapter = {
  id: 'p2', ch: 2, title: '2 · Greek philosophy — delta, gamma, theta, vega, rho',
  md: `### An everyday option
- **The shoes:** Passarelli's wife bids \\$45 on eBay shoes with three days left, but another seller offers a buy-it-now at **\\$49**. In effect she holds a **call** with a \\$49 strike until that offer expires.
- **The difference from real options:** listed options are **transferable**, so the contract *itself* has a price, which adds one more layer of pricing.
- **The certificate thought experiment:** suppose the \\$49 guarantee were a certificate you could pass on. If the shoes might sell for much more, the certificate would be worth something, and people might pay for it.

### Price versus value: how traders use pricing models
- **Who sets the price:** supply and demand, through price discovery. But some features make people want an option more, all else equal: **more time** to expiry, or a **lower strike** for a call.
- **Black–Scholes (1973):** "The Pricing of Options and Corporate Liabilities" valued European calls on non-dividend stocks. Scholes received the Nobel Prize; Black had died before he could be honoured. Many variants followed for dividends, indexes, bonds and commodities.
- **The six inputs** for American equity options: stock price, strike, time to expiry, interest rate, dividends and volatility. The output is the **theoretical value**.
- **But the price is already known — the market sets it.** The trader adjusts the inputs, in practice volatility, so that the theo sits **between the bid and the offer**. Professionals call that the **fair value**.
- **Why the model is still useful:** only the strike is constant. Any change in the option's price comes from the other five inputs, which can move together for a net or cumulative effect. Thinking in several dimensions at once (price, time, volatility, interest) is what makes option traders different.
- Passarelli leaves out the Black–Scholes formula on purpose. His aim is to teach you to *drive* the car, not engineer it.

The five Greeks are **delta, gamma, theta, vega and rho**. Vega isn't a real Greek letter, but it is treated as one.

### Delta (Δ): four definitions
1. **Rate of change:** the change in the option's value per \\$1 move in the stock. It is quoted as a percentage, written 0.50 or "50".
   - A 0.50-delta call worth 3.00 on a \\$60 stock goes to **3.50** at 61 and **2.50** at 59.
   - A −0.40-delta put worth 2.25 goes to **1.85** at 61 and **2.65** at 59.
   - In reality both would be a little higher at 61 because of **gamma**.
2. **Slope:** the first derivative of the option-value curve against the stock price.
3. **Share equivalent:** in absolute value, delta runs from 0 to 1, and stock has delta 1.
   - A 0.60 call gains \\$60 per contract per \\$1, like owning **60 shares**.
   - Five 0.43 calls are $5 \\times 0.43 \\times 100 = 215$ deltas, "long 215 deltas"; short them and you are short 215.
   - Long ten 0.59-delta puts is **short 590** deltas; short ten is **long 590**.
4. **Trader's definition:** the approximate **probability of finishing ITM**. 0.75 is roughly a 75% chance, 0.20 roughly 20%. It is mathematically imprecise but widely used.

**Delta changes with the inputs.**
- **Put–call pairs:** |call Δ| + |put Δ| ≈ 1, because of put–call parity.
  - RMBS example (70 days, stock 21.30): the 20 strike is 0.66 / −0.34; the 30 strike is 0.14 / −0.89.
  - The 30 strike adds up to 1.03. The deep ITM American put may be **exercised early**, so it acts more like short stock and has a bigger delta.
  - Before an ex-dividend date, ITM **calls** may carry extra delta, because people want to own the stock to get the dividend.
- **Moneyness:** ITM options have Δ > 0.50, OTM options Δ < 0.50.
  - Exactly ATM, the call is usually a bit **above** 0.50 and the put a bit **below** in absolute value. The call's value is also higher, mainly because of **interest**, and the effect grows with time.
- **Time:** the more time left, the more uncertain the outcome, so ITM and OTM deltas drift towards **0.50** (a coin toss). At expiry, delta is 1 or 0: "it's stock or it's not". Passarelli compares it to the last minutes of a close football game.
- **Volatility:** higher volatility pulls deltas towards the middle.
  - Example: a 91-day 50 call. With the stock at 58, it is about 1.00 at 10% volatility but only 0.79 at 45%. At 42, it is 0 at 10% but 0.30 at 45%.
  - **High volatility shrinks ITM deltas and raises OTM deltas.**
- **Stock price level:** \\$5 ITM on a \\$20 stock is proportionally much deeper than \\$5 ITM on a \\$200 stock, so its delta is higher. Equal *percentage* moneyness gives similar deltas.

### Gamma (Γ): curvature
- **Definition:** the change in delta per \\$1 move in the stock, quoted in deltas per dollar.
- **Call example:** a 0.50-delta call worth 3.00 with Γ = 0.04.
  - At 61, Δ = 0.54; at 62, Δ = 0.58.
  - The price change between two stock prices ≈ the **average delta** over the move: about 0.52 from 60 to 61, so the call is worth about **3.52** at 61, and about 4.08 at 62 (average 0.56).
  - Going down, Δ = 0.46 at 59, so the call is worth about **2.52** (average 0.48).
- **Put example:** Δ −0.40, worth 2.25. At 61, Δ = −0.36, so the average is −0.38 and the put is worth about 1.87. Going down it becomes more negative, acting more like short stock.
- **Who gamma helps:**
  - **Buying options gives you +Γ.** Options gain faster and lose slower. One option is +0.04; ten are +0.4.
  - **Selling gives you −Γ.** Losses speed up on adverse moves, and options shrink towards zero more slowly.
  - The effect is small on small moves and big on big moves.
- **As a derivative:** gamma is the second derivative of value with respect to the stock, or the slope of the delta curve.
- **Gamma itself changes:**
  - **ATM** options have high gamma; deep ITM and OTM options have low gamma.
  - **QQQ example** (QQQ at 44, 92 days, 19% volatility):

| Strike | Γ | Strike | Γ | Strike | Γ |
|---|---|---|---|---|---|
| 36 | 0.007 | 43 | 0.085 | 50 | 0.050 |
| 37 | 0.013 | 44 | 0.092 | 51 | 0.039 |
| 38 | 0.023 | 45 | 0.093 | 52 | 0.029 |
| 39 | 0.034 | 46 | 0.090 | 53 | 0.021 |
| 40 | 0.047 | 47 | 0.083 | 54 | 0.015 |
| 41 | 0.062 | 48 | 0.073 | | |
| 42 | 0.075 | 49 | 0.061 | | |

  - The highest gamma is often at a strike slightly **above** the stock price.
  - **Near expiry**, ATM gamma rises and ITM/OTM gamma falls. With seven days left, ATM gamma is about 0.35, while strikes below 41 or above 48 have about 0. Stocks that swing more keep some gamma further from the money.
  - **Higher volatility flattens the curve:** more gamma for ITM/OTM, less ATM (shown at 38% versus 19%).
  - **Summary:** short-dated ATM options in low volatility have the most gamma; longer-dated options, and ITM/OTM options, have less.

### Theta (θ): time decay
- **What decays:** premium = intrinsic + **time (extrinsic) value**. Only time value decays, or "erodes".
- **Definition:** the change in value per unit of time. Providers use one day or seven days, and trading or calendar days. The book uses the **one-day theta on a seven-day week**, since news can arrive on a weekend.
- **"Taking the day out":** traders often roll their models forward **during the day** once the stock settles, and take the weekend out on Thursday or Friday. By Friday afternoon they may be using Monday's days to expiry. Small intraday cheapening of options is often just this; the model reflects the market, not the reverse.
- **Friend or foe:**
  - Example: a 32-day 80 call worth 3.16 with the stock at 82, θ = 0.03. The holder loses about 0.03 overnight and the writer gains it. The 80 put's θ is 0.02.
  - **Long options carry −θ; short options carry +θ.**
  - With interest above zero, the call has **more time value than the put**, so its theta is larger, since both reach zero time value at expiry.
- **Moneyness:** ATM options have the most time value, so the **highest theta**.
  - Adobe example (31.30, three months): the 30 call has 1.60 time value and θ 0.019; the 32.5 call has 1.54 and θ 0.018. Deep strikes have tiny time value and theta.
- **Price level:** ten times the stock price means roughly ten times the values and thetas. With the stock at 313, the 325 call is worth 16.39 with θ 0.189.
- **Volatility:** higher IV means higher value, which means a **higher theta**.
- **Time:** ATM options decay **non-linearly**, faster as expiry approaches; ITM and OTM options decay more steadily.
  - Example: stock at 70, comparing the 70 and 75 calls over 26 weeks.
  - The 70 call's theta over its last 10 days:

| Days left | 10 | 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 | 1 |
|---|---|---|---|---|---|---|---|---|---|---|
| θ | .075 | .079 | .084 | .089 | .096 | .106 | .118 | .137 | .171 | .443 |

  - With one day left the call is worth about 0.44, and the final day wipes out the whole time premium.

### Vega: implied volatility sensitivity
- **The puzzle:** two \\$40 stocks can have 40-strike calls at about 0.50 and about 2.00. The model doesn't know the company; if the other five inputs match, **volatility** must be the difference.
- **Implied volatility (IV):** the volatility input that makes the model's theo match the market.
- **Definition:** vega is the change in value for a **one-percentage-point** change in IV.
  - A call worth 1.82 with vega 0.06 goes to 1.88 if IV rises from 17 to 18, and to 1.76 if it falls to 16.
  - The put with the same strike and expiry has the **same vega**.
  - **Long options are long vega** and gain when IV rises; **short options are short vega**.
- **Moneyness:** ATM options have the most time value and so the **highest vega**.
  - AT&T example (\\$30, 186 days, 20% IV), vegas by strike: 22.5 is 0.009, 25 is 0.033, 27.5 is 0.066, **30 is 0.085**, 32.5 is 0.077, 35 is 0.053, 37.5 is 0.02.
  - A \\$300 stock would have an ATM vega of about 0.850.
- **IV level:** the ATM vega stays about the same at 15, 20 or 25 IV, but ITM/OTM vegas rise with IV. For example, the 25 strike is 0.017, 0.033 and 0.045.
- **Time:** vega shrinks towards expiry, in step with time value.
  - Example: a \\$50 stock, 25% IV, ATM 50 call.

| Weeks | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| vega | .028 | .039 | .048 | .055 | .061 | .067 | .073 | .077 | .082 | .086 | .091 | .094 |

### Rho (ρ) and put–call parity
- **"A put is a call; a call is a put":** Passarelli's early boss on the bond-options floor, told he was long 200 calls and 300 puts, replied "that's 500".
- **Parity** (European options, no dividends):

$$c + PV(K) = p + S$$

- **The traders' version:**

$$\\text{Stock} = \\text{Call} + \\text{Strike} - \\text{Put} - \\text{Interest} + \\text{Dividend}$$
$$\\text{Call} = \\text{Stock} + \\text{Put} + \\text{Interest} - \\text{Dividend} - \\text{Strike}$$
$$\\text{Put} = \\text{Call} + \\text{Strike} - \\text{Interest} + \\text{Dividend} - \\text{Stock}$$

  - "Interest" means the interest on the **strike** in dollars. Simple interest is common in practice; models compound.
- **Synthetics:** a long call ≡ long stock + long put at the same strike, adjusted for interest and dividends. **Long call + short put ≡ synthetic long stock.**
- **Arbitrage:** if the two sides differ, you can buy the cheap side and sell the rich one. Arbitrageurs keep them tight, often for a penny or less per contract. Retail traders can still use whichever of the real or synthetic position is cheaper.
- **Definition of rho:** the change in value for a **one-percentage-point** change in the interest rate. Calls gain and puts lose when rates rise.
  - A call with ρ = 0.12 gains 0.12 per 1 point, or **0.03 per 25 bp**, the usual step.
- **Why calls like higher rates:** compare a deep ITM call at parity on a \\$100 stock (the 60 call for \\$40) with buying the stock. The call costs much less with the same upside, and you earn interest on the \\$60 you didn't spend.
- **Why puts dislike them:** a short seller earns a **short-stock rebate** (interest on the proceeds), whereas buying a put means paying for the position. That interest disadvantage grows with rates.
- **ATM example:** \\$80 stock, 5% rate, three months, a \\$0.25 dividend before expiry. The call is 3.75 and the put 3.00.
  - Interest $= 80 \\times 0.05 \\times 90/360 = 1$.
  - $3.75 + 80 - 3.00 - 1 + 0.25 = 80$ ✓, so the call is worth \\$0.75 more than the put.
  - At 5.25%, interest becomes 1.05 and the gap widens.
- **Time:** rho grows with time to expiry.
  - A 25 bp move on the 80 strike is 0.05 over three months but **0.20** over a year.
  - P&G ATM calls (stock 64.34): ρ = 0.015 at 22 days and **0.858** for 750-day LEAPS. It matters mostly for **LEAPS**.
- **Why the numbers don't always add up:** rounding, simple versus compound interest, hard-to-borrow stocks, takeovers, and especially **early exercise**.
  - For European options, the more ITM an option is, the higher its rho, and the combined call+put rho rises with the strike.
  - For American puts, deep ITM puts may be exercised early (to earn the rebate or avoid carrying the stock), so their rho **falls**. Very deep ITM, the pair's combined rho can be **zero**. More in chapter 7.

### The Greeks defined
- **Δ:** value change per change in the underlying; slope; share equivalent; rough probability of finishing ITM.
- **Γ:** change in Δ per change in the underlying.
- **θ:** value change per unit of time.
- **vega:** value change per IV point.
- **ρ:** value change per interest-rate point.

### Where to get Greeks, and why to be careful
- **Sources:** option calculators online, and broker platforms that can show Greeks up or down 1, 2 or 3 standard deviations, after IV or time changes, updated live.
- **Online Greeks can be unreliable.** Check that the **theo sits between the bid and the offer**. If several options in a chain sit outside, some input is wrong: the day not taken out, a stale stock price, IV or rate.
- **Use them as a starting point** and override the inputs until the theos line up. Professionals use only Greeks from inputs they set themselves: "if you want something done right, do it yourself."

### Thinking Greek
- Develop a feel for how each Greek reacts as the market changes.
- Watch them as closely as the option's price, sometimes more closely.
- This "Greek philosophy" is both a way to monitor positions and something to trade in its own right.`,
};
