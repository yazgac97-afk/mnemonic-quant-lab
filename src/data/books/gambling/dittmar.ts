/**
 * Dittmar, Practical Poker Math (ECW, 2008) — lessons paraphrased in English, plus the book's consolidated
 * odds tables (Chapter 4) as data for the "book table" drill. Odds are quoted WILLNOTs : WILLs (against).
 */
import type { GLesson } from './bollman';

const G = 'Dittmar — poker math';

export interface OddsRow { game: 'holdem' | 'omaha'; round: string; hand: string; target: string; odds: string }
const H = (round: string, hand: string, target: string, odds: string): OddsRow => ({ game: 'holdem', round, hand, target, odds });
const O = (round: string, hand: string, target: string, odds: string): OddsRow => ({ game: 'omaha', round, hand, target, odds });

export const DITTMAR_TABLES: OddsRow[] = [
  H('starting hand', 'Any pair', 'dealt', '16 : 1'), H('starting hand', 'A specific pair (e.g. AA)', 'dealt', '220 : 1'), H('starting hand', 'Jacks or better pair', 'dealt', '54.25 : 1'),
  H('starting hand', '22 through TT', 'dealt', '23.6 : 1'), H('starting hand', 'Suited connectors (45 to TJ)', 'dealt', '46.4 : 1'), H('starting hand', 'Suited ace', 'dealt', '26.6 : 1'),
  H('starting hand', 'Any two suited', 'dealt', '3.25 : 1'), H('starting hand', 'Any AK', 'dealt', '81.9 : 1'), H('starting hand', 'AK suited', 'dealt', '330.5 : 1'),
  H('starting hand', 'Two unpaired big cards (J+)', 'dealt', '12.8 : 1'), H('starting hand', 'Any ace', 'dealt', '5.9 : 1'),
  H('flop', 'Pocket pair', 'set only', '8.28 : 1'), H('flop', 'Pocket pair', 'set or full house', '7.5 : 1'), H('flop', 'Pocket pair', 'full house', '101.1 : 1'), H('flop', 'Pocket pair', 'quads', '407.3 : 1'),
  H('flop', 'Pocket pair', 'set or better', '7.3 : 1'), H('flop', 'Pocket pair', 'two pair', '5.19 : 1'), H('flop', 'Suited connectors', 'flush draw', '8.14 : 1'), H('flop', 'Suited connectors', 'flush', '117.8 : 1'),
  H('flop', 'Suited connectors', 'straight draw', '9.2 : 1'), H('flop', 'Suited connectors', 'straight', '75.56 : 1'), H('flop', 'Two unpaired cards', 'pair either hole card', '2.45 : 1'),
  H('flop', 'Two unpaired cards', 'pair both hole cards', '48.49 : 1'), H('flop', 'Two unpaired cards', 'a set of either', '73.24 : 1'), H('flop', 'Two cards to a royal', 'royal flush', '19,599 : 1'),
  H('turn', 'Pair', 'set', '22.5 : 1'), H('turn', 'Four-flush', 'flush', '4.22 : 1'), H('turn', 'Open-ended straight draw', 'straight', '4.9 : 1'), H('turn', 'Gutshot', 'straight', '10.75 : 1'),
  H('turn', 'Open-ender + four-flush', 'straight or flush', '2.1 : 1'), H('turn', 'Two pair', 'full house', '10.75 : 1'), H('turn', 'Set', 'full house or better', '5.7 : 1'), H('turn', 'Two unpaired cards', 'pair either hole card', '6.8 : 1'),
  H('turn + river', 'Pair', 'set or better', '9.8 : 1'), H('turn + river', 'Four-flush', 'flush', '1.86 : 1'), H('turn + river', 'Open-ended straight draw', 'straight', '2.18 : 1'), H('turn + river', 'Gutshot', 'straight', '5.07 : 1'),
  H('turn + river', 'Open-ender + four-flush', 'straight or flush', '0.85 : 1'), H('turn + river', 'Two pair', 'full house or better', '5.1 : 1'), H('turn + river', 'Set', 'full house or better', '1.95 : 1'),
  H('runner-runner', 'One pair', 'full house or better', '37.6 : 1'), H('runner-runner', 'Open three-straight', 'straight', '21.52 : 1'), H('runner-runner', 'One-gap three-straight', 'straight', '32.8 : 1'),
  H('runner-runner', 'Backdoor flush draw', 'flush', '23 : 1'), H('runner-runner', 'Two pair', 'quads', '539.5 : 1'),
  H('river', 'Pair', 'two pair', '2.8 : 1'), H('river', 'Pair', 'set', '22 : 1'), H('river', 'Two pair', 'full house', '10.5 : 1'), H('river', 'Set', 'quads', '45 : 1'),
  H('river', 'Open-ended straight draw', 'straight', '4.75 : 1'), H('river', 'Gutshot', 'straight', '10.75 : 1'), H('river', 'Four-flush', 'flush', '4.11 : 1'), H('river', 'Four-flush + open-ender', 'straight or flush', '2.01 : 1'),
  O('starting hand', 'AAxx (exactly two aces)', 'dealt', '39 : 1'), O('starting hand', 'A2xx', 'dealt', '12.8 : 1'), O('starting hand', 'A23x', 'dealt', '85.3 : 1'), O('starting hand', 'AA2x', 'dealt', '239 : 1'),
  O('starting hand', 'AA23', 'dealt', '2,819.1 : 1'), O('starting hand', 'AA23 double suited', 'dealt', '22,559.4 : 1'),
  O('flop', 'AA23', 'nut low draw', '0.35 : 1'), O('flop', 'AA23', 'nut low', '4.4 : 1'), O('flop', 'A2xx', 'nut low draw', '0.8 : 1'), O('flop', 'A2xx', 'nut low', '3.5 : 1'), O('flop', 'A2xx', 'wheel', '269.3 : 1'),
  O('flop', 'A3xx', 'nut low', '26 : 1'), O('turn', 'Low draw', 'low', '1.8 : 1'), O('turn', 'Low draw with a backup low card', 'low', '1.1 : 1'), O('turn', 'Flush draw', 'flush', '4 : 1'),
  O('turn', 'Open-ended straight draw', 'straight', '4.6 : 1'), O('turn', 'Set', 'full house or quads', '5.4 : 1'), O('turn + river', 'Low draw', 'low', '1.03 : 1'), O('turn + river', 'Flush draw', 'flush', '1.75 : 1'),
  O('turn + river', 'Set', 'full house or quads', '1.9 : 1'), O('runner-runner', 'Backdoor low draw', 'low', '5.2 : 1'), O('runner-runner', 'Backdoor flush draw', 'flush', '26.5 : 1'),
  O('river', 'Low draw', 'low', '1.75 : 1'), O('river', 'Flush draw', 'flush', '3.9 : 1'), O('river', 'Open-ended straight draw', 'straight', '4.5 : 1'), O('river', 'Gutshot', 'straight', '10 : 1'),
];

