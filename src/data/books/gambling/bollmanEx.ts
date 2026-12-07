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
  group: 'roulette' | 'craps' | 'baccarat' | 'blackjack';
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

// ------------------------------------------------------------------ remaining exercises (layouts described in words)
const C = (n: number, k: number): number => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
const chi = (choices: string[], correct: number): ExAnswer => ({ kind: 'choice', choices, correct });
const numA = (value: number, tol: number, unit?: string): ExAnswer => ({ kind: 'num', value, tol, unit });
const fastOneRow = (10 * (C(36, 6) - 9 * C(32, 2))) / C(40, 10);
const dbsBasket = (() => { const p = 5 / 39.5, q = 1 - p; const z = 12 * p * p + 6 * 2 * p * q - q * q; return 6 * 5 / 39.5 - 33 / 39.5 + z * 1.5 / 39.5; })();
const primeBase = (() => { const r = 11 / 38, A = [1, 3, 6, 10, 20, 50]; let e = -27 / 38; for (let k = 1; k <= 6; k++) e += A[k - 1] * r ** k * 27 / 38; return e; })();
const prime7Fair = (-1 / 19 - primeBase) / (11 / 38) ** 7;
const primeAlt = (() => { const r = 11 / 38, A = [1, 3, 6, 10]; let e = -27 / 38; for (let k = 1; k <= 4; k++) e += A[k - 1] * r ** k * 27 / 38; return e + 50 * r ** 5; })();
const crapless1112 = (() => { const w = (s: number) => 6 - Math.abs(s - 7); let win = 6 / 36; for (const p of [2, 3, 4, 5, 6, 8, 9, 10]) win += (w(p) / 36) * (w(p) / (w(p) + 6)); return 1 - 2 * (win / (33 / 36)); })();
const jackpotFair = (() => { const q = 8 / 36, P = [4, 5, 6].map((k) => q ** k * 28 / 36), P7 = q ** 7; const lose = 1 - P[0] - P[1] - P[2] - P7; return (lose - (50 * P[0] + 200 * P[1] + 1000 * P[2])) / P7; })();
const s2f = (() => { const n = 8, T = C(52 * n, 3), sf = 48 * n ** 3, tr = 13 * C(4 * n, 3), st = 720 * n ** 3, fl = 4 * C(13 * n, 3) - 48 * n ** 3; const W = (sf + tr + st + fl) / T; return (10 * (sf + st) + 8 * fl + 7 * tr) / T - (1 - W); })();

