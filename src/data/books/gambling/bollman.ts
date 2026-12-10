/**
 * Bollman, Mathematics of the Big Four Casino Table Games (CRC, 2021) — lessons paraphrased in English.
 * Figures quoted from the book are checked against the gambling engine where the engine covers them.
 */
export interface GLesson { id: string; group: string; title: string; md: string; practice?: string[] }

const G1 = 'Bollman — essential probability';
const G2 = 'Bollman — roulette';
const G3 = 'Bollman — craps';
const G4 = 'Bollman — baccarat';
const G5 = 'Bollman — blackjack';

export const BOLLMAN: GLesson[] = [
  {
    id: 'b1a', group: G1, title: '1.1–1.2 Events, probability, and the addition & multiplication rules', practice: ['dice-sum', 'cards-draw', 'addition', 'conditional'],
    md: `### The vocabulary
- **Experiment:** a process whose outcome is decided by chance, e.g. roll two dice (2d6) and record the sum.
- **Sample space** $S$: every possible outcome. For the 2d6 sum, $S = \\{2, \\dots, 12\\}$. These 11 outcomes are **not equally likely**: there are 6 ways to make 7 and only 1 way to make 2 or 12.
- **Event:** any subset of $S$, e.g. "the sum is even". **Disjoint** events share no outcomes.
- **Complement** $A'$: everything not in $A$.

$$P(A') = 1 - P(A)$$

  - Use it for "at least once" questions. P(win at least once in 10 spins) is $1 - P(\\text{lose all 10})$, far easier than adding $P(1) + \\dots + P(10)$.

### Assigning probabilities
- **Theoretical probability** answers "what is supposed to happen?". With equally likely outcomes:

$$P(A) = \\frac{\\#(A)}{\\#(S)}$$

  - A Pick-4 lottery ticket wins with probability 1/10,000.
- **The classic trap:** P(7 on 2d6) is not 1/11. Think of the dice as different colours: 36 ordered outcomes, 6 of them total 7, so the answer is $6/36 = 1/6$.
- **Experimental probability** answers "what did happen?" (e.g. 48 heads in 100 tosses gives .48).
- **Law of Large Numbers:**

$$\\lim_{n \\to \\infty} \\frac{x}{n} = p$$

  - The *ratio* converges; the *gap* need not. In 100 million simulated tosses there were 1,044 more tails than heads, yet $P(H)$ was essentially .5.

### Addition rules
- **Mutually exclusive** events: $P(A \\text{ or } B) = P(A) + P(B)$.
  - Example: odd sum or doubles (doubles are always even) gives $\\tfrac12 + \\tfrac{6}{36} = \\tfrac23$.
- **In general**, subtract the overlap you counted twice:

$$P(A \\text{ or } B) = P(A) + P(B) - P(A \\text{ and } B)$$

  - Example: face card or diamond is $\\tfrac{12}{52} + \\tfrac14 - \\tfrac{3}{52} = \\tfrac{11}{26}$.

### Independence and the multiplication rule
- **Independent:** one event does not change the other's probability. Spade and face card are independent: $P(\\text{spade} \\mid \\text{face}) = 3/12 = 1/4$.
- **Mutually exclusive events are never independent:** one happening rules the other out.
- **Successive dice rolls, wheel spins and lottery draws are independent.** Hands of baccarat and blackjack are not: dealt cards are gone until the shuffle.
- **The Gambler's Fallacy** is denying independence. After 14 reds in 15 spins, red is no more likely (no biased wheel) and black is not "due".
- **Multiplication rule** for independent events:

$$P(A \\text{ and } B) = P(A)\\,P(B)$$

  - Two 7s in a row: $\\tfrac16 \\cdot \\tfrac16 = \\tfrac{1}{36}$.
  - 14 straight reds on an American wheel: $(18/38)^{14} \\approx 1/34{,}927$. Rare, but across every wheel in the world it happens; the recorded American streak is 32 reds.
- **Infinite-deck approximation:** treat each card as independent with fixed rank probabilities. With 6+ decks or a continuous shuffler this is usually a very good estimate.
  - Pair of aces, infinite deck: $(1/13)^2 = 1/169$.
  - Exact from a fresh 4-deck shoe: $\\tfrac{16}{208} \\cdot \\tfrac{15}{207} = \\tfrac{5}{897}$, less than $4 \\times 10^{-4}$ away.

### Conditional probability
- **New information shrinks the sample space.** A card is a queen with probability 1/13, but **given** it is a face card the probability is $4/12 = 1/3$:

$$P(B \\mid A) = \\frac{P(B \\text{ and } A)}{P(A)} \\qquad P(A \\text{ and } B) = P(A) \\cdot P(B \\mid A)$$

- **Example:** P(2d6 even and over 9) $= \\tfrac12 \\cdot \\tfrac{4}{18} = \\tfrac{4}{36}$. Direct counting agrees.`,
  },
  {
    id: 'b1b', group: G1, title: '1.3–1.4 Counting, expected value, house advantage, binomial and σ', practice: ['poker-hands', 'ev', 'binomial', 'cb-rules', 'cb-lottery', 'cb-cards', 'cb-binom'],
    md: `### Counting
- **Fundamental counting principle:** tasks done in $m_1, m_2, \\dots$ ways can be done in sequence in $m_1 m_2 \\cdots$ ways. Two dice: $6 \\cdot 6 = 36$.
- **A set of $n$ elements has $2^n$ subsets (events):** each element is either in or out.
- **Factorials:** $n! = 1 \\cdot 2 \\cdots n$, with $0! = 1$. They explode quickly: 52! ≈ 8.07 × 10⁶⁷ orders of a deck.
- **Permutations — order matters:**

$$_nP_r = \\frac{n!}{(n-r)!}$$

  - Trifecta with 12 horses: $12 \\cdot 11 \\cdot 10 = 1320$.
  - Rouleno (6 numbered balls drawn in order): 6! = 720.
  - A bingo B-column: $_{15}P_5 = 360{,}360$. The N column has 4 numbers plus FREE, giving $_{15}P_4 = 32{,}760$, and $(360{,}360)^4 \\cdot 32{,}760 \\approx 5.5 \\times 10^{26}$ cards.
  - **Test:** order matters if the chosen items are treated differently after they are chosen.
- **Combinations — order doesn't matter:**

$$\\binom{n}{r} = \\frac{n!}{(n-r)!\\,r!} = \\frac{_nP_r}{r!}$$

  - 5-card hands: $\\binom{52}{5} = 2{,}598{,}960$.
  - Bridge hands: $\\binom{52}{13} = 635{,}013{,}559{,}600$.
  - Facts: $\\binom{n}{0} = \\binom{n}{n} = 1$, $\\binom{n}{1} = n$, $\\binom{n}{k} = \\binom{n}{n-k}$ (choosing what to take = choosing what to leave), and $\\sum_r \\binom{n}{r} = 2^n$.

### Random variables and expected value
- **Random variable:** a number decided by chance, e.g. the 2d6 sum, the number of aces in a hand, or the net result of a bet.
- **Distribution:** its values with their probabilities. Waiting for the first 4 on a die: $P(X = k) = (5/6)^{k-1} \\cdot \\tfrac16$.
- **Expected value** is the long-run average:

$$E(X) = \\sum_x x \\cdot P(X = x)$$

  - One die has $E = 3.5$, a value the die can never show.

### House advantage
- **For a wager of $N$:**

$$\\text{HA} = -\\frac{E(X)}{N}$$

  - It is the fraction of all money wagered that the casino keeps in the long run.
  - Michigan Daily 3 pays 500 *for* 1 (net 499–1) at 1/1000 odds: $E = 499 \\cdot \\tfrac{1}{1000} - \\tfrac{999}{1000} = -\\tfrac12$, an HA of 50%.
- **A game is fair if $E = 0$.** The maxim: if a game is fair, don't bother to play; if it is unfair, make sure it is unfair in your favour.
- **Expectation is additive:**

$$E(X_1 + \\dots + X_n) = \\sum E(X_i)$$

  - Buying $n$ different Daily 3 numbers raises your chance of winning but leaves the expected loss at half of what you spent.
  - **No combination of negative-EV bets is positive.** This single fact kills every betting system.

### The binomial distribution
- **Four conditions:** a fixed number $n$ of trials, two outcomes, constant $p$, and independence. (Counting "tickets until the 5th win" is not binomial: $n$ isn't fixed.)

$$P(X = r) = \\binom{n}{r} p^r (1-p)^{n-r}, \\qquad E(X) = np, \\qquad \\sigma = \\sqrt{np(1-p)}$$

- **Florida Pick-2** ($p = 1/100$) bought for 150 days:
  - $P(5 \\text{ wins}) \\approx .0138$; the mean is 1.5 wins.
  - At a 50–1 payoff the average result is $1.5 \\cdot 50 - 150 = -75$: half the money is lost.

### Standard deviation and the Empirical Rule

$$\\sigma = \\sqrt{\\sum x^2 P(X = x) - \\mu^2}$$

- **σ measures spread.** For bell-shaped data, about 68% lies within 1σ, 95% within 2σ and 99.7% within 3σ of the mean.
- **"Statistically significant"** conventionally means at least 2σ out: under 5% by chance. Particle physics demands 5σ (about 1 in 3.5 million).
- **Examples:**
  - 100,000 simulated 2d6 rolls had σ ≈ 2.4155: 66.7% fell within 1σ of 7 and 94.4% within 2σ.
  - Pick-2 over 150 tickets: σ ≈ 1.2186. More than 5 wins (beyond 3σ) would be grounds to investigate the lottery.`,
  },
  {
    id: 'b2a', group: G2, title: '2.1–2.2 Roulette bets, house advantage, en prison, and history', practice: ['rl-ha', 'rl-zeros', 'rl-partage'],
    md: `### Bets and payoffs
- **Inside bets** cover 6 numbers or fewer; **outside bets** cover 12 or more.

| Bet | Numbers | Pays |
|---|---|---|
| Straight | 1 | 35 to 1 |
| Split | 2 | 17 to 1 |
| Street | 3 | 11 to 1 |
| Corner | 4 | 8 to 1 |
| Basket (0-00-1-2-3, American only) | 5 | 6 to 1 |
| Double street | 6 | 5 to 1 |
| Dozen / column | 12 | 2 to 1 |
| Even-money (red/black, odd/even, low/high) | 18 | 1 to 1 |
| Double column | 24 | ½ to 1 |

- **Zeros are neither odd, even, low nor high.** Numbers adjacent on the layout are not adjacent on the wheel, except 0 and 2.
- **Roulette "checks"** are colour-coded per player, valued at buy-in, and must be exchanged before leaving the table.

### Where the edge comes from
- **Payouts assume only 36 numbers:** a bet on $n$ numbers pays $\\frac{36-n}{n}$ to 1. On an $N$-pocket wheel:

$$E = \\frac{36-n}{n}\\cdot\\frac{n}{N} - \\frac{N-n}{N} = \\frac{36-N}{N}$$

  - The expectation is the **same for every bet** and depends only on the number of pockets.
- **The basket pays 6 to 1** instead of $6\\tfrac15$, so $E = \\frac{35-N}{N}$.

| Wheel | N | HA |
|---|---|---|
| European with en prison (even-money) | 37 | 1.35% (partage) / 1.39% (en prison) |
| European | 37 | 2.70% |
| American | 38 | 5.26% |
| American basket | 38 | 7.89% |
| Sands / triple zero | 39 | 7.69% |
| Sands basket | 39 | 10.26% |

### En prison and la partage (single zero, even-money bets)
- **En prison:** on 0 the bet is held. The next spin wins it back (no profit); a loss, including a second 0, takes it.
  - $P(+1) = 18/37$, $P(0) = 18/37^2$, $P(-1) = 18/37 + 19/37^2 = 685/1369$.
  - HA $= 19/1369 \\approx 1.39\\%$.
- **Partage:** on 0 the casino takes half the stake. HA $= \\tfrac12 \\cdot \\tfrac{1}{37} \\approx 1.35\\%$.
- **More green pockets:** Sands Roulette (2017) added an "S" pocket and 000 wheels followed, with the same payoffs. A hypothetical 4-zero wheel would be an even 10%.
- **A generous payout:** in 1991 the Four Queens paid 36–1 on single numbers, which halved the HA to 2.63%.

### History
- **Biribi** (Italy): 70 numbers drawn from a bag, single-number bets paying 64–1, HA $5/70 \\approx 7.14\\%$.
  - Setting a 2-number bet to the same HA gives a payout of 31.5–1. Integer choices: 31–1 (8.57%) or 32–1 (5.71%).
  - The general rule is roughly $\\frac{65-n}{n}$ to 1, but 65 has few divisors (unlike 36, divisible by 1, 2, 3, 4, 6, 9, 12, 18, 36), so it always needs rounding.
- **The first American wheel** had 1–28 plus 0, 00 and an Eagle (a third zero).
  - Singles paid 27 *for* 1: HA $4/31 \\approx 12.90\\%$. Columns and colours had 9.68%.
  - Rigged wheels used alternating tall frets so the croupier could favour a colour by the direction of the spin.
- **Polish Roulette** (Vegas World): no zeros, so payouts are fair.
  - The catch was a \\$5 maximum bet: above it, the 0 and 00 applied, and bets of \\$5 or less carried over when a zero came up.
  - A \\$1 martingale could survive only three losses before hitting the limit.`,
  },
  {
    id: 'b2b', group: G2, title: '2.7 Betting systems: fallacy, martingale, Fibonacci, cancellation, sector bets', practice: ['martingale', 'fibonacci', 'fallacy'],
    md: `**No system changes the expectation of the bets it is made of** (expectation is additive). Systems only reshape *when* you win and lose.

### The Gambler's Fallacy in action
- **Ratios converge, gaps don't.** 7 heads in 10 tosses gives a ratio of 2.333. At 517 heads / 483 tails the ratio is 1.070, though the gap has grown to 34.
- **Watching for 0s:** wait 40 spins without 0/00, then bet both, adding a unit after each loss.
  - P(two given numbers miss 40 spins) $= (36/38)^{40} \\approx .1150$.
  - After 10 more misses you are down 110 units; the next spin still wins with only 2/38.
  - The only real saving is not betting while you wait.
- **Phase One:** after 5 reds, bet black with a 5–25–70–200–500–1000 progression.
  - 1 in 88.5 is P(6 reds) counted from *before* the first spin. What matters is the conditional chance given 5 reds, which is just 18/38.
  - Losing all 6 bets (1,800 units) happens with that same 1 in 88.5.
- **Hot numbers (Favored 5)** bet that streaks continue. That only works on a biased wheel, and casinos replace those.
- **"Chinese roulette" system:** alternating ROL (Red-Odd-Low) and BEH (Black-Even-High) bets. It is still a run of 5.26% bets.

### Martingale
- **The rule:** bet 1 unit even-money and double after each loss; every win nets +1.
- **Why it fails:** never winning has probability 0, but **table limits** (and bankrolls) stop the doubling.
  - With a \\$1–500 table, 9 straight losses cost \\$511. The next bet should be \\$512 but is capped at \\$500.
  - The book quotes $(18/38)^9 \\approx 1/833$; the chance of 9 straight *losses* on red is $(20/38)^9 \\approx 1/323$. Either way it wipes out hundreds of small wins.
- **Total lost after $n$ losses** (bets $1, 2, \\dots, 2^{n-1}$):

$$1 + 2 + \\cdots + 2^{n-1} = 2^n - 1$$

### Fibonacci progression
- **Bets follow** $F_2, F_3, \\dots = 1, 2, 3, 5, 8, 13, \\dots$ and grow by about $\\phi \\approx 1.618$ instead of 2.
  - A martingale hits a 500 limit on the 10th spin; Fibonacci lasts to the 13th bet (377), with 610 next.
- **After a win, step back two numbers.** One win rarely recovers everything: lose 4 (11 units), win 8 on the 5th spin, and you are still down 3.
- **Theorem (by induction):** total lost after $n$ losses

$$F_2 + \\cdots + F_{n+1} = F_{n+3} - 2$$

- **Variant 1:** play on until two consecutive wins. After $n$ losses then two wins, the profit is $F_{n+2} + 2$.
- **Variant 2:** use it on 2–1 bets (column/dozen), so any win profits ($F_{n-1} + 2$ after $n$ losses).
  - But P(win) falls to 12/38, and 13 straight losses ($(26/38)^{13} \\approx .0072$, about 1 in 139) cost 975 at a 500 limit.

### Cancellation (Labouchère)
- **Mechanics:** write a list summing to the target (e.g. 1,2,3,4,5 for 15). Bet first + last. A win crosses both off; a loss appends the amount lost.
- **The problems:** bets snowball after losses (4 losses from {1,…,5} leave {1,…,9}, down 30 with the next bet 10), a bad start can last long, and limits still bite.
- **"Guaranteed Roulette System" (Bartschelly):** spread each loss across the list instead of appending. The list never grows, but the bets still rise.

### Sector bets
- **17 numbers with 3 chips:** basket + two double streets, covering two 8-pocket arcs of the wheel. It wins 44.7% of the time, but 2 of the 3 chips lose even then.

$$E = 3\\cdot\\tfrac{12}{38} + 4\\cdot\\tfrac{5}{38} - 3\\cdot\\tfrac{21}{38} = -\\tfrac{7}{38}$$

  - HA 6.14%, worse than 5.26% because of the basket bet.

### Roulette Dinner (European, partage)
- **The bets:** 143 units spread over 5 bets cover every number except one. Any other number nets +1; the chosen number loses 143.
- **The numbers:**

$$E = \\tfrac{36}{37} - \\tfrac{143}{37} = -\\tfrac{107}{37}$$

  - HA ≈ 2.02% (partage helps the big bet). σ ≈ 23.35 units per spin.
  - The chance of 143 straight wins is $(36/37)^{143} \\approx 2\\%$.`,
  },
  {
    id: 'b2c', group: G2, title: '2.3–2.6 New wheels, electronic and card roulette, side bets — the numbers', practice: ['rl-ha', 'ev'],
    md: `Every variation is judged by the same yardstick: **HA = −E / amount bet**. Bollman's key figures:

### New wheels
- **Riverboat Roulette** (2012): extra colour bets. One example has HA $2/11 \\approx 18.18\\%$; others 13.33% and 7.69%.
- **Super 62:** 62 pockets with payouts $\\frac{60-n}{n}$ to 1, so 2/62 ≈ 3.23% on standard bets. The digit bet on 6 (7 numbers at 7–1) is **9.68%**, three times worse.
- **Alphabetic Roulette** (25 letter pockets, Fitzgerald's): 4% on a single letter. Riding a bonus streak 2 deep gives $-74/625$, about 11.8%.
- **Fast Action Roulette** (4 zeros, Marina Bay Sands): random multipliers keep the HA below 10%.
- **Ohio lottery roulette game:** HA 1/3 on some bets and 25% on the even chances, typical of lotteries.

### Electronic games
- **Mini Roulette:** 13 pockets, payouts $\\frac{12-n}{n}$, half back on 0, HA $1/26 \\approx 3.85\\%$. Without the refund (or betting 0 itself) it is 7.69%.
- **100 To 1 Roulette:** 105 pockets with 5 symbol "zeros". Standard bets 4.76%; the single number at 100–1 is 3.81%.
- **Chinese Roulette** (electronic, 2018) fills in the 9-number bet at 3–1.
- **Double Bonus Spin:** a Bonus pocket gives re-spins. HA ≈ 3% on inside bets of up to 6 numbers, but 7.82% on dozens and 15.92% on even-money.
- **Lightning Launch:** the Bonus bet wins just over 10% of the time; HA ≈ 14.29%.

### Roulette with cards (where dice and wheels can't decide outcomes)
- **Richer Roulette, Triple Flop Roulette** (38 cards: 6s to aces plus two jokers) **and Pala Roulette** reproduce the 5.26% American edge with cards.
- **Oklahoma 2018:** a per-hand fee. On an even-money bet of $N$:

$$\\text{HA} = \\tfrac{1}{19} + \\tfrac{1}{N}$$

  - That is 6.26% at \\$100 and 25.26% on a \\$5 straight bet. Small bets suffer.
- **Joker Seven** (an English card game): No Pair bet 4.75%, Two Pairs 9.40%.

### Side bets
- **Newar bets** (London): 5.41%, twice the 2.70% base.
- **Prime Time** (11 primes on the wheel): 7.22%.
- **Colors:** your colour three times in a row pays 8–1. $(18/38)^3 \\approx .1063$, so the HA is about 4.34% (better on a European wheel).
- **Roulette Rage:** 5+ spins of one colour, 17.00% on the base table.
- **Lucky Ball:** best colour bet 4.05%.
- **Touchdown:** 9.00%.
- **Roul 8** (wheel + dice): 5.46% European, 6.51% American.
- **Jackpot Streets Double Six:** 7.68% on an American wheel.
- **Flush Roulette:** 3.89%.
- **Roulette Royale** (a *mandatory* progressive side bet): 18.4% on a \\$2 total.

**The lesson:** a big top prize usually hides a big HA. Compute the edge before being impressed by the pay table.`,
  },
  {
    id: 'b3a', group: G3, title: '3.1 Craps: pass/don’t pass, free odds, come, field, center and place bets', practice: ['cr-point', 'cr-pass', 'cr-odds', 'cr-place', 'cr-prop', 'cr-hard', 'cr-field', 'cr-rolls'],
    md: `### Pass and Don't Pass
- **The come-out roll:** 7 or 11 wins Pass; 2, 3 or 12 loses ("craps"). Don't Pass wins on 2 or 3 and **pushes on 12**.
- **Any other total becomes the point:** roll it again before a 7 and Pass wins; a 7 first and Don't Pass wins. All other rolls are ignored.
- **How long does a decision take?** 1/3 end on the come-out. For $k \\ge 2$ rolls, $P(k) = p_1 p_2^{k-2} p_3$, with:

| Points | $p_1$ (set) | $p_2$ (neither) | $p_3$ (resolve) |
|---|---|---|---|
| 4, 10 | 3/36 | 27/36 | 9/36 |
| 5, 9 | 4/36 | 26/36 | 10/36 |
| 6, 8 | 5/36 | 25/36 | 11/36 |

- **Average decision:** $557/165 \\approx 3.38$ rolls.
- **P(win Pass)**, setting point $N$ (made $k$ ways) then making it:

$$P = \\frac{8}{36} + 2\\left[\\frac{3}{36}\\cdot\\frac{3}{9} + \\frac{4}{36}\\cdot\\frac{4}{10} + \\frac{5}{36}\\cdot\\frac{5}{11}\\right] = \\frac{244}{495} \\approx .4929$$

  - So HA = 1.41%, one of the best bets in the casino.
- **Don't Pass:** without the bar it would favour the player. Barring 12 gives P(win) $= 949/1980 \\approx .4793$ and an HA of **1.36%**.
  - Barring 2 is equivalent. Barring 3 (once in northern Nevada) raised it to 4.14%.

### Free odds
- **Paid at true odds, zero HA:** 2–1 on 4/10, 3–2 on 5/9, 6–5 on 6/8. Don't side lays 1–2, 2–3, 5–6.
- **Limits** scale with the line bet: 2×, "3-4-5×", even 1000× (Riviera, 2012).
- **Point 4:** the line bet alone has $E = -1/3$ (an HA of 33% once the point is set). Adding 5× odds leaves $E$ at $-1/3$ but the HA drops to 5.56%.
- **1000× odds on a 9:**

$$E = 1501 \\cdot \\tfrac{4}{10} - 1001 \\cdot \\tfrac{6}{10} = -0.2$$

  - HA 0.02%, with huge variance.

### Come / Don't Come
The same as Pass / Don't Pass, but started on any later roll. The same odds are allowed.

### Field (one roll; wins on 2, 3, 4, 9, 10, 11, 12 = 16/36)

| Bonus | HA |
|---|---|
| none (1970s Bahamas) | 11.11% |
| 2–1 on one of 2/12 | 8.33% |
| 2–1 on both, or 1–1 and 3–1 | 5.56% |
| 2–1 on 2, 3–1 on 12 | 2.78% |
| 3–1 on both | 0 (fair) |

### Center bets
- **Hard 8** pays 10 *for* 1 (9–1): HA 9.09%. London's 9½–1 gives 4.5%.
  - The Four Queens once gave a free hardway bet when doubles set the point: +0.78 on hard 4/10 and +0.818 on 6/8.
- **Yo (11) at 16 for 1:** 11.11%. **Any 7 at 4–1** (true 5–1): 16.67%.
  - A "three 7s" parlay system has HA 27.78%: you can't combine negative bets into a positive one.
- **C & E:** C pays 7–1 (2, 3, 12), E pays 15–1. Combined, 11.11%.
- **Horn** (2, 3, 11, 12): 12.50%. High horn 12.78% or 13.33%. **World** (horn + any 7): 13.33%.
- **Hop bets:** doubles 30–1 (a 35–1 shot), others 15–1 (17–1). Three hops covering 7 give 11.11%, better than Big Red's 16.67%.

### Place, buy and lay
- **Place:** pick your own point, but you lose the come-out's 8/36 edge.
  - 4/10 pays 9–5 (6.67%), 5/9 pays 7–5 (4.00%), 6/8 pays 7–6 (1.52%).
  - A \\$5 bet on 8 is paid \\$5, not \\$5.83: 9.09% (4.55% if \\$0.50 chips allow \\$5.50).
- **Lay bets** (7 before the number) pay true odds, but 5% commission on the win is charged up front.
  - Laying 10 for \\$40 to win \\$20: $E = 20 \\cdot \\tfrac69 - 41 \\cdot \\tfrac39 = -\\tfrac13$, an HA of 0.813%.
  - Commission only on wins gives $E = -\\tfrac23$, 1.67%.

### HA versus bet frequency
- **Field:** resolves every roll. 60 rolls/hour × 5.56% = 3⅓ units lost per hour.
- **Hard 8:** about 4 rolls per decision, so 15 bets/hour × 11.11% = 1⅔ units/hour.
- **The point:** a higher HA can cost less per hour if the bet resolves less often.`,
  },
  {
    id: 'b3b', group: G3, title: '3.2–3.9 Hazard, street craps, crooked dice, controlled shooting, variations & side bets', practice: ['cr-point', 'dice-sum', 'ev'],
    md: `### Hazard (craps' ancestor)
- **Setting the main:** the shooter rolls until 5–9 appears. That **main** is the faders' point (probabilities 4, 5, 6, 5, 4 out of 24).
- **Then the chance** (4–10):
  - Repeating the main wins (a *nick*). 11 also wins on a main of 7, and 12 on a main of 6/8.
  - A crab (2, 3) loses. 11 loses on mains 5, 6, 8, 9; 12 loses on mains 5, 7, 9.
  - Then roll until the main or the chance repeats.
- **The numbers:** P(shooter wins) ≈ .4908, a 1.84% fader edge. Given a main of 5 it is .4924.
  - Making a 12 win against mains of 5 and 9 brings it to 0.02%.
  - If the shooter may choose the main, he picks 7: 49.29%, exactly the Pass line. That is likely how hazard became craps.
- **Side bets at true odds** (main 6 vs chance 9: 9 first has probability $\\tfrac{4}{4+5}$) are probably the origin of free odds.
- **Bollman's rule of thumb:** complicated rules tend to come with low edges.

### Street craps (hustlers' bets)
- **One-roll bets at casino terms:** the hustler keeps the same 16.67% on "any 7" for himself.
- **Two-roll:** "no 6 or 7 in two rolls" is $(25/36)^2 \\approx .4823$, under ½.
- **Three-roll:** e.g. 15.74% hustler edge. Four rolls without 2, 3, 11, 12: $(5/6)^4 \\approx .4823$.
- **Open-ended:** "3 or 10 before 7" turns a fair-looking bet into 9.09%.
- **First roll barred:** fair odds offered, but the first roll pushes on a hustler loss, which creates the edge.

### Crooked dice
- **Loaded (inside work):** load the 6 face so 1s come up more often.
- **Missouts:** loads near the corners shift the 7 frequency. Bollman tabulates P(set point) and P(make point) for them.
- **Tops** (three numbers, each on opposite faces): 77.8% hustler edge.
- **Shapes** (shaved faces, 0.004–0.040 in.): the don't side gains about 2.07%, falling to 1.48% at s = 0.004 in.

### Controlled shooting
- **Dice sets:**
  - Hardway set (doubles kept on the outside).
  - 3V set.
  - All-sevens set (Any 7 becomes fair when $5p - 1 = 0$, i.e. $p = 1/5$).
- **Is it real?** In 600 rolls the 7 count has σ ≈ 9.13. Only fewer than 82 or more than 118 sevens would be significant at 5%. Claims need large, documented samples.

### Variations
- **Crapless craps** (Vegas World; 2, 3, 11, 12 become points): Pass HA rises to about **5.38%** (engine-computed).
- **Turn & Burn** (California card craps): Any 7 at 4½–1 halves the edge to 8.33%.
- **Pentagon Craps** (7-sided dice): Rectangle Bet 6.12%.
- **Spider Craps** (8-sided dice): paying 11–10 would cut its line bet to 2.14%.
- **Devil Dice:** a progressive third die. Deluxe triple bets: 2.70% at 35–1, 16.22% at 30–1.
- **Card craps:** frequent reshuffles keep dice probabilities. Some Oklahoma decks even gave small player edges (0.01–0.46% by composition).

### Side bets
- **7 Point 7:** resolves in ≤ 2 rolls.
- **Hard Pass:** 9.09%; a 3–1 variant is 6.62%.
- **Point Right Back:** 7.41%; a flat 10–1 is 15.12%.
- **Fielder's Choice:** Left/Right field 16.67%.
- **Fire Bet:** 21.36%.
- **Different Doubles:** 27.92%.
- **All/Tall/Small:** 7.76% for Small/Tall at 34–1.
- **Repeater:** 18–22%.
- **The pattern again:** big multi-roll jackpots hide big edges.`,
  },
  {
    id: 'b4a', group: G4, title: '4.1 Baccarat rules, why the tableau, house edges', practice: ['bac-total', 'bac-draw', 'bac-ha'],
    md: `### Rules
- **The bets:** Player, Banker or Tie. There are no individual hands; everyone bets on one of the two.
- **Hand values:** aces count 1, 2–9 face value, tens and faces 0. Drop the tens digit (9 + 5 = 14 → 4). A hand never busts.
- **Naturals:** an 8 or 9 in two cards stops the deal.
- **Player draws** a third card on 0–5 and stands on 6–7.
- **Banker:**

| Banker total | Draws if Player's 3rd card is |
|---|---|
| 0–2 | anything |
| 3 | not an 8 |
| 4 | 2–7 |
| 5 | 4–7 |
| 6 | 6 or 7 |
| 7 | stands |
| (Player stood) | draws on 0–5 |

- **Pure chance:** no decisions. Banker sometimes must draw while already ahead (Player 2-2 draws a 7 for 1; Banker Q-5 = 5 must still draw).

### Why these rules (infinite deck)
- **Two-card totals:**

$$P(0) = (4/13)^2 + 9(1/13)^2 = \\frac{25}{169}, \\qquad P(n) = \\frac{16}{169} \\ (n = 1..9)$$

  - P(Banker 0–2) $= 57/169$. Its chance of improving from 0, 1, 2 is 9/13, 8/13, 7/13.
- **Player 6/7 vs Banker 6/7:** both $32/169$, so a standoff is a coin flip.
- **Banker 3 standing against a Player third-card 8:** Player draws on 0–5 with probability $\\tfrac{105}{169}\\cdot\\tfrac{137}{169} \\approx .5037$.
  - Standing gives Banker / Player / Tie of .4571 / .3905 / .1524.
  - Drawing would give .4755 / .4125 / .1121. Standing balances the game better.

### House edges (8 decks)
- **Resolved bets** (ties ignored): P(Banker) = .5068, P(Player) = .4932. Even money on Banker would give *players* 1.36%, hence the **5% commission**: Banker pays .95 to 1 (19–20).

$$E(\\text{Player}) = .4932 - .5068 = -.0136 \\qquad E(\\text{Banker}) = .95(.5068) - .4932 = -.0117$$

$$E(\\text{Tie at } 8\\text{–}1) = 8(.0955) - .9045 = -.1405 \\qquad \\text{at } 9\\text{–}1: -.0450$$

- **Per bet including pushes** (the engine's exact 8-deck enumeration): Banker 1.06%, Player 1.24%, Tie 14.36%.
- **Commission tweaks:** 4% gives an HA of 0.67%; 2.5% is about even (player +0.093%); no commission (Sahara, 1989) gives players +1.23%.
- **\\$20 chips and lammers** track commissions during a shoe.

### Commission-free versions (from 4.3)
- **EZ Baccarat / Dai Bacc:** a Banker win with a 3-card 7 pushes. P ≈ .0335 × (1 − .2112) ≈ .0070 per hand. Engine: Banker HA ≈ 1.02%; the **Dragon 7** side bet at 40–1 is ≈ 7.61%.
- **Nepal Baccarat:** a winning Banker 6 pays 1–2. Engine: Banker HA ≈ 1.46% when other Banker wins pay even money.
- **2–1 Baccarat:** winning 8s and 9s pay 2–1, but ties lose Banker/Player bets.`,
  },
  {
    id: 'b4b', group: G4, title: '4.2–4.5 Card counting in baccarat, variations and side bets', practice: ['bac-ha', 'cards-draw'],
    md: `### Can you count baccarat?
- **Devising a count is easy; profiting from one is not.**
- **Six consecutive 7s in an 8-deck shoe** (both hands 4 → draw → tie at 1) would guarantee the Tie. The chance it happens anywhere in the shoe is about 1 in 18,625.
- **Counts (by Bollman's tables):**

| Card | A | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | T |
|---|---|---|---|---|---|---|---|---|---|---|
| Player count | 0 | −1 | −1 | −2 | −2 | +1 | +2 | +2 | +1 | 0 |
| Banker count | 0 | +1 | +1 | +1 | +2 | −1 | −2 | −1 | −1 | 0 |
| Combined (no division) | +1 | +1 | +1 | +2 | −1 | −2 | −1 | −1 | 0 | 0 |

- **Reading them:** small cards left in the shoe help Player, which draws to low totals; big cards left help Banker. The counts are not exact mirrors (4s and 8s break the symmetry).
  - Combined count: bet Banker at +15 or less, Player at +16 or more. That only ranks the two bets; it doesn't create an edge.
- **Tie count:** +1 per odd card. At +160 (all odd cards gone) only even totals remain, giving a 62% player edge on Tie.
  - P(all 160 odds gone in 350 cards) ≈ 2.8 × 10⁻¹⁶.
  - P(last 14 cards all even) $= \\binom{256}{14}/\\binom{416}{14} \\approx 1/1031$.
- **Why it fails:**
  - No player decisions.
  - No busting to exploit.
  - Naturals pay even money.
  - The rules are nearly symmetric.
- **Thorp:** "no practical card counting systems are possible". A simulation of 10⁸ shoes found +0.33% only at true count ≥ +30, which arrives at the very end of shoes.
- **Scorecards and patterns** are harmless to casinos: patterns always appear and predict nothing.

### Variations
- **3-card hands:** the 5% commission is on all wins. Some bets are as bad as −.8308 per unit.
- **7 Up Baccarat:** the Player's first card is a printed 7 (P(Player 7 in two cards) ≈ .3077). Player HA 2.59%, Banker 2.58%.
- **Scarney Baccarat** (John Scarne): 2.44%, under 2% with optimal play.
- **Great 8 Baccarat** (M Resort): two "Great 8" cards per deck.
- **50-card deck:** edges barely move (Player 1.27% vs 1.24%).
- **21st Century Baccarat** (California): banker rotates and a 1% collection fee applies. Equivalent edges 1.36% / 1.17% / 14.05%.

### Side bets
- **Natural 9:** P = .0949, HA 5.10%. **Natural 8:** P = .0945, HA 5.47%.
- **WINSUIT:** a counting error (4.35%) in its design gave players the edge.
- **Baccarat World** (streak bets): 2.32%–20.08%.
- **Baccarat Bonus** (Gardens): $E \\approx -.0432$.
- **ZooBac:** 13.42% (with fee).
- **Golden Frog:** 8.11%; 8 Over 6 is 21.74%.
- **Total Shot:** 8.49%; countable with a custom count.
- **Flex Action:** as low as 0.0035%.`,
  },
  {
    id: 'b5a', group: G5, title: '5.1 Blackjack rules, naturals, house edge and rule effects', practice: ['bj-natural', 'bj-65', 'bj-bust'],
    md: `### Rules
- **Card values:** cards count face value, faces 10, aces 1 or 11.
- **Natural (blackjack):** ace + ten in two cards, paid **3 to 2** (or 6 to 5, sometimes even money).
- **Soft hand:** an ace counted as 11, so it can't bust on one card. **Stiff:** hard 12–16. **Pat:** 17–21.
- **The dealer** draws to 16 and stands on 17. Many casinos now **hit soft 17**.
- **Player options:**
  - **Split** a pair (often one card only to split aces).
  - **Double down** (one more card only; keep chips back for it).
  - **Insurance** (up to half the bet, pays 2–1 if the dealer has a natural; "even money" when insuring your own natural).
  - **Surrender** (lose half): *late* after the peek, *early* before it.
- **The real objective** is to beat the dealer's hand without busting, not to "get close to 21". That is why basic strategy sometimes stands on 12.

### P(natural)
- **From the top of an $n$-deck shoe:**

$$P = 2\\cdot\\frac{4n}{52n}\\cdot\\frac{16n}{52n-1} = \\frac{32n}{13(52n-1)}$$

  - 1 deck: .0483 (about 1 in 21). 6 decks: .0475. Infinite: $8/169 = .0473$.

### Where the casino's edge comes from
- **Players act first and lose when they bust,** even if the dealer later busts too.
- **"Mimic the dealer":** the player busts as often as the dealer (≈ 28.77%), so a double bust happens $.2877^2 \\approx .0828$ of the time — the casino's starting edge. Subtract the 3–2 bonus (½ × P(player natural, dealer none) ≈ .0259): HA ≈ **5.68%**.
- **Basic strategy** brings the HA down to about 0.5% or less.

### Rule effects on the HA (add them up)

| Rule | Δ HA |
|---|---|
| 2 / 4 / 6 / 8 decks | +.32 / +.48 / +.54 / +.57% |
| Continuous shuffler | +.30% |
| No double on soft hands | +.13% |
| Double only on 10, 11 | +.26% |
| Double only on 11 | +.78% |
| No doubling at all | +1.60% |
| Double after split | −.14% |
| No splitting of aces | +.18% |
| No pair splitting | +.40% |
| Dealer hits soft 17 | +.20% |
| Naturals pay 6–5 | +1.39% |
| Naturals pay even money | +2.32% |
| Naturals pay 2–1 | −2.32% |
| Dealer wins ties | +9.00% |
| Late / early surrender | −.06 / −.62% |
| Six cards under 21 win | −.15% |

- **Las Vegas Strip rules** (S17, double any two cards, resplit to 4 except aces, one card to split aces, no DAS): 0.40% (1 deck) to 0.97% (8 decks).
- **Northern Nevada** (H17, double 10/11 only): +0.46%.
- **6–5 roughly triples the edge** of a good game.
  - Check: 63 hands × \\$10 with about 3 naturals pay \\$36 instead of \\$45. \\$9 / \\$630 ≈ 1.42%.
  - It came from Super Fun 21, which offset 6–5 with generous rules. Others copied only the 6–5.
- **Binion's 2–1 holiday naturals** (bets ≤ \\$5) gave players 2.32%.
- **Example — a handheld game:** no splits (+.4), double 10/11 only (+.26), but a dealer natural can be pushed by drawing to 21 (about −.5). HA ≈ 0.56%.`,
  },
  {
    id: 'b5b', group: G5, title: '5.2 Basic strategy and local promotions', practice: ['bj-strategy', 'bj-insurance'],
    md: `**Basic strategy** is the best play for each player hand against each upcard. It was first published by Baldwin, Cantey, Maisel and McDermott (JASA, 1956), four Army mathematicians at Aberdeen.

### Its two goals
1. **Get more money on the table** (double, split) when the dealer is weak, and less when the dealer is strong.
2. **Let the dealer bust first:** stand on stiffs against bust cards (4–6 especially).

### Six-deck summary (dealer stands on all 17s)
- **Hard hands:**
  - Against 7–A, hit any hard hand under 17.
  - Against 2–6, stand on 12+, but **hit 12 against 2 or 3**.
- **Doubling hard hands:** double 11 except against an ace; 10 except against 10 or ace; 9 against 3–6.
  - The book's summary line says 9 vs "3–7"; standard six-deck charts and this app use 3–6.
- **Soft hands:**
  - Never stand on soft hands below 19, except **soft 18 stands against 2, 7, 8**.
  - Double soft 17 and 18 against 3–6, soft 15–16 against 4–6, soft 13–14 against 5–6.
- **Pairs:**
  - **Always split aces and 8s.**
  - Never split 4s, 5s or 10s (double 5-5 like a 10).
  - Split 9s except against 7, 10, A. Split 7s against 2–7, 6s against 3–6, 2s and 3s against 4–7.
- **Hard 15 against 8:** hit. Hit a 15 against a strong card; the only way 15 wins is a dealer bust, and standing loses more often.
- **Hitting soft 17** was sold as a "second chance" for players. In fact it improves the dealer's 17 often enough to hurt the player.
- **4s with double-after-split:** split against 5 and 6. A 4 + {5, 6, 7, A} (4/13) makes a good double.
- **Surrender** (Table 5.3, at 15/16 against strong cards): split 8-8, never surrender it.
  - Surrender is right when P(win) < 25%: play gives $E = 2p - 1$, surrender gives $-0.5$.

### Local promotions (how rules shift the math)
- **Triple down** (Moscow): +0.31% to the player, wiped out by a 35% tax on cash-outs.
- **Hard double** (Hart's Palace; a doubled bet pushes if both bust): double hard 12 against 4–6. P(bust hitting 12) = 4/13 ≈ 30.8%, while the dealer busts over 40% with 4–6.
- **Tropicana \\$1 insurance paid as if \\$1.50:**

$$E = 3\\cdot\\tfrac{16}{52} - \\tfrac{36}{52} = \\tfrac{12}{52}$$

  - Insure every hand except naturals: worth $\\tfrac{12}{52}\\cdot\\tfrac{1}{13}\\cdot(1-\\tfrac{1}{21}) \\approx 1.7\\%$ overall.
- **Jokers:**
  - Sands, 3 wild jokers: make 21, else 20, else 11 or an ace. +1.8%; it lasted days.
  - Kewadin, joker doubles the payout: +1.3%.
  - El Condado, joker = ace worth an extra unit: no strategy change.
- **Back-to-back naturals bonus** (Continental): $2\\cdot\\tfrac{4}{52}\\cdot\\tfrac{16}{52} \\approx 1/446$ per hand. Worth \\$1.12 a hand at \\$500, +22.4% on a \\$5 bet.
- **8–5 naturals** (El Rancho): +0.15% on double deck.
- **Split any 16** (Hide-Away): turns 10/6 into a 10 (a 13% edge hand) plus a 6.`,
  },
  {
    id: 'b5c', group: G5, title: '5.3 Card counting: Hi-Lo, true count, Illustrious 18, Fab 4, Hi-Opt I', practice: ['bj-count', 'bj-insurance', 'bj-natural'],
    md: `**Blackjack is the one game without independence from hand to hand.** Removing cards changes the odds.

### Single-deck natural, card removal

| Removed | P(natural) |
|---|---|
| nothing | $2\\cdot\\tfrac{4}{52}\\cdot\\tfrac{16}{51} \\approx .0483$ (1 in 21) |
| one ace | $2\\cdot\\tfrac{3}{51}\\cdot\\tfrac{16}{50} \\approx .0376$ (−22%) |
| one deuce | $2\\cdot\\tfrac{4}{51}\\cdot\\tfrac{16}{50} \\approx .0502$ |
| 7 non-ace, non-ten cards | $2\\cdot\\tfrac{4}{45}\\cdot\\tfrac{16}{44} \\approx .0646$ (1 in 15) |
| 7 tens | $2\\cdot\\tfrac{4}{45}\\cdot\\tfrac{9}{44} \\approx .0364$ |

### Hi-Lo (High-Low) count
- **Tags:** 2–6 = +1, 7–9 = 0, 10–A = −1. A full shoe counts 0. The sum as cards appear is the **running count (RC)**.
- **True count:**

$$\\text{TC} = \\frac{\\text{RC}}{\\text{decks remaining}}$$

  - It is a per-deck surplus of high cards. Estimate the decks left from the discard tray.
- **Why high cards help the player:** more naturals (paid 3–2 to the player, while the dealer's take only 1 unit) and better doubles.
- **Two uses:**
  1. **Bet sizing.** Each +1 TC adds about **0.5%** to the player's edge.
  2. **Playing deviations** (index numbers found by simulation).
- **Insurance:** profitable when tens make up more than 1/3 of the remaining cards.
  - With 14 tens among 24 unseen cards, a 50¢ insurance bet has $E = 1\\cdot\\tfrac{14}{24} - 0.5\\cdot\\tfrac{10}{24} > 0$.
  - In Hi-Lo terms: insure at TC ≥ +3 (6 decks). Aces count −1 too, so the TC is only a proxy for ten-density.

### The Illustrious 18 (Hi-Lo indices)

| Play | TC |
|---|---|
| Insurance | ≥ +3 |
| Stand 16 vs 10 | ≥ 0 |
| Stand 15 vs 10 | ≥ +4 |
| Split 10s vs 5 / vs 6 | ≥ +5 / ≥ +4 |
| Double 10 vs 10 | ≥ +4 |
| Stand 12 vs 3 / vs 2 | ≥ +2 / ≥ +3 |
| Double 11 vs A | ≥ +1 |
| Double 9 vs 2 / vs 7 | ≥ +1 / ≥ +3 |
| Double 10 vs A | ≥ +4 |
| Stand 16 vs 9 | ≥ +5 |
| Hit 13 vs 2 | ≤ −1 |
| Hit 12 vs 4 / vs 5 / vs 6 | ≤ 0 / ≤ −2 / ≤ −1 |
| Hit 13 vs 3 | ≤ −2 |

- **Insurance alone** is worth over a third of the gain from all count-based play changes.

### Fab 4 surrenders
- 14 vs 4 at TC ≥ +3; 15 vs 10 at ≥ 0; 15 vs 9 at ≥ +2; 15 vs A at ≥ +1.
- **Casinos watch who surrenders correctly** — it can flag a counter.

### Effect of removing a card (Griffin's model)

$$y = .14x_1 - .07x_2 - .18x_3$$

- $x_1$: stiffs (12–16) the card makes into 17+. $x_2$: stiffs it busts. $x_3$: 1 for a ten, 4 for an ace.
- **Removing** an A, 9 or 10 hurts the player; an 8 is neutral; any other card helps.

### Aces and Hi-Opt I
- **Hi-Opt I:** 3–6 = +1; A, 2, 7–9 = 0; tens = −1. Keep a **side count of aces**.
- **Ace adjustment:** add 1 per extra ace beyond one per quarter-deck, subtract 1 per missing ace, for betting only.
  - Example: 3 aces among the first 16 cards (about ¼ deck, 1 expected) means 2 too many dealt. Adjusted count −2, TC $= -2/\\tfrac34 = -8/3$: bet the minimum.
- **Thorp's Ultimate Count** (A −9, 2 +5, 3 +6, 4 +8, 5 +11, 6 +6, 7 +4, 8 0, 9 −3, T −7). Too heavy to use, but it shows **the 5 is the most important card**: without 5s the dealer struggles to make 16s into hands.`,
  },
  {
    id: 'b5d', group: G5, title: '5.4–5.6 Blackjack variations, California games, side bets — the numbers', practice: ['bj-65', 'ev', 'bj-natural'],
    md: `### Variations
- **Experto 21:** a counter's dream at first, but its rule changes added 2.32% to the HA.
- **Double Exposure** (Epstein's Zweikartenspiel): both dealer cards are face up, offset by ties losing and naturals paying even money.
  - A suited natural paying 2–1 makes the average natural pay $1\\cdot\\tfrac{15}{16} + 2\\cdot\\tfrac{1}{16} = 1.0625$ to 1, worth about +0.24% vs Strip rules.
- **Jack Jack, Easy Jack, Crown Pontoon:**
  - Crown Pontoon removes four tens per deck, which adds about 2% to the HA. How big must its bonuses be to compensate?
- **Black Jackpot:** "Dealer Never Wins" (it pushes instead), paid for elsewhere in the rules.
- **50-card deck** (aces to 10s in five suits): hitting hard 16 busts 50%, not 61.5%. Ordinary basic strategy hands the casino about 7.5% more (≈ 8% total).
- **Lucky 13s Blackjack:** with 13-valued cards, dealer busts on a ten.

### California games
California requires cards to decide outcomes; often the banker is a player and a collection fee applies.
- **California Blackjack / No-Bust:** e.g. doubling 3♡7♡ vs 9 locks in a loser with probability $119/315 \\approx 37.8\\%$. There is a 1% collection fee, rounded up.
- **California Aces:** jokers count 1/11.
- **LA Blackjack:** 6 decks + 2 jokers per deck = 324 cards; jokers count 2 or 12. Ties at 18 occur ≈ 1.77% of the time; HA ≈ 1.33%, which belongs to the banker.
- **Hawaiian Blackjack:** surrender allowed, but the fee isn't refunded.
- **No-Bust 21st Century Second Chance:** 8 decks + jokers = 424 cards. P(raising 11 to 21 or 22) = 21/53.
- **Hot Action Blackjack.**

### Side bets
- **Field bet:** $E = 1\\cdot\\tfrac{72}{169} + 2\\cdot\\tfrac{2}{169} - \\tfrac{95}{169} = -\\tfrac{19}{169}$, i.e. 11.24%.
- **21 + 3** (your two cards + dealer upcard make a poker hand): P(win) .0867 (1 deck) to .0970 (6 decks).
  - At 9–1: −13.30% (1 deck), −3.03% (6 decks).
  - At 8–1: 21.97% (1 deck), 10.77% (infinite).
- **Lucky Ladies** (two-card 20): 24.94% on the Table 5.24 pay table.
- **Super 31:** settled after the hand.
- **Progressive 21.**
- **Over/Under 13:** Under $E = -.1006$; 10–1 on a related bet gives 8.92%.
- **Red/Black** (colour of the dealer's upcard).
- **Flip Card.**
- **Pick 'Em:** the 18 bet is nearly fair at 0.31%.
- **Spanish 21 Super Bonus:** tens removed puts the player 2% behind before rule bonuses.
- **WINSURE:** a 10% side insurance.
- **Super 4 Progressive.**
- **Destiny 21:** the vendor recommends ≤ 20% of the main bet.

### Rule of thumb from all four games
The house edge is set by the **pay table versus the true odds**. A side bet with a giant top prize nearly always has a double-digit edge.`,
  },
];
