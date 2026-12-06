/**
 * Selected end-of-chapter exercises from Bollman, *Basic Gambling Mathematics* (2nd ed.), chapters 2–5.
 * Prompts are paraphrased; every answer is computed here from first principles and matches the book's
 * "Answers to Selected Exercises" (checked in tests/bollman-ex.test.ts). Worked solutions are ours —
 * the book only lists final answers.
 */
export type ExAnswer =
  | { kind: 'num'; value: number; tol: number; unit?: string; asPct?: boolean }
  | { kind: 'choice'; choices: string[]; correct: number };

export interface BookEx {
  n: string; // exercise number in the book
  group: 'roulette' | 'craps' | 'blackjack';
  prompt: string;
  answer: ExAnswer;
  book: number | string; // the value printed in the book's answer key (for the test)
  solution: string[];
  rationale: string;
}

const pctA = (x: number, tol = 0.02): ExAnswer => ({ kind: 'num', value: 100 * x, tol, unit: '%', asPct: true });
const probA = (x: number, tol = 0.0005): ExAnswer => ({ kind: 'num', value: x, tol, unit: 'p' });
const w = (s: number) => (s < 2 || s > 12 ? 0 : 6 - Math.abs(s - 7)); // ways to roll s with 2d6
const p2 = (x: number) => (100 * x).toFixed(2);

/** HA of a bet on n of N pockets paying (P − n)/n to 1 — independent of n */
const haPockets = (N: number, P: number) => (N - P) / N;

const sum14 = (() => { let s = 0; for (let i = 2; i <= 12; i++) s += w(i) * w(14 - i); return s; })(); // 146
const noRepeat16 = (() => { let p = 1; for (let k = 0; k < 16; k++) p *= (38 - k) / 38; return p; })();

const HA_NOTE = 'House advantage = −(expected value of a 1-unit bet).';