export const DITTMAR: GLesson[] = [
  {
    id: 'd1', group: G, title: '1 · Game theory in poker', practice: ['pk-potodds', 'pk-ev'],
    md: `### Where game theory comes from
- **Bernoulli:** expected utility and diminishing returns, useful when pricing no-limit bets.
- **Bayes:** probability as inference. Dittmar mentions he has used Bayesian AI systems to trade derivatives.
- **Cournot:** best response. **Borel** (1920s): imperfect information, mixed strategies, credibility. **von Neumann & Morgenstern** (1944).
- **Julia Robinson:** iterative solution of games. **John Nash:** equilibrium; one third of the 1994 Nobel.

### Game theory at the poker table
- **Two goals:** (1) study and understand the opposition, (2) build an efficient strategy that dominates it.
- **The *antithesis* of what the opponent expects, not just the "correct" reply.** Facing an obvious bluff with a hand that can't win, the correct play is to fold; the antithesis is to raise and make *him* fold. That is a **move**.
- **In tournaments** good hands don't come often enough, so you must know when a move is likely to work.
- **Formally,** poker is an **asynchronous, non-cooperative, zero-sum, dynamic game of mixed strategies** under common but incomplete knowledge.
  - Winners turn the common information (pot, board, betting) into *more complete* knowledge.
- **Game theory assumes** equal knowledge and rational players. At a poker table neither holds, and the edge comes from exploiting that.
- **Equilibrium vs evolution:** in theory a Nash equilibrium is where no one gains by switching. In real poker, a good player's strategy keeps evolving, forcing opponents to adapt, so true equilibrium is rare.

### Efficiency and diminishing returns
- **A player's "Mo" (power)** = table image + stack size + hand strength. Rich in one, you can lean on the other two.
- **In tournaments** a stack's value decays with time, so **price** each bet: what price prices him *out*, what price prices him *in*, and the cheapest bet that gets the result.
- **Big stacks:** "the big stack must knock out the short stacks" is the old wisdom. Game theory says: **don't pump up the short stacks**. Rising blinds will eliminate most of them.

### Total Odds
- **The hardest calculation in poker:** your total chance of winning the pot = P(your hand is or becomes best) **plus** P(the right move makes them fold), using what you know about your opponents.`,
  },
  {
    id: 'd2', group: G, title: '2 · Odds vs probability, combinations, money odds, expectation, Total Odds', practice: ['pk-start', 'pk-combos', 'pk-potodds', 'pk-ev', 'pk-convert'],
    md: `### Odds and probability are the same information
- **Odds** are quoted **WILLNOTs : WILLs** (against). **Probability** $= \\frac{\\text{WILLs}}{\\text{Total}}$. Any two of WILLs, WILLNOTs, Total give the third.
- **First card an ace:** 48 : 4 = **12 : 1** against; $P = 4/52 = 7.69\\%$.
- **Converting:**

$$\\text{odds } a:1 \\Rightarrow P = \\frac{1}{a+1} \\qquad P \\Rightarrow \\text{odds } \\frac{1-P}{P} : 1$$

  - 12 : 1 means 1 WILL in 13, so .076923. Back again: .923077 / .076923 = 12.
- **Multiplying component probabilities works too.** Pocket aces: $\\tfrac{4}{52}\\cdot\\tfrac{3}{51} = \\tfrac{6}{1326} = .0045249$, i.e. **220 : 1**.

### Combinations, permutations, factorials
- **Comb(n, k)** $= \\binom{n}{k}$:
  - starting hands $\\binom{52}{2} = 1{,}326$
  - flops after your two cards $\\binom{50}{3} = 19{,}600$
  - pairs of aces $\\binom{4}{2} = 6$
  - 4-team parlays from 10 picks: 210
- **Lottery (5 of 47 plus 1 of 27):** $1{,}533{,}939 \\times 27 = 41{,}416{,}353$. With a half cash settlement and a third in tax, the jackpot must be about \\$125 million before a \\$1 ticket has positive EV.
- **Perm(n, k):** ordered draws (2,652 two-card orders; 336 trifectas from 8 horses). **Factorials** are mostly about orderings and rarely used in poker.

### Money odds and expectation
- **"The odds tell you the risk; the pot tells you the reward."** If the money odds beat the odds against winning, the bet has positive expectation.
- **Pot odds:** money in the pot (including this round's bets) to the cost of calling. \\$600 pot + \\$100 bet with \\$100 to call is **7 : 1**.
  - Break-even calling equity $= \\frac{\\text{call}}{\\text{pot after your call}}$.
- **Implied odds:** add your best estimate of money that will come in on later streets. That can justify a draw the pot alone doesn't pay for.
- **Expectation is long run:** a 12 : 1 shot paid 15 : 1 at \\$100 loses 12 of 13 times, yet nets \\$300 per 13 tries, **+\\$23.08 per bet**.
  - Short-run swings are normal (down \\$2,000 after 20 tries). Only two things stop the profit: stopping the bet, or a bankroll too small to ride the swings.
- **Expectations sum to zero** across the players: your +23.08 is the bookmaker's −23.08.

### Total Odds and Real Expectation
- **Real expectation** compares your **Total Odds** of winning (hand odds plus fold equity) with the money odds for the whole strategy.
- **Example:** on the button before the river with a 25% draw, you need 4 : 1 on hand odds alone. If both opponents fold to a bet 50% of the time, your total chance is about 60%, and you can profit with as little as about 2 : 1.
- **The warning cuts both ways:** playing an *underlay* loses money, and so does passing up a positive-EV opportunity.`,
  },
  {
    id: 'd3', group: G, title: '3 · Texas Hold’em: starting hands, flop, turn, river, runner-runner', practice: ['pk-worked', 'pk-start', 'pk-flop', 'pk-outs', 'pk-turn', 'pk-two', 'pk-river', 'pk-rule', 'pk-runner', 'pk-table'],
    md: `### Method
Every calculation is either a **comparison of sets** (Total, WILLs, WILLNOTs) or a **product of probabilities**. The only number that changes from draw to draw is the count of outs.

### Starting hands (out of 1,326)

| Hand | Prob. | Odds |
|---|---|---|
| Any pair (78 combos) | 5.9% | 16 : 1 |
| A specific pair (6) | 0.452% | 220 : 1 |
| Any two suited (312) | 23.53% | 3.25 : 1 |
| Any AK (16) | 1.2% | 81.9 : 1 |
| AK suited (4) | 0.30% | 330.5 : 1 |
| Any ace | 14.50% | 5.9 : 1 |
| Two unpaired cards J or higher | 7.2% | 12.8 : 1 |
| Suited connectors 45–TJ | 2.10% | 46.4 : 1 |

### Before the flop (out of $\\binom{50}{3} = 19{,}600$ flops)
- **Pocket pair → set or full house:** one of your 2 cards plus any two of the other 48 gives $2\\binom{48}{2} = 2{,}256$ flops. Add 48 flopped trips of another rank: **2,304**.
  - $17{,}296 : 2{,}304 = 7.5 : 1$ (about 11.8%). A set alone is 8.28 : 1; quads 407.3 : 1.
- **Suited cards:** flush draw 8.14 : 1, flush 117.8 : 1.
- **Unpaired cards:** pair either hole card 2.45 : 1 (≈ 29%); pair both 48.49 : 1.

### After the flop: 47 unseen cards
- **The turn:** odds = (47 − outs) : outs.
  - An open-ender has 8 outs: 39 : 8 = **4.9 : 1**. A four-flush: 4.22 : 1. A gutshot: 10.75 : 1.
- **Turn and river together** ($\\binom{47}{2} = 1{,}081$ two-card runouts), for an open-ender:
  - Exactly one straight card: $8 \\times 39 = 312$. Two straight cards: $\\binom{8}{2} = 28$.
  - Total **340**, so $741 : 340 = 2.18 : 1$.
  - Four possibilities: miss both, hit the turn, hit the river, hit both.
- **Use this only if you will see both cards.** If more betting follows on the turn, use the one-card odds.
- **Runner-runner** (you need help on both cards):
  - Open three-straight (3 rank pairs × 16 = 48 runouts): $1{,}033 : 48 = 21.52 : 1$.
  - Backdoor flush: 23 : 1. These rarely justify a call by themselves.

### Before the last card: 46 unseen
- **The open-ender** is 38 : 8 = **4.75 : 1**, slightly better than on the turn: one fewer non-out among the unseen cards.
- **The river is the last chance to earn:** with the best hand, bet for value. Every bet with money odds better than the risk odds wins in the long run.

### Quick rule (not Dittmar's tables, but standard)
- **Equity ≈ outs × 4** with two cards to come and **× 2** with one.
- **It overstates big draws:** 15 outs give 60% by the rule but about 54% exactly.`,
  },
  {
    id: 'd4', group: G, title: '5 · Omaha Hi-Lo: starting hands, scooping, nut draws, outs', practice: ['om-worked', 'om-start', 'om-outs', 'om-table'],
    md: `### Why Omaha is different
- **Four hole cards, use exactly two.** Each hand is really $\\binom{4}{2} = 6$ two-card hands, and in a 10-handed game 45 of the 52 cards are in play. The nuts are often out.
- **Aces:** pocket aces are 220 : 1 in Hold'em but AAxx is **39 : 1** in Omaha.
  - At a 10-handed table someone has aces about once every 22 Hold'em hands, but about once every 4 Omaha hands.
- **Exactly two aces:** $\\binom{4}{2}\\binom{48}{2} = 6 \\times 1{,}128 = 6{,}768$ of $\\binom{52}{4} = 270{,}725$ hands = 2.5%.
  - Three or four of a rank is *bad* in Omaha: 4 hidden aces is a disaster.
- **"Nut-peddling":** hold the nuts or draw to them.

### Hi-Lo: scoop or suffer
- **The low:** 8-or-better, using exactly two hole cards plus three board cards.
- **Scooping** is everything. With 4 players in for \\$200 each (\\$800 pot): scoop is +\\$600, half is +\\$200, a quartered low is \\$0.
- **Heads-up \\$1,000 pot** with your nut low quartered: you get \\$250 back for \\$500, a \\$250 loss.
- **Three-way \\$1,200 pot:** the nut low alone wins \\$600 for \\$400 (+\\$200); a scoop wins +\\$800.
- **Lesson:** never chase marginal hands in either direction. Prefer two-way hands, A2 with suits and backup low cards.

### Starting hands (odds against being dealt)
- **A2xx** 12.8 : 1; **A23x** 85.3 : 1; **AA2x** 239 : 1; **AA23** 2,819.1 : 1 (double suited 22,559.4 : 1).
- **Two pair** 47.2 : 1. About 83% of hands are "probably not playable".

### The flop ($\\binom{48}{3} = 17{,}296$ flops)

| Hand | Result | Odds against |
|---|---|---|
| AA23 | nut low draw | 0.35 : 1 |
| AA23 | nut low | 4.4 : 1 |
| A2xx | nut low draw | 0.8 : 1 |
| A2xx | nut low | 3.5 : 1 |
| A2xx | wheel | 269.3 : 1 |
| A3xx | nut low | 26 : 1 |

### Later streets: 45 unseen after the flop, 44 on the river

| Draw | Turn | Turn + river | River |
|---|---|---|---|
| Low draw | 1.8 : 1 | 1.03 : 1 | 1.75 : 1 |
| Low draw with a backup low card | 1.1 : 1 | 0.4 : 1 | 1.1 : 1 |
| Flush draw | 4 : 1 | 1.75 : 1 | 3.9 : 1 |
| Open-ended straight | 4.6 : 1 | 2.1 : 1 | 4.5 : 1 |
| Set → full house or quads | 5.4 : 1 | 1.9 : 1 | — |

- **Counterfeiting:** board cards can duplicate your low cards and kill your low (a low draw or made low is counterfeited 6.5 : 1 on the turn).
- **A made straight or flush** faces the board pairing 4 : 1 on the turn.`,
  },
];
