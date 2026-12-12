/**
 * Generated gambling-math exercises (Bollman: probability, roulette, craps, baccarat, blackjack; Dittmar:
 * Hold'em and Omaha odds). Every answer and every number in the solution comes from the engines in
 * ./math, so the library is unlimited and always correct. Text is English (the books' language).
 */
import { Rng } from '../../core/rng';
import { DITTMAR_TABLES } from '../../data/books/gambling/dittmar';
import { BOLLMAN_EX, type BookEx } from '../../data/books/gambling/bollmanEx';
import { DITTMAR_WORKED, STAGE_TEXT } from '../../data/books/gambling/dittmarWorked';
import {
  nCr, frac, pct, ways2d6, ROULETTE_BETS, evBet, pointWin, passWin, passRolls, trueOdds, passWithOddsHA,
  bacEV, baccarat, bankerDraws, dealerDist, pNatural, HILO, basicStrategy, pHit, oddsAgainst, type BJAction,
} from './math';

export type GAnswer =
  | { kind: 'num'; value: number; tol: number; unit?: string; asPct?: boolean }
  | { kind: 'choice'; choices: string[]; correct: number };

export interface GQ {
  id: string;
  topic: GTopic;
  prompt: string;
  answer: GAnswer;
  solution: string[];
  rationale: string;
  level: number;
}

export type GTopic =
  | 'dice-sum' | 'cards-draw' | 'addition' | 'conditional' | 'poker-hands' | 'ev' | 'binomial'
  | 'rl-ha' | 'rl-zeros' | 'rl-partage' | 'martingale' | 'fibonacci' | 'fallacy'
  | 'cr-point' | 'cr-pass' | 'cr-odds' | 'cr-place' | 'cr-prop' | 'cr-hard' | 'cr-field' | 'cr-rolls'
  | 'bac-total' | 'bac-draw' | 'bac-ha'
  | 'bj-natural' | 'bj-insurance' | 'bj-count' | 'bj-strategy' | 'bj-bust' | 'bj-65'
  | 'pk-start' | 'pk-combos' | 'pk-flop' | 'pk-outs' | 'pk-turn' | 'pk-two' | 'pk-river' | 'pk-rule' | 'pk-potodds' | 'pk-ev' | 'pk-runner' | 'pk-convert' | 'pk-table'
  | 'om-start' | 'om-outs' | 'om-table' | 'pk-worked' | 'om-worked'
  | 'ex-roulette' | 'ex-craps' | 'ex-bac' | 'ex-bj'
  | 'cb-rules' | 'cb-lottery' | 'cb-cards' | 'cb-binom';

export interface TopicDef { id: GTopic; en: string; tr: string; group: GGroup }
export type GGroup = 'prob' | 'combi' | 'roulette' | 'craps' | 'baccarat' | 'blackjack' | 'holdem' | 'omaha';
export const GROUP_NAME: Record<GGroup, [string, string]> = {
  prob: ['Essential probability', 'Temel olasılık'], combi: ['Combinatorics', 'Kombinatorik'], roulette: ['Roulette', 'Rulet'], craps: ['Craps', 'Craps (zar)'],
  baccarat: ['Baccarat', 'Bakara'], blackjack: ['Blackjack', 'Blackjack'], holdem: ['Texas Hold’em', 'Texas Hold’em'], omaha: ['Omaha Hi-Lo', 'Omaha Hi-Lo'],
};
const T = (id: GTopic, group: GGroup, en: string, tr: string): TopicDef => ({ id, group, en, tr });
export const TOPICS: TopicDef[] = [
  T('dice-sum', 'prob', 'Dice sums', 'Zar toplamları'), T('cards-draw', 'prob', 'Drawing cards', 'Kart çekme'),
  T('addition', 'prob', 'Addition rule', 'Toplama kuralı'), T('conditional', 'prob', 'Conditional probability', 'Koşullu olasılık'),
  T('poker-hands', 'prob', 'Counting poker hands', 'Poker ellerini sayma'), T('ev', 'prob', 'Expected value & house advantage', 'Beklenen değer ve kasa avantajı'),
  T('binomial', 'prob', 'Binomial distribution', 'Binom dağılımı'),
  T('rl-ha', 'roulette', 'House advantage of a bet', 'Bahsin kasa avantajı'), T('rl-zeros', 'roulette', 'Wheels with more zeros', 'Daha çok sıfırlı çarklar'),
  T('rl-partage', 'roulette', 'La partage / en prison', 'La partage / en prison'), T('martingale', 'roulette', 'Martingale', 'Martingale'),
  T('fibonacci', 'roulette', 'Fibonacci progression', 'Fibonacci dizisi'), T('fallacy', 'roulette', 'Gambler’s fallacy', 'Kumarbaz yanılgısı'),
  T('cr-point', 'craps', 'Making the point', 'Puanı yapmak'), T('cr-pass', 'craps', 'Pass / don’t pass', 'Pass / don’t pass'),
  T('cr-odds', 'craps', 'Free odds', 'Serbest oranlar (odds)'), T('cr-place', 'craps', 'Place bets', 'Place bahisleri'),
  T('cr-prop', 'craps', 'One-roll center bets', 'Tek atışlık orta bahisler'), T('cr-hard', 'craps', 'Hardways', 'Hardway bahisleri'),
  T('cr-field', 'craps', 'Field bet', 'Field bahsi'), T('cr-rolls', 'craps', 'Expected number of rolls', 'Beklenen atış sayısı'),
  T('bac-total', 'baccarat', 'Hand totals', 'El toplamları'), T('bac-draw', 'baccarat', 'Drawing rules', 'Kart çekme kuralları'),
  T('bac-ha', 'baccarat', 'House advantage', 'Kasa avantajı'),
  T('bj-natural', 'blackjack', 'Probability of a natural', 'Blackjack (natural) olasılığı'), T('bj-insurance', 'blackjack', 'Insurance', 'Sigorta'),
  T('bj-count', 'blackjack', 'Hi-Lo running & true count', 'Hi-Lo koşu ve gerçek sayım'), T('bj-strategy', 'blackjack', 'Basic strategy', 'Temel strateji'),
  T('bj-bust', 'blackjack', 'Dealer bust probability', 'Krupiyenin patlama olasılığı'), T('bj-65', 'blackjack', '6:5 vs 3:2 naturals', '6:5 ve 3:2 ödemeler'),
  T('pk-start', 'holdem', 'Starting-hand probabilities', 'Başlangıç eli olasılıkları'), T('pk-combos', 'holdem', 'Counting combinations', 'Kombinasyon sayma'),
  T('pk-flop', 'holdem', 'What the flop brings', 'Flop olasılıkları'), T('pk-outs', 'holdem', 'Counting outs', 'Out sayma'),
  T('pk-turn', 'holdem', 'Hitting on the turn', 'Turn’de tutturma'), T('pk-two', 'holdem', 'Two cards to come', 'İki kart kala'),
  T('pk-river', 'holdem', 'Last card (river)', 'Son kart (river)'), T('pk-rule', 'holdem', 'Rule of 2 and 4 vs exact', '2 ve 4 kuralı ile kesin değer'),
  T('pk-potodds', 'holdem', 'Pot odds: call or fold', 'Pot oranı: call mı fold mu'), T('pk-ev', 'holdem', 'Expectation of a call', 'Call’un beklenen değeri'),
  T('pk-runner', 'holdem', 'Runner-runner draws', 'Runner-runner'), T('pk-convert', 'holdem', 'Odds ⇄ probability', 'Oran ⇄ olasılık'),
  T('pk-table', 'holdem', 'Dittmar’s Hold’em odds tables', 'Dittmar’ın Hold’em oran tabloları'),
  T('om-start', 'omaha', 'Omaha starting hands', 'Omaha başlangıç elleri'), T('om-outs', 'omaha', 'Omaha outs', 'Omaha out’ları'),
  T('ex-roulette', 'roulette', 'Bollman’s exercises (ch. 2)', 'Bollman alıştırmaları (2. bölüm)'), T('ex-craps', 'craps', 'Bollman’s exercises (ch. 3)', 'Bollman alıştırmaları (3. bölüm)'),
  T('ex-bac', 'baccarat', 'Bollman’s exercises (ch. 4)', 'Bollman alıştırmaları (4. bölüm)'),
  T('ex-bj', 'blackjack', 'Bollman’s exercises (ch. 5)', 'Bollman alıştırmaları (5. bölüm)'),
  T('pk-worked', 'holdem', 'Dittmar’s worked calculations (ch. 3)', 'Dittmar’ın çözümlü hesapları (3. bölüm)'),
  T('om-worked', 'omaha', 'Dittmar’s worked calculations (ch. 5)', 'Dittmar’ın çözümlü hesapları (5. bölüm)'),
  T('cb-rules', 'combi', 'Counting rules: multiply, permute, choose', 'Sayma kuralları: çarp, sırala, seç'),
  T('cb-lottery', 'combi', 'Lotteries and keno (hypergeometric)', 'Loto ve keno (hipergeometrik)'),
  T('cb-cards', 'combi', 'Card hands: counts and “at least one”', 'Kart elleri: sayımlar ve "en az bir"'),
  T('cb-binom', 'combi', 'Repeated bets (binomial)', 'Tekrarlanan bahisler (binom)'),
  T('om-table', 'omaha', 'Dittmar’s Omaha odds tables', 'Dittmar’ın Omaha oran tabloları'),
];
export const TOPIC_BY_ID = Object.fromEntries(TOPICS.map((x) => [x.id, x])) as Record<GTopic, TopicDef>;

// ───────────────────────── helpers ─────────────────────────
const prob = (value: number): GAnswer => ({ kind: 'num', value, tol: Math.max(0.00006, value * 0.005), unit: 'p' });
const pctA = (value: number, tol = 0.02): GAnswer => ({ kind: 'num', value: 100 * value, tol, unit: '%', asPct: true });
const num = (value: number, tol = 0.01, unit?: string): GAnswer => ({ kind: 'num', value, tol, unit });
function choice(rng: Rng, correct: string, pool: string[], n = 4): GAnswer {
  const others = rng.shuffle([...new Set(pool.filter((x) => x !== correct))]).slice(0, n - 1);
  const list = rng.shuffle([correct, ...others]);
  return { kind: 'choice', choices: list, correct: list.indexOf(correct) };
}
const f4 = (x: number) => x.toFixed(4);
const RANK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS = ['♠', '♥', '♦', '♣'];
const bjName = (v: number) => (v === 1 ? 'A' : String(v));
const HA_NOTE = 'House advantage (HA) is minus the expected value of a 1-unit bet: the average fraction of each bet the casino keeps in the long run.';