export const BOLLMAN_EX: BookEx[] = [
  // ------------------------------------------------------------------ chapter 2: roulette
  {
    n: '2.1', group: 'roulette', book: 5.13,
    prompt: 'Sands Roulette uses a wheel with 39 pockets (1–36 plus 0, 00 and 000). If the casino paid **36–1** on a single number instead of 35–1, what would the house advantage be (in %)?',
    answer: pctA(2 / 39),
    solution: ['$E = 36 \\cdot \\tfrac{1}{39} + (-1) \\cdot \\tfrac{38}{39} = -\\tfrac{2}{39}$', `HA $= \\tfrac{2}{39} \\approx ${p2(2 / 39)}\\%$`],
    rationale: 'Even with a better payoff, the third green pocket keeps the edge (5.13%) slightly below — not above — an ordinary American wheel’s 5.26%. ' + HA_NOTE,
  },
  {
    n: '2.1', group: 'roulette', book: '2.56 (second part)',
    prompt: 'Same 39-pocket Sands Roulette wheel, but now a single number pays **37–1**. What is the house advantage (in %)?',
    answer: pctA(1 / 39),
    solution: ['$E = 37 \\cdot \\tfrac{1}{39} - \\tfrac{38}{39} = -\\tfrac{1}{39}$', `HA $\\approx ${p2(1 / 39)}\\%$`],
    rationale: 'Each extra unit of payoff on a 1-in-39 bet gives back 1/39 ≈ 2.56% of edge. The fair payoff would be 38–1.',
  },
  {
    n: '2.2b', group: 'roulette', book: 12,
    prompt: 'A wheel has 36 numbers and **z** zeros, and a bet on n numbers still pays $\\frac{36-n}{n}$ to 1. What is the smallest number of zeros for which the house advantage reaches **25%** — the low end of keno?',
    answer: { kind: 'num', value: 12, tol: 0 },
    solution: ['$E(z) = -\\frac{z}{36 + z}$ for every bet (Exercise 2.2a).', '$\\frac{z}{36+z} \\ge 0.25 \\iff 4z \\ge 36 + z \\iff z \\ge 12$'],
    rationale: 'Bollman’s point: keno is about as bad as roulette on a wheel with twelve zero pockets.',
  },
  {
    n: '2.6', group: 'roulette', book: 4.0,
    prompt: 'Royal Roulette has **50** pockets (48 cards 2–K, one ace, one joker). A bet on n cards pays $\\frac{48-n}{n}$ to 1. What is the common house advantage (in %)?',
    answer: pctA(haPockets(50, 48)),
    solution: ['$E = \\frac{n}{50} \\cdot \\frac{48-n}{n} - \\frac{50-n}{50} = \\frac{48 - n - 50 + n}{50} = -\\frac{2}{50}$', 'HA $= 4.00\\%$ for every bet.'],
    rationale: 'Two “house” pockets out of 50 give the same structure as an American wheel (2 of 38), but spread over more pockets, so the edge is smaller: 4% vs 5.26%.',
  },
  {
    n: '2.7', group: 'roulette', book: 2.04,
    prompt: '“European” Royal Roulette removes the joker: **49** pockets, but the payoffs stay at $\\frac{48-n}{n}$ to 1. What is the house advantage (in %)?',
    answer: pctA(haPockets(49, 48)),
    solution: ['$E = \\frac{n}{49}\\cdot\\frac{48-n}{n} - \\frac{49-n}{49} = -\\frac{1}{49}$', `HA $\\approx ${p2(1 / 49)}\\%$`],
    rationale: 'Removing one losing pocket halves the edge — exactly as going from an American (00) to a European (single-zero) wheel cuts 5.26% to 2.70%.',
  },
  {
    n: '2.8', group: 'roulette', book: 6.25,
    prompt: 'Super 64 Roulette has **64** pockets; a bet on n numbers pays $\\frac{60-n}{n}$ to 1. Find the house advantage (in %).',
    answer: pctA(haPockets(64, 60)),
    solution: ['$E = \\frac{n}{64}\\cdot\\frac{60-n}{n} - \\frac{64-n}{64} = -\\frac{4}{64}$', 'HA $= 6.25\\%$'],
    rationale: 'General rule: with N pockets and payoffs “as if” there were P, the edge is $(N-P)/N$ on every bet.',
  },
  {
    n: '2.10a', group: 'roulette', book: 1.37,
    prompt: 'Roulette 73 has 73 pockets (1–72 and 0). A bet on n numbers pays $\\frac{72-n}{n}$ to 1. What is the common house advantage (in %)?',
    answer: pctA(haPockets(73, 72)),
    solution: ['$E = -\\frac{1}{73}$', `HA $\\approx ${p2(1 / 73)}\\%$`],
    rationale: 'One zero among 73 pockets: the lowest edge of the wheels in the chapter.',
  },
  {
    n: '2.15a', group: 'roulette', book: 5.45,
    prompt: '55-card Triple Flop Roulette uses 52 cards plus 3 jokers. Bets on n cards (1, 2, 4, 13 or 26) pay $\\frac{52-n}{n}$ to 1. What is the house advantage (in %)?',
    answer: pctA(haPockets(55, 52)),
    solution: ['$E = -\\frac{3}{55}$', `HA $\\approx ${p2(3 / 55)}\\%$`],
    rationale: 'The three jokers play the role of three green zeros.',
  },
  {
    n: '2.15b', group: 'roulette', book: 12.72,
    prompt: 'In the same 55-card game, a double-street bet covers **8** cards and pays **5–1** (the formula would give 5½–1). Find the house advantage (in %).',
    answer: pctA(7 / 55),
    solution: ['$E = 5 \\cdot \\frac{8}{55} - \\frac{47}{55} = -\\frac{7}{55}$', `HA $\\approx ${p2(7 / 55)}\\%$ (the book prints 12.72%)`],
    rationale: 'Rounding a payoff down from 5½ to 5 more than doubles the edge — rounding is where casinos make a lot of their money.',
  },
  {
    n: '2.15c', group: 'roulette', book: 7.27,
    prompt: 'The 55-card game’s “basket” bet covers 3 cards (jokers and aces) and pays **16–1**. Find the house advantage (in %).',
    answer: pctA(4 / 55),
    solution: ['$E = 16 \\cdot \\frac{3}{55} - \\frac{52}{55} = -\\frac{4}{55}$', `HA $\\approx ${p2(4 / 55)}\\%$`],
    rationale: 'Like the American basket (0-00-1-2-3) bet, the 3-card combination pays less than the formula would suggest.',
  },
  {
    n: '2.24', group: 'roulette', book: 0.0246,
    prompt: 'A results board shows the last **16** spins of an American (38-pocket) wheel. What is the probability that **no number appears twice** on the board?',
    answer: probA(noRepeat16),
    solution: ['$P = \\frac{38}{38}\\cdot\\frac{37}{38}\\cdots\\frac{23}{38} = \\frac{{}_{38}P_{16}}{38^{16}}$', `$\\approx ${noRepeat16.toFixed(4)}$`],
    rationale: 'About 97.5% of the time some number has repeated — so a “hot” number on the board is the normal state of affairs, not a signal (the birthday problem).',
  },
  // ------------------------------------------------------------------ chapter 3: dice
  {
    n: '3.1', group: 'craps', book: 0.0384,
    prompt: 'An astragalus (knucklebone) lands on its 4 faces with probabilities .40, .40, .10 and .10 (F. N. David). Four are tossed. “Venus” is when all four faces appear. What is P(Venus)?',
    answer: probA(24 * 0.4 * 0.4 * 0.1 * 0.1),
    solution: ['There are $4! = 24$ ways to assign the four different faces to the four bones.', '$P = 24 \\times 0.4 \\times 0.4 \\times 0.1 \\times 0.1 = 0.0384$'],
    rationale: 'Counting orderings × probability of one ordering — the same multiplication principle used for poker hands and dice.',
  },
  {
    n: '3.2', group: 'craps', book: 0.0514,
    prompt: 'With the same astragali (face probabilities .40, .40, .10, .10), what is the probability that all **four** show the **same** face?',
    answer: probA(2 * 0.4 ** 4 + 2 * 0.1 ** 4),
    solution: ['$P = 2(0.4)^4 + 2(0.1)^4 = 0.0512 + 0.0002 = 0.0514$'],
    rationale: 'Mutually exclusive events (all-face-1, all-face-2, …) add — the First Addition Rule.',
  },
  {
    n: '3.4', group: 'craps', book: 9.09,
    prompt: 'The Big 6 bet wins if a 6 is rolled before a 7, and pays **even money**. What is its house advantage (in %)?',
    answer: pctA(1 / 11),
    solution: ['$P(6 \\text{ before } 7) = \\frac{5}{5+6} = \\frac{5}{11}$', '$E = \\frac{5}{11} - \\frac{6}{11} = -\\frac{1}{11} \\approx -9.09\\%$', 'A Place bet on 6 pays 7–6 on the same event: HA ≈ 1.52%.'],
    rationale: 'Same event, different payoff: the Big 6 is six times worse than placing the 6 — which is why New Jersey banned it.',
  },
  {
    n: '3.5b', group: 'craps', book: 16.67,
    prompt: 'Under 7 pays even money if the next roll is 2–6. What is its house advantage (in %)? (Over 7 is symmetric.)',
    answer: pctA(6 / 36),
    solution: ['$P(\\text{sum} < 7) = \\frac{1+2+3+4+5}{36} = \\frac{15}{36}$', '$E = \\frac{15}{36} - \\frac{21}{36} = -\\frac{6}{36} \\approx -16.67\\%$', 'The “7” bet paying 5 for 1 (4–1): $4\\cdot\\frac{6}{36} - \\frac{30}{36} = -\\frac{6}{36}$ — the same 16.67%.'],
    rationale: 'The 7 is the most likely total and it is the casino’s: all three bets carry a one-in-six edge.',
  },
  {
    n: '3.5c', group: 'craps', book: 8.33,
    prompt: 'Low Dice pays **1–1** if the next roll is 3–6 and **5 for 1** (4–1) on a 2. What is its house advantage (in %)?',
    answer: pctA(3 / 36),
    solution: ['$P(3\\text{–}6) = \\frac{14}{36}$, $P(2) = \\frac{1}{36}$, $P(\\text{lose}) = \\frac{21}{36}$', '$E = \\frac{14}{36} + 4\\cdot\\frac{1}{36} - \\frac{21}{36} = -\\frac{3}{36} \\approx -8.33\\%$'],
    rationale: 'The bonus on the 2 halves the edge relative to Under 7 — still a poor bet.',
  },
  {
    n: '3.8', group: 'craps', book: '10–1',
    prompt: 'A Hardway Odds bet on a point of **6** pays only if the 6 is made the **hard** way (3–3) before a 7; otherwise it loses. What “x to 1” payoff makes it a fair (0%) bet? Enter x.',
    answer: { kind: 'num', value: 10, tol: 0 },
    solution: ['The bet resolves on any 6 or 7: $5 + 6 = 11$ ways. It wins on 1 of them (3–3).', '$P(\\text{win}) = \\frac{1}{11}$ → fair odds $10$ to $1$.', 'On a point of 4 or 10: $\\frac{1}{3+6} = \\frac19$ → 8–1.'],
    rationale: 'Fair odds are always (losing ways):(winning ways) among the outcomes that settle the bet.',
  },
  {
    n: '3.10', group: 'craps', book: 'Yes',
    prompt: 'A street hustler offers **even money** that the shooter rolls a 7 before rolling either a 9 or an 11. Is this a fair bet?',
    answer: { kind: 'choice', choices: ['Yes — it is fair', 'No — the hustler has the edge', 'No — the shooter has the edge'], correct: 0 },
    solution: ['$P(9) + P(11) = \\frac{4}{36} + \\frac{2}{36} = \\frac{6}{36} = P(7)$', 'Equal chances, even money: fair.'],
    rationale: 'The bet sounds favourable to the 7, but 9 and 11 together have exactly as many ways as 7.',
  },
  {
    n: '3.18', group: 'craps', book: 0.83,
    prompt: 'A \\$1 **Put** bet on 8 (a Pass bet made after the point is set, paying even money) is backed with **10×** odds (paid at true odds). What is the house advantage on the total amount bet (in %)?',
    answer: pctA((1 / 11) / 11),
    solution: ['Flat part: $P(8 \\text{ before } 7) = \\frac{5}{11}$, so $E = \\frac{5}{11} - \\frac{6}{11} = -\\frac{1}{11}$.', 'The \\$10 odds bet has $E = 0$.', '$\\text{HA} = \\frac{1/11}{1 + 10} \\approx 0.83\\%$'],
    rationale: 'A Put bet skips the favourable come-out roll, so it is worse than Pass — but large free odds dilute its edge.',
  },
  {
    n: '3.19', group: 'craps', book: 16,
    prompt: 'A Put bet on **4** loses $\\frac13$ of a unit on average. What is the smallest **whole-number odds multiple** that brings the combined house advantage **below 2%**?',
    answer: { kind: 'num', value: 16, tol: 0 },
    solution: ['$P(4 \\text{ before } 7) = \\frac{3}{9} = \\frac13$, so $E_{\\text{flat}} = \\frac13 - \\frac23 = -\\frac13$.', 'With $m\\times$ odds: HA $= \\frac{1/3}{1+m} < 0.02 \\iff 1 + m > 16.67 \\iff m \\ge 16$.'],
    rationale: 'Putting the 4 throws away a third of the flat bet; it takes 16× odds to dilute that under 2%.',
  },
  {
    n: '3.27', group: 'craps', book: '6/7',
    prompt: 'On average, how many **different** doubles (1–1, 2–2, …, 6–6) are rolled before a 7 appears? (Answer as a decimal.)',
    answer: { kind: 'num', value: 6 / 7, tol: 0.002 },
    solution: ['For one particular double: it has 1 way, a 7 has 6 ways, so $P(\\text{double before } 7) = \\frac{1}{7}$.', 'By linearity of expectation over the 6 doubles: $6 \\times \\frac17 = \\frac67 \\approx 0.857$.'],
    rationale: 'Linearity of expectation turns a messy “how many” question into a sum of simple indicator probabilities — the method behind the All Tall Small and Repeater side bets.',
  },
  {
    n: '3.30', group: 'craps', book: 11.11,
    prompt: 'The 3-Way Seven bet puts one unit on each way to roll 7 (6–1, 5–2, 4–3); each unit pays **15–1** if that combination comes up. Find the house advantage (in %).',
    answer: pctA(4 / 36),
    solution: ['Each specific combination (e.g. 6–1 in either order) has probability $\\frac{2}{36}$.', '$E = 15\\cdot\\frac{2}{36} - \\frac{34}{36} = -\\frac{4}{36} \\approx -11.11\\%$ per unit.'],
    rationale: 'Better than Any Seven (16.67%), but still one of the worst bets on the table.',
  },
  {
    n: '3.31a', group: 'craps', book: 0.1127,
    prompt: 'The 14 bet wins if **two successive rolls** of 2d6 add up to 14. What is the probability of winning?',
    answer: probA(sum14 / 1296),
    solution: ['$P = \\sum_{s} P(s)\\,P(14 - s)$ over $s = 2, \\dots, 12$.', '$= \\frac{1\\cdot1 + 2\\cdot2 + 3\\cdot3 + 4\\cdot4 + 5\\cdot5 + 6\\cdot6 + 5\\cdot5 + 4\\cdot4 + 3\\cdot3 + 2\\cdot2 + 1\\cdot1}{1296}$', `$= \\frac{${sum14}}{1296} \\approx ${(sum14 / 1296).toFixed(4)}$`],
    rationale: 'A convolution: the distribution of the sum of two independent rolls.',
  },
  {
    n: '3.31b', group: 'craps', book: 9.88,
    prompt: 'The 14 bet (two successive rolls totalling 14, probability $\\frac{146}{1296}$) pays **7–1**. What is its house advantage (in %)?',
    answer: pctA(1 - 8 * sum14 / 1296),
    solution: ['$E = 7 \\cdot \\frac{146}{1296} - \\frac{1150}{1296} = -\\frac{128}{1296}$', `HA $\\approx ${p2(128 / 1296)}\\%$`],
    rationale: 'Fair odds would be about 7.9–1; paying 7–1 leaves nearly a 10% edge.',
  },
  {
    n: '3.31c', group: 'craps', book: 8.8,
    prompt: 'The 14 bet now pays **14–1** when the 14 is made as a 2 and a 12 (either order), and 7–1 otherwise. Find the new house advantage (in %).',
    answer: pctA(114 / 1296),
    solution: ['$P(2\\text{ then }12 \\text{ or } 12\\text{ then }2) = \\frac{2}{1296}$, other 14s: $\\frac{144}{1296}$.', '$E = 7\\cdot\\frac{144}{1296} + 14\\cdot\\frac{2}{1296} - \\frac{1150}{1296} = -\\frac{114}{1296}$', `HA $\\approx ${p2(114 / 1296)}\\%$`],
    rationale: 'A rare bonus moves the edge only a little — rare events carry little expected value.',
  },
  {
    n: '3.33', group: 'craps', book: 5.56,
    prompt: 'The Midway bet wins if the next roll is 6, 7 or 8, paying **1–1**, except a hard 6 or hard 8 pays **2–1**. Find the house advantage (in %).',
    answer: pctA(2 / 36),
    solution: ['$P(6,7,8) = \\frac{5+6+5}{36} = \\frac{16}{36}$, of which hard 6 and hard 8 are $\\frac{2}{36}$.', '$E = 1\\cdot\\frac{14}{36} + 2\\cdot\\frac{2}{36} - \\frac{20}{36} = -\\frac{2}{36} \\approx -5.56\\%$'],
    rationale: 'The three most common totals still win less than half the time (16 of 36).',
  },
  {
    n: '3.34', group: 'craps', book: 16.67,
    prompt: 'A one-roll bet wins if the next roll is a **prime** (2, 3, 5, 7, 11) and pays **2 for 1** (even money). Find its house advantage (in %).',
    answer: pctA(6 / 36),
    solution: ['Ways: $1 + 2 + 4 + 6 + 2 = 15$, so $P = \\frac{15}{36}$.', '$E = \\frac{15}{36} - \\frac{21}{36} = -\\frac{6}{36} \\approx -16.67\\%$'],
    rationale: 'Watch the “for” vs “to”: 2 for 1 means you get your 1 back plus 1 — that is 1 to 1.',
  },
  // ------------------------------------------------------------------ chapter 5: blackjack
  {
    n: '5.16', group: 'blackjack', book: 0.0483,
    prompt: 'In a **single-deck** game, what is the probability of being dealt a natural (ace + ten-value card)?',
    answer: probA(128 / (2704 - 52)),
    solution: ['$P = 2 \\cdot \\frac{4n}{52n} \\cdot \\frac{16n}{52n - 1} = \\frac{128n}{2704n - 52}$', `$n = 1$: $\\frac{128}{2652} \\approx ${(128 / 2652).toFixed(4)}$`],
    rationale: 'Fewer decks → more naturals: once an ace is out, a ten is relatively more likely in a small deck. That is one reason single-deck games are friendlier to the player.',
  },
  {
    n: '5.16', group: 'blackjack', book: 0.0475,
    prompt: 'In a **6-deck** shoe, what is the probability of being dealt a natural?',
    answer: probA((128 * 6) / (2704 * 6 - 52)),
    solution: ['$P = 2 \\cdot \\frac{4n}{52n} \\cdot \\frac{16n}{52n - 1} = \\frac{128n}{2704n - 52}$ with $n = 6$', `$= \\frac{768}{16172} \\approx ${(768 / 16172).toFixed(4)}$`, 'As $n \\to \\infty$: $\\frac{128}{2704} = \\frac{8}{169} \\approx 0.0473$.', '**Book note:** the answer key prints the formula as $\\frac{128}{2704n - 52}$ — the numerator should be $128n$ (its own table values .0483, .0478, .0476, .0475 only fit $128n$).'],
    rationale: 'The infinite-deck value 8/169 is a good approximation for shoe games. Always sanity-check a formula against a value you already know — here n = 1 hides the missing n.',
  },
  {
    n: '5.12', group: 'blackjack', book: 'Suited 20',
    prompt: 'Single deck, two cards. Which is more likely: a **ranked 20** (as defined on this side bet’s pay table: T–T, J–J or K–K — three ranks) or a **suited 20** (two ten-value cards of the same suit, or a suited A–9)?',
    answer: { kind: 'choice', choices: ['Ranked 20', 'Suited 20', 'They are equally likely'], correct: 1 },
    solution: ['Ranked 20: 3 ranks, $\\binom42 = 6$ pairs each: $\\frac{3\\binom42}{\\binom{52}{2}} = \\frac{18}{1326}$', 'Suited 20: $\\frac{4\\binom42 + 4}{1326} = \\frac{28}{1326}$ (the +4 are the suited A–9 hands).', 'Suited 20 is more likely by 10 hands.'],
    rationale: 'Side-bet pay tables must rank hands by rarity; counting combinations shows which hand deserves the bigger payoff.',
  },
];
