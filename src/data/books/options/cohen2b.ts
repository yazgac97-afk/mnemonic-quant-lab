import type { CohenNote } from './types';

/** Cohen ch. 2 — income strategies, part 2 (2.10 – 2.13), paraphrased. */
export const COHEN_2B: Record<string, CohenNote> = {
  'diagonal-call': {
    profile: 'Intermediate · Bullish · Long volatility · Risk capped · Reward capped · Income',
    md: `### Idea
A covered call that uses a **long-dated, deep ITM call** in place of the stock, while selling a short-dated OTM call. The cash outlay is small, so the initial yield is high. As with the calendar, the final yield depends on the stock price and on what the long call is still worth when the short call expires.

**Why it beats the calendar.** The payoff looks like a covered call, which is what we want, at a fraction of the cost. A deep ITM long call has a high delta and moves almost one-for-one with the stock, so a sudden rally does not hurt the way it hurts a calendar. Cohen's rule: don't get greedy.

**Cohen's quick illustration.**
- Stock at \\$25. Buy a two-year 20 call for \\$7.50 and sell next month's 27.50 call for \\$0.75. That is a 10% initial cash yield.
- The stock jumps to \\$40 within the month:
  - the long call is worth at least \\$20 (intrinsic value alone);
  - the short call is assigned, so you buy at \\$40 and deliver at \\$27.50;
  - you keep the \\$0.75 premium.
- The position is still profitable, by about \\$2.75.

**Mechanics.**
- The long leg is long-dated and deep ITM; the short leg is short-dated and OTM.
- If the stock is above the short strike at expiry:
  1. sell the long call at a profit;
  2. buy the stock in the market;
  3. deliver it at the short strike.
- Maximum profit is with the stock **at the short strike** at the first expiry.

### How to put it on and take it off
1. Buy a deep ITM (lower-strike), long-dated call.
2. Sell a higher-strike, short-dated (monthly) call.

- **Enter** in an uptrend or range, with support.
- **Exit:**
  - Above the short strike: sell the long call, buy the stock, deliver it. Never exercise the long call, or you forfeit its time value.
  - Below the short strike but above your stop: let the short call expire and sell another.
  - Below your stop: sell the long call (needs naked-call approval if the short is still open), or unwind everything.

### Context
- **Outlook:** bullish.
- **Why:** income against a long-term long call.
- **Net position:** debit.
  - Max risk = debit.
  - Max reward is reached with the stock at the short strike at the first expiry.
- **Time decay:** mixed. It hurts the long leg but hurts the short leg faster. Go long-dated on the long leg and about one month on the short.
- **Lower strike:** ATM or ITM, ideally 10–20% ITM. Go lower if bullish; ATM if neutral and planning to keep writing calls.
- **Higher strike:** more than one strike OTM, so the long call can still gain if the short is assigned.
- **Expiries:** compare the next two months for the short leg; more than six months for the long leg.

### Risk profile
- Max risk = net debit.
- Max reward $= C_{long}(S=B, t_1) - \\text{debit}$.
- Both breakevens depend on the long call's value at the first expiry; the engine uses Black–Scholes.

### Pros and cons
- **Pros:** monthly income; a higher yield than a covered call in a range.
- **Cons:** capped upside; it can still lose on a huge rally if it is badly built; a high yield does not mean a high probability of profit.

### Exiting
Unwind both legs. Advanced traders leg in and out, or partly unwind.

### The book's scenarios at the April expiry
Built at 40% historical volatility, the trade costs $6.60 - 0.55 = 6.05$.

| Stock | Long call ≈ | Short call | Net |
|---|---|---|---|
| 23.00 | 4.28 | expires | −1.77 |
| 25.00 | 5.46 | expires | −0.59 |
| 26.00 | 6.09 | expires | ≈ +0.04 |
| 27.50 | 7.09 | expires | +1.04 |
| 30.00 | 8.82 | assigned (−2.50) | +0.27 |

Exercising the long call early instead turns the result into a 3.55 loss. Cohen's lesson again: **never exercise a long-dated option early.**`,
    ex: { S: 26, K: [25, 27.5], prem: [6.6, 0.55], note: 'ABCD at $26.00 on 19 Mar 2003, HV 40%; buy Jan 2005 25 calls at 6.60, sell Apr 2003 27.50 calls at 0.55.', days: 30, farDays: 675 },
  },
  'calendar-put': {
    profile: 'Advanced · Bearish (neutral-to-bearish) · Long volatility · Risk capped · Reward capped · Income',
    md: `### Idea
The put version of the calendar call: buy a long-dated put and sell a short-dated put at the **same strike**. It earns income from a falling or range-bound stock.
- The aim is something like a covered put, with a better yield and without the margin hassle.
- The catch is the same as the calendar call: **fall too far, too fast, and it can lose money** even though you got the direction right.
- **Stock rises above the strike:** the short put expires, but the long put loses value because it is now OTM.
- **Stock falls:** the short put is assigned. You sell the long put (usually at a profit), sell stock at the market price and buy it back at the strike.
- The best outcome is the stock **at the strike** when the short put expires. Then you can write another one.

### How to put it on and take it off
1. Buy a long-dated, near-the-money put.
2. Sell a short-dated (monthly) put at the same strike.

- **Enter** in a downtrend or range, with support and resistance.
- **Exit:**
  - **Below the strike at expiry:** the short put is assigned. Sell the long put and settle the stock legs. Never exercise the long put. If assignment is coming, it is simplest to reverse the whole trade the day before expiry.
  - **Above the strike but below your stop:** let the short put expire and write another, if you are still neutral to bearish.
  - **Above your stop:** sell the long put (needs naked-put approval if the short is still open), or reverse everything.

### Context
- **Outlook:** neutral to bearish.
- **Why:** income against a long-term long put.
- **Net position:** debit.
  - Max risk = debit.
  - Max reward is reached with the stock at the strike when the short put expires.
- **Time decay:** mixed. Go long-dated on the long leg and about one month on the short.
- **Strike:** ATM or just ITM (above the stock). Go lower if bearish, ATM if neutral.
- **Expiries:** next one or two months for the short leg; more than six months for the long leg.

### Risk profile
- Max risk is typically the net debit.
- Max reward $= P_{long}(S=K, t_1) - \\text{debit}$.
- There are two breakevens, both model-dependent.

### Pros and cons
- **Pros:** monthly income; a higher yield than a covered put or naked call in a range.
- **Cons:** capped profits on a fall; it can lose on a big fall unless the long leg is deep enough ITM or the short leg far enough OTM; a high yield is not the same as a high probability of profit.

### Exiting
Unwind both legs. Advanced traders leg in and out, or partly unwind.

### The book's example
- **Trade:** sell the Mar 2008 80 put at 5.00 and buy the Jun 2008 80 put at 7.30. Net debit 2.30 = max risk.
- **At the March expiry**, assuming IV stays at 40%:
  - max reward ≈ 3.70;
  - breakevens ≈ 71.80 and 91.90.
- **Scenarios at the March expiry:**

| Stock | Long put ≈ | Short put | Net |
|---|---|---|---|
| 150 | 0 | expires | −2.30 |
| 95 | 1.75 | expires | −0.55 |
| 92 | 2.30 | expires | 0 |
| 80 | 6.00 | expires | +3.70 |
| 75 | 8.55 | assigned (−5) | +1.25 |

Exercising the long put at 75 instead would give −2.30. Never exercise early.`,
    ex: { S: 81.6, K: [80], prem: [5.0, 7.3], note: 'ABCD at $81.60 on 2 Jan 2008, HV 40%; sell Mar 2008 80 puts at 5.00, buy Jun 2008 80 puts at 7.30 (book at Mar expiry, IV 40%: max reward ≈ 3.70, breakevens ≈ 71.80 / 91.90).', days: 79, farDays: 170 },
  },
  'diagonal-put': {
    profile: 'Advanced · Bearish · Long volatility · Risk capped · Reward capped · Income',
    md: `### Idea
The put mirror of the diagonal call: buy a **higher-strike, long-dated, ITM** put and sell a **lower-strike, short-dated, OTM** put. It earns income from a falling or range-bound stock.
- It fixes the calendar put's problem: the payoff looks like a covered put, but you do not short any stock, so no margin is needed.
- Built correctly, a rapid fall does **not** turn it into a loss. Don't get greedy with the yield.

**What happens at the short expiry:**
- **Stock above the short strike:** the short put expires and you keep the premium. The long put decays only a little if it is deep ITM, because it holds little time value.
- **Stock below the short strike:** you are assigned the stock at that strike. You sell the long put at a profit and settle the stock.

### How to put it on and take it off
1. Sell a lower-strike, short-dated (monthly) put.
2. Buy a higher-strike, long-dated put.

- **Enter** in a downtrend or range, with resistance.
- **Exit:**
  - Below the short strike at expiry: you are assigned. Sell the long put and settle. Never exercise the long put. If assignment is coming, reversing everything the day before expiry is simplest.
  - Above the short strike but below your stop: let it expire and write another put.
  - Above your stop: sell the long put (naked-put approval needed) or reverse everything.

### Context
- **Outlook:** bearish.
- **Why:** income against a long-term long put.
- **Net position:** debit.
  - Max risk = debit.
  - Max reward is reached with the stock at the short (lower) strike at the first expiry.
- **Time decay:** mixed. Long-dated long leg, about one month for the short leg.
- **Lower strike:** more than one strike OTM, so the long put can still gain if the short is assigned.
- **Higher strike:** ATM or ITM, ideally 10–20% ITM. Go higher if bearish; ATM if neutral and planning to keep writing puts.
- **Expiries:** next one or two months for the short leg; more than six months for the long leg.

### Risk profile
- Max risk = net debit.
- Max reward $= P_{long}(S=A, t_1) - \\text{debit}$.
- Breakevens are model-dependent.

### Pros and cons
- **Pros:** monthly income; a higher yield than a covered put or naked call in a range.
- **Cons:** capped profit on a fall; a badly built diagonal (long leg not deep enough ITM, short leg too close) can lose on a big fall; a high yield is not the same as a high probability of profit.

### The book's example (a well-built diagonal)
- **Trade:** sell the Mar 2008 75 put at 3.40 and buy the Jun 2008 95 put at 16.70. Net debit 13.30.
- The long put is deep ITM, with a delta near $-1$, so it gains about \\$1 for every \\$1 the stock falls. The short put is well OTM but still pays a decent premium.
- **At the March expiry**, with IV at 40%: max reward ≈ 6.94 and a **single** breakeven ≈ 84.04. A single breakeven is the sign of a well-placed diagonal: it keeps profiting however far the stock falls.
- **Scenarios** (IV rises as the stock falls):

| Stock | IV | Long put ≈ | Short put | Net |
|---|---|---|---|---|
| 150 | 40% | 0 | expires | −13.30 |
| 90 | 40% | 9.63 | expires | −3.67 |
| 84 | 40% | 13.33 | expires | 0 |
| 75 | 60% | 22.40 | expires | +9.10 |
| 60 | 70% | 35.40 | assigned (−15) | +7.10 |
| 30 | 150% | 65.20 | assigned (−45) | +6.90 |

- Exercising at 60 instead gives +6.70, less than the +7.10 from selling the put. Again: never exercise early.
- Even with IV up sharply, the deep ITM put is worth only a little more than its intrinsic value. A crash like this would probably push IV above 70%, making the put worth more.

**Cohen's design lesson.**
- With a near-the-money long put, the trade only works in a range. A crash can turn a correct bearish call into a loss.
- The short leg should be close enough to pay a decent yield but far enough away to give the long leg room to gain.
- Cohen buys deep ITM for the long leg and never sells a strike too close to the stock, so he "won't get punished for being too right".

**His tighter variant**: buy the 85 put at 10.70 and sell the 80 put at 5.00.
- The yield looks much better: about 50% instead of about 20%.
- But it **loses below about \\$70**, whereas the wide version keeps making money however far the stock falls.

He advises paper-trading diagonals to see every scenario for yourself.`,
    ex: { S: 81.6, K: [75, 95], prem: [3.4, 16.7], note: 'ABCD at $81.60 on 2 Jan 2008, HV 40%; sell Mar 2008 75 puts at 3.40, buy Jun 2008 95 puts at 16.70 (book at Mar expiry, IV 40%: max reward ≈ 6.94, breakeven ≈ 84.04).', days: 79, farDays: 170 },
  },
  'covered-put': {
    profile: 'Advanced · Bearish (neutral-to-bearish) · Short volatility · Risk uncapped · Reward capped · Income — Cohen: "not recommended"',
    md: `### Idea
Also called a married put in Cohen's heading. It is the mirror of the covered call: **short the stock and sell an OTM put** against it, collecting "rent" while you are short. You receive a net credit.
- An OTM covered put gives a higher potential yield but less cushion; an ITM one gives a lower yield but more cushion.
- Cohen does not recommend it, partly because it is confusing. "You pays your money, you takes your chances."
- **Stock falls below the strike:** you are assigned and buy at the strike, which simply closes your short at a profit, and you keep the premium.
- **Stock flat:** you keep the premium.
- **Stock rises:** the premium is your only cushion.

### How to put it on and take it off
1. Short sell the stock.
2. Sell puts one strike OTM, below the stock.

- Sell monthly; decay is fastest in the last 20 trading days.
- The maximum gain is reached once the stock falls to the put strike.
- 100 shares short per put contract.
- **Steps in:** a downtrend or range, with resistance.
- **Steps out:**
  - Below the strike at expiry: you are assigned, which closes the short at the strike. You have earned the premium plus the fall down to $K$.
  - Above the strike but below your stop: let the put expire and write another.
  - Above your stop: buy back the stock (needs naked-put approval if the put is still open), or reverse everything. The put will be cheap to buy back.

### Context
- **Outlook:** neutral to bearish; a steady decline.
- **Why:** to be short for the medium or long term while earning monthly income.
  - You lose if the stock rises.
  - You gain if it falls, but only down to the put strike, where you are assigned.
- **Net position:** credit. Risk is unlimited if the stock rises.
- **Time decay:** helps. Sell monthly.
- **Strike:** ATM if neutral; a lower OTM strike if confident of a fall.
- **Expiry:** compare the next two months by yield.

### Risk profile
- Max risk: unlimited.
- Max reward $= (S_0 - K) + p$.
- Breakeven $= S_0 + p$.

### Greeks
The shape matches a short call:
- **Delta** is negative.
- **Gamma** is negative.
- **Theta** is positive.
- **Vega** is negative.

### Pros and cons
- **Pros:** monthly income; profits in range-bound or falling markets with no capital outlay.
- **Cons:** capped profit on a fall; uncapped loss on a rise.

### Exiting
- **Below the strike:** assigned, for a limited profit.
- **Above $S_0 + p$:** you are losing money.
  - With naked-option approval: buy back the stock and let the near-worthless put expire, or buy the put back to avoid a sudden reversal down.
  - Without approval: buy back the put and consider buying back the stock. This is the safest exit.`,
    ex: { S: 49.75, K: [45], prem: [1.5], note: 'ABCD at $50.00 on 25 Feb 2004; short the stock at 49.75, sell the Mar 2004 45 put for 1.50.', days: 23 },
  },
};

/** Cohen ch. 3 introduction — vertical spreads. */
export const COHEN_3_INTRO = `### Vertical, horizontal and diagonal spreads
- **Vertical spread:** two legs with **different strikes** and the **same expiry**.
- **Calendar (horizontal) spread:** the same strike and different expiries.
- **Diagonal spread:** both the strikes and the expiries differ.

### Debit versus credit verticals
- **Net debit spread:** you pay, so you are net long options. Give the trade time, so that decay does not eat it.
- **Net credit spread:** you receive, so you are net short options. Keep it short-dated and let decay work for you.

The Bull Put and Bear Call (chapter 2) are the credit verticals. Chapter 3 adds the two debit verticals (Bull Call, Bear Put) and the four **ladders**, which are verticals with an extra leg. Cohen notes that ladders are unpopular and somewhat confusing; skip them if you only want the most practical strategies.`;
