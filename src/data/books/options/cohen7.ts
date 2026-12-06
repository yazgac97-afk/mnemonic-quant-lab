import type { CohenNote } from './types';

/** Cohen ch. 7 — synthetic strategies (paraphrased). */
export const COHEN_7: Record<string, CohenNote> = {
  collar: {
    profile: 'Intermediate · Bullish (conservatively) · (vol neutral) · Risk capped · Reward capped · Capital gain',
    md: `### Idea
Think of it as a long-dated covered call with an extra leg:
- **buy the stock** (the asset);
- **buy a put** (insurance against a fall);
- **sell a call** (to pay for the insurance).

The downside is capped by the put and the upside by the call.
- **Building a good collar is an art.** Your protection depends on the put strike and its cost; your upside depends on the call strike and the premium it brings in.
- **High volatility helps**, especially in a bull market, where calls are in demand and often priced above the equivalent puts.
- **It is a cautious trade.** Over a year you rarely make much more than about 20%, depending on the risk you accept, but the risk relative to the cash in the stock can be tiny. That is its beauty.
- **Who it suits:** someone who cannot afford a big loss but wants to take part in a rise over, say, 12–18 months, and is happy to leave the trade alone until expiry.
- **Downside:** you must wait until near expiry to get the full benefit.

### How to put it on
1. Buy the stock.
2. Buy ATM (or OTM) puts. The closer the put strike is to your purchase price, the better the insurance, and the more it costs.
3. Sell OTM calls.

- **Steps in:** some traders prefer \\$10–\\$50 stocks; an uptrend with support.
- **Steps out:**
  - At expiry you hope the call is exercised, which gives you the maximum profit.
  - If the stock stays below the call strike but above your stop, the call expires and you keep the premium.
  - The point of the design is to put the put strike at or above your stop, so you can hold to expiry.

### Context
- **Outlook:** conservatively bullish; very low risk.
- **Why:** a long-term, inherently low-risk trade. Use tools to see exactly how little you are risking.
- **Opportunity cost:** the interest you could have earned on the cash tied up.
- **Net position:** a debit, because you pay for the stock. That is not the same as risk.
  - With the right strikes it can even be **risk-free at expiry**.
  - Your best chance is with long expiries in bullish markets, where puts are relatively cheap and calls relatively rich.
  - With lucky premiums and strikes you may even lock in a guaranteed return: the stock gains up to the call strike, and if it falls the put rises while you keep the call premium.
- **Time decay:** helps the short call, hurts the long put, and does nothing to the stock. Net effect: it helps when the trade is profitable and hurts when it is losing.
- **Expiry:** one to two years is recommended. Don't expect high yields; this is a risk-averse trade.
- **Put strike:** ATM or just below, depending on how much insurance you want.
- **Call strike:** one, two or more strikes above the stock.
- **Variations:** you can experiment with a shorter (say six-month) put if you only need insurance for a while, but the authentic collar uses one expiry for both options.

### Risk profile
- Max risk $= (S_0 + p) - (A + c)$. If this is negative, the trade is risk-free.
- Max reward $= (B - A) - \\text{max risk}$.
- Breakeven $= S_0 - c + p$.

### Pros and cons
- **Pros:** maximum protection against a fall; with volatile stocks you can build very low-risk or even risk-free trades; a high yield on risk.
- **Cons:** works best over more than a year, so it is slow; the maximum upside only comes at expiry; a low return on the capital used.

### Exiting
Done properly, you never need to exit early, because there is so little risk.
- If you used margin and need the cash urgently, you may have to unwind. The strategy does not suit money you will need before expiry.
- Cutting losses "shouldn't be an issue with the Collar".

### The book's example (1,000 shares and 10 contracts)
- Max risk is just \\$950 against a \\$20,950 net debit.
- Max yield on risk ≈ 426.32%; max yield on the net debit ≈ 19.33%.
- It is expensive in cash, because you buy the stock, but it is a great way to join a rally while risking very little.`,
    ex: { S: 19.45, K: [20, 25], prem: [6.5, 5.0], note: 'ABCD at $19.45 on 29 May 2004; buy 1,000 shares, buy 10 Jan 2006 20 puts at 6.50, sell 10 Jan 2006 25 calls at 5.00 (book: max risk $950, yield on risk 426.32%, on net debit 19.33%).', days: 601 },
  },
  'protective-put': {
    profile: 'Novice · Bullish (conservatively) · Long volatility · Risk capped · Reward uncapped · Capital gain — Cohen calls it the Synthetic Call',
    md: `### Idea (Cohen: "Synthetic Call")
Cohen asks: have you ever bought a stock on a hot tip, watched it fall and wished you had bought insurance? This is that insurance.
- **Buy the stock and an ATM or slightly OTM (lower-strike) put.**
- The result has the *shape* of a long call but the leverage of owning the stock.
- If the stock collapses through your stop, the put gains and offsets the loss.
- **Good uses:** backing a hunch (not very scientific, which is exactly why you insure it), or speculating ahead of earnings or an FDA decision for a drug company.
- **Payoff:** the downside is capped by the put and the upside is uncapped thanks to the stock. It looks like a long call but isn't one. How much protection you get depends on the put strike and its cost.

### How to put it on
1. Buy the stock.
2. Buy ATM (or OTM) puts.

- The closer the put strike is to your entry price, the better and the more expensive the insurance.
- You have recreated a call's risk profile, but paid much more for it.
- **Steps in:** some prefer \\$10–\\$50 stocks; an uptrend with support.
- **Steps out:**
  - If the stock falls against you, you may need to unwind everything.
  - Buy more time than you need, to avoid the last month of decay.
  - Below your stop: sell the stock and keep the put, or unwind everything.

### Context
- **Outlook:** conservatively bullish; low risk.
- **Why:** to own a stock for the medium or long term while underwriting the downside.
  - If it rises, you profit.
  - If it falls, the loss is capped at the put strike.
- **Net position:** debit (the stock plus the put). Risk is limited.
- **Time decay:** hurts the put. Buy as much time as you need the insurance for, plus at least one extra month.
- **Strike:**
  - ATM gives maximum insurance at a higher price.
  - A lower OTM strike is cheaper and suits you if you are confident of a rise.
- **Expiry:** to get past an earnings report, cover the event plus one more month.

### Risk profile
- Max risk $= S_0 + p - K$.
- Max reward: unlimited.
- Breakeven $= S_0 + p$.

### Pros and cons
- **Pros:** insures against a catastrophic fall, which is more reliable than a stop loss on the stock, especially if the stock gaps down; unlimited upside.
- **Cons:** leverage builds much more slowly than with a bought call; it can be considered expensive, since you pay for both the stock and the put.

### Exiting
- Below the strike: a limited loss.
- Above $K$ plus the premium: a profit. (Strictly, the breakeven is your entry price plus the premium.)
- You can sell the stock, the put, or both. If the stock has risen and may fall back, sell the stock first and hold the put until it regains some value.

### The book's examples (1,000 shares)
- **35 put at 2.55:** max risk \\$3,050 against a \\$38,050 net debit.
- **30 put at 0.80:** cheaper with a friendlier breakeven, but less protection (risk 6.30 per share).
- Buy as much insurance as you need: more insurance costs more but leaves less risk.`,
    ex: { S: 35.5, K: [35], prem: [2.55], note: 'ABCD at $35.50 on 1 Jun 2004; buy 1,000 shares, buy 10 Aug 2004 35 puts at 2.55 (book: max risk $3,050). Alternative: 30 puts at 0.80.', days: 80 },
  },
  'synthetic-put': {
    profile: 'Novice · Bearish · Long volatility · Risk capped · Reward high (to zero) · Capital gain',
    md: `### Idea
Insurance for a short sale, and the mirror of the synthetic call.
- **Short the stock and buy an ATM or slightly OTM (higher-strike) call.**
- It has the shape of a long put with the leverage of a short sale, and it brings in a **net credit**, because you receive the short-sale proceeds.
- If the stock rises through your stop, the call gains and offsets the loss on the short.

### How to put it on
1. Short the stock.
2. Buy ATM (or OTM) calls. This recreates a put's risk profile while taking in a credit.

- **Enter** in a downtrend, with resistance.
- **Exit:**
  - If the stock falls by more than the call premium, you profit at expiry.
  - If it rises through your stop, reverse the position, or buy back the stock and keep the call aiming for a new profit target.

### Context
- **Outlook:** bearish.
- **Why:** a put-like payoff funded by the short sale.
  - If the stock falls, you profit.
  - If it rises, the loss is capped: the call premium plus the gap between the call strike and the stock price.
- **Net position:** a credit (for stock traders). Risk is limited.
- **Time decay:** hurts the call. Buy the time you need, plus at least one month.
- **Strike:**
  - ATM for maximum cover, at a higher cost.
  - A higher OTM strike if you are confident of a fall.

### Risk profile
- Max risk $= K - S_0 + c$.
- Max reward $= S_0 - c$, reached at $S_T = 0$.
- Breakeven $= S_0 - c$.

### Pros and cons
- **Pros:** replicates a put and profits from a fall with no capital outlay; limited risk if the stock rises; a large reward down to zero.
- **Cons:** more complex than just buying puts; decay erodes the call, while buying a long-dated call worsens the risk profile. Treat the call as insurance.

### Exiting
- Above the strike: a limited loss.
- Below your entry price minus the premium: a profit.
- You can buy back the stock, sell the call, or both. If the stock has fallen and may bounce, cover the short first and sell the call later once it has recovered some value.

### The book's examples (1,000 shares)
- **35 call at 2.76:** max risk \\$3,590 against a \\$31,410 net credit.
- **40 call at 1.29:** cheaper with a friendlier breakeven, but less protection.`,
    ex: { S: 34.17, K: [35], prem: [2.76], note: 'ABCD at $34.17 on 1 Jun 2004; short 1,000 shares, buy 10 Aug 2004 35 calls at 2.76 (book: max risk $3,590). Alternative: 40 calls at 1.29.', days: 80 },
  },
  'long-call-synthetic-straddle': {
    profile: 'Expert · Neutral · Long volatility · Risk capped · Reward uncapped · Capital gain',
    md: `### Idea
A straddle built from **short stock plus twice as many long calls**.
- For every 100 shares you short, buy two call contracts (200 shares' worth). In US contract terms that is 50 shares short per call contract.
- It is the synthetic call with the number of calls doubled.

### How to put it on
1. Short the stock.
2. Buy two ATM calls per 100 shares shorted. If no strike is near the stock price, use the nearest ITM (lower) strike.

- **Steps in and out:** the straddle rules apply. Look for pennants, news within two weeks and a price range you are comfortable with (\\$20–\\$60 for some traders).
- **Exit:**
  - With no move a few days after the news, get out. After a profitable move, take it.
  - On a sharp rise, sell the calls, which makes the whole trade profitable, and wait for a pullback to profit on the short.
  - On a sharp fall, buy back the stock and wait for a bounce to profit on the calls.
  - Avoid holding into the final month.

### Context
- **Outlook:** neutral; volatility rising so that the stock moves past either breakeven.
- **Why:** a direction-neutral straddle done for a **net credit**.
  - On a rally the two calls gain faster than the short loses.
  - On a fall the short gains faster than the calls lose, beyond what you paid for them.
- **Net position:** credit, since you sell the stock and spend only part of the proceeds on calls. Risk is limited if the stock doesn't move.
- **Time decay:** hurts the calls. Three months is ideal; sell with one month left if there has been no decisive move.
- **Strike:** as near ATM as possible, about three months out.

### Risk profile (per share shorted, with 2 calls)
- Max risk $= 2c + K - S_0$, reached at $S_T = K$.
- Breakeven down $= S_0 - 2c$.
- Breakeven up $= S_0 + 2c - 2(S_0 - K)$.

### Pros and cons
- **Pros:** profits from a big move either way; capped risk; unlimited profit; no capital outlay.
- **Cons:** needs a big move; psychologically demanding.

### Exiting
Unwind by selling the calls and buying back the stock.

### Cohen's comparison (same day and stock)

| | Long put synthetic | Long call synthetic |
|---|---|---|
| Net | 40.77 debit | 29.07 credit |
| Max risk | 5.77 | 5.93 |
| Breakevens | 29.23 / 40.77 | 29.07 / 40.93 |

The put version costs more in cash but risks slightly less and has narrower breakevens, which is better for a long straddle. Cohen would lean towards the put version.`,
    ex: { S: 35.07, K: [35], prem: [3.0], note: 'ABCD at $35.07 on 2 Jun 2004; short 500 shares, buy 10 Aug 2004 35 calls at 3.00 (book: max risk 5.93, breakevens 29.07 / 40.93).', days: 79 },
  },
  'long-put-synthetic-straddle': {
    profile: 'Expert · Neutral · Long volatility · Risk capped · Reward uncapped · Capital gain',
    md: `### Idea
A straddle built from **long stock plus twice as many long puts**.
- For every 100 shares bought, buy two put contracts. The long stock plays the role of the calls.
- Because you buy the stock, it needs a large **net debit**.

### How to put it on
1. Buy the stock. (Cohen's step says 50 shares per put contract.)
2. Buy two ATM puts per 100 shares. If no strike is near, use the nearest ITM (higher) strike.

- **Steps in:** straddle-style (pennants, news within two weeks, \\$20–\\$50 stocks for some traders).
- **Exit:**
  - On a sharp rise, sell the stock, which makes the whole trade profitable, then wait for a pullback to profit on the puts.
  - On a sharp fall, sell the puts and wait for a rebound in the stock.
  - Never hold into the last month.

### Context
- **Outlook:** neutral; volatility rising.
  - On a rally the stock gains faster than the puts lose.
  - On a fall the two puts gain faster than the stock loses, beyond what you paid for them.
- **Net position:** debit (the stock plus the puts).
- **Time decay:** hurts the puts. Three months is ideal; sell with one month left if nothing has happened.

### Risk profile (per share, with 2 puts)
- Max risk $= 2p + S_0 - K$, reached at $S_T = K$.
- Breakeven up $= S_0 + 2p$.
- Breakeven down $= K - 2p - (S_0 - K)$.
  - Cohen prints this as "put strike + 2 × put premium + (put strike − stock)". The payoff gives $2K - S_0 - 2p$.

### Pros and cons
- **Pros:** profits from a big move either way; capped risk; unlimited profit.
- **Cons:** needs a big move; psychologically demanding; expensive.

### Exiting
Unwind by selling the puts and the stock.

### The book's example
- Debit 40.77, max risk 5.77, breakevens 29.23 and 40.77.
- Cohen prefers this version over the call version: it risks less and has narrower breakevens.`,
    ex: { S: 35.07, K: [35], prem: [2.85], note: 'ABCD at $35.07 on 2 Jun 2004; buy 500 shares, buy 10 Aug 2004 35 puts at 2.85 (book: max risk 5.77, breakevens 29.23 / 40.77).', days: 79 },
  },
  'short-call-synthetic-straddle': {
    profile: 'Expert · Neutral · Short volatility · Risk uncapped · Reward capped · Capital gain',
    md: `### Idea
A short straddle built from **long stock plus twice as many short calls**: per 100 shares bought, sell two call contracts.
- Cohen does not recommend short straddles to inexperienced traders.

### How to put it on
1. Buy the stock (50 shares per call contract sold).
2. Sell two ATM calls per 100 shares. If no strike is near, use an OTM (higher) strike.

- **Enter** in a range, with support and resistance, and no news due soon.
- **Exit:**
  - If the stock breaks out either way, unwind the losing side.
  - If you are in profit and news may be coming, unwind everything.

### Context
- **Outlook:** neutral; no movement and falling volatility.
- **Net position:** a debit, because you buy the stock and collect only a fraction of that in call premium.
  - Max risk: unlimited either way.
  - Max reward is capped, at the strike.
- **Time decay:** helps the short calls. One month or less.
- **Strike:** near ATM, preferably slightly OTM.

### Risk profile (per share, with 2 short calls)
- Max reward $= 2c + K - S_0$, at $S_T = K$.
- Breakeven down $= S_0 - 2c$.
- Breakeven up $= S_0 + 2c - 2(S_0 - K)$.

### Pros and cons
- **Pros:** profits from a range.
- **Cons:** unlimited risk; capped reward; expensive because you buy the stock; high risk, not for novices or intermediates.

### Exiting
- If the stock stays below the call strike, the calls expire and you keep the premium. Then sell the stock, sell next month's calls, or switch to another long-stock strategy.
- **Cutting losses:**
  - If the stock rockets you will be assigned and must deliver twice the stock you own.
  - Set your stops at the outset. If the upper stop triggers, buy back at least one call, which leaves a covered call, or unwind everything.
  - If the lower stop triggers, sell the stock (needs naked-call approval), or unwind everything.

### Cohen's comparison

| | Short put synthetic | Short call synthetic |
|---|---|---|
| Net | 37.57 credit | 31.97 debit |
| Max reward | 2.57 | 3.03 |
| Breakevens (book) | 32.57 / 37.43 | 31.97 / 38.03 |

The call version is more expensive in cash but has wider breakevens, which is better for a short straddle. Cohen prefers it.`,
    ex: { S: 35.07, K: [35], prem: [1.55], note: 'ABCD at $35.07 on 2 Jun 2004; buy 500 shares, sell 10 Jun 2004 35 calls at 1.55 (book: max reward 3.03, breakevens 31.97 / 38.03).', days: 16 },
  },
  'short-put-synthetic-straddle': {
    profile: 'Expert · Neutral · Short volatility · Risk uncapped · Reward capped · Income',
    md: `### Idea
A short straddle built from **short stock plus twice as many short puts**: per 100 shares shorted, sell two put contracts.
- It brings in a large net credit, so it can be treated as an income strategy.
- Not recommended for inexperienced traders.

### How to put it on
1. Short the stock (50 shares per put contract sold).
2. Sell two ATM puts per 100 shares. If no strike is near, use an OTM (lower) strike.

- **Enter** in a range, with no news due.
- **Exit:**
  - If the stock breaks out either way, close the losing side.
  - If you are in profit and news may be coming, close everything.

### Context
- **Outlook:** neutral; falling volatility.
- **Net position:** a credit (the short sale plus the put premiums).
  - Max risk: unlimited.
  - Max reward is capped, at the strike.
- **Time decay:** helps the short puts. One month or less.
- **Strike:** near ATM, preferably slightly OTM (below the stock).

### Risk profile (per share shorted, with 2 short puts)
- Max reward $= 2p + S_0 - K$, at $S_T = K$.
- Breakevens:
  - Up: $S_0 + 2p$, where the short stock alone loses.
  - Down: $2K - S_0 - 2p$, where the two short puts dominate.
- Cohen's printed breakevens (32.57 and 37.43) apply the stock–strike gap with the wrong sign. The payoff gives 32.43 and 37.57; the engine's values follow the payoff.

### Pros and cons
- **Pros:** profits from a range; no capital outlay; a large credit received.
- **Cons:** unlimited risk; capped reward; high risk.

### Exiting
- If the stock stays above the put strike, the puts expire. Then buy back the stock, sell next month's puts, or switch to another short-stock strategy.
- **Cutting losses:**
  - A collapse means assignment, and you must buy twice the stock you shorted.
  - If your lower stop triggers, buy back the puts. Buying back only half leaves a covered-put shape, but that still has unlimited risk, so it is better to unwind everything and take the stop.`,
    ex: { S: 35.07, K: [35], prem: [1.25], note: 'ABCD at $35.07 on 2 Jun 2004; short 500 shares, sell 10 Jun 2004 35 puts at 1.25 (book: max reward 2.57).', days: 16 },
  },
  'long-synthetic-future': {
    profile: 'Expert · Bullish · (vol neutral) · Risk uncapped (to zero) · Reward uncapped · Capital gain',
    md: `### Idea
**Sell an ATM put and buy an ATM call** with the same strike and expiry. It copies long stock or a long future for very little cash, sometimes even a credit.

### How to put it on
1. Sell an ATM put.
2. Buy an ATM call with the same strike and expiry.

- **Enter** in an uptrend, with support.
- **Exit:** manage it like a stock position, with the bonus that you can leg out one option at a time. Never hold the long call into the last month.

### Context
- **Outlook:** bullish.
- **Why:** to mimic buying the stock, or going long a future, for a fraction of the cost.
- **Net position:** usually a small debit. It depends on where the strike sits relative to the stock.
  - Risk is uncapped all the way down to zero.
- **Time decay:** roughly neutral. Both options are near the money, so the short put gains about what the long call loses. It is often used alongside another trade, and longer-dated is more sensible.
- **Strike:** ATM, the same for both legs.
- **Expiry:** two months or more, the same for both, because the long call decays fastest in the final month.

### Risk profile
- Max risk $= K + \\text{debit}$, at $S_T = 0$.
- Max reward: unlimited.
- Breakeven $= K + \\text{debit}$.

### Greeks
- **Delta** is about $+1$.
- **Gamma, theta and vega** are close to zero, because the two options cancel.

### Pros and cons
- **Pros:** a long stock position for almost no cash; risk "capped" at the stock going to zero (or, as Cohen admits, uncapped down to zero); unlimited upside.
- **Cons:** no leverage or protection beyond the stock itself; no dividends.

### Exiting
- You can sell just the winning leg. After a rally, sell the calls, which makes the whole trade profitable, then buy back the now-cheap puts to secure the position.
- If the stock breaks your stop, close everything.`,
    ex: { S: 35.69, K: [35], prem: [3.6, 4.6], note: 'ABCD at $35.69 on 2 Jun 2004; sell Nov 2004 35 puts at 3.60, buy Nov 2004 35 calls at 4.60.', days: 170 },
  },
  'short-synthetic-future': {
    profile: 'Expert · Bearish · (vol neutral) · Risk uncapped · Reward high (to zero) · Capital gain',
    md: `### Idea
The exact opposite: **buy an ATM put and sell an ATM call**. It copies a short stock or short future position at almost no cost, often for a credit.

### How to put it on
1. Buy an ATM put.
2. Sell an ATM call with the same strike and expiry.

- **Enter** in a downtrend, with resistance.
- **Exit:** manage it like a short sale, with the bonus of legging out. Never hold the long put into the last month.

### Context
- **Outlook:** bearish.
- **Net position:** usually a small credit, depending on the strike versus the stock. Risk is unlimited on a rally.
- **Time decay:** roughly neutral; the short call offsets the long put's decay. Usually used with another trade. Shorter-dated is more sensible, but watch the long put's decay.
- **Strike:** ATM, the same for both legs.
- **Expiry:** two months or more.

### Risk profile
- Max risk: unlimited.
- Max reward $= K + \\text{credit}$ (or $-\\,\\text{debit}$), at $S_T = 0$.
- Breakeven $= K + \\text{credit}$ (or $-\\,\\text{debit}$).

### Pros and cons
- **Pros:** a short stock position you can leg in and out of; large profit down to zero (or "capped" once the stock reaches zero).
- **Cons:** no leverage or protection; unlimited risk on a rally.

### Exiting
- After a fall, sell the puts, which makes the whole trade profitable, and buy back the now-cheap calls.
- If the stock rises through your stop, close everything.`,
    ex: { S: 35.38, K: [35], prem: [2.6, 2.8], note: 'ABCD at $35.38 on 2 Jun 2004; buy Aug 2004 35 puts at 2.60, sell Aug 2004 35 calls at 2.80.', days: 79 },
  },
  'long-combo': {
    profile: 'Expert · Bullish · (vol neutral) · Risk uncapped (to zero) · Reward uncapped · Capital gain',
    md: `### Idea
A long synthetic future with the strikes pulled apart: **sell an OTM (lower) put and buy an OTM (higher) call**. It is cheap and behaves like long stock, except for a **flat zone between the strikes**.

### How to put it on
1. Sell an OTM put.
2. Buy an OTM call with the same expiry.

- **Enter** in an uptrend, with support.
- **Exit:** manage it like long stock and leg out if useful. Never hold the call into the last month.

### Context
- **Outlook:** bullish.
- **Why:** stock-like exposure at a fraction of the cost, apart from the flat middle.
- **Net position:** usually a debit, depending on where the strikes sit. Risk is uncapped down to zero.
- **Time decay:** roughly neutral. It is often used with another trade, longer-dated.
- **Strikes:** the put one strike below the stock, the call one strike above.
- **Expiry:** two months or more.

### Risk profile
- Between the strikes, P&L = −debit (or +credit).
- Breakeven $= B + \\text{debit}$, or $A - \\dots$ if done for a credit.
- Risk down to $S_T = 0$; reward unlimited.

### Pros and cons
- **Pros:** almost no capital outlay; risk only "to zero"; unlimited upside.
- **Cons:** no leverage or protection; no dividends.

### Exiting
- After a rally, sell the calls and buy back the cheap puts.
- If the stock breaks your stop, close everything.`,
    ex: { S: 35.25, K: [30, 40], prem: [1.65, 2.35], note: 'ABCD at $35.25 on 2 Jun 2004; sell Nov 2004 30 puts at 1.65, buy Nov 2004 40 calls at 2.35.', days: 170 },
  },
  'short-combo': {
    profile: 'Expert · Bearish · (vol neutral) · Risk uncapped · Reward high (to zero) · Capital gain',
    md: `### Idea
The opposite of the long combo: **buy an OTM (lower) put and sell an OTM (higher) call**. It nearly replicates short stock, with a flat zone between the strikes, for about zero cost or a small credit. The risk is unlimited on a rally.

### How to put it on
1. Buy an OTM put.
2. Sell an OTM call with the same expiry.

- **Enter** in a downtrend, with resistance.
- **Exit:** manage it like a short sale and leg out if useful. Never hold the put into the last month.

### Context
- **Outlook:** bearish.
- **Net position:** usually a small credit. Risk is unlimited on the upside.
- **Time decay:** roughly neutral. Shorter-dated, but watch the put's decay.
- **Strikes:** the put one strike below the stock, the call one strike above.
- **Expiry:** two months or more.

### Risk profile
- Max risk: unlimited.
- Max reward $= A + \\text{credit}$ (or $-\\,\\text{debit}$), at $S_T = 0$.
- Breakeven:
  - with a debit, $A - \\text{debit}$;
  - with a credit, $B + \\text{credit}$.

### Pros and cons
- **Pros:** short-stock exposure for almost nothing, and you can leg in and out.
- **Cons:** no leverage or protection; unlimited risk on a rally.

### Exiting
- After a fall, sell the puts and buy back the cheap calls.
- If the stock rises through your stop, close everything.`,
    ex: { S: 35.1, K: [30, 40], prem: [0.9, 1.0], note: 'ABCD at $35.10 on 2 Jun 2004; buy Aug 2004 30 puts at 0.90, sell Aug 2004 40 calls at 1.00.', days: 79 },
  },
  'long-box': {
    profile: 'Expert · Neutral · (vol neutral) · Risk capped · Reward capped · Capital gain',
    md: `### Idea
A **long synthetic future at the lower strike plus a short synthetic future at the higher strike**. The two cancel, so the payoff is a **flat line**.
- You profit only if the total you pay is less than the strike width, which means capturing a mispricing. It is a form of arbitrage, with the result known in advance and unaffected by the market.
- It is usually a debit, because you buy the ITM options and sell the OTM ones.
- **Tax angle:** in some jurisdictions traders sitting on big gains close the losing legs just before year-end to offset them. Short positions are generally treated as 100% gains until they are closed. Consult a tax adviser.
- **Volatility helps the legging version.** Ideally the stock makes a big fall and then a big rise (or the reverse), and you leg out in line with your original reason for the trade.

### How to put it on
1. Sell a lower-strike (OTM) put.
2. Buy a call at the same strike (ITM).
3. Buy a higher-strike (ITM) put.
4. Sell a call at that higher strike (OTM).

- **Enter** when the stock is volatile enough to swing between clear support and resistance.
- **Exit:**
  - Unwind in two-leg chunks, or leg out as parts of the trade become profitable or loss-making.
  - Remember that, for tax, a short option counts as a 100% gain until it is bought back.
  - Never hold the long options into the last month. Include all commissions.

### Context
- **Outlook:** neutral, but you expect big swings between support and resistance.
- **Why:** a locked-in arbitrage result; volatility-neutral in itself; possible tax benefits from legging out the losing side first. Get professional advice.
- **Net position:** usually a debit.
  - The result is the strike width minus the debit. Depending on that sign, it is either a fixed risk or a fixed reward, never both.
- **Time decay:** generally helpful, because the profit is taken at expiry. About three months, to allow for big swings.
- **Strikes:** the long synthetic below the stock, the short synthetic above it.

### Risk profile
- Value at expiry $= B - A$ whatever happens.
- Result $= (B-A) - \\text{debit}$. There is no breakeven.

### Pros and cons
- **Pros:** can work as a tax hedge if entered and exited either side of a tax year; can be set up virtually risk-free, though as a tax hedge you leg out in stages; can be used for arbitrage.
- **Cons:** needs many contracts to be worthwhile; complicated, so you need your broker or accountant.

### The book's example
- The debit is $6.00 + 6.20 - 1.00 - 1.20 = 10.00$, exactly the 10-point width, so the result is **zero**: neither a profit nor a loss.
- But by legging out as the stock swings, you may collect small profits on each leg or pair.`,
    ex: { S: 34.92, K: [30, 40], prem: [1.0, 6.0, 6.2, 1.2], note: 'ABCD at $34.92 on 2 Jun 2004; sell Aug 30 puts 1.00, buy Aug 30 calls 6.00, buy Aug 40 puts 6.20, sell Aug 40 calls 1.20 (book: net zero).', days: 79 },
  },
};

