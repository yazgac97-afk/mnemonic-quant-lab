import type { CohenNote } from './types';

/** Cohen ch. 2 introduction — income strategies (paraphrased). */
export const COHEN_2_INTRO = `### What "income strategies" are
Options let you combine bought and sold legs so that you collect premium on a regular schedule. These trades are usually short-term: you sell option premium month after month and can earn a good percentage return even when the stock does not move.

Cohen's warnings and advice:
- **Stay level-headed.** About 3–4% a month is a very strong return once compounded. Roughly 30% a year would satisfy most fund managers.
- **Complex does not mean better.** Returns come from a good trading plan executed consistently. Many top traders repeat a simple process over and over.
- **A Covered Call is a perfectly good core strategy**, whatever "option snobs" say.
- **Naked puts are simple but restricted.** Brokers may block them, since they need experience, collateral and Level 3 approval. The alternative is a **Bull Put Spread**: buy a lower-strike put to cap the risk.

### How the income strategies connect (Cohen's "staircase")
- Covered Call ≈ Naked Put. They have the same risk-profile shape (put–call parity).
- Naked Put + a lower long put → Bull Put Spread. Its opposite is the Bear Call Spread.
- Bull Put + Bear Call:
  - sharing the middle strike → Long Iron Butterfly;
  - with separate middle strikes → Long Iron Condor.
- Covered Call + a short put at the same strike → Covered Short Straddle. Cohen calls this too risky, with near-certain exercise.
- Covered Call + a short OTM put → Covered Short Strangle. Still risky.
- Replace the stock with a long-dated call:
  - same strike → Calendar Call;
  - deep ITM long-dated call → Diagonal Call. Cohen's preferred upgrade: higher yield and a lower cost basis.
- Cohen also covers the Calendar Put, Diagonal Put and Covered Put, but says he would rarely if ever use them.`;