export const BOLLMAN_EX2: BookEx[] = [
  // ---------- chapter 2
  { n: '2.3', group: 'roulette', book: 5.92, prompt: 'A **digit bet** on an American wheel wins if the chosen digit appears in the number spun (0 and 00 count for digit 0). The digit 1 appears in 13 numbers (1, 10–19, 21, 31). Bollman proposes paying **7–4**. What is the house advantage (in %)?', answer: pctA(2.25 / 38), solution: ['$E = \\tfrac74\\cdot\\tfrac{13}{38} - \\tfrac{25}{38} = -\\tfrac{2.25}{38}$', 'HA ≈ 5.92%. (Paying 9–5 instead gives 4.21%; digit 3, in 10 numbers, at 5–2 gives 7.89%; digits 4–6 at 8–1 and 7–9 at 11–1 give 5.26%.)', '**Book note:** the answer key lists digit 0 (5 numbers) at "5–1, 7.89%"; 5–1 is actually 21.05% — 7.89% needs 6–1.'], rationale: 'A fair digit bet pays $\\frac{38 - w}{w}$ to 1 for $w$ winning numbers; rounding to friendly fractions sets the edge.' },
  { n: '2.4', group: 'roulette', book: 7.69, prompt: 'An Alphabetic Roulette wheel with **separate Y and Z pockets** (26 pockets) keeps the payoffs $\\frac{24-n}{n}$ to 1. What is the common house edge (in %)?', answer: pctA(2 / 26), solution: ['$E = \\frac{24-n}{n}\\cdot\\frac{n}{26} - \\frac{26-n}{26} = -\\frac{2}{26}$', 'HA = 7.69%.'], rationale: 'Two "house" pockets out of 26 — the same structure as an American wheel on a smaller wheel, so a bigger edge.' },
  { n: '2.5', group: 'roulette', book: 20, prompt: 'At the Luxor, Alphabetic Roulette could offer a bet on the 5 letters L-U-X-O-R (25-pocket wheel). The largest **whole-number** x-to-1 payoff that still leaves the casino an edge is 3–1. What is the house advantage at 3–1 (in %)?', answer: pctA(0.2), solution: ['HA $= \\frac{20 - 5x}{25}$; positive for $x < 4$.', 'At 3–1: 20%. At 7–2: 10%. At 4–1 it would be fair.'], rationale: 'Five letters out of 25 is a 4–1 shot, so 4–1 is the break-even payoff.' },
  { n: '2.9a', group: 'roulette', book: '2.633e-5', prompt: 'Fast Action Roulette: 40 numbers in **10 rows of 4**; each spin lights 10 random Bonus numbers. Find the probability that two whole rows are lit. Give the answer as "1 in N" — enter N.', answer: numA(1 / (C(10, 2) * C(32, 2) / C(40, 10)), 300), solution: ['Choose the 2 rows: $\\binom{10}{2}$; the other 2 Bonus numbers from the remaining 32: $\\binom{32}{2}$.', `$P = \\frac{45\\cdot496}{\\binom{40}{10}} \\approx 2.633\\times10^{-5} \\approx \\frac{1}{${Math.round(1 / (C(10, 2) * C(32, 2) / C(40, 10)))}}$`], rationale: 'Counting with combinations: fix the structure you want, then fill in the rest freely.' },
  { n: '2.9b', group: 'roulette', book: '.0203 (key; computed .0229)', prompt: 'Fast Action Roulette (10 rows of 4, 10 random Bonus numbers): what is the probability that **exactly one** row is completely lit?', answer: probA(fastOneRow, 0.0008), solution: ['Pick the full row (10 ways) and 6 more Bonus numbers from the other 36, then remove the cases where those 6 complete a second row (inclusion–exclusion): $10\\left[\\binom{36}{6} - 9\\binom{32}{2}\\right]/\\binom{40}{10}$', `$\\approx ${fastOneRow.toFixed(4)}$`, '**Book note:** the answer key prints .0203; the count above gives .0229 (the expected number of full rows is $10\\binom{36}{6}/\\binom{40}{10} = .0230$, so .0203 is too low).'], rationale: 'Inclusion–exclusion corrects for "at least one" vs "exactly one".' },
  { n: '2.10b', group: 'roulette', book: 1.37, prompt: 'Roulette 73 (73 pockets, payoffs $\\frac{72-n}{n}$ to 1). A **14-chip** bet covers 24 grey numbers: 4 straight-up bets (on 8, 13, 44, 49) and 10 splits on the other 20. Find its house advantage (in %).', answer: pctA(1 / 73), solution: ['Each chip is a standard bet with $E = -\\frac{1}{73}$.', 'A sum of bets each with the same edge has that edge: HA = 1.37%.'], rationale: 'Combination bets inherit the common edge when every component has it.' },
  { n: '2.11', group: 'roulette', book: 11.11, prompt: 'An antique wheel has 1–16 plus 0 and 00 (18 pockets). A single number pays **15–1**. What is the house advantage (in %)?', answer: pctA(2 / 18), solution: ['$E = 15\\cdot\\frac{1}{18} - \\frac{17}{18} = -\\frac{2}{18}$', 'HA = 11.11% (2 house pockets out of 18). Bollman’s pay table: 2 numbers 7–1, 4 numbers 3–1, 8 numbers 1–1 — all 11.11%; 3 numbers at 4–1 is 16.67%.'], rationale: 'The fewer the pockets, the more two zeros cost.' },
  { n: '2.12', group: 'roulette', book: 4.72, prompt: 'Double Bonus Spin Roulette (American wheel plus a 1.5-pocket Bonus space that grants 2 free spins with bets kept up). Find the house advantage of the **basket** bet (5 numbers, pays 6–1).', answer: pctA(-dbsBasket), solution: ['$p = \\frac{5}{39.5}$; bonus winnings $Z$: $-1$ w.p. $q^2$, 6 w.p. $2pq$, 12 w.p. $p^2$.', '$E = 6\\cdot\\frac{5}{39.5} - \\frac{33}{39.5} + E[Z]\\cdot\\frac{1.5}{39.5}$', `HA ≈ ${p2(-dbsBasket)}%`], rationale: 'The bonus spins help the basket too — 4.72% vs 7.89% on a normal wheel.' },
  { n: '2.13a', group: 'roulette', book: '12/37', prompt: 'Roulette Evolution (European wheel): **Tiers du Cylindre** = 6 one-chip splits 5/8, 10/11, 13/16, 23/24, 27/30, 33/36. What is the probability of winning (as a decimal)?', answer: probA(12 / 37), solution: ['12 different numbers, so $P = \\frac{12}{37}$.', 'Each win nets 17 − 5 = 12 chips of 6: $E = \\frac{12\\cdot12 - 6\\cdot25}{37\\cdot6} = -\\frac{1}{37}$, HA 2.70%.'], rationale: 'French "group" bets are just bundles of ordinary bets, so they carry the ordinary 2.70%.' },
  { n: '2.13b', group: 'roulette', book: '7/37', prompt: 'Roulette Evolution: **Jeu 0** = 4 chips — one straight-up on 26 plus the splits 0/3, 12/15, 32/35. What is the probability of winning?', answer: probA(7 / 37), solution: ['Numbers: 26, 0, 3, 12, 15, 32, 35 — 7 numbers.', '$P = \\frac{7}{37}$; HA 2.70%.'], rationale: 'Count distinct numbers covered; the edge stays 2.70%.' },
  { n: '2.13c', group: 'roulette', book: '8/37', prompt: 'Roulette Evolution: **Orphelins** = a chip on 1 plus splits 6/9, 14/17, 17/20, 31/34 (17 is covered twice). What is the probability of winning?', answer: probA(8 / 37), solution: ['Distinct numbers: 1, 6, 9, 14, 17, 20, 31, 34 — 8.', '$P = \\frac{8}{37}$; HA 2.70%.'], rationale: 'Overlaps change the payout pattern, not the edge.' },
  { n: '2.13d', group: 'roulette', book: '17/37', prompt: 'Roulette Evolution: **Voisins du Zéro** = 2 chips on 0/2/3, 2 chips on the corner 25/26/28/29, and splits 4/7, 12/15, 18/21, 19/22, 32/35. What is the probability of winning?', answer: probA(17 / 37), solution: ['3 + 4 + 10 = 17 numbers.', '$P = \\frac{17}{37}$; HA 2.70%.'], rationale: 'The "neighbours of zero" are the 17 pockets around 0 on the wheel.' },
  { n: '2.13e', group: 'roulette', book: '5/37', prompt: 'Roulette Evolution: a **Neighbours** bet puts one chip on a number and on the two pockets either side of it on the wheel (e.g. 10 → 5, 24, 10, 23, 8). Probability of winning?', answer: probA(5 / 37), solution: ['5 numbers: $\\frac{5}{37}$; HA 2.70%.'], rationale: 'Wheel-based groups only make sense if the wheel can be "clocked" — on an electronic wheel they are ordinary bets.' },
  { n: '2.14', group: 'roulette', book: 5.71, prompt: '100 To 1 Roulette (105 pockets). The **3-number** bet (one symbol + two adjacent top-row numbers) pays 32–1 instead of the formula’s $32\\tfrac13$–1. Find its HA (in %).', answer: pctA(1 - 33 * 3 / 105), solution: ['$E = 32\\cdot\\frac{3}{105} - \\frac{102}{105} = -\\frac{6}{105}$', 'HA = 5.71% (standard bets 4.76%).'], rationale: 'The third payoff exception on that wheel, after the single number and the Avenue.' },
  { n: '2.17', group: 'roulette', book: 19.66, prompt: '55-card Triple Flop Roulette (52 cards + 3 jokers, jokers wild in the 3-card poker hand). The **Jackpot** bet pays 1000–1 for 3 jokers, 500–1 for a natural royal (A-K-Q suited), 250–1 for a jokered royal. Find the house edge (in %).', answer: pctA((C(55, 3) - 77 - (1000 + 500 * 4 + 250 * 72)) / C(55, 3)), solution: ['$\\binom{55}{3} = 26235$ hands: 1 three-joker hand, 4 natural royals, jokered royals $4\\binom32\\cdot3 = 36$ (one joker) + $3\\cdot12 = 36$ (two jokers with A, K or Q).', '$E = \\frac{1000 + 2000 + 250\\cdot72 - 26158}{26235} \\approx -0.1966$: HA 19.66%.'], rationale: 'Big top prizes on rare hands; the expected value still ends up firmly negative.' },
  { n: '2.18a', group: 'roulette', book: 5.45, prompt: 'Ca$h Card roulette uses 52 cards + 2 jokers + the Ca$h Card (55). Bets on $n > 1$ cards pay $\\frac{52-n}{n}$ to 1 (Range bets cover 12 cards + the Ca$h Card). Find the common HA (in %).', answer: pctA(3 / 55), solution: ['$E = -\\frac{3}{55}$', 'HA = 5.45%.'], rationale: 'Three "house" cards in 55.' },
  { n: '2.18b', group: 'roulette', book: 7.27, prompt: 'Ca$h Card: a **single card** (including the Ca$h Card) pays 50–1 from 55 cards. Find the HA (in %).', answer: pctA(4 / 55), solution: ['$E = 50\\cdot\\frac{1}{55} - \\frac{54}{55} = -\\frac{4}{55}$', 'HA = 7.27%.'], rationale: 'The formula would pay 51–1; one unit short costs 1/55.' },
  { n: '2.18c', group: 'roulette', book: 8.93, prompt: 'An earlier Ca$h Card deck had **3 jokers** + the Ca$h Card (56 cards). An "Any Joker" bet covers 3 cards. At **16–1**, what is its HA (in %)?', answer: pctA(1 - 17 * 3 / 56), solution: ['$E = 16\\cdot\\frac{3}{56} - \\frac{53}{56} = -\\frac{5}{56}$', 'HA = 8.93%; at 17–1 it is 3.57%.'], rationale: 'Choosing the payoff to sit in line with the other bets’ edges.' },
  { n: '2.19b', group: 'roulette', book: 0.0018, prompt: 'Ca$h Card bonus bet (55 cards; jokers and the Ca$h Card are **not** wild). Probability that the 3 dealt cards form a straight flush (aces high or low)?', answer: probA(48 / C(55, 3), 0.0001), solution: ['12 straights per suit (A-2-3 … Q-K-A) × 4 suits = 48.', '$P = \\frac{48}{26235} \\approx .0018$'], rationale: 'Extra non-wild cards only enlarge the denominator.' },
  { n: '2.20', group: 'roulette', book: 8.89, prompt: 'Oklahoma roulette charges a **\\$1 ante per spin**. Find the HA on a **\\$100 basket bet** (5 numbers, 6–1) on an American wheel.', answer: pctA(-((600 * 5 - 100 * 33) / 38 - 1) / 100), solution: ['$E = 600\\cdot\\frac{5}{38} - 100\\cdot\\frac{33}{38} - 1 \\approx -8.89$', 'Divide by \\$100: 8.89% (the basket’s 7.89% plus 1%).'], rationale: 'A flat fee adds $\\frac{1}{N}$ to the edge of an \\$N bet.' },
  { n: '2.21', group: 'roulette', book: 16.22, prompt: 'Hypothetical Newar bets on **red odd** or **black even** numbers (European wheel; 3–1, and 2–1 on zero). Each covers 10 numbers. Find the **player’s** edge (in %).', answer: pctA(6 / 37), solution: ['$E = 3\\cdot\\frac{10}{37} + 2\\cdot\\frac{1}{37} - \\frac{26}{37} = +\\frac{6}{37}$', 'Player edge 16.22% — which is why only the 8-number versions exist.'], rationale: 'Red-odd has 10 numbers, red-even only 8: the layout matters.' },
  { n: '2.22', group: 'roulette', book: 414, prompt: 'Prime Time (American wheel) pays 1, 3, 6, 10, 20, 50 to 1 for runs of 1–6 primes. What payoff on **7 straight primes** would bring the HA to 5.26%? Enter x for x–1.', answer: numA(prime7Fair, 1.5), solution: ['$E(x) = \\sum_{k\\le6}A_kP_k + x\\left(\\frac{11}{38}\\right)^7 - \\frac{27}{38} = -\\frac{1}{19}$', `$x \\approx ${prime7Fair.toFixed(1)}$ → 414–1`], rationale: 'Solve a linear equation for the top payoff.' },
  { n: '2.23', group: 'roulette', book: 7.13, prompt: 'An alternative Prime Time table stops at 5 primes: 1–1, 3–1, 6–1, 10–1, and **50–1** for 5. Find its HA (in %).', answer: pctA(-primeAlt), solution: ['Same run probabilities; the run of 5 now ends the bet: $P(5) = \\left(\\frac{11}{38}\\right)^5$.', `HA ≈ ${p2(-primeAlt)}% — slightly below the original 7.22%.`], rationale: 'Moving value from rare long runs to a more frequent one barely changes the edge.' },
  { n: '2.25', group: 'roulette', book: '0%', prompt: 'Mike Caro’s "system": never bet even-money bets, never 0/00, only straight-up numbers; skip odd reds and even blacks; and skip 30 and the four numbers from 11 clockwise through 14. Check the wheel: what is the true house advantage of following it?', answer: chi(['0% — the rules exclude every number, so you never bet', '2.63% — half the usual edge', '5.26% — same as any bet'], 0), solution: ['After the exclusions, the remaining even-red/odd-black numbers are exactly 30 and the run 11 → 14 on the wheel, which are excluded too.', 'No bet is ever placed: the edge is 0%.'], rationale: 'A joke with a point: the only way to beat a negative-expectation game is not to play.' },
  // ---------- chapter 3
  { n: '3.5a', group: 'craps', book: '4–5', prompt: 'Even/Odd one-roll bets: Even wins on 18 of 36 rolls, Odd on 18. They pay 1–1, except **Even pays less on 2 and 12** and **Odd pays less on 3**. What payoff x–1 on those craps numbers gives a 1.11% house edge? Enter x as a decimal.', answer: numA(0.8, 0.01), solution: ['Even: $E = \\frac{16 + 2x - 18}{36} = -0.0111 \\Rightarrow x = 0.8$', 'That is 4–5 odds (Odd: same, since 3 also has 2 ways).'], rationale: 'A fair bet becomes a casino bet by trimming the payoff on a few rolls.' },
  { n: '3.5d', group: 'craps', book: '4/18', prompt: 'Muggsy’s Corner (Gold Coast, 2020): pays 2–1 on a come-out 7, and 3–1 if a point is set and the **next** roll is a 7. Probability of winning?', answer: probA(5 / 18), solution: ['$P = \\frac{6}{36} + \\frac{24}{36}\\cdot\\frac{6}{36} = \\frac16 + \\frac19 = \\frac{5}{18} \\approx .2778$', '**Book note:** the answer key prints $\\frac{4}{18}$; the two disjoint ways to win add to $\\frac{5}{18}$. (Same structure as 7 Point 7.)'], rationale: 'Add the probabilities of disjoint winning paths.' },
  { n: '3.9', group: 'craps', book: 'K/(K+M)', prompt: 'In hazard, once the main (thrown $M$ ways) and the chance (thrown $K$ ways) are set, what is the shooter’s probability of throwing the chance first?', answer: chi(['$\\frac{K}{K+M}$', '$\\frac{K}{36}$', '$\\frac{K}{M}$', '$\\frac{M}{K+M}$'], 0), solution: ['Only rolls of the main or the chance matter: $K$ good ways out of $K + M$.'], rationale: 'The "A before B" formula behind every craps point bet.' },
  { n: '3.12', group: 'craps', book: 'e.g. 10 before 4', prompt: 'A hustler switches in a **1–2–3 Top** (1, 2, 3 each twice) next to a fair die. Which even-money proposition gives him a 100% edge?', answer: chi(['"A 10 comes before a 4" — he takes the 4', '"A 7 comes before a 6"', '"Doubles on the next roll"'], 0), solution: ['The highest possible total is 3 + 6 = 9, so a 10 can never appear, while 4 can.', '4 and 10 are equally likely with fair dice, so the bet sounds fair.'], rationale: 'Mis-spotted dice make some totals impossible — the hustle is to bet against them.' },
  { n: '3.13', group: 'craps', book: 9.09, prompt: 'A "double-5" die (its 2 replaced by a second 5) is rolled with a fair die. Find the **player** advantage on a \\$5 Place bet on 9 (pays 7–5).', answer: pctA(((7 * 5) / 11 - (5 * 6) / 11) / 5), solution: ['Ways to 9: 3+6, 4+5, 5+4 (×2), 6+3 = 5; ways to 7: 6. $P(9 \\text{ first}) = \\frac{5}{11}$.', '$E = 7\\cdot\\frac{5}{11} - 5\\cdot\\frac{6}{11} = +\\frac{5}{11}$ on \\$5: +9.09%.'], rationale: 'Changing one face shifts the totals enough to flip place bets.' },
  { n: '3.15', group: 'craps', book: 42.86, prompt: 'A perfectly controlled hardway set lands each die on 2, 3, 4 or 5 (¼ each). Find the shooter’s edge on **hard 6** paying 10 for 1 (9–1).', answer: pctA(3 / 7), solution: ['3-3: $\\frac{1}{16}$; easy 6 (2-4, 4-2): $\\frac{2}{16}$; 7 (2-5, 5-2, 3-4, 4-3): $\\frac{4}{16}$.', 'Win before easy 6 or 7: $\\frac{1}{7}$; $E = 9\\cdot\\frac17 - \\frac67 = +\\frac37$ = 42.86%.'], rationale: 'If the set worked perfectly, hardways would be gold mines.' },
  { n: '3.16', group: 'craps', book: 5.38, prompt: 'Why is there no Don’t Pass in Crapless Craps? Find the **player’s** edge if one were offered (it can’t win on the come-out).', answer: pctA(1 - 2 * 6557 / 13860), solution: ['Pass wins $\\frac{6557}{13860} = .4731$, so Don’t would win .5269.', 'Player edge = 5.38%.'], rationale: 'Removing the come-out craps turns the wrong side into a winner — so the casino removes the wrong side.' },
  { n: '3.17', group: 'craps', book: 0.677, prompt: 'Crapless Craps variant: a come-out **11 or 12 is "no decision"** (re-roll), so they can’t be points. Find the Pass line HA (in %).', answer: pctA(crapless1112, 0.01), solution: ['Come-out: 7 wins; points 2, 3, 4, 5, 6, 8, 9, 10; 11 and 12 re-roll.', 'Win probability among decisions: $\\frac{6/36 + \\sum_p P(p)\\frac{w_p}{w_p+6}}{33/36}$', `HA ≈ ${(100 * crapless1112).toFixed(3)}%`], rationale: 'Barring the right numbers can bring crapless craps below standard craps’ 1.41%.' },
  { n: '3.20', group: 'craps', book: 8.33, prompt: 'Turn & Burn Craps: **Any Pair** (next roll is doubles) pays 4½–1. On the \\$5 minimum, what is the HA (in %)?', answer: pctA(1 - 5.5 / 6), solution: ['$E = 22.50\\cdot\\frac{6}{36} - 5\\cdot\\frac{30}{36} = -\\frac{5}{12}$ on \\$5', 'HA = 8.33%.'], rationale: 'Half-unit payoffs need a \\$5-type minimum so the 4½–1 can be paid in chips.' },
  { n: '3.22', group: 'craps', book: 2.78, prompt: 'Deluxe Devil Dice: **Red Sum = Blue** on any blue number 2–6 (two red dice total the blue die). Bollman suggests 13–1. Find the HA (in %).', answer: pctA(6 / 216), solution: ['Winning rolls: $1 + 2 + 3 + 4 + 5 = 15$ of 216.', 'At $x$–1: HA $= \\frac{201 - 15x}{216}$; 13–1 → 2.78% (12–1 → 9.72%).'], rationale: 'Counting outcomes of 3 dice: 216 equally likely triples.' },
  { n: '3.23', group: 'craps', book: '10–1', prompt: 'Red Sum = Blue (all blue numbers) but a **blue 1 pushes**. What integer x–1 payoff gives an HA between 1% and 7%?', answer: numA(10, 0), solution: ['Win 15 rolls, push 36, lose 165 (of 216).', '$E = \\frac{15x - 165}{216}$: 10–1 → 6.94%; 11–1 would be fair.'], rationale: 'A push rule shrinks the losing set without touching the winners.' },
  { n: '3.24a', group: 'craps', book: '1/7', prompt: 'Deluxe Devil Dice: the straight **1-2-3** before the two red dice total 7. Probability of winning?', answer: probA(1 / 7), solution: ['Winning rolls: all 6 arrangements (no red pair sums to 7). Losing rolls: 6 red sevens × 6 blue = 36.', '$\\frac{6}{42} = \\frac17$'], rationale: 'Only the rolls that settle the bet count.' },
  { n: '3.24b', group: 'craps', book: '1/10', prompt: 'Deluxe Devil Dice: the straight **3-4-5** before a red 7. Probability?', answer: probA(1 / 10), solution: ['Of the 6 arrangements, the 2 with 3 and 4 on the red dice are red sevens (losses).', '$\\frac{4}{4+36} = \\frac1{10}$'], rationale: 'A red 3+4 is both "the straight" and a red 7 — the 7 wins.' },
  { n: '3.24c', group: 'craps', book: '5/14', prompt: 'Deluxe Devil Dice: one bet on **all four straights** (1-2-3, 2-3-4, 3-4-5, 4-5-6), before a red 7. Probability?', answer: probA(5 / 14), solution: ['Winners: 6 + 4 + 4 + 6 = 20 (2-3-4 and 3-4-5 each lose the red 3+4 cases).', '$\\frac{20}{56} = \\frac{5}{14}$'], rationale: '' },
  { n: '3.24d', group: 'craps', book: '1/4', prompt: 'Deluxe Devil Dice: both **skip straights** (1-3-5 and 2-4-6) before a red 7. Probability?', answer: probA(1 / 4), solution: ['No red pair in either sums to 7: 6 + 6 = 12 winners.', '$\\frac{12}{48} = \\frac14$'], rationale: '' },
  { n: '3.24e', group: 'craps', book: '1/4', prompt: 'Deluxe Devil Dice: all straights and skip straights **with the blue die in the middle**. Probability?', answer: probA(1 / 4), solution: ['Each of 6 sequences: blue = middle value, red = the ends in 2 orders → 12 winners; none is a red 7.', '$\\frac{12}{48} = \\frac14$'], rationale: '' },
  { n: '3.24f', group: 'craps', book: '1/10', prompt: 'Deluxe Devil Dice: both skip straights **with blue lowest** (blue 1 with red 3, 5; blue 2 with red 4, 6). Probability?', answer: probA(1 / 10), solution: ['4 winners vs 36 losers: $\\frac{4}{40}$'], rationale: '' },
  { n: '3.26', group: 'craps', book: '1/630', prompt: 'Pala Card Craps uses a 36-card deck (one card per dice outcome). A bonus pays if the **two cards dealt** are the 1-1 and the 6-6. Probability?', answer: numA(630, 0, '1 in'), solution: ['$\\frac{1}{\\binom{36}{2}} = \\frac{1}{630}$. Enter 630.'], rationale: '' },
  { n: '3.28', group: 'craps', book: '.021096 (key; computed .042192)', prompt: 'You bet **Tall and Small** together (P(each) = .026354, P(both) = P(All) = .005258). Probability of winning **exactly one** of the two?', answer: probA(2 * (0.026354 - 0.005258), 0.0002), solution: ['$P(T) + P(S) - 2P(T \\cap S) = 2(.026354) - 2(.005258) = .042192$', '**Book note:** the key prints .021096, which is the chance of Tall *without* Small — exactly one of the two is twice that.'], rationale: 'Inclusion–exclusion for "exactly one".' },
  { n: '3.32b', group: 'craps', book: 27083, prompt: 'Jackpot! side bet: a run of 7s/11s before a point or craps. 4 in a row pays \\$50, 5 → \\$200, 6 → \\$1000 (to 1), 7 → jackpot. What jackpot (whole dollars, rounded up) makes it fair for a single winner?', answer: numA(Math.ceil(jackpotFair), 1), solution: ['$P(k) = \\left(\\frac{8}{36}\\right)^k\\frac{28}{36}$ for $k = 4..6$; $P(7) = \\left(\\frac{8}{36}\\right)^7$.', '$J = \\frac{P(\\text{lose}) - 50P_4 - 200P_5 - 1000P_6}{P_7}$', `≈ \\$${Math.ceil(jackpotFair).toLocaleString('en-US')}`], rationale: 'Setting $E = 0$ and solving for the one unknown payoff.' },
  { n: '3.35', group: 'craps', book: 28.13, prompt: 'The "prime" one-roll bet (2 for 1) in **Spider Craps** (2d8): primes 2, 3, 5, 7, 11, 13. Find its HA (in %).', answer: pctA(18 / 64), solution: ['Ways: 1 + 2 + 4 + 6 + 6 + 4 = 23 of 64.', '$E = 2\\cdot\\frac{23}{64} - 1 = -\\frac{18}{64}$: 28.13%.'], rationale: 'Same bet, different dice — the edge jumps from 16.67%.' },
  // ---------- chapter 4
  { n: '4.1', group: 'baccarat', book: 1.23, prompt: 'Counting ties as pushes per **dealt** hand (Player .4461, Banker .4584, Tie .0955), find the Player bet’s HA (in %).', answer: pctA(0.4584 - 0.4461), solution: ['$E = .4461 - .4584 = -.0123$: 1.23%.', 'Banker: $.95(.4584) - .4461 = -.0106$: 1.06%.'], rationale: 'Per dealt hand vs per resolved hand — same game, slightly smaller-looking numbers.' },
  { n: '4.3', group: 'baccarat', book: '1/13', prompt: 'Dragon Tiger: one card each to Dragon and Tiger (8 decks; 10, J, Q, K are different ranks). Infinite-deck probability of a tie?', answer: probA(1 / 13), solution: ['The second card matches the first’s rank: $\\frac{1}{13}$ (from a fresh 8-deck shoe exactly $\\frac{31}{415} = .0747$).'], rationale: '' },
  { n: '4.4', group: 'baccarat', book: 3.85, prompt: 'Dragon Tiger: on a tie the house takes **half** of every Dragon/Tiger bet. Find the HA (infinite deck, in %).', answer: pctA(1 / 26), solution: ['Otherwise the bet is a fair coin: $E = -\\frac12\\cdot\\frac1{13} = -\\frac{1}{26}$: 3.85%.'], rationale: 'A "half-loss on ties" rule replaces a commission.' },
  { n: '4.5', group: 'baccarat', book: 30.77, prompt: 'Dragon Tiger **Tie** bet pays 8–1. Find its HA (infinite deck, in %).', answer: pctA(4 / 13), solution: ['$E = 8\\cdot\\frac1{13} - \\frac{12}{13} = -\\frac{4}{13}$: 30.77% (baccarat’s Tie: 14.36%).'], rationale: '' },
  { n: '4.6', group: 'baccarat', book: 0.012, prompt: 'Fa Fa Fabulous 4 Baccarat uses 65-card decks (5 suits of A–10 plus 3 "Immortals" worth 0). From a 6-deck shoe, probability the Player is dealt **3 Immortals**?', answer: probA(C(90, 3) / C(390, 3), 0.0002), solution: ['90 Immortals in 390 cards: $\\frac{\\binom{90}{3}}{\\binom{390}{3}} \\approx .0120$', 'Infinite deck: $\\left(\\frac{3}{13}\\right)^3 = .0123$, only 2.63% higher.'], rationale: '' },
  { n: '4.10', group: 'baccarat', book: 12.28, prompt: 'Fabulous 4: the **Player** hand wins with a total of 4, paying 50–1. Using Table 4.19, the probability is about .0172. Find the HA (in %).', answer: pctA(0.1228, 0.3), solution: ['$E = 51 \\times P - 1$ with $P \\approx .0172$ → about −12.3%; the book’s exact value is 12.28%.', 'Banker version (25–1): 15.24%.'], rationale: '' },
  { n: '4.12b', group: 'baccarat', book: 12.81, prompt: 'A "World" bet on **three ties in a row** (P(tie) = .0955) pays 1000–1. Find the HA (in %).', answer: pctA(1 - 1001 * 0.0955 ** 3, 0.05), solution: ['$P = .0955^3 \\approx \\frac{1}{1148.1}$', '$E = 1001P - 1 = -0.1281$: 12.81%. A payoff of 1101–1 gives about 4%.'], rationale: '' },
  { n: '4.13', group: 'baccarat', book: 7.61, prompt: '**Dragon 7**: Banker wins with a 3-card 7 (P = .0225), paying 40–1. Find the HA (in %).', answer: pctA(1 - 41 * 0.022534, 0.05), solution: ['$E = 41(.022534) - 1 = -.0761$: 7.61%.'], rationale: 'The same event that EZ Baccarat turns into a push.' },
  { n: '4.14', group: 'baccarat', book: 10.19, prompt: '**Panda 8** (Koi 8, China Bear, Ox 8): Player wins with a 3-card 8 (P = .0345), paying 25–1. Find the HA (in %).', answer: pctA(1 - 26 * 0.034543, 0.05), solution: ['$E = 26(.034543) - 1 = -.1019$: 10.19%.'], rationale: '' },
  { n: '4.15', group: 'baccarat', book: '4.439e-5 (key; computed 4.539e-5)', prompt: 'Grand Monkey Bonus: all 6 cards of a coup are **face cards** (10s are not). From a **single deck**, what is the probability? Enter "1 in N".', answer: numA(C(52, 6) / C(12, 6), 60, '1 in'), solution: ['Six faces force both hands to 0 and to draw, so the coup is exactly 6 faces: $\\frac{\\binom{12}{6}}{\\binom{52}{6}} \\approx 4.539\\times10^{-5}$ (1 in 22,033).', '6 decks: $1.280\\times10^{-4}$; 8 decks: $1.335\\times10^{-4}$.', '**Book note:** the key prints $4.439\\times10^{-5}$ for one deck; the count gives 4.539.'], rationale: '' },
  { n: '4.16', group: 'baccarat', book: 0.0018, prompt: 'Grand Monkey Bonus count: 2 decks (104 cards) left, **38 monkey cards** among them. Probability of six faces now?', answer: probA(C(38, 6) / C(104, 6), 0.0001), solution: ['$\\frac{\\binom{38}{6}}{\\binom{104}{6}} \\approx .0018$ — about 11× the 1-in-6000 break-even at 6000–1: a strong player edge.'], rationale: 'A countable side bet: track faces vs non-faces.' },
  { n: '4.17', group: 'baccarat', book: 0.0073, prompt: 'Bai Cao Monkey 9: infinite-deck probability of a **2-card total of 4** followed by a **5**?', answer: probA(0.0072827, 0.0002), solution: ['$P(\\text{2-card }4) = \\sum_a p_a p_{(4-a) \\bmod 10}$ with $p_0 = \\frac4{13}$, others $\\frac1{13}$: $\\frac{16}{169}$', 'Times $\\frac1{13}$: ≈ .0073'], rationale: '' },
  { n: '4.18', group: 'baccarat', book: '6/2197', prompt: '9 Bonus (Bai Cao): infinite-deck probability of the hand **2-3-4** (any order)? Enter as a decimal.', answer: probA(6 / 2197, 0.0001), solution: ['$3!\\left(\\frac1{13}\\right)^3 = \\frac{6}{2197}$ (and 3-3-3 is $\\frac1{2197}$).'], rationale: '' },
  { n: '4.21', group: 'baccarat', book: 6.63, prompt: 'A **Pair** bet on one hand (its first two cards pair) pays 11.5–1, 8-deck shoe. Find the HA (in %).', answer: pctA(1 - 12.5 * 31 / 415), solution: ['$P = \\frac{31}{415}$ (the second card matches the first’s rank).', '$E = 12.5\\cdot\\frac{31}{415} - 1$: 6.63%.'], rationale: '' },
  { n: '4.22', group: 'baccarat', book: 0.0030, prompt: 'Majestic Match (8 decks): probability a hand starts with a **suited king and queen**?', answer: probA((64 * 8) / (416 * 415), 0.0002), solution: ['$\\frac{4 \\cdot 2 \\cdot 8 \\cdot 8}{416 \\cdot 415} \\approx .0030$; any other suited start: $\\frac{103}{415} - .0030 = .2452$.'], rationale: '' },
  { n: '4.24', group: 'baccarat', book: '+12', prompt: 'After 7 of 8 decks (A 29, 2 28, 3 26, 4 27, 5 28, 6 30, 7 28, 8 29, 9 30, T 109), what is the **Zoo** true count? (Zoo: A +2; 2, 3, 4, 6 0; 5, 7, T −1; 8 +1; 9 +3.)', answer: numA(12, 0), solution: ['Running count +12, one deck left → true count +12 (index +5: bet).', 'Rabbit +10, Tiger +2, Monkey +10: all but Tiger favoured.'], rationale: 'Late in the shoe the true count jumps — that is when side bets turn.' },
  { n: '4.25', group: 'baccarat', book: -8, prompt: 'Same cards as Exercise 4.24, **combined count** (A, 2, 3 +1; 4 +2; 5 −1; 6 −2; 7, 8 −1; 9, T 0). What is the count?', answer: numA(-8, 0), solution: ['$29 + 28 + 26 + 54 - 28 - 60 - 28 - 29 = -8$', 'Banker favoured over Player — but neither has an edge on the house.'], rationale: '' },
  // ---------- chapter 5
  { n: '5.1', group: 'blackjack', book: 0.009, prompt: 'Single deck: probability of being dealt a pair of 8s **or** a pair of aces (the always-split hands)?', answer: probA(12 / 1326), solution: ['$\\frac{2\\binom42}{\\binom{52}{2}} = \\frac{12}{1326} \\approx .0090$'], rationale: '' },
  { n: '5.6', group: 'blackjack', book: 'No', prompt: 'Single deck. You bet \\$10 and hold a natural; the dealer shows an ace. You have seen 12 cards: the ace, **four tens**, seven small cards (your hand included). Take \\$5 insurance?', answer: chi(['No — not insuring is worth \\$10.50 on average, insuring a sure \\$10', 'Yes — insurance guarantees more'], 0), solution: ['Unseen: 40 cards, 12 tens → $P(\\text{dealer BJ}) = \\frac{12}{40} = .30$.', 'Insure: \\$10 either way. Don’t: $.7 \\times 15 = \\$10.50$.'], rationale: 'Insurance only pays when tens exceed ⅓ of the unseen cards.' },
  { n: '5.8b', group: 'blackjack', book: '1/649,740', prompt: '"Giant Jackpot 21": the progressive pays for a hand holding the suited A-2-3-4-5. Single deck: probability a 5-card hand is exactly that? Enter "1 in N".', answer: numA(C(52, 5) / 4, 1, '1 in'), solution: ['$\\frac{4}{\\binom{52}{5}} = \\frac{1}{649740}$'], rationale: 'Chasing it means hitting soft 21s — against every strategy chart.' },
  { n: '5.10', group: 'blackjack', book: '3.244e-4', prompt: '2urbo Blackjack (target 21.99): the top hand is **9♠9♠**. From an 8-deck shoe, probability? Enter "1 in N".', answer: numA(C(416, 2) / C(8, 2), 5, '1 in'), solution: ['$\\frac{\\binom82}{\\binom{416}{2}} = \\frac{28}{86320} \\approx 3.244\\times10^{-4}$ (1 in 3083).'], rationale: '' },
  { n: '5.11', group: 'blackjack', book: 'stiffs vs 2–6', prompt: 'The Las Vegas Hilton’s "50/50 Split" (1993) let you stand on your hand and start a **second hand** of the same bet after seeing the dealer’s upcard. When should you use it?', answer: chi(['With 12–16 against a dealer 2–6: stand and start a new hand against the weak upcard', 'Always, on every hand', 'Only with a natural'], 0), solution: ['You were standing anyway; the new hand faces a dealer likely to bust.', 'Players got about +2% without counting — the casino lost about \\$230,000 in 3½ days.'], rationale: '' },
  { n: '5.14', group: 'blackjack', book: 1.78, prompt: 'Over/Under 13 revised so a total of exactly 13 **pushes** (Under .4497, Over .4675). Find the HA on **Under** (in %).', answer: pctA(0.4675 - 0.4497), solution: ['Under: $.4497 - .4675 = -.0178$: 1.78%.', 'Over now has a 1.78% **player** edge.'], rationale: '' },
  { n: '5.16', group: 'blackjack', book: 0.0478, prompt: 'Top of the Deck (a natural on the first hand after the shuffle). Probability in a **2-deck** game?', answer: probA((128 * 2) / (2704 * 2 - 52)), solution: ['$\\frac{128n}{2704n - 52}$ with $n = 2$: .0478 (4 decks: .0476).'], rationale: '' },
  { n: '5.17', group: 'blackjack', book: 6.18, prompt: 'Straight 2 Flush (8 decks, your 2 cards + dealer upcard): straight flush 10–1, straight 10–1, flush 8–1, trips 7–1. Find the HA (in %).', answer: pctA(-s2f, 0.03), solution: ['Same counts as 21 + 3 with $n = 8$: straight flush $48n^3$, trips $13\\binom{4n}{3}$, straight $720n^3$, flush $4\\binom{13n}{3} - 48n^3$.', `HA ≈ ${p2(-s2f)}% — worse than 21 + 3’s 2.49%.`], rationale: '' },
];

BOLLMAN_EX.push(...BOLLMAN_EX2);
