import type { PassChapter } from './passarelli1';

export const PASS_6: PassChapter = {
  id: 'p6', ch: 6, title: '6 · Put-call parity and synthetics',
  md: `A put and a call with the same month and strike are linked by **arbitrage**. Add stock to either one and it behaves like the other. That is the idea behind every spread later in the book.

### Why parity exists
- **Married put vs long call.** Long stock + long put (a married put) has the same expiry shape as a long call: unlimited upside, limited risk below the strike. Both should trade at about the same IV.
- **Interest.** The married put ties up capital in the stock, including the part below the strike that isn't at risk. You pay interest on it, either actually (margin) or as opportunity cost. If calls were as cheap as married puts, everyone would buy calls, so call prices rise until the interest advantage is gone.
- **The formulas.** The academic form is $c + PV(K) = p + S$. Trader's form, with simple interest:

$$\\text{Call} + \\text{Strike} - \\text{Interest} = \\text{Put} + \\text{Stock}$$

$$\\text{Interest} = K \\times r \\times \\frac{\\text{days}}{365}$$

- **Dividends.** A call holder doesn't get the dividend; the stock holder does. So:

$$\\text{Call} + \\text{Strike} - \\text{Interest} + \\text{Dividend} = \\text{Put} + \\text{Stock}$$

  - Interest and dividends together are called the **basis**.
  - These forms hold exactly for European options on non-dividend stocks.

### The four synthetics
Rearranging the equation gives each option as the other option plus stock (after the basis):

| Position | Synthetic |
|---|---|
| Long call | long put + long stock |
| Short call | short put + short stock |
| Long put | long call + short stock |
| Short put | short call + long stock (the **covered call**) |

- **Long options pair with long options; short with short.** So the Greeks match too: longs and their synthetics are +Γ, +vega, −θ; shorts are the reverse. IVs of a put and call at the same strike should be about equal.
- **Delta check:** with a 50 call at Δ 0.55, adding short 100 shares gives $0.55 - 1.00 = -0.45$, the same as the 50 put.
- **Basis sign on the short side:** a short put saves the interest that a covered call writer pays to carry the stock; the stockholder gets the dividend.
- **Professionals** earn a **short-stock rebate** on short-sale proceeds and must pay dividends on shares they are short.
- **Last chapter's "curious similarities"** are explained: covered call = synthetic short put; covered put = synthetic short call.

### American exercise spoils the precision
- **Greeks for a 50-strike pair, stock 50, 66 days:**

| | Call | Put |
|---|---|---|
| Delta | 0.554 | −0.457 |
| Gamma | 0.075 | 0.078 |
| Theta | 0.020 | 0.013 |
| Vega | 0.084 | 0.084 |

- **Deltas don't add exactly to 1.** The synthetic put (call + short stock) has $0.554 - 1 = -0.446$, close to the put's −0.457. At stock 54: put −0.205, call 0.799, so the synthetic put is −0.201. Still close.
- **Adding stock changes only delta.** Gamma, theta and vega stay those of the option.
- **Theta differs most.** When interest outweighs dividends, the call carries more time value than the put, so it must decay more.
- **Deep ITM puts** can trade at parity while the call still has time value. Near an ex-dividend date, calls can trade at parity while puts keep time value (chapter 8).

### Synthetic stock (the combo)

$$\\text{Stock} = \\text{Call} - \\text{Put} + \\text{Strike} - \\text{Interest} + \\text{Dividend}$$

- **Long call + short put at the same strike = long stock.** At expiry you end up long at the strike either way: exercising the call or being assigned on the put.
- **Effective price:** buying the 50 call at 3.50 and selling the 50 put at 1.50 costs a net 2.00, so you effectively buy at **52**.
- **Book example:** stock 51.54, 71 days, IV 26.35%, r = 5%, no dividend; 50 call 3.50, 50 put 1.50.
  - The synthetic needs the stock up 0.46 to break even. Is the real stock better? No, because of interest:

$$\\text{Interest} = 50 \\times 0.05 \\times \\frac{71}{365} \\approx 0.486$$

  - 0.486 ≈ 0.46. The gap is rounding plus the American put's early-exercise value. The two lines converge as days pass.
- **Synthetic short stock:** short call + long put. Shorting at 51.54 ≈ selling the 50 call and buying the 50 put for a 2.00 credit.

### Conversions and reversals
- **Conversion:** long stock + short call + long put, same month and strike. Long the stock, synthetically short it. Delta ≈ 0; gamma, theta and vega nearly cancel.
  - Delta example: short 35 call −0.63, long 35 put −0.37, long stock +1.00, so the total is 0.
- **Book trade:** sell the 71-day 50 call at 3.50, buy the 50 put at 1.50, buy stock at 51.54. The synthetic sale is at $50 + 3.50 - 1.50 = 52$, i.e. **0.46 over** the stock.
- **Slight negative delta.** If the stock drops far, the put goes to parity (all intrinsic). Exercising it closes the stock and put at even money, leaving a worthless call: the trader keeps 0.46 minus the interest actually paid so far. Held to expiry, the 0.46 is offset by 0.486 of interest. So the trader prefers a decline, and the model prices the synthetic a little below the interest figure.
- **Rho is the real risk.** The conversion has **rho −0.090**: a 1-point rate rise costs 0.09 because carrying the long stock gets dearer (the synthetic goes from 0.46 to 0.55 over); a 1-point fall earns 0.09 (0.37 over).
  - A 25 bp move is $0.09 \\times 0.25 = 0.0225$, i.e. \\$2.25 per spread. Trivial for retail, but **\\$11,250** on a 5,000-lot for a market maker.
- **Market makers** can trade these profitably because they buy bids and sell offers in size. They might leg into the conversion at 0.50 over and out at 0.45 over, locking in 0.05.
- **Reversal (reverse conversion):** short stock + long call + short put. Same numbers, positive rho (+0.090): the short-stock rebate earns more when rates rise. The risk is **early assignment** on the short put, which forfeits the interest planned on.

### Pin risk
- **Market makers' two jobs:** buy bids/sell offers, then manage risk. Bought April 40 calls? Sell stock to be delta neutral, then sell April 40 puts and more stock: now they hold a reversal.
- **At expiry:** above 40, exercise calls and the short stock disappears; below 40, puts are assigned and the short stock disappears.
- **Exactly at 40:** will the puts be assigned? If so, they must *not* exercise the calls; if not, they must. Maybe only some are assigned. That uncertainty is **pin risk**, so they close conversions and reversals near the strike before expiry.

### Boxes
- **Box:** long synthetic stock at one strike + short synthetic at another, same month. Delta, gamma, theta, vega and rho are all near zero.
- **Why trade it:** a market maker with a conversion at one strike and a reversal at another has offsetting stock. What's left is a box, which can be closed in one trade to remove pin risk at both strikes.
- **A box is a loan.** Long synthetic at 60 and short synthetic at 70 is \\$10 at expiry. With 90 days and 6%:

$$10 \\times 0.06 \\times \\frac{90}{360} = 0.15 \\Rightarrow \\text{fair value} \\approx 9.85$$

  - The buyer (more ITM call and put) lends \\$9.85 to get \\$10 back; the seller borrows. Differences come from rounding and early exercise.

### Jelly rolls
- **Roll:** long synthetic in one month + short synthetic in another, same strike, e.g. long April 50 combo, short May 50 combo.
- **Use 1:** roll a conversion forward to avoid April pin risk. The April legs cancel the existing options; the May legs re-establish the conversion.
- **Use 2:** trade interest views, with +rho in one month and −rho in the other.

### Which interest rate?
- **Theory says "the riskless rate."** In practice, **rates are personal**: you pay your borrowing rate on long stock and earn the short-stock rebate on short stock. The borrowing rate is usually higher.
- **So:** price conversions (you buy stock) at your **borrowing rate**, and reversals (you short stock) at your **short-stock rebate rate**.

### A call is a put
Add stock and a call becomes a put, and a put becomes a call. Every spread strategy in the rest of the book builds on this.`,
  examples: [
    { struct: 'long-call', ex: { S: 51.54, K: [50], prem: [3.5], note: 'Passarelli ch.6: stock 51.54, 71 days, IV 26.35%, r = 5%: 50 call 3.50 (50 put 1.50). Synthetic stock costs 2.00 → effective purchase 52.', days: 71 } },
    { struct: 'long-put', ex: { S: 51.54, K: [50], prem: [1.5], note: 'Passarelli ch.6: the 50 put at 1.50 on the same chain; parity with interest 50 × 0.05 × 71/365 ≈ 0.486.', days: 71 } },
  ],
};
