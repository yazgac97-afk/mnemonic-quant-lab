/**
 * Bollman, Mathematics of the Big Four Casino Table Games — the "variations" sections (2.3–2.6, 3.2–3.8,
 * 4.2–4.4, 5.4–5.6) game by game: how each game or bet works, how its probability is computed, and its edge.
 * Paraphrased in English; every figure was recomputed while writing (see tests/bollman-var.test.ts).
 * `after` places each lesson right after the overview lesson of its chapter in bollman.ts.
 */
import type { GLesson } from './bollman';

export interface VLesson extends GLesson { after: string }

const G2 = 'Bollman — roulette';
const G3 = 'Bollman — craps';
const G4 = 'Bollman — baccarat';
const G5 = 'Bollman — blackjack';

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
  {
    id: 'v3-2', after: 'b3b', group: G3, title: '3.2 Hazard — the ancestor of craps', practice: ['cr-point', 'cr-pass'],
    md: String.raw`In hazard the **shooter** plays against **faders**, who put up a stake that the shooter matches.

### Rules
1. **The main (the faders' point).** The shooter rolls until he gets 5, 6, 7, 8 or 9 — no instant wins or losses yet, and 7 *can* be a point.
2. **The chance (the shooter's point).** He rolls again. A total of 4–10 other than the main becomes the chance. Some rolls settle the game at once:
   - Repeating the main wins.
   - 11 wins against a main of 7; 12 wins against a main of 6 or 8.
   - 2 or 3 (a **crab**) always loses.
   - 11 loses against a main of 5, 6, 8 or 9; 12 loses against a main of 5, 7 or 9.
3. **The race.** Once a chance is set, he rolls until the chance (he wins) or the main (he loses) appears.

Examples: first roll 7 makes 7 the main, and a second 7 wins. A first roll of 3 is ignored for the main. A main of 6 followed by an 11 loses.

### How fair is it?
- The main is 5–9 with probabilities $\frac{4}{24}, \frac{5}{24}, \frac{6}{24}, \frac{5}{24}, \frac{4}{24}$ (only those totals count).
- For a main $m$ and chance $k$, the race is won with probability $\frac{\text{ways}(k)}{\text{ways}(k) + \text{ways}(m)}$. With main 5 and chance 4: $\frac{3}{3+4} = .4286$.
- Main 5: crabs, 11 and 12 lose immediately ($\frac{6}{36}$), a second 5 wins ($\frac{4}{36}$), and everything else races. Given main 5, the shooter wins **.4924**.
- Over all mains the shooter wins **.4908**, so the faders' edge is **1.84%**.
- Bollman's rule of thumb: the more complicated the rules, the closer to even the game.
- Make a chance of 12 an automatic win against a main of 5 or 9 and the game is almost dead even: shooter's edge **0.02%**.
- If the shooter may **choose** the main, 7 is best: he wins 49.29%, so the faders keep **1.41%**, exactly the Pass line's edge. That is how hazard turned into craps.
- Once main and chance are set, bystanders bet on which comes first **at true odds**: main 6 against chance 9 pays 5–4 on the 9 ($P = \frac{4}{9}$). This is likely the origin of craps' **free odds**.`,
  },
  {
    id: 'v3-3', after: 'b3b', group: G3, title: '3.3 Street craps and the hustler’s propositions', practice: ['ex-craps', 'cr-prop'],
    md: String.raw`Street craps uses the same rolls as casino craps, but every bet is between players. The shooter offers a Pass-line stake; others **fade** him up to that amount.

**The big rule difference:** on the come-out, 12 is **not barred**, so it loses for the shooter like 2 and 3. That gives the fader (the "wrong" bettor) a **1.41%** edge over the shooter.

### Even-money rule
- If an even-money bet wins with probability $p$, then $E = 2p - 1$ and the edge against you is $1 - 2p$.

### One-roll propositions
- **"Hustler's hardway":** even money that neither die shows a 1 or 2. On one die that's $\frac23$, but with two dice it is $\left(\frac23\right)^2 = \frac49$. Edge **11.11%**.
- **"No 5, 6, 7 or 8 next roll"** is a Field bet without the 2 and 12 bonuses: $1 - 2\cdot\frac{16}{36} = \frac19$, edge **11.11%** (the casino Field with bonuses is 5.56% or 2.78%).

### Two-roll propositions
- **"A 6 or 8 in the next two rolls"** at even money: $\frac{10}{36} + \frac{26}{36}\cdot\frac{10}{36} = \frac{155}{324} \approx .4784$, so the hustler has **4.32%**.
- **"No 6 or 7 in two rolls"** at even money: $\left(\frac{25}{36}\right)^2 = \frac{625}{1296} \approx .4823$, hustler **3.55%**. Switching sides doesn't rescue the sucker.

### Three-roll propositions
- **"A 2, 3, 11 or 12 within three rolls":** the hustler bets it won't happen, $\left(\frac56\right)^3 = \frac{125}{216}$. His edge is $\frac{34}{216} =$ **15.74%**.
- Over **four** rolls the "won't" side drops to $\frac{625}{1296} < \frac12$. The hustler then offers the *other* side and keeps **3.56%**.

### Open-ended bets
- **4 or 10 before 7:** 6 ways vs 6 ways — fair.
- **3 or 10 before 7:** 5 ways vs 6, an edge of **9.09%**.
- **Hard 6** in a casino pays 9–1 (9.09%). A hustler offering $X$ to 1 gives the taker $E = \frac{X - 10}{11}$:

| X to 1 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|
| Hustler's edge | 45.45% | 36.36% | 27.27% | 18.18% | 9.09% | 0 |

- **First roll barred:** the hustler offers true odds, 2–1 that a 10 comes before a 7, but the next roll doesn't count if it helps you.
  - He wins with $\frac{6}{36} + \frac{30}{36}\cdot\frac23 = \frac{13}{18}$.
  - His expectation is $\frac{13}{18} - 2\cdot\frac{5}{18} = \frac16$, an edge of **16.67%**.
- Hustlers move from game to game and don't need repeat customers, so they set odds far worse than any casino could.`,
  },
  {
    id: 'v3-4', after: 'b3b', group: G3, title: '3.4 Crooked dice — loads, missouts, tops and shapes', practice: ['ex-craps', 'dice-sum'],
    md: String.raw`Legitimate casinos don't cheat: they earn their edge from the pay table and would lose their licence. Casino dice are also transparent with flush pips, and players handle them. Crooked dice belong to **street** games.

### Inside work: loaded dice
- Weights are hidden under drilled-out pips of opaque dice; gold or platinum discs are dense enough.
- **Loading the 6** makes the die favour 1, the opposite face. Suppose $P(1) = \frac14$, $P(6) = \frac{1}{12}$ and the other faces $\frac16$ each.
- With two such dice: $P(2) = \frac{1}{16}$, $P(7) = \frac{11}{72}$, $P(12) = \frac{1}{144}$; low totals become likelier.
  - **Aces** at casino odds 30–1: $E = 30\cdot\frac{1}{16} - \frac{15}{16} = +\frac{15}{16}$, a **93.75%** player edge — and an obvious one.
  - A subtler play: since a 6 now beats a 7 ($\frac{1}{6}$ vs $\frac{11}{72}$), $P(6 \text{ before } 7) = \frac{12}{23}$. A bet on the 6 at 7–6 earns **13.04%** (4.35% even at even money). The hustler looks for players who want to bet *against* the 6.
  - Any 7 worsens from 16.67% to **23.61%**. Offering 120–1 against boxcars ($P = \frac{1}{144}$) still leaves the hustler about **16%**. At 40–1 it's about 71.5% (Bollman prints 72.5%).
- **Missouts:** corner loads favour the faces away from the loaded corner. One die favours 1, 2, 3 and the other 1, 4, 5, each favoured face $\frac29$, the rest $\frac19$. Together they roll more 7s: $P(7) = \frac{14}{81}$ instead of $\frac{1}{6}$.
  - Aces: $P(2) = \frac{4}{81}$, so a 30–1 bet carries a **53.09%** player edge.
  - **Pass line:** come-out wins are $\frac{17}{81}$. The points are set with probabilities $\frac{8}{81}, \frac{10}{81}, \frac{13}{81}, \frac{10}{81}, \frac{7}{81}, \frac{5}{81}$ (4–10) and made with $\frac{8}{22}, \frac{10}{24}, \frac{13}{27}, \frac{10}{24}, \frac{7}{21}, \frac{5}{19}$.
  - Total pass win **.4710**: the Don't side gains **5.80%**.

### Outside work: mis-spotted dice
- **Tops** carry three numbers, each on opposite faces, so no viewer ever sees the repeat.
  - **1–3–5 Tops** roll only even totals. You can't seven out, and the shooter loses only on a come-out 2. A right bettor has a **77.8%** edge. **2–4–6 Tops** are the same, but lose on a come-out 12.
  - One 1–3–5 Top with one fair die: 12 is impossible, so offering 33–1 against boxcars is free money. An even-money bet that 8 comes before 6 earns the hustler $\frac{6}{36} - \frac{4}{36} = \frac{1}{18}$ (**5.56%**).
  - A 2–4–6 Top with a 1–4–5 Top: no 2, no 12, and every 8 is a **hard** 8 (4–4), so "easy 8 before hard 8" can't win.
  - **The Riviera crew** (described in John Soares, *Loaded Dice*): they bought used dice, copied the casino logo onto **4–5–6 Tops**, and palmed them in while partners bet the Field. The rolls are 8 to 12 only, so the Field loses only on an 8 and a 12 comes $\frac19$ of the time. $E = \frac79 + 2\cdot\frac19 - \frac19 = \frac89$: **88.9%**, or 100% where 12 pays 3–1. They switched back after a few rolls.
- **One changed face:** a die with its 2 replaced by a second 5, rolled with a fair die, makes 9, 10 and 11 likelier. A \$5 place bet on 10 has $P(10 \text{ before } 7) = \frac{4}{10}$, so $E = 9\cdot0.4 - 5\cdot0.6 = +\$0.60$, a **12%** player edge.
- Casinos now keep a mirror along the table so dealers can see five faces of each die.

### Shapes: shaved dice
- Shave thickness $s$ off the 1 and 6 faces of a ¾-inch die. Those faces keep area $A = \frac{9}{16}$; the four sides shrink to $B = \frac34\left(\frac34 - 2s\right)$.
- With probability proportional to area:
  - $$p = P(1) = P(6) = \frac{3}{18 - 32s}, \qquad q = \frac{3 - 8s}{18 - 32s}$$
  - $s = .004$ gives $p = .1679$, $q = .1661$; $s = .04$ gives $p = .1794$, $q = .1603$.
- Totals: $P(2) = P(12) = p^2$, $P(3) = P(11) = 2pq$, $P(4) = 2pq + q^2$, $P(5) = 2pq + 2q^2$, $P(6) = 2pq + 3q^2$, $P(7) = 2p^2 + 4q^2$. The mean stays 7.
- More 2, 3, 7, 11 and 12 means more decisions on the come-out. At $s = .04$ a come-out win is .2247 (fair: .2222), and in street craps (12 not barred) the Don't's come-out wins rise from .0833 to .1219.
- **Book note:** recomputing the whole Pass bet from these formulas gives $P(\text{Pass}) = .4860$ at $s = .04$ and $.4923$ at $s = .004$, so the wrong bettor's edge is **2.80%** and **1.54%**. Bollman prints .4896 (2.07%) and 1.48%. Either way the hustler always bets *against* the shooter and trades a small edge for a long life at the game.`,
  },
  {
    id: 'v3-5', after: 'b3b', group: G3, title: '3.5 Controlled shooting — what it would take', practice: ['cr-place', 'binomial'],
    md: String.raw`Casino profits assume real dice follow the theory, e.g. $P(7) = \frac16$. **Controlled shooting** ("rhythmic rolling") claims to tilt that.

### The sets
- **Hardway set:** the dice are held together with matching numbers along the long faces and tossed with backspin so they rotate as one unit. In the ideal case only faces 2–5 can land (¼ each), the 1 and 6 never.
  - That makes 7 likelier ($\frac14$) if the dice rotate independently. But hardways become very likely: totals 4 to 10 with probabilities .0625, .125, .1875, .25, .1875, .125, .0625.
  - Perfect control gives a hard 4 or 10 (paying 8 for 1) $E = 7\cdot\frac15 - \frac45 = +\frac35$, a **60%** shooter edge.
  - The real power of the set comes when the dice do *not* rotate independently. A quarter-turn slip gives 5, 6, 8 or 9.
- **3V set:** the two 3s form a V on top, with 6 and 8 on the long faces — another anti-7 set that is quick to arrange.
- **All-sevens set:** each long face pair sums to 7, landing ideally on 5–2 or 4–3. It is used on the come-out, where 7 wins; a double pitch turns up hardways instead.

### How little control is enough?
- Suppose $P(7)$ drops to $\frac17$ while $P(6)$ stays $\frac{5}{36}$. A place bet on 6 wins with $P = \frac{5/36}{1 - q} = \frac{35}{71}$, where $q = 1 - \frac17 - \frac{5}{36}$.
  - At 7–6: $E = 7\cdot\frac{35}{71} - 6\cdot\frac{36}{71} = \frac{29}{71}$ on \$6, a **6.81%** player edge (same for the 8).
- Break-even: set $E = 0$ and solve; $P(7) = \frac{35}{216}$ suffices. That is one 7 in **6.17** rolls instead of 1 in 6 — a shift of $\frac{1}{216}$.
- In the other direction, Any 7 (4–1) needs $5p - 1 > 0$, i.e. $P(7) > \frac15$. Overcoming a 16.67% edge is far harder than a 1.52% one.

### Would you even notice?
- In 600 rolls the number of 7s is binomial: mean 100, $\sigma = \sqrt{600\cdot\frac16\cdot\frac56} \approx 9.13$.
- About 95% of honest sessions show 82–118 sevens; outside that is "significant".
- But an advantage needs only about 97 sevens in 600 (1 in 6.17) — well inside the normal range. A profitable edge can be statistically invisible.
- Whether anyone can do this reliably under casino rules (the dice must hit the far wall) is disputed, and it can't be simulated easily the way blackjack can. Casinos bar card counters far more often than "dice setters".`,
  },
  {
    id: 'v3-6', after: 'b3b', group: G3, title: '3.6 Craps variations — crapless, Turn & Burn, Pentagon, Spider, Devil Dice', practice: ['ex-craps', 'cr-pass', 'cr-odds'],
    md: String.raw`### Crapless Craps (Bob Stupak, Vegas World; now the Strat and the Plaza)
- On the come-out, **2, 3, 11 and 12 become points** instead of deciding the bet. Don't Pass is not offered.
- It looks generous: four losing rolls (1-1, 1-2, 2-1, 6-6) become points. But only two winning rolls (5-6, 6-5) become points — and a point of 11 is made just ¼ of the time.

| Point | P(rolled) | P(made) | P(win via it) |
|---|---|---|---|
| 2 or 12 | 1/36 | 1/7 | 1/252 |
| 3 or 11 | 2/36 | 2/8 | 1/72 |
| 4 or 10 | 3/36 | 3/9 | 1/36 |
| 5 or 9 | 4/36 | 4/10 | 2/45 |
| 6 or 8 | 5/36 | 5/11 | 25/396 |

- $P(\text{Pass}) = \frac16 + 2\left(\frac{1}{252} + \frac{1}{72} + \frac{1}{36} + \frac{2}{45} + \frac{25}{396}\right) = \frac{6557}{13860} \approx .4730$, an HA of **5.39%** — about American roulette.
- **Free odds** pay true odds. On 2 or 12 that is 6–1 (1 way against 6); on 3 or 11, 3–1.
  - The Strat allows **10× odds**. A \$5 pass bet plus \$50 odds:
  - $$E = 5\cdot\tfrac{6}{36} + 305\cdot\tfrac{2}{252} + 155\cdot\tfrac{2}{72} + 105\cdot\tfrac{2}{36} + 80\cdot\tfrac{4}{45} + 65\cdot\tfrac{50}{396} - 55\cdot\tfrac{7303}{13860} \approx -0.269$$
  - That is only **0.489%** of the \$55 at risk.
- **Craps Free Craps** (Hollywood Casino, Columbus OH) also offers **Put** bets: choose any point and play from there, at even money.
  - Put on 6 or 8 wins $\frac{5}{11}$: **9.09%**. Put on 2 or 12 wins $\frac17$: **71.4%**.
  - Backing \$1 with \$5 odds only gets it to 11.9%. With 100× odds, $E = 601\cdot\frac17 - 101\cdot\frac67 = -\frac57$, or **0.707%** — but a long string of \$101 losses is likely along the way.
  - Rule: never Put without big odds, and avoid rare points.
- **Buy** the 2 instead: true odds 6–1 less 5% commission on the win. $E = 5.7\cdot\frac17 - \frac67 = -\frac{0.3}{7}$, so **4.29%**. Buying the 8 pays 6–5 less 5%, i.e. 1.14–1: $E = -\frac{0.3}{11}$, so **2.73%**.
- Bets that don't involve the come-out (e.g. Place 5) are unchanged.

### Turn & Burn Craps (River Rock, Geyserville CA)
- Computer dice, and **every bet is one roll** — no Pass or Come — but payoffs are raised to compensate.
  - Any Seven pays 4½–1: 16.67% → **8.33%**.
  - The Field (2, 3, 4, 10, 11, 12) pays 2–1 on 2 and 3–1 on 12: 8.33% → **2.78%**.

| Bet | Craps payoff / HA | Turn & Burn payoff / HA |
|---|---|---|
| 2 or 12 | 30–1 / 13.89% | 33–1 / 8.33% |
| 3 or 11 | 15–1 / 11.11% | 16–1 / 5.56% |
| Any Craps | 7–1 / 11.11% | 7½–1 / 5.56% |
| Hop (a named double) | 30–1 / 13.89% | 33–1 / 5.56% |
| Turn (a named non-double) | 15–1 / 11.11% | 16–1 / 5.56% |

- New bets: **Any Pair** at 4½–1; **Big 6 / Big 8** as one-roll bets at 6–1.
- Better one-roll odds than craps, but the best craps bets (Pass, Don't, Come) are gone.

### Pentagon Craps (patent 1990, Bernard Bereuter)
- Two 7-sided dice: pentagonal prisms with 1–5 on the edges of the rectangles and 6, 7 on the pentagon ends.
- **Come-out (WIN-LINE):**
  - Any roll with a pentagon face (one die showing 6 or 7) is ignored and rolled again.
  - 6 or 10 wins; 2, 3 or 9 loses; 4, 5, 7 or 8 becomes the point, and the shooter then needs the point before a 6.
  - 25 of the 49 outcomes count: totals 2–10 occur 1, 2, 3, 4, 5, 4, 3, 2, 1 ways.
- $P(\text{win}) = \frac{6}{25} + 2\left(\frac{3}{25}\cdot\frac38 + \frac{4}{25}\cdot\frac49\right) = \frac{17}{36} \approx .4722$, an HA of **5.56%**.
- **LOSE-LINE** (Don't): the mirror image, but a come-out 3 pushes.
  - Bollman takes $P(3) = \frac{2}{49}$, gets a win probability of $\frac{859}{1764} \approx .4870$, and quotes an HA of 2.61% (i.e. $1 - 2\times.4870$).
  - **Book note:** among the 25 rolls that count, $P(3) = \frac{2}{25}$, and a push is not a loss. Counted that way the LOSE-LINE wins .4478, loses .4722 and pushes .08, an edge of **2.44%** per bet.
- **One-roll bets:**
  - A named double 40–1; a 6 or 7 with a named different number 20–1; Any Pair 5–1; total 6 at 7–1.
  - Double pentagon (both ends) 10–1: $10\cdot\frac{4}{49} - \frac{45}{49} = -\frac{5}{49}$, **10.2%**.
  - A 6 or 7 with any number, 3–1.
  - Rectangle bet (both dice on rectangles; 1–2 pushes): $P = \frac{25}{49} - \frac{2}{49} = \frac{23}{49}$, **6.12%**.
  - Pentagon bet (one or both ends): $1 - \frac{25}{49} = \frac{24}{49}$, **2.04%**.

### Spider Craps (Jacob Engel, 2011; Epstein's "sparc", 1977)
- Two **8-sided** dice (octahedra). 9 is the commonest total (8 ways of 64).
- **Pass:** 9 or 15 wins on the come-out; 2, 3 or 16 loses. Otherwise the point must repeat before a 9; a point rolled $k$ ways is made with $\frac{k}{k+8}$.
  - $$P = \tfrac{10}{64} + 2\left[\tfrac{3}{64}\cdot\tfrac{3}{11} + \tfrac{4}{64}\cdot\tfrac{4}{12} + \tfrac{5}{64}\cdot\tfrac{5}{13} + \tfrac{6}{64}\cdot\tfrac{6}{14} + \tfrac{7}{64}\cdot\tfrac{7}{15}\right] = \tfrac{37319}{80080} \approx .4660$$
  - HA **6.80%**. Paying 11–10 cuts it to 2.14%; paying 6–5 would give the *player* 2.52%.
  - A decision takes 4.14 rolls on average (craps: 3.38).
- **Don't Pass design.** Bollman tries pushing on 16 (win .5184 — player edge), then on 2 and 16 (.5027), and settles on pushing **2 and 3**: win $\frac{156029}{320320} \approx .4871$, which he scores as an HA of 2.58%.
  - **Book note:** that 2.58% treats the pushes as losses.
  - Counted properly, pushing 2 and 3 leaves the Don't bettor winning .4871 against losing .4660 — a 2.11% *player* edge.
  - The 2.58% house edge is what you get by pushing 2, 3 **and 4** (6 rolls of 64).
- **Field:** wins on 2–6 and 12–16 ($\frac{30}{64}$).
  - At even money the HA is 6.25%.
  - 2–1 on one end number: 4.69%. 2–1 on both: **3.13%**.
- **"Big Red" on 9** (one roll, $P = \frac18$) at $X$ to 1 gives the player $\frac{X-7}{8}$: 4–1 → 37.5%, 5–1 → 25%, 6–1 → **12.5%**, 6½–1 → 6.25%.
- **Side bets:** 2 or 16 at 55–1 → 12.50%; 3 or 15 at 28–1 → 9.38%; Any Craps (2, 3, 16) at 14–1 → **6.25%** (craps' version is 11.11%).

### Devil Dice — three dice and a progressive
- **Standard version.** A third, blue die is added on come-out rolls only.
  - Three 6s stop the game; the shooter rolls three gold dice, and three more 6s win the jackpot: $\left(\frac{1}{216}\right)^2 = \frac{1}{46656}$.
  - Afterwards play resumes with the red 12.
  - With $n$ players sharing jackpot $J$ on a required \$1 side bet, $E = \frac{J - 46655n}{46656n}$. A full 14-player table needs $J > \$653{,}170$.
  - Even then $\sigma \approx \$216$ on a \$1 bet: hugely volatile.
- **Deluxe version.** Three dice on every roll, with sic-bo-style bets that lose if the **red pair totals 7**:
  - A named triple before a red 7: 1 winning roll vs 36 losing ones (6 red sevens × 6 blue faces), so $\frac{1}{37}$. At 35–1 that is 2.70%, at 30–1 16.22%.
  - Any triple before a red 7: $\frac{6}{42} = \frac17$; at 5–1, **14.29%**. As a one-roll bet (sic bo's "Any Triple") it's 6 of 216 at 30–1, **13.89%**.
  - Straights (1-2-3 … 4-5-6, optionally 1-3-5 and 2-4-6, or with the blue die in a named position) before a red 7. A 3-4-5 with 3 and 4 on the red dice loses, since red is 7.
  - **Red sum = blue:** e.g. blue 5 with red summing to 5 is 4 of 216 rolls, $\frac{1}{54}$. At 50–1 the HA is $\frac{1}{18} =$ **5.56%**, the Field's edge.`,
  },
  {
    id: 'v3-7', after: 'b3b', group: G3, title: '3.7 Card craps — dice simulated with cards', practice: ['ex-craps', 'cards-draw'],
    md: String.raw`Where dice may not decide a bet (California; Oklahoma before 2018), designers keep craps' odds by using cards.

### Origins (Jersey City, 1945)
- 48 cards: two each of ace–6 in every suit. Two cards make the "roll"; they are returned and reshuffled every time.
- **Doubles are rarer with cards:** $\frac{48}{48}\cdot\frac{7}{47} = \frac{7}{47} \approx .149$ instead of $\frac16$. With a 72-card deck (three of each card) it's $\frac{11}{71} \approx .155$. Only an infinite deck, or replacing the first card, gives $\frac16$.
- Once a point is set, players take odds (right) or lay odds (wrong): 2–1 / 1–2 on 4 or 10, 3–2 / 2–3 on 5 or 9, 6–5 / 5–6 on 6 or 8.
- **Double hardway:** a right bettor is paid **double** if the point is made with two identical cards (e.g. 3♣ 3♣): 4–1 on 4 or 10, 12–5 on 6 or 8.
  - Point 10, counting only 10s and 7s:
    - 5+5: $\binom82 = 28$ ways, 4 of them identical cards.
    - 4+6: 64 ways. A 7: 192 ways. Total 284.
  - $E = 4\cdot\frac{4}{284} + 2\cdot\frac{88}{284} - \frac{192}{284} = 0$. The wrong bettor's $E = -2\cdot\frac{4}{284} - \frac{88}{284} + 0.5\cdot\frac{192}{284} = 0$ too.
  - The bets are **fair**, so the operator (the "book") charged a commission instead: e.g. 5% on right bets, or 3% on everything.

### Modern card craps
- **Oklahoma before 2018:**
  - Downstream (Quapaw): players call two of 12 face-down cards, two rows of A–6.
  - Choctaw (Durant): the first card of each coloured row is used.
  - Winstar (Thackerville): 36 barcoded cards, one per dice outcome; three are dealt, the middle one is scanned, and the deck is reshuffled every roll.
  - All were replaced by real dice in 2018.
- **Party Craps** (101 Casino, Petaluma, 2014): up to 18 decks of A–6 (432 cards), with every craps bet available.
  - Without reshuffling, the deck composition drifts. Boxcars (30–1, normally $-\frac{5}{36}$) turns positive once $p = \frac{(72-s)(71-s)}{(432-x)(431-x)} > \frac{1}{31}$, after $x$ cards including $s$ sixes.
  - 34 cards with no six gives $p \approx .0324$, a **+0.29%** edge.
  - Bollman says that happens once in 437 shoes (.0023). **Book note:** $\prod_{i=0}^{33}\frac{360-i}{432-i} \approx .00154$, about once in 648 shoes.
  - Break-even $x$ for each $s$ comes from a quadratic: $x = \frac{863 - \sqrt{863^2 - 4[186192 - 31(72-s)(71-s)]}}{2}$. That gives $s$ = 0, 1, 2 … → $x$ = 34, 39, 45, 51, 56 …
  - **Counting system:** ace–5 = +1, 6 = −5. Divide by the 24-card "decks" left; a true count of +3 gives the edge (for $s \le 54$).
  - The defence is a continuous shuffler. **Play Craps** (Nevada 2009; Viejas) uses 324 cards in a CSM, and its odds are within .004% of dice.

### Card craps with dice as a selector
- **Barona** (Lakeside CA): six cards A–6 are dealt face up after each seven-out, and the dice pick positions. A die showing 3 and 6 means the 3rd and 6th cards. This only permutes 1–6, so the odds are unchanged.
- **Rincon Craps** (Harrah's SoCal; also Pechanga with red/blue dice): a red and a green die each pick a card from their own row of A–6.
- **Firelake Grand:** a die marked 1, 1, 2, 2, 3, 3 says how many cards to burn; the next two cards make the roll. Two decks alternate and are reshuffled.
- **Pala Casino:** a red die {2,2,2,5,5,5} and a blue die {3,3,3,4,4,4}; the higher die picks which of two face-down cards (from a 36-card dice deck) to turn. The blue die is unnecessary — red 2 means "blue card", red 5 means "red card".

### How many "valid pairs" of selector dice exist?
A valid pair uses only 1–6, can't tie, gives each die a 50% chance of being higher, and sometimes needs both dice to be read.
- Example: red {1,3,3,3,5,5} vs blue {2,2,4,4,4,4}. Each wins 18 of 36, and you must look at both whenever red shows 3.
- **Theorem:** at least 5 different numbers are needed.
  - With 3 numbers, red alone decides.
  - With 4 numbers $A < B < C < D$, red holds A and C and blue holds B and D, so $P(\text{red wins}) = \frac{bc}{36}$. That can't equal $\frac12$ when $b, c \le 5$.
- **5 numbers:** red carries $A, C, E$ and blue $B, D$, with $6e + bc = 18$ and $6a + cd = 18$. There are **24** valid pairs, and both dice are needed $\frac{c}{6}$ of the time.
- **6 numbers:** four pairs have no consecutive numbers on a die, e.g. red 1,3,5,5,5,5 vs blue 2,2,4,4,6,6. The rest come from modifying 5-number pairs.
  - Bollman's table lists 29.
  - **Book note:** a brute-force check finds **32** — it misses red 1,1,4,4,4,6 against blue 2,2,2,3,5,5, 2,2,3,3,5,5 and 2,3,3,3,5,5.`,
  },
  {
    id: 'v3-8', after: 'b3b', group: G3, title: '3.8 Craps side bets — quick and extended', practice: ['ex-craps', 'cr-prop', 'cr-hard'],
    md: String.raw`Strictly, everything at a craps table except Pass and Don't Pass is a side bet. Experienced craps players know where the good bets are, so new side bets are a hard sell; the ones that last offer a big top prize.

## Quick side bets (settled within a roll or two)

### 7 Point 7 (2008)
- Made before a come-out roll. A come-out 7 pays 2–1; 2, 3, 11 or 12 loses. If a point is set, the **next** roll must be a 7, paying 3–1.
- $P(\text{win}) = \frac16 + \frac{24}{36}\cdot\frac16 = \frac{60}{216}$. $E = 2\cdot\frac16 + 3\cdot\frac{24}{216} - \frac{156}{216} = -\frac{1}{18}$: **5.56%**.
- Next to a Pass bet it looks like insurance: once a point is set, the two can't both win. With \$1 on each:
  - Come-out: 7 nets +\$3; 11 nets 0; 2, 3 or 12 nets −\$2.
  - Roll after the point: a 7 nets +\$2; the point itself nets 0.

### Hard Pass
- The point (4, 6, 8 or 10) must be **set** with doubles and then **made** with the same doubles. Everything else loses.
- $p = \frac{1}{36}\left[\frac19 + \frac1{11} + \frac1{11} + \frac19\right] = \frac{10}{891} \approx .0112$. At 80–1: **9.09%**.
- If it also won on a come-out 7 or 11: $p = \frac{8}{36} + \frac{10}{891} = \frac{208}{891}$. At 3–1: **6.62%**.

### Point Right Back
- Set a point, then make it on the **very next roll**. $P = 2\left[\left(\frac3{36}\right)^2 + \left(\frac4{36}\right)^2 + \left(\frac5{36}\right)^2\right] = \frac{25}{324}$, about 1 in 13.
- Paying $X$ (4/10), $Y$ (5/9) and $Z$ (6/8): $E = \frac{18X + 32Y + 50Z}{1296} - \frac{299}{324}$.
  - Original proposal, 12/12/10: **7.41%**. A flat 10–1: 15.12%.
- **Promotions:**
  - A daily bonus point at 15–1 gives 11.65% (4/10), 8.95% (5/9) or 5.48% (6/8).
  - 20–1 is affordable on 4, 5, 9 or 10, but on 6 or 8 it hands the player 4.17%.
  - A permanent 25–1 on 4 (say at the Four Queens) gives 4.71%.

### Fielder's Choice (Aces Up Gaming)
- The Field split in three: **Left** 2, 3, 4 at 4–1; **Center** 4, 9, 10 at 2–1; **Right** 10, 11, 12 at 4–1.
- Left and Right win $\frac16$ (fair at 5–1); Center wins $\frac{10}{36}$. All three carry **16.67%** — triple the Field's 5.56%.

## Extended side bets (keep players at the table)

### Fire Bet (Perry Stasi)
- The shooter makes several **different** points before sevening out (4, 9, 4, 6 counts as three). A come-out 7 doesn't end the run.
- Pays 7 for 1 for 3 points, 30 for 4, 150 for 5, 300 for 6. Points made: 0 (.5939), 1 (.2608), 2 (.1013), 3 (.0334), 4 (.0088), 5 (.0016), 6 (.000162).
- $P(\text{any win}) = .0440$; $E = 7(.0334) + 30(.0088) + 150(.0016) + 300(.000162) - 1 = -0.2136$, so **21.36%**. Despite that it is popular, with a typical \$5 maximum.

### Different Doubles
- Different doubles before a 7: 3 pays 4–1, 4 pays 8–1, 5 pays 15–1, 6 pays 100–1.
- Only the 12 rolls that are doubles or 7s matter, and each double already thrown becomes neutral:
  - $P(0) = \frac12$, $P(1) = \frac12\cdot\frac6{11} = \frac3{11}$, $P(2) = \frac3{22}$, $P(3) = \frac2{33}$, $P(4) = \frac1{44}$, $P(5) = \frac1{154}$, $P(6) = \frac1{924}$.
- $P(\text{win}) = \frac1{11}$. HA **27.92%** (100–1 on a 1-in-924 shot). Paying 300–1 for six drops it to 6.28%.
- **Double D** (nothing for 3; 4 → 10–1, 5 → 50–1, 6 → 250–1): $E = -\frac{34}{231}$, **14.72%**, and you lose almost 97% of the time.

### All / Tall / Small
- **Small:** 2, 3, 4, 5 and 6 all thrown before a 7, at 34–1 (some casinos 30–1). **Tall:** 8–12 likewise. **All:** every total 2–12, at 150–175 to 1. Repeats don't matter.
- No simple formula works: neutral rolls grow as numbers are hit, and in an order-dependent way (120 orders for Small; 113,400 for All).
- Exact values need calculus or Markov chains (Shackleford); a million-trial simulation agrees.
  - **Small/Tall** .026354: at 34–1, **7.76%**.
  - **All** .005258: at 175–1, **7.46%**, or 7.99% at 174–1.
- **Spider Craps (2d8):**
  - Small = 2–8 before 9, Tall = 10–16, All = everything.
  - Theoretical probabilities: All .001554 (about 1 in 643.5), Tall/Small .010693.
  - Proposed payoffs: All at 600–1 → **6.60%**; Tall/Small at 90–1 → 2.69%, or 85–1 → 8.04%.
  - **Book note:** Table 3.36 prints the simulated All value as .001155 with "−0.26%" error; that only fits .001550, so the digits are transposed.

### Repeater (Aces Up Gaming)
- Pick a number and roll it $k$ times before a 7: $k = 2$ for 2 or 12 (40 for 1), 3 for 3 or 11 (50), 4 for 4 or 10 (65), 5 for 5 or 9 (80), 6 for 6 or 8 (90), and 7 Craps-and-Eleven (100). The bet is off on come-outs.
- With $p$ the number's chance and $q = \frac56 - p$ neutral, a negative-binomial sum gives
  - $$P(\text{win}) = \sum_{i\ge k}\binom{i-1}{k-1}p^kq^{i-k} = \left(\frac{p}{1-q}\right)^k = \left(\frac{p}{p + \frac16}\right)^k$$
- For 10: $\left(\frac13\right)^4 = \frac1{81}$, **19.75%**. Others: 18.37% (2, 12), 21.88% (3, 11), 18.08% (5, 9), 20.62% (6, 8), 21.87% (C & E).
- **Alternative table:** roll $n$ exactly $n$ times. Twelve 12s before a 7 has $\left(\frac17\right)^{12} \approx 7.2\times10^{-11}$ (1 in 13.8 billion), at 50,000,000 for 1.
  - **Book note:** that is a 99.64% house edge (Bollman prints 99.84%). Even 10 billion for 1 leaves 27.75%.

### No Lose Free Roll (Vegas World, 1980s)
- A Field variant: wins even money on 2, 3, 11, 12 or any hardway 4–10 ($\frac{10}{36}$); loses otherwise ($\frac{26}{36}$). First roll alone: **44.44%**.
- "No lose": after a first win the winnings ride, doubling each roll, and the first loss returns everything collected so far.
  - Totals run \$5, \$15, \$35 … $10\cdot2^{n-1} - 5$, capped at \$20,000 (12 straight wins, $\left(\frac{10}{36}\right)^{12} \approx$ 1 in 4.7 million).
- $E = \sum_{n=1}^{11}(10\cdot2^{n-1} - 5)p^nq + 20000p^{12} - 5q \approx -0.4889$ on \$5: **9.78%**. Without the cap the series sums to $\frac{25}{8}$, so $E = -\frac{35}{72}$ (9.72%).
- The cap protects the casino from ruin: 25 straight wins would owe \$335 million.

### Hard Hardway (Catlin & Frome, 1997)
- Every even total 2–12 rolled the hard way **twice** before a 7. $p = \frac{9198254528424}{1458015678282240000}$, about 1 in 158,510; a billion-trial simulation gives 1 in 156,128.
- At 150,000–1 the HA is about **5.4%** — low for a side bet. (Powerball's jackpot is 1 in 292 million.)`,
  },
  {
    id: 'v4-2', after: 'b4b', group: G4, title: '4.2 Card counting in baccarat — possible, but useless', practice: ['bac-ha', 'cards-draw'],
    md: String.raw`Cards aren't replaced, so baccarat hands are dependent, as in blackjack. Two questions: **can** you build a count, and does it give a **useful** edge?

### Building a count is easy
- **An extreme case.** If the next six cards were all 7s, both hands would be 4, both would draw, and they would tie at 1: a sure Tie bet.
  - The chance of six consecutive 7s anywhere in an 8-deck shoe: glue them into one block (411 "cards"). $P = \binom{32}{6}\,6!\,\frac{411!}{416!} \approx \frac{1}{18600}$.
  - Bollman writes $\binom{32}{6}$ as 906,912 in one line; it is 906,192.
- **Player count:** A 0, 2 −1, 3 −1, 4 −2, 5 −2, 6 +1, 7 +2, 8 +2, 9 +1, T 0.
  - Small cards left in the shoe help the Player, who draws on 0–5.
  - Keep a running count and divide by decks left to get the true count. Positive means good for Player.
- **Banker count:** A 0, 2 +1, 3 +1, 4 +1, 5 +2, 6 −1, 7 −2, 8 −1, 9 −1, T 0.
  - High cards left help the Banker, who then stands more often.
  - The two counts are not mirror images: 4s hurt the Player more than they help the Banker, and 8s help the Player more than they hurt the Banker.
- **Combined count (no division):** A +1, 2 +1, 3 +1, 4 +2, 5 −1, 6 −2, 7 −1, 8 −1, 9 0, T 0. Bet Banker at +15 or below and Player at +16 or above. It only tells you which side is *better*, not whether you have an edge.
- **Tie count:** +1 for every odd card. At +160 all 160 odd cards of 8 decks are gone, only even totals remain, and the Tie bet has a **62%** player edge.

### A worked shoe (Example 4.9)
| Hand | Cards | Result | Player / Banker / Combined / Tie count |
|---|---|---|---|
| 1 | P 8♡K♣, B 10♢8♠ | tie 8 | +4 / −2 / −2 / 0 |
| 2 | P 10♠7♢, B A♣10♣ +6♡ | tie 7 | +7 / −5 / −4 / 2 |
| 3 | P 9♡5♣, B J♡8♠ | Banker natural | +8 / −5 / −6 / 4 |
| 4 | P 10♡A♠ +8♠, B 6♡7♡ | Player 9–3 | +12 / −9 / −7 / 6 |

- True counts stay near ±1: the counts move very slowly, and any edge appears only near the end of the shoe.
- It takes at least 27 hands to use up the odd cards.

### Why it doesn't pay
- There are no player decisions (no doubling, splitting or standing) to exploit. Hands can't bust, so "let the dealer bust" doesn't exist. A natural pays only even money. And the rules are nearly symmetric, so almost no card favours one side much.
- Thorp: "no practical card counting systems are possible" for baccarat.
- **Simulation (100 million shoes):**
  - The Player count at a true count of +30 or more gives a **0.33%** player edge, about once in 1786 hands. That is worth about 15¢ a shoe betting \$1000 only then.
  - The Banker count, even above +30 (once in 5542 hands), still leaves the house **0.19%**.
  - With the combined count you need +235 (Player) or −200 (Banker) to have any edge.
- **Tie count:** after 350 cards, the chance that all 160 odd cards are out is $\binom{256}{190}/\binom{416}{350} \approx 2.8\times10^{-16}$. Dealing one shoe a day since the Big Bang, you'd see it with probability about 0.1%.
- Even the last 14 cards all being even (the cut card is often 14 from the end) is only $\binom{256}{14}/\binom{416}{14} \approx \frac{1}{1031}$.
- Casinos hand out scorecards and two-colour pens because the "patterns" players chart have no predictive value. Side bets are another matter (4.4).`,
  },
  {
    id: 'v4-3', after: 'b4b', group: G4, title: '4.3 Baccarat variations — commission-free, 3-card, 7 Up, Scarney, Great 8, card rooms', practice: ['ex-bac', 'bac-ha', 'cards-draw', 'ev'],
    md: String.raw`### Commission-free baccarat
Without the 5% commission the Banker bet would favour the player. Collecting the commission is also slow, so several games change a rule instead.
- **EZ Baccarat / Dai Bacc:** a Banker win with a **3-card 7** pushes (the "Dragon 7").
  - Bollman estimates a Banker 3-card 7 at .0335 and says it wins unless the Player has 7, 8 or 9 in three cards or 7 in two (.2112). He prints the winning chance as .0070.
  - **Book note:** $.0335 \times (1 - .2112) = .0264$, not .0070. The exact 8-deck figure from this app's engine is **.0225**, giving an EZ Banker edge of **1.02%**.
- **Nepal Baccarat** (Marina Bay Sands): a winning Banker **6** pays 1–2 instead of 19–20. A Banker win with 6 happens .0539 of the time.
  - Bollman says this adds 2.43% and quotes a net 1.07%.
  - **Book note:** without commission the Banker bet starts at a 1.24% *player* edge, and cutting a 6 from 1–1 to ½ costs $0.5 \times .0539 = 2.69\%$. That gives **1.46%**, the exact engine value (same as "Super 6").
- **2–1 Baccarat:** winning 8s and 9s pay 2–1, but Player and Banker both **lose** on a tie — a bigger change than EZ.

### Three-card baccarat
- **Three Pictures** (Resorts World Genting): single deck, everyone gets their own 3-card hand against the dealer. Baccarat scoring; three picture cards ("Three Knights") is the top hand even though it scores 0.
  - Wins pay even money less 5% (Crown Melbourne's "Three-Card Baccarat" is the same game). A commission-free version pays a winning 6 at 1–2.
  - The Tie pays 8–1.
- **Three Pictures side bet** (Australia): 3 pictures pay 20–1, 2 pictures 5–1.
  - $P(3) = \binom{12}{3}/\binom{52}{3} = \frac{220}{22100}$ and $P(2) = \frac{\binom{12}{2}\cdot40}{22100} = \frac{2640}{22100}$.
  - $E = \frac{20\cdot220 + 5\cdot2640 - 19240}{22100} = -\frac{1640}{22100}$: **7.42%**.
- **Three Faces** (Macau): only 3 faces count, at 16–1. $E = \frac{16\cdot220 - 21880}{22100} \approx -0.831$: **83.1%** — one of the worst bets ever offered. (The book's fraction drops the minus sign.)
  - Solving $\frac{220X - 21880}{22100}$ for a target: a 30% edge needs $X = 69.3$ (70–1 gives 28.96%). Matching the Australian 7.42% needs $X = 92$.

### 7 Up Baccarat (Marina Bay Sands)
- The Player hand's first card is always a **7**, printed on the layout. That makes a 2-card Player 7 far likelier (.3077).
- Payouts:
  - A winning Banker 7 pays 9–5; a winning Player 7 pays 1–2.
  - Ties at 7 pay 9–1, other ties 7–1.
- Edges: Player **2.59%**, Banker **2.58%** — about double standard baccarat.
- **Counting works here.** Aces and 2s make Player naturals.
  - Banker count: A +2, 2 +2, 5 −1, 6 −1, 7 −2, 8 −2, 9 −2, T +1. It gains the edge at a true count of +3.
  - Player count: A −3, 2 −3, 5 +1, 6 +1, 7 +1, 8 +2, 9 +1. It needs +4.

### Scarney Baccarat® (John Scarne; Curaçao, 1970s)
- Baccarat scoring with blackjack options: each player gets their own hand from a 4-deck shoe and may take a third card, split, double or insure.
- The dealer stands on 5–9 and draws on 0–4. If the dealer's first two cards are 10s and the third is another 10, that's a **Scarney Baccarat**: the dealer keeps drawing until the total is above 0.
  - K♢10♣J♠ is one. 6♡4♢Q♢ is just a zero.
  - From a fresh shoe: $\frac{64}{208}\cdot\frac{63}{207}\cdot\frac{62}{206} = \frac{868}{30797} \approx \frac{1}{35.5}$. This rule is the house's edge.
- **Craps-style bets** on the dealer's first two cards. The $\binom{208}{2} = 21528$ two-card hands total 0: 3160; odd totals: 2048 each; even totals: 2032 each (identical-card pairs are scarcer).
  - A named total 5–9 pays 10 for 1: 5, 7 or 9 → $\frac{9\cdot2048 - 19480}{21528}$, **4.87%**; 6 or 8 → **5.61%**.
  - The **Field** (any 5–9) at even money wins .4742: **5.17%**.
- **Insurance** pays 2–1, up to half the bet. Scarney insurance against an upcard 9 (a natural 9 needs a ten); Scarney Baccarat insurance on each further ten while the dealer keeps drawing. Worth it only when tens are more than ⅓ of the remaining cards.
- **Basic strategy** cuts the 2.44% house edge to under 2%. Counting helps little beyond insurance: there's no busting, and you can't draw a fourth card.

### Great 8 Baccarat (M Resort, Henderson, 2015)
- Six decks plus two **Great 8** cards per deck (324 cards). Aim for **closest to 8**, above or below; face cards count 10, so totals over 9 exist.
- One card to each hand: 1–5 draws one more card; 6, 7, 9 or 10 stands; an 8 or Great 8 is a natural. A Great 8 as the second card makes a **Great 8 Natural**.
  - P 5♣ draws 2♠ for 7; B J♡ stands on 10. Player wins.
  - P 3♠ +K♡ = 13 against B A♣ +10♡ = 11. Banker wins.
- Even money, except a Great 8 Natural pays 6–5, and a winning **6** (the "Tiger 6") **pushes** — that replaces the commission.
- $P(\text{final } 6) = \frac{24}{324}\left(1 + \frac{120}{324}\right) \approx .1015$ (infinite deck). A 6 beats 2–5 and 11–15 (total .2195), so a winning Tiger 6 occurs about **.0223** of the time.

### A 50-card deck (Empire Global Gaming, 2013)
- Ace through 10 in five suits. Player and Banker barely move (1.27% / 1.01% vs 1.24% / 1.06%), but **Tie** drops from about 14.4% to about **8.6%**.

### California card rooms and 21st Century Baccarat
- California Penal Code 330 (1873) bans house-banked games in commercial card rooms. The room charges a **collection fee** instead, e.g. 1% with a \$1 minimum.
  - On \$25 that is 4%: the Player bet becomes $E = 25(.4932) - 26(.5068) = -0.85$, **3.39%**, and Banker **3.15%** — triple the casino edge. Small bettors pay the most.
- A rotating **player/banker** covers the action (in name; an employee deals).
- **21st Century Baccarat** (Ocean's Eleven, Oceanside):
  - One face-up community player hand. Players must draw on 0–4 and stand on 7–9, and each chooses on 5 or 6 (moving the chip to the Hit Line). The dealer hits 0–5 and stands on 6–9, with one extra card at most.
  - Ties at 0 or 1 go to the player/dealer; other ties push.
  - Example: hand 10♢5♠, dealer upcard 7♢. Three players hit and get 4♢ (= 9); Chris stands on 5. The dealer's 7♣ makes 4, draws 5♢ for 9. The hitters tie; Chris loses.
  - **Early Tie** (before the deal) pays 8–1. **Late Tie** after seeing three of the four cards: 8–1 up to the early bet, or 6–1 capped at \$25 for others. No Late Tie on a visible tie of 5 or more.
- **Commerce Casino version:** 8 seats, two community hands (seats 1–4 and 5–8) plus backline betting. Options:
  - Stand (forced on 7–9).
  - Hit (forced on 0–4).
  - Double down on 0–6.
  - Surrender half on 0–6.
  - No natural rule; the dealer wins ties at 0 and 1.
- **Hustler Casino version:** 8 decks plus 8 wild jokers. One joker makes 9; two jokers make a natural 9 ($\frac{8\cdot7}{424\cdot423} \approx \frac{1}{3203}$). With no bonus for it, counting jokers gains nothing.`,
  },
  {
    id: 'v4-4', after: 'b4b', group: G4, title: '4.4 Baccarat side bets — and which ones can be counted', practice: ['ex-bac', 'bac-ha', 'cards-draw'],
    md: String.raw`Stanley Roberts called baccarat "very, very boring": a coin toss with no decisions. Side bets add action — and, unlike the main bets, several of them **can** be beaten by counting.

### Natural 9 and Natural 8 (and Thorp's raid)
- On either hand, a 2-card 9 (or 8) pays 9–1. From 8 decks $P(9) = .0949$ (**5.10%**) and $P(8) = .0945$ (**5.47%**).
- Fair at $P > \frac1{10}$, and the shoe drifts around that line.
  - With $n$ cards left of which $t$ are 9s: $P(9 \mid n,t) = \frac{2(n-t)(32n + 351t - 32)}{1149n(n-1)}$. The 8 formula differs from it by at most $\frac{1}{2298}$, so all four bets count alike.
- **1966:** Thorp's team won \$100/hour for seven nights at one casino and \$1000/hour for two hours at another before being barred. Nevada dropped the bets.
- **Count:** the target rank (8 or 9) = −12, every other card +1. Bet both hands at a true count of +7 (Natural 9) or +8 (Natural 8).
- **Defences:** move the cut card from 14 to 52 cards, and/or pay 8–1 (HA 14.59% / 14.95%).

### WINSUIT (Roberts, 1990)
- Bet on the **suit of the 5th card**. If the coup ends with 4 cards, you lose. If a 5th card comes, your suit pays its rank "for 1": ace 1 for 1 (a push), 2–9 their value, tens and faces 10 for 1.
- Roberts assumed a 5th card .5941 of the time and got an HA of 2.89%.
- **Jacobson's 2014 enumeration of all 4,998,398,275,503,360 coups:** 4-card coups are 1,893,735,611,458,560, so a 5th card comes **.6211** of the time. The original bet actually gives the player **+1.53%**.
- **Fixes:**
  - Flat 3–1 → 37.89%; 4–1 → 22.36%; 5–1 → 6.83%; 6–1 → a player edge of 8.70%.
  - Ace 20–1, face 10–1, others 2–1 → **3.25%**.
  - In general, if the 13 ranks share a total payout $X$ (original: 72), then $E = 0.0119X - 0.8447$. $X = 64$ gives 8.02% (e.g. aces 16–1, the rest 4–1).

### Baccarat World (Washington state)
- Your side wins **three hands in a row**; a tie loses.
  - Banker: $(.4584)^3 = .0963$. At 8, 8.5 or 9 to 1 the HA runs 13.33% down to 3.70%.
  - Player: $(.4461)^3 = .0888$. At 8 to 10 to 1 it runs 20.08% down to **2.32%**.
- Quoting payoffs "for 1" instead of "to 1" hides a lower payoff.

### Fabulous 4 Baccarat (Marina Bay Sands)
- **Precious Pair** on a chosen hand (infinite deck):
  - 4♢4♢ pays 30–1 ($\frac1{2704}$); other 4-4 pays 15–1 ($\frac{15}{2704}$); another diamond pair 12–1 ($\frac{3}{676}$); any other pair 9–1 ($\frac{45}{676}$).
  - Total $P(\text{pair}) = \frac1{13}$. Our arithmetic: $E = \frac{30 + 225 + 144 + 1620}{2704} - \frac{2496}{2704} \approx -0.176$.
- **Fabulous 4:** your hand wins with a total of 4. Player pays 50–1, Banker 25–1. From Table 4.19: Player wins with 4 about .0172 (≈12% HA), Banker about .0326 (≈15%).

### Baccarat Bonus (Gardens Casino, Hawaiian Gardens; 6 decks)
- On the four dealt cards: a pair in **both** hands pays 40–1 (.0055); a 4-card flush 10–1 (.0147); a pair in **either** hand 3–1 (.1424).
- $E = 40(.0055) + 10(.0147) + 3(.1424) - .8374$: **4.32%**.

### Bets on final totals
- Exact 8-deck tables:
  - Totals in 2 and 3 cards (Table 4.17): a 2-card 0 happens only when the other hand has a natural.
  - The full Banker × Player matrix (Table 4.19): e.g. a 6–6 tie is .0192, from 96,170,001,308,416 of the 5-quadrillion coups.
- **ZooBac** (Bay 101, San Jose):
  - **Rabbit:** Player wins with a 3-card 7. Pays 25–1, or 75–1 if the Banker has 0. HA 9.37%.
  - **Tiger:** Player wins with a 3-card 8, same pays.
  - **Monkey:** a 0–0 tie (necessarily 3 cards each), 150–1. $P = .0058$, **12.42%** — and 112% with the \$1 collection fee on a \$1 bet, 13.42% on \$100.
  - **Zoo:** any of the three; 30–1 when the Banker has 0, else 10–1, and 30–1 on Monkey.
  - **All four can be counted** (index +5, Monkey +7):
    - Rabbit: A +1; 2, 3, 4, 5, 7 −1; 6, T 0; 8, 9 +2.
    - Tiger: A, 2 +1; 3, 4, T 0; 5–8 −1; 9 +2.
    - Monkey: A–4 +2; 5, 6, 8, 9 +1; 7 0; T −3 (three tens is the usual 3-card 0).
    - Zoo: A +2; 2, 3, 4, 6 0; 5, 7, T −1; 8 +1; 9 +3.
  - Why aces count for Zoo: an ace can never be the third card of any Zoo win.
    - Player stands on 6, so no 3-card Player 7 can end in an ace.
    - Banker stands on 7, so no 3-card Banker 8 can end in an ace.
    - A third-card ace to reach 0 would need a draw on 9, which never happens.
  - Example: after 186 cards (A16, 2 13, 3 12, 4 17, 5 11, 6 16, 7 16, 8 15, 9 16, T 54) the running counts are Rabbit +9, Tiger +3, Monkey +12, Zoo +14. Divided by 4½ decks left: +2, 0, +2, +3, so no bet.
- **Golden Frog Baccarat** (Bay 101, Commerce; no collection fee on these):
  - 3-card 9 over 3-card 1, either side: $P = .0057$, 150–1, **13.93%**.
  - Natural 9 over a 2-card 7: $P = .0180$, 50–1, **8.11%**.
  - 8 over 6 (any cards): $.0156 + .0145 = .0301$, 25–1, **21.74%**.
- **Total Shot** (Capitol Casino, Sacramento; with "Supreme" = Nepal baccarat): the two final totals add to 18 → 40–1, or to 17 → 20–1.
  - From Table 4.19, $P(18) = .0110$ (9–9) and $P(17) = .0221$ (9–8 either way). $E = 40(.0110) + 20(.0221) - (1 - .0331) = -0.0849$: **8.49%**.
  - The quick formula in the text, $(.0949)^2 + .0388\times.0335 \approx .0103$, doesn't reproduce the table's .0110; the table is the exact one.
  - **Count:** A, 2, 3 and tens +1; 4–7 0; 8 −1; 9 −6. Above a true count of +5 (about ⅐ of the time) the bettor has roughly **+9.8%**.
- **Flex Action** (Aviator Casino, Delano) — baccarat's "place bet":
  - Pick a Banker total (0, 1, 2, 3, 5, 6 or 7) to appear **before a Banker 9**. Banker 4 or 8 is no action. 0–3 pay 7–5; 5–7 pay even money.
  - $P(\text{win}) = \frac{P(k)}{P(k) + .1284}$.
    - On **7** it's .49998: an HA of 0.0035%, practically a free coin toss (and no collection fee).
    - The worst is **2**: $\frac{.0691}{.0691 + .1284} = .3499$, so 16.03% at 7–5, 9.03% at 8–5, 2.04% at 9–5.`,
  },
  {
    id: 'v5-4', after: 'b5d', group: G5, title: '5.4 Blackjack variations — Experto 21 to Lucky 13s', practice: ['ex-bj', 'bj-natural', 'bj-strategy'],
    md: String.raw`Blackjack is effectively public domain, so designers change one rule to get something they can patent.

### Experto 21 (Vegas World)
- Single deck dealt to the **last card** (one burn card, so 50 cards are played).
- To pay for that, naturals pay only even money, but you may double on any two cards and the dealer stands on soft 17. Net: about **+2.32%** to the house — too much for ordinary players.
- An expert who tracks individual ranks can still win big. For example, stand on 7-7 against a 7 when the deck calls for it.
- **Thorp's extreme case:** you know the last 5 cards are three 8s and two 7s. Bet the maximum. You'll hold 14–16 — stand — and the dealer, also on 14–16, must draw and is certain to bust.

### Double Exposure (Epstein's "Zweikartenspiel", 1977; Stupak, 1979)
- **Both** dealer cards face up. To win back the edge:
  - Naturals pay even money, except A♠J♠ at 2–1. That is $\frac{1}{16}$ of naturals, so the average is 1.0625 to 1 and the house gains about **2.03%**.
  - Doubling is allowed on any two cards (+0.24% to the player).
  - A suited 6-7-8 pays 2–1. In 5 decks that's $\frac{4\cdot5^3}{\binom{260}{3}} \approx \frac1{5791}$, so it's not worth chasing.
  - **The dealer wins all ties except naturals** — worth **9.23%** on its own.
- **Forced plays:** a hard 20 against a dealer 20 must **hit**. Using ordinary basic strategy here gives the house even more.
- **Double Exposure strategy, when the dealer is pat or nearly pat:**
  - Hit any hard 17+ (including 9-9, T-T) that is beaten or tied.
  - Never double a soft hand. Double 11 only against 7–9, and 10 only against 7–8.
  - Split aces against 7–10 (and A-6 if the dealer hits soft 17). Split 9s against 8 or 18. Split 8s against 7, 8 and 17. Split 2s, 3s, 6s and 7s only against hard 17.
- **When the dealer is stiff (hard 12–16, or soft hands that must draw):**
  - Double every hard 5–11 against hard 14–16. Stand on 13+ against any stiff hand; stand on 12 except against A-A or A-2.
  - Double 11 against any stiff hand except A-A, and 10 except against A-A or A-2.
  - **Split tens** against hard 13–16, and then stand on both hands, even 12 against 13.
  - Split 9s against A-4, A-5 and any stiff hand without an ace. Split 8s unless the dealer's stiff hand has an ace.
  - Split 7s against hard 5+, 6s against hard 4+, 4s against hard 12+, and 2s and 3s against hard 6+.
- **Double Exposure II** shows the hole card only when the upcard is a ten.

### Jack Jack (Jack Casino, Cincinnati, 2017)
- Naturals pay 2–1 if both cards are black, 3–2 if both red, 1–1 if mixed. A black ace makes half its naturals black-black, and likewise for red.
- So ¼ are black-black, ¼ red-red, ½ mixed: an average of $2(.25) + 1.5(.25) + 1(.5) = 1.375$, i.e. **11–8**. That's between 6–5 and 3–2 — and worse than the casino's own 3–2 tables.
- Colour-split counting by a two-person team might beat it.

### Easy Jack (Matthew Stream)
- Everyone starts with one card; get closer to **11** without going over (as if a ten were already dealt). An ace first is a natural paying 3–2. The dealer draws on 6 or less.
- Dealer shows 6: he busts with $\frac{8}{13}$. Standing on 2–6 gives $E = \frac8{13} - \frac5{13} = +\frac3{13}$ (+23.08%).
- **Stand whenever the dealer shows 5 or 6**, as long as his bust chance is above ½.

### Crown Pontoon (Crown Casino New Games Lab, Melbourne)
- **Spanish decks** (48 cards, the 10s removed): a starting Hi-Lo true count of −4 per deck, about **+2%** to the house.
- Naturals drop to $2\cdot\frac4{48}\cdot\frac{12}{48} = \frac1{24}$ (from about 1 in 21).
- **Pontoon Pandemonium** pays a random 2–1 to 100–1 on a natural. To repay the 2% it would need $\frac{x}{24} - \frac{23}{24} = 0.02$, i.e. an **average of at least 24–1** — very unlikely.

### Black Jackpot (Atlantis, Reno, 2018) — "Dealer Never Wins"
- At least 2 players; a fixed bet (e.g. \$10) goes into a **common pot**.
  - A dealer natural takes the pot.
  - Three or more player naturals with no dealer natural: the house adds 25× the bet, split among the naturals.
  - Otherwise no doubling, insurance or surrender; splits up to 3 times cost another unit each.
- **Shares of the pot:**
  - 5 cards without busting: 5. Natural: 4. Other 21: 3. Win: 2. Push: 1.
  - Shares are rounded down to 25¢. If the dealer beats everyone the pot rolls over; leftovers fund a badge contest.
- **Example ($50 pot):** a 17 that beats the busting dealer gets \$9 (a loss on \$10!); the natural gets \$18; a 5-card 18 gets \$22.50.
- $P(\ge 3 \text{ player naturals, no dealer natural}) = \sum_{k\ge3}\binom nk\left(\frac8{169}\right)^k\left(\frac{161}{169}\right)^{n-k+1}$, just 0.31% at 7 players.
- **A natural's share** is $\frac{40n}{s}$ out of $s$ total shares:
  - It beats 3–2 only if $s \le \frac{8n}{5}$, and 6–5 only if $s \le \frac{20n}{11}$.
  - It loses money if $s \ge 4n$.
- Winners take money from friends at the same table, so the game didn't catch on.

### The 50-card deck (A–10 in five colours)
- Naturals: $2\cdot\frac5{50}\cdot\frac5{49} = \frac1{49}$ (vs 1 in 21); with 6 decks $\frac6{299}$.
- **Five Color Blackjack** rules:
  - Naturals pay 2–1 or 3–1; the dealer hits soft 17.
  - One split only, one card on split aces.
  - Double on any two cards; no surrender.
- **Its basic strategy is very different:**
  - Hit hard 16 or less and stand on 17+ (hit 17 against an ace). A hit on 16 busts only half the time.
  - Hit soft 18 or less (stand on soft 18 against a 7).
  - **Never double**: 21 from 11 is only $\frac1{10}$.
  - Split rarely: 9s against an ace; 8s and 3s against anything but an ace; 7s against 7; 4s against 7, 8, 10; 2s against 5–10. **Never split aces**, never tens.
- In Hi-Lo terms a fresh deck is a true count of −15. Ordinary basic strategy here gives the house about 8%.
- **Color Match 21 side bet:** your two cards match in colour, probability $p = \frac9{49}$; with the dealer's upcard too, $q = \frac9{49}\cdot\frac8{48} = \frac3{98}$.
  - $$E(X, Y) = \frac{15X + 3Y - 80}{98}$$
  - Examples: $(0, 25)$ → 5.10%; $(3, 7)$ → 14.29%; $(3, 11)$ → 2.04%; $(4, 4)$ → 8.16%; $(4, 6)$ → 2.04%.

### Lucky 13s Blackjack (Engaging Table Games, 2014; UK, Royal Caribbean)
- A 64-card deck: 11s, 12s and 13s added to every suit.
- Rule changes: the dealer stands on hard 16 (hits soft 16); a 2-card 21 without an ace (e.g. 12 + 9) is just 21, not a natural; no insurance against an 11.
- Naturals: Bollman prints $2\cdot\frac4{65}\cdot\frac{16}{64} = \frac2{65} \approx .0308$. **Book note:** from 64 cards it is $2\cdot\frac4{64}\cdot\frac{16}{63} \approx .0317$.
- **Strategy against a 12 or 13 upcard** (the dealer can bust in two cards — 27 in 61 against a 12, 31 in 61 against a 13):
  - Double every hard 5–11 and every soft hand up to 19.
  - Split everything except 10s and 4s.
  - Against an 11, split 6–8, 11–13 and aces.
  - Split pairs of 11–13 almost always, but "bust" (stand on) 13-13 against 9, 10 or ace, and 12-12 against an ace.
- **Protection side bet:** your first two cards bust (aces count 1). Totals 22–25 pay 5–1, 26 (13-13) pays 40–1, and both are ×5 against a dealer 13.
  - There are 210 bust pairs of $\binom{64}{2} = 2016$ ($p = .1042$): 92 with no 13, 112 with one, 6 with two.
  - A dealer 13 then has probability $\frac{4-x}{62}$, where $x$ is the number of 13s you hold.
  - $E \approx -0.1428$: **14.28%** with 1 deck, 8.45% with 4 decks, 6.45% with an infinite deck.
- Splitting 13-13 against an ace busts $\frac{2+4+4+16+4}{49} = .6122$ of the time — another reason to stand.`,
  },
  {
    id: 'v5-5', after: 'b5d', group: G5, title: '5.5 California blackjack games (target 22 and jokers)', practice: ['ex-bj', 'bj-natural'],
    md: String.raw`Since 1989, designers have adapted blackjack to California card-room law. Common features:
- **The target is not 21.** California Aces and LA Blackjack use 22; Pure 21.5 uses 21.5; Blackjack Elite uses 31.
- **No bust:** "closest" can be above or below the target.
- **Different dealer rules**, e.g. the dealer stands on hard 18 and hits soft 18.
- **Forced player actions.** Hot Action: you must stand on soft 19–21 unless doubling. LA Blackjack: you must stand on hard 18 or soft 19+, and must **hit soft 18**.
- **Jokers**, with a value set by each game.
- **A per-hand collection fee** (commonly 1% with a \$1 minimum).
  - Capitol Casino, \$5–\$500 tables: \$0.50 on \$5–\$100, \$1 on \$105–\$300, \$2 on \$305–\$500.
  - The fee is charged on the first bet only (no extra fee on doubles or splits, and no refund on surrender).
  - Fees this size make card counting pointless.
- **A rotating player/banker**, who also pays a fee (Capitol: \$0.50 / \$1 / \$2 by total action of \$5–50 / \$51–200 / \$201+). The bank passes on after at most 2 hands, and on-site investor "corporations" bank when no one else will.
- **Kum-kum betting:** players pool one bet to share one fee. Four \$25 bets pay \$4 in fees (4%); one \$100 pool pays \$1 (1%).
- **The action button** decides who is paid first when a short bank runs out.
  - Artichoke Joe's (San Bruno) rolls 3 dice, using the totals in pairs: 9/17, 10/18, 3/11 and 4/12 each have 28 of 216 ways, 5/13 and 8/16 have 27, and 6/14 and 7/15 have 25.
  - An exactly even split of 216 by sums alone is impossible; the rotating bank evens it out.
- **Backline betting** on seated players' hands.
- Every variant needs its **own** basic strategy, which players rarely bother to learn.

### California (No-Bust) Blackjack — Roger Wisted, 1989
- 6 decks plus 1 **wild joker** per deck. A joker with any card except an ace or joker makes 21; joker + ace, joker + joker or ace + ace make **22, the natural**.
  - $P = \binom{30}{2}/\binom{318}{2} = \frac{435}{50403} \approx \frac1{116}$.
  - Naturals pay even money, or 2–1 for a pair of jokers against a dealer without one.
- **Joker rules:** if the dealer's upcard is a joker, everyone under 21 loses at once. If the joker is in the hole, those without 21 or 22 lose only their original bet.
- **Scoring:** closest to 22 wins, with no bust. At equal distance the hand under 22 wins (21 beats 23).
- The dealer hits 16 and soft 17 and stands on hard 17, so his final hands are 17–26. Never stand below 17. Only double when you're likely to reach 18+ in one card.
- **Examples:**
  - A♡3♠ hit → 10♣: read it as 14 (a 24 rarely wins) and hit again. Then 4♣ makes 18: stand, since improving is only $\frac{100}{315}$.
  - Don't double 3-7 against a 9. A 2–6 ($\frac{119}{315}$) leaves a certain loser, and a 7 only ties.
  - Still split 9-9 against an 8: reaching 19–21 in one card is .40.
  - K-A = 21 is not a natural, but stand.
- **Fee:** 1% rounded **up** to the next dollar, so bet in \$100 units. A \$1 fee on a \$25 even-chance bet is a 2% edge.

### California Aces (Wisted, early 1990s, Bicycle Casino)
- One deck plus **4 jokers that act as aces** (1 or 11). Target 22, no bust; a 2-card 22 wins automatically but pays even money.
  - $P(\text{natural}) = \binom82/\binom{56}{2} = \frac1{55}$.
- **Poker-style version:** three pools — \$5 (mandatory), \$10–50 and \$25–500 — each won by the best hand among those in it.
  - Example: Robin's 23 (13 counted high) beats Sandy's 26 for the \$600 Level 3 pool. Terry's 20 takes Level 2. Robin and Chris split Level 1 at 23.
  - Hands over 22 can't draw.
- **Beat the Banker version:** the banker draws to 17 and stands on 18+, so his hands are 18–27.
  - A 12 or 17 can't win, so hit it. Count A + 6 + 10 as 17 rather than 27 (17 beats a dealer 27).
  - Improving an 18 is 65%: 26 of the 40 unseen cards in the example.
- Wisted founded the **Blackjack Ranch** winery with the licence money.

### LA Blackjack
- 6 decks plus 2 jokers per deck (324 cards); **jokers count 2 or 12**.
- **Ranking:**
  1. A-A, the only natural (even money). Two jokers is just 4 or 14.
  2. A 2-card 22 of joker + ten.
  3. Any other 22.
  4. Distance from 22 — but **any hand under 22 beats any hand over 22** (14 beats 23).
- **Ties push except at 18, which the house wins.** An 18–18 tie happens about 1.77% of the time; that is the banker's edge.
- Both sides must stand on hard 18 or soft 19+; players must also hit soft 18 (to dodge the 18 rule). No doubling or splitting.
- Strategy is like "let the dealer go over 22 first": stand on 16 and 17 against a weak upcard.
- **Fee:** \$1 per \$100 or part (\$2 on \$101); the banker pays \$2.
- **Edge:** 1.33% (infinite deck) — to the banker, not the room. Counting is useless; a favourable shoe is under 1 in a million.

### Hawaiian Blackjack (Gardens Casino, 2000)
- LA Blackjack with 4–8 decks plus 4 jokers per deck (jokers 2 or 12, aces 1 or 11).
- A **Natural 22** (A-A) outranks a **blackjack** (joker + ten = 21). In 6 decks $P(\text{A-A}) = \frac{23}{4690} \approx .0049$ and $P(\text{BJ}) = \frac{96}{2345} \approx .0409$. Their ratio is $\frac{32n}{4n-1} \to 8$.
- **Rules:**
  - The dealer hits soft 18 or less and stands on hard 18.
  - Players may draw to any 21 but not hit 22. One card on split jokers; never split aces.
  - Double any 2 cards except naturals and blackjacks. Surrender is allowed (the fee isn't refunded).
  - Under 22 beats over 22. Over-22 ties push; a natural 22 beats another 22; **18–18 goes to the dealer**.
- **Examples:**
  - 4-10 + 10 = 24 needs the dealer to reach 25+.
  - 10-9 stands against a joker; the dealer's joker + ace = 3/13, then +7 = 20, wins.
  - Hitting 9-6-3 (18) against an 8: .3591 to stay at 22 or under, .35 for 23–27, .2909 for a sure-losing 28. Standing is defensible.

### No-Bust 21st Century Blackjack Second Chance (Bicycle Casino)
- 8 decks plus 1 wild joker each (424 cards). One joker makes hard 21; two jokers make the top **Natural 22**.
- **Rules:**
  - Stand on 20, 21 or 22 (10-10 may split); always hit 11 or less; 12–19 is your choice.
  - European no-hole-card: if the dealer's upcard is a joker, hands are locked and surrender is barred. The dealer's second card places the action button.
  - The dealer hits to hard 17. Under 22 beats over 22.
  - Over 22 on both sides goes to the dealer unless you're closer, and even then you only **push** if the dealer has a 3-card hard 26. Ties over 22 go to the dealer.
  - Natural 22 pays 2–1, a 2-card 21 pays 6–5.
- **Second Chance:** once per hand you may surrender half the bet to swap a drawn card.
  - Double 7-4 and catch a 5 (16): swap, because a 6+ is $\frac{295}{421} \approx .70$.
  - **Rule:** after doubling 11, take the second chance on 18 or less. Improving 18 is about 55%; improving 19 only 47.27%.
  - Here an ace on 11 makes 22. 21 or 22 from 11 is only $\frac{21}{53} = 39.9\%$, so never break up a 20.
  - Doubling hard 12 is reasonable (no bust): swap anything that leaves 13–18.

### Hot Action Blackjack (California Grand, Contra Costa)
- 1–4 jokers per deck, counting **2** (or 12).
  - **Super Natural 24** (two jokers, players only) pays 4–1.
  - **Natural 22** (suited aces) pays 2–1.
  - **Natural 21** pays 6–5.
- No bust; under 21 beats over 22; ties at 22 push. The extra low cards favour the banker.
- **6 decks with 3 jokers per deck (330 cards):**
  - Super Natural 24: $\binom{18}{2}/\binom{330}{2} \approx \frac1{355}$ — badly underpaid at 4–1.
  - Natural 22: $4\binom62/\binom{330}{2} \approx \frac1{905}$.
  - Natural 21: Bollman prints ≈ 1 in 47.
  - **Book note:** $2\cdot\frac{24}{330}\cdot\frac{96}{329} \approx \frac{1}{23.6}$. The jokers cut naturals by about 11% (from about 1 in 21), not "by more than half"; 1 in 47 is what you get if you drop the factor 2.

| Game | Target | Jokers per deck | Joker value |
|---|---|---|---|
| California Blackjack | 22 | 1 | wild |
| California Aces | 22 | 4 | 1 or 11 |
| LA Blackjack | 22 | 2 | 2 or 12 |
| Hawaiian Blackjack | 22 | 4 | 2 or 12 |
| No-Bust | 22 | 1 | wild |
| Hot Action | 24 | 1–4 | 2 or 12 |`,
  },
  {
    id: 'v5-6', after: 'b5d', group: G5, title: '5.6 Blackjack side bets, one by one', practice: ['ex-bj', 'bj-natural', 'bj-count'],
    md: String.raw`### Field Bet (1980s)
- Your first two cards total 12–16 at even money; A-A or 8-8 pays 2–1. Infinite deck: $P(12) = P(13) = \frac{16}{169}$, $P(14) = \frac{15}{169}$, $P(15) = \frac{14}{169}$, $P(16) = \frac{13}{169}$.
- $E = \frac{72}{169} + 2\cdot\frac2{169} - \frac{95}{169} = -\frac{19}{169}$: **11.24%**.

### 21 + 3
- Your two cards plus the dealer's upcard make a 3-card flush, straight, trips or straight flush, at 9–1 (aces high or low).
- One deck, out of 22,100 hands: 48 straight flushes, 52 trips, 720 straights, 1096 flushes. $P = \frac{1916}{22100}$, $E = -\frac{3540}{22100}$: **13.30%**.
- With $n$ decks: $P(\text{win}) = \frac{52 - 663n + 3485n^2}{26 - 2028n + 35152n^2}$.

| Decks | 1 | 2 | 4 | 6 | 8 | ∞ |
|---|---|---|---|---|---|---|
| P(win) | .0867 | .0927 | .0959 | .0970 | .0975 | .0991 |
| HA | 13.30% | 7.26% | 4.10% | 3.03% | 2.49% | 0.86% |

- At 8–1: 21.97% with one deck, 10.77% in the limit.

### Lucky Ladies
- Your two cards total 20.
  - Q♡Q♡ with a dealer natural 1000–1.
  - Q♡Q♡ alone 200–1.
  - Matched 20 (identical cards) 25–1. Suited 20 10–1. Unsuited 20 4–1.
- 4 decks: top prize $\frac{\binom42}{\binom{208}{2}}\left[2\cdot\frac{16}{206}\cdot\frac{62}{205}\right] \approx \frac1{76372}$; another matched 20 is $\frac{90}{21528} \approx \frac{1}{239}$.
- HA 5.19–30.05% depending on pay table and decks; **24.94%** for 2 decks with this table.
- **Very countable** (6 decks): A 0, 2–9 +1, T −2. It turns positive at a true count of **+8**. With Hi-Lo, +7 in 2 decks. Adding Q♡ tracking (the first Q♡ −4, the second 0) does better still.

### Super 31
- After a **natural** is paid, parlay up to your winnings (others may join at the table minimum) that the **next card** dealt to that hand is a ten, making 31 — paid 2–1 at the end of the round.
- \$10 can become \$65 of profit. But one player, one deck, with $x$ tens in the dealer's hand: $E = \frac{-7.5x - 7.5}{48}$ on the \$2.50 parlay.
- In general: $E(n, x) = \frac{-10n - 7.5x + 2.5}{52n - 4}$, between −\$0.18 and −\$0.33 (18–33% of the original \$1, 7–13% of the \$2.50 at risk). Toward −\$0.19 as $n \to \infty$.
- Counters can profit when tens are rich.

### Progressive 21 (Atlantic City, 1993)
- \$1 on the number of 5s in your hand: four suited 5s win the jackpot (from \$200,000), four unsuited \$750+, three suited \$500+, three unsuited \$100, two suited \$50, two unsuited \$10, one 5 \$1.
- Chasing it **fights basic strategy**: don't double 5-5, and hit 5-5-5 against 2–6. That conflict is part of the casino's profit.

### Over/Under 13 (Caesars Tahoe, 1988)
- Your two cards (ace = 1) total under 13 or over 13; an exact 13 loses both. Infinite deck: under .4497, over .4675, exactly 13 .0828.
- **Under** −.1006 (**10.06%**), **Over** −.0650 (**6.50%**). A "13" bet would be fair at 11.08–1; at 10–1 it's 8.92%.
- **Count:** A–4 +1; 5–9 0; tens −1. Over has the edge at a true count of +3 or more, Under at −4 or less. (Hi-Lo needs +5 and −8.)

### Red/Black (Four Queens)
- Colour of the dealer's upcard at even money; a deuce of your colour pushes. $E = \frac{24n - 26n}{52n} = -\frac1{26}$: **3.85%**, whatever the number of decks.
- **Colour count:** −1 per red card seen, +1 per black.
  - Two decks left at a true count of +7 means 14 more reds than blacks: 59 red, 45 black. With about 5 red deuces, $E(\text{Red}) = \frac{54 - 45}{104} = +\frac9{104}$.
  - With $(26 + k)n$ red and $(26 - k)n$ black cards left (and ranks spread evenly), $E(\text{Red}) = \frac{25k - 26}{676}$, positive for $k > 1$; $E(\text{Black}) = \frac{-25k - 26}{676}$.
  - **Book note:** Bollman's denominator is 52. Simplifying his own numerator gives 676 ($= 13\times52$); the sign test is unchanged.

### Flip Card (Aron Kock / Big Bet Gaming, 2015)
- Pays only on a **player blackjack**, by the dealer's upcard: twice its value to 1 for 2–10. Against an ace:
  - Suited blackjack: ace of the same suit 500–1, otherwise 80–1.
  - Same-colour blackjack: ace of that colour 100–1, otherwise 40–1.
  - Mixed colours: 25–1.
- 6 decks: $p = \frac{192}{4043} \approx \frac1{21}$, split into suited (.0059), same-colour (.0059) and mixed (.0119). Matching-ace odds: $\frac5{310}$ vs $\frac{18}{310}$, and $\frac{11}{310}$ vs $\frac{12}{310}$.
- $E \approx -0.3088$: **30.88%**.

### Pick 'Em Blackjack (Instant 17 / 18 / 19)
- Buy a ready-made 17, 18 or 19 and play it against the dealer. 17 pays 3–2, 18 even money, 19 pays 1–2.
- Edge = payoff × P(win) − P(loss), from the dealer's final-hand distribution:

| Game | 17 | 18 | 19 |
|---|---|---|---|
| 1 deck, S17 | 14.52% | **0.31%** | 1.40% |
| 1 deck, H17 | 14.69% | 1.65% | 2.08% |
| 6 decks, H17 | 15.20% | 2.02% | 2.36% |

- Single-deck S17 dealer: 17 .1458, 18 .1381, 19 .1348, 20 .1758, 21 .1219, bust .2836.
- Instant 18 in a 1-deck S17 game is almost as good as playing your own hand. Elsewhere, play the normal hand.

### Spanish 21 Super Bonus (Muckleshoot, Auburn WA; 8 decks)
- Free: three suited 7s against a dealer 7 pays \$1000 (on a \$25 bet).
- $\frac{4\binom83}{\binom{384}{3}}\cdot\frac{29}{381} \approx \frac{1}{549188}$, worth under 1¢ — sell it for a penny.
- Lost if you split or double, which gives a (weak) reason not to split 7-7 against a 7.

### WINSURE (Roberts, 1990)
- "Insurance" against a dealer natural when the **upcard is a ten**, at 10% of your bet. A win returns your main bet (10–1). With your own natural it's a "SURE WIN": a bonus equal to the bet.
- 6 decks, no aces in your hand: $E = 10\cdot\frac{24}{309} - \frac{285}{309}$, **14.56%**.
- Rounding hurts. A \$21 bet with a \$2.50 WINSURE → 26.99%; with \$3 → 37.86%. Single deck: 10.20%, 23.27%, 34.69%.
- Fair when non-aces : aces = 10 : 1 — so count aces.
- "\$uper In\$urance" (Mohegan Sun): 10–1, capped at ⅕ of the bet, about 23% with 8 decks.

### Super 4 Progressive
- Wins when the **dealer** has a natural. It pays on the 4-card poker hand of the dealer's natural plus your two cards:
  - Diamond royal (A-K-Q-J): the whole progressive pool (from \$50,000). Other royal: 10% of it.
  - Trips \$750; straight \$400; flush \$300; two pair \$200; one colour \$100 (20 for 1); pair \$50; anything else \$25.
  - Dealer ace without a ten: \$10.
- $P(\text{any win}) = \frac1{13} + \frac{16}{663} \approx .1011$ (one deck), .1007 (6 decks).
- Diamond royal with the ace to the dealer: $\frac12\cdot\frac{1}{\binom{52}{4}} = \frac1{541450}$.
- Another bet whose goal opposes the main hand's.

### Destiny 21 (Olaf Vancura)
- Pays on the **number of hits** you take: 1 → 1–1, 2 → 2–1, 3 → 4–1, 4 → 5–1, 5 → 15–1, 6 → 50–1, 7 → 500–1, 8+ → 1000–1. Optional rules cover busts, the dealer's hand, other players' hands, and splits or doubles.
- **The side bet changes your play.**
  - 3-2 against a 6, hit 4 then A: as a soft 20 you'd stand, but as a 10 you can hit risk-free for 4–1.
  - After 3 more, at 13: single-deck bust odds are $\frac{20}{47}$. With "a bust keeps the last win", hitting is worth $5\cdot\frac{27}{47} + 4\cdot\frac{20}{47} \approx \$4.57$ instead of \$4.
- Completed hand lengths (1 billion simulated hands, basic strategy): 2 cards .5281, 3 .3791, 4 .0983, 5 .0181, 6 .0039, 7 .0002.
- $E \approx +0.1425$, a **player** edge of 14.25%. The casino accepts it because the bet is capped (about 20% of the main bet) and chasing hits costs you on the main hand.`,
  },
];
