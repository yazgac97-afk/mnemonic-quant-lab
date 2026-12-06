/** Overby, The Options Playbook — opening sections & Rookies' Corner (paraphrased lessons). */
export const OVERBY_FRONT: { id: string; title: string; md: string }[] = [
  {
    id: 'of-welcome', title: 'Welcome to the game',
    md: `**Why options.** Options let you leverage assets and control some of the risks of the market. Beyond "buy low, sell high", you can profit when stocks rise, fall **or go sideways**, cut losses, protect gains and control a lot of stock with little cash.
- **The flip side:** options can be complicated and risky. You can lose your whole investment, and some strategies carry **theoretically unlimited** losses.
- **Before every trade,** think about how implied volatility and time decay will affect your strategy.

**How the book works.** Overby deliberately doesn't derive Black–Scholes; the aim is the essential knowledge to *run* each play. The "Options Guy's Tips" (marked with his head) are the parts to pay extra attention to.

**For rookies: start small.** All option trades carry risk and don't suit every investor.
- A contract usually covers 100 shares, so **trade no more contracts than the shares you are used to**: 100 shares is one contract, 200 is two. He repeats this throughout the book.
- Rookies' Corner gives three gentle starting plays.

**For experienced traders:** use the book as a reference for the setups and risk profiles, so you can focus on forecasting and the Greeks instead of remembering breakeven formulas. Use analysis tools for each play.

**Stay mentally tough.** You won't win every time. Sometimes you make money and sometimes you lose; the idea is to run the right plays and win more often than you lose.

**"Stock" in this book** stands for any underlying: stocks, indexes or ETFs.`,
  },
  {
    id: 'of-basics', title: 'What\'s an option? Calls, puts & key definitions',
    md: `**An option** is a contract giving its **owner the right** to buy or sell an asset at a fixed **strike price** for a set period, anywhere from a day to a couple of years. The **seller has the obligation** to take the other side if the owner exercises.

- **Call:** the right, not the obligation, to **buy** the stock at the strike before expiry ("call" the stock away from someone). A call *seller* must sell at the strike if the buyer exercises.
- **Put:** the right to **sell** the stock at the strike ("put" it to someone). A put *seller* must buy at the strike if exercised.
- **"Complex" strategies** combine calls, puts and stock on the same underlying. "Complex" means several legs, not that they are hard to understand.

### Definitions
- **Long:** you own the position, having bought the option or stock. It has nothing to do with time or distance.
- **Short:** you sold something you didn't own. That can create an obligation later.
- **Strike price** (or exercise price): the agreed price per share in the contract.
- **ITM:**
  - a call when stock > strike (strike 50, stock 55);
  - a put when stock < strike (strike 50, stock 45).
- **OTM:**
  - a call when stock < strike; a put when stock > strike.
  - An OTM option's price is **entirely time value**.
- **ATM:** stock = strike. Since they are rarely exactly equal, the strike nearest the stock is called the ATM strike.
- **Intrinsic value:** how far the option is ITM. Only ITM options have it.
- **Time value:** price − intrinsic value. For an OTM option it is the whole price.
- **Exercise:** the owner uses the right and buys or sells at the strike. It is fairly rare, because most positions are closed instead.
- **Assignment:** when an owner exercises, a seller ("writer") is assigned and must fulfil the obligation.
- **Index versus equity options** (general rules, with many exceptions):
  - index options usually can't be exercised early;
  - they usually last trade the **Thursday** before the third Friday, which can be the second Thursday if the month starts on a Friday, whereas equity options last trade on the third Friday;
  - index options are **cash-settled**, while equity options deliver stock.
- **Stop-loss order:** an order to sell when a stop price is reached, usually set below the market for a long position. When the price trades at or through the stop, it becomes a **market order** at the best price then available.
  - **Caveat:** a stop offers little protection when the market is closed or trading is halted. A stock can **gap**, and your fill could be far below the stop.
- **Standard deviation:** assuming a normal distribution, a stock stays within ±1 SD on an annualised basis about **68%** of the time.
  - For simplicity Overby uses a normal distribution; real pricing models use a **log-normal** one.`,
  },
  {
    id: 'of-vol', title: 'What is volatility? (historical vs implied, expected ranges)',
    md: `**Volatility is how much a stock fluctuates, regardless of direction.** It is not a trend. Traders need two kinds.

### Historical volatility (HV)
- **Textbook definition:** the annualised standard deviation of past price moves.
- **Plainly:** how much the price swung day to day over the past year.
- **Overby's example:** a \\$100 stock that ends the year at \\$100 can still be very volatile if it swung between \\$25 and \\$175 along the way.

### Implied volatility (IV)
- **What it is:** what the market *implies* volatility will be in the **future**, backed out of option prices. It is annualised.
- **Why it matters more to option traders:** it is forward-looking.
- **Where it comes from:** news and rumours, such as an earnings report or a court decision, change trading in the options. Their **time value** (not their intrinsic value) rises or falls independently of the stock. IV is derived from those prices, so with no options traded there would be no IV.
- **What it does to prices:** IV up means option prices up, which is good for owners and bad for sellers. IV down does the reverse. **Vega** measures how much.

### Using IV to estimate a range
IV is a percentage representing a **one-SD move over a year**:
- 68% of outcomes fall within ±1 SD;
- 95% within ±2 SD;
- 99% within ±3 SD.

**Example:** stock \\$50, IV 20%, so 1 SD over a year is ±\\$10.
- About 68% of the time the stock ends between \\$40 and \\$60.
- About 16% of the time it ends above \\$60, and 16% below \\$40.
- Think of 1 SD as the line between "probable" and "not so probable". IV is a market consensus, not a crystal ball: "Nostradamus doesn't work on the trading floor".

### Which comes first, IV or the price?
- A pricing model uses the stock price, strike, days to expiry, rates, dividends and IV to produce a price.
- **ATM options** trade most, so supply and demand set their prices. IV is then the one unknown, and simple algebra solves for it.
- Market makers then use models and **volatility skews** to set IV at less-traded strikes, so IV varies across strikes and months.
- Focus on the **ATM IV** of the month you trade. Mergers, takeovers or bankruptcy rumours can distort the numbers.

### Overby's "quick and dirty" one-SD move over an option's life
$$\\text{1-SD move} \\approx S \\times \\text{IV} \\times \\sqrt{\\frac{\\text{days to expiry}}{365}}$$
- **Example:** \\$50, 20% IV, 45 days gives $50 \\times 0.20 \\times \\sqrt{45/365} \\approx \\$3.51$, so roughly \\$46.49–\\$53.51 with about 68% probability.
- It isn't exact, because it assumes a normal distribution. A probability calculator using a log-normal distribution is more accurate.

### Theory versus reality
You have to predict direction (or no direction) *and* timing; IV then helps size the probable range. But IV is theory. In the **1987 crash** the market moved about **20 standard deviations**, astronomically unlikely in theory, yet it happened.

### Normal versus log-normal
A stock can't go below zero but can, in theory, rise without limit. For example, a \\$20 stock can rise \\$30 but can't fall \\$30.
- The **normal** distribution ignores that asymmetry.
- The **log-normal** distribution makes an up-move of one SD larger than a down-move, especially over longer periods.
- That is why the quick formula is only approximate.`,
  },
  {
    id: 'of-greeks', title: 'Meet the Greeks (delta, gamma, theta, vega — and rho)',
    md: `The Greeks are the **market's consensus forecast** of how an option's price reacts to each pricing variable. They come with no guarantee and are "ideal world" figures.

### Delta: the "speed"
- **Realistic expectations:** beginners sometimes expect an option to move *more* than \\$1 when the stock moves \\$1. That is unrealistic for something much cheaper than the stock.
- **Definition:** delta is the expected change in the option's price for a **\\$1 move in the stock**.
  - Calls: 0 to 1. A 0.50 delta call gains about \\$0.50 when the stock rises \\$1.
  - Puts: 0 to −1. A −0.50 delta put loses about \\$0.50 when the stock rises \\$1.
- **Which options move most:** ITM options move more than OTM options, and short-dated options react more than long-dated ones.
- **Near expiry:**
  - ITM calls → 1, OTM calls → 0 (a call either "becomes stock" or expires worthless);
  - ITM puts → −1, OTM puts → 0.
- **Delta as probability:** another useful way to think of it is as the **probability of finishing at least \\$0.01 ITM**. Technically delta is not a probability calculation, but traders use it that way.
  - Traders drop the decimal: "a 60-delta option".
  - ATM options are about 50 delta, a 50/50 chance.
- **How delta grows with the move.** A 50 call, 60 days out, stock at \\$50, delta about 0.50, price \\$2:
  - at \\$51 the price is about \\$2.50; at \\$52 about \\$3.10, so delta has risen to 0.60;
  - down at \\$49 the price is about \\$1.50; at \\$48 about \\$1.10, so delta has fallen to 0.40.
- **Near expiry, delta swings much harder.** With one day left and the stock at \\$50, delta is about 0.50.
  - At \\$51, finishing at least a penny ITM tomorrow is very likely, so delta is about **0.90**.
  - At \\$49 it is about **0.10**.
- **Remember the textbook definition** (the price change per \\$1). The probability view is a "nifty" way of thinking, not the definition.

### Gamma: the "acceleration"
- **Definition:** the rate at which delta changes per \\$1 move in the stock. The highest-gamma options respond most to the stock.
- **Where it is highest:** **ATM options** change price most, and **near-dated ATM options** most explosively of all.
- **For buyers:** high gamma is great when you are right (delta races towards 1) and painful when you are wrong (delta collapses).
- **For sellers:** high gamma is the enemy when you are wrong, because losses accelerate as your short goes ITM. It is a friend when you are right, because the option you sold loses value faster.

### Theta: time decay
- **Who it helps:** it is enemy number one for buyers and usually the seller's best friend.
- **Definition:** the theoretical drop in an option's price for **one day** less to expiry.
- **The picture:** like a block of ice in the summer sun, time value melts away, **faster as expiry approaches**.
- **Overby's example:** a 90-day ATM option at \\$1.70 might lose \\$0.30 in the first month, \\$0.40 in the second, and the whole remaining \\$1.00 in the last.
- **ATM versus OTM:** ATM options have the most time value, so they lose the most dollars. OTM options lose fewer dollars, but possibly a bigger percentage.

### Vega: volatility sensitivity
- **Definition:** the theoretical price change for a **one-point change in IV**. Overby calls it "the shaky, over-caffeinated Greek".
- **What it affects:** time value only, never intrinsic value.
- **Direction:** higher IV usually means higher option prices, because it implies a wider range of possible moves.
- **Example:** a 30-day ATM option on a \\$50 stock might have vega ≈ 0.03 (±\\$0.03 per IV point); a 365-day ATM option might be ≈ 0.20.
- **Longer-dated options have more vega,** because they hold more time value.

### Rho
- **Definition:** the theoretical change for a one-percentage-point change in interest rates. The book barely uses it ("rho stepped out for a gyro").
- **When it matters:** little for short-dated options; much more for long-dated ones such as LEAPS, because of the greater **cost of carry**.

In each play, the "As time goes by" section is about theta and the "Implied volatility" section is about vega.`,
  },
  {
    id: 'of-cashout', title: 'Cashing out your options & open interest',
    md: `### Three ways a position ends
1. **Close it** (buy or sell to close) before expiry.
2. **Let it expire** OTM and worthless, doing nothing.
3. **It expires ITM** and is usually exercised, so stock changes hands.

- **The common belief is wrong:** many think #2 is the most frequent outcome. It isn't; **#1 is**.
- **You don't have to wait:** you never need to trade the stock or wait for expiry. Take profits on a winner, or cut and run on a loser.

### Open interest (or "where do options go when they die?")
- **No fixed supply:** unlike shares, there is no set number of option contracts. They exist in whatever number demand creates.
- **Opening or closing:** every order must say **"to open" or "to close"**, not just buy or sell.
- **Who counts it:** each day the **OCC** tallies opening and closing volume. **Open interest** is the number of contracts outstanding, overall or per call/put, strike and expiry.
  - More "to open" than "to close" volume raises it; the reverse lowers it.
- **It lags:** volume updates live during the day, but open interest is posted the **morning after** and stays static all day.

### Why it matters
- **High open interest** means many people are interested in that contract. It does **not** mean they are right, and it doesn't signal bullish or bearish, because every buyer has a seller expecting the opposite.
- **The real benefit is liquidity:** a narrower gap between bid and ask, and a better chance of being filled at an acceptable price.

### Disclaimer
Commissions, taxes, margin rates and fees all affect results. The book mostly leaves them out for readability; you should **always factor them in** and consult a tax adviser.`,
  },
  {
    id: 'of-rookie', title: 'Rookies\' Corner: getting your feet wet',
    md: `### Why *not* to start with cheap short-dated OTM calls
Overby's example: you are bullish on XYZ at \\$50.
- \\$5,000 buys 100 shares, **or** 333 contracts of the 30-day 55 call at \\$0.15. That controls 33,300 shares.
- If XYZ hits \\$56 and the call trades at \\$1.05, you would net about \\$29,921 in a month (sale \\$34,965 − cost \\$4,995 − \\$48.90 commission). Tempting.
- **But:**
  - Breakeven is \\$55.15 within 30 days, more than a 10% move in under a month, before commission. Few stocks do that.
  - You must be right about **direction and timing**.
  - Most likely the calls expire worthless.
- **Close means no cigar:** if XYZ reaches \\$54, you were right on direction but **lose everything**. 100 shares would be up \\$400 (less \\$4.95 commission), and even if the stock fell they would keep most of their value.
- **The moral:** don't be suckered by the leverage of buying boatloads of short-dated OTM calls.

Calls aren't bad. Two of the three starter plays use them, and all three are designed to **enhance a stock portfolio**. Rookies should balance stock trading with options where appropriate.

### Starter play A: writing covered calls
You sell someone the right to buy stock you own (100 shares per contract) and pocket the premium. If the stock rises past the strike, you deliver shares you already have and also keep the rise up to the strike.
1. **Choose the stock:** one that has already done well and that you would be willing to sell. Avoid one you are very bullish on long-term, so you won't be heartbroken if it is called away.
2. **Choose the strike:** normally **OTM**, at a price you would be happy to sell at, so the stock can rise further first.
3. **Choose the expiry:** start with 30–45 days and look for an acceptable premium, about **2% of the stock price** for some investors. More time means more premium but less predictability.
4. **Watch for premiums that look too rich.** There is usually a reason; check the news. Use a covered-call option chain to compare strikes and expiries.

**Scenarios:**
- **Stock falls:** the call expires and you keep the premium, which offsets part of the stock loss. The risk comes from owning the stock. Don't panic: the call falls too, so you can buy it back cheaply and sell the stock if your view has changed.
- **Stock flat or slightly up, below the strike:** no bad news. You keep the premium and any gain on the shares.
- **Stock above the strike:** you are assigned and sell 100 shares. Don't kick yourself if it keeps rising; you chose that price and earned the maximum profit. "Pat yourself on the back."

**The logic:** the risk comes mostly from the stock. The call only limits the upside opportunity. You are harnessing time decay (every quiet day the call shrinks), and you can repeat it indefinitely on the same shares while learning how the options market works.

### Starter play B: LEAPS calls as a stock substitute
- **LEAPS** are Long-term Equity AnticiPation Securities; the capital P is deliberate. Options with **more than nine months** to expiry count as LEAPS, and they behave like any other option.
- **The aim:** benefits similar to owning the stock, with less of its risk.
- **How:**
  - Pick the stock exactly as you would for buying it, checking the fundamentals.
  - Buy **deep ITM**, aiming for **delta ≥ 0.80** (the call gains about \\$0.80 per \\$1). Start at least **20% ITM**: for a \\$100 stock, the 80 strike or lower. Very volatile stocks may need deeper.
  - Deeper ITM costs more (more intrinsic value) but tracks the stock better.
- **Caveat:** LEAPS still **expire**, and a rally the day after expiry does you no good. Decay speeds up near expiry, so buy **at least a year** out. Treat it as an investment, not speculation.
- **How many?** The same rule: one contract per 100 shares you would normally buy. If they finish OTM you can lose the lot.
- **Then wait,** with a predefined profit target and a stop-loss. Trading psychology matters: be consistent, stick to your plan, don't panic, don't get greedy.

### Starter play C: selling cash-secured puts on a stock you want
- **When:** you are long-term bullish but want to pay less than today's price. Instead of a limit order, you get paid while you wait.
- **How:**
  - Sell an **OTM** put, consider the **first strike below** the stock (which raises the chance of assignment), about **30–45 days** out.
  - Keep enough cash to buy the shares if assigned.
  - Ideally the stock dips just below the strike and stays there: you are assigned, and the premium lowers your cost basis.
- **Overby's example:** XYZ at \\$52, sell one 50 put 45 days out for \\$1, receiving \\$94.40 after a \\$5.60 commission. You need \\$5,000 to be cash-secured, so you must add \\$4,905.60.
  1. **The stock ends at \\$49.75:** you are assigned at \\$50, net cost about \\$49, so you saved about \\$64.45 versus the market ($0.75 \\times 100 - \\$10.55$ commission). "Huzzah."
  2. **The stock rises to \\$54:** no shares. Buying at \\$52 would have made \\$2 a share, but you still banked the \\$1 premium for being wrong, and your cash is freed for other trades.
  3. **The stock dips to \\$48:** you are assigned at \\$50, net just over \\$49 including commission. You may feel you overpaid by \\$1, but a plain \\$50 limit order wouldn't have paid you a premium, and the stock may rebound.
  4. **The stock tanks:** either accept assignment and hope your long-term view is right, or **buy back the put** before expiry, which costs more the further the stock has fallen.
- **Have a stop-loss plan:** set a buy-stop on the put below the lowest price you are comfortable paying for the stock.

**The logic:** a cash-secured put is a paid substitute for a limit order. If it isn't assigned, you keep the premium. Only sell puts on as many shares as you can afford to buy.`,
  },
];