// ───────────────────────── combinatorics (course "Combinatorics for gambling") ─────────────────────────
const nf = (x: number) => x.toLocaleString('en-US');
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const perm = (n: number, k: number): number => { let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; };
const hyper = (N: number, K: number, n: number, k: number) => (nCr(K, k) * nCr(N - K, n - k)) / nCr(N, n);
function combiQ(rng: Rng, kind: 'cb-rules' | 'cb-lottery' | 'cb-cards' | 'cb-binom'): Omit<GQ, 'id' | 'topic' | 'level'> {
  if (kind === 'cb-rules') {
    const m = rng.int(0, 4);
    if (m === 0) {
      const n = rng.int(6, 12), k = rng.int(2, 4);
      return { prompt: `A **${k === 2 ? 'exacta' : k === 3 ? 'trifecta' : 'superfecta'}** names the first ${k} finishers **in order**. How many possible results in a ${n}-horse race?`, answer: num(perm(n, k), 0),
        solution: [`Order matters: $P(${n},${k}) = ${Array.from({ length: k }, (_, i) => n - i).join(' \\times ')} = ${nf(perm(n, k))}$`], rationale: 'Permutation: each place removes one horse from the choices for the next place.' };
    }
    if (m === 1) {
      const n = rng.int(8, 20), k = rng.int(2, 5);
      return { prompt: `How many ways to choose **${k}** of **${n}** numbers on a keno-style card (order doesn’t matter)? $\\binom{${n}}{${k}} = ?$`, answer: num(nCr(n, k), 0),
        solution: [`$\\binom{${n}}{${k}} = \\frac{${Array.from({ length: k }, (_, i) => n - i).join(' \\cdot ')}}{${k}!} = ${nf(nCr(n, k))}$`], rationale: 'Combination: the ordered count divided by the $k!$ orders of the same set.' };
    }
    if (m === 2) {
      const d = rng.int(2, 4), w = rng.pick([6, 6, 8]);
      return { prompt: `How many ordered outcomes do **${d} dice** with ${w} faces each have?`, answer: num(w ** d, 0),
        solution: [`Multiplication rule: $${w}^${d} = ${nf(w ** d)}$`], rationale: 'Independent steps multiply.' };
    }
    if (m === 3) {
      const k = rng.int(3, 6);
      return { prompt: `In how many different orders can **${k}** different cards be dealt?`, answer: num(fact(k), 0),
        solution: [`$${k}! = ${nf(fact(k))}$`], rationale: 'Arranging all $n$ different items: $n!$.' };
    }
    const n = rng.pick([49, 52, 80, 36]), k = rng.int(2, 6);
    return { prompt: `Which equals $\\binom{${n}}{${n - k}}$?`, answer: choice(rng, `$\\binom{${n}}{${k}}$`, [`$\\binom{${n}}{${k}}$`, `$\\binom{${n}}{${k + 1}}$`, `$${n}^{${k}}$`, `$P(${n},${k})$`]),
      solution: [`Symmetry: choosing the ${n - k} you leave out is choosing the ${k} you take, so $\\binom{${n}}{${n - k}} = \\binom{${n}}{${k}} = ${nf(nCr(n, k))}$.`], rationale: '$\\binom{n}{k} = \\binom{n}{n-k}$.' };
  }
  if (kind === 'cb-lottery') {
    if (rng.bool()) {
      const [N, n] = rng.pick([[49, 6], [45, 6], [59, 6], [39, 5], [90, 5]] as [number, number][]), k = rng.int(Math.max(2, n - 3), n);
      const p = hyper(N, n, n, k);
      return { prompt: `${n}/${N} lottery: you pick ${n} numbers, ${n} are drawn. Probability of **exactly ${k}** matches?`, answer: prob(p),
        solution: [`Hits from your ${n}: $\\binom{${n}}{${k}}$; misses from the other ${N - n}: $\\binom{${N - n}}{${n - k}}$; all tickets $\\binom{${N}}{${n}} = ${nf(nCr(N, n))}$.`, `$P = \\frac{${nf(nCr(n, k))} \\times ${nf(nCr(N - n, n - k))}}{${nf(nCr(N, n))}} \\approx ${p.toPrecision(4)}$`],
        rationale: 'Hypergeometric count: hits × misses ÷ total.' };
    }
    const m = rng.int(1, 5), c = rng.int(Math.max(1, m - 2), m), p = hyper(80, 20, m, c);
    return { prompt: `Keno: 80 numbers, 20 drawn. You mark **${m}**. Probability that **exactly ${c}** of them are drawn?`, answer: prob(p),
      solution: [`$\\frac{\\binom{20}{${c}}\\binom{60}{${m - c}}}{\\binom{80}{${m}}} = \\frac{${nf(nCr(20, c))} \\times ${nf(nCr(60, m - c))}}{${nf(nCr(80, m))}} \\approx ${p.toPrecision(4)}$`],
      rationale: 'Your marked numbers are hits (from the 20 drawn) or misses (from the 60 not drawn).' };
  }
  if (kind === 'cb-cards') {
    const m = rng.int(0, 3);
    if (m === 0) {
      const [what, bad] = rng.pick([['an ace', 48], ['a heart', 39], ['an ace or a king', 44], ['a face card (J, Q, K)', 40], ['a red card', 26]] as [string, number][]), n = rng.pick([2, 5, 5, 7]);
      const p = 1 - nCr(bad, n) / nCr(52, n);
      return { prompt: `${n} cards from a 52-card deck: probability of **at least one** ${what}?`, answer: prob(p),
        solution: [`Count the hands with none: all ${n} from the ${bad} other cards, $\\binom{${bad}}{${n}}$.`, `$1 - \\frac{\\binom{${bad}}{${n}}}{\\binom{52}{${n}}} = 1 - \\frac{${nf(nCr(bad, n))}}{${nf(nCr(52, n))}} \\approx ${p.toPrecision(4)}$`],
        rationale: 'At least one = 1 − none.' };
    }
    if (m === 1) {
      const d = rng.pick([1, 2, 6, 8]), C2 = nCr(52 * d, 2), nat = 4 * d * 16 * d;
      return { prompt: `Blackjack with ${d} deck${d > 1 ? 's' : ''}: probability the first two cards are a **natural** (ace + 10-value)?`, answer: prob(nat / C2),
        solution: [`Aces: $${4 * d}$, ten-value cards: $${16 * d}$. Naturals: $${4 * d} \\times ${16 * d} = ${nf(nat)}$.`, `All two-card hands: $\\binom{${52 * d}}{2} = ${nf(C2)}$. $P \\approx ${(nat / C2).toPrecision(4)}$`],
        rationale: 'Choose one card of each kind; a pair of cards is a combination.' };
    }
    if (m === 2) {
      const [what, n, how] = rng.pick([['a specific pocket pair (e.g. AA)', 6, '$\\binom42$'], ['any pocket pair', 78, '$13\\binom42$'], ['two suited cards', 312, '$4\\binom{13}{2}$'], ['AK (any suits)', 16, '$4 \\times 4$'], ['AK suited', 4, 'one per suit']] as [string, number, string][]);
      return { prompt: `Hold’em: probability of being dealt **${what}**? (There are $\\binom{52}{2} = 1{,}326$ starting hands.)`, answer: prob(n / 1326),
        solution: [`Count: ${how} $= ${n}$. $P = \\frac{${n}}{1{,}326} \\approx ${(n / 1326).toPrecision(4)}$`], rationale: 'Starting hands are 2-card combinations.' };
    }
    const outs = rng.pick([4, 8, 9, 12, 15]), p = 1 - nCr(47 - outs, 2) / nCr(47, 2);
    return { prompt: `On the flop you have **${outs} outs** among 47 unseen cards. Probability of hitting by the river (two cards to come)?`, answer: prob(p),
      solution: [`Turn–river pairs with no out: $\\binom{${47 - outs}}{2} = ${nf(nCr(47 - outs, 2))}$ of $\\binom{47}{2} = 1{,}081$.`, `$1 - \\frac{${nf(nCr(47 - outs, 2))}}{1{,}081} \\approx ${p.toPrecision(4)}$`],
      rationale: 'At least one out = 1 − (both cards are blanks).' };
  }
  const [bet, pp, ptxt] = rng.pick([['red on an American wheel', 18 / 38, '\\frac{18}{38}'], ['red on a European wheel', 18 / 37, '\\frac{18}{37}'], ['heads with a fair coin', 0.5, '\\frac12'], ['a 6 with one die', 1 / 6, '\\frac16']] as [string, number, string][]);
  const n = rng.int(3, 8), k = rng.int(1, n - 1), p = nCr(n, k) * pp ** k * (1 - pp) ** (n - k);
  return { prompt: `You bet on **${bet}** ${n} times. Probability of **exactly ${k}** wins?`, answer: prob(p),
    solution: [`Patterns with ${k} wins: $\\binom{${n}}{${k}} = ${nCr(n, k)}$; each has probability $p^{${k}}(1-p)^{${n - k}}$ with $p = ${ptxt}$.`, `$P = \\binom{${n}}{${k}}p^{${k}}(1-p)^{${n - k}} \\approx ${p.toPrecision(4)}$`],
    rationale: 'Binomial = number of win/loss patterns × probability of one pattern.' };
}

// ───────────────────────── generators ─────────────────────────
type Gen = (rng: Rng, level: number) => Omit<GQ, 'id' | 'topic' | 'level'>;

