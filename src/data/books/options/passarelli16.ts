import type { PassChapter } from './passarelli1';

export const PASS_16: PassChapter = {
  id: 'p16', ch: 16, title: '16 · Ratio spreads and complex spreads',
  md: `Spreading reduces risk. **Creative spreading keeps only the greeks you want**, which often means trading unequal quantities: **ratio spreads** (a 1:3 is a "one-by-three"). Market makers go further and run complex books far beyond any at-expiry diagram.

### Backspreads (more long than short, same expiry)
- **Market makers call any delta-neutral long-gamma position a backspread.**
- **Example:** stock 71, one month. Sell 1 March 70 call 3.20, buy 2 March 75 calls 1.10 = **credit 1.00**.
  - **At expiry:** below 70 keep 1.00; above **71** the short call bleeds; max loss **4.00 at 75**; above **79** net long one call profits.
- **Why bother?**
  - **As a bear trade** it caps gains at 1.00 — a put is better.
  - **As a two-way vol play** its downside is limited — a straddle is better.
  - **As a bull trade** it needs a big rise: simply buying two 75 calls (2.20) risks less, breaks even at 77.20 and earns twice as fast.
- **The real use is volatility.** Backspreads are traded delta neutral in size (with suitable margin) to scalp gamma; a single 1×2 has Γ ≈ +0.05, too small to scalp.
- **20 × 40 lots** (credit \\$2,000): Δ −0.46, Γ +1.06, Θ −0.55, **vega +1.07**.
  - **It is a long-IV trade, and it trades skew:** buy the 75s at **30** IV, sell the 70s at **32**, about 2 points of edge. The focus is "buying a 30 vol", not the credit.
- **The greeks flip with price** (Δ and Γ at 62 → 78): Γ goes from −0.35 near 62 to +1.70 near 76; vega from −0.36 to +2.27.
  - **Below the short strike** the trade becomes short gamma and short vega with positive theta: it needs *less* volatility.
  - **The hedging trap:** at 68 (Δ −2.50), buying 250 shares to flatten leaves you **long 1.04 deltas at 62**, where the position itself is short only 1.46. Backspreaders **lean short** (under-hedge, e.g. buy 100–200) when weakness looks likely, giving up some upside.
- **Vega meets the stock-vol relationship:** falling stocks lift IV just as the spread turns short vega; rising stocks soften IV just as it turns long vega. Is 2 points of skew enough compensation?
  - **Put backspreads** have the opposite skew (buy higher IV, sell lower) but a friendlier vega pattern.

### Ratio vertical spreads (more short than long)
- **The mirror image:** buy 1 March 70 call 3.20, sell 2 March 75 calls 1.10 = **debit 1.00** (debit or credit doesn't define it).
  - **At expiry:** below 70 lose 1.00; max profit **4.00 at 75**; unlimited loss above; breakevens **71 / 79**.
- **At 71 it is a short-vol play** (×20/40: Δ +0.46, Γ −1.06, Θ +0.55, vega −1.07). It wants low realised and implied vol and a moderate drift to 75 by expiry.
  - Hedge only when a trend into negative gamma looks likely. Murphy's Law says hedges are wrong as often as right.
- **Tailor the ratio to the forecast:**
  - A plain bull call spread removes the naked call.
  - A **1×3** is done for a 0.05 credit (no downside risk, a 0.05 gain below 70) but doubles the upside punishment.
  - *Mastering options means shaping a position around a forecast, not memorising strategies.*
- **The greeks across prices:** Δ +2.63 at 66 → −10.3 at 78; theta peaks near 76–78; gamma is most negative around 76.
- **If a rally brings rising vol,** buy back some short 75s (cutting delta, gamma and vega) and accept the locked-in loss. Look forward; nothing good comes from looking back.

### How market makers manage positions
- **Like a casino:** take the other side, buy the bid and sell the offer for a theoretical edge, then *manage* the accumulated risk.
- **Passarelli's Ford book** (CBOE 1998–2005): 140,700 shares plus dozens of strikes from Jan-02 to Jan-04. No P&L diagram is possible; the risk is in the greeks:

| Δ | Γ | Θ | vega | rho |
|---|---|---|---|---|
| +1,075 | −10,191 | +1,708 | +7,171 | −33,137 |

  - **Short gamma and positive theta** come mainly from 1,006 net short Jan-02 15s (calls and puts are interchangeable delta neutral, ≈ 503 short straddles).
  - **Positive vega** comes from 1,927 long Jan-03 20s. Long LEAPS plus short front months give it a time-spread feel.
  - **+439 at 17.50 and −871 at 20:** alternating long and short strikes **"butterfly"** the book. At 17.50 gamma would be about +5,000.
- **"Through your longs to your shorts":** profit from long gamma moving through a long strike, then theta sitting at a short strike.
- **Trading flat:** the dream is to sell what you just bought moments later. It rarely happens; some options trade "by appointment only".
  - So market makers **shade markets**: lower bids and offers when long gamma or vega, raise them when short. That is supply and demand for **greeks**.
  - Hedge delta immediately with stock, then spread off option risk. Never take on more than you can spread off. *Market makers, not market takers.*

### Trading skew: the risk reversal
- **Normal skew** for a \\$50 stock: the 55 call at 21 IV vs the 45 put at 25 (about 4 points).
- **If the put is bid at 32 vs the call offered at 23** (9 points), **sell the put, buy the call, short stock delta neutral** to bet on the skew normalising.
- **The risks:**
  - Long gamma and vega near the call; short near the put.
  - **Worst of both:** short vega on the downside, where IV tends to rise; long vega on the upside, where IV tends to fall.

### Delta neutral isn't always direction indifferent
- **IV moves with the stock,** so a delta-flat book can still hide directional risk through vega.
- **A delta lean** (e.g. slightly short when downside short options would add negative gamma and vega) partially hedges it, at a cost if the stock rises.
  - **Simulate it first.** If the lean leaves losses both ways with little hope from the other greeks, **close the position** instead.

### Multiple option classes
- **Diversify across classes** (capital and experience permitting): it also helps you detach emotionally from any one position.
- **Watch the portfolio's net greeks.** The portfolio is one big position with many moving parts; keep the strategies balanced.`,
  examples: [
    { struct: 'call-ratio-backspread', ex: { S: 71, K: [70, 75], prem: [3.2, 1.1], note: 'Passarelli ch.16: sell 1 March 70 call 3.20, buy 2 March 75 calls 1.10 (credit 1.00; max loss 4.00 at 75; breakevens 71 / 79).' } },
    { struct: 'ratio-call-spread', ex: { S: 71, K: [70, 75], prem: [3.2, 1.1], note: 'Passarelli ch.16: buy 1 March 70 call 3.20, sell 2 March 75 calls 1.10 (debit 1.00; max 4.00 at 75; breakevens 71 / 79).' } },
  ],
};
