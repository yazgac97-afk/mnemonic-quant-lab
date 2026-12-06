import type { PassChapter } from './passarelli1';

export const PASS_3: PassChapter = {
  id: 'p3', ch: 3, title: '3 · Understanding volatility',
  md: `Most option strategies trade volatility one way or another. Traders who don't understand it often blame volatility-driven price changes on market makers or "voodoo", or simply give up trying to explain them. The word has **three** meanings: historical, implied and expected.

### Historical volatility (HV)
- **An illustration:** two \\$100 stocks. A typically moves \\$5–7 a day and B \\$1–2, so A has the higher HV.
- **Definition:** **HV is the annualised standard deviation of daily returns**, also called realised, statistical or stock volatility.
- **Standard deviation (σ):** how widely data are spread around the mean.
  - Close-to-close prices are the usual input. Some people use weighted high/low/close prices.
  - A common window is the **last 30 trading days**, rolling forward each day. Weekends and holidays are excluded, since there is no trading.
  - **Always know the window.** A wild last five days after 25 calm ones gives a 5-day σ far above the 30-day σ.
- **Reading a σ:** a \\$100 stock with σ 15% has a one-σ range of 85–115. A 15% stock has moved more than a 6% stock.
- **Distributions:** pricing models assume **log-normal** prices. For illustration a normal curve is used:
  - about 68% within ±1σ;
  - about 95% within ±2σ;
  - about 99.7% within ±3σ.
- **Big moves are rarer than small ones** (a takeover, or a CFO "cooking the books"). What counts as big depends on the security: 2% is a big day for the S&P 500 and an ordinary day for an active tech stock.
- **Annualised:** a \\$100 stock with HV 10% has about a 68% chance of closing between 90 and 110 over a year, *based on its past behaviour*.
- **HV is not a direct input to option prices.** For that we need IV.

### Implied volatility (IV)
- **Solving the model backwards:** the model is just an equation. Put the market price (often the mid-point) in place of the theo, and solve for the one unknown, volatility.
- **Definition:** IV is the volatility that makes the model's value equal the market price.
- **Example:** stock 44.22, a 60-day 45 call worth 1.10 at 18% IV, vega about 0.07. At 19% it is 1.17; at 20%, 1.24.

### Supply and demand ("it's the law")
- **Protection buying:** the main economic purpose of options is **risk management**. When perceived risk (volatility) rises, hedgers buy protection and option prices rise. Speculators who expect large moves also prefer calls to stock, for less capital at risk with similar upside.
- **Selling in calm times:** when volatility is expected to be low, hedgers sell their protection back, investors write calls on stagnant stocks, and speculators sell premium with strangles or iron condors. More supply pushes prices down.
- **"Fear and greed":** IV moves when prices change for supply-and-demand reasons alone.
  - **Up:** anticipated events (earnings, the Fed, company news) create anxiety and raise IV.
  - **Down:** complacency, or the news being out, lets IV fall. "**Buy the rumour, sell the news**."
- **Vol traders** strip out direction (delta-neutral; chapters 12–13), so IV becomes the thing they trade. They quote in volatility: "30 bid at 31 offer" means they will buy IV at 30% and sell at 31%. The option's dollar price matters much less to them.

### Should HV and IV be equal?
- **Two exposures:** a position is exposed to the stock's actual movement (HV) and to supply and demand for options (IV). Long options benefit when both rise; short options when both fall. **Buying options is buying volatility; selling options is selling volatility.**
- **Related, not identical:** HV looks back and IV looks forward. If nothing is expected to change, IV should sit near HV, say both around 30%.
- **They diverge around predictable events.** Earnings come quarterly and FOMC meetings on a schedule; we know *when* even if not *what*.
- **The classic divergence:** before earnings, especially when analysts disagree, investors wait, so the stock quietens and **HV falls**, while traders bid up options and **IV rises**. After the news they converge again.

### Expected volatility
- **For any investor:** even buy-and-hold investors weigh volatility (conservative or aggressive stocks?). Doing it with numbers rather than gut feeling gives better decisions.
- **For option traders:** leverage means small moves cause big P&L, so they must estimate the likely movement to decide entries, adjustments and exits.
- **IV as the market's forecast**, with two caveats:
  1. **The market can be wrong.** Mispriced stocks can correct, creating volatility the options never priced in.
  2. **IV is annualised.** It must be rescaled to the period you care about.
- **De-annualising.** Using about **256 trading days** a year, so that $\\sqrt{256} = 16$:

$$\\sigma_{1\\,\\text{day}} \\approx \\frac{IV}{16}, \\qquad \\sigma_{n\\,\\text{days}} \\approx \\frac{IV}{16}\\sqrt{n}$$

  - **Example:** a \\$100 stock with 32% ATM IV.
    - One year: about a 68% chance of ending between 68 and 132.
    - One day: $32/16 = 2\\%$, so about 68% between 98 and 102.
    - 22 trading days: $2\\% \\times \\sqrt{22} \\approx 9.38\\%$, so 90.62–109.38.
  - This is an estimate only.

### Forecasting IV: more art than science
- **The same logic as stock trading:** expect a stock to rise and you buy it; expect IV to rise and you buy options.
- **Technical analysis** of IV is harder than for stocks:
  - **Too much data:** hundreds of options per stock, so the only practical approach is to chart **IV itself** (vol charts, chapter 14).
  - **Price alone doesn't tell you why an option moved.** Was it delta (the stock), vega (IV) or theta? A stock chart plus a vol chart, with decay in mind, tells the full story.
  - **Bid/ask noise:** an option trading 0.80 then 0.90 looks like a 12.5% move but is just noise. Use mid-market IV instead.
- **Fundamental analysis of IV** is psychological. Where is the fear? Where is the complacency? Which events are coming, and how important are they? In short: **what is the potential for movement?** Unexpected news can lift IV fast, and you must judge its relevance quickly.
- **Mean reversion.**
  - Each option class tends to trade in its own IV range. Study the last **6 months**, or 12 if IV has changed a lot.
  - Breakouts from the range usually revert, unless the fundamentals change and a **new mean** forms.
  - SPX: about 20–30% in the 1998–2003 tech bubble, about 10–13% by late 2006, mostly 12–20 from autumn 2010 to summer 2011, then **24–40** after August 2011 during the European debt crisis.
  - Patterns such as IV rising before earnings recur, but 15 past rises don't guarantee the next one.
- **The VIX** (CBOE Volatility Index): the IV of a **hypothetical 30-day SPX option**, built from a weighted average of the two nearest months.
  - Most stocks carry market risk, so higher index IV tends to lift single-stock IV.
- **IV and direction are inversely related.** SPX rises as the VIX falls, and vice versa.
  - **In falls:** investors buy puts to hedge, and speculators buy puts for momentum or calls for a turnaround.
  - **In rallies:** investors sell back protection and write covered calls or cash-secured puts; speculators sell options.
  - The same usually holds for single stocks: **down moves tend to raise IV; up moves tend to lower it.**

### Calculating volatility data
- **HV** is objective: it comes straight from public closing prices, via brokers, firms or online sources.
- **IV** depends on the user. It can be computed from the bid (what you could sell volatility at to cut a long position), the ask, the last trade or something else.
- **Treat displayed IVs with suspicion.** Which price was used? How old is it? Trust only IV you computed yourself.

### Volatility skew
IV can differ between options in the same class.

**1. Term structure (monthly or horizontal skew):** the same strike across expiries.
- **Events:** a lawsuit verdict due in two months gives low one-month IV and high two-month IV.
- **The cycle:** when volatility is falling, the front month trades **below** the back months; when it is rising, the front month trades **above**.
- **GM example** (stock 31.96, 32.5 calls, low-volatility period):

| Series | Theo | IV | Vega | Days |
|---|---|---|---|---|
| Feb 32.5 C | 0.80 | 32.0% | 0.031 | 21 |
| Mar 32.5 C | 1.30 | 32.7% | 0.046 | 51 |
| Jun 32.5 C | 2.50 | 34.1% | 0.076 | 142 |
| Sep 32.5 C | 3.40 | 34.6% | 0.098 | 240 |

- **The front month is the most IV-sensitive.** It trades the most, and its **vega is the smallest**, so IV must move further to change its price by a given amount.
  - +\\$0.10 needs about **+1 vol point** in September but about **+3** in February.
  - With seven days left, vega is about 0.014, so about **7 points** are needed.

**2. Vertical (strike) skew:** different strikes in the same month.
- **The usual pattern:** lower strikes trade at **higher IV** than ATM, and higher strikes at **lower IV**.
- **Jargon:** the downside is called "**puts**" and the upside "**calls**", because OTM options trade most and either can be turned into the other with stock.
- **Citigroup example** (stock 34.16, about 84–86 days):

| Strike | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 |
|---|---|---|---|---|---|---|---|---|
| IV | 49.6 | 47.6 | 45.8 | 44.2 | 42.6 | 41.2 | 40.1 | 39.0 |

- **Slope:** the IV change per strike.
  - The 31 strike is more than **10 points** above the 38 strike.
  - The steps are larger on the downside (2.0, then 1.8) than on the upside (1.1, then 1.1).
  - Put skews usually slope more steeply than call skews. Models let you set upside and downside slopes; traders argue over straight-line versus exponential.
- **Shapes:** a "smile" or a "sneer" depending on the shape. Other assets differ: **grain options** usually have **calls above puts**.
- **Skew is driven by supply and demand.** Demand for downside protection can lift puts more than calls. Some traders make a living trading skew alone.`,
};