const GENS: Record<GTopic, Gen> = {
  'dice-sum': (rng) => {
    const mode = rng.int(0, 2);
    if (mode === 0) {
      const s = rng.int(2, 12), w = ways2d6(s);
      return { prompt: `Two fair dice are rolled. What is the probability that the total is **${s}**?`, answer: prob(w / 36),
        solution: [`There are $6 \\times 6 = 36$ equally likely ordered outcomes.`, `Ways to roll ${s}: $6 - |${s} - 7| = ${w}$.`, `$P = ${frac(w, 36)} \\approx ${f4(w / 36)}$`],
        rationale: 'Count ordered pairs: (2,5) and (5,2) are different outcomes. Sums near 7 have the most combinations; 2 and 12 have only one each. This 1-2-3-4-5-6-5-4-3-2-1 pattern drives every craps calculation.' };
    }
    if (mode === 1) {
      const lo = rng.int(2, 7), hi = rng.int(lo + 1, 12); let w = 0; for (let s = lo; s <= hi; s++) w += ways2d6(s);
      return { prompt: `Two dice are rolled. What is the probability that the total is **between ${lo} and ${hi} inclusive**?`, answer: prob(w / 36),
        solution: [`Add the ways for each total: ${Array.from({ length: hi - lo + 1 }, (_, i) => ways2d6(lo + i)).join(' + ')} = ${w}.`, `$P = ${frac(w, 36)} \\approx ${f4(w / 36)}$`],
        rationale: 'The totals are mutually exclusive, so their probabilities simply add (addition rule for disjoint events).' };
    }
    const n = rng.int(2, 4), s = rng.pick([2, 3, 7, 11, 12]), p = ways2d6(s) / 36, q = 1 - (1 - p) ** n;
    return { prompt: `What is the probability of rolling at least one total of **${s}** in **${n}** rolls of two dice?`, answer: prob(q),
      solution: [`P(${s} on one roll) = ${frac(ways2d6(s), 36)}.`, `P(no ${s} in ${n} rolls) = $(1 - ${frac(ways2d6(s), 36)})^{${n}} = ${f4((1 - p) ** n)}$ (independent rolls).`, `P(at least one) = $1 - ${f4((1 - p) ** n)} = ${f4(q)}$`],
      rationale: '“At least one” is easiest through the complement: compute the chance of none, then subtract from 1. Multiplying works because dice rolls are independent.' };
  },
  'cards-draw': (rng) => {
    const mode = rng.int(0, 2);
    if (mode === 0) {
      const k = rng.int(2, 3), p = nCr(4, k) / nCr(52, k);
      return { prompt: `From a well-shuffled 52-card deck you draw ${k} cards. What is the probability that **all ${k} are aces**?`, answer: prob(p),
        solution: [`Favourable: $\\binom{4}{${k}} = ${nCr(4, k)}$. Total: $\\binom{52}{${k}} = ${nCr(52, k).toLocaleString('en-US')}$.`, `$P = ${nCr(4, k)} / ${nCr(52, k)} \\approx ${p.toExponential(3)}$`],
        rationale: 'For hands where order does not matter, count combinations. Equivalent sequential view: $\\frac{4}{52}\\cdot\\frac{3}{51}\\cdots$ — cards are dependent because they are not replaced.' };
    }
    if (mode === 1) {
      const n = rng.int(2, 6), p = 1 - nCr(48, n) / nCr(52, n);
      return { prompt: `You are dealt **${n}** cards from a 52-card deck. What is the probability of **at least one ace**?`, answer: prob(p),
        solution: [`P(no ace) = $\\binom{48}{${n}} / \\binom{52}{${n}} = ${f4(1 - p)}$.`, `P(at least one ace) = $1 - ${f4(1 - p)} = ${f4(p)}$`],
        rationale: 'Complement again: “no aces” means all cards come from the 48 non-aces.' };
    }
    const suitP = (13 / 52) * (12 / 51);
    return { prompt: 'Two cards are dealt. What is the probability that they are **both hearts**?', answer: prob(suitP),
      solution: ['First card a heart: 13/52. Second, given the first was a heart: 12/51 (one heart and one card are gone).', `$P = \\frac{13}{52}\\cdot\\frac{12}{51} = ${frac(156, 2652)} \\approx ${f4(suitP)}$`],
      rationale: 'Multiplication rule for dependent events: $P(A\\cap B) = P(A)\\,P(B\\mid A)$. Without replacement the second probability changes.' };
  },
  addition: (rng) => {
    const pairs: [string, number, string, number, number][] = [
      ['a heart', 13, 'a face card (J, Q, K)', 12, 3], ['a red card', 26, 'an ace', 4, 2], ['a spade', 13, 'a 7', 4, 1], ['a club', 13, 'a card from 10 to K', 16, 4],
    ];
    const [a, na, b, nb, both] = rng.pick(pairs), p = (na + nb - both) / 52;
    return { prompt: `One card is drawn from a standard deck. What is the probability that it is **${a} or ${b}**?`, answer: prob(p),
      solution: [`P(${a}) = ${na}/52, P(${b}) = ${nb}/52, P(both) = ${both}/52.`, `$P(A\\cup B) = P(A) + P(B) - P(A\\cap B) = \\frac{${na} + ${nb} - ${both}}{52} = ${frac(na + nb - both, 52)} \\approx ${f4(p)}$`],
      rationale: 'When events can happen together, adding counts the overlap twice — subtract it once (inclusion–exclusion).' };
  },
  conditional: (rng) => {
    const mode = rng.int(0, 1);
    if (mode === 0) {
      const s = rng.pick([4, 6, 8, 10]), dbl = 1, w = ways2d6(s);
      return { prompt: `Two dice are rolled and you are told the total is **${s}**. What is the probability that it was rolled **as a double** (the “hard way”)?`, answer: prob(dbl / w),
        solution: [`Restrict the sample space to the ${w} outcomes totalling ${s}.`, `Only one of them is ${s / 2}–${s / 2}.`, `$P = ${frac(1, w)} \\approx ${f4(1 / w)}$`],
        rationale: '$P(A\\mid B) = P(A\\cap B)/P(B)$: once we know B happened, only outcomes inside B count.' };
    }
    const p = 3 / 51;
    return { prompt: 'Two cards are dealt. The first is an ace. What is the probability that the second is also an ace?', answer: prob(p),
      solution: ['After one ace is gone, 51 cards remain and 3 are aces.', `$P = \\frac{3}{51} \\approx ${f4(p)}$`],
      rationale: 'Card draws are dependent: earlier cards change the composition of what is left — the basis of card counting in blackjack and baccarat.' };
  },
  'poker-hands': (rng) => {
    const H: [string, number, string][] = [
      ['four of a kind', 624, '$13 \\times 48$ (rank of the quads × any fifth card)'],
      ['full house', 3744, '$13\\binom{4}{3}\\times 12\\binom{4}{2} = 13\\cdot4\\cdot12\\cdot6$'],
      ['flush (not straight flush)', 5108, '$4\\binom{13}{5} - 40$'],
      ['straight (not straight flush)', 10200, '$10\\cdot 4^5 - 40$'],
      ['three of a kind', 54912, '$13\\binom{4}{3}\\binom{12}{2}4^2$'],
      ['two pair', 123552, '$\\binom{13}{2}\\binom{4}{2}^2\\cdot 44$'],
      ['one pair', 1098240, '$13\\binom{4}{2}\\binom{12}{3}4^3$'],
      ['straight flush (incl. royal)', 40, '$10 \\times 4$'],
    ];
    const [name, n, how] = rng.pick(H), tot = nCr(52, 5);
    if (rng.bool()) {
      return { prompt: `How many 5-card poker hands are a **${name}**?`, answer: num(n, 0.5),
        solution: [`Build the hand step by step with the fundamental counting principle: ${how}.`, `$= ${n.toLocaleString('en-US')}$`],
        rationale: 'Choose ranks first, then suits for each rank. Watch for double counting — e.g. the two pair ranks are chosen together, $\\binom{13}{2}$, not $13\\times12$.' };
    }
    return { prompt: `What is the probability of being dealt a **${name}** in 5 cards? (There are $\\binom{52}{5} = ${tot.toLocaleString('en-US')}$ hands.)`, answer: prob(n / tot),
      solution: [`Count: ${how} $= ${n.toLocaleString('en-US')}$.`, `$P = ${n} / ${tot} \\approx ${(n / tot).toPrecision(4)}$`],
      rationale: 'Probability = favourable / total when all hands are equally likely.' };
  },
  ev: (rng, lv) => {
    const N = rng.pick([36, 37, 38, 20, 52, 13]), k = rng.int(1, Math.floor(N / 3)), fair = (N - k) / k;
    let pays = Math.max(1, Math.floor(fair - 1e-9));
    if (lv >= 4 && pays > 2 && rng.bool()) pays -= 1;
    const e = evBet(k, N, pays);
    return { prompt: `A bet wins with probability ${frac(k, N)} and pays **${pays} to 1**; otherwise the 1-unit stake is lost. What is the **house advantage** (in %)? (Negative EV for the player → positive HA.)`, answer: pctA(-e),
      solution: [`$E = ${pays}\\cdot ${frac(k, N)} - 1\\cdot ${frac(N - k, N)} = \\frac{${pays * k} - ${N - k}}{${N}} = ${f4(e)}$`, `HA $= -E = ${pct(-e)}$`],
      rationale: `${HA_NOTE} A fair payout would be ${frac(N - k, k)} to 1; every unit below that becomes house edge.` };
  },
  binomial: (rng) => {
    const n = rng.int(4, 10), k = rng.int(0, n), p = 18 / 38, P = nCr(n, k) * p ** k * (1 - p) ** (n - k);
    return { prompt: `You make **${n}** independent bets on red on a double-zero wheel (P(win) = 18/38). What is the probability of **exactly ${k}** wins?`, answer: prob(P),
      solution: [`$P(X=${k}) = \\binom{${n}}{${k}} p^{${k}}(1-p)^{${n - k}}$ with $p = 18/38$.`, `$= ${nCr(n, k)} \\times ${f4(p ** k)} \\times ${f4((1 - p) ** (n - k))} = ${f4(P)}$`],
      rationale: 'Binomial: fixed number of independent trials, same win probability each time. $\\binom{n}{k}$ counts which bets were the winners.' };
  },
  'rl-ha': (rng) => {
    const z = rng.pick([1, 2, 3]), N = 36 + z, bets = [...ROULETTE_BETS];
    if (z === 2 && rng.bool(0.2)) {
      const e = evBet(5, 38, 6);
      return { prompt: 'On a double-zero wheel, the **five-number bet** (0, 00, 1, 2, 3) pays 6 to 1. What is its house advantage?', answer: pctA(-e),
        solution: [`$E = \\frac{5\\cdot 6 - 33}{38} = ${frac(-3, 38)}$`, `HA $= ${pct(-e)}$`],
        rationale: 'It is the worst bet on an American wheel: every other inside/outside bet there has HA = 2/38 ≈ 5.26%.' };
    }
    const b = rng.pick(bets), e = evBet(b.numbers, N, b.pays);
    const wheel = z === 1 ? 'single-zero (European, 37 pockets)' : z === 2 ? 'double-zero (American, 38 pockets)' : 'triple-zero (Sands, 39 pockets)';
    return { prompt: `${b.name} pays **${b.pays} to 1** on a **${wheel}** wheel. What is the house advantage?`, answer: pctA(-e),
      solution: [`P(win) = ${frac(b.numbers, N)}.`, `$E = \\frac{${b.numbers}\\cdot ${b.pays} - ${N - b.numbers}}{${N}} = ${frac(b.numbers * b.pays - (N - b.numbers), N)}$`, `HA $= ${pct(-e)}$`],
      rationale: 'Payouts are set as if the wheel had only 36 numbers ($n$ numbers pay $36/n - 1$). The zeros are pure house edge, so every standard bet on a given wheel has the same HA: $z/(36+z)$.' };
  },
  'rl-zeros': (rng) => {
    const z = rng.int(1, 5), e = -z / (36 + z);
    if (rng.bool()) return { prompt: `A roulette wheel has the numbers 1–36 plus **${z}** zero pocket(s). A single-number bet pays 35 to 1. What is the house advantage?`, answer: pctA(-e),
      solution: [`$E = \\frac{35 - (35 + ${z})}{36 + ${z}} = -\\frac{${z}}{${36 + z}}$`, `HA $= ${pct(-e)}$`],
      rationale: 'Bollman’s general formula: $E(z) = -z/(36+z)$. Each extra zero adds another losing pocket without changing the payout.' };
    const N = 36 + z, fair = N - 1;
    return { prompt: `On a wheel with 1–36 and **${z}** zero(s), what payout (x to 1) on a single number would make the bet **fair** (EV = 0)?`, answer: num(fair, 0.01),
      solution: [`Fair: $x\\cdot\\frac{1}{${N}} = \\frac{${N - 1}}{${N}}$`, `$x = ${fair}$ to 1`],
      rationale: 'Fair odds are (losing outcomes) : (winning outcomes). The real 35:1 payout is below this, and the gap is the casino’s edge.' };
  },
  'rl-partage': (rng) => {
    const prison = rng.bool();
    const e = -(1 / 37) * 0.5;
    return { prompt: `Single-zero roulette with **${prison ? 'en prison' : 'la partage'}**: when 0 comes up, an even-money bet ${prison ? 'is imprisoned and released (for its full value) if the next spin wins, otherwise lost' : 'loses only half its stake'}. What is the house advantage of an even-money bet? (Assume en prison is resolved by one further spin and a second zero loses.)`, answer: pctA(prison ? 19 / 1369 : -e),
      solution: prison
        ? ['Win 18/37 (+1), lose 18/37 (−1). On zero (1/37): next spin wins 18/37 → stake returned (0), otherwise lost (−1).', `$E = \\frac{1}{37}\\left(\\frac{18}{37}\\cdot 0 - \\frac{19}{37}\\right) = -\\frac{19}{1369} \\approx ${f4(-19 / 1369)}$`, `HA $\\approx ${pct(19 / 1369)}$`]
        : ['Win 18/37 (+1), lose 18/37 (−1), zero 1/37 (−½).', `$E = -\\tfrac12\\cdot\\frac{1}{37} = -\\frac{1}{74} \\approx ${f4(e)}$`, `HA $= ${pct(-e)}$`],
      rationale: 'Halving the zero loss halves the edge on even-money bets — from 2.70% to about 1.35%, the best roulette bet available.' };
  },
  martingale: (rng) => {
    const n = rng.int(5, 12), z = rng.pick([1, 2]), q = z === 1 ? 19 / 37 : 20 / 38, P = q ** n;
    if (rng.bool()) return { prompt: `A martingale player bets 1 unit on red and doubles after every loss. On a ${z === 1 ? 'single' : 'double'}-zero wheel, what is the probability of **${n} losses in a row**?`, answer: prob(P),
      solution: [`P(lose one spin) = ${z === 1 ? '19/37' : '20/38'}.`, `$P = (${z === 1 ? '19/37' : '20/38'})^{${n}} = ${P.toPrecision(4)}$`],
      rationale: 'Long losing streaks are rare but not impossible — and over many sessions a rare streak is almost certain to show up. When it does, the doubling hits the table limit or the bankroll.' };
    const lost = 2 ** n - 1, next = 2 ** n;
    return { prompt: `Martingale from 1 unit: after **${n}** straight losses, how many units have been lost in total? (Next bet would be ${next}.)`, answer: num(lost, 0.01),
      solution: [`Bets: $1 + 2 + 4 + \\cdots + 2^{${n - 1}} = 2^{${n}} - 1$ (geometric series).`, `$= ${lost}$ units — to win back just 1 unit you must risk ${next} more.`],
      rationale: 'The martingale trades many small wins for a rare, huge loss. Its expected value is still (number of units bet) × (−HA); no betting system changes the edge on each bet.' };
  },
  fibonacci: (rng) => {
    const n = rng.int(3, 12), F = [0, 1, 1]; for (let i = 3; i <= n + 3; i++) F[i] = F[i - 1] + F[i - 2];
    const seq = F.slice(2, n + 2);
    return { prompt: `Fibonacci progression (Bollman): bets run 1, 2, 3, 5, 8, … units (starting at $F_2 = 1$), moving one step up after each loss. After **${n}** straight losses on even-money bets, what is the total lost?`, answer: num(F[n + 3] - 2, 0.01),
      solution: [`Bets: ${seq.join(' + ')}.`, `$F_2 + F_3 + \\cdots + F_{n+1} = F_{n+3} - 2 = ${F[n + 3]} - 2 = ${F[n + 3] - 2}$`, `Next bet: ${F[n + 2]} units.`],
      rationale: 'Bollman’s Theorem 2.1 (proved by induction). Bets grow by about φ ≈ 1.618 per loss instead of 2, so the table limit arrives later than with a martingale — but after a win the player only backs up two steps, so one win rarely recovers the streak. Every bet still carries the full house edge.' };
  },
  fallacy: (rng) => {
    const k = rng.int(5, 12), z = rng.pick([1, 2]), N = 36 + z;
    const c = `${18}/${N}`;
    return { prompt: `Red has come up **${k} times in a row** on a ${z === 1 ? 'single' : 'double'}-zero wheel. What is the probability that the next spin is black?`,
      answer: choice(rng, c, [`${18 + k}/${N + k}`, '1/2', `${N - 18}/${N}`, `1 − (18/${N})^${k}`, `${k}/${N}`]),
      solution: ['Spins are independent: the wheel has no memory.', `P(black) = 18/${N} regardless of the past.`],
      rationale: 'The gambler’s fallacy is the belief that past results “balance out” in the short run. The law of large numbers works by swamping, not by correcting: future spins dilute an early streak, they do not compensate for it.' };
  },
  'cr-point': (rng) => {
    const p = rng.pick([4, 5, 6, 8, 9, 10]), w = ways2d6(p), P = pointWin(p);
    return { prompt: `The point is **${p}**. What is the probability that the shooter makes the point (rolls ${p} again) before a 7?`, answer: prob(P),
      solution: [`Only ${p} and 7 matter; every other roll is ignored.`, `Ways: ${p} → ${w}, 7 → 6.`, `$P = \\frac{${w}}{${w} + 6} = ${frac(w, w + 6)} \\approx ${f4(P)}$`],
      rationale: 'Conditioning on “the roll is either the point or 7” collapses an unbounded sequence of rolls into one ratio — equivalent to summing the geometric series Bollman uses.' };
  },
  'cr-pass': (rng) => {
    if (rng.bool()) {
      const P = passWin();
      return { prompt: 'What is the probability of **winning a Pass line bet**?', answer: prob(P),
        solution: ['Come-out: 7 or 11 wins (8/36); 2, 3, 12 lose (4/36).', ...[4, 5, 6].map((k) => `Point ${k} or ${14 - k}: $2\\cdot\\frac{${ways2d6(k)}}{36}\\cdot\\frac{${ways2d6(k)}}{${ways2d6(k) + 6}}$`), `Total $= ${frac(244, 495)} \\approx ${f4(P)}$; HA $= 1 - 2P = ${frac(7, 495)} \\approx 1.41\\%$`],
        rationale: 'The shooter is favoured on the come-out (8 ways to win vs 4 to lose) but an underdog once a point is set. The net result is a small 1.41% edge.' };
    }
    const lose = passWin(), bar12 = 1 / 36;
    const e = lose - (1 - lose - bar12);
    return { prompt: 'A **Don’t Pass** bet wins when Pass loses, except that a come-out 12 is a push (“bar 12”). What is its house advantage per bet?', answer: pctA(-e),
      solution: [`P(Don’t Pass wins) = $1 - \\frac{244}{495} - \\frac{1}{36} = ${f4(1 - lose - bar12)}$`, `P(loses) = ${frac(244, 495)}; push 1/36.`, `$E = ${f4(1 - lose - bar12)} - ${f4(lose)} = ${f4(e)}$ → HA $\\approx ${pct(-e)}$`],
      rationale: 'Without the bar, Don’t Pass would have a player edge. Barring the 12 (1/36) turns it into a 1.36% house edge per bet (1.40% per resolved bet).' };
  },
  'cr-odds': (rng) => {
    if (rng.bool()) {
      const p = rng.pick([4, 5, 6, 8, 9, 10]), bet = rng.pick([5, 10, 20, 30, 50]), pay = bet * trueOdds(p);
      return { prompt: `The point is ${p} and you take **${bet}** in free odds behind the Pass line. If the point is made, how much does the odds bet win?`, answer: num(pay, 0.01),
        solution: [`True odds against ${p}: 6 ways for 7 vs ${ways2d6(p)} for ${p} → ${6 / ways2d6(p) === 2 ? '2:1' : 6 / ways2d6(p) === 1.5 ? '3:2' : '6:5'}.`, `Win $= ${bet} \\times ${trueOdds(p)} = ${pay}$`],
        rationale: 'Odds bets pay exactly the true odds, so their EV is zero — the only bet in the casino with no house edge. Casinos limit them to a multiple of the line bet.' };
    }
    const m = rng.pick([1, 2, 3, 5, 10, 20, 100]), ha = passWithOddsHA(m);
    return { prompt: `You play the Pass line and always take **${m}× odds** once a point is set. What is the house advantage **per total amount wagered**?`, answer: pctA(ha, 0.005),
      solution: ['Expected loss is unchanged: $7/495$ units per pass-line unit (odds have EV 0).', `Expected total wagered: $1 + ${m}\\cdot P(\\text{point}) = 1 + ${m}\\cdot\\frac{24}{36}$`, `HA $= \\frac{7/495}{1 + ${m}\\cdot 2/3} = ${pct(ha, 3)}$`],
      rationale: 'Odds dilute the edge: you risk more money at zero edge, so the overall percentage falls, but the expected dollar loss per pass-line bet stays the same.' };
  },
  'cr-place': (rng) => {
    const opts: [number, number, number][] = [[6, 7, 6], [8, 7, 6], [5, 7, 5], [9, 7, 5], [4, 9, 5], [10, 9, 5]];
    const [k, a, b] = rng.pick(opts), w = ways2d6(k), P = w / (w + 6), e = P * (a / b) - (1 - P);
    return { prompt: `A **place bet on ${k}** pays **${a} to ${b}**. It wins if ${k} rolls before 7. What is its house advantage (per bet resolved)?`, answer: pctA(-e),
      solution: [`P(win) = ${frac(w, w + 6)}.`, `$E = ${frac(w, w + 6)}\\cdot\\frac{${a}}{${b}} - ${frac(6, w + 6)} = ${f4(e)}$`, `HA $= ${pct(-e)}$`],
      rationale: `True odds are 6:${w}; the casino pays ${a}:${b}. Place 6/8 (1.52%) is a decent bet; place 4/10 (6.67%) is poor — buying the 4/10 for a 5% commission is cheaper.` };
  },
  'cr-prop': (rng) => {
    const P: [string, number, number][] = [['Any 7', 6, 4], ['Any craps (2, 3, 12)', 4, 7], ['Yo (11)', 2, 15], ['Ace-deuce (3)', 2, 15], ['Aces (2)', 1, 30], ['Boxcars (12)', 1, 30]];
    const [n, w, pays] = rng.pick(P), e = evBet(w, 36, pays);
    return { prompt: `The one-roll bet **${n}** pays **${pays} to 1**. What is its house advantage?`, answer: pctA(-e),
      solution: [`P(win) = ${frac(w, 36)}.`, `$E = \\frac{${w}\\cdot${pays} - ${36 - w}}{36} = ${f4(e)}$`, `HA $= ${pct(-e)}$`],
      rationale: 'Center (proposition) bets pay far below true odds — HAs of 11–17% — which is why they are placed in the middle of the layout under the stickman’s control.' };
  },
  'cr-hard': (rng) => {
    const k = rng.pick([4, 6, 8, 10]), pays = k === 6 || k === 8 ? 9 : 7, wEasy = ways2d6(k) - 1, P = 1 / (1 + wEasy + 6), e = P * pays - (1 - P);
    return { prompt: `**Hard ${k}** (${k / 2}–${k / 2}) pays **${pays} to 1** and wins if hard ${k} rolls before 7 or an easy ${k}. What is the house advantage?`, answer: pctA(-e),
      solution: [`Relevant outcomes: hard ${k} (1 way), easy ${k} (${wEasy} ways), 7 (6 ways).`, `P(win) $= \\frac{1}{${1 + wEasy + 6}}$`, `$E = \\frac{${pays} - ${wEasy + 6}}{${1 + wEasy + 6}} = ${f4(e)}$ → HA $= ${pct(-e)}$`],
      rationale: 'Same trick as the point: ignore every roll that does not settle the bet.' };
  },
  'cr-field': (rng) => {
    const t12 = rng.pick([2, 3]);
    const e = (1 / 36) * 2 + (1 / 36) * t12 + (14 / 36) * 1 - 20 / 36;
    return { prompt: `The **Field** wins on 2, 3, 4, 9, 10, 11, 12 — paying 2:1 on the 2, **${t12}:1 on the 12**, even money otherwise — and loses on 5, 6, 7, 8. House advantage?`, answer: pctA(-e),
      solution: ['Ways: 2 → 1, 12 → 1, {3, 4, 9, 10, 11} → 2+3+4+3+2 = 14; losers {5,6,7,8} → 4+5+6+5 = 20.', `$E = \\frac{2 + ${t12} + 14 - 20}{36} = ${frac(2 + t12 + 14 - 20, 36)}$`, `HA $= ${pct(-e)}$`],
      rationale: 'Seven winning numbers vs four losers looks good, but the losers are the four most likely totals (20 of 36 ways).' };
  },
  'cr-rolls': (rng) => {
    if (rng.bool()) {
      const p = rng.pick([4, 5, 6, 8, 9, 10]), w = ways2d6(p), e = 36 / (w + 6);
      return { prompt: `Once the point is **${p}**, how many rolls on average until the bet is decided (point or 7)?`, answer: num(e, 0.01),
        solution: [`Each roll decides with probability $\\frac{${w} + 6}{36}$.`, `Geometric waiting time: $E = \\frac{36}{${w + 6}} = ${e.toFixed(3)}$`],
        rationale: 'A geometric random variable with success probability $p$ has mean $1/p$.' };
    }
    const e = passRolls();
    return { prompt: 'On average, how many rolls does it take to settle one **Pass line** decision (come-out included)?', answer: num(e, 0.01),
      solution: ['1 come-out roll, plus, if a point is set, $36/(w+6)$ more.', `$E = 1 + \\sum_{p} \\frac{w_p}{36}\\cdot\\frac{36}{w_p + 6} = ${frac(557, 165)} \\approx ${e.toFixed(3)}$`],
      rationale: 'Bet frequency matters: a 1.41% edge per decision at ~3.4 rolls each costs less per hour than a high-edge one-roll bet.' };
  },
  'bac-total': (rng) => {
    const n = rng.pick([2, 3]), cards = Array.from({ length: n }, () => rng.int(1, 13));
    const v = (c: number) => (c >= 10 ? 0 : c), tot = cards.map(v).reduce((a, b) => a + b, 0) % 10;
    const suits = cards.map(() => rng.pick(SUITS));
    return { prompt: `A baccarat hand holds **${cards.map((c, i) => RANK[c] + suits[i]).join('  ')}**. What is its total?`, answer: num(tot, 0),
      solution: ['Aces count 1, 2–9 face value, tens and faces 0.', `Sum = ${cards.map(v).join(' + ')} = ${cards.map(v).reduce((a, b) => a + b, 0)}; keep the last digit → **${tot}**.`],
      rationale: 'Totals are taken mod 10, so a hand can never bust; 9 is the best possible total and an 8 or 9 in two cards is a “natural”.' };
  },
  'bac-draw': (rng) => {
    const pt = rng.int(0, 5), b = rng.int(0, 7), x = rng.int(0, 9);
    const playerStands = rng.bool(0.25);
    const draws = bankerDraws(b, playerStands ? null : x);
    return { prompt: playerStands
      ? `Player stands on a two-card ${rng.pick([6, 7])}. Banker’s two cards total **${b}**. Does the Banker draw?`
      : `Player’s two cards total ${pt}, so Player draws — the third card is a **${x === 0 ? '10/face (0)' : x}**. Banker’s two cards total **${b}**. Does the Banker draw?`,
      answer: { kind: 'choice', choices: ['Draws', 'Stands'], correct: draws ? 0 : 1 },
      solution: playerStands ? [`When Player stands, Banker draws on 0–5 and stands on 6–7. Banker has ${b} → **${draws ? 'draws' : 'stands'}**.`]
        : [`Banker ${b}: ${['draws (0–2 always draw)', 'draws (0–2 always draw)', 'draws (0–2 always draw)', 'draws unless Player’s third card is 8', 'draws if Player’s third card is 2–7', 'draws if Player’s third card is 4–7', 'draws if Player’s third card is 6–7', 'always stands'][b]}.`, `Third card ${x} → **${draws ? 'draws' : 'stands'}**.`],
      rationale: 'The Banker rules are a fixed tableau, chosen historically to be close to optimal for the Banker given the information in the Player’s third card (a low third card often helps the Player only a little, so Banker draws more aggressively).' };
  },
  'bac-ha': (rng) => {
    const d = rng.pick([1, 6, 8]), mode = rng.int(0, 6), r = baccarat(d), ev = bacEV(d, 8), ev9 = bacEV(d, 9);
    const L: [string, number, string[]][] = [
      ['Banker (5% commission on wins)', ev.banker, [`$E = 0.95\\cdot ${f4(r.banker)} - ${f4(r.player)}$`]],
      ['Player (even money)', ev.player, [`$E = ${f4(r.player)} - ${f4(r.banker)}$`]],
      ['Tie paying 8 to 1', ev.tie, [`$E = 8\\cdot ${f4(r.tie)} - ${f4(1 - r.tie)}$`]],
      ['Tie paying 9 to 1', ev9.tie, [`$E = 9\\cdot ${f4(r.tie)} - ${f4(1 - r.tie)}$`]],
      ['commission-free Banker where a winning Banker 6 pays only 1 to 2 (Nepal / “Super 6” rule)', ev.noCommBanker, [`P(Banker wins with 6) = ${f4(r.banker6)}`, `$E = (${f4(r.banker)} - ${f4(r.banker6)}) + 0.5\\cdot ${f4(r.banker6)} - ${f4(r.player)}$`]],
      ['EZ Baccarat Banker (no commission; a Banker win with a 3-card 7 pushes)', ev.ezBanker, [`P(Banker wins with a 3-card 7) = ${f4(r.banker37)}`, `$E = (${f4(r.banker)} - ${f4(r.banker37)}) - ${f4(r.player)}$`]],
      ['Dragon 7 side bet (Banker wins with a 3-card 7; pays 40 to 1)', ev.dragon7, [`P = ${f4(r.banker37)}`, `$E = 40\\cdot ${f4(r.banker37)} - ${f4(1 - r.banker37)}$`]],
    ];
    const [n, e, steps] = L[mode];
    return { prompt: `In ${d}-deck baccarat, P(Banker) = ${f4(r.banker)}, P(Player) = ${f4(r.player)}, P(Tie) = ${f4(r.tie)}. What is the house advantage of the **${n}** bet? (Ties push Banker/Player bets.)`, answer: pctA(-e),
      solution: [...steps, `$E = ${f4(e)}$ → HA $= ${pct(-e)}$`],
      rationale: 'The drawing rules favour the Banker (it acts second, with information), so the casino charges a 5% commission on Banker wins. The tie bet looks generous but its probability (~9.5%) makes it a sucker bet at 8:1.' };
  },
  'bj-natural': (rng) => {
    const n = rng.pick([1, 2, 6, 8, Infinity]), p = pNatural(n);
    return { prompt: `What is the probability of being dealt a **natural** (ace + ten-count) from the top of ${Number.isFinite(n) ? `a ${n}-deck shoe` : 'an infinite deck'}?`, answer: prob(p),
      solution: Number.isFinite(n)
        ? [`Aces: $4n = ${4 * n}$; tens: $16n = ${16 * n}$; cards $52n = ${52 * n}$.`, `Either order: $2\\cdot\\frac{${4 * n}}{${52 * n}}\\cdot\\frac{${16 * n}}{${52 * n - 1}} = ${f4(p)}$`]
        : ['Infinite deck: each card is an ace with probability 1/13 and a ten with 4/13, independently.', `$2\\cdot\\frac{1}{13}\\cdot\\frac{4}{13} = \\frac{8}{169} = ${f4(p)}$`],
      rationale: 'Fewer decks → slightly more naturals (removing an ace leaves relatively more tens), one reason single-deck games favour the player.' };
  },
  'bj-insurance': (rng) => {
    const N = rng.int(20, 120), T = Math.round(N * rng.pick([0.25, 0.28, 0.3, 0.31, 0.33, 0.35, 0.38, 0.4]));
    const e = (2 * T - (N - T)) / N;
    return { prompt: `The dealer shows an ace. Among the **${N}** unseen cards, **${T}** are ten-count. Insurance pays 2 to 1. What is the expected value of a 1-unit insurance bet?`, answer: num(e, 0.002),
      solution: [`P(hole card is a ten) = ${T}/${N}.`, `$E = 2\\cdot\\frac{${T}}{${N}} - \\frac{${N - T}}{${N}} = \\frac{3\\cdot${T} - ${N}}{${N}} = ${f4(e)}$`, e > 0 ? 'Positive: take insurance.' : 'Negative: decline insurance.'],
      rationale: 'Insurance is a side bet on the hole card. It is profitable only when more than 1/3 of the remaining cards are tens; a full deck has 4/13 ≈ 30.8%, so basic strategy never insures — card counters sometimes do.' };
  },
  'bj-count': (rng) => {
    const k = rng.int(8, 16), cards = Array.from({ length: k }, () => rng.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10]));
    const rc = cards.reduce((a, c) => a + HILO[c], 0), decks = rng.pick([1.5, 2, 2.5, 3, 4, 5]);
    const askTrue = rng.bool();
    const val = askTrue ? rc / decks : rc;
    return { prompt: `Hi-Lo count (2–6 = +1, 7–9 = 0, tens and aces = −1). Cards seen from a fresh shoe: **${cards.map(bjName).join(', ')}**.${askTrue ? ` About **${decks}** decks remain. What is the **true count**?` : ' What is the **running count**?'}`, answer: num(val, askTrue ? 0.06 : 0),
      solution: [`Tags: ${cards.map((c) => (HILO[c] > 0 ? '+1' : HILO[c] < 0 ? '−1' : '0')).join(' ')}.`, `Running count = ${rc}.`, ...(askTrue ? [`True count = $${rc} / ${decks} = ${(rc / decks).toFixed(2)}$`] : [])],
      rationale: 'A positive count means the remaining cards are rich in tens and aces — more naturals (paid 3:2 to the player), more dealer busts. Dividing by decks remaining converts it into a density the strategy can use.' };
  },
  'bj-strategy': (rng) => {
    let c1 = rng.int(1, 10), c2 = rng.int(1, 10);
    if (rng.bool(0.25)) c2 = c1;
    if (c1 + c2 < 7 && c1 !== c2 && c1 !== 1 && c2 !== 1) c2 += 4;
    if (c2 > 10) c2 = 10;
    if ((c1 === 1 && c2 === 10) || (c2 === 1 && c1 === 10)) { c1 = 1; c2 = rng.int(2, 9); } // A-10 is a natural, not a decision
    const up = rng.int(1, 10), a = basicStrategy(c1, c2, up);
    const pool: BJAction[] = ['Hit', 'Stand', 'Double', 'Split'];
    const isPair = c1 === c2;
    return { prompt: `Six decks, dealer stands on soft 17, double on any two cards, no double after split. You hold **${bjName(c1)}, ${bjName(c2)}** against a dealer **${bjName(up)}**. Basic-strategy play?`,
      answer: choice(rng, a, isPair ? pool : pool.filter((x) => x !== 'Split')),
      solution: [`Hand type: ${isPair ? `pair of ${bjName(c1)}s` : c1 === 1 || c2 === 1 ? `soft ${11 + (c1 === 1 ? c2 : c1)}` : `hard ${c1 + c2}`}; dealer ${bjName(up)}.`, `Table entry → **${a}**.`],
      rationale: 'Basic strategy (Bollman Table 5.2) is the highest-EV play for each hand vs each upcard. Two goals: get more money on the table (double, split) when the dealer is weak, and let a weak dealer (4–6 especially) take the bust risk on your stiff hands. Against 7–A, hit hard hands below 17. Always split aces and 8s; never split 4s, 5s or 10s.' };
  },
  'bj-bust': (rng) => {
    const up = rng.int(1, 10), d = dealerDist(up);
    return { prompt: `Infinite deck, dealer stands on all 17s. The dealer’s upcard is **${bjName(up)}**. What is the probability the dealer **busts**?`, answer: prob(d.bust),
      solution: ['The dealer’s play is mechanical: draw to 17 or more. Enumerate every drawing sequence and add the probabilities of totals over 21.', `Final distribution: 17 ${f4(d[17])}, 18 ${f4(d[18])}, 19 ${f4(d[19])}, 20 ${f4(d[20])}, 21 ${f4(d[21])}, natural ${f4(d.bj)}, bust **${f4(d.bust)}**.`],
      rationale: 'Upcards 4–6 bust over 39% of the time; 7 or higher, much less. This is the engine behind basic strategy’s “stand on 12–16 vs 2–6”.' };
  },
  'bj-65': (rng) => {
    const n = rng.pick([1, 2, 6, 8]), p = pNatural(n), dn = (2 * (4 * n - 1) * (16 * n - 1)) / ((52 * n - 2) * (52 * n - 3)), cost = p * (1 - dn) * 0.3;
    return { prompt: `${n}-deck game. Paying naturals **6 to 5** instead of 3 to 2 costs the player how much, in % of initial bets? (Use P(player natural) and P(dealer also natural | player natural).)`, answer: pctA(cost, 0.01),
      solution: [`P(player natural) = ${f4(p)}.`, `P(dealer natural too) = $\\frac{2(4n-1)(16n-1)}{(52n-2)(52n-3)} = ${f4(dn)}$ (push).`, `Lost per paid natural: $1.5 - 1.2 = 0.3$.`, `Cost $= ${f4(p)}\\cdot(1 - ${f4(dn)})\\cdot 0.3 = ${pct(cost)}$`],
      rationale: 'A small-looking rule change roughly triples the house edge of a good game — worth more than most other rule variations combined.' };
  },
  'pk-start': (rng) => {
    const L: [string, number, string][] = [
      ['any pocket pair', 78, '$13\\binom{4}{2} = 78$'], ['pocket aces', 6, '$\\binom{4}{2} = 6$'], ['two suited cards', 312, '$4\\binom{13}{2} = 312$'],
      ['ace-king (any suits)', 16, '$4\\times4 = 16$'], ['ace-king suited', 4, '4 suits'], ['a specific unpaired hand offsuit, e.g. A-Q offsuit', 12, '$16 - 4 = 12$'],
      ['two cards 10 or higher (any)', nCr(20, 2), '$\\binom{20}{2} = 190$'], ['at least one ace', 1326 - nCr(48, 2), '$1326 - \\binom{48}{2} = 198$'],
    ];
    const [n, c, how] = rng.pick(L), p = c / 1326;
    return { prompt: `What is the probability of being dealt **${n}** as your two hole cards?`, answer: prob(p),
      solution: [`Total starting hands: $\\binom{52}{2} = 1326$.`, `Favourable: ${how}.`, `$P = ${frac(c, 1326)} \\approx ${f4(p)}$ — odds ${oddsAgainst(p).toFixed(1)} to 1 against.`],
      rationale: 'Dittmar’s first tool: count favourable combinations over 1,326. Pocket pairs come once every 17 hands, aces once every 221.' };
  },
  'pk-combos': (rng) => {
    const r = rng.pick(['A', 'K', 'Q', 'J', '9']), seen = rng.int(0, 2);
    if (rng.bool()) {
      const c = nCr(4 - seen, 2);
      return { prompt: `${seen ? `**${seen}** ${r}${seen > 1 ? 's are' : ' is'} visible on the board. ` : ''}How many combinations of **pocket ${r}s** can an opponent hold?`, answer: num(c, 0),
        solution: [`${4 - seen} ${r}s unaccounted for.`, `$\\binom{${4 - seen}}{2} = ${c}$`],
        rationale: 'Hand reading is combination counting: cards you can see remove combinations from your opponent’s range.' };
    }
    const c = (4 - seen) * 4;
    return { prompt: `${seen ? `${seen} ${r}${seen > 1 ? 's are' : ' is'} on the board. ` : ''}How many **${r}-${r === 'A' ? 'K' : 'T'}** combinations (any suits) remain possible? (No ${r === 'A' ? 'K' : 'T'}s visible.)`, answer: num(c, 0),
      solution: [`${4 - seen} ${r}s × 4 ${r === 'A' ? 'K' : 'T'}s = ${c}.`],
      rationale: 'Unpaired hands start with 16 combos (12 offsuit + 4 suited); pairs with 6. Board cards shrink these numbers.' };
  },
  'pk-flop': (rng) => {
    const L: [string, number, string][] = [
      ['You hold a pocket pair. Probability the flop gives you **at least a set** (three of a kind or better via your pair rank)?', 1 - nCr(48, 3) / nCr(50, 3), '$1 - \\binom{48}{3}/\\binom{50}{3}$'],
      ['You hold two suited cards. Probability the flop brings **exactly two more of your suit** (a flush draw)?', (nCr(11, 2) * 39) / nCr(50, 3), '$\\binom{11}{2}\\cdot 39 / \\binom{50}{3}$'],
      ['You hold two suited cards. Probability the flop makes a **flush** (three of your suit)?', nCr(11, 3) / nCr(50, 3), '$\\binom{11}{3}/\\binom{50}{3}$'],
      ['You hold two unpaired cards (e.g. A-K). Probability the flop **pairs at least one** of them?', 1 - nCr(44, 3) / nCr(50, 3), '$1 - \\binom{44}{3}/\\binom{50}{3}$'],
      ['You hold two unpaired cards. Probability the flop pairs **exactly one** of your ranks with one card (and no trips)?', (6 * nCr(44, 2)) / nCr(50, 3), '$6\\cdot\\binom{44}{2}/\\binom{50}{3}$'],
    ];
    const [q, p, how] = rng.pick(L);
    return { prompt: q, answer: prob(p), solution: [`Unseen cards: 50; flops: $\\binom{50}{3} = 19{,}600$.`, `${how} $= ${f4(p)}$ (≈ ${oddsAgainst(p).toFixed(1)} to 1 against)`],
      rationale: 'The flop is three of the 50 cards you cannot see. Count the flops that do what you want; use complements for “at least”.' };
  },
  'pk-outs': (rng) => {
    const L: [string, number][] = [
      ['a four-flush (flush draw)', 9], ['an open-ended straight draw', 8], ['a gutshot (inside) straight draw', 4], ['two overcards to the board (to make top pair)', 6],
      ['a flush draw plus an open-ended straight draw', 15], ['a set, hoping to fill up or make quads on the next card', 7], ['one pair, hoping for trips', 2], ['two pair, hoping for a full house', 4],
      ['a flush draw plus a gutshot', 12], ['a double-gutshot straight draw', 8],
    ];
    const [n, o] = rng.pick(L);
    return { prompt: `How many **outs** does ${n} have (clean, after the flop)?`, answer: choice(rng, String(o), ['2', '4', '6', '7', '8', '9', '12', '15', '3', '10']),
      solution: [`Outs for ${n}: **${o}**.`, o === 15 ? '9 flush cards + 8 straight cards − 2 that are both = 15.' : o === 12 ? '9 flush cards + 4 straight cards − 1 overlap = 12.' : 'Count unseen cards that complete the hand, without double counting.'],
      rationale: 'An out is an unseen card that improves you to the (presumed) best hand. Discount outs that also help an opponent (“dirty outs”).' };
  },
  'pk-turn': (rng) => {
    const o = rng.int(2, 15), p = o / 47;
    return { prompt: `After the flop you have **${o} outs**. What is the probability of hitting on the **turn** card?`, answer: prob(p),
      solution: ['Unseen: 52 − 2 (yours) − 3 (flop) = 47.', `$P = \\frac{${o}}{47} = ${f4(p)}$ → odds ${oddsAgainst(p).toFixed(2)} to 1 against.`],
      rationale: 'Opponents’ hole cards are unknown, so they count as unseen. Dittmar always counts against the 47 cards you cannot see.' };
  },
  'pk-two': (rng) => {
    const o = rng.int(2, 15), p = pHit(o, 47, 2);
    return { prompt: `You have **${o} outs** after the flop and will see both the turn and the river. Probability of hitting **at least once**?`, answer: prob(p),
      solution: [`P(miss both) $= \\frac{${47 - o}}{47}\\cdot\\frac{${46 - o}}{46} = ${f4(1 - p)}$`, `P(hit) $= 1 - ${f4(1 - p)} = ${f4(p)}$`],
      rationale: 'This is the right number only if you will see both cards (e.g. all-in). If more betting comes on the turn, use the one-card odds.' };
  },
  'pk-river': (rng) => {
    const o = rng.int(1, 15), p = o / 46;
    return { prompt: `On the turn you have **${o} outs**. Probability of hitting on the **river**?`, answer: prob(p),
      solution: ['Unseen: 52 − 2 − 4 = 46.', `$P = \\frac{${o}}{46} = ${f4(p)}$ (${oddsAgainst(p).toFixed(2)} to 1 against)`],
      rationale: 'One card to come — the cleanest calculation in Hold’em.' };
  },
  'pk-rule': (rng) => {
    const o = rng.int(3, 15), two = rng.bool(), exact = two ? pHit(o, 47, 2) : o / 47, est = two ? 4 * o : 2 * o;
    return { prompt: `${o} outs, ${two ? 'two cards to come (flop)' : 'one card to come (turn from the flop)'}. The quick rule estimates ${est}%. What is the **exact** probability (in %)?`, answer: pctA(exact, 0.1),
      solution: [two ? `Exact: $1 - \\frac{\\binom{${47 - o}}{2}}{\\binom{47}{2}}$` : `Exact: $${o}/47$`, `$= ${pct(exact)}$ vs estimate ${est}% (error ${(est - 100 * exact).toFixed(2)} pts).`],
      rationale: 'The rule of 4 (flop) and 2 (turn) is linear, but true probabilities bend: with many outs the ×4 rule overstates the chance (e.g. 15 outs → 60% vs ≈54%).' };
  },
  'pk-potodds': (rng) => {
    const pot = rng.pick([40, 60, 80, 100, 150, 200]), bet = rng.pick([10, 20, 30, 40, 50, 60, 80, 100]), o = rng.int(3, 15), p = o / 46;
    const need = bet / (pot + 2 * bet), call = p > need;
    return { prompt: `One card (the river) to come. The pot holds **${pot}** and your opponent bets **${bet}**. You have **${o} outs** (46 unseen cards). Ignoring implied odds, should you call?`,
      answer: { kind: 'choice', choices: ['Call', 'Fold'], correct: call ? 0 : 1 },
      solution: [`You risk ${bet} to win ${pot + bet}: pot odds ${((pot + bet) / bet).toFixed(2)} to 1 → break-even equity $\\frac{${bet}}{${pot} + 2\\cdot ${bet}} = ${pct(need)}$.`, `Your chance: $${o}/46 = ${pct(p)}$ (odds ${oddsAgainst(p).toFixed(2)} to 1).`, `${call ? 'Equity > required → call.' : 'Equity < required → fold.'}`],
      rationale: 'Dittmar’s core comparison: money odds offered vs odds against improving. Call when the pot pays more than the odds against you.' };
  },
  'pk-ev': (rng) => {
    const pot = rng.pick([50, 100, 150, 200, 300]), bet = rng.pick([20, 25, 40, 50, 75, 100]), o = rng.int(4, 15), p = o / 46;
    const ev = p * (pot + bet) - (1 - p) * bet;
    return { prompt: `One card to come. Pot ${pot}, opponent bets ${bet}. You have ${o} outs (46 unseen); if you hit you win the whole pot, if not you lose the call. What is the **expected value of calling**?`, answer: num(ev, 0.05),
      solution: [`P(hit) = ${o}/46 = ${f4(p)}.`, `$EV = ${f4(p)}\\cdot(${pot} + ${bet}) - ${f4(1 - p)}\\cdot ${bet} = ${ev.toFixed(2)}$`],
      rationale: 'Expectation, not the result of this hand, is what a decision controls. Positive-EV calls lose most of the time on draws, but make money over many repetitions.' };
  },
  'pk-runner': (rng) => {
    const L: [string, number, string][] = [
      ['You flop a **backdoor flush draw** (three of a suit including your two). Probability turn and river are both your suit?', nCr(10, 2) / nCr(47, 2), '$\\binom{10}{2}/\\binom{47}{2}$'],
      ['You hold one card of a suit and the flop has two of it (three total). Probability of runner-runner flush?', nCr(10, 2) / nCr(47, 2), '$\\binom{10}{2}/\\binom{47}{2}$'],
      ['You have an **open three-straight** (three connected ranks between 3 and K, e.g. 8-9-T) after the flop. Probability the turn and river complete a straight (no other help)?', 48 / nCr(47, 2), '3 rank pairs (e.g. 6-7, 7-J, J-Q) × 4 × 4 suits = 48 runouts; $48/\\binom{47}{2}$'],
    ];
    const [q, p, how] = rng.pick(L);
    return { prompt: q, answer: prob(p), solution: [`Turn-river pairs: $\\binom{47}{2} = 1081$.`, `${how} $= ${f4(p)}$ (≈ ${oddsAgainst(p).toFixed(0)} to 1)`],
      rationale: 'Runner-runner draws need two specific cards in a row — individually weak (≈4%), but they add a little equity to a hand that has other reasons to continue.' };
  },
  'pk-convert': (rng) => {
    if (rng.bool()) {
      const a = rng.pick([1.5, 2, 3, 3.25, 4, 4.75, 4.9, 5.9, 7.5, 10.75, 12, 16, 22, 220]), p = 1 / (a + 1);
      return { prompt: `Dittmar quotes odds as WILLNOTs : WILLs. The odds against an event are **${a} : 1**. What is its probability?`, answer: prob(p),
        solution: [`${a} : 1 means ${a} WILLNOTs for every 1 WILL, so ${a + 1} in total.`, `$P = \\frac{1}{${a} + 1} = ${f4(p)}$`],
        rationale: 'Odds and probability carry the same information. Odds against a:1 ↔ P = 1/(a+1); P ↔ odds (1−P)/P : 1.' };
    }
    const w = rng.int(1, 15), N = rng.pick([46, 47, 45, 44, 52]), o = (N - w) / w;
    return { prompt: `${w} of ${N} unseen cards complete your hand. What are the **odds against** (x : 1)? Give x.`, answer: num(o, 0.02),
      solution: [`WILLs ${w}, WILLNOTs ${N} − ${w} = ${N - w}.`, `Odds $= ${N - w} : ${w} = ${o.toFixed(2)} : 1$`],
      rationale: 'Divide WILLNOTs by WILLs to reduce to “x to 1”. Compare it with the money odds (pot : call): call when the pot pays more than x to 1.' };
  },
  'pk-table': (rng) => tableQ(rng, 'holdem'),
  'pk-worked': (rng) => workedQ(rng, 'holdem'),
  'om-worked': (rng) => workedQ(rng, 'omaha'),
  'om-table': (rng) => tableQ(rng, 'omaha'),
  'ex-roulette': (rng) => exQ(rng, 'roulette'),
  'ex-craps': (rng) => exQ(rng, 'craps'),
  'ex-bac': (rng) => exQ(rng, 'baccarat'),
  'cb-rules': (rng) => combiQ(rng, 'cb-rules'),
  'cb-lottery': (rng) => combiQ(rng, 'cb-lottery'),
  'cb-cards': (rng) => combiQ(rng, 'cb-cards'),
  'cb-binom': (rng) => combiQ(rng, 'cb-binom'),
  'ex-bj': (rng) => exQ(rng, 'blackjack'),
  'om-start': (rng) => {
    const L: [string, number][] = [
      ['How many different 4-card Omaha starting hands are there?', nCr(52, 4)],
      ['How many two-card combinations can be formed from one 4-card Omaha hand?', nCr(4, 2)],
      ['Probability that a 4-card Omaha hand contains **at least one ace**?', 1 - nCr(48, 4) / nCr(52, 4)],
      ['Probability that a 4-card hand contains **both an ace and a deuce** (at least one of each)?', 1 - 2 * nCr(48, 4) / nCr(52, 4) + nCr(44, 4) / nCr(52, 4)],
    ];
    const [q, v] = rng.pick(L);
    return { prompt: q, answer: v > 1 ? num(v, 0.5) : prob(v),
      solution: [v > 1 ? `$= ${v.toLocaleString('en-US')}$` : `Use complements / inclusion–exclusion over $\\binom{52}{4} = 270{,}725$ hands: $= ${f4(v)}$`],
      rationale: 'In Omaha you must use exactly two hole cards and three board cards, so a hand is really its six two-card combinations — which is why hand values run closer together than in Hold’em, and why A-2 is so valuable for the low half.' };
  },
  'om-outs': (rng) => {
    const o = rng.int(3, 20), turn = rng.bool(), p = turn ? o / 45 : pHit(o, 45, 2);
    return { prompt: `Omaha: after the flop you have **${o} outs** (you hold 4 cards, so 45 are unseen). Probability of hitting ${turn ? 'on the **turn**' : '**by the river**'}?`, answer: prob(p),
      solution: ['Unseen: 52 − 4 − 3 = 45.', turn ? `$P = ${o}/45 = ${f4(p)}$` : `$1 - \\frac{${45 - o}}{45}\\cdot\\frac{${44 - o}}{44} = ${f4(p)}$`],
      rationale: 'Omaha draws often have many more outs than Hold’em ones (wraps can have 13–20), but the nut matters more: a non-nut flush is frequently beaten.' };
  },
};

