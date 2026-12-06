import type { PassChapter } from './passarelli1';

export const PASS_7: PassChapter = {
  id: 'p7', ch: 7, title: '7 · Rho',
  md: `Interest is one of the six inputs to an American option model. Rates can sit still for long stretches, but when they move, option values move too. **Rho** is the "quiet greek" that measures that sensitivity.

### Rho and put-call parity
- **From parity** (no dividends):

$$\\text{Call} + \\text{Strike} - \\text{Interest} = \\text{Put} + \\text{Stock}$$

  - When interest rises, **calls must rise and puts must fall** to keep the balance.
- **Signs:** calls have **positive rho**, puts **negative rho**. A +0.08 rho call gains 0.08 per 1-point rate rise; a −0.08 put loses 0.08.
- **The interest variable**

$$\\text{Interest} = K \\times r \\times \\frac{\\text{days}}{365}$$

  - It grows with the **strike**, the **rate** and the **time** to expiry, and so does rho.

### Example: an ATM conversion
- **The trade:** short May 50 call 1.92, long May 50 put 1.63, long stock 50. 43 days at 5%: interest ≈ 0.29.
- **ATM, so no intrinsic value:** the call's time value exceeds the put's by the interest. The synthetic short sale is at $50 + 1.92 - 1.63 = 50.29$.
- **At 6%** it would be about 50.35 (call 1.95, put 1.60). The 1-point rise moves the synthetic 0.06: **call rho +0.03, put rho −0.03**.

### Rho grows with time
- **ATM 120 calls at 5.5%:**

| Expiry | Days | Rho | +25 bp gain |
|---|---|---|---|
| July | 38 | 0.068 | 0.017 |
| October | 130 | 0.226 | 0.057 |
| January | 221 | 0.385 | 0.096 |

### LEAPS: Jason vs Susanne
- **The trades:** XYZ is at 59.95. Jason buys the 44-day 60 call at 1.60; Susanne buys the 639-day LEAPS 60 call at 7.60.

| | 44-day | 639-day |
|---|---|---|
| Delta | 0.55 | 0.71 |
| Gamma | 0.15 | 0.08 |
| Theta | −0.02 | −0.01 |
| Vega | 0.08 | 0.27 |
| Rho | 0.039 | 0.638 |

- **Susanne decays at half Jason's rate** but has less gamma. At 62, Jason's delta (≈ 0.78) overtakes hers (≈ 0.77).
- **Her vega is over 3× larger:** a good buy if IV is at a yearly low.
- **Her rho of 0.638 ≈ 8.5% of the option's value**, with nearly two years of exposure. The Fed can move more than 1 point in a year.
- **Rho is a snapshot that shrinks with time.** Three successive 25 bp cuts, six months apart, cost about 0.16, then 0.115 (rho 0.46), then 0.065 (rho 0.26). Later cuts barely matter.

### Rates get priced in
- **ABC at 70, 20% IV, no dividend; ATM 70 calls / puts:**
  - Aug 1.75–1.85 / 1.30–1.40
  - Sep 2.65–2.75 / 1.75–1.85
  - Dec 4.70–4.90 / 2.35–2.45
  - Mar 6.50–6.70 / 2.65–2.75
- **A flat 8% fits August,** but leaves the later calls too cheap and puts too dear (Dec 4.72 / 2.50; Mar 6.41 / 2.84).
- **Backing out the implied rates** of 8.25% (Sep), 8.5% (Dec) and 8.75% (Mar) centres every value in its market. The market is pricing expected Fed hikes.
- **When there is no consensus,** priced-in rates can be revised as data arrive. That is a real risk for high-rho long options; short-dated options are the safer play.

### Trading rho
- **Usually not worth it.** A 2-year 70 call at 8% and 20% vol is worth 13.60 with Δ 0.760, Γ 0.016, Θ −0.013, vega 0.308 and **rho 0.793** (about 5.8% of value).
  - +25 bp earns only about 0.20 (≈ 1.5%).
  - Over six weeks a 0.60 stock dip costs about 0.46 via delta, 42 days of theta about 0.55, and a 1.5-point IV drop wipes out the rest. A LEAPS spread wider than 0.40 also eats it.
- **To trade pure rates,** strip the other greeks away with **conversions, reversals and jelly rolls** (chapter 6). The bid–ask spread is still a hurdle for non-market-makers.
- **Rho matters for planning LEAPS trades;** it is rarely a practical thing to trade.`,
  examples: [
    { struct: 'long-call', ex: { S: 59.95, K: [60], prem: [1.6], note: 'Passarelli ch.7: Jason buys the 44-day XYZ 60 call at 1.60 (rho 0.039).', days: 44 } },
    { struct: 'long-call', ex: { S: 59.95, K: [60], prem: [7.6], note: 'Passarelli ch.7: Susanne buys the 639-day LEAPS 60 call at 7.60 (rho 0.638).', days: 639 } },
  ],
};
