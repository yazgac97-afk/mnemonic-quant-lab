import type { BookExample } from './types';

/** Passarelli, Trading Option Greeks (2nd ed., 2012): chapter lessons (paraphrased) + the book's example trades. */
export interface PassChapter { id: string; ch: number; title: string; md: string; examples?: { struct: string; ex: BookExample }[] }

export const PASS_1: PassChapter = {
  id: 'p1', ch: 1, title: '1 · The basics',
  md: `### What an option is
An option is a contract giving its owner the **right** to buy (a **call**) or sell (a **put**) a fixed quantity of an underlying at a set price within a set time. There are always two parties.

### Rights and obligations
- **Buyer (long, holder, owner)**
  - Holds the right, which eventually expires.
  - Can exercise, let a worthless option lapse, or simply **sell it**, since options trade intraday like stock.
  - The right usually has value before expiry because the final stock price is uncertain. That uncertainty is the whole reason the option market exists.
- **Long an option ≠ owning the stock.** Option holders get no dividends and no votes. The company doesn't even know who the parties are: the contract is created by the buyer and the seller and listed on an exchange.
- **Seller (writer, short):** takes on an **obligation** to buy or sell. When a long exercises, a short is **assigned** and must deliver on the obligation.
- **Shorting an option ≠ shorting stock.**
  - Shorting stock means borrowing existing shares. A short option needs no borrowing: the contract is simply created.
  - Shorting stock is much rarer than buying it, but for every open long option there is an open short. They are **equally common**.

### Opening and closing orders
Every order is **buy to open**, **sell to close**, **sell to open** or **buy to close**.

### Volume versus open interest
- **Volume:** contracts traded in a period, usually one day, reset to zero each new period.
- **Open interest:** contracts created and still outstanding, a running total.

| Event | Volume (that day) | Open interest |
|---|---|---|
| A buys 1 to open from B, who sells to open | 1 | 1 |
| Same day, B buys to close from C, who sells to open | 2 | 1 |
| Next day, C buys to close from A, who sells to close | 1 | 0 |

### The OCC
- **The problem it solves:** who makes sure the other side pays? (Passarelli quotes Wimpy: "I'll gladly pay you Tuesday…")
- **What it does:** the **Options Clearing Corporation** guarantees every listed trade, nearly 3.9 billion contracts in 2010.
- **How a trade clears:** each side's broker sends the trade to its clearing firm, and the two clearing firms send it to the OCC, which matches it.
- **On exercise:** the OCC assigns a clearing member that has a customer short that option, and the member assigns one of its customers, randomly or first-in-first-out. The OCC is effectively the **counterparty to every exercise and assignment**, so whoever originally sold you the option no longer matters.

### Standardised contracts: "Buy 1 IBM December 170 call at 5.00"
- **Quantity:** whole contracts only; no fractions.
- **Series:** same class, expiry, strike and type, for example "IBM Dec 170 calls". An **option chain** lists the series.
- **Class:** all options on the same underlying (the symbol, e.g. IBM).
- **Contract size:** usually 100 shares. Splits, spin-offs or stock dividends can change it, and then a stock may have several option classes.
  - Example: after Ford spun off Visteon and offered a share/cash choice in 2000, three classes traded. F was 100 new Ford shares. XFO was 100 Ford shares + \\$2,000 + \\$1.24 cash in lieu. FOD was 100 new Ford + 13 Visteon + \\$2,001.24.
  - If in doubt about what an option delivers, **the OCC is the authority**.
- **Expiry (at the time of writing):** the Saturday after the third Friday; the last trading day is usually the Friday before.
  - At least four months are listed, up to six with **LEAPS** (about one to two and a half years).
  - Some underlyings also have one-week **Weeklys**.
- **Strike:** listed in \\$1, \\$2.50, \\$5 or \\$10 steps, depending on price level and liquidity.
  - Calls: ITM if $S > K$, ATM if $S \\approx K$, OTM if $S < K$.
  - Puts: the reverse.
- **Type:** call or put.
- **Premium:** quoted per share, so 5.00 × 100 = **\\$500** per contract. Some spreads trade in fractions of a cent.

**Premium = intrinsic value + time value**
$$\\text{time value} = \\text{premium} - \\text{intrinsic value}$$
- Example: IBM at 171.30, so the 170 call has 1.30 intrinsic and $5.00 - 1.30 = 3.70$ time value.
- OTM options are all time value.
- An option with no time value left trades at **parity**; time value is also called **premium over parity**.

**Exercise style**
- **American:** exercisable and assignable at any time. All listed equity options are American.
- **European:** at expiry only.
- The names have nothing to do with geography.

### ETFs, indexes and HOLDRs
- **ETF options** (e.g. SPY):
  - One contract covers 100 ETF shares, with equity-style expiry and American exercise.
  - Know the ratio to the index: SPY is about **1/10** of the S&P 500, QQQ about **1/40** of the Nasdaq-100.
- **Index options** (e.g. SPX):
  - The underlying is the **index value** itself, and they are **cash-settled**. With SPX at 1303.50, exercising a 1300 call pays $(1303.50 - 1300) \\times 100 = \\$350$.
  - Many are European.
  - At expiry, ITM longs are credited and ITM shorts debited.
  - Many are **a.m.-settled**: they last trade on the **Thursday** before expiry, and the settlement value comes from Friday's **opening prices** of the components.
- **HOLDRs:** baskets where the investor keeps the shareholder rights (votes, dividends). Their options behave like ETF options.

### Spreads and at-expiry diagrams
- A **spread** combines an option with other options or stock; each part is a **leg**. Spreads can have colourful names: jelly roll, guts, iron butterfly.
- **Every spread is built from four basics:** buy call, sell call, buy put, sell put.

### Buy call: the Intel example
- **The view:** bullish, with Intel (INTC) at 22.25 expected to rise about 20% to about \\$27 within roughly two months, but worried about the downside.
- **The trade:** buy 1 Jun 22.50 call at 0.85 (\\$85) instead of 100 shares (\\$2,225).
- **Payoff:**
  - Below 22.50 the call expires worthless; why exercise at 22.50 if the market is cheaper?
  - Breakeven $= K + c = 23.35$. If exercised, the effective purchase price is 23.35.
  - It is always a "hockey stick": a flat loss floor at −0.85, and above the strike a line that behaves like long stock.
- **Call versus stock:** the call has unlimited upside and limited risk, but **above the strike it always underperforms the stock by the premium**.
  - Buying the call can be the *more conservative* choice when volatility is expected to rise: you risk a small premium and keep the rest of the cash earning interest.
- **Returns:**
  - At 27, the profit is $(27 - 23.35)/0.85 \\approx 429\\%$. Below the strike, the loss is 100%.
  - The \\$2,225 could instead buy about **26 calls** (rights on 2,600 shares): either less cash at risk, or the same cash with far more exposure.

### Sell call: naked and covered (Target)
- **What selling a call means:** you are obliged to sell at the strike, in exchange for the premium. If never assigned, the whole premium is profit. If assigned without stock (**naked**), you end up short stock; with stock (**covered**), the stock is sold.
- **Naked:** Sam sells 1 TGT Oct 50 call at 1.45 with TGT at 49.42, expecting it to stay below 50 for about two months.
  - Below 50 the call expires and he keeps 1.45.
  - Breakeven $= 51.45$; above that losses are **unlimited**.
  - It needs a margin account, the highest approval level and high margin.
  - Because the option is American, assignment can come at any time. The resulting short stock **doesn't expire**, prolonging the risk and costing two more commissions, so many traders close before expiry.
  - Buying a call is limited risk with unlimited reward; a naked short call is limited reward with unlimited risk. It is **"not bullish" rather than bearish**: if Sam expected a collapse he would use a different strategy.
- **Covered call (buy-write):** Isabel is neutral to slightly bullish, expecting TGT to stay between 47 and 51.50 over two months. She buys 100 shares at 49.42 and sells the 50 call at 1.45.
  - She must be happy to own the stock here **and** to sell it at 50.
  - Below 50: she keeps the stock and the premium, and **outperforms** plain stock by 1.45.
  - Breakeven $= 49.42 - 1.45 = 47.97$; ultimately \\$47.97 a share is at risk.
  - Above 50: likely assignment, possibly early, so the profit is capped at $(50 - 49.42) + 1.45 = 2.03$.
  - Limited reward and large risk ("technically" limited at zero, but a quick collapse will feel unlimited). It is a neutral-to-moderately-bullish strategy.

### Sell put (Boeing)
- **The trade:** Sam is neutral to moderately bullish on BA at 69.77 but would only buy below 65, so he sells 1 Jan 65 put at 1.20.
- **Payoff:**
  - Above 65 he keeps 1.20. Below 65, expect assignment.
  - Breakeven and effective purchase price $= 65 - 1.20 = 63.80$.
- **The two goals:** profit from the outlook, **and** buy the stock at a target price.
- **Why not a limit order?** If assigned, the effective price is 63.80 even if the stock is above that; if not assigned, he keeps the premium.
- **Financing assignment:**
  - **Cash-secured:** keep \\$6,380 plus the \\$120 premium, enough for the \\$6,500 purchase.
  - More speculative traders buy on margin, roughly 50% of the stock's value.
- **Without wanting the stock:** a short put is a **"not bearish"** low-volatility play. The trader must manage it actively, buying it back to remove the assignment risk.
- It resembles the covered call; chapter 6 explains why.

### Buy put: long put and protective put (SPY)
- **Long put:** Isabel expects a 10% correction in SPY (140.35) within about three months and buys 1 May 139 put at 2.30.
  - Above 139 she loses the 2.30.
  - Breakeven $= 139 - 2.30 = 136.70$. Below that, profit grows tick for tick down to zero.
  - Limited risk, large reward.
  - **Versus shorting the ETF:** short stock needs far more margin (its loss is unlimited), while the put needs only its premium. If volatility is expected, the put caps the upside risk and leverages the downside.
  - **General theme of the book:** traders **buy options when they expect volatility to rise, and sell them when they expect it to fall.**
- **Protective put:** Kathleen owns SPY at 140.35, is bullish but worried about volatility, and buys the May 139 put at 2.30. Buying the stock and put together would be a **married put**.
  - It is an **insurance policy**.
  - Max loss $= (140.35 - 139) + 2.30 = 3.65$. Breakeven $= 140.35 + 2.30 = 142.65$.
  - She is still bullish; if she expected a fall she would just sell. She gives up 1.6% up front to **hedge volatility** and defer any sale until the risky period passes.
  - **Afterwards:** hold the put to expiry, or sell it and recover any remaining time value (and intrinsic value, if ITM). Think of it as two trades: the shares fell, the put rose, and one offsets the other.

### Why we need the Greeks
At-expiry diagrams are great for learning, but according to the Options Industry Council **most options are closed before expiry**. To know what an option will be worth when something changes *before* expiry, traders use the **option Greeks**.`,
  examples: [
    { struct: 'long-call', ex: { S: 22.25, K: [22.5], prem: [0.85], note: 'Passarelli ch.1: buy 1 INTC June 22.50 call at 0.85 with INTC at 22.25 (target $27 → ≈429%).', days: 60 } },
    { struct: 'short-call', ex: { S: 49.42, K: [50], prem: [1.45], note: 'Passarelli ch.1: sell 1 TGT October 50 call at 1.45 with TGT at 49.42 (naked).', days: 60 } },
    { struct: 'covered-call', ex: { S: 49.42, K: [50], prem: [1.45], note: 'Passarelli ch.1: buy 100 TGT at 49.42, sell 1 October 50 call at 1.45 (max profit 2.03, breakeven 47.97).', days: 60 } },
    { struct: 'short-put', ex: { S: 69.77, K: [65], prem: [1.2], note: 'Passarelli ch.1: sell 1 BA January 65 put at 1.20 with BA at 69.77 (breakeven 63.80).', days: 120 } },
    { struct: 'long-put', ex: { S: 140.35, K: [139], prem: [2.3], note: 'Passarelli ch.1: buy 1 SPY May 139 put at 2.30 with SPY at 140.35 (breakeven 136.70).', days: 90 } },
    { struct: 'protective-put', ex: { S: 140.35, K: [139], prem: [2.3], note: 'Passarelli ch.1: own SPY at 140.35, buy May 139 put at 2.30 (max loss 3.65, breakeven 142.65).', days: 90 } },
  ],
};