function tableQ(rng: Rng, game: 'holdem' | 'omaha'): Omit<GQ, 'id' | 'topic' | 'level'> {
  const rows = DITTMAR_TABLES.filter((r) => r.game === game);
  const r = rng.pick(rows);
  const pool = rows.filter((x) => x.odds !== r.odds).map((x) => x.odds);
  const when: Record<string, string> = { 'starting hand': 'being dealt', flop: 'flopping', turn: 'making on the turn', 'turn + river': 'making by the river (two cards to come)', 'runner-runner': 'making runner-runner', river: 'making on the river' };
  const what = r.target === 'dealt' ? `being dealt **${r.hand}**` : `**${r.hand}** ${when[r.round]} **${r.target}**`;
  return { prompt: `${game === 'omaha' ? 'Omaha Hi-Lo' : 'Texas Hold’em'} — from Dittmar’s consolidated tables: what are the odds against ${what}?`, answer: choice(rng, r.odds, pool),
    solution: [`Dittmar’s table (${r.round}): **${r.odds}** against.`, `As a probability: $\\approx ${f4(1 / (1 + Number(r.odds.split(':')[0].replace(/,/g, '').trim())))}$.`],
    rationale: 'These are the reference numbers a player should know by heart; each is WILLNOTs : WILLs from a count of unseen cards (47 after the Hold’em flop, 46 on the turn; 45 / 44 in Omaha).' };
}

