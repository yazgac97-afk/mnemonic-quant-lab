/** Overby, The Options Playbook — the sections after the 40 plays (paraphrased lessons). */
export const OVERBY_BACK: { id: string; title: string; md: string }[] = [
  {
    id: 'ob-players', title: 'The players in the game',
    md: `Buying or selling an option works much like trading a stock; there is nothing mystical about it. There are four kinds of participants, and "trader" can mean any of them.
- **Retail investors:** individuals trading their own money for personal profit, usually aiming for a large percentage gain and usually trading smaller size.
- **Institutional traders:** professionals at mutual funds, hedge funds and the like. They often hedge with options but also speculate.
- **Broker-dealers:** they take client orders, get them executed at the best available price and earn commission. A *dealer* may also trade for its own account; a pure broker doesn't.
- **Market makers:** "the 800 lb gorilla". They are **obliged** to quote a firm bid and offer on their options, so they supply liquidity. In theory they earn the bid/ask spread, a few cents many times over; in practice it is more complex.
- **Exchanges:** they keep the market fair and orderly and publish prices promptly. Every order goes to an exchange, either an open-outcry floor or an electronic platform, where buyers are matched with sellers.

**Who is on the other side of my trade?** Your broker looks for the national best bid or offer and matches you with whoever is quoting it, often a market maker, but possibly an institution, a dealer or another retail client. It doesn't matter who, as long as the price is good. There will **always be a market** for any listed option, though you may not like its price.`,
  },
  {
    id: 'ob-rolling', title: 'How we roll (rolling short options)',
    md: `**Rolling** means buying to close an existing option and selling to open a new one: a different strike, a later expiry, or both. You usually do it when your outlook has changed and you fear assignment on a short option, to delay or avoid it.
- It is an advanced technique, and **it is never guaranteed to work**. You can compound your losses, so don't get greedy.

### Rolling a covered call "up and out"
- **The position:** you own 100 shares of XYZ and sold a 30-day 90 call for 1.30 with the stock at 87.50.
- **The problem:** near expiry the stock is at 92 and assignment is likely. The only sure way to avoid it is to buy back the 90 call, now 2.10.
- **The roll:** in one spread order, buy back the 90 call at 2.10 and sell a 60-day 95 call at 2.30, for a **0.20 credit**.
- **The good:** you can now sell the stock at 95 instead of 90, and the new premium more than covers the 0.80 loss on the old call ($2.10 - 1.30$).
- **The bad:** you have 60 more days of uncertainty.
- **If the 95 call expires worthless:** net $2.30 - 0.80 = 1.50$, or \\$150.
- **The warning:** rolling again and again after big rallies can lock in losses on each front-month call while nothing is secured on the new call or the stock. Overby calls it "a quadruple-edged shaving razor".

### Rolling a cash-secured put "down and out"
- **The position:** a 30-day 50 put sold for 0.90 with the stock at 51.
- **The problem:** the stock falls to 48.50 and the put is now 1.55.
- **The roll:** buy it back and sell a 90-day 47.50 put at 1.70, for a **0.15 credit**. The extra time value pays for going further OTM.
- **If the 47.50 put expires worthless:** net $1.70 - 0.65 = 1.05$.
- **The same warning:** each roll can lock in a loss, and nothing is secured until the new option expires.

### Tips
- **Roll for the shortest time** that works, to cut uncertainty. It can even be worth paying a small debit to get the shorter period.
- **Decide quickly.** Consider rolling before a short option is about **2–4% ITM**, depending on the stock price and IV. Too deep ITM and you can't roll for an acceptable debit, let alone a credit.
- **A pre-emptive roll,** before the option goes ITM, can make the buy-back cheaper and the credit bigger.

### Rolling a short call spread "up and out"
- **The position:** the stock at 53; sell a 30-day 55/60 call spread for 1.00.
- **The problem:** with 15 days left the stock is at 55.50 and the spread costs 1.80 to buy back.
- **The roll:** buy it back and sell a 45-day 60/65 spread for 1.10.
- **The arithmetic:** instead of being down 0.80, you are up $1.00 - 1.80 + 1.10 = 0.30$, **if** the stock ends below 60. Another rally past 60 and things go south fast.
- **The lesson:** there is no shame in closing instead of rolling if you are not very confident in your view.

### Rolling spreads in general
- It applies to any two-leg trade: straddles, combinations, front spreads and back spreads, and to half of a four-leg trade such as an iron condor or double diagonal. Traders of those **must** understand it.
- **Always roll a spread in a single order,** so the stock can't move between closing one spread and opening the next.`,
  },
  {
    id: 'ob-posdelta', title: 'Keeping an eye on position delta',
    md: `**Position delta** adds up the deltas of every option you hold on one stock to tell you how many **shares** the whole position behaves like, and so roughly how much it gains or loses on a \\$1 move.

### Options as share substitutes
One contract covers 100 shares, so:
- **delta 0.01** acts like 1 share;
- **delta 0.50** acts like 50 shares (+\\$50 per \\$1 rise);
- **a put with delta −0.50** acts like **50 shares short**.

$$\\Delta_{\\text{position}} = \\sum_{\\text{legs}} (\\pm)\\,\\delta \\times 100 \\times \\text{contracts}$$

### Single leg
Long 10 calls with delta 0.75: $0.75 \\times 100 \\times 10 = 750$, so the position behaves like **750 shares**, about ±\\$750 per \\$1.

### Several legs
A long call spread with the stock at 56.55:
- long 15 × 55 calls at delta 0.61 gives $+915$;
- short 15 × 60 calls at delta 0.29 gives $-0.29 \\times 100 \\times 15 = -435$.

The total is **480 shares' worth**. The same method works across several strategies on one stock, such as an iron condor plus a call calendar.

### Using it to manage risk
Ask whether you are comfortable being, in effect, long 480 shares.
- **Too long:** close part of the position, or add negative delta by buying puts or shorting stock.
- **Too short:** close part, buy calls or buy stock.

### Don't forget gamma
Gamma changes each option's delta as the stock moves, so position delta **changes with every tick**, and across many contracts the effect can be huge. Keep watching it for the life of the trade.`,
  },
  {
    id: 'ob-early', title: 'Early exercise & assignment',
    md: `**Early exercise:** the owner of an American-style option uses it before expiry, so a seller is **assigned** and shares change hands. If you sell options, sooner or later you will be surprised by it. Plan for it.
- **Most exposed:** multi-leg trades (spreads, butterflies), and especially **calendars and diagonals**, because their legs expire on different dates.
- **You can't predict it.** Usually early exercise is a bad idea for the owner, but a seller can be assigned at any time, for good reasons or bad. Understanding the logic tells you when the risk is higher.

### Three reasons **not** to exercise a call early
1. **Keep your risk limited.** A call can only lose its premium, while 100 shares can lose far more. Exercise early and if the stock then falls below the strike, you would have done better letting the call expire and buying the stock cheaper in the market.
2. **Save your cash.** You already know the price you will pay (the strike), so keep the cash earning interest until you must pay. That is a "no-brainer".
3. **Don't throw away time value.** A call with time value trades above its intrinsic value. If you want the stock now, **sell the call and use the proceeds to buy the stock**; the total cost will be lower.

### The exception: dividends
Call holders don't receive dividends. If the coming dividend is **larger than the call's remaining time value**, it can make sense to exercise before the **ex-dividend date**. As a call seller, watch out when the ex-date is near expiry, your call is ITM and the dividend is large.

### Puts are assigned early more often as time value shrinks
- Exercising a put gives the owner cash now, which is tempting.
- With time value left, it is better to **sell the put and then sell the stock**.
- Near expiry, with almost no time value, exercising is the simplest route. So short puts carry more early-assignment risk as expiry approaches. Watch the time value left and have a plan.

### Dividends *deter* early put exercise
Exercising a put the day before the ex-date creates a short sale for someone who doesn't own the stock, and a short seller must **pay** the dividend. Until the ex-date passes, a short put is less likely to be assigned.

### Assigned on one leg of a multi-leg trade?
There is no fixed rule. Sometimes you exercise your long options, sometimes you close the whole thing. Overby suggests keeping a "swear jar" handy.

### American versus European style
The names have nothing to do with where the options trade; both are listed in the US.
- **American:** can be exercised any time before expiry, so a seller can be assigned at any time. Equity options (as of the book) and generally ETF options are American.
- **European:** can be exercised only at expiry. **Most index options** are European.
- Know which style you are trading before you open a position. Either style can always be bought or sold to close in the market.`,
  },
  {
    id: 'ob-mistakes', title: 'Five mistakes to avoid',
    md: `Overby says he has seen traders make the same five mistakes for nearly 20 years.

### 1. No defined exit plan
- **Plan and stick to it:** always have a plan and always follow it, whatever your emotions say.
- **Plan both exits:** decide your **upside** and **downside** exits in advance, *and* the **time frame** for each, because options decay faster as expiry nears.
- **Long options:** if the expected move hasn't happened in time, get out and move on.
- **Short options:** decay helps you, but the premium is your maximum gain and the risk can be large.
- **The two classic errors:** greed keeps people in winners too long, and hope keeps them in losers.
- **"What if I leave money on the table?"** What if you profit more consistently, lose less often and sleep better? Trading is not about one-hit wonders or ulcers.

### 2. "Doubling up" to make up for losses
- Under pressure, people break their own rules ("I'd never buy far-OTM options…"), hoping the whole market is wrong rather than them.
- Adding to a losing stock at a lower price can sometimes make sense. With options it **almost never works**: derivatives don't move like the stock, and doubling up mostly **compounds risk**.
- **Ask:** "If I had no position, would I make this trade now?" If not, cut the loss and find a better opportunity. Options can blow up fast if you keep digging.

### 3. Trading illiquid options
- **The true value** of an option is usually near the middle of the bid and ask, and illiquid options have wide spreads.
- **Why options are less liquid than stocks:** stock traders all trade one line, while option traders spread across many strikes and expiries.
- **Where liquidity is:** ATM and near-the-money, near-dated options are the most liquid. Further strikes and expiries are less liquid, and options on illiquid stocks are worse still.
- **The cost:** a 2.00 bid against a 2.25 ask means 0.25 is **12.5%** of the price, lost straight away.
- **Rules of thumb:**
  - a stock trading under about **1,000,000 shares a day** is usually illiquid;
  - look for open interest of at least **50 times** the contracts you want to trade (10 contracts → OI ≥ 500).
- Do the arithmetic on the spread. If the options are illiquid, trade the stock instead.

### 4. Waiting too long to buy back short options
- **Always be ready to buy shorts back early.** A winner can turn on you.
- **The usual excuses:** "it'll expire worthless", "I'll save the commission", "a bit more profit".
- **Overby's rule:** if you can keep **80% or more** of the original premium, buy the option back. For example, sold for 1.00 and 0.20 to close a week before expiry: take it. With a 5.00 sale and 1.00 to close, the 20% is worth spending too.

### 5. Legging into spreads
- **Legging in** means entering one leg at a time, for example buying the call first and waiting for an uptick to sell the second leg a few cents better.
- Often the market ticks down instead and you are left with an unhedged long call.
- **Always enter a spread as one order.** Overby admits he used to leg in himself; "do as I say".
- Multi-leg trades also bring extra risks, multiple commissions and possible tax consequences, so consult a tax adviser.`,
  },
  {
    id: 'ob-index', title: 'So what\'s an index option?',
    md: `Index options are priced on the same factors as stock options (underlying value, strike, volatility, time, rates, dividends) but differ in five ways.
1. **A basket of stocks, not one.**
   - *Narrow* indexes cover a sector, such as semiconductors or financials, with relatively few stocks.
   - *Broad* indexes span many industries. The Dow Jones Industrial Average has only 30 stocks but is still broad; the S&P 500 has many.
2. **Settlement method:** cash. Exercising an S&P 500 call doesn't make you buy 500 stocks; the index value only decides how much cash changes hands.
3. **Settlement style:** stock options are American (as of the book); **most index options are European**, exercisable only at expiry. You can still close them any time.
4. **Settlement date:**
   - Stock options (at the time): last trading day the third Friday, settlement value set Saturday.
   - Index options: usually last traded the **Thursday** before the third Friday, with the settlement value set on Friday and compared with the strike to decide the cash.
5. **Trading hours** (at the time):
   - Stock and narrow-index options stopped at 4:00 pm ET; broad-index options at **4:15 pm ET**.
   - News right after the close can move stock and narrow-index options, but broad indexes are less exposed because they span many sectors.

**Disclaimer:** there are many exceptions. The **OEX** (S&P 100) is an index whose options are **American-style**. Check the settlement type and date before trading any index option.

**Tip:** indexes are popular for neutral trades such as condors, because component moves partly cancel and keep index volatility lower than many single stocks.`,
  },
];

