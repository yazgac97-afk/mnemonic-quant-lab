/**
 * Bollman, Mathematics of the Big Four Casino Table Games — the "variations" sections (2.3–2.6, 3.2–3.8,
 * 4.2–4.4, 5.4–5.6) game by game: how each game or bet works, how its probability is computed, and its edge.
 * Paraphrased in English; every figure was recomputed while writing (see tests/bollman-var.test.ts).
 * `after` places each lesson right after the overview lesson of its chapter in bollman.ts.
 */
import type { GLesson } from './bollman';

export interface VLesson extends GLesson { after: string }

const G2 = 'Bollman — roulette';

export const BOLLMAN_VAR: VLesson[] = [
  {
    id: 'v2-3', after: 'b2c', group: G2, title: '2.3 New wheels, game by game', practice: ['ex-roulette', 'rl-ha'],
    md: String.raw`New roulette *games* are rare because a non-standard wheel is expensive; most "new" roulette is new **bets** on a standard wheel. This section looks at the games that did change the wheel.

### Riverboat Roulette (2012)
- 32 of the 36 numbers also carry a **second colour**. The numbers next to the zeros (1, 2, 9, 10, 13, 14, 27, 28) are **white**; the other six colours are blocks of neighbouring numbers ("neighbourhoods"). 25, 26, 35 and 36 have no second colour.
- **White** is a one-spin bet on 8 numbers. The formula payoff is $\frac{36-8}{8} = 3\tfrac12$ to 1, written 7–2, so the HA is the usual 5.26%. Bet an odd amount where the casino has no half-dollar chips and a \$5 bet is paid \$17 instead of \$17.50: the HA rises to **7.37%**.
- A **neighbourhood** bet (the other six colours) is a bet that its colour comes up **before white**; anything else is a push and the bet stays up. Only the $x$ neighbourhood numbers and the 8 whites settle it:

| Colours | $x$ | Payoff | Settling numbers | HA per resolved bet |
|---|---|---|---|---|
| Teal, yellow | 3 | 2–1 | 11 | $2/11 = 18.18\%$ |
| Pink, purple | 4 | 8–5 | 12 | 13.33% |
| Orange, blue | 5 | 7–5 | 13 | 7.69% |

- Teal: $E = 2\cdot\frac{3}{11} - 1\cdot\frac{8}{11} = -\frac{2}{11}$.
- **Per resolved bet vs per spin.** Counting pushes as 0 over all 38 numbers, teal's expectation per spin is $2\cdot\frac{3}{38} - \frac{8}{38} = -\frac{2}{38}$, i.e. **5.26% per spin**.
  - The bet lasts on average $\frac{38}{11} = 3\tfrac{5}{11}$ spins.
  - $3\tfrac{5}{11} \times 5.26\% = 18.18\%$ — the two views agree.
  - Per spin, pink/purple is 4.21% and orange/blue 2.63%: better than an ordinary bet. So which "HA" you quote matters.

### Super 62 Roulette
- 62 pockets: 1–60, 0 and 00. A bet on $n$ numbers pays $\frac{60-n}{n}$ to 1, so for every standard bet $E = -\frac{2}{62} = -\frac{1}{31}$, an HA of **3.23%** — better than an American wheel, because the payoff rises faster than the win chance falls.
- **Digit bets** (a digit appears in the number spun): digits 1–5 appear in 15 numbers (3–1), digit 6 in 7 numbers (7–1), digits 7, 8, 9 and 0 in 6 numbers (9–1).
  - All fit the $\frac{60-n}{n}$ pattern (3.23%) **except 6**: $E = 7\cdot\frac{7}{62} - \frac{55}{62} = -\frac{6}{62}$, HA **9.68%**, three times worse.

### Alphabetic Roulette (Fitzgerald's, Las Vegas)
- 25 pockets: A to X plus one **YZ** pocket, which supplies the edge. Bets on 1, 2, 3, 4, 6 or 12 letters; colour blocks of 4 letters; two custom spaces a casino can label with a word (e.g. TROPICANA's 8 different letters at 2–1).
- $n$ letters pay $\frac{24-n}{n}$ to 1, fair on a 24-pocket wheel, so $E = -\frac{1}{25}$: **4%** on every standard bet.
- **Bonus Box:** a bet that the letter just spun repeats.
  - First repeat pays \$23 (the ordinary 4%).
  - Let it ride: a second repeat pays \$550. $E = 550\cdot\frac{1}{625} - \frac{624}{625} = -\frac{74}{625}$, HA **11.84%**.
  - Ride again: a third repeat pays \$14,400. $E = 14400\cdot\frac{1}{25^3} - \left(1 - \frac{1}{25^3}\right)$, HA **7.83%**.
  - Best Bonus Box strategy: don't make the bet.

### Fast Action Roulette (Marina Bay Sands, 2020)
- A 40-pocket wheel: 1–36 plus 0, 00, **S** (like 000) and the **M** logo (like 0000). With standard payoffs that would be a 10% edge. To offset it, **10 random Bonus numbers** light up on every spin. The layout has 10 rows of 4 numbers. Only four bets exist:
  - **Single number:**
    - Pays 35–1 normally, 40–1 if it is a Bonus number, and 80–1 if all 4 numbers in its row are Bonus numbers (the Super Bonus).
    - The winner is a Bonus number with probability $\frac{10}{40} = \frac14$. Its whole row is Bonus with $p = \binom{36}{6}/\binom{40}{10} = \frac{21}{9139}$.
    - $$E = \left[35\cdot\tfrac34 + 40\left(\tfrac14 - p\right) + 80p\right]\tfrac{1}{40} - \tfrac{39}{40} \approx -0.0665$$
    - HA **6.65%**, between American (5.26%) and Sands (7.69%).
  - **Bonus Win:** the winning number is a Bonus number, at 2–1. $E = 2\cdot\frac14 - \frac34 = -0.25$: HA **25%** (12.5% if it paid 5–2). It is a hidden 10-number bet.
  - **Super Bonus Win:** the winning number is in a Super Bonus row, at 350–1. $E = 351p - 1$: HA **19.35%**.
  - **Scattered Bonus:** one Bonus number in every row, at 700–1. There are $4^{10}$ winning sets, so $P = 4^{10}/\binom{40}{10} \approx \frac{1}{808}$: HA **13.28%**.
- **Designing a split bet (Example 2.10).**
  - Two numbers. Neither is a Bonus number with probability $\frac{29}{52}$, exactly one with $\frac{20}{52}$, both with $\frac{3}{52}$.
  - With payoffs 17–1, $X$ and $Y$: $E = \left[17\cdot\frac{29}{52} + X\frac{20}{52} + Y\frac{3}{52}\right]\frac{2}{40} - \frac{38}{40}$.
  - Keeping the HA between 5.26% and 7.69% needs $830.05 \le 40X + 6Y \le 880.59$.
  - E.g. $X = 18, Y = 22$ gives 6.63%. With $X = 17$ (no bump for one Bonus number), any $26 \le Y \le 33$ works; 30–1 gives 6.25%.

**Takeaway:** to judge a new wheel, use $E = \frac{\text{payoff}\times\text{ways to win} - \text{ways to lose}}{\text{all outcomes}}$ — and be clear whether the edge is quoted per resolved bet or per spin.`,
  },
  {
    id: 'v2-4', after: 'b2c', group: G2, title: '2.4 Electronic roulette games', practice: ['rl-ha', 'binomial'],
    md: String.raw`Electronic versions remove the dealer and the other players — and often quietly change the pay table. Read the payoffs before you play.

### "For 1" vs "to 1"
- A pay table from an electronic American game (Rivers Casino, Des Plaines, Illinois): straight 32 **for** 1, split 16 for 1, street 11 for 1, corner 9 for 1, basket 7 for 1, double street 6 for 1, dozen 3 for 1, even-money 2 for 1.
- "x for 1" includes your stake: 32 for 1 is **31 to 1**, against the live 35–1.
- **Shortcut for "for 1" payoffs:** treat the stake as always gone and add back what is paid. $E = 32\cdot\frac{1}{38} - 1 = -\frac{6}{38}$: HA **15.79%**, triple the live game.
- Split: $16\cdot\frac{2}{38} - 1$, **15.79%**. Street: $11\cdot\frac{3}{38} - 1$, **13.16%**.
- Corner, double street, dozen and even-money keep the live 5.26%; the basket keeps its live 7.89%.

### The Lucky One (Ohio Lottery keno add-on, 2018)
- One number 1–36 drawn every 4 minutes. **No zeros** — so it looks fair until you read the pay table.
- Single number pays 24 for 1, i.e. 23–1 on a 35–1 shot: $E = 24\cdot\frac{1}{36} - 1 = -\frac13$. HA **33.3%**.
- Odd/Even/Low/High pay 1.50 for 1 (50 cents profit per dollar): HA **25%**. Hardly "even money".
- Lotteries take their edge from the pay table, and it is far larger than a casino's.

### Mini Roulette (online)
- 13 pockets: 1–12 plus 0. A bet on $n$ numbers pays $\frac{12-n}{n}$ to 1.
- A la-partage rule: on 0, losing bets lose only half.
  - $$E = \tfrac{12-n}{n}\cdot\tfrac{n}{13} - \tfrac12\cdot\tfrac{1}{13} - \tfrac{12-n}{13} = -\tfrac{1}{26}$$
  - HA **3.85%**, between European and American.
- Without the half refund: $E = -\frac{1}{13}$, HA **7.69%** — too high for a game with no jackpot. A straight bet on 0 cannot use the refund, so it stays at 7.69%.

### 100 To 1 Roulette (online, caesarscasino.com)
- 105 pockets: 1–100 plus five symbols that act as zeros.
- Bets on 1, 2, 3 (two top-row numbers plus a symbol), 4, 5 (all symbols), 10 ("street": a row or column), 15 ("avenue": the symbols plus 1–10), 20 and 50 numbers.
- The formula is $\frac{100-n}{n}$ to 1, giving **4.76%** ($5/105$).
- **Exception 1:** the single number pays 100–1, not 99–1. $E = 100\cdot\frac{1}{105} - \frac{104}{105} = -\frac{4}{105}$: HA **3.81%**. The headline bet is the best bet.
- **Exception 2:** the avenue should pay $\frac{85}{15} = 5\tfrac23$ to 1. Rounded to 11–2 it costs **7.14%**, even though a computer could pay exact fractions.

### Chinese Roulette (Win Systems, 2018)
- A video layout on a standard European wheel, shaped like a figure 8 for luck.
- It fills the one gap in $\frac{36-n}{n}$: a **9-number** bet at 3–1 (5.26%). The nine are three zodiac-animal streets (each also a street bet at 11–1) grouped by element: wood, fire, metal, water.
- **Zero 50/50 protection:** when 0 hits, a card is dealt. An 8 or higher (8 through ace: 7 of the 13 ranks) returns all bets, so a bet not on 0 loses on a zero only $\frac{6}{13}$ of the time.
  - $$E = \tfrac{36-n}{n}\cdot\tfrac{n}{37} - \left(\tfrac{36-n}{37} + \tfrac{1}{37}\cdot\tfrac{6}{13}\right) = -\tfrac{6}{481}$$
  - That is **1.25%** instead of 2.70%.

### Double Bonus Spin Roulette (IGT)
- An American wheel plus a yellow **Bonus pocket** 1.5 pockets wide, so the "wheel" has 39.5 slots. Landing on Bonus gives **two free spins** with every bet kept up.
- Let $Z(n)$ be the winnings in the two bonus spins on an $n$-number bet, with $p = \frac{n}{39.5}$ and $q = 1 - p$:
  - $Z = -1$ with probability $q^2$, $\frac{36-n}{n}$ with $2pq$, and $2\cdot\frac{36-n}{n}$ with $p^2$.
  - $E[Z(n)] = \frac{2844 + 453n - 89n^2}{6241}$, positive only for $n \le 8$.
- Overall:
  - $$E(n) = \tfrac{36-n}{n}\cdot\tfrac{n}{39.5} - \tfrac{38-n}{39.5} + E[Z(n)]\cdot\tfrac{1.5}{39.5} = \tfrac{-16432 + 1359n - 267n^2}{493039}$$

| $n$ | 1 | 2 | 3 | 4 | 6 | 12 | 18 |
|---|---|---|---|---|---|---|---|
| HA | 3.11% | 3.00% | 2.99% | 3.10% | 3.63% | 7.82% | 15.92% |

- Inside bets are about 3%; dozens and even-money bets are punished.
- **Yellow bets** pay 12–1 (straight yellow), 6–1 (yellow plus one zero) or 4–1 (yellow plus both zeros); in a bonus round wins are ×10 if one spin wins and ×100 if both win.
  - Straight yellow, with $p = \frac{1.5}{39.5}$: $E = \left(12q^2 + 120\cdot2pq + 1200p^2\right)p - q \approx -0.1416$, so **14.16%**.
  - Split yellow with 00: a 00 pays 6–1 but does not start a bonus round. $E = p\left[6q^2 + 120(p+r)q + 600(p+r)^2\right] - q + 6r \approx -0.2235$, where $q = \frac{37}{39.5}$ and $r = \frac{1}{39.5}$.

### Lightning Launch Roulette (Scientific Games, 2018)
- A video game for four players, each with a coloured ball. The \$1 **Bonus bet** is a single number judged on all 4 balls: 1 ball pays 5 for 1, 2 balls 75 for 1, 3 balls 1000 for 1, 4 balls 10,000 for 1.
- The number of balls on your number is binomial, $X \sim B\!\left(4, \frac{1}{38}\right)$, so $P(\text{win}) = 1 - \left(\frac{37}{38}\right)^4 \approx 10.1\%$.
- $$E = 10000\,B(4) + 1000\,B(3) + 75\,B(2) + 5\,B(1) - 1 \approx -0.1429$$
- HA **14.29%**. Catching one ball pays only 4–1 on what is a 35–1 shot per ball.`,
  },
  {
    id: 'v2-5', after: 'b2c', group: G2, title: '2.5 Roulette with cards (California, Oklahoma)', practice: ['ex-roulette', 'poker-hands'],
    md: String.raw`California law forbids dice or a ball as the **sole** device deciding a bet, and tribal casinos there follow it. Oklahoma's 2004 compact also excluded craps and roulette until a 2018 change. Designers responded by deciding roulette with **cards**, keeping the American odds.

### Straight substitutions
- **Mystery Card Roulette** (INAG): 38 marked cards are shuffled into 38 slots of a card rack that spins like a wheel; a pointer picks the winning card.
- **Spinette** (Firelake Grand, Shawnee OK): 38 playing cards — 9 in each suit plus two green jokers. You bet on cards, groups of cards, or a whole **suit** (9 cards, 3–1, like Chinese roulette's element bets).
- **Card-Based Roulette** (Riverwind, Norman OK): three cards are dealt from 38; the middle card is scanned and a video wheel shows the result.
- All of these simply reproduce American roulette's 5.26%.

### Richer Roulette (Valley View Casino, California)
- A three-ring "double action" wheel: an outer ring of 38 blank sectors, a middle ring holding the 38 number tiles face down, and an inner ring with **2 hearts and 4 spades** among 38 spaces.
- The **Richer Bonus** on one number wins if your number comes up *and* lines up with a suit symbol. A heart pays \$300 (1 chance in 3 of a symbol) and a spade \$100.
- $P(\text{lose}) = \frac{37}{38} + \frac{1}{38}\cdot\frac{32}{38} = \frac{719}{722}$. The \$100 win has probability $\frac{2}{722}$ and the \$300 win $\frac{1}{722}$.
- $E = 100\cdot\frac{2}{722} + 300\cdot\frac{1}{722} - \frac{719}{722} \approx -0.3033$: **30.3%**, among the worst bets on any table.

### Triple Flop Roulette (Orchid Casino, Aruba, 2018)
- 38 cards: 6s through aces (36) plus **two jokers**. The first card settles ordinary roulette bets (the jokers act as 0 and 00, standard payoffs). Two more cards are then drawn to make a **3-card poker hand**; there a joker is wild and takes whatever value makes the best hand.
- **Covering a suit:** three street bets (6–8, 9–J, Q–A) at \$1 each. Win \$9 on 9 cards, lose \$3 on 29: $E = -\frac{6}{38}$ on \$3, the familiar 5.26%.
- **Poker bets:**
  - Pair 2–1 (aces 5–1); straight 7–1; flush 11–1; straight flush 40–1; three of a kind 50–1.
  - Royal Jackpot: diamond royal 1000–1, other natural royals 250–1, jokered royal 100–1.
  - Straight flushes also pay the straight and flush bets, but trips do **not** pay the pair bet.
  - A♡ 7♢ joker is a pair of **aces** (5–1). A♣ 8♣ joker is a **flush** (joker = K♣).
- **Pair bet.** $\binom{38}{3} = 8436$ hands. Hands with both jokers become straight or royal flushes, so they never count as a pair.
  - Natural pairs, 6s to kings: $8\cdot\binom42\cdot32 = 1536$.
  - Natural aces: $6\cdot32 = 192$.
  - Jokered pairs: a joker pairs with your *highest* card, and only if it cannot make a straight or flush. So there are no jokered 6s, 7s or 8s. A jokered pair of 9s needs a 6 of another suit (3 ways), 10s have 6 ways, J 9, Q 12, K 15. Total $2\cdot4\cdot45 = 360$.
  - Jokered aces: $2\cdot4\cdot18 = 144$.
  - $$E = 2\cdot\tfrac{1536+360}{8436} + 5\cdot\tfrac{192+144}{8436} - \tfrac{6204}{8436} \approx -0.0868$$
  - **8.68%** — worse than the roulette bets.
- **Flush bet:** $4\binom93 = 336$ natural flushes, $2\cdot4\binom92 = 288$ with one joker, 36 with two jokers. $P = \frac{660}{8436} \approx 0.0782$, so at 11–1 the HA is **6.12%**.
- **Royal Jackpot:** 4 natural royals and 36 jokered ones (24 with one joker, 12 with two).
  - $E = \frac{1000 + 3\cdot250 + 36\cdot100}{8436} - \frac{8396}{8436} \approx -0.361$: **36.1%**.
  - Fixes: pay 1000–1 on every natural royal → 9.44%. A "suit of the day" at 1500–1 with the rest at 1000–1 → 3.51%. Jokered royals at 150–1 → 14.77%, but at 200–1 the *player* gets a 6.57% edge.

### Pala Roulette (Pala Casino, California)
- A wheel with 12 red, 12 white, 12 blue and 2 green pockets. Four face-down cards are dealt, one per colour, from a 38-card deck of roulette numbers; the pocket's colour picks which card is turned. Every bet keeps American odds.
- **Super Green Bet:** the ball lands green **and** the card is 0 or 00, at 275–1. The two events are independent, so $P = \left(\frac{2}{38}\right)^2 = \frac{1}{361}$ and the HA is **23.55%**.
- To bring it down to the usual $\frac{1}{19}$: $\frac{x - 360}{361} = -\frac{1}{19}$ gives $x = 341$ to 1.

### Oklahoma after 2018: a flat per-spin fee
- Ball and dice games became legal, but card-room custom carried over: a **\$1 ante per spin** on top of a \$5 minimum bet.
- \$5 on an even-money bet: $E = 5\cdot\frac{18}{38} - 5\cdot\frac{20}{38} - 1 = -\frac{48}{38}$, so HA $= \frac{48}{190} = $ **25.26%**.
- On an \$N bet: $E(N) = \frac{-2N - 38}{38}$, so $\text{HA} = \frac{1}{19} + \frac{1}{N}$. It falls as the bet grows: **6.26%** on \$100.
- Every bet except the basket behaves the same (a \$5 straight-up bet is also 25.26%). A \$5 basket bet costs **27.89%**.
- A fixed fee is a tax on small bettors.

### Joker Seven (English cruise ships, 1960s)
- 7-card hands from a 54-card deck (2 jokers), shuffled every hand. Bets are on colours, pairs and "prials" (three of a kind). Jokers have no colour or rank, except that two jokers together count as a pair.
- **No Pair** and **Two Pairs** both pay 3–1. Which is likelier?
  - No pair: $\frac{\binom{13}{7}4^7 + 2\binom{13}{6}4^6}{\binom{54}{7}} \approx 0.2381$.
  - Two pairs (four of a kind counts as two pairs): 8 configurations, each split by number of jokers. The main one, AABBCDE, is 0.2015 on its own, and the total is **0.2265**.
- HA: No Pair **4.75%**, Two Pairs **9.40%**. A small gap in probability nearly doubles the edge.`,
  },
  {
    id: 'v2-6', after: 'b2c', group: G2, title: '2.6 Roulette side bets, one by one', practice: ['ex-roulette', 'binomial'],
    md: String.raw`A **side bet** is a separate wager attached to an existing game. Designers like them because the main game is already in the casino. Casinos like them because most carry far higher edges: \$100 at 0.5% and \$2 at 25% both earn the casino 50 cents. **Progressive** jackpots start from a seed and grow by a slice of every bet until hit.

For comparison: blackjack's main bet is 0.5–5% (its Lucky Ladies side bet 24.94%). Baccarat Player is 1.36% and Banker 1.17%. Craps Pass is 1.41% (the Field 5.56%, All Tall/Small 7.76%). American roulette is 5.26% (Colors 4.34%, WINGO 3.78%).

### Newar bets (Golden Nugget, London, 1965–2014)
- On a European wheel: red-even numbers, or black-odd numbers, at 3–1. A zero pays 2–1.
- 8 winning numbers plus the zero: $E = 3\cdot\frac{8}{37} + 2\cdot\frac{1}{37} - \frac{28}{37} = -\frac{2}{37}$, so **5.41%**. Twice the 2.70% of a normal European bet.

### Prime Time
- The wheel has 11 primes: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31. The bet is on the **length of a run** of prime spins: 1 → 1–1, 2 → 3–1, 3 → 6–1, 4 → 10–1, 5 → 20–1, 6 → 50–1, 7 → 299–1.
- One prime at 1–1 is worse than a dozen (12 numbers at 2–1).
- $P(\text{exactly } k) = \left(\frac{11}{38}\right)^k\frac{27}{38}$ for $k \le 6$, and $P(7) = \left(\frac{11}{38}\right)^7 \approx \frac{1}{5871}$ (the bet stops at 7).
- $E = \sum_k A(k)P(k) - \frac{27}{38} \approx -0.0722$: **7.22%**.

### WINGO (Stanley Roberts, 1990)
- After *winning* an even-money bet, shout "WINGO!": the bet climbs a 5-rung ladder instead of being paid. It must win 5 more spins of that even-money choice; zeros are standoffs (no move). Reaching the top pays \$64 on \$1, and once on the ladder the bet cannot be withdrawn.
- $p = \frac{18}{38}\left(\frac12\right)^5 = \frac{18}{1216}$; $E = 65p - 1 \approx -0.0378$: **3.78%**, *better* than the 5.26% of the base bet.
- The ladder pays true odds — and the zeros don't hurt once you are on it.

### Colors (Orleans, Las Vegas, 2008)
- Your colour three spins running pays 8–1. $P = \left(\frac{18}{38}\right)^3 = \frac{729}{6859} \approx 0.1063$; $E = -\frac{298}{6859}$: **4.34%**, the best bet on the American table.
- On a European wheel $P = \left(\frac{18}{37}\right)^3$ and $E = +\frac{1835}{50653} \approx +3.6\%$: a **player** edge. A casino offering this has made a mistake — sit down.

### Roulette Rage (UK, Mississippi)
- Open only right after the colour changes (a zero ends a run but does not open betting). It pays on the length of the new colour's run: 4 → 5–1, 5 → 8–1, 6 → 15–1, 7 → 20–1, 8 → 40–1, 9 → 60–1, 10 → 100–1, 11 → 200–1, 12 → 400–1, 13 → 1000–1, 14 → 2000–1.
- European wheel: each spin extends the run with $\frac{18}{37}$. A run of 4+ is $\left(\frac{18}{37}\right)^4 \approx 0.056$, about 1 in 18.
- Minimum table: **17.00%**. Adding even money on a run of 3 brings it to 5.18%. The alternative approved table (6, 10, 20, 30–1 for 4–7) gives **4.61%**.

### Pro-Aggressive Roulette (patented 2004)
- A progressive bet made **every spin**.
  - **Small jackpot:** three consecutive spins form a line of three on the layout — row, column or diagonal, in any order.
  - **Large jackpot:** the "V" of 0, 00 and 2.
  - A sequence ends as soon as a spin cannot extend a possible line; a new one starts from that number.
- Large: $\frac{3}{38}\cdot\frac{2}{38}\cdot\frac{1}{38} = \frac{6}{54872} \approx \frac{1}{9145}$.
- Small, starting from a **corner** like 34: only 6 second numbers keep a line alive, then exactly 1 third number. $P = \frac{1}{38}\cdot\frac{6}{38}\cdot\frac{1}{38}$, the same as the V.
- From a **central** number like 17: 6 lines pass through it, so 10 second numbers work. Eight of them leave 1 completing number and two (14, 20) leave 2: $P = \frac{8 + 4}{54872}$, double the corner.
- Summed over all 36 starting numbers: about **0.0067 (1 in 149)**.

### Rainbow Bet (INAG, 2015 — replaced Riverboat Roulette)
- Each row of three numbers gets a ring colour: 8 distinct colours of 3 numbers each, plus four **white** rows.
- The bet: 3 or more **different** colours in a row, before a white or green (14 of 38 numbers) or a repeated colour. Payoffs are "for 1": 3 → 2, 4 → 5, 5 → 10, 6 → 25, 7 → 200, 8 → 1000.
- Exactly 3 colours: $\frac{24}{38}\cdot\frac{21}{38}\cdot\frac{18}{38}\cdot\frac{9 + 14}{38} \approx 0.1001$. In general each new colour removes 3 numbers from the pool and adds 3 to the "stop" set.

| Colours | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| P | .3684 | .2825 | .1837 | .1001 | .0447 | .0157 | .0041 | .00071 | .00006 |

- $E = \sum \text{payoff}\cdot P - 1 = -0.1137$: **11.37%**, more than twice a standard bet.
- **Alternative table:** pays only for 6, 7 and 8 colours (50, 500, 2000 for 1). Bollman's worked line uses **5000** for the top prize and gets $-0.1353$. With the 2000 printed in his table the edge is actually **31.8%**, so the text and its table disagree.

### Roulette Royale (online, European) — a *mandatory* side bet
- Every spin you must also bet \$1 that the number repeats. A run of 2 pays \$15, 3 pays \$200, 4 pays \$3000, and 5 in a row wins the progressive (probability $\frac{1}{37^4} = \frac{1}{1874161}$).
- With a \$40,000 jackpot: $E = \frac{15}{37} + \frac{200}{37^2} + \frac{3000}{37^3} + \frac{40000}{37^4} - \frac{36}{37} \approx -0.341$.
- Added to a \$1 even-money bet: $-0.0270 - 0.341 = -0.368$ on \$2 wagered, an HA of **18.4%**.
- It turns positive only when $\frac{J}{37^4} > 0.3622$, i.e. a jackpot of at least **\$678,913** per player sharing the run.

### Lucky Ball (electronic display, European wheel)
- Four random numbers are assigned to red, green, blue and yellow; one colour is chosen for a bonus. Your coloured number pays $A$ to 1, or $B$ to 1 if its colour is the bonus colour (probability ¼):

| Colour | Red | Green | Blue | Yellow |
|---|---|---|---|---|
| A / B | 6 / 120 | 12 / 100 | 20 / 75 | 25 / 60 |

- $E = \left(\frac34A + \frac14B\right)\frac{1}{37} - \frac{36}{37} = \frac{3A + B - 144}{148}$. Every colour has $3A + B < 144$.
- Best is red, **4.05%** — still worse than a plain straight-up bet (2.70%).

### Touchdown Roulette (Interblock, Borgata, 2013)
- A \$1–5 side bet. A 0 or 00 starts a "football game": the next 4 spins move the ball from midfield toward the colour spun.
  - Yardage: 1–10 → 3 yd, 11–20 → 5, 21–30 → 10, 31–36 → 15, zeros → 0.
  - Payoffs by finishing yard line: touchdown 500–1; 1–10 → 250–1; 11–20 → 75–1; 21–30 → 50–1; 31–40 → 25–1; 41–49 → 10–1; midfield 5–1 to both sides; the losing team gets even money.
  - Example: 36R, 4B, 26B, 23R ends on Red's 38 → Red pays 25–1.
- Any non-zero first spin loses: $\frac{18}{19}$. (On a European wheel the game also starts on a repeat of the last number: lose $\frac{35}{37}$.)
- A touchdown needs all 4 spins in one colour: four 15s; three 15s plus a 5 or 10; or two 15s and two 10s. $P = \frac{81 + 1080 + 1350}{38^4} = \frac{2511}{2085136} \approx \frac{1}{830}$ per colour, worth about 3.2 cents of the \$1.
- Full computer enumeration: HA **9.00%**, the worst bet on its menu. The average payout once a game starts is \$16.29.

### Roul 8 (Grand Casino Brussels) — wheel plus three dice
- Each die has an ∞ on one face. Payoffs (for 1):
  - When the ball lands on 8: 888 for 3 ∞, 88 for 2, 8 for 1, 4 for none.
  - Otherwise: 88 for 3 ∞, 2 for 2, nothing for 1 or none.
- $P(\text{nothing}) = \frac{36}{37}\left[\left(\frac56\right)^3 + 3\left(\frac56\right)^2\frac16\right] = \frac{100}{111} \approx 0.90$. The top prize ($\frac{1}{7992}$) is worth 11.1 cents.
- HA **5.46%** European, **6.51%** American: unusually reasonable for a side bet.

### Jackpot Streets Double Six — street bet plus 2d6
- Your street hits with no 6 → 5–1. Hits with one 6 → 17–1. Hits with double 6 → 90–1.
- $E = \frac{3}{37}\left(5\cdot\frac{25}{36} + 17\cdot\frac{10}{36} + 90\cdot\frac{1}{36}\right) - \frac{34}{37}$: **5.18%** European (vs 2.70%), **7.68%** American (vs 5.26%).

### Flush Roulette (Stephen Au-Yeung)
- Two suits are drawn independently (special 12-sided dice, cards or balls). A **Flush Bet** is a number plus a suit. If the number hits it pays 17–1 with no suit matched, 50–1 with one match, 100–1 with two.
- The average winning payoff is $17\cdot\frac{9}{16} + 50\cdot\frac{6}{16} + 100\cdot\frac{1}{16} = 34\tfrac{9}{16}$, just under 35, so **3.89%**. Paying 51–1 and 101–1 restores 2.70%.

**Takeaway:** a side bet is fair only when its payoffs match its probabilities. Multi-spin bets multiply probabilities, and the more steps, the more room for an edge to hide.`,
  },
];