/** One worked row from Dittmar ch. 3 / ch. 5: count → WILLNOTs → odds → probability. */
function workedQ(rng: Rng, game: 'holdem' | 'omaha'): Omit<GQ, 'id' | 'topic' | 'level'> {
  const r = rng.pick(DITTMAR_WORKED.filter((x) => x.game === game));
  const nots = r.total - r.wills;
  const odds = nots / r.wills;
  const fmt = (x: number) => x.toLocaleString('en-US');
  const setup = `${game === 'omaha' ? 'Omaha Hi-Lo' : 'Texas Hold’em'}: you hold **${r.hand}** and want **${r.target}** ${STAGE_TEXT[r.stage]}. Total Possibilities $= ${fmt(r.total)}$, WILLs $= ${fmt(r.wills)}$ (${r.how}).`;
  const kind = rng.int(0, 2);
  const prompt = kind === 0 ? `${setup} How many WILLNOTs?` : kind === 1 ? `${setup} What are the odds against, as x : 1? Enter x.` : `${setup} What is the probability, in %?`;
  const answer: GAnswer = kind === 0 ? num(nots, 0) : kind === 1 ? num(odds, Math.max(0.01, odds * 0.01)) : { kind: 'num', value: (100 * r.wills) / r.total, tol: Math.max(0.01, (100 * r.wills) / r.total * 0.01), unit: '%', asPct: true };
  return {
    prompt,
    answer,
    solution: [
      `WILLNOTs $= ${fmt(r.total)} - ${fmt(r.wills)} = ${fmt(nots)}$`,
      `Odds $= \\text{WILLNOTs} : \\text{WILLs} = ${fmt(nots)} : ${fmt(r.wills)} = ${odds < 10 ? odds.toFixed(2) : odds.toFixed(1)} : 1$ (book: ${r.book})`,
      `Probability $= \\frac{${fmt(r.wills)}}{${fmt(r.total)}} \\times 100 = ${((100 * r.wills) / r.total).toFixed(r.wills / r.total < 0.01 ? 4 : 2)}\\%$`,
      ...(r.note ? [`**Book note:** ${r.note}`] : []),
    ],
    rationale: 'Dittmar’s method: define the sets (all possible cards or card combinations, and the ones that WILL make the hand), take the difference, and reduce WILLNOTs : WILLs to x : 1.',
  };
}