OVERBY_BACK.push(
  {
    id: 'ob-history', title: 'A brief history of options',
    md: `### Dutch tulip mania (1600s)
- Tulips were an aristocratic status symbol, and prices soared as demand went international.
- **Hedging:** wholesalers bought **calls** against a bad harvest; growers bought **puts** to protect their profits.
- **Speculation:** as bulb prices rose, a public secondary market in those contracts grew, and some families staked their whole fortunes on it.
- **The crash:** in **1638** the economy slipped into recession and tulip prices collapsed. Many sellers of puts could not or would not pay, and the market was completely unregulated, so the government could not make them.
- **The legacy:** thousands lost everything, and options carried a bad reputation for almost three centuries.

### The US over-the-counter era
- The **NYSE opened in 1791**, and an informal options market soon followed. Contracts were traded **over the counter**, with broker-dealers matching buyers and sellers and every term (underlying, strike, expiry, price) negotiated separately.
- **Late 1800s:** brokers placed **adverts** in financial journals, the ancestor of the option quote page. The **Put and Call Brokers and Dealers Association** later improved matching, but prices were still not standardised.
- **Overby's 1895 sketch:** you phone a broker about "Acme Buggy Whips" at 21 3/8, which becomes the strike (most options started ATM). You agree an expiry about three weeks out and haggle the price from \\$1 against \\$2 down to 1 5/8. The broker finds a seller or takes the trade himself, and you sign.
- **The problems:** there was **no liquidity** (to exit you waited, asked the broker to buy it back, or advertised again) and **counterparty risk**, with no easy way to make a seller pay up.

### Listed options
- **After the 1929 crash:** the **SEC** was created under the Securities Exchange Act of 1934.
- **1935:** the SEC licensed the **CBOT** as a national securities exchange. The licence never expired, which helped, because the CBOT didn't use it for over three decades.
- **1968:** weak commodity volume pushed the CBOT to build an open-outcry stock-option exchange modelled on futures trading. The **CBOE** was spun off, with **standardised** contract sizes, strikes and expiries and **central clearing**.
- **1973:**
  - Black and Scholes published *The Pricing of Options and Corporate Liabilities*. The formula, rooted in an equation from thermodynamics, became the market standard and later won a Nobel Prize.
  - The **Options Clearing Corporation (OCC)** was formed to guarantee that obligations are met.
  - The **CBOE opened on 26 April 1973**, in the CBOT's former smokers' lounge, during one of the worst bear markets on record and amid doubts that "grain traders in Chicago" could sell such a complicated product. Calls only, on 16 stocks; 911 contracts traded on day one. Within a month its daily volume beat the OTC market's, and it passed 20,000 contracts a day by June 1974.
- **1975:** the Philadelphia and American stock exchanges opened option floors.
- **1977:** 43 stocks, and **puts** on a few.
- **1977–1980:** the SEC reviewed the whole options market and froze new listings. It added surveillance, customer-protection and compliance rules, then lifted the freeze, and the CBOE added 25 stocks.
- **1983:** **index options** arrived: the CBOE 100 (later the S&P 100, **OEX**), then the **S&P 500 (SPX)** four months later. By the book's writing there were more than 50 index option products and over a billion contracts traded since.
- **1990:** **LEAPS** (Long-term Equity AnticiPation Securities), with lives of up to three years. By the book's writing they were listed on more than 2,500 securities.
- **Mid-1990s:** online trading put options in everyone's hands.

### "Today" (as the book was written)
- **Exchanges:** Boston Stock Exchange, CBOE, ISE, NASDAQ OMX PHLX, NASDAQ, NYSE Amex and NYSE Arca.
- **Volume:** more than 11 million contracts a day on over 3,000 securities.
- Overby jokes that the broker's own 2005 launch was the most important event in options history.`,
  },
  {
    id: 'ob-margin', title: 'Appendix A: margin requirements (per contract, as stated in the book)',
    md: `The book lists the **initial margin** for plays that need more than the cost of the trade. Maintenance margin can then rise or fall as the options move.
- Requirements can change.
- They are **per contract**, so multiply by the number of contracts.
- Premiums received can usually be applied to the initial requirement.

| Position | Initial margin (the greater of …) |
|---|---|
| Short call | 25% of the underlying − OTM amount + premium; **or** 10% of the underlying + premium |
| Short put | 25% of the underlying − OTM amount + premium; **or** 10% of the **strike** + premium |
| Cash-secured put | enough cash to buy the stock at the strike |
| Short call / put spread | the strike width |
| Short straddle / strangle | the larger of the short-call or short-put requirement, plus the premium from the other side |
| Long combination | the short-put requirement |
| Short combination | the short-call requirement |
| Front spread (calls / puts) | the requirement for the **uncovered** short call / put |
| Back spread (calls / puts) | the width of the embedded short spread |
| Diagonal (calls / puts) | the strike width (if closed at front-month expiry) |
| Iron butterfly / iron condor | the larger of the short call spread and short put spread requirements |
| Skip-strike and inverse skip-strike butterflies | the width of the embedded short spread |
| Double diagonal | the larger of the call-diagonal and put-diagonal requirements (if closed at front-month expiry) |

**Worked example (the engine can generate these):**
- Short a 55 call for 1.20 with the stock at 50, so the call is 5 OTM.
- First test: $0.25 \\times 50 - 5 + 1.20 = 8.70$.
- Second test: $0.10 \\times 50 + 1.20 = 6.20$.
- The requirement is **8.70 per share**, or \\$870 per contract.`,
  },
);
