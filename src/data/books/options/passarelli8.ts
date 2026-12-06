import type { PassChapter } from './passarelli1';

export const PASS_8: PassChapter = {
  id: 'p8', ch: 8, title: '8 · Dividends and option pricing',
  md: `No greek measures sensitivity to dividends, and dividends are rarely "traded" through options. But they move option prices, and so the P&L. Watch them as closely as delta, gamma, theta, vega and rho.

### The four dates
1. **Declaration:** the company announces the amount and the dates.
2. **Ex-dividend date:** two days before the record date (settlement takes time). **Own the stock at the open on the ex-date** and you get the dividend; be short it and you owe it.
3. **Record date:** shareholders on the books at the open receive it.
4. **Payable date:** cash arrives, often weeks later.

- **Example:** ABC declares on March 21 a \\$0.25 dividend to holders of record on April 3, payable April 23. The ex-date is April 1, so you must buy before the close on March 31.
- **Buy the close, sell the open?** No free money. There is gap risk overnight, and the stock opens ex-dividend: unchanged means \\$50 → \\$49.75.

### Dividends in option prices
- **Holders of calls and puts don't receive or pay dividends,** but parity includes them:

$$\\text{Call} + \\text{Strike} - \\text{Interest} + \\text{Dividend} = \\text{Put} + \\text{Stock}$$

- **ATM conversion the day before the ex-date** (\\$0.25 dividend): long stock 50, long 50 put 2.34, short 50 call 2.48. The synthetic short is at $50 + 2.48 - 2.34 = 50.14$, i.e. 0.14 over.
- **Next morning, stock "unchanged"** at 49.75. Each option drops 0.02 (that's just theta: put 2.32, call 2.46). The synthetic is now **0.39** over the stock.
- **No profit or loss:** the stock plus the 0.25 dividend is still worth 50, and the synthetic is still short at 50.14.
  - Before the ex-date, the 0.14 = interest − dividend. After it, the 0.39 is all interest.

### Dividends and early exercise
- **Near an ex-date, ITM American calls often trade at parity** however far expiry is. Exercising turns the call into stock and earns the dividend, so the call is effectively "an exercise".
- **Reversal on a \\$70 stock, \\$0.40 dividend, 24 days, 5%** (interest on the 60 strike ≈ 0.20): short stock 70, long 60 call 10.00 (parity), short 60 put 0.05.
  - **If held through the ex-date** (stock opens at 69.60): parity gives call = 0.05 + 69.60 − 60 + 0.20 = 9.85, i.e. 0.25 over parity. But short stock owes 0.40, a **net loss of 0.15**.
  - **Exercise the call the day before instead:** buy stock at 60 and close the short at 70. No P&L, the dividend is dodged, and what is left is a short OTM put.
  - **Exercising = synthetically selling the put** at dividend − interest $= 0.40 - 0.25 = 0.15$.
  - Legging out (sell the call, buy the stock) risks paying bid–ask and slippage. Exercising is cleaner.
- **The rule, using the put's bid:**

| Condition | Action |
|---|---|
| Dividend − Interest > Put bid | exercise the call |
| Dividend − Interest < Put bid | don't exercise (sell the put instead, if you want) |
| equal | indifferent: do you want to sell the put at that price? |

- **Do the math the day before every ex-date.** Forgetting is costly. Short ITM calls benefit when the longs forget: unassigned long stock collects dividends that can exceed the interest paid.

### Dividend plays
- **Huge volume the day before an ex-date**, unrelated to direction: low-cost traders buy and sell ITM call spreads (both legs ITM, puts worth less than dividend − interest).
  - They hope some short calls **skate** (are not assigned) because some holders forget to exercise.
  - Best in names with high open interest, mostly the front month.
- **The risk you control:** forgetting to exercise your own longs.

### Strange deltas
- **Before an ex-date, ITM calls at parity have Δ 1.00,** yet puts with residual time value still show a small delta (−0.05 or more).
- **So call + |put| deltas can sum to 1.07–1.08.** After the ex-date it normalises. Delta-neutral traders should apply common sense over the computer's figures.

### Entering dividends in the model
- **Regular payers** are simple. Exelon paid \\$0.525 every quarter from November 2008.
- **GE** raised its dividend every year for 30+ years, usually in late December (0.19 → 0.20 → 0.22 → 0.25 → 0.28 → 0.31). Traders projected the next raise into options expiring after it: calls lower, puts higher.
  - **The break:** no raise in December 2008 (0.31). Then the first cut in three decades, to **0.10** (ex-date June 2009), with the stock falling from about \\$42 to \\$6. Then 0.12, 0.14, 0.15.
  - The cut helped calls and hurt puts. Irregular policy makes valuation harder.
- **Wrong ex-date = wrong values.** A 75 call with the stock at 76, 30 days, 20% vol, 5.25%:
  - The day before the \\$0.25 ex-date it is worth 2.30. On the ex-date (29 days) with the dividend removed: **2.43**.
  - Leave the dividend in by mistake (date one day late): **2.27**.
  - With vega 0.08, that is about a 2-point IV error: the call looks expensive when it isn't.
- **Dividend size:** Microsoft's \\$3 special dividend (2004) hurt long calls and short puts and helped short calls and long puts.
  - **XYZ** (61, 528 days, 25.5% vol, 5%) raises its quarterly dividend from 0.10 to 0.50, six dividends before expiry.
  - The 60 call drops **9.65 → 8.13** (−1.52 for James, who is long). The 60 put rises **5.42 → 6.08** (+0.66 for Marty).
  - Long-dated options react most.
- **Sources:** company press releases, news services, investor-relations pages.`,
  examples: [
    { struct: 'long-call', ex: { S: 61, K: [60], prem: [9.8], note: 'Passarelli ch.8: James owns XYZ 528-day 60 calls at 9.80 before a dividend increase from 0.10 to 0.50 a quarter (model value 9.65 → 8.13).', days: 528 } },
  ],
};