/** Wrap bare \\frac / \\binom that sit outside $…$ so Markdown renders them as math. */
function texify(s: string): string {
  const parts = s.split(/(?<!\\)\$/);
  return parts.map((seg, i) => (i % 2 === 0 ? seg.replace(/\\(frac|binom)\{[^{}]*\}\{[^{}]*\}/g, (m) => `$${m}$`) : seg)).join('$');
}

function exQ(rng: Rng, g: BookEx['group']) {
  const e = rng.pick(BOLLMAN_EX.filter((x) => x.group === g));
  return { prompt: `**Bollman, Exercise ${e.n}.** ${e.prompt}`, answer: e.answer as GAnswer, solution: [...e.solution, `Book answer: **${typeof e.book === 'number' ? (e.answer.kind === 'num' && e.answer.asPct ? `${e.book}%` : e.book) : e.book}**.`], rationale: e.rationale };
}

export function genGQ(topic: GTopic, seed: number, level = 3): GQ {
  const rng = new Rng(seed);
  const q = GENS[topic](rng, level);
  return { id: `${topic}-${seed}`, topic, level, ...q, prompt: texify(q.prompt), solution: q.solution.map(texify), rationale: texify(q.rationale) };
}

export function checkGQ(q: GQ, raw: string | number): boolean {
  const a = q.answer;
  if (a.kind === 'choice') return raw === a.correct;
  let s = String(raw).trim().toLowerCase().replace(',', '.').replace('−', '-').replace('$', '');
  const hadPct = s.includes('%');
  s = s.replace('%', '');
  const v = parseGNum(s, a.unit);
  if (v === null || !Number.isFinite(v)) return false;
  const ok = (x: number) => Math.abs(x - a.value) <= a.tol + 1e-9;
  if (ok(v)) return true;
  // probability answers: accept a percentage; percentage answers: accept a decimal fraction
  if (a.unit === 'p' && (hadPct || v > 1)) return ok(v / 100);
  if (a.asPct && !hadPct && Math.abs(v) < 1) return ok(v * 100);
  return false;
}