/** Cohen ch. 2 — income strategies, part 1 (2.1 – 2.9). */
export const COHEN_2: Record<string, CohenNote> = {
  'covered-call': {
    profile: 'Novice · Bullish (neutral-to-bullish) · Short volatility · Risk "uncapped" (to zero) · Reward capped · Income',
    md: `### Idea
The most basic income strategy, used by beginners and experts alike. You own the stock and each month sell an OTM call against it, like collecting rent or a dividend while you hold the shares.
- **Stock rises above the strike:** you are assigned and the stock is sold at the strike, but you still make a profit. You are "covered" because you already own the shares.
- **Stock stays flat:** you keep the premium.
- **Stock falls:** the premium cushions the loss.

Sometimes it is worth selling an ATM or ITM call instead. You collect more premium, but exercise becomes more likely and you end up delivering the stock at the strike.

### How to put it on and take it off
1. Buy (or already own) the stock.
2. Sell calls one or two strikes OTM. Doing both at once is called a **buy-write**.

- Sell month by month. Repeated one-month sales collect more premium than one long-dated sale, because decay is fastest in the last ~20 trading days.
- Your maximum gain is reached once the stock hits the strike.
- In the US you need 100 shares per call contract.
- Some traders prefer stocks between \\$10 and \\$50, finding anything above \\$50 expensive. It is a matter of comfort.

**Steps out:**
- **Stock above the strike at expiry:** automatic exercise. You deliver at $K$ and earn the premium plus the rise up to $K$.
- **Stock below the strike but above your stop:** let the call expire and sell another one next month.
- **Stock through your stop:** sell the stock (only if your account allows naked calls), or reverse the whole position. The call will be cheap to buy back.

### Context
- **Outlook:** neutral to bullish; a steady rise.
- **Why:** to hold a stock for the medium to long term while earning monthly income that lowers your cost basis.
  - If you are assigned, you have made a profit.
  - If the stock falls, the call expires worthless and the premium reduces what you effectively paid.
- **Net position:** debit, since you pay for the stock and take in a small premium. Buying on 50% margin doubles the yield.
  - Max risk is the stock price paid minus the premium.
- **Time decay:** helps. If the stock is below the strike at expiry you keep the whole premium.
- **Stock:** choose a price range you are comfortable with. The direction of the stock matters more than its price.
- **Strike:** the ATM strike if neutral, or a higher OTM strike if bullish.
- **Expiry:** compare the next two expiries by monthly yield. Look for an initial cash yield above 3% a month.

### Risk profile
- Max risk $= S_0 - c$.
- Max reward $= (K - S_0) + c$.
- Breakeven $= S_0 - c$.

### Greeks
The shape matches a short put:
- **Delta** is positive and falls toward $0$ as the stock rises above $K$.
- **Gamma** is negative.
- **Theta** is positive.
- **Vega** is negative.

### Pros and cons
- **Pros:** less risk than owning the stock outright; can profit from range-bound stocks.
- **Cons:**
  - Some call it cash-hungry. Cohen says that is irrelevant for stock investors; it is only true for option-only traders, and even then not very relevant.
  - The downside is uncapped (down to zero), cushioned only by the premium.

### Exiting
- **Above the strike:** you are assigned at a profit.
- **Below the strike:** the call expires and your entry cost is effectively reduced.
- **If the stock plunges:**
  - With naked-call approval, you can sell the shares and let the near-worthless call expire. Consider buying it back anyway in case the stock rebounds, because an uncovered short call has unlimited risk.
  - Without approval (or experience), buy back the call and consider selling the stock. This is the safest exit.
- **To limit losses:**
  - Sell the shares, or sell the shares and buy back the call.
  - Or buy a put, which turns the position into a **Collar**. That lowers the yield but caps the risk.

### The book's metrics
- Initial cash yield (also the cushion) $= \\dfrac{c}{S_0}$.
- Max yield if exercised $= \\dfrac{K - S_0 + c}{S_0}$.`,
    ex: { S: 28.2, K: [30], prem: [0.9], note: 'ABCD at $28.20 on 25 Feb 2004; buy stock at 28.20, sell the Mar 2004 30 call for 0.90 (book: initial yield 3.19%, max yield if exercised 9.57%).', days: 23 },
  },
  'bull-put-spread': {
    profile: 'Intermediate · Bullish · Short volatility · Risk capped · Reward capped · Income',
    md: `### Idea
A naked put with insurance. You sell a put and buy a lower-strike put to protect the downside. Both strikes sit below the stock, so you profit even if nothing happens. The bought put is further OTM and therefore cheaper, so you collect a **net credit**.
- **Stock rises:** both puts expire worthless and you keep the credit.
- **Stock falls:** your breakeven is the higher strike minus the credit. Below that you lose money. The maximum loss is the strike width minus the credit.

### How to put it on and take it off
1. Buy the lower-strike puts.
2. Sell the same number of higher-strike puts with the same expiry. Both strikes are below the stock.

- **Enter** in an uptrend or range, with clear support.
- **Exit:**
  - If the stock breaks your stop, buy back the short put or unwind everything.
  - If it stays above the higher strike, both expire and you keep the credit.

### Context
- **Outlook:** bullish, or neutral to bullish.
- **Why:** a bullish income trade with less risk. The long put limits the downside; the short put earns the income.
- **Net position:** credit. Remember that an OTM put corresponds to an ITM call at the same strike.
  - Max reward = net credit.
  - Max risk = strike width − net credit.
- **Time decay:** helps while the trade is profitable and hurts once it is losing, because close to expiry you are nearer the maximum loss. Keep these trades short.
- **Stock:** an uptrend or range, with support well **above** the higher strike.
- **Lower strike:** usually \\$5 below the higher strike, sometimes \\$2.50 or more. Aim for a yield over 10%, typically about \\$0.50 credit on a \\$5 spread.
- **Higher strike:** at least a 10% cushion below the stock; how much depends on time to expiry.
- **Expiry:** one month or less, the same for both legs.

### Risk profile
- Max risk $= (B - A) - \\text{credit}$.
- Max reward $= \\text{credit}$.
- Breakeven $= B - \\text{credit}$.

### Greeks
- **Delta:** positive between the strikes.
- **Gamma:** negative near the short strike $B$, positive near the long strike $A$.
- **Theta:** positive while the stock is above $B$.
- **Vega:** negative while the stock is above $B$.

### Pros and cons
- **Pros:** short-term income that needs no move in the stock; capped downside, unlike a naked put.
- **Cons:** the maximum loss is usually larger than the maximum gain; high-yield setups leave less cushion and so carry more risk.

### Exiting
- Unwind by buying back the sold puts and selling the bought ones.
- Advanced traders may unwind one leg at a time, leaving the other open in the hope of profiting from it.

### The book's metric
Cushion $= S_0 - (B - \\text{credit})$, also given as a percentage of $S_0$.`,
    ex: { S: 27, K: [20, 25], prem: [0.5, 1.0], note: 'ABCD at $27.00 on 12 May 2004; buy the Jun 2004 20 put for 0.50, sell the Jun 2004 25 put for 1.00 (book: cushion $2.50 = 9.26%).', days: 37 },
  },
  'bear-call-spread': {
    profile: 'Intermediate · Bearish · Short volatility · Risk capped · Reward capped · Income',
    md: `### Idea
A naked call with insurance. You sell a call and buy a higher-strike call above it. Both strikes sit above the stock, so you profit if nothing moves. The bought call is further OTM and cheaper, so you collect a **net credit**.
- **Stock falls:** both calls expire and you keep the credit.
- **Stock rises:** your breakeven is the lower strike plus the credit. The maximum loss is the strike width minus the credit.

### How to put it on and take it off
1. Sell the lower-strike calls.
2. Buy the same number of higher-strike calls with the same expiry. Both strikes are above the stock.

- **Enter** in a downtrend or range, with clear resistance.
- **Exit:**
  - If the stock rises through your stop, buy back the short call or unwind everything.
  - If it stays below the lower strike, both expire and you keep the credit.

### Context
- **Outlook:** bearish, or neutral to bearish.
- **Why:** a bearish income trade with capped risk.
- **Net position:** credit.
  - Max reward = credit.
  - Max risk = width − credit.
- **Time decay:** good while profitable, bad when losing. Trade short-dated.
- **Stock:** a downtrend or range, with resistance well **below** the lower strike.
- **Lower strike:** at least a 10% cushion above the stock.
- **Higher strike:** usually \\$5 above, sometimes \\$2.50 or more. Aim for a yield over 10%, about \\$0.50 credit per \\$5 width.
- **Expiry:** one month or less, the same for both legs.

### Risk profile
- Max risk $= (B - A) - \\text{credit}$.
- Max reward $= \\text{credit}$.
- Breakeven $= A + \\text{credit}$.

### Greeks
- **Delta:** negative between the strikes.
- **Theta:** positive and **vega** negative while the stock is below $A$.

### Pros and cons
- **Pros:** income without needing a move; capped risk compared with a naked call.
- **Cons:** the maximum loss is usually larger than the maximum gain; a high yield means a thin cushion; the upside is capped if the stock falls.

### Exiting
- Unwind both legs.
- Advanced traders may leg out one side at a time.

### The book's metric
Cushion $= (A + \\text{credit}) - S_0$.`,
    ex: { S: 28, K: [30, 35], prem: [1.0, 0.5], note: 'ABCD at $28.00 on 12 May 2004; sell the Jun 2004 30 call for 1.00, buy the Jun 2004 35 call for 0.50 (book: cushion $2.50 = 8.93%).', days: 37 },
  },
  'long-iron-butterfly': {
    profile: 'Intermediate · Neutral · Short volatility · Risk capped · Reward capped · Income',
    md: `### Idea
A Bull Put Spread plus a Bear Call Spread whose short strikes **share the middle strike**. Two income trades combined make another income trade.
- Traders often build it in stages: first a bull put just below support, then, when the stock bounces off resistance, a bear call on top.
- The best outcome is the stock exactly at the middle strike at expiry. Every option then expires worthless and you keep the whole credit.
- Each half's credit widens the other half's breakeven.

### How to put it on and take it off
1. Buy one lower-strike (OTM) put.
2. Sell one middle-strike (ATM) put.
3. Sell one middle-strike (ATM) call.
4. Buy one higher-strike (OTM) call.

- Strikes are equally spaced, with the stock as close as possible to the middle strike. The same expiry is used throughout.
- **Enter** in a range, with clear support and resistance.
- **Exit:** it can be unwound two legs at a time, as a bull put and a bear call.

### Context
- **Outlook:** neutral; little movement expected.
- **Why:** a potentially high-yield credit trade that peaks at the middle strike. You are betting on low volatility.
  - It can also be read as a narrow Short Straddle inside a wider Long Strangle.
- **Net position:** credit.
  - Max risk = one strike width − credit.
  - Max reward = credit.
- **Time decay:** good while profitable, bad while losing. Short-dated is safest.
- **Strikes:**
  - Lower: below the stock, or below where you expect it at expiry.
  - Middle: ATM, or your expected expiry price.
  - Higher: the same distance above.
- **Expiry:** one month or less.

### Risk profile
- Max risk $= (B-A) - \\text{credit}$.
- Max reward $= \\text{credit}$.
- Breakevens $= B \\pm \\text{credit}$.

### Greeks
- **Delta** is about zero at the middle strike.
- **Gamma** is negative around $B$.
- **Theta** is positive.
- **Vega** is negative.

### Pros and cons
- **Pros:** profits from a range-bound stock with no cash outlay; the risk is capped and small relative to the reward; a comparatively high profit if the range holds.
- **Cons:** a higher potential profit comes with a narrower range between the wing strikes.

### Exiting
- Unwind by buying back the sold legs and selling the bought ones.
- Advanced traders may leg in and out, or partly unwind as the stock moves, taking smaller profits along the way.

### The book's metric
Max ROI $= \\dfrac{\\text{credit}}{\\text{max risk}}$, reached when the stock finishes at $B$.`,
    ex: { S: 25, K: [20, 25, 30], prem: [0.3, 1.5, 2.0, 0.5], note: 'ABCD at $25.00 on 12 Apr 2004; buy May 20 put 0.30, sell May 25 put 1.50, sell May 25 call 2.00, buy May 30 call 0.50 (book: max ROI 117.39%).', days: 39 },
  },
  'long-iron-condor': {
    profile: 'Intermediate · Neutral · Short volatility · Risk capped · Reward capped · Income',
    md: `### Idea
The condor version of the Iron Butterfly: a Bull Put Spread and a Bear Call Spread whose short strikes are **different**, with the short put below the short call.
- You can build it in stages: a bull put under support first, then a bear call once the stock rebounds off resistance.
- Maximum profit applies anywhere between the two middle strikes. Everything expires worthless and you keep the credit.
- Each half's credit widens the other's breakeven.

### How to put it on and take it off
1. Buy one lower-strike (OTM) put.
2. Sell one lower-middle (OTM) put.
3. Sell one higher-middle (OTM) call.
4. Buy one higher-strike (OTM) call.

- Strikes are equally spaced, with the stock between the middle strikes. The same expiry is used throughout.
- **Enter** in a range with clear support and resistance.
- **Exit:** unwind in two-leg chunks.

### Context
- **Outlook:** neutral; low volatility expected.
- **Why:** a high-yield credit trade that pays most if the stock ends between $B$ and $C$.
  - It can be read as a narrow Short Strangle inside a wider Long Strangle.
- **Net position:** credit.
  - Max risk = one strike width − credit.
  - Max reward = credit.
- **Time decay:**
  - It helps when profitable and hurts when losing.
  - Cohen notes that at entry the stock is usually already in the profit zone, and from that point of view decay is *harmful*.
  - Short-dated (one month or less) is safest.
- **Strikes:** put strikes below the stock and call strikes above it, or relative to your expected expiry price.

### Risk profile
- Max risk $= (B-A) - \\text{credit}$.
- Max reward $= \\text{credit}$.
- Breakevens: $B - \\text{credit}$ and $C + \\text{credit}$.

### Greeks
- **Delta** is about zero between $B$ and $C$.
- **Gamma** is negative near the short strikes.
- **Theta** is positive.
- **Vega** is negative.

### Pros and cons
- **Pros:** profits from a range with no cash outlay; low, capped risk relative to the reward; a high profit potential if the range holds.
- **Cons:** the higher the profit potential, the narrower the wings.

### Exiting
Unwind the legs. Advanced traders can leg in and out, or partly unwind as the stock moves.`,
    ex: { S: 27.5, K: [20, 25, 30, 35], prem: [0.25, 1.25, 1.3, 0.35], note: 'ABCD at $27.50 on 12 Apr 2004; buy May 20 put 0.25, sell May 25 put 1.25, sell May 30 call 1.30, buy May 35 call 0.35 (book: max ROI 63.93%).', days: 39 },
  },
  'covered-short-straddle': {
    profile: 'Advanced · Bullish · Short volatility · Risk uncapped · Reward capped · Income — Cohen: "not recommended"',
    md: `### Idea
Cohen calls this the riskiest income strategy and does **not** recommend it. It is a covered call with a put sold at the **same** strike to boost the yield.

**Problem 1: risk roughly doubles.** The short put adds risk of $K - p$.
- Cohen's illustration: a covered call on a \\$24 stock with a \\$1 call has risk and breakeven of \\$23.
- Selling a \\$25 put for another \\$1 doubles the cash yield, but adds \\$24 ($= 25 - 1$) of risk, for a total of \\$47 if the stock goes to zero.
- That is unlikely within a month, but the position loses money about twice as fast as a covered call.

**Problem 2: exercise is almost certain**, because both options share one strike.
- Above $K$: the put expires, the call is exercised and you deliver the shares you own. That is fine.
- Below $K$: the call expires, the put is exercised and you must buy *more* of a falling stock.
- Cohen has seen this taught as a viable strategy. His advice: don't do it. There are better ways to boost a covered call.

### How to put it on and take it off
1. Buy (or own) the stock.
2. Sell puts at a strike below where you think the stock will be at expiry.
3. Sell calls with the same strike and expiry.

- Sell the straddle part monthly; decay is fastest in the last 20 trading days.
- Gains are capped at the strike. You need 100 shares per contract.
- **Steps in:** stocks of \\$10–\\$50 are preferred, as above \\$50 it gets expensive; an uptrend or range with support.
- **Steps out:**
  - Above $K$: the call is exercised automatically and you earn both premiums plus any rise up to $K$.
  - Below $K$: the put is exercised and you buy more stock, which can be expensive.
  - Exactly at $K$: a profit, but the stock rarely closes exactly on the strike.

### Context
- **Outlook:** bullish, a steady rise.
- **Why:** to boost a covered call's yield. Only use it on stocks you want to keep buying.
- **Net position:** debit. Margin doubles the yield, and the risk too.
  - Max risk $= S_0 + K - p - c$. This is high.
- **Time decay:** helps. Sell monthly.
- **Strike:** below where you expect the stock at expiry, because you do not want the put exercised.
- **Expiry:** compare the next two expiries and look for more than 5% initial monthly cash yield.

### Risk profile
- Max risk $= S_0 + K - p - c$.
- Max reward $= p + c + K - S_0$.
- Breakeven: on the downside the stock counts twice, so $2S_T - S_0 - K + p + c = 0$, giving

$$S_{BE} = K - \\tfrac{p+c}{2} + \\tfrac{S_0-K}{2}.$$

### Greeks
- **Delta** is positive. Below $K$ it is about $+2$ (the stock plus the short put); above $K$ it is about $0$.
- **Gamma** is negative.
- **Theta** is positive.
- **Vega** is negative.

### Pros and cons
- **Pros:** monthly income; more than a covered call.
- **Cons:**
  - Very risky on a fall: the risk is doubled and losses accrue twice as fast.
  - Near-certain exercise of one leg.
  - Expensive in cash.
  - Capped upside and uncapped downside.

### Exiting
- **Above $K$:** exercised, at a profit.
- **Below $K$:** you must buy more stock; the call expires.
- **At $K$:** both options expire and your cost basis falls.
- **To limit losses:** sell the stock, or sell the stock and buy back the call. Keep enough cash for a possible put assignment.

### The book's metrics
- Initial cash yield $= \\dfrac{p+c}{S_0}$.
- Max yield on risk $= \\dfrac{p+c}{S_0+K-p-c}$.`,
    ex: { S: 28.2, K: [30], prem: [2.6, 0.9], note: 'ABCD at $28.20 on 25 Feb 2004; buy stock, sell Mar 2004 30 put 2.60 and Mar 2004 30 call 0.90 (book: max risk 54.70, initial cash yield 12.41%, max yield on risk 6.40%).', days: 23 },
  },
  'covered-short-strangle': {
    profile: 'Advanced · Bullish · Short volatility · Risk uncapped · Reward capped · Income — Cohen: "not recommended"',
    md: `### Idea
A covered call plus a short **OTM** (lower-strike) put. It is better than the covered short straddle but still risky.
- The put adds $K_{put} - p$ of risk.
- Cohen's illustration: a covered call on a \\$24 stock with a \\$1 premium on the 25 call has risk and breakeven of \\$23.
- Add a 22.50 put sold for \\$1 and the cash yield doubles, but the risk rises by \\$21.50, to \\$44.50 if the stock goes to zero. Losses below the put strike come about twice as fast.
- **Below the put strike:** the call expires, the put is exercised and you buy more of a falling stock.
- **Above the call strike:** the put expires and the call is exercised against shares you already own.
- Cohen has seen Wall Street traders use it without appreciating the downside. Better ways to boost a covered call exist.

### How to put it on and take it off
1. Buy (or own) the stock.
2. Sell OTM puts below where you expect the stock at expiry.
3. Sell OTM calls with the same expiry.

- Sell monthly. Gains are capped at the call strike. 100 shares per contract.
- **Steps in:** stocks of \\$10–\\$50; an uptrend or range with support.
- **Steps out:**
  - Above the call strike: assigned, with both premiums kept plus any rise.
  - Below the put strike: you must buy more stock.
  - Between the strikes: both premiums are kept. Cohen still calls it dangerous and not recommended because of the downside.

### Context
- **Outlook:** bullish, a steady rise.
- **Why:** to raise the monthly yield of a covered call. Only use it on stocks you want to keep adding to.
- **Net position:** debit. 50% margin doubles the yield.
  - Max risk $= S_0 + A - p - c$. High risk.
- **Time decay:** helps. If the stock ends between the strikes you keep both premiums.
- **Strikes:** the put OTM below the stock and the call OTM above it, with the same expiry.
- **Expiry:** look for more than 5% initial monthly cash yield.

### Risk profile
- Max risk $= S_0 + A - p - c$.
- Max reward $= p + c + B - S_0$.
- Breakeven: it depends on how the stock price, strikes and premiums relate.
  - If $S_0 - p - c \\ge A$, the single-stock breakeven $S_0 - p - c$ lies above $A$.
  - Otherwise it lies below $A$, where the stock counts twice: $S_{BE} = \\tfrac{S_0 + A - p - c}{2}$.

### Greeks
- **Delta:** about $+2$ below $A$, $+1$ between the strikes, about $0$ above $B$.
- **Theta** is positive and **vega** negative.

### Pros and cons
- **Pros:** monthly income; more income than a covered call; less risky than the covered short straddle.
- **Cons:** the risk doubles on a fall; exercise unless the stock ends between the strikes; cash-heavy; capped upside; uncapped downside. Not recommended.

### Exiting
Handle it as for the covered short straddle. Keep enough cash to cover a put assignment.

### The book's metrics
- Initial cash yield $= \\dfrac{p+c}{S_0}$.
- Max yield on risk $= \\dfrac{p+c}{S_0+A-p-c}$.`,
    ex: { S: 28.2, K: [27.5, 30], prem: [1.2, 0.9], note: 'ABCD at $28.20 on 25 Feb 2004; buy stock, sell Mar 2004 27.50 put 1.20 and Mar 2004 30 call 0.90 (book: max risk 53.60, breakeven 26.80, cash yield 7.45%, yield on risk 3.92%).', days: 23 },
  },
  'calendar-call': {
    profile: 'Intermediate · Bullish (neutral-to-bullish) · Long volatility · Risk capped · Reward capped · Income',
    md: `### Idea
A **horizontal** (time) spread: a covered call that uses a long-dated call in place of the stock, at the **same strike**.
- The investment is much smaller, so the *initial* yield is higher. The final yield depends on where the stock is and what the long call is still worth when the short call expires.
- **The catch is the shape of the payoff.** If the stock rises too far too fast, the trade can *lose money* even though you got the direction right. A near-the-money long call gains only about half as fast as the stock (delta ≈ 0.5), while the short call heads towards a delta of 1.
- If the stock finishes above the strike, the short call is exercised. You then:
  1. sell the long call, hopefully at a profit;
  2. buy the stock in the market;
  3. deliver it at the strike.
- The ideal outcome is the stock **at the strike** at the first expiry. Then you can sell another call for the next month.

### How to put it on and take it off
1. Buy a long-dated, near-the-money call.
2. Sell a short-dated (monthly) call at the same strike.

- **Enter** in an uptrend or range, with clear support and resistance.
- **Exit:**
  - **Above the strike at expiry:** sell the long call, buy the stock, deliver it at the strike. Never exercise the long call, because that throws away its time value.
  - **Below the strike but above your lower stop:** let the short call expire and sell another one.
  - **Through your lower stop:** sell the long call (needs naked-call approval if the short is still open), or reverse the whole position.

### Context
- **Outlook:** neutral to bullish.
- **Why:** to earn income against a long-term long call.
- **Net position:** debit, because the long call has more time value.
  - Max risk = net debit.
  - Max reward = the long call's value at the first expiry with $S=K$, minus the debit.
- **Time decay:** mixed. It erodes your long call but erodes the short call faster. Go long-dated on the long leg and about one month on the short leg.
- **Strike:** ATM if neutral, the next OTM strike if bullish.
- **Expiry:** compare the next two months for the short leg; more than six months for the long leg.

### Risk profile
- Max risk = net debit.
- Max reward $= C_{long}(S=K, t_1) - \\text{debit}$.
- Both breakevens depend on the long call's value at the first expiry, so they need a model. The engine prices them with Black–Scholes.

### Greeks
- **Delta:** slightly positive near $K$, negative well above $K$.
- **Gamma:** negative near $K$.
- **Theta:** positive near $K$.
- **Vega:** positive. The long-dated leg has more vega.

### Pros and cons
- **Pros:** monthly income; a higher yield than a covered call in a range.
- **Cons:** capped upside; it can lose on a big rally; a high yield does not mean a high-probability trade.

### Exiting
- Unwind by buying back the short and selling the long.
- Advanced traders leg in and out as the stock moves, taking incremental profits. They may also partly unwind, leaving one leg open.

### The book's worked scenarios at the June expiry
The long call is valued at 30% volatility. The trade costs $12.50 - 2.70 = 9.80$.

| Stock | Long call ≈ | Short call | Net |
|---|---|---|---|
| 60.00 | 8.40 | expires | loss 1.40 |
| 62.50 | 9.80 | expires | breakeven |
| 65.00 | 11.40 | expires | profit 1.60 |
| 70.00 | 14.80 | assigned (−5) | breakeven |
| 75.00 | 18.35 | assigned (−10) | loss 1.45 |

The table shows both breakevens (about 62.50 and 70) and the loss on a large rally.

Cohen's lesson: **never exercise the long-dated call early.** If you exercise it to cover the assignment, the whole position nets exactly 0, because you throw away all its time value.`,
    ex: { S: 65, K: [65], prem: [2.7, 12.5], note: 'ABCD at $65.00 on 5 May 2004, HV 30%; buy Jan 2006 65 calls at 12.50, sell Jun 2004 65 calls at 2.70.', days: 44, farDays: 625 },
  },
};