/** Cohen ch. 8 — taxation (US rules as described in the 2005 book; historical, not current law or tax advice). */
export const COHEN_8_TAX = `> **Read this as history.** These are US rules as Cohen described them in 2005. Rates and rules have changed since, so this is **not** current tax law or advice. The lesson is *which mechanisms* can catch a trader out.

### Cohen's attitude
- US option taxation is "absurdly complicated", so hire a good tax adviser.
- Perfect your trading plan first and worry about tax second. Paying tax usually means you made money.
- The authorities play "heads we win, tails you lose": losses are offset at unfavourable rates and gains taxed at high ones.
- The best traders specialise in one or two things; their trading plan is built on that.

### Stocks
- **Capital gains (2005):**
  - held 12 months or more: long-term, about 15%;
  - held under 12 months: short-term, about 35% at the top bracket.
  - Short-term losses can be netted against long-term gains.
- **Shorting:** the broker borrows the shares for you to sell, and you buy them back to close.
  - Holding long and short positions in the same stock at once can be treated as a **constructive sale**, which may trigger short-term tax on a "gain" you never meant to realise.
- **Wash sales ("bed and breakfast"):** selling a losing stock and buying it back within 30 days means the loss is **not recognised**.
  - Trying to get around this by selling a deep ITM put, so that you are quickly put the stock, is caught by the same rule.

### Long options
Three things can happen to a bought option:
1. **It expires worthless.** That is a 100% loss, which can offset other gains if there is no related position.
2. **You sell it.** The normal long-term or short-term rules apply, based on how long you held it.
3. **You exercise it.**
   - A call's cost is **added** to the strike to give the stock's cost basis.
   - A put's cost is **subtracted** from the strike's sale price.
   - Either way, the **holding period restarts the day after exercise**.

**Cohen's LEAP example.**
- Ten 30-strike LEAP calls cost \\$5,000 and the stock reaches \\$40 after 17 months.
- **Selling** the calls the day before expiry gives a long-term \\$5,000 gain taxed at 15%.
- **Exercising** gives a stock cost basis of \\$35 with a *new* holding clock. Selling inside a year would be taxed at 35%.
- The difference is roughly \\$1,000 of profit lost through misunderstanding tax.

**Early exercise as a tax tool.**
- Exercising throws away time value, but it can occasionally make sense.
- Cohen's example: 20 calls bought for 5.50 and exercised at \\$30 to start the long-term clock on the stock.
- Whether it was worth it depends on what the share does next.
- His rule: **don't let the tail wag the dog.** Base decisions on your trading plan.

### Short options
- They are not taxed when opened. Closing or expiry always creates a **short-term** gain or loss, however long the position was open. (Outside the US, opening a short can be a taxable event immediately.)
- **Assigned call:** the short-stock sale is treated as made at the strike plus the premium.
- **Assigned put:** the stock's cost basis is taken from the strike adjusted by the premium (Cohen writes "plus"). The holding period starts the day after exercise.

### Offsetting positions (anti-straddle rules)
- Cohen's example: a 25 straddle bought for 4.60 before earnings; the stock jumps to \\$35.
- You cannot book the put loss this tax year while deferring the call gain. The two legs "offset" each other, so the loss is deferred until the winning leg is closed.
- This matters for **long boxes** used as tax strategies.

### Synthetic call (married put)
- If the stock and the put are bought on the same day, they are treated as one position.
- If the put expires, its premium is added to the stock's cost basis.
- How the offsetting rules apply here was uncertain.

### Covered calls: "qualified" or not
- **OTM covered calls:** no complications; the stock's long-term clock keeps running.
- **ITM covered calls must be "qualified"**, otherwise the stock's holding period is **suspended**.
- Broadly, a qualified call needs more than 30 days to expiry and the first strike below the previous day's close.

| Previous-day stock close | Time to expiry | Lowest qualifying strike |
|---|---|---|
| ≤ \\$25 | > 30 days | one strike below (unless that strike is < 85% of the stock price) |
| \\$25.01–\\$60 | > 30 days | one strike below |
| \\$60.01–\\$150 | 31–90 days | one strike below |
| \\$60.01–\\$150 | > 90 days | two strikes below, and not more than \\$10 ITM |
| > \\$150 | 31–90 days | one strike below |
| > \\$150 | > 90 days | two strikes below |

**Cohen's examples:**
- Stock at \\$36.50, sell the July 35 call: more than 30 days, first strike below → **qualified**.
- Sell the June 30 call instead: under 30 days and not the first strike below → **not qualified**.
- Stock held 10 months, then an unqualified ITM 30 call written at \\$40 and assigned at 14 months: the clock froze at 10 months, so the gain is short-term.

Calendars and diagonals can also be caught by the anti-straddle rules. Seek specialist advice, and keep organised records as you trade.`;