/** Parse a typed answer: 0.375 · 37.5 · 3/8 · "x : 1" (odds, read as x/1 — not accepted for probability answers). */
export function parseGNum(raw: string, unit?: string): number | null {
  const s = raw.trim().toLowerCase().replace(',', '.').replace('−', '-').replace('$', '').replace('%', '');
  const frac = /^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/.exec(s);
  if (frac) return +frac[2] === 0 ? null : +frac[1] / +frac[2];
  const ratio = /^(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)$/.exec(s);
  if (ratio) return unit === 'p' || +ratio[2] === 0 ? null : +ratio[1] / +ratio[2];
  if (!s || !/^-?\d*\.?\d+(e-?\d+)?$/.test(s)) return null;
  return Number(s);
}

/** Why a typed answer was not accepted: unreadable, division by zero, rounding, a flipped ratio, or a ×100 slip. */
export type GDiag = 'format' | 'zero' | 'rounding' | 'ratio-swap' | 'pct-scale' | null;
export function gDiagnose(q: GQ, raw: string): GDiag {
  const a = q.answer;
  if (a.kind !== 'num') return null;
  const s = raw.trim();
  if (/\/\s*0+(\.0*)?$/.test(s) || /:\s*0+(\.0*)?$/.test(s)) return 'zero';
  const v = parseGNum(s, a.unit);
  if (v === null) return 'format';
  if (checkGQ(q, raw)) return null;
  const near = (x: number) => Math.abs(x - a.value) <= Math.max(5 * a.tol, Math.abs(a.value) * 0.02);
  const m = /^(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)$/.exec(s.replace(',', '.'));
  if (m && +m[1] !== 0 && Math.abs(+m[2] / +m[1] - a.value) <= a.tol + 1e-9) return 'ratio-swap';
  if (v !== 0 && a.value !== 0 && (Math.abs(v * 100 - a.value) <= a.tol || Math.abs(v / 100 - a.value) <= a.tol)) return 'pct-scale';
  if (near(v) || (a.unit === 'p' && v > 1 && near(v / 100))) return 'rounding';
  return null;
}

export const gAnswerText = (q: GQ): string => {
  const a = q.answer;
  if (a.kind === 'choice') return a.choices[a.correct];
  if (a.asPct) return `${a.value.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}%`;
  const d = a.unit === 'p' ? 4 : Math.abs(a.value) >= 100 ? 2 : 4;
  return a.value.toFixed(d).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
};
