/**
 * Generated gambling-math exercises (Bollman: probability, roulette, craps, baccarat, blackjack; Dittmar:
 * Hold'em and Omaha odds). Every answer and every number in the solution comes from the engines in
 * ./math, so the library is unlimited and always correct. Text is English (the books' language).
 */
import { tl } from './lang';
import { addQ, subQ, mulQ, intQ, decQ, divremQ, mul3Q, sqrtQ, fracQ } from './arith';
import { Rng } from '../../core/rng';
import { DITTMAR_TABLES } from '../../data/books/gambling/dittmar';
import { BOLLMAN_EX, type BookEx } from '../../data/books/gambling/bollmanEx';
import { DITTMAR_WORKED, STAGE_TEXT } from '../../data/books/gambling/dittmarWorked';
import {
  nCr, frac, pct, ways2d6, ROULETTE_BETS, BET_TR, evBet, pointWin, passWin, passRolls, trueOdds, passWithOddsHA,
  bacEV, baccarat, bankerDraws, dealerDist, pNatural, HILO, basicStrategy, pHit, oddsAgainst, lossStreakP, potOddsEquity, type BJAction } from './math';

export type GAnswer =
  | { kind: 'num'; value: number; tol: number; unit?: string; asPct?: boolean; /** arithmetic: show every digit */ exact?: boolean }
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
  | 'cb-rules' | 'cb-lottery' | 'cb-cards' | 'cb-binom'
  | 'ar-add' | 'ar-sub' | 'ar-mul' | 'ar-int' | 'ar-dec' | 'ar-div' | 'ar-mul3' | 'ar-sqrt' | 'ar-frac'
  | 'bt-odds' | 'bt-margin' | 'bt-kelly' | 'bt-var' | 'bt-ruin';

export interface TopicDef { id: GTopic; en: string; tr: string; group: GGroup }
export type GGroup = 'arith' | 'prob' | 'combi' | 'betting' | 'roulette' | 'craps' | 'baccarat' | 'blackjack' | 'holdem' | 'omaha';
export const GROUP_NAME: Record<GGroup, [string, string]> = {
  arith: ['Arithmetic', 'Aritmetik'], prob: ['Essential probability', 'Temel olasılık'], combi: ['Combinatorics', 'Kombinatorik'], roulette: ['Roulette', 'Rulet'], craps: ['Craps', 'Craps (zar)'],
  baccarat: ['Baccarat', 'Bakara'], blackjack: ['Blackjack', 'Blackjack'], holdem: ['Texas Hold’em', 'Texas Hold’em'], omaha: ['Omaha Hi-Lo', 'Omaha Hi-Lo'],
  betting: ['Betting maths', 'Bahis matematiği'],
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
  T('ar-add', 'arith', 'Addition', 'Toplama'), T('ar-sub', 'arith', 'Subtraction', 'Çıkarma'),
  T('ar-mul', 'arith', 'Multiplication', 'Çarpma'), T('ar-int', 'arith', 'Integers (negative numbers)', 'Tam sayılar (negatif sayılar)'),
  T('ar-dec', 'arith', 'Decimals', 'Ondalık sayılar'), T('ar-div', 'arith', 'Division with remainder', 'Kalanlı bölme'),
  T('ar-mul3', 'arith', '3-digit × 3-digit multiplication', '3 basamak × 3 basamak çarpma'), T('ar-sqrt', 'arith', 'Square roots', 'Karekök bulma'), T('ar-frac', 'arith', 'Fraction table (decimals by heart)', 'Kesir ezberi (ondalık karşılıklar)'),
  // 31 Dec 2026: betting maths — odds formats, the bookmaker's margin, Kelly, variance and the gambler's ruin
  T('bt-odds', 'betting', 'Odds formats and implied probability', 'Oran biçimleri ve zımni olasılık'),
  T('bt-margin', 'betting', 'Bookmaker’s margin (overround)', 'Bahisçinin marjı (overround)'),
  T('bt-kelly', 'betting', 'Kelly criterion', 'Kelly kriteri'),
  T('bt-var', 'betting', 'Variance and swings', 'Varyans ve dalgalanma'),
  T('bt-ruin', 'betting', 'Gambler’s ruin', 'Kumarbazın iflası'),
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
const HA_NOTE = () => tl('House advantage (HA) is minus the expected value of a 1-unit bet: the average fraction of each bet the casino keeps in the long run.', "Kasa avantajı (KA), 1 birimlik bir bahsin beklenen değerinin eksi işaretlisidir: kumarhanenin uzun vadede her bahisten elinde tuttuğu ortalama paydır.");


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
      return { prompt: tl(`A **${k === 2 ? 'exacta' : k === 3 ? 'trifecta' : 'superfecta'}** names the first ${k} finishers **in order**. How many possible results in a ${n}-horse race?`, `Bir **${k === 2 ? 'exacta' : k === 3 ? 'trifecta' : 'superfecta'}**, ilk ${k} gelen atı **sırasıyla** belirler. ${n} atlı bir koşuda kaç olası sonuç vardır?`), answer: num(perm(n, k), 0),
        solution: [((_0, _1, _2, _3) => tl(`Order matters: $P(${_0},${_1}) = ${_2} = ${_3}$`, `Sıra önemli: $P(${_0},${_1}) = ${_2} = ${_3}$`))(n, k, Array.from({ length: k }, (_, i) => n - i).join(' \\times '), nf(perm(n, k)))], rationale: tl('Permutation: each place removes one horse from the choices for the next place.', "Permütasyon: her sıra, bir sonraki sıra için seçeneklerden bir atı eksiltir.") };
    }
    if (m === 1) {
      const n = rng.int(8, 20), k = rng.int(2, 5);
      return { prompt: tl(`How many ways to choose **${k}** of **${n}** numbers on a keno-style card (order doesn’t matter)? $\\binom{${n}}{${k}} = ?$`, `Keno tipi bir kartta **${n}** sayıdan **${k}** tanesini kaç farklı şekilde seçebilirsin (sıra önemsiz)? $\\binom{${n}}{${k}} = ?$`), answer: num(nCr(n, k), 0),
        solution: [`$\\binom{${n}}{${k}} = \\frac{${Array.from({ length: k }, (_, i) => n - i).join(' \\cdot ')}}{${k}!} = ${nf(nCr(n, k))}$`], rationale: tl('Combination: the ordered count divided by the $k!$ orders of the same set.', "Kombinasyon: sıralı sayım, aynı kümenin $k!$ farklı sırasına bölünür.") };
    }
    if (m === 2) {
      const d = rng.int(2, 4), w = rng.pick([6, 6, 8]);
      return { prompt: tl(`How many ordered outcomes do **${d} dice** with ${w} faces each have?`, `Her biri ${w} yüzlü **${d} zarın** kaç sıralı sonucu vardır?`), answer: num(w ** d, 0),
        solution: [((_0, _1, _2) => tl(`Multiplication rule: $${_0}^${_1} = ${_2}$`, `Çarpma kuralı: $${_0}^${_1} = ${_2}$`))(w, d, nf(w ** d))], rationale: tl('Independent steps multiply.', "Bağımsız adımlar çarpılır.") };
    }
    if (m === 3) {
      const k = rng.int(3, 6);
      return { prompt: tl(`In how many different orders can **${k}** different cards be dealt?`, `**${k}** farklı kart kaç farklı sırada dağıtılabilir?`), answer: num(fact(k), 0),
        solution: [`$${k}! = ${nf(fact(k))}$`], rationale: tl('Arranging all $n$ different items: $n!$.', "$n$ farklı öğenin tamamını dizmek: $n!$.") };
    }
    const n = rng.pick([49, 52, 80, 36]), k = rng.int(2, 6);
    return { prompt: tl(`Which equals $\\binom{${n}}{${n - k}}$?`, `Hangisi $\\binom{${n}}{${n - k}}$'e eşittir?`), answer: choice(rng, `$\\binom{${n}}{${k}}$`, [`$\\binom{${n}}{${k}}$`, `$\\binom{${n}}{${k + 1}}$`, `$${n}^{${k}}$`, `$P(${n},${k})$`]),
      solution: [((_0, _1, _2, _3, _4, _5, _6) => tl(`Symmetry: choosing the ${_0} you leave out is choosing the ${_1} you take, so $\\binom{${_2}}{${_3}} = \\binom{${_4}}{${_5}} = ${_6}$.`, `Simetri: dışarıda bıraktığın ${_0} tanesini seçmek, aldığın ${_1} tanesini seçmektir; dolayısıyla $\\binom{${_2}}{${_3}} = \\binom{${_4}}{${_5}} = ${_6}$.`))(n - k, k, n, n - k, n, k, nf(nCr(n, k)))], rationale: '$\\binom{n}{k} = \\binom{n}{n-k}$.' };
  }
  if (kind === 'cb-lottery') {
    if (rng.bool()) {
      const [N, n] = rng.pick([[49, 6], [45, 6], [59, 6], [39, 5], [90, 5]] as [number, number][]), k = rng.int(Math.max(2, n - 3), n);
      const p = hyper(N, n, n, k);
      return { prompt: tl(`${n}/${N} lottery: you pick ${n} numbers, ${n} are drawn. Probability of **exactly ${k}** matches?`, `${n}/${N} piyango: ${n} sayı seçiyorsun, ${n} sayı çekiliyor. **Tam ${k}** eşleşme olasılığı?`), answer: prob(p),
        solution: [((_0, _1, _2, _3, _4, _5, _6, _7, _8) => tl(`Hits from your ${_0}: $\\binom{${_1}}{${_2}}$; misses from the other ${_3}: $\\binom{${_4}}{${_5}}$; all tickets $\\binom{${_6}}{${_7}} = ${_8}$.`, `Senin ${_0} sayından isabetler: $\\binom{${_1}}{${_2}}$; diğer ${_3} sayıdan ıskalar: $\\binom{${_4}}{${_5}}$; tüm biletler $\\binom{${_6}}{${_7}} = ${_8}$.`))(n, n, k, N - n, N - n, n - k, N, n, nf(nCr(N, n))), `$P = \\frac{${nf(nCr(n, k))} \\times ${nf(nCr(N - n, n - k))}}{${nf(nCr(N, n))}} \\approx ${p.toPrecision(4)}$`],
        rationale: tl('Hypergeometric count: hits × misses ÷ total.', "Hipergeometrik sayım: isabetler × ıskalar ÷ toplam.") };
    }
    const m = rng.int(1, 5), c = rng.int(Math.max(1, m - 2), m), p = hyper(80, 20, m, c);
    return { prompt: tl(`Keno: 80 numbers, 20 drawn. You mark **${m}**. Probability that **exactly ${c}** of them are drawn?`, `Keno: 80 sayı, 20'si çekilir. **${m}** sayı işaretliyorsun. Bunlardan **tam ${c}** tanesinin çekilme olasılığı?`), answer: prob(p),
      solution: [`$\\frac{\\binom{20}{${c}}\\binom{60}{${m - c}}}{\\binom{80}{${m}}} = \\frac{${nf(nCr(20, c))} \\times ${nf(nCr(60, m - c))}}{${nf(nCr(80, m))}} \\approx ${p.toPrecision(4)}$`],
      rationale: tl('Your marked numbers are hits (from the 20 drawn) or misses (from the 60 not drawn).', "İşaretlediğin sayılar ya isabettir (çekilen 20'den) ya da ıskadır (çekilmeyen 60'tan).") };
  }
  if (kind === 'cb-cards') {
    const m = rng.int(0, 3);
    if (m === 0) {
      const [what, bad] = rng.pick([[tl('an ace', "bir as"), 48], [tl('a heart', "bir kupa"), 39], [tl('an ace or a king', "bir as ya da papaz"), 44], [tl('a face card (J, Q, K)', "bir resimli kart (J, Q, K)"), 40], [tl('a red card', "kırmızı bir kart"), 26]] as [string, number][]), n = rng.pick([2, 5, 5, 7]);
      const p = 1 - nCr(bad, n) / nCr(52, n);
      return { prompt: tl(`${n} cards from a 52-card deck: probability of **at least one** ${what}?`, `52 kartlık desteden ${n} kart: **en az bir** ${what} olma olasılığı?`), answer: prob(p),
        solution: [tl(`Count the hands with none: all ${n} from the ${bad} other cards, $\\binom{${bad}}{${n}}$.`, `Hiç olmayan elleri say: ${n} kartın hepsi diğer ${bad} karttan, $\\binom{${bad}}{${n}}$.`), `$1 - \\frac{\\binom{${bad}}{${n}}}{\\binom{52}{${n}}} = 1 - \\frac{${nf(nCr(bad, n))}}{${nf(nCr(52, n))}} \\approx ${p.toPrecision(4)}$`],
        rationale: tl('At least one = 1 − none.', "En az bir = 1 − hiç.") };
    }
    if (m === 1) {
      const d = rng.pick([1, 2, 6, 8]), C2 = nCr(52 * d, 2), nat = 4 * d * 16 * d;
      return { prompt: tl(`Blackjack with ${d} deck${d > 1 ? 's' : ''}: probability the first two cards are a **natural** (ace + 10-value)?`, `${d} desteli blackjack: ilk iki kartın **natural** (as + 10 değerli kart) olma olasılığı?`), answer: prob(nat / C2),
        solution: [((_0, _1, _2, _3, _4) => tl(`Aces: $${_0}$, ten-value cards: $${_1}$. Naturals: $${_2} \\times ${_3} = ${_4}$.`, `Aslar: $${_0}$, 10 değerli kartlar: $${_1}$. Natural'lar: $${_2} \\times ${_3} = ${_4}$.`))(4 * d, 16 * d, 4 * d, 16 * d, nf(nat)), ((_0, _1, _2) => tl(`All two-card hands: $\\binom{${_0}}{2} = ${_1}$. $P \\approx ${_2}$`, `Tüm iki kartlık eller: $\\binom{${_0}}{2} = ${_1}$. $P \\approx ${_2}$`))(52 * d, nf(C2), (nat / C2).toPrecision(4))],
        rationale: tl('Choose one card of each kind; a pair of cards is a combination.', "Her türden bir kart seç; iki kartlık bir el bir kombinasyondur.") };
    }
    if (m === 2) {
      const [what, n, how] = rng.pick([[tl('a specific pocket pair (e.g. AA)', "belirli bir cep çifti (örn. AA)"), 6, '$\\binom42$'], [tl('any pocket pair', "herhangi bir cep çifti"), 78, '$13\\binom42$'], [tl('two suited cards', "aynı renk iki kart"), 312, '$4\\binom{13}{2}$'], [tl('AK (any suits)', "AK (herhangi renkler)"), 16, '$4 \\times 4$'], [tl('AK suited', "aynı renk AK"), 4, tl('one per suit', "her renkten bir")]] as [string, number, string][]);
      return { prompt: tl(`Hold’em: probability of being dealt **${what}**? (There are $\\binom{52}{2} = 1{,}326$ starting hands.)`, `Hold'em: **${what}** gelme olasılığı? ($\\binom{52}{2} = 1{,}326$ başlangıç eli vardır.)`), answer: prob(n / 1326),
        solution: [((_0, _1, _2, _3) => tl(`Count: ${_0} $= ${_1}$. $P = \\frac{${_2}}{1{,}326} \\approx ${_3}$`, `Sayım: ${_0} $= ${_1}$. $P = \\frac{${_2}}{1{,}326} \\approx ${_3}$`))(how, n, n, (n / 1326).toPrecision(4))], rationale: tl('Starting hands are 2-card combinations.', "Başlangıç elleri 2 kartlık kombinasyonlardır.") };
    }
    const outs = rng.pick([4, 8, 9, 12, 15]), p = 1 - nCr(47 - outs, 2) / nCr(47, 2);
    return { prompt: tl(`On the flop you have **${outs} outs** among 47 unseen cards. Probability of hitting by the river (two cards to come)?`, `Flop'ta görülmemiş 47 kart arasında **${outs} out**'un var. River'a kadar (iki kart gelecek) tutturma olasılığı?`), answer: prob(p),
      solution: [((_0, _1) => tl(`Turn–river pairs with no out: $\\binom{${_0}}{2} = ${_1}$ of $\\binom{47}{2} = 1{,}081$.`, `Hiç out içermeyen turn–river çiftleri: $\\binom{47}{2} = 1{,}081$ içinden $\\binom{${_0}}{2} = ${_1}$.`))(47 - outs, nf(nCr(47 - outs, 2))), `$1 - \\frac{${nf(nCr(47 - outs, 2))}}{1{,}081} \\approx ${p.toPrecision(4)}$`],
      rationale: tl('At least one out = 1 − (both cards are blanks).', "En az bir out = 1 − (iki kart da boş).") };
  }
  const [bet, pp, ptxt] = rng.pick([[tl('red on an American wheel', "Amerikan çarkında kırmızı"), 18 / 38, '\\frac{18}{38}'], [tl('red on a European wheel', "Avrupa çarkında kırmızı"), 18 / 37, '\\frac{18}{37}'], [tl('heads with a fair coin', "adil bir parada yazı"), 0.5, '\\frac12'], [tl('a 6 with one die', "tek zarda 6"), 1 / 6, '\\frac16']] as [string, number, string][]);
  const n = rng.int(3, 8), k = rng.int(1, n - 1), p = nCr(n, k) * pp ** k * (1 - pp) ** (n - k);
  return { prompt: tl(`You bet on **${bet}** ${n} times. Probability of **exactly ${k}** wins?`, `**${bet}** üzerine ${n} kez bahis yapıyorsun. **Tam ${k}** kazanç olasılığı?`), answer: prob(p),
    solution: [((_0, _1, _2, _3, _4, _5, _6) => tl(`Patterns with ${_0} wins: $\\binom{${_1}}{${_2}} = ${_3}$; each has probability $p^{${_4}}(1-p)^{${_5}}$ with $p = ${_6}$.`, `${_0} kazançlı desenler: $\\binom{${_1}}{${_2}} = ${_3}$; her birinin olasılığı $p^{${_4}}(1-p)^{${_5}}$, $p = ${_6}$.`))(k, n, k, nCr(n, k), k, n - k, ptxt), `$P = \\binom{${n}}{${k}}p^{${k}}(1-p)^{${n - k}} \\approx ${p.toPrecision(4)}$`],
    rationale: tl('Binomial = number of win/loss patterns × probability of one pattern.', "Binom = kazanç/kayıp desenlerinin sayısı × bir desenin olasılığı.") };
}

// ───────────────────────── generators ─────────────────────────
type Gen = (rng: Rng, level: number) => Omit<GQ, 'id' | 'topic' | 'level'>;


// ───────────────────────── betting maths (31 Dec 2026) ─────────────────────────
const amer = (d: number) => (d >= 2 ? `+${Math.round(100 * (d - 1))}` : `-${Math.round(100 / (d - 1))}`);
const BETTING: Record<'bt-odds' | 'bt-margin' | 'bt-kelly' | 'bt-var' | 'bt-ruin', Gen> = {
  'bt-odds': (rng) => {
    const mode = rng.int(0, 3);
    if (mode === 0) {
      const d = rng.pick([1.25, 1.5, 1.8, 2, 2.2, 2.5, 3, 3.75, 4, 5, 6.5, 8, 11]), p = 1 / d;
      return { prompt: tl(`Decimal odds of **${d}**. What is the implied probability?`, `Ondalık oran **${d}**. Zımni olasılık nedir?`), answer: prob(p),
        solution: [`$p = \\frac{1}{d} = \\frac{1}{${d}} \\approx ${f4(p)}$`],
        rationale: tl('Decimal odds include the stake: a 1-unit bet at odds d returns d in total. Fair odds would be exactly 1/p.', 'Ondalık oran yatırılan parayı içerir: d oranla 1 birimlik bahis toplam d döner. Adil oran tam olarak 1/p olurdu.') };
    }
    if (mode === 1) {
      const [a, b] = rng.pick([[1, 2], [5, 4], [2, 1], [7, 2], [9, 4], [11, 10], [3, 1], [6, 4], [10, 1], [1, 4]]), d = 1 + a / b;
      return { prompt: tl(`Fractional odds of **${a}/${b}**. Write them as decimal odds.`, `Kesirli oran **${a}/${b}**. Ondalık oran olarak yaz.`), answer: num(d, 0.005),
        solution: [`$d = 1 + \\frac{${a}}{${b}} = ${+d.toFixed(4)}$`],
        rationale: tl('Fractional odds give the net win per unit staked; decimal odds add the returned stake.', 'Kesirli oran 1 birim başına net kazancı verir; ondalık oran geri dönen parayı da ekler.') };
    }
    if (mode === 2) {
      const plus = rng.int(0, 1) === 1, A = plus ? rng.pick([110, 120, 150, 175, 200, 250, 300, 400]) : rng.pick([110, 120, 125, 150, 200, 250, 300]);
      const d = plus ? 1 + A / 100 : 1 + 100 / A, p = 1 / d;
      return { prompt: tl(`American odds of **${plus ? '+' : '−'}${A}**. What is the implied probability?`, `Amerikan oranı **${plus ? '+' : '−'}${A}**. Zımni olasılık nedir?`), answer: prob(p),
        solution: plus ? [`$+${A}: \\; d = 1 + \\frac{${A}}{100} = ${+d.toFixed(4)}$`, `$p = \\frac{1}{d} = \\frac{100}{${A} + 100} \\approx ${f4(p)}$`] : [`$-${A}: \\; d = 1 + \\frac{100}{${A}} = ${+d.toFixed(4)}$`, `$p = \\frac{1}{d} = \\frac{${A}}{${A} + 100} \\approx ${f4(p)}$`],
        rationale: tl('+A: win A for every 100 staked. −A: stake A to win 100.', '+A: her 100’e A kazanırsın. −A: 100 kazanmak için A yatırırsın.') };
    }
    const p = rng.pick([0.2, 0.25, 0.4, 0.5, 0.6, 0.625, 0.75, 0.8]), d = 1 / p;
    return { prompt: tl(`You believe an outcome has probability **${p}**. Which decimal odds are exactly fair? (American: ${amer(d)})`, `Bir sonucun olasılığının **${p}** olduğunu düşünüyorsun. Tam adil ondalık oran nedir? (Amerikan: ${amer(d)})`), answer: num(d, 0.005),
      solution: [`$d = \\frac{1}{p} = \\frac{1}{${p}} = ${+d.toFixed(4)}$`],
      rationale: tl('At fair odds the expected value is zero: p·d − 1 = 0.', 'Adil oranda beklenen değer sıfırdır: p·d − 1 = 0.') };
  },
  'bt-margin': (rng) => {
    const mode = rng.int(0, 2);
    if (mode === 0) {
      const d1 = rng.pick([1.8, 1.85, 1.9, 1.91, 1.95]), d2 = rng.pick([1.8, 1.85, 1.9, 1.91, 1.95, 2]), m = 1 / d1 + 1 / d2 - 1;
      return { prompt: tl(`A two-way market: **${d1}** and **${d2}** (decimal). What is the bookmaker’s margin (overround), in %?`, `İki yönlü bir piyasa: **${d1}** ve **${d2}** (ondalık). Bahisçinin marjı (overround) yüzde kaç?`), answer: pctA(m, 0.05),
        solution: [`$\\frac{1}{${d1}} + \\frac{1}{${d2}} = ${f4(1 / d1)} + ${f4(1 / d2)} = ${f4(1 / d1 + 1 / d2)}$`, `$\\text{marj} = ${f4(1 / d1 + 1 / d2)} - 1 \\approx ${(100 * m).toFixed(2)}\\%$`],
        rationale: tl('Fair probabilities add up to 1; whatever the implied probabilities add above 1 is the bookmaker’s built-in edge.', 'Adil olasılıkların toplamı 1’dir; zımni olasılıkların 1’in üstünde kalan kısmı bahisçinin içine koyduğu avantajdır.') };
    }
    if (mode === 1) {
      const ds = [rng.pick([2.1, 2.2, 2.4, 2.5]), rng.pick([3.2, 3.3, 3.4, 3.5]), rng.pick([2.9, 3, 3.2, 3.4])], sum = ds.reduce((a, d) => a + 1 / d, 0), m = sum - 1;
      return { prompt: tl(`A 1X2 football market: **${ds[0]} / ${ds[1]} / ${ds[2]}**. What is the overround, in %?`, `1X2 futbol piyasası: **${ds[0]} / ${ds[1]} / ${ds[2]}**. Overround yüzde kaç?`), answer: pctA(m, 0.05),
        solution: [`$\\sum \\frac{1}{d_i} = ${ds.map((d) => f4(1 / d)).join(' + ')} = ${f4(sum)}$`, `$\\text{marj} = ${f4(sum)} - 1 \\approx ${(100 * m).toFixed(2)}\\%$`],
        rationale: tl('Add the implied probabilities of every outcome; the excess over 100% is the margin.', 'Her sonucun zımni olasılığını topla; %100’ün üstündeki fazlalık marjdır.') };
    }
    const d1 = rng.pick([1.6, 1.7, 1.8]), d2 = rng.pick([2.1, 2.2, 2.3]), s1 = 1 / d1 + 1 / d2, fair = 1 / ((1 / d1) / s1);
    return { prompt: tl(`Two-way market **${d1}** / **${d2}**. Remove the margin proportionally: what are the fair decimal odds of the first outcome?`, `İki yönlü piyasa **${d1}** / **${d2}**. Marjı orantılı olarak çıkar: ilk sonucun adil ondalık oranı nedir?`), answer: num(fair, 0.005),
      solution: [`$p_1 = \\frac{1/${d1}}{1/${d1} + 1/${d2}} = \\frac{${f4(1 / d1)}}{${f4(s1)}} = ${f4(1 / d1 / s1)}$`, `$d_1^{\\text{adil}} = \\frac{1}{p_1} \\approx ${fair.toFixed(3)}$`],
      rationale: tl('Dividing each implied probability by their sum makes them add up to 1 again.', 'Her zımni olasılığı toplama bölmek, toplamı yeniden 1 yapar.') };
  },
  'bt-kelly': (rng) => {
    const b = rng.pick([1, 1, 1.5, 2, 3]), lo = 1 / (1 + b) + 0.03, p = +(lo + rng.int(0, 12) * 0.01).toFixed(2), q = +(1 - p).toFixed(2), fk = (b * p - q) / b;
    if (rng.int(0, 2) < 2) {
      return { prompt: tl(`A bet pays **${b} : 1** and you win it with probability **${p}**. What fraction of your bankroll does the Kelly criterion stake? (as a decimal)`, `Bir bahis **${b} : 1** ödüyor ve **${p}** olasılıkla kazanıyorsun. Kelly kriteri kasanın ne kadarını yatırır? (ondalık olarak)`), answer: num(fk, 0.002),
        solution: [`$f^{*} = \\frac{b\\,p - q}{b} = \\frac{${b} \\cdot ${p} - ${q}}{${b}} = \\frac{${+(b * p - q).toFixed(4)}}{${b}} \\approx ${f4(fk)}$`],
        rationale: tl('Kelly stakes the edge divided by the odds: it maximises the long-run growth rate of the bankroll. Many bettors use half Kelly to cut the swings.', 'Kelly, avantajı orana böler: kasanın uzun vadeli büyüme hızını en yükseğe çıkarır. Birçok oyuncu dalgalanmayı azaltmak için yarım Kelly kullanır.') };
    }
    const B = rng.pick([1000, 2000, 5000, 10000]);
    return { prompt: tl(`Bankroll **${B}**, a bet at **${b} : 1**, your win probability **${p}**. How much is a **half-Kelly** stake?`, `Kasa **${B}**, **${b} : 1** ödeyen bir bahis, kazanma olasılığın **${p}**. **Yarım Kelly** bahsi ne kadar?`), answer: num((fk / 2) * B, Math.max(0.5, B * 0.001)),
      solution: [`$f^{*} = \\frac{${b} \\cdot ${p} - ${q}}{${b}} \\approx ${f4(fk)}$`, `$\\tfrac{1}{2} f^{*} \\cdot ${B} \\approx ${((fk / 2) * B).toFixed(2)}$`],
      rationale: tl('Half Kelly keeps about three quarters of the growth rate with far smaller swings.', 'Yarım Kelly büyüme hızının yaklaşık dörtte üçünü çok daha küçük dalgalanmayla korur.') };
  },
  'bt-var': (rng) => {
    const bet = rng.pick([{ en: 'a straight-up number on an American wheel', tr: 'Amerikan çarkta tek sayı', p: 1 / 38, b: 35 }, { en: 'red on an American wheel', tr: 'Amerikan çarkta kırmızı', p: 18 / 38, b: 1 }, { en: 'a straight-up number on a European wheel', tr: 'Avrupa çarkında tek sayı', p: 1 / 37, b: 35 }, { en: 'red on a European wheel', tr: 'Avrupa çarkında kırmızı', p: 18 / 37, b: 1 }]);
    const q = 1 - bet.p, E = bet.p * bet.b - q, V = bet.p * bet.b ** 2 + q - E ** 2, sd = Math.sqrt(V);
    const mode = rng.int(0, 2), n = rng.pick([100, 400, 900, 2500]);
    if (mode === 0) return { prompt: tl(`A 1-unit bet on ${bet.en}. What is the **standard deviation** of one bet?`, `${bet.tr} üzerine 1 birimlik bahis. Tek bahsin **standart sapması** nedir?`), answer: num(sd, 0.01),
      solution: [`$E = p\\,b - q = ${f4(bet.p)} \\cdot ${bet.b} - ${f4(q)} = ${f4(E)}$`, `$\\operatorname{Var} = p\\,b^{2} + q - E^{2} = ${f4(bet.p * bet.b ** 2)} + ${f4(q)} - ${(E * E).toFixed(5)} = ${f4(V)}$`, `$\\sigma = \\sqrt{${f4(V)}} \\approx ${sd.toFixed(3)}$`],
      rationale: tl('The long shot has the same small edge as the even-money bet but a far larger spread: bigger swings, same expected loss.', 'Uzak ihtimalli bahis, eşit paralı bahisle aynı küçük avantaja ama çok daha geniş bir yayılıma sahiptir: daha büyük dalgalanma, aynı beklenen kayıp.') };
    if (mode === 1) return { prompt: tl(`**${n}** 1-unit bets on ${bet.en}. What is the standard deviation of the total result?`, `${bet.tr} üzerine **${n}** adet 1 birimlik bahis. Toplam sonucun standart sapması nedir?`), answer: num(Math.sqrt(n) * sd, 0.1),
      solution: [`$\\sigma_1 \\approx ${sd.toFixed(4)}$`, `$\\sigma_n = \\sqrt{n}\\,\\sigma_1 = \\sqrt{${n}} \\cdot ${sd.toFixed(4)} \\approx ${(Math.sqrt(n) * sd).toFixed(2)}$`],
      rationale: tl('Independent bets: variances add, so the spread grows with √n while the expected loss grows with n.', 'Bağımsız bahisler: varyanslar toplanır; yayılım √n ile, beklenen kayıp n ile büyür.') };
    return { prompt: tl(`**${n}** 1-unit bets on ${bet.en}. What is the **expected** total result? (negative = loss)`, `${bet.tr} üzerine **${n}** adet 1 birimlik bahis. **Beklenen** toplam sonuç nedir? (negatif = kayıp)`), answer: num(n * E, 0.05),
      solution: [`$E_1 = p\\,b - q = ${f4(E)}$`, `$E_n = n\\,E_1 = ${n} \\cdot ${f4(E)} \\approx ${(n * E).toFixed(2)}$`],
      rationale: tl('The expectation grows with the number of bets; the swings around it grow only with its square root.', 'Beklenti bahis sayısıyla büyür; etrafındaki dalgalanma yalnızca karekökü kadar büyür.') };
  },
  'bt-ruin': (rng) => {
    const fair = rng.int(0, 3) === 0, i = rng.pick([5, 10, 20, 25]), N = i * rng.pick([2, 3, 4]);
    if (fair) return { prompt: tl(`A fair even-money game (p = 0.5), 1-unit bets. You start with **${i}** and stop at **${N}** or at 0. Probability of reaching **${N}**?`, `Adil eşit paralı oyun (p = 0.5), 1 birimlik bahisler. **${i}** ile başlıyor, **${N}**’e ya da 0’a ulaşınca duruyorsun. **${N}**’e ulaşma olasılığı?`), answer: prob(i / N),
      solution: [`$P = \\frac{i}{N} = \\frac{${i}}{${N}} = ${f4(i / N)}$`],
      rationale: tl('In a fair game your expected wealth stays constant, so P·N + (1 − P)·0 = i.', 'Adil oyunda beklenen servetin sabit kalır, yani P·N + (1 − P)·0 = i.') };
    const p = rng.pick([18 / 38, 18 / 37, 0.49, 0.48]), r = (1 - p) / p, P = (1 - r ** i) / (1 - r ** N);
    const pTxt = p === 18 / 38 ? '18/38' : p === 18 / 37 ? '18/37' : String(p);
    return { prompt: tl(`Even-money bets of 1 unit with win probability **${pTxt}**. Start with **${i}**, stop at **${N}** or 0. Probability of reaching **${N}**?`, `Kazanma olasılığı **${pTxt}** olan 1 birimlik eşit paralı bahisler. **${i}** ile başla, **${N}**’e ya da 0’a ulaşınca dur. **${N}**’e ulaşma olasılığı?`), answer: prob(P),
      solution: [`$\\frac{q}{p} = \\frac{${f4(1 - p)}}{${f4(p)}} = ${f4(r)}$`, `$P = \\frac{1 - (q/p)^{${i}}}{1 - (q/p)^{${N}}} = \\frac{1 - ${f4(r ** i)}}{1 - ${f4(r ** N)}} \\approx ${f4(P)}$`],
      rationale: tl('Even a small edge against you makes a distant target unlikely with small bets; bold play (fewer, bigger bets) does better against a negative edge.', 'Aleyhine küçük bir avantaj bile küçük bahislerle uzak bir hedefi olasılık dışı kılar; negatif avantajda cesur oyun (az ve büyük bahis) daha iyi sonuç verir.') };
  },
};
const GENS: Record<GTopic, Gen> = {
  ...BETTING,
  'ar-add': addQ, 'ar-sub': subQ, 'ar-mul': mulQ, 'ar-int': intQ, 'ar-dec': decQ, 'ar-div': divremQ, 'ar-mul3': (rng) => mul3Q(rng), 'ar-sqrt': sqrtQ, 'ar-frac': (rng) => fracQ(rng),
  'dice-sum': (rng) => {
    const mode = rng.int(0, 2);
    if (mode === 0) {
      const s = rng.int(2, 12), w = ways2d6(s);
      return { prompt: tl(`Two fair dice are rolled. What is the probability that the total is **${s}**?`, `İki adil zar atılıyor. Toplamın **${s}** olma olasılığı nedir?`), answer: prob(w / 36),
        solution: [tl(`There are $6 \\times 6 = 36$ equally likely ordered outcomes.`, "$6 \\times 6 = 36$ eşit olasılıklı sıralı sonuç vardır."), tl(`Ways to roll ${s}: $6 - |${s} - 7| = ${w}$.`, `${s} atma yolları: $6 - |${s} - 7| = ${w}$.`), `$P = ${frac(w, 36)} \\approx ${f4(w / 36)}$`],
        rationale: tl('Count ordered pairs: (2,5) and (5,2) are different outcomes. Sums near 7 have the most combinations; 2 and 12 have only one each. This 1-2-3-4-5-6-5-4-3-2-1 pattern drives every craps calculation.', "Sıralı çiftleri say: (2,5) ve (5,2) farklı sonuçlardır. 7'ye yakın toplamların en çok kombinasyonu vardır; 2 ve 12'nin yalnızca birer tane. Bu 1-2-3-4-5-6-5-4-3-2-1 deseni her craps hesabının temelidir.") };
    }
    if (mode === 1) {
      const lo = rng.int(2, 7), hi = rng.int(lo + 1, 12); let w = 0; for (let s = lo; s <= hi; s++) w += ways2d6(s);
      return { prompt: tl(`Two dice are rolled. What is the probability that the total is **between ${lo} and ${hi} inclusive**?`, `İki zar atılıyor. Toplamın **${lo} ile ${hi} arasında (dahil)** olma olasılığı nedir?`), answer: prob(w / 36),
        solution: [((_0, _1) => tl(`Add the ways for each total: ${_0} = ${_1}.`, `Her toplamın yollarını topla: ${_0} = ${_1}.`))(Array.from({ length: hi - lo + 1 }, (_, i) => ways2d6(lo + i)).join(' + '), w), `$P = ${frac(w, 36)} \\approx ${f4(w / 36)}$`],
        rationale: tl('The totals are mutually exclusive, so their probabilities simply add (addition rule for disjoint events).', "Toplamlar birbirini dışlar, bu yüzden olasılıkları doğrudan toplanır (ayrık olaylar için toplama kuralı).") };
    }
    const n = rng.int(2, 4), s = rng.pick([2, 3, 7, 11, 12]), p = ways2d6(s) / 36, q = 1 - (1 - p) ** n;
    return { prompt: tl(`What is the probability of rolling at least one total of **${s}** in **${n}** rolls of two dice?`, `İki zarla **${n}** atışta en az bir kez **${s}** toplamı atma olasılığı nedir?`), answer: prob(q),
      solution: [((_0, _1) => tl(`P(${_0} on one roll) = ${_1}.`, `P(tek atışta ${_0}) = ${_1}.`))(s, frac(ways2d6(s), 36)), ((_0, _1, _2, _3, _4) => tl(`P(no ${_0} in ${_1} rolls) = $(1 - ${_2})^{${_3}} = ${_4}$ (independent rolls).`, `P(${_1} atışta hiç ${_0} yok) = $(1 - ${_2})^{${_3}} = ${_4}$ (bağımsız atışlar).`))(s, n, frac(ways2d6(s), 36), n, f4((1 - p) ** n)), ((_0, _1) => tl(`P(at least one) = $1 - ${_0} = ${_1}$`, `P(en az bir) = $1 - ${_0} = ${_1}$`))(f4((1 - p) ** n), f4(q))],
      rationale: tl('“At least one” is easiest through the complement: compute the chance of none, then subtract from 1. Multiplying works because dice rolls are independent.', "\"En az bir\" en kolay tümleyenle bulunur: hiç olmama şansını hesapla, sonra 1'den çıkar. Çarpma işe yarar çünkü zar atışları bağımsızdır.") };
  },
  'cards-draw': (rng) => {
    const mode = rng.int(0, 2);
    if (mode === 0) {
      const k = rng.int(2, 3), p = nCr(4, k) / nCr(52, k);
      return { prompt: tl(`From a well-shuffled 52-card deck you draw ${k} cards. What is the probability that **all ${k} are aces**?`, `İyi karıştırılmış 52 kartlık desteden ${k} kart çekiyorsun. **${k} kartın hepsinin as** olma olasılığı nedir?`), answer: prob(p),
        solution: [((_0, _1, _2, _3) => tl(`Favourable: $\\binom{4}{${_0}} = ${_1}$. Total: $\\binom{52}{${_2}} = ${_3}$.`, `Elverişli: $\\binom{4}{${_0}} = ${_1}$. Toplam: $\\binom{52}{${_2}} = ${_3}$.`))(k, nCr(4, k), k, nCr(52, k).toLocaleString('en-US')), `$P = ${nCr(4, k)} / ${nCr(52, k)} \\approx ${p.toExponential(3)}$`],
        rationale: tl('For hands where order does not matter, count combinations. Equivalent sequential view: $\\frac{4}{52}\\cdot\\frac{3}{51}\\cdots$ — cards are dependent because they are not replaced.', "Sıranın önemsiz olduğu ellerde kombinasyon say. Eşdeğer sıralı bakış: $\\frac{4}{52}\\cdot\\frac{3}{51}\\cdots$ — kartlar geri konmadığı için bağımlıdır.") };
    }
    if (mode === 1) {
      const n = rng.int(2, 6), p = 1 - nCr(48, n) / nCr(52, n);
      return { prompt: tl(`You are dealt **${n}** cards from a 52-card deck. What is the probability of **at least one ace**?`, `52 kartlık desteden **${n}** kart dağıtılıyor. **En az bir as** gelme olasılığı nedir?`), answer: prob(p),
        solution: [((_0, _1, _2) => tl(`P(no ace) = $\\binom{48}{${_0}} / \\binom{52}{${_1}} = ${_2}$.`, `P(hiç as yok) = $\\binom{48}{${_0}} / \\binom{52}{${_1}} = ${_2}$.`))(n, n, f4(1 - p)), ((_0, _1) => tl(`P(at least one ace) = $1 - ${_0} = ${_1}$`, `P(en az bir as) = $1 - ${_0} = ${_1}$`))(f4(1 - p), f4(p))],
        rationale: tl('Complement again: “no aces” means all cards come from the 48 non-aces.', "Yine tümleyen: \"hiç as yok\", bütün kartların 48 as olmayan karttan gelmesi demektir.") };
    }
    const suitP = (13 / 52) * (12 / 51);
    return { prompt: tl('Two cards are dealt. What is the probability that they are **both hearts**?', "İki kart dağıtılıyor. **İkisinin de kupa** olma olasılığı nedir?"), answer: prob(suitP),
      solution: [tl('First card a heart: 13/52. Second, given the first was a heart: 12/51 (one heart and one card are gone).', "İlk kartın kupa olması: 13/52. İlki kupa olduğuna göre ikincisi: 12/51 (bir kupa ve bir kart eksildi)."), `$P = \\frac{13}{52}\\cdot\\frac{12}{51} = ${frac(156, 2652)} \\approx ${f4(suitP)}$`],
      rationale: tl('Multiplication rule for dependent events: $P(A\\cap B) = P(A)\\,P(B\\mid A)$. Without replacement the second probability changes.', "Bağımlı olaylar için çarpma kuralı: $P(A\\cap B) = P(A)\\,P(B\\mid A)$. Geri koymadan çekişte ikinci olasılık değişir.") };
  },
  addition: (rng) => {
    const pairs: [string, number, string, number, number][] = [
      [tl('a heart', "bir kupa"), 13, tl('a face card (J, Q, K)', "bir resimli kart (J, Q, K)"), 12, 3], [tl('a red card', "kırmızı bir kart"), 26, tl('an ace', "bir as"), 4, 2], [tl('a spade', "bir maça"), 13, 'a 7', 4, 1], [tl('a club', "bir sinek"), 13, tl('a card from 10 to K', "10'dan papaza bir kart"), 16, 4],
    ];
    const [a, na, b, nb, both] = rng.pick(pairs), p = (na + nb - both) / 52;
    return { prompt: tl(`One card is drawn from a standard deck. What is the probability that it is **${a} or ${b}**?`, `Standart bir desteden bir kart çekiliyor. Kartın **${a} ya da ${b}** olma olasılığı nedir?`), answer: prob(p),
      solution: [tl(`P(${a}) = ${na}/52, P(${b}) = ${nb}/52, P(both) = ${both}/52.`, `P(${a}) = ${na}/52, P(${b}) = ${nb}/52, P(ikisi birden) = ${both}/52.`), `$P(A\\cup B) = P(A) + P(B) - P(A\\cap B) = \\frac{${na} + ${nb} - ${both}}{52} = ${frac(na + nb - both, 52)} \\approx ${f4(p)}$`],
      rationale: tl('When events can happen together, adding counts the overlap twice — subtract it once (inclusion–exclusion).', "Olaylar birlikte olabildiğinde, saymak kesişimi iki kez sayar — bir kez çıkar (içerme–dışlama).") };
  },
  conditional: (rng) => {
    const mode = rng.int(0, 1);
    if (mode === 0) {
      const s = rng.pick([4, 6, 8, 10]), dbl = 1, w = ways2d6(s);
      return { prompt: tl(`Two dice are rolled and you are told the total is **${s}**. What is the probability that it was rolled **as a double** (the “hard way”)?`, `İki zar atılıyor ve toplamın **${s}** olduğu söyleniyor. Bunun **çift zarla** ("hard way") atılmış olma olasılığı nedir?`), answer: prob(dbl / w),
        solution: [tl(`Restrict the sample space to the ${w} outcomes totalling ${s}.`, `Örnek uzayı, toplamı ${s} olan ${w} sonuca daralt.`), tl(`Only one of them is ${s / 2}–${s / 2}.`, `Bunlardan yalnızca biri ${s / 2}–${s / 2}'dir.`), `$P = ${frac(1, w)} \\approx ${f4(1 / w)}$`],
        rationale: tl('$P(A\\mid B) = P(A\\cap B)/P(B)$: once we know B happened, only outcomes inside B count.', "$P(A\\mid B) = P(A\\cap B)/P(B)$: B'nin olduğunu bildiğimizde yalnızca B'nin içindeki sonuçlar sayılır.") };
    }
    const p = 3 / 51;
    return { prompt: tl('Two cards are dealt. The first is an ace. What is the probability that the second is also an ace?', "İki kart dağıtılıyor. İlki as. İkincisinin de as olma olasılığı nedir?"), answer: prob(p),
      solution: [tl('After one ace is gone, 51 cards remain and 3 are aces.', "Bir as gittikten sonra 51 kart kalır ve 3'ü astır."), `$P = \\frac{3}{51} \\approx ${f4(p)}$`],
      rationale: tl('Card draws are dependent: earlier cards change the composition of what is left — the basis of card counting in blackjack and baccarat.', "Kart çekişleri bağımlıdır: önceki kartlar kalanların bileşimini değiştirir — blackjack ve bakarada kart saymanın temeli budur.") };
  },
  'poker-hands': (rng) => {
    const H: [string, number, string][] = [
      [tl('four of a kind', "kare (four of a kind)"), 624, tl('$13 \\times 48$ (rank of the quads × any fifth card)', "$13 \\times 48$ (karenin değeri × herhangi bir beşinci kart)")],
      ['full house', 3744, '$13\\binom{4}{3}\\times 12\\binom{4}{2} = 13\\cdot4\\cdot12\\cdot6$'],
      [tl('flush (not straight flush)', "flush (straight flush değil)"), 5108, '$4\\binom{13}{5} - 40$'],
      [tl('straight (not straight flush)', "kent (straight flush değil)"), 10200, '$10\\cdot 4^5 - 40$'],
      [tl('three of a kind', "üçlü"), 54912, '$13\\binom{4}{3}\\binom{12}{2}4^2$'],
      [tl('two pair', "iki çift"), 123552, '$\\binom{13}{2}\\binom{4}{2}^2\\cdot 44$'],
      [tl('one pair', "tek çift"), 1098240, '$13\\binom{4}{2}\\binom{12}{3}4^3$'],
      [tl('straight flush (incl. royal)', "straight flush (royal dahil)"), 40, '$10 \\times 4$'],
    ];
    const [name, n, how] = rng.pick(H), tot = nCr(52, 5);
    if (rng.bool()) {
      return { prompt: tl(`How many 5-card poker hands are a **${name}**?`, `Kaç 5 kartlık poker eli **${name}** olur?`), answer: num(n, 0.5),
        solution: [tl(`Build the hand step by step with the fundamental counting principle: ${how}.`, `Eli temel sayma ilkesiyle adım adım kur: ${how}.`), `$= ${n.toLocaleString('en-US')}$`],
        rationale: tl('Choose ranks first, then suits for each rank. Watch for double counting — e.g. the two pair ranks are chosen together, $\\binom{13}{2}$, not $13\\times12$.', "Önce değerleri, sonra her değer için renkleri seç. Çift saymaya dikkat — örneğin iki çiftin değerleri birlikte seçilir, $13\\times12$ değil $\\binom{13}{2}$.") };
    }
    return { prompt: ((_0, _1) => tl(`What is the probability of being dealt a **${_0}** in 5 cards? (There are $\\binom{52}{5} = ${_1}$ hands.)`, `5 kartta **${_0}** gelme olasılığı nedir? ($\\binom{52}{5} = ${_1}$ el vardır.)`))(name, tot.toLocaleString('en-US')), answer: prob(n / tot),
      solution: [((_0, _1) => tl(`Count: ${_0} $= ${_1}$.`, `Sayım: ${_0} $= ${_1}$.`))(how, n.toLocaleString('en-US')), `$P = ${n} / ${tot} \\approx ${(n / tot).toPrecision(4)}$`],
      rationale: tl('Probability = favourable / total when all hands are equally likely.', "Bütün eller eşit olasılıklıyken olasılık = elverişli / toplam.") };
  },
  ev: (rng, lv) => {
    const N = rng.pick([36, 37, 38, 20, 52, 13]), k = rng.int(1, Math.floor(N / 3)), fair = (N - k) / k;
    let pays = Math.max(1, Math.floor(fair - 1e-9));
    if (lv >= 4 && pays > 2 && rng.bool()) pays -= 1;
    const e = evBet(k, N, pays);
    return { prompt: ((_0, _1) => tl(`A bet wins with probability ${_0} and pays **${_1} to 1**; otherwise the 1-unit stake is lost. What is the **house advantage** (in %)? (Negative EV for the player → positive HA.)`, `Bir bahis ${_0} olasılıkla kazanır ve **${_1}'e 1** öder; aksi halde 1 birimlik bahis kaybedilir. **Kasa avantajı** nedir (% olarak)? (Oyuncu için negatif EV → pozitif KA.)`))(frac(k, N), pays), answer: pctA(-e),
      solution: [`$E = ${pays}\\cdot ${frac(k, N)} - 1\\cdot ${frac(N - k, N)} = \\frac{${pays * k} - ${N - k}}{${N}} = ${f4(e)}$`, `HA $= -E = ${pct(-e)}$`],
      rationale: ((_0, _1) => tl(`${_0} A fair payout would be ${_1} to 1; every unit below that becomes house edge.`, `${_0} Adil ödeme ${_1}'e 1 olurdu; bunun altındaki her birim kasa avantajına dönüşür.`))(HA_NOTE(), frac(N - k, k)) };
  },
  binomial: (rng) => {
    const n = rng.int(4, 10), k = rng.int(0, n), p = 18 / 38, P = nCr(n, k) * p ** k * (1 - p) ** (n - k);
    return { prompt: tl(`You make **${n}** independent bets on red on a double-zero wheel (P(win) = 18/38). What is the probability of **exactly ${k}** wins?`, `Çift sıfırlı çarkta kırmızıya **${n}** bağımsız bahis yapıyorsun (P(kazanç) = 18/38). **Tam ${k}** kazanç olasılığı nedir?`), answer: prob(P),
      solution: [tl(`$P(X=${k}) = \\binom{${n}}{${k}} p^{${k}}(1-p)^{${n - k}}$ with $p = 18/38$.`, `$P(X=${k}) = \\binom{${n}}{${k}} p^{${k}}(1-p)^{${n - k}}$, $p = 18/38$.`), `$= ${nCr(n, k)} \\times ${f4(p ** k)} \\times ${f4((1 - p) ** (n - k))} = ${f4(P)}$`],
      rationale: tl('Binomial: fixed number of independent trials, same win probability each time. $\\binom{n}{k}$ counts which bets were the winners.', "Binom: sabit sayıda bağımsız deneme, her seferinde aynı kazanma olasılığı. $\\binom{n}{k}$ hangi bahislerin kazandığını sayar.") };
  },
  'rl-ha': (rng) => {
    const z = rng.pick([1, 2, 3]), N = 36 + z, bets = [...ROULETTE_BETS];
    if (z === 2 && rng.bool(0.2)) {
      const e = evBet(5, 38, 6);
      return { prompt: tl('On a double-zero wheel, the **five-number bet** (0, 00, 1, 2, 3) pays 6 to 1. What is its house advantage?', "Çift sıfırlı çarkta **beş sayı bahsi** (0, 00, 1, 2, 3) 6'ya 1 öder. Kasa avantajı nedir?"), answer: pctA(-e),
        solution: [`$E = \\frac{5\\cdot 6 - 33}{38} = ${frac(-3, 38)}$`, `HA $= ${pct(-e)}$`],
        rationale: tl('It is the worst bet on an American wheel: every other inside/outside bet there has HA = 2/38 ≈ 5.26%.', "Amerikan çarkındaki en kötü bahistir: oradaki diğer bütün iç/dış bahislerin KA'sı 2/38 ≈ %5.26'dır.") };
    }
    const b = rng.pick(bets), e = evBet(b.numbers, N, b.pays);
    const wheel = z === 1 ? tl('single-zero (European, 37 pockets)', "tek sıfırlı (Avrupa, 37 cep)") : z === 2 ? tl('double-zero (American, 38 pockets)', "çift sıfırlı (Amerikan, 38 cep)") : tl('triple-zero (Sands, 39 pockets)', "üç sıfırlı (Sands, 39 cep)");
    return { prompt: tl(`${b.name} pays **${b.pays} to 1** on a **${wheel}** wheel. What is the house advantage?`, `${BET_TR[b.id] ?? b.name}, **${wheel}** çarkta **${b.pays}'e 1** öder. Kasa avantajı nedir?`), answer: pctA(-e),
      solution: [((_0) => tl(`P(win) = ${_0}.`, `P(kazanç) = ${_0}.`))(frac(b.numbers, N)), `$E = \\frac{${b.numbers}\\cdot ${b.pays} - ${N - b.numbers}}{${N}} = ${frac(b.numbers * b.pays - (N - b.numbers), N)}$`, `HA $= ${pct(-e)}$`],
      rationale: tl('Payouts are set as if the wheel had only 36 numbers ($n$ numbers pay $36/n - 1$). The zeros are pure house edge, so every standard bet on a given wheel has the same HA: $z/(36+z)$.', "Ödemeler çarkta yalnızca 36 sayı varmış gibi belirlenir ($n$ sayı $36/n - 1$ öder). Sıfırlar saf kasa avantajıdır; bu yüzden bir çarktaki her standart bahsin KA'sı aynıdır: $z/(36+z)$.") };
  },
  'rl-zeros': (rng) => {
    const z = rng.int(1, 5), e = -z / (36 + z);
    if (rng.bool()) return { prompt: tl(`A roulette wheel has the numbers 1–36 plus **${z}** zero pocket(s). A single-number bet pays 35 to 1. What is the house advantage?`, `Bir rulet çarkında 1–36 sayıları artı **${z}** sıfır cebi var. Tek sayı bahsi 35'e 1 öder. Kasa avantajı nedir?`), answer: pctA(-e),
      solution: [`$E = \\frac{35 - (35 + ${z})}{36 + ${z}} = -\\frac{${z}}{${36 + z}}$`, `HA $= ${pct(-e)}$`],
      rationale: tl('Bollman’s general formula: $E(z) = -z/(36+z)$. Each extra zero adds another losing pocket without changing the payout.', "Bollman'ın genel formülü: $E(z) = -z/(36+z)$. Her ek sıfır, ödemeyi değiştirmeden bir kaybettiren cep daha ekler.") };
    const N = 36 + z, fair = N - 1;
    return { prompt: tl(`On a wheel with 1–36 and **${z}** zero(s), what payout (x to 1) on a single number would make the bet **fair** (EV = 0)?`, `1–36 ve **${z}** sıfırlı bir çarkta, tek sayıya hangi ödeme (x'e 1) bahsi **adil** (EV = 0) yapar?`), answer: num(fair, 0.01),
      solution: [tl(`Fair: $x\\cdot\\frac{1}{${N}} = \\frac{${N - 1}}{${N}}$`, `Adil: $x\\cdot\\frac{1}{${N}} = \\frac{${N - 1}}{${N}}$`), tl(`$x = ${fair}$ to 1`, `$x = ${fair}$'e 1`)],
      rationale: tl('Fair odds are (losing outcomes) : (winning outcomes). The real 35:1 payout is below this, and the gap is the casino’s edge.', "Adil oran (kaybettiren sonuçlar) : (kazandıran sonuçlar)'dır. Gerçek 35:1 ödeme bunun altındadır ve aradaki fark kumarhanenin avantajıdır.") };
  },
  'rl-partage': (rng) => {
    const prison = rng.bool();
    const e = -(1 / 37) * 0.5;
    return { prompt: ((_0, _1) => tl(`Single-zero roulette with **${_0}**: when 0 comes up, an even-money bet ${_1}. What is the house advantage of an even-money bet? (Assume en prison is resolved by one further spin and a second zero loses.)`, `**${_0}** kurallı tek sıfırlı rulet: 0 gelince eşit para bahsi ${_1}. Eşit para bahsinin kasa avantajı nedir? (En prison'un tek bir ek spinle çözüldüğünü ve ikinci bir sıfırın kaybettirdiğini varsay.)`))(prison ? 'en prison' : 'la partage', prison ? tl('is imprisoned and released (for its full value) if the next spin wins, otherwise lost', "hapsedilir ve sonraki spin kazanırsa (tam değeriyle) serbest kalır, aksi halde kaybedilir") : tl('loses only half its stake', "bahsinin yalnızca yarısını kaybeder")), answer: pctA(prison ? 19 / 1369 : -e),
      solution: prison
        ? [tl('Win 18/37 (+1), lose 18/37 (−1). On zero (1/37): next spin wins 18/37 → stake returned (0), otherwise lost (−1).', "Kazanç 18/37 (+1), kayıp 18/37 (−1). Sıfırda (1/37): sonraki spin 18/37 ile kazanır → bahis iade (0), aksi halde kayıp (−1)."), `$E = \\frac{1}{37}\\left(\\frac{18}{37}\\cdot 0 - \\frac{19}{37}\\right) = -\\frac{19}{1369} \\approx ${f4(-19 / 1369)}$`, `HA $\\approx ${pct(19 / 1369)}$`]
        : [tl('Win 18/37 (+1), lose 18/37 (−1), zero 1/37 (−½).', "Kazanç 18/37 (+1), kayıp 18/37 (−1), sıfır 1/37 (−½)."), `$E = -\\tfrac12\\cdot\\frac{1}{37} = -\\frac{1}{74} \\approx ${f4(e)}$`, `HA $= ${pct(-e)}$`],
      rationale: tl('Halving the zero loss halves the edge on even-money bets — from 2.70% to about 1.35%, the best roulette bet available.', "Sıfır kaybını yarıya indirmek eşit para bahislerindeki avantajı da yarıya indirir — %2.70'ten yaklaşık %1.35'e; mevcut en iyi rulet bahsi.") };
  },
  martingale: (rng) => {
    const n = rng.int(5, 12), z = rng.pick([1, 2]) as 1 | 2, P = lossStreakP(n, z);
    if (rng.bool()) return { prompt: tl(`A martingale player bets 1 unit on red and doubles after every loss. On a ${z === 1 ? 'single' : 'double'}-zero wheel, what is the probability of **${n} losses in a row**?`, `Martingale oyuncusu kırmızıya 1 birim oynuyor ve her kayıptan sonra ikiye katlıyor. ${z === 1 ? 'single' : 'double'} sıfırlı bir çarkta **art arda ${n} kayıp** olasılığı nedir?`), answer: prob(P),
      solution: [tl(`P(lose one spin) = ${z === 1 ? '19/37' : '20/38'}.`, `P(bir spini kaybetmek) = ${z === 1 ? '19/37' : '20/38'}.`), `$P = (${z === 1 ? '19/37' : '20/38'})^{${n}} = ${P.toPrecision(4)}$`],
      rationale: tl('Long losing streaks are rare but not impossible — and over many sessions a rare streak is almost certain to show up. When it does, the doubling hits the table limit or the bankroll.', "Uzun kayıp serileri nadirdir ama imkânsız değildir — ve birçok oturumda nadir bir seri neredeyse kesin ortaya çıkar. Çıktığında katlama masa sınırına ya da kasaya dayanır.") };
    const lost = 2 ** n - 1, next = 2 ** n;
    return { prompt: tl(`Martingale from 1 unit: after **${n}** straight losses, how many units have been lost in total? (Next bet would be ${next}.)`, `1 birimle martingale: art arda **${n}** kayıptan sonra toplam kaç birim kaybedilmiştir? (Sonraki bahis ${next} olurdu.)`), answer: num(lost, 0.01),
      solution: [tl(`Bets: $1 + 2 + 4 + \\cdots + 2^{${n - 1}} = 2^{${n}} - 1$ (geometric series).`, `Bahisler: $1 + 2 + 4 + \\cdots + 2^{${n - 1}} = 2^{${n}} - 1$ (geometrik seri).`), tl(`$= ${lost}$ units — to win back just 1 unit you must risk ${next} more.`, `$= ${lost}$ birim — yalnızca 1 birimi geri kazanmak için ${next} birim daha riske atmalısın.`)],
      rationale: tl('The martingale trades many small wins for a rare, huge loss. Its expected value is still (number of units bet) × (−HA); no betting system changes the edge on each bet.', "Martingale birçok küçük kazancı nadir ve çok büyük bir kayıpla takas eder. Beklenen değeri yine (oynanan birim sayısı) × (−KA)'dır; hiçbir bahis sistemi her bahisteki avantajı değiştirmez.") };
  },
  fibonacci: (rng) => {
    const n = rng.int(3, 12), F = [0, 1, 1]; for (let i = 3; i <= n + 3; i++) F[i] = F[i - 1] + F[i - 2];
    const seq = F.slice(2, n + 2);
    return { prompt: tl(`Fibonacci progression (Bollman): bets run 1, 2, 3, 5, 8, … units (starting at $F_2 = 1$), moving one step up after each loss. After **${n}** straight losses on even-money bets, what is the total lost?`, `Fibonacci ilerlemesi (Bollman): bahisler 1, 2, 3, 5, 8, … birim gider ($F_2 = 1$'den başlar), her kayıptan sonra bir adım yükselir. Eşit para bahislerinde art arda **${n}** kayıptan sonra toplam kayıp nedir?`), answer: num(F[n + 3] - 2, 0.01),
      solution: [((_0) => tl(`Bets: ${_0}.`, `Bahisler: ${_0}.`))(seq.join(' + ')), `$F_2 + F_3 + \\cdots + F_{n+1} = F_{n+3} - 2 = ${F[n + 3]} - 2 = ${F[n + 3] - 2}$`, tl(`Next bet: ${F[n + 2]} units.`, `Sonraki bahis: ${F[n + 2]} birim.`)],
      rationale: tl('Bollman’s Theorem 2.1 (proved by induction). Bets grow by about φ ≈ 1.618 per loss instead of 2, so the table limit arrives later than with a martingale — but after a win the player only backs up two steps, so one win rarely recovers the streak. Every bet still carries the full house edge.', "Bollman'ın Teorem 2.1'i (tümevarımla kanıtlanır). Bahisler her kayıpta 2 yerine yaklaşık φ ≈ 1.618 katı büyür; masa sınırına martingale'den daha geç ulaşılır — ama bir kazançtan sonra oyuncu yalnızca iki adım geri gider, bu yüzden tek kazanç seriyi nadiren geri getirir. Her bahis yine tam kasa avantajını taşır.") };
  },
  fallacy: (rng) => {
    const k = rng.int(5, 12), z = rng.pick([1, 2]), N = 36 + z;
    const c = `${18}/${N}`;
    return { prompt: tl(`Red has come up **${k} times in a row** on a ${z === 1 ? 'single' : 'double'}-zero wheel. What is the probability that the next spin is black?`, `${z === 1 ? 'single' : 'double'} sıfırlı bir çarkta kırmızı **art arda ${k} kez** geldi. Sonraki spinin siyah olma olasılığı nedir?`),
      answer: choice(rng, c, [`${18 + k}/${N + k}`, '1/2', `${N - 18}/${N}`, `1 − (18/${N})^${k}`, `${k}/${N}`]),
      solution: [tl('Spins are independent: the wheel has no memory.', "Spinler bağımsızdır: çarkın hafızası yoktur."), tl(`P(black) = 18/${N} regardless of the past.`, `Geçmişten bağımsız olarak P(siyah) = 18/${N}.`)],
      rationale: tl('The gambler’s fallacy is the belief that past results “balance out” in the short run. The law of large numbers works by swamping, not by correcting: future spins dilute an early streak, they do not compensate for it.', "Kumarbaz yanılgısı, geçmiş sonuçların kısa vadede \"dengeleneceği\" inancıdır. Büyük sayılar yasası düzelterek değil, sulandırarak işler: gelecekteki spinler erken bir seriyi seyreltir, onu telafi etmez.") };
  },
  'cr-point': (rng) => {
    const p = rng.pick([4, 5, 6, 8, 9, 10]), w = ways2d6(p), P = pointWin(p);
    return { prompt: tl(`The point is **${p}**. What is the probability that the shooter makes the point (rolls ${p} again) before a 7?`, `Puan **${p}**. Atıcının 7'den önce puanı yapma (tekrar ${p} atma) olasılığı nedir?`), answer: prob(P),
      solution: [tl(`Only ${p} and 7 matter; every other roll is ignored.`, `Yalnızca ${p} ve 7 önemlidir; diğer her atış yok sayılır.`), tl(`Ways: ${p} → ${w}, 7 → 6.`, `Yollar: ${p} → ${w}, 7 → 6.`), `$P = \\frac{${w}}{${w} + 6} = ${frac(w, w + 6)} \\approx ${f4(P)}$`],
      rationale: tl('Conditioning on “the roll is either the point or 7” collapses an unbounded sequence of rolls into one ratio — equivalent to summing the geometric series Bollman uses.', "\"Atış ya puan ya da 7\" koşulunu almak, sınırsız bir atış dizisini tek bir orana indirger — Bollman'ın kullandığı geometrik seriyi toplamaya eşdeğerdir.") };
  },
  'cr-pass': (rng) => {
    if (rng.bool()) {
      const P = passWin();
      return { prompt: tl('What is the probability of **winning a Pass line bet**?', "Bir **Pass line bahsini kazanma** olasılığı nedir?"), answer: prob(P),
        solution: [tl('Come-out: 7 or 11 wins (8/36); 2, 3, 12 lose (4/36).', "Come-out: 7 ya da 11 kazandırır (8/36); 2, 3, 12 kaybettirir (4/36)."), ...[4, 5, 6].map((k) => ((_0, _1, _2, _3, _4) => tl(`Point ${_0} or ${_1}: $2\\cdot\\frac{${_2}}{36}\\cdot\\frac{${_3}}{${_4}}$`, `Puan ${_0} ya da ${_1}: $2\\cdot\\frac{${_2}}{36}\\cdot\\frac{${_3}}{${_4}}$`))(k, 14 - k, ways2d6(k), ways2d6(k), ways2d6(k) + 6)), ((_0, _1, _2) => tl(`Total $= ${_0} \\approx ${_1}$; HA $= 1 - 2P = ${_2} \\approx 1.41\\%$`, `Toplam $= ${_0} \\approx ${_1}$; KA $= 1 - 2P = ${_2} \\approx \\%1.41$`))(frac(244, 495), f4(P), frac(7, 495))],
        rationale: tl('The shooter is favoured on the come-out (8 ways to win vs 4 to lose) but an underdog once a point is set. The net result is a small 1.41% edge.', "Atıcı come-out'ta avantajlıdır (8 kazanma yoluna karşı 4 kaybetme), ama puan kurulduktan sonra dezavantajlıdır. Net sonuç küçük bir %1.41 avantajdır.") };
    }
    const lose = passWin(), bar12 = 1 / 36;
    const e = lose - (1 - lose - bar12);
    return { prompt: tl('A **Don’t Pass** bet wins when Pass loses, except that a come-out 12 is a push (“bar 12”). What is its house advantage per bet?', "**Don't Pass** bahsi Pass kaybedince kazanır; yalnız come-out 12 berabere kalır (\"bar 12\"). Bahis başına kasa avantajı nedir?"), answer: pctA(-e),
      solution: [((_0) => tl(`P(Don’t Pass wins) = $1 - \\frac{244}{495} - \\frac{1}{36} = ${_0}$`, `P(Don't Pass kazanır) = $1 - \\frac{244}{495} - \\frac{1}{36} = ${_0}$`))(f4(1 - lose - bar12)), ((_0) => tl(`P(loses) = ${_0}; push 1/36.`, `P(kaybeder) = ${_0}; berabere 1/36.`))(frac(244, 495)), `$E = ${f4(1 - lose - bar12)} - ${f4(lose)} = ${f4(e)}$ → HA $\\approx ${pct(-e)}$`],
      rationale: tl('Without the bar, Don’t Pass would have a player edge. Barring the 12 (1/36) turns it into a 1.36% house edge per bet (1.40% per resolved bet).', "Bar olmasa Don't Pass oyuncu lehine olurdu. 12'yi bar'lamak (1/36) bunu bahis başına %1.36 kasa avantajına çevirir (sonuçlanan bahis başına %1.40).") };
  },
  'cr-odds': (rng) => {
    if (rng.bool()) {
      const p = rng.pick([4, 5, 6, 8, 9, 10]), bet = rng.pick([5, 10, 20, 30, 50]), pay = bet * trueOdds(p);
      return { prompt: tl(`The point is ${p} and you take **${bet}** in free odds behind the Pass line. If the point is made, how much does the odds bet win?`, `Puan ${p} ve Pass line'ın arkasına **${bet}** free odds koyuyorsun. Puan yapılırsa odds bahsi ne kadar kazanır?`), answer: num(pay, 0.01),
        solution: [((_0, _1, _2, _3) => tl(`True odds against ${_0}: 6 ways for 7 vs ${_1} for ${_2} → ${_3}.`, `${_0} aleyhine gerçek oran: 7 için 6 yol, ${_2} için ${_1} yol → ${_3}.`))(p, ways2d6(p), p, 6 / ways2d6(p) === 2 ? '2:1' : 6 / ways2d6(p) === 1.5 ? '3:2' : '6:5'), ((_0, _1, _2) => tl(`Win $= ${_0} \\times ${_1} = ${_2}$`, `Kazanç $= ${_0} \\times ${_1} = ${_2}$`))(bet, trueOdds(p), pay)],
        rationale: tl('Odds bets pay exactly the true odds, so their EV is zero — the only bet in the casino with no house edge. Casinos limit them to a multiple of the line bet.', "Odds bahisleri tam gerçek oranla öder, dolayısıyla EV'leri sıfırdır — kumarhanede kasa avantajı olmayan tek bahis. Kumarhaneler bunları line bahsinin bir katıyla sınırlar.") };
    }
    const m = rng.pick([1, 2, 3, 5, 10, 20, 100]), ha = passWithOddsHA(m);
    return { prompt: tl(`You play the Pass line and always take **${m}× odds** once a point is set. What is the house advantage **per total amount wagered**?`, `Pass line oynuyorsun ve puan kurulunca her zaman **${m}× odds** alıyorsun. **Toplam yatırılan tutar başına** kasa avantajı nedir?`), answer: pctA(ha, 0.005),
      solution: [tl('Expected loss is unchanged: $7/495$ units per pass-line unit (odds have EV 0).', "Beklenen kayıp değişmez: pass-line birimi başına $7/495$ birim (odds'un EV'si 0)."), tl(`Expected total wagered: $1 + ${m}\\cdot P(\\text{point}) = 1 + ${m}\\cdot\\frac{24}{36}$`, `Beklenen toplam yatırım: $1 + ${m}\\cdot P(\\text{puan}) = 1 + ${m}\\cdot\\frac{24}{36}$`), `HA $= \\frac{7/495}{1 + ${m}\\cdot 2/3} = ${pct(ha, 3)}$`],
      rationale: tl('Odds dilute the edge: you risk more money at zero edge, so the overall percentage falls, but the expected dollar loss per pass-line bet stays the same.', "Odds avantajı seyreltir: sıfır avantajla daha çok para riske atarsın, toplam yüzde düşer; ama pass-line bahsi başına beklenen para kaybı aynı kalır.") };
  },
  'cr-place': (rng) => {
    const opts: [number, number, number][] = [[6, 7, 6], [8, 7, 6], [5, 7, 5], [9, 7, 5], [4, 9, 5], [10, 9, 5]];
    const [k, a, b] = rng.pick(opts), w = ways2d6(k), P = w / (w + 6), e = P * (a / b) - (1 - P);
    return { prompt: tl(`A **place bet on ${k}** pays **${a} to ${b}**. It wins if ${k} rolls before 7. What is its house advantage (per bet resolved)?`, `**${k}'ya place bahsi** **${a}'e ${b}** öder. 7'den önce ${k} gelirse kazanır. (Sonuçlanan bahis başına) kasa avantajı nedir?`), answer: pctA(-e),
      solution: [((_0) => tl(`P(win) = ${_0}.`, `P(kazanç) = ${_0}.`))(frac(w, w + 6)), `$E = ${frac(w, w + 6)}\\cdot\\frac{${a}}{${b}} - ${frac(6, w + 6)} = ${f4(e)}$`, `HA $= ${pct(-e)}$`],
      rationale: tl(`True odds are 6:${w}; the casino pays ${a}:${b}. Place 6/8 (1.52%) is a decent bet; place 4/10 (6.67%) is poor — buying the 4/10 for a 5% commission is cheaper.`, `Gerçek oran 6:${w}; kumarhane ${a}:${b} öder. Place 6/8 (%1.52) makul bir bahistir; place 4/10 (%6.67) zayıftır — 4/10'u %5 komisyonla buy etmek daha ucuzdur.`) };
  },
  'cr-prop': (rng) => {
    const P: [string, number, number][] = [['Any 7', 6, 4], ['Any craps (2, 3, 12)', 4, 7], ['Yo (11)', 2, 15], ['Ace-deuce (3)', 2, 15], ['Aces (2)', 1, 30], ['Boxcars (12)', 1, 30]];
    const [n, w, pays] = rng.pick(P), e = evBet(w, 36, pays);
    return { prompt: tl(`The one-roll bet **${n}** pays **${pays} to 1**. What is its house advantage?`, `Tek atışlık **${n}** bahsi **${pays}'e 1** öder. Kasa avantajı nedir?`), answer: pctA(-e),
      solution: [((_0) => tl(`P(win) = ${_0}.`, `P(kazanç) = ${_0}.`))(frac(w, 36)), `$E = \\frac{${w}\\cdot${pays} - ${36 - w}}{36} = ${f4(e)}$`, `HA $= ${pct(-e)}$`],
      rationale: tl('Center (proposition) bets pay far below true odds — HAs of 11–17% — which is why they are placed in the middle of the layout under the stickman’s control.', "Merkez (proposition) bahisleri gerçek oranın çok altında öder — %11–17 KA — bu yüzden masa düzeninin ortasına, stickman'in kontrolüne konurlar.") };
  },
  'cr-hard': (rng) => {
    const k = rng.pick([4, 6, 8, 10]), pays = k === 6 || k === 8 ? 9 : 7, wEasy = ways2d6(k) - 1, P = 1 / (1 + wEasy + 6), e = P * pays - (1 - P);
    return { prompt: tl(`**Hard ${k}** (${k / 2}–${k / 2}) pays **${pays} to 1** and wins if hard ${k} rolls before 7 or an easy ${k}. What is the house advantage?`, `**Hard ${k}** (${k / 2}–${k / 2}) **${pays}'e 1** öder ve hard ${k}, 7'den ya da easy ${k}'den önce gelirse kazanır. Kasa avantajı nedir?`), answer: pctA(-e),
      solution: [tl(`Relevant outcomes: hard ${k} (1 way), easy ${k} (${wEasy} ways), 7 (6 ways).`, `İlgili sonuçlar: hard ${k} (1 yol), easy ${k} (${wEasy} yol), 7 (6 yol).`), tl(`P(win) $= \\frac{1}{${1 + wEasy + 6}}$`, `P(kazanç) $= \\frac{1}{${1 + wEasy + 6}}$`), `$E = \\frac{${pays} - ${wEasy + 6}}{${1 + wEasy + 6}} = ${f4(e)}$ → HA $= ${pct(-e)}$`],
      rationale: tl('Same trick as the point: ignore every roll that does not settle the bet.', "Puandaki hileyle aynı: bahsi sonuçlandırmayan her atışı yok say.") };
  },
  'cr-field': (rng) => {
    const t12 = rng.pick([2, 3]);
    const e = (1 / 36) * 2 + (1 / 36) * t12 + (14 / 36) * 1 - 20 / 36;
    return { prompt: tl(`The **Field** wins on 2, 3, 4, 9, 10, 11, 12 — paying 2:1 on the 2, **${t12}:1 on the 12**, even money otherwise — and loses on 5, 6, 7, 8. House advantage?`, `**Field** 2, 3, 4, 9, 10, 11, 12'de kazanır — 2'de 2:1, **12'de ${t12}:1**, diğerlerinde eşit para öder — ve 5, 6, 7, 8'de kaybeder. Kasa avantajı?`), answer: pctA(-e),
      solution: [tl('Ways: 2 → 1, 12 → 1, {3, 4, 9, 10, 11} → 2+3+4+3+2 = 14; losers {5,6,7,8} → 4+5+6+5 = 20.', "Yollar: 2 → 1, 12 → 1, {3, 4, 9, 10, 11} → 2+3+4+3+2 = 14; kaybettirenler {5,6,7,8} → 4+5+6+5 = 20."), `$E = \\frac{2 + ${t12} + 14 - 20}{36} = ${frac(2 + t12 + 14 - 20, 36)}$`, `HA $= ${pct(-e)}$`],
      rationale: tl('Seven winning numbers vs four losers looks good, but the losers are the four most likely totals (20 of 36 ways).', "Yedi kazandıran sayıya karşı dört kaybettiren iyi görünür, ama kaybettirenler en olası dört toplamdır (36 yolun 20'si).") };
  },
  'cr-rolls': (rng) => {
    if (rng.bool()) {
      const p = rng.pick([4, 5, 6, 8, 9, 10]), w = ways2d6(p), e = 36 / (w + 6);
      return { prompt: tl(`Once the point is **${p}**, how many rolls on average until the bet is decided (point or 7)?`, `Puan **${p}** olunca, bahis (puan ya da 7) ortalama kaç atışta sonuçlanır?`), answer: num(e, 0.01),
        solution: [tl(`Each roll decides with probability $\\frac{${w} + 6}{36}$.`, `Her atış $\\frac{${w} + 6}{36}$ olasılıkla sonuçlandırır.`), ((_0, _1) => tl(`Geometric waiting time: $E = \\frac{36}{${_0}} = ${_1}$`, `Geometrik bekleme süresi: $E = \\frac{36}{${_0}} = ${_1}$`))(w + 6, e.toFixed(3))],
        rationale: tl('A geometric random variable with success probability $p$ has mean $1/p$.', "Başarı olasılığı $p$ olan geometrik rastgele değişkenin ortalaması $1/p$'dir.") };
    }
    const e = passRolls();
    return { prompt: tl('On average, how many rolls does it take to settle one **Pass line** decision (come-out included)?', "Bir **Pass line** kararını (come-out dahil) sonuçlandırmak ortalama kaç atış sürer?"), answer: num(e, 0.01),
      solution: [tl('1 come-out roll, plus, if a point is set, $36/(w+6)$ more.', "1 come-out atışı, artı puan kurulursa $36/(w+6)$ atış daha."), `$E = 1 + \\sum_{p} \\frac{w_p}{36}\\cdot\\frac{36}{w_p + 6} = ${frac(557, 165)} \\approx ${e.toFixed(3)}$`],
      rationale: tl('Bet frequency matters: a 1.41% edge per decision at ~3.4 rolls each costs less per hour than a high-edge one-roll bet.', "Bahis sıklığı önemlidir: her biri ~3.4 atış süren kararlarda %1.41'lik avantaj, yüksek avantajlı tek atışlık bir bahisten saatte daha az kaybettirir.") };
  },
  'bac-total': (rng) => {
    const n = rng.pick([2, 3]), cards = Array.from({ length: n }, () => rng.int(1, 13));
    const v = (c: number) => (c >= 10 ? 0 : c), tot = cards.map(v).reduce((a, b) => a + b, 0) % 10;
    const suits = cards.map(() => rng.pick(SUITS));
    return { prompt: ((_0) => tl(`A baccarat hand holds **${_0}**. What is its total?`, `Bir bakara elinde **${_0}** var. Toplamı nedir?`))(cards.map((c, i) => RANK[c] + suits[i]).join('  ')), answer: num(tot, 0),
      solution: [tl('Aces count 1, 2–9 face value, tens and faces 0.', "As 1, 2–9 kendi değeri, onlar ve resimliler 0 sayılır."), ((_0, _1, _2) => tl(`Sum = ${_0} = ${_1}; keep the last digit → **${_2}**.`, `Toplam = ${_0} = ${_1}; son basamağı al → **${_2}**.`))(cards.map(v).join(' + '), cards.map(v).reduce((a, b) => a + b, 0), tot)],
      rationale: tl('Totals are taken mod 10, so a hand can never bust; 9 is the best possible total and an 8 or 9 in two cards is a “natural”.', "Toplamlar mod 10 alınır, bu yüzden el asla patlamaz; 9 en iyi toplamdır ve iki kartta 8 ya da 9 \"natural\"dır.") };
  },
  'bac-draw': (rng) => {
    const pt = rng.int(0, 5), b = rng.int(0, 7), x = rng.int(0, 9);
    const playerStands = rng.bool(0.25);
    const draws = bankerDraws(b, playerStands ? null : x);
    return { prompt: playerStands
      ? ((_0, _1) => tl(`Player stands on a two-card ${_0}. Banker’s two cards total **${_1}**. Does the Banker draw?`, `Player iki kartlık ${_0}'da duruyor. Banker'ın iki kartının toplamı **${_1}**. Banker çeker mi?`))(rng.pick([6, 7]), b)
      : ((_0, _1, _2) => tl(`Player’s two cards total ${_0}, so Player draws — the third card is a **${_1}**. Banker’s two cards total **${_2}**. Does the Banker draw?`, `Player'ın iki kartı ${_0} ediyor, bu yüzden Player çekiyor — üçüncü kart **${_1}**. Banker'ın iki kartı **${_2}** ediyor. Banker çeker mi?`))(pt, x === 0 ? tl('10/face (0)', "10/resimli (0)") : x, b),
      answer: { kind: 'choice', choices: ['Draws', 'Stands'], correct: draws ? 0 : 1 },
      solution: playerStands ? [tl(`When Player stands, Banker draws on 0–5 and stands on 6–7. Banker has ${b} → **${draws ? 'draws' : 'stands'}**.`, `Player durduğunda Banker 0–5'te çeker, 6–7'de durur. Banker'da ${b} var → **${draws ? 'draws' : 'stands'}**.`)]
        : [`Banker ${b}: ${[tl('draws (0–2 always draw)', "çeker (0–2 her zaman çeker)"), tl('draws (0–2 always draw)', "çeker (0–2 her zaman çeker)"), tl('draws (0–2 always draw)', "çeker (0–2 her zaman çeker)"), tl('draws unless Player’s third card is 8', "Player'ın üçüncü kartı 8 değilse çeker"), tl('draws if Player’s third card is 2–7', "Player'ın üçüncü kartı 2–7 ise çeker"), tl('draws if Player’s third card is 4–7', "Player'ın üçüncü kartı 4–7 ise çeker"), tl('draws if Player’s third card is 6–7', "Player'ın üçüncü kartı 6–7 ise çeker"), tl('always stands', "her zaman durur")][b]}.`, tl(`Third card ${x} → **${draws ? 'draws' : 'stands'}**.`, `Üçüncü kart ${x} → **${draws ? 'draws' : 'stands'}**.`)],
      rationale: tl('The Banker rules are a fixed tableau, chosen historically to be close to optimal for the Banker given the information in the Player’s third card (a low third card often helps the Player only a little, so Banker draws more aggressively).', "Banker kuralları sabit bir tablodur; tarihsel olarak, Player'ın üçüncü kartındaki bilgiye göre Banker için optimale yakın seçilmiştir (düşük bir üçüncü kart Player'a çoğu zaman az yardım eder, bu yüzden Banker daha agresif çeker).") };
  },
  'bac-ha': (rng) => {
    const d = rng.pick([1, 6, 8]), mode = rng.int(0, 6), r = baccarat(d), ev = bacEV(d, 8), ev9 = bacEV(d, 9);
    const L: [string, number, string[]][] = [
      [tl('Banker (5% commission on wins)', "Banker (kazançta %5 komisyon)"), ev.banker, [`$E = 0.95\\cdot ${f4(r.banker)} - ${f4(r.player)}$`]],
      [tl('Player (even money)', "Player (eşit para)"), ev.player, [`$E = ${f4(r.player)} - ${f4(r.banker)}$`]],
      [tl('Tie paying 8 to 1', "8'e 1 ödeyen Tie"), ev.tie, [`$E = 8\\cdot ${f4(r.tie)} - ${f4(1 - r.tie)}$`]],
      [tl('Tie paying 9 to 1', "9'a 1 ödeyen Tie"), ev9.tie, [`$E = 9\\cdot ${f4(r.tie)} - ${f4(1 - r.tie)}$`]],
      [tl('commission-free Banker where a winning Banker 6 pays only 1 to 2 (Nepal / “Super 6” rule)', "kazanan Banker 6'nın yalnızca 2'ye 1 ödediği komisyonsuz Banker (Nepal / \"Super 6\" kuralı)"), ev.noCommBanker, [((_0) => tl(`P(Banker wins with 6) = ${_0}`, `P(Banker 6 ile kazanır) = ${_0}`))(f4(r.banker6)), `$E = (${f4(r.banker)} - ${f4(r.banker6)}) + 0.5\\cdot ${f4(r.banker6)} - ${f4(r.player)}$`]],
      [tl('EZ Baccarat Banker (no commission; a Banker win with a 3-card 7 pushes)', "EZ Baccarat Banker (komisyonsuz; 3 kartlık 7 ile Banker kazancı berabere)"), ev.ezBanker, [((_0) => tl(`P(Banker wins with a 3-card 7) = ${_0}`, `P(Banker 3 kartlık 7 ile kazanır) = ${_0}`))(f4(r.banker37)), `$E = (${f4(r.banker)} - ${f4(r.banker37)}) - ${f4(r.player)}$`]],
      [tl('Dragon 7 side bet (Banker wins with a 3-card 7; pays 40 to 1)', "Dragon 7 yan bahsi (Banker 3 kartlık 7 ile kazanır; 40'a 1 öder)"), ev.dragon7, [`P = ${f4(r.banker37)}`, `$E = 40\\cdot ${f4(r.banker37)} - ${f4(1 - r.banker37)}$`]],
    ];
    const [n, e, steps] = L[mode];
    return { prompt: ((_0, _1, _2, _3, _4) => tl(`In ${_0}-deck baccarat, P(Banker) = ${_1}, P(Player) = ${_2}, P(Tie) = ${_3}. What is the house advantage of the **${_4}** bet? (Ties push Banker/Player bets.)`, `${_0} desteli bakarada P(Banker) = ${_1}, P(Player) = ${_2}, P(Tie) = ${_3}. **${_4}** bahsinin kasa avantajı nedir? (Beraberlikte Banker/Player bahisleri iade edilir.)`))(d, f4(r.banker), f4(r.player), f4(r.tie), n), answer: pctA(-e),
      solution: [...steps, `$E = ${f4(e)}$ → HA $= ${pct(-e)}$`],
      rationale: tl('The drawing rules favour the Banker (it acts second, with information), so the casino charges a 5% commission on Banker wins. The tie bet looks generous but its probability (~9.5%) makes it a sucker bet at 8:1.', "Çekme kuralları Banker'ı kayırır (ikinci, bilgiyle oynar), bu yüzden kumarhane Banker kazançlarından %5 komisyon alır. Tie bahsi cömert görünür ama olasılığı (~%9.5) yüzünden 8:1'de enayi bahsidir.") };
  },
  'bj-natural': (rng) => {
    const n = rng.pick([1, 2, 6, 8, Infinity]), p = pNatural(n);
    return { prompt: ((_0) => tl(`What is the probability of being dealt a **natural** (ace + ten-count) from the top of ${_0}?`, `${_0} en üstünden bir **natural** (as + onluk) gelme olasılığı nedir?`))(Number.isFinite(n) ? tl(`a ${n}-deck shoe`, `${n} desteli bir ayakkabının`) : tl('an infinite deck', "sonsuz bir destenin")), answer: prob(p),
      solution: Number.isFinite(n)
        ? [tl(`Aces: $4n = ${4 * n}$; tens: $16n = ${16 * n}$; cards $52n = ${52 * n}$.`, `Aslar: $4n = ${4 * n}$; onluklar: $16n = ${16 * n}$; kartlar $52n = ${52 * n}$.`), ((_0, _1, _2, _3, _4) => tl(`Either order: $2\\cdot\\frac{${_0}}{${_1}}\\cdot\\frac{${_2}}{${_3}} = ${_4}$`, `İki sıra da: $2\\cdot\\frac{${_0}}{${_1}}\\cdot\\frac{${_2}}{${_3}} = ${_4}$`))(4 * n, 52 * n, 16 * n, 52 * n - 1, f4(p))]
        : [tl('Infinite deck: each card is an ace with probability 1/13 and a ten with 4/13, independently.', "Sonsuz deste: her kart bağımsız olarak 1/13 olasılıkla as, 4/13 olasılıkla onluktur."), `$2\\cdot\\frac{1}{13}\\cdot\\frac{4}{13} = \\frac{8}{169} = ${f4(p)}$`],
      rationale: tl('Fewer decks → slightly more naturals (removing an ace leaves relatively more tens), one reason single-deck games favour the player.', "Daha az deste → biraz daha fazla natural (bir as çıkarmak görece daha çok onluk bırakır); tek desteli oyunların oyuncuyu kayırmasının bir nedeni.") };
  },
  'bj-insurance': (rng) => {
    const N = rng.int(20, 120), T = Math.round(N * rng.pick([0.25, 0.28, 0.3, 0.31, 0.33, 0.35, 0.38, 0.4]));
    const e = (2 * T - (N - T)) / N;
    return { prompt: tl(`The dealer shows an ace. Among the **${N}** unseen cards, **${T}** are ten-count. Insurance pays 2 to 1. What is the expected value of a 1-unit insurance bet?`, `Krupiye as gösteriyor. Görülmemiş **${N}** kartın **${T}** tanesi onluk. Sigorta 2'ye 1 öder. 1 birimlik sigorta bahsinin beklenen değeri nedir?`), answer: num(e, 0.002),
      solution: [tl(`P(hole card is a ten) = ${T}/${N}.`, `P(kapalı kart onluk) = ${T}/${N}.`), `$E = 2\\cdot\\frac{${T}}{${N}} - \\frac{${N - T}}{${N}} = \\frac{3\\cdot${T} - ${N}}{${N}} = ${f4(e)}$`, e > 0 ? tl('Positive: take insurance.', "Pozitif: sigorta al.") : tl('Negative: decline insurance.', "Negatif: sigortayı reddet.")],
      rationale: tl('Insurance is a side bet on the hole card. It is profitable only when more than 1/3 of the remaining cards are tens; a full deck has 4/13 ≈ 30.8%, so basic strategy never insures — card counters sometimes do.', "Sigorta kapalı kart üzerine bir yan bahistir. Yalnızca kalan kartların 1/3'ünden fazlası onluksa kârlıdır; tam bir destede bu 4/13 ≈ %30.8'dir, bu yüzden temel strateji asla sigorta almaz — kart sayıcılar bazen alır.") };
  },
  'bj-count': (rng) => {
    const k = rng.int(8, 16), cards = Array.from({ length: k }, () => rng.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10]));
    const rc = cards.reduce((a, c) => a + HILO[c], 0), decks = rng.pick([1.5, 2, 2.5, 3, 4, 5]);
    const askTrue = rng.bool();
    const val = askTrue ? rc / decks : rc;
    return { prompt: ((_0, _1) => tl(`Hi-Lo count (2–6 = +1, 7–9 = 0, tens and aces = −1). Cards seen from a fresh shoe: **${_0}**.${_1}`, `Hi-Lo sayımı (2–6 = +1, 7–9 = 0, onlar ve aslar = −1). Yeni ayakkabıdan görülen kartlar: **${_0}**.${_1}`))(cards.map(bjName).join(', '), askTrue ? tl(` About **${decks}** decks remain. What is the **true count**?`, ` Yaklaşık **${decks}** deste kaldı. **Gerçek sayım** nedir?`) : tl(' What is the **running count**?', " **Akan sayım** nedir?")), answer: num(val, askTrue ? 0.06 : 0),
      solution: [((_0) => tl(`Tags: ${_0}.`, `Etiketler: ${_0}.`))(cards.map((c) => (HILO[c] > 0 ? '+1' : HILO[c] < 0 ? '−1' : '0')).join(' ')), tl(`Running count = ${rc}.`, `Akan sayım = ${rc}.`), ...(askTrue ? [((_0, _1, _2) => tl(`True count = $${_0} / ${_1} = ${_2}$`, `Gerçek sayım = $${_0} / ${_1} = ${_2}$`))(rc, decks, (rc / decks).toFixed(2))] : [])],
      rationale: tl('A positive count means the remaining cards are rich in tens and aces — more naturals (paid 3:2 to the player), more dealer busts. Dividing by decks remaining converts it into a density the strategy can use.', "Pozitif sayım, kalan kartların onluk ve asça zengin olduğunu gösterir — daha çok natural (oyuncuya 3:2 ödenir), daha çok krupiye patlaması. Kalan desteye bölmek bunu stratejinin kullanabileceği bir yoğunluğa çevirir.") };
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
    return { prompt: ((_0, _1, _2) => tl(`Six decks, dealer stands on soft 17, double on any two cards, no double after split. You hold **${_0}, ${_1}** against a dealer **${_2}**. Basic-strategy play?`, `Altı deste, krupiye yumuşak 17'de durur, herhangi iki kartta double, split sonrası double yok. Krupiyenin **${_2}**'sine karşı elinde **${_0}, ${_1}** var. Temel strateji oyunu?`))(bjName(c1), bjName(c2), bjName(up)),
      answer: choice(rng, a, isPair ? pool : pool.filter((x) => x !== 'Split')),
      solution: [((_0, _1) => tl(`Hand type: ${_0}; dealer ${_1}.`, `El türü: ${_0}; krupiye ${_1}.`))(isPair ? ((_0) => tl(`pair of ${_0}s`, `${_0} çifti`))(bjName(c1)) : c1 === 1 || c2 === 1 ? ((_0) => tl(`soft ${_0}`, `yumuşak ${_0}`))(11 + (c1 === 1 ? c2 : c1)) : tl(`hard ${c1 + c2}`, `sert ${c1 + c2}`), bjName(up)), tl(`Table entry → **${a}**.`, `Tablodaki karşılık → **${a}**.`)],
      rationale: tl('Basic strategy (Bollman Table 5.2) is the highest-EV play for each hand vs each upcard. Two goals: get more money on the table (double, split) when the dealer is weak, and let a weak dealer (4–6 especially) take the bust risk on your stiff hands. Against 7–A, hit hard hands below 17. Always split aces and 8s; never split 4s, 5s or 10s.', "Temel strateji (Bollman Tablo 5.2), her elin her açık karta karşı en yüksek EV'li oyunudur. İki amaç: krupiye zayıfken masaya daha çok para koymak (double, split) ve zayıf bir krupiyenin (özellikle 4–6) senin stiff ellerinde patlama riskini almasına izin vermek. 7–A'ya karşı 17'nin altındaki sert ellerde çek. Asları ve 8'leri her zaman böl; 4'leri, 5'leri ve 10'ları asla bölme.") };
  },
  'bj-bust': (rng) => {
    const up = rng.int(1, 10), d = dealerDist(up);
    return { prompt: ((_0) => tl(`Infinite deck, dealer stands on all 17s. The dealer’s upcard is **${_0}**. What is the probability the dealer **busts**?`, `Sonsuz deste, krupiye tüm 17'lerde durur. Krupiyenin açık kartı **${_0}**. Krupiyenin **patlama** olasılığı nedir?`))(bjName(up)), answer: prob(d.bust),
      solution: [tl('The dealer’s play is mechanical: draw to 17 or more. Enumerate every drawing sequence and add the probabilities of totals over 21.', "Krupiyenin oyunu mekaniktir: 17 ya da üstüne kadar çek. Her çekiş dizisini say ve 21'i aşan toplamların olasılıklarını topla."), ((_0, _1, _2, _3, _4, _5, _6) => tl(`Final distribution: 17 ${_0}, 18 ${_1}, 19 ${_2}, 20 ${_3}, 21 ${_4}, natural ${_5}, bust **${_6}**.`, `Son dağılım: 17 ${_0}, 18 ${_1}, 19 ${_2}, 20 ${_3}, 21 ${_4}, natural ${_5}, patlama **${_6}**.`))(f4(d[17]), f4(d[18]), f4(d[19]), f4(d[20]), f4(d[21]), f4(d.bj), f4(d.bust))],
      rationale: tl('Upcards 4–6 bust over 39% of the time; 7 or higher, much less. This is the engine behind basic strategy’s “stand on 12–16 vs 2–6”.', "4–6 açık kartları zamanın %39'undan fazlasında patlar; 7 ve üstü çok daha az. Temel stratejinin \"2–6'ya karşı 12–16'da dur\" kuralının motoru budur.") };
  },
  'bj-65': (rng) => {
    const n = rng.pick([1, 2, 6, 8]), p = pNatural(n), dn = (2 * (4 * n - 1) * (16 * n - 1)) / ((52 * n - 2) * (52 * n - 3)), cost = p * (1 - dn) * 0.3;
    return { prompt: tl(`${n}-deck game. Paying naturals **6 to 5** instead of 3 to 2 costs the player how much, in % of initial bets? (Use P(player natural) and P(dealer also natural | player natural).)`, `${n} desteli oyun. Natural'ları 3'e 2 yerine **6'ya 5** ödemek oyuncuya ilk bahislerin yüzde kaçına mal olur? (P(oyuncu natural) ve P(oyuncu natural iken krupiye de natural) kullan.)`), answer: pctA(cost, 0.01),
      solution: [((_0) => tl(`P(player natural) = ${_0}.`, `P(oyuncu natural) = ${_0}.`))(f4(p)), ((_0) => tl(`P(dealer natural too) = $\\frac{2(4n-1)(16n-1)}{(52n-2)(52n-3)} = ${_0}$ (push).`, `P(krupiye de natural) = $\\frac{2(4n-1)(16n-1)}{(52n-2)(52n-3)} = ${_0}$ (berabere).`))(f4(dn)), tl(`Lost per paid natural: $1.5 - 1.2 = 0.3$.`, "Ödenen her natural'da kayıp: $1.5 - 1.2 = 0.3$."), ((_0, _1, _2) => tl(`Cost $= ${_0}\\cdot(1 - ${_1})\\cdot 0.3 = ${_2}$`, `Maliyet $= ${_0}\\cdot(1 - ${_1})\\cdot 0.3 = ${_2}$`))(f4(p), f4(dn), pct(cost))],
      rationale: tl('A small-looking rule change roughly triples the house edge of a good game — worth more than most other rule variations combined.', "Küçük görünen bir kural değişikliği iyi bir oyunun kasa avantajını kabaca üçe katlar — diğer kural varyasyonlarının çoğunun toplamından değerlidir.") };
  },
  'pk-start': (rng) => {
    const L: [string, number, string][] = [
      [tl('any pocket pair', "herhangi bir cep çifti"), 78, '$13\\binom{4}{2} = 78$'], [tl('pocket aces', "cepte aslar"), 6, '$\\binom{4}{2} = 6$'], [tl('two suited cards', "aynı renk iki kart"), 312, '$4\\binom{13}{2} = 312$'],
      [tl('ace-king (any suits)', "as-papaz (herhangi renkler)"), 16, '$4\\times4 = 16$'], [tl('ace-king suited', "aynı renk as-papaz"), 4, tl('4 suits', "4 renk")], [tl('a specific unpaired hand offsuit, e.g. A-Q offsuit', "belirli bir çiftsiz, farklı renk el, örn. A-Q offsuit"), 12, '$16 - 4 = 12$'],
      [tl('two cards 10 or higher (any)', "10 ya da üstü iki kart (herhangi)"), nCr(20, 2), '$\\binom{20}{2} = 190$'], [tl('at least one ace', "en az bir as"), 1326 - nCr(48, 2), '$1326 - \\binom{48}{2} = 198$'],
    ];
    const [n, c, how] = rng.pick(L), p = c / 1326;
    return { prompt: tl(`What is the probability of being dealt **${n}** as your two hole cards?`, `El kartı olarak **${n}** gelme olasılığı nedir?`), answer: prob(p),
      solution: [tl(`Total starting hands: $\\binom{52}{2} = 1326$.`, "Toplam başlangıç eli: $\\binom{52}{2} = 1326$."), tl(`Favourable: ${how}.`, `Elverişli: ${how}.`), ((_0, _1, _2) => tl(`$P = ${_0} \\approx ${_1}$ — odds ${_2} to 1 against.`, `$P = ${_0} \\approx ${_1}$ — aleyhte oran ${_2}'e 1.`))(frac(c, 1326), f4(p), oddsAgainst(p).toFixed(1))],
      rationale: tl('Dittmar’s first tool: count favourable combinations over 1,326. Pocket pairs come once every 17 hands, aces once every 221.', "Dittmar'ın ilk aracı: elverişli kombinasyonları 1.326'ya böl. Cep çifti 17 elde bir, aslar 221 elde bir gelir.") };
  },
  'pk-combos': (rng) => {
    const r = rng.pick(['A', 'K', 'Q', 'J', '9']), seen = rng.int(0, 2);
    if (rng.bool()) {
      const c = nCr(4 - seen, 2);
      return { prompt: tl(`${seen ? tl(`**${seen}** ${r}${seen > 1 ? 's are' : ' is'} visible on the board. `, `Board'da **${seen}** tane ${r} görünüyor. `) : ''}How many combinations of **pocket ${r}s** can an opponent hold?`, `${seen ? tl(`**${seen}** ${r}${seen > 1 ? 's are' : ' is'} visible on the board. `, `Board'da **${seen}** tane ${r} görünüyor. `) : ''}Rakip kaç **cep ${r}** kombinasyonu tutabilir?`), answer: num(c, 0),
        solution: [tl(`${4 - seen} ${r}s unaccounted for.`, `${4 - seen} tane ${r} görünmüyor.`), `$\\binom{${4 - seen}}{2} = ${c}$`],
        rationale: tl('Hand reading is combination counting: cards you can see remove combinations from your opponent’s range.', "El okumak kombinasyon saymaktır: görebildiğin kartlar rakibinin aralığından kombinasyon eksiltir.") };
    }
    const c = (4 - seen) * 4;
    return { prompt: tl(`${seen ? tl(`${seen} ${r}${seen > 1 ? 's are' : ' is'} on the board. `, `Board'da ${seen} tane ${r} var. `) : ''}How many **${r}-${r === 'A' ? 'K' : 'T'}** combinations (any suits) remain possible? (No ${r === 'A' ? 'K' : 'T'}s visible.)`, `${seen ? tl(`${seen} ${r}${seen > 1 ? 's are' : ' is'} on the board. `, `Board'da ${seen} tane ${r} var. `) : ''}Kaç **${r}-${r === 'A' ? 'K' : 'T'}** kombinasyonu (herhangi renkler) hâlâ mümkün? (Görünürde ${r === 'A' ? 'K' : 'T'} yok.)`), answer: num(c, 0),
      solution: [`${4 - seen} ${r}s × 4 ${r === 'A' ? 'K' : 'T'}s = ${c}.`],
      rationale: tl('Unpaired hands start with 16 combos (12 offsuit + 4 suited); pairs with 6. Board cards shrink these numbers.', "Çiftsiz eller 16 kombinasyonla başlar (12 farklı renk + 4 aynı renk); çiftler 6 ile. Board kartları bu sayıları küçültür.") };
  },
  'pk-flop': (rng) => {
    const L: [string, number, string][] = [
      [tl('You hold a pocket pair. Probability the flop gives you **at least a set** (three of a kind or better via your pair rank)?', "Elinde cep çifti var. Flop'un sana **en az set** (çiftinin değerinden üçlü ya da daha iyisi) verme olasılığı?"), 1 - nCr(48, 3) / nCr(50, 3), '$1 - \\binom{48}{3}/\\binom{50}{3}$'],
      [tl('You hold two suited cards. Probability the flop brings **exactly two more of your suit** (a flush draw)?', "Elinde aynı renk iki kart var. Flop'un **tam iki tane daha senin renginden** getirme (flush çekişi) olasılığı?"), (nCr(11, 2) * 39) / nCr(50, 3), '$\\binom{11}{2}\\cdot 39 / \\binom{50}{3}$'],
      [tl('You hold two suited cards. Probability the flop makes a **flush** (three of your suit)?', "Elinde aynı renk iki kart var. Flop'un **flush** yapma (üç kart senin renginden) olasılığı?"), nCr(11, 3) / nCr(50, 3), '$\\binom{11}{3}/\\binom{50}{3}$'],
      [tl('You hold two unpaired cards (e.g. A-K). Probability the flop **pairs at least one** of them?', "Elinde çiftsiz iki kart var (örn. A-K). Flop'un bunlardan **en az birini eşleştirme** olasılığı?"), 1 - nCr(44, 3) / nCr(50, 3), '$1 - \\binom{44}{3}/\\binom{50}{3}$'],
      [tl('You hold two unpaired cards. Probability the flop pairs **exactly one** of your ranks with one card (and no trips)?', "Elinde çiftsiz iki kart var. Flop'un değerlerinden **tam birini** tek kartla eşleştirme (üçlü olmadan) olasılığı?"), (6 * nCr(44, 2)) / nCr(50, 3), '$6\\cdot\\binom{44}{2}/\\binom{50}{3}$'],
    ];
    const [q, p, how] = rng.pick(L);
    return { prompt: q, answer: prob(p), solution: [tl(`Unseen cards: 50; flops: $\\binom{50}{3} = 19{,}600$.`, "Görülmemiş kartlar: 50; flop'lar: $\\binom{50}{3} = 19{,}600$."), ((_0, _1, _2) => tl(`${_0} $= ${_1}$ (≈ ${_2} to 1 against)`, `${_0} $= ${_1}$ (aleyhte ≈ ${_2}'e 1)`))(how, f4(p), oddsAgainst(p).toFixed(1))],
      rationale: tl('The flop is three of the 50 cards you cannot see. Count the flops that do what you want; use complements for “at least”.', "Flop, göremediğin 50 kartın üçüdür. İstediğini yapan flop'ları say; \"en az\" için tümleyeni kullan.") };
  },
  'pk-outs': (rng) => {
    const L: [string, number][] = [
      [tl('a four-flush (flush draw)', "dört kartlık flush (flush çekişi)"), 9], [tl('an open-ended straight draw', "açık uçlu kent çekişi"), 8], [tl('a gutshot (inside) straight draw', "gutshot (iç) kent çekişi"), 4], [tl('two overcards to the board (to make top pair)', "board'a göre iki üst kart (top pair yapmak için)"), 6],
      [tl('a flush draw plus an open-ended straight draw', "flush çekişi artı açık uçlu kent çekişi"), 15], [tl('a set, hoping to fill up or make quads on the next card', "set, bir sonraki kartta full ya da kare yapmayı umarak"), 7], [tl('one pair, hoping for trips', "tek çift, üçlü umarak"), 2], [tl('two pair, hoping for a full house', "iki çift, full house umarak"), 4],
      [tl('a flush draw plus a gutshot', "flush çekişi artı gutshot"), 12], [tl('a double-gutshot straight draw', "çift gutshot kent çekişi"), 8],
    ];
    const [n, o] = rng.pick(L);
    return { prompt: tl(`How many **outs** does ${n} have (clean, after the flop)?`, `${n} için (flop'tan sonra, temiz) kaç **out** vardır?`), answer: choice(rng, String(o), ['2', '4', '6', '7', '8', '9', '12', '15', '3', '10']),
      solution: [tl(`Outs for ${n}: **${o}**.`, `${n} için out'lar: **${o}**.`), o === 15 ? tl('9 flush cards + 8 straight cards − 2 that are both = 15.', "9 flush kartı + 8 kent kartı − ikisi birden olan 2 = 15.") : o === 12 ? tl('9 flush cards + 4 straight cards − 1 overlap = 12.', "9 flush kartı + 4 kent kartı − 1 örtüşme = 12.") : tl('Count unseen cards that complete the hand, without double counting.', "Eli tamamlayan görülmemiş kartları çift saymadan say.")],
      rationale: tl('An out is an unseen card that improves you to the (presumed) best hand. Discount outs that also help an opponent (“dirty outs”).', "Out, seni (tahmini) en iyi ele yükselten görülmemiş karttır. Rakibe de yarayan out'ları (\"kirli out'lar\") indirgeyerek say.") };
  },
  'pk-turn': (rng) => {
    const o = rng.int(2, 15), p = o / 47;
    return { prompt: tl(`After the flop you have **${o} outs**. What is the probability of hitting on the **turn** card?`, `Flop'tan sonra **${o} out**'un var. **Turn** kartında tutturma olasılığı nedir?`), answer: prob(p),
      solution: [tl('Unseen: 52 − 2 (yours) − 3 (flop) = 47.', "Görülmemiş: 52 − 2 (seninkiler) − 3 (flop) = 47."), ((_0, _1, _2) => tl(`$P = \\frac{${_0}}{47} = ${_1}$ → odds ${_2} to 1 against.`, `$P = \\frac{${_0}}{47} = ${_1}$ → aleyhte oran ${_2}'e 1.`))(o, f4(p), oddsAgainst(p).toFixed(2))],
      rationale: tl('Opponents’ hole cards are unknown, so they count as unseen. Dittmar always counts against the 47 cards you cannot see.', "Rakiplerin el kartları bilinmez, bu yüzden görülmemiş sayılır. Dittmar hep göremediğin 47 karta karşı sayar.") };
  },
  'pk-two': (rng) => {
    const o = rng.int(2, 15), p = pHit(o, 47, 2);
    return { prompt: tl(`You have **${o} outs** after the flop and will see both the turn and the river. Probability of hitting **at least once**?`, `Flop'tan sonra **${o} out**'un var ve hem turn hem river'ı göreceksin. **En az bir kez** tutturma olasılığı?`), answer: prob(p),
      solution: [((_0, _1, _2) => tl(`P(miss both) $= \\frac{${_0}}{47}\\cdot\\frac{${_1}}{46} = ${_2}$`, `P(ikisini de kaçır) $= \\frac{${_0}}{47}\\cdot\\frac{${_1}}{46} = ${_2}$`))(47 - o, 46 - o, f4(1 - p)), ((_0, _1) => tl(`P(hit) $= 1 - ${_0} = ${_1}$`, `P(tuttur) $= 1 - ${_0} = ${_1}$`))(f4(1 - p), f4(p))],
      rationale: tl('This is the right number only if you will see both cards (e.g. all-in). If more betting comes on the turn, use the one-card odds.', "Bu sayı yalnızca iki kartı da göreceksen doğrudur (örn. all-in). Turn'de daha fazla bahis gelecekse tek kart oranlarını kullan.") };
  },
  'pk-river': (rng) => {
    const o = rng.int(1, 15), p = o / 46;
    return { prompt: tl(`On the turn you have **${o} outs**. Probability of hitting on the **river**?`, `Turn'de **${o} out**'un var. **River**'da tutturma olasılığı nedir?`), answer: prob(p),
      solution: [tl('Unseen: 52 − 2 − 4 = 46.', "Görülmemiş: 52 − 2 − 4 = 46."), ((_0, _1, _2) => tl(`$P = \\frac{${_0}}{46} = ${_1}$ (${_2} to 1 against)`, `$P = \\frac{${_0}}{46} = ${_1}$ (aleyhte ${_2}'e 1)`))(o, f4(p), oddsAgainst(p).toFixed(2))],
      rationale: tl('One card to come — the cleanest calculation in Hold’em.', "Gelecek tek kart — Hold'em'deki en temiz hesap.") };
  },
  'pk-rule': (rng) => {
    const o = rng.int(3, 15), two = rng.bool(), exact = two ? pHit(o, 47, 2) : o / 47, est = two ? 4 * o : 2 * o;
    return { prompt: ((_0, _1, _2) => tl(`${_0} outs, ${_1}. The quick rule estimates ${_2}%. What is the **exact** probability (in %)?`, `${_0} out, ${_1}. Hızlı kural %${_2} tahmin ediyor. **Kesin** olasılık nedir (% olarak)?`))(o, two ? tl('two cards to come (flop)', "iki kart gelecek (flop)") : tl('one card to come (turn from the flop)', "bir kart gelecek (flop'tan turn'e)"), est), answer: pctA(exact, 0.1),
      solution: [two ? tl(`Exact: $1 - \\frac{\\binom{${47 - o}}{2}}{\\binom{47}{2}}$`, `Kesin: $1 - \\frac{\\binom{${47 - o}}{2}}{\\binom{47}{2}}$`) : tl(`Exact: $${o}/47$`, `Kesin: $${o}/47$`), ((_0, _1, _2) => tl(`$= ${_0}$ vs estimate ${_1}% (error ${_2} pts).`, `$= ${_0}$, tahmin ise %${_1} (hata ${_2} puan).`))(pct(exact), est, (est - 100 * exact).toFixed(2))],
      rationale: tl('The rule of 4 (flop) and 2 (turn) is linear, but true probabilities bend: with many outs the ×4 rule overstates the chance (e.g. 15 outs → 60% vs ≈54%).', "4 (flop) ve 2 (turn) kuralı doğrusaldır, ama gerçek olasılıklar eğilir: çok sayıda out'ta ×4 kuralı şansı abartır (örn. 15 out → %60'a karşı ≈%54).") };
  },
  'pk-potodds': (rng) => {
    const pot = rng.pick([40, 60, 80, 100, 150, 200]), bet = rng.pick([10, 20, 30, 40, 50, 60, 80, 100]), o = rng.int(3, 15), p = o / 46;
    const need = potOddsEquity(pot, bet), call = p > need;
    return { prompt: tl(`One card (the river) to come. The pot holds **${pot}** and your opponent bets **${bet}**. You have **${o} outs** (46 unseen cards). Ignoring implied odds, should you call?`, `Gelecek tek kart (river). Potta **${pot}** var ve rakibin **${bet}** bahis yapıyor. **${o} out**'un var (46 görülmemiş kart). İma edilen oranları yok sayarak call etmeli misin?`),
      answer: { kind: 'choice', choices: ['Call', 'Fold'], correct: call ? 0 : 1 },
      solution: [((_0, _1, _2, _3, _4, _5, _6) => tl(`You risk ${_0} to win ${_1}: pot odds ${_2} to 1 → break-even equity $\\frac{${_3}}{${_4} + 2\\cdot ${_5}} = ${_6}$.`, `${_1} kazanmak için ${_0} riske atıyorsun: pot oranı ${_2}'e 1 → başa baş eşitlik $\\frac{${_3}}{${_4} + 2\\cdot ${_5}} = ${_6}$.`))(bet, pot + bet, ((pot + bet) / bet).toFixed(2), bet, pot, bet, pct(need)), ((_0, _1, _2) => tl(`Your chance: $${_0}/46 = ${_1}$ (odds ${_2} to 1).`, `Şansın: $${_0}/46 = ${_1}$ (oran ${_2}'e 1).`))(o, pct(p), oddsAgainst(p).toFixed(2)), `${call ? tl('Equity > required → call.', "Eşitlik > gereken → call.") : tl('Equity < required → fold.', "Eşitlik < gereken → fold.")}`],
      rationale: tl('Dittmar’s core comparison: money odds offered vs odds against improving. Call when the pot pays more than the odds against you.', "Dittmar'ın temel karşılaştırması: önerilen para oranı ile iyileşme aleyhindeki oran. Pot, sana karşı olan orandan fazla ödüyorsa call et.") };
  },
  'pk-ev': (rng) => {
    const pot = rng.pick([50, 100, 150, 200, 300]), bet = rng.pick([20, 25, 40, 50, 75, 100]), o = rng.int(4, 15), p = o / 46;
    const ev = p * (pot + bet) - (1 - p) * bet;
    return { prompt: tl(`One card to come. Pot ${pot}, opponent bets ${bet}. You have ${o} outs (46 unseen); if you hit you win the whole pot, if not you lose the call. What is the **expected value of calling**?`, `Gelecek tek kart. Pot ${pot}, rakip ${bet} bahis yapıyor. ${o} out'un var (46 görülmemiş); tutturursan potun hepsini kazanırsın, tutturamazsan call'u kaybedersin. **Call etmenin beklenen değeri** nedir?`), answer: num(ev, 0.05),
      solution: [((_0, _1) => tl(`P(hit) = ${_0}/46 = ${_1}.`, `P(tuttur) = ${_0}/46 = ${_1}.`))(o, f4(p)), `$EV = ${f4(p)}\\cdot(${pot} + ${bet}) - ${f4(1 - p)}\\cdot ${bet} = ${ev.toFixed(2)}$`],
      rationale: tl('Expectation, not the result of this hand, is what a decision controls. Positive-EV calls lose most of the time on draws, but make money over many repetitions.', "Bir kararın kontrol ettiği şey bu elin sonucu değil, beklentidir. Pozitif EV'li call'lar çekişlerde çoğu zaman kaybeder, ama birçok tekrarda para kazandırır.") };
  },
  'pk-runner': (rng) => {
    const L: [string, number, string][] = [
      [tl('You flop a **backdoor flush draw** (three of a suit including your two). Probability turn and river are both your suit?', "Flop'ta **backdoor flush çekişi** geldi (ikisi senin olmak üzere üç kart aynı renk). Turn ve river'ın ikisinin de senin renginden olma olasılığı?"), nCr(10, 2) / nCr(47, 2), '$\\binom{10}{2}/\\binom{47}{2}$'],
      [tl('You hold one card of a suit and the flop has two of it (three total). Probability of runner-runner flush?', "Elinde bir renkten bir kart var ve flop'ta o renkten iki kart var (toplam üç). Runner-runner flush olasılığı?"), nCr(10, 2) / nCr(47, 2), '$\\binom{10}{2}/\\binom{47}{2}$'],
      [tl('You have an **open three-straight** (three connected ranks between 3 and K, e.g. 8-9-T) after the flop. Probability the turn and river complete a straight (no other help)?', "Flop'tan sonra **açık üçlü kent** dizisi var (3 ile K arasında üç ardışık değer, örn. 8-9-T). Turn ve river'ın kenti tamamlama (başka yardım olmadan) olasılığı?"), 48 / nCr(47, 2), tl('3 rank pairs (e.g. 6-7, 7-J, J-Q) × 4 × 4 suits = 48 runouts; $48/\\binom{47}{2}$', "3 değer çifti (örn. 6-7, 7-J, J-Q) × 4 × 4 renk = 48 açılış; $48/\\binom{47}{2}$")],
    ];
    const [q, p, how] = rng.pick(L);
    return { prompt: q, answer: prob(p), solution: [tl(`Turn-river pairs: $\\binom{47}{2} = 1081$.`, "Turn-river çiftleri: $\\binom{47}{2} = 1081$."), ((_0, _1) => tl(`${how} $= ${_0}$ (≈ ${_1} to 1)`, `${how} $= ${_0}$ (≈ ${_1}'e 1)`))(f4(p), oddsAgainst(p).toFixed(0))],
      rationale: tl('Runner-runner draws need two specific cards in a row — individually weak (≈4%), but they add a little equity to a hand that has other reasons to continue.', "Runner-runner çekişleri art arda iki belirli kart ister — tek başına zayıf (≈%4), ama devam etmek için başka nedenleri olan bir ele biraz eşitlik ekler.") };
  },
  'pk-convert': (rng) => {
    if (rng.bool()) {
      const a = rng.pick([1.5, 2, 3, 3.25, 4, 4.75, 4.9, 5.9, 7.5, 10.75, 12, 16, 22, 220]), p = 1 / (a + 1);
      return { prompt: tl(`Dittmar quotes odds as WILLNOTs : WILLs. The odds against an event are **${a} : 1**. What is its probability?`, `Dittmar oranları OLMAYACAK : OLACAK diye verir. Bir olayın aleyhindeki oran **${a} : 1**. Olasılığı nedir?`), answer: prob(p),
        solution: [tl(`${a} : 1 means ${a} WILLNOTs for every 1 WILL, so ${a + 1} in total.`, `${a} : 1, her 1 OLACAK'a karşı ${a} OLMAYACAK demektir; toplam ${a + 1}.`), `$P = \\frac{1}{${a} + 1} = ${f4(p)}$`],
        rationale: tl('Odds and probability carry the same information. Odds against a:1 ↔ P = 1/(a+1); P ↔ odds (1−P)/P : 1.', "Oran ve olasılık aynı bilgiyi taşır. Aleyhte oran a:1 ↔ P = 1/(a+1); P ↔ oran (1−P)/P : 1.") };
    }
    const w = rng.int(1, 15), N = rng.pick([46, 47, 45, 44, 52]), o = (N - w) / w;
    return { prompt: tl(`${w} of ${N} unseen cards complete your hand. What are the **odds against** (x : 1)? Give x.`, `${N} görülmemiş karttan ${w} tanesi elini tamamlıyor. **Aleyhteki oran** (x : 1) nedir? x'i ver.`), answer: num(o, 0.02),
      solution: [tl(`WILLs ${w}, WILLNOTs ${N} − ${w} = ${N - w}.`, `OLACAK ${w}, OLMAYACAK ${N} − ${w} = ${N - w}.`), ((_0, _1, _2) => tl(`Odds $= ${_0} : ${_1} = ${_2} : 1$`, `Oran $= ${_0} : ${_1} = ${_2} : 1$`))(N - w, w, o.toFixed(2))],
      rationale: tl('Divide WILLNOTs by WILLs to reduce to “x to 1”. Compare it with the money odds (pot : call): call when the pot pays more than x to 1.', "\"x'e 1\"e indirmek için OLMAYACAK'ları OLACAK'lara böl. Bunu para oranıyla (pot : call) karşılaştır: pot x'e 1'den fazla ödüyorsa call et.") };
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
      [tl('How many different 4-card Omaha starting hands are there?', "Kaç farklı 4 kartlık Omaha başlangıç eli vardır?"), nCr(52, 4)],
      [tl('How many two-card combinations can be formed from one 4-card Omaha hand?', "Tek bir 4 kartlık Omaha elinden kaç iki kartlık kombinasyon oluşturulabilir?"), nCr(4, 2)],
      [tl('Probability that a 4-card Omaha hand contains **at least one ace**?', "4 kartlık bir Omaha elinde **en az bir as** olma olasılığı?"), 1 - nCr(48, 4) / nCr(52, 4)],
      [tl('Probability that a 4-card hand contains **both an ace and a deuce** (at least one of each)?', "4 kartlık bir elde **hem as hem ikili** (her birinden en az bir) olma olasılığı?"), 1 - 2 * nCr(48, 4) / nCr(52, 4) + nCr(44, 4) / nCr(52, 4)],
    ];
    const [q, v] = rng.pick(L);
    return { prompt: q, answer: v > 1 ? num(v, 0.5) : prob(v),
      solution: [v > 1 ? `$= ${v.toLocaleString('en-US')}$` : ((_0) => tl(`Use complements / inclusion–exclusion over $\\binom{52}{4} = 270{,}725$ hands: $= ${_0}$`, `$\\binom{52}{4} = 270{,}725$ el üzerinde tümleyen / içerme–dışlama kullan: $= ${_0}$`))(f4(v))],
      rationale: tl('In Omaha you must use exactly two hole cards and three board cards, so a hand is really its six two-card combinations — which is why hand values run closer together than in Hold’em, and why A-2 is so valuable for the low half.', "Omaha'da tam iki el kartı ve üç board kartı kullanmak zorundasın, yani bir el aslında altı iki kartlık kombinasyonudur — el değerlerinin Hold'em'den daha yakın olması ve A-2'nin low yarısı için bu kadar değerli olması bu yüzden.") };
  },
  'om-outs': (rng) => {
    const o = rng.int(3, 20), turn = rng.bool(), p = turn ? o / 45 : pHit(o, 45, 2);
    return { prompt: tl(`Omaha: after the flop you have **${o} outs** (you hold 4 cards, so 45 are unseen). Probability of hitting ${turn ? tl('on the **turn**', "**turn**'de") : tl('**by the river**', "**river'a kadar**")}?`, `Omaha: flop'tan sonra **${o} out**'un var (elinde 4 kart var, yani 45 görülmemiş). ${turn ? tl('on the **turn**', "**turn**'de") : tl('**by the river**', "**river'a kadar**")} tutturma olasılığı?`), answer: prob(p),
      solution: [tl('Unseen: 52 − 4 − 3 = 45.', "Görülmemiş: 52 − 4 − 3 = 45."), turn ? `$P = ${o}/45 = ${f4(p)}$` : `$1 - \\frac{${45 - o}}{45}\\cdot\\frac{${44 - o}}{44} = ${f4(p)}$`],
      rationale: tl('Omaha draws often have many more outs than Hold’em ones (wraps can have 13–20), but the nut matters more: a non-nut flush is frequently beaten.', "Omaha çekişlerinin out'u çoğu zaman Hold'em'dekinden çok daha fazladır (wrap'ler 13–20 olabilir), ama nut daha önemlidir: nut olmayan bir flush sıkça yenilir.") };
  },
};

/** Turkish names for the hands, targets and rounds of Dittmar's consolidated tables (app translation). */
const TABLE_TR: Record<string, string> = {
  "Any pair": "Herhangi bir çift",
  "A specific pair (e.g. AA)": "Belirli bir çift (örn. AA)",
  "Jacks or better pair": "J ya da daha iyi çift",
  "22 through TT": "22'den TT'ye",
  "Suited connectors (45 to TJ)": "Aynı renk ardışık (45'ten TJ'ye)",
  "Suited ace": "Aynı renk as",
  "Any two suited": "Aynı renk herhangi iki kart",
  "Any AK": "Herhangi bir AK",
  "AK suited": "Aynı renk AK",
  "Two unpaired big cards (J+)": "Çiftsiz iki büyük kart (J+)",
  "Any ace": "Herhangi bir as",
  "Pocket pair": "Cep çifti",
  "set only": "yalnızca set",
  "set or full house": "set ya da full house",
  "full house": "full house",
  "quads": "kare",
  "set or better": "set ya da daha iyisi",
  "two pair": "iki çift",
  "Suited connectors": "Aynı renk ardışık kartlar",
  "flush draw": "flush çekişi",
  "flush": "flush",
  "straight draw": "kent çekişi",
  "straight": "kent",
  "Two unpaired cards": "Çiftsiz iki kart",
  "pair either hole card": "el kartlarından birine çift",
  "pair both hole cards": "iki el kartına da çift",
  "a set of either": "ikisinden birine set",
  "Two cards to a royal": "Royal için iki kart",
  "royal flush": "royal flush",
  "Pair": "Çift",
  "set": "set",
  "Four-flush": "Dört kartlık flush",
  "Open-ended straight draw": "Açık uçlu kent çekişi",
  "Gutshot": "Gutshot",
  "Open-ender + four-flush": "Açık uçlu + dört kartlık flush",
  "straight or flush": "kent ya da flush",
  "Two pair": "İki çift",
  "Set": "Set",
  "full house or better": "full house ya da daha iyisi",
  "One pair": "Tek çift",
  "Open three-straight": "Açık üçlü kent dizisi",
  "One-gap three-straight": "Bir boşluklu üçlü kent dizisi",
  "Backdoor flush draw": "Backdoor flush çekişi",
  "Four-flush + open-ender": "Dört kartlık flush + açık uçlu",
  "AAxx (exactly two aces)": "AAxx (tam iki as)",
  "nut low draw": "nut low çekişi",
  "nut low": "nut low",
  "wheel": "wheel",
  "Low draw": "Low çekişi",
  "low": "low",
  "Low draw with a backup low card": "Yedek low kartıyla low çekişi",
  "Flush draw": "Flush çekişi",
  "full house or quads": "full house ya da kare",
  "Backdoor low draw": "Backdoor low çekişi",
  "AA23 double suited": "AA23 çift renkli",
  "starting hand": "başlangıç eli",
  "flop": "flop",
  "turn": "turn",
  "turn + river": "turn + river",
  "runner-runner": "runner-runner",
  "river": "river",
};
const tt = (s: string) => tl(s, TABLE_TR[s] ?? s);
/** 29 Dec 2026: the same names for the odds table on the Calculators page */
export const tableText = tt;

function tableQ(rng: Rng, game: 'holdem' | 'omaha'): Omit<GQ, 'id' | 'topic' | 'level'> {
  const rows = DITTMAR_TABLES.filter((r) => r.game === game);
  const r = rng.pick(rows);
  const pool = rows.filter((x) => x.odds !== r.odds).map((x) => x.odds);
  const when: Record<string, string> = { 'starting hand': tl('being dealt', "ilk dağıtımda gelmesi"), flop: tl('flopping', "flop'ta yapma"), turn: tl('making on the turn', "turn'de yapma"), 'turn + river': tl('making by the river (two cards to come)', "river'a kadar yapma (iki kart gelecek)"), 'runner-runner': tl('making runner-runner', "runner-runner yapma"), river: tl('making on the river', "river'da yapma") };
  const what = r.target === 'dealt' ? tl(`being dealt **${r.hand}**`, `**${tt(r.hand)}** gelmesi`) : tl(`**${r.hand}** ${when[r.round]} **${r.target}**`, `**${tt(r.hand)}** ile ${when[r.round]}: **${tt(r.target)}**`);
  return { prompt: tl(`${game === 'omaha' ? 'Omaha Hi-Lo' : 'Texas Hold’em'} — from Dittmar’s consolidated tables: what are the odds against ${what}?`, `${game === 'omaha' ? 'Omaha Hi-Lo' : 'Texas Hold’em'} — Dittmar'ın birleşik tablolarından: ${what} aleyhindeki oran nedir?`), answer: choice(rng, r.odds, pool),
    solution: [tl(`Dittmar’s table (${r.round}): **${r.odds}** against.`, `Dittmar'ın tablosu (${tt(r.round)}): aleyhte **${r.odds}**.`), ((_0) => tl(`As a probability: $\\approx ${_0}$.`, `Olasılık olarak: $\\approx ${_0}$.`))(f4(1 / (1 + Number(r.odds.split(':')[0].replace(/,/g, '').trim()))))],
    rationale: tl('These are the reference numbers a player should know by heart; each is WILLNOTs : WILLs from a count of unseen cards (47 after the Hold’em flop, 46 on the turn; 45 / 44 in Omaha).', "Bunlar bir oyuncunun ezbere bilmesi gereken referans sayılardır; her biri görülmemiş kartların sayımından OLMAYACAK : OLACAK'tır (Hold'em'de flop'tan sonra 47, turn'de 46; Omaha'da 45 / 44).") };
}

/** One worked row from Dittmar ch. 3 / ch. 5: count → WILLNOTs → odds → probability. */
function workedQ(rng: Rng, game: 'holdem' | 'omaha'): Omit<GQ, 'id' | 'topic' | 'level'> {
  const r = rng.pick(DITTMAR_WORKED.filter((x) => x.game === game));
  const nots = r.total - r.wills;
  const odds = nots / r.wills;
  const fmt = (x: number) => x.toLocaleString('en-US');
  const setup = ((_0, _1, _2, _3, _4, _5, _6) => tl(`${_0}: you hold **${_1}** and want **${_2}** ${_3}. Total Possibilities $= ${_4}$, WILLs $= ${_5}$ (${_6}).`, `${_0}: elinde **${_1}** var ve **${_2}** istiyorsun ${_3}. Toplam Olasılık $= ${_4}$, OLACAK $= ${_5}$ (${_6}).`))(game === 'omaha' ? 'Omaha Hi-Lo' : 'Texas Hold’em', r.hand, r.target, STAGE_TEXT[r.stage], fmt(r.total), fmt(r.wills), r.how);
  const kind = rng.int(0, 2);
  const prompt = kind === 0 ? tl(`${setup} How many WILLNOTs?`, `${setup} Kaç OLMAYACAK var?`) : kind === 1 ? tl(`${setup} What are the odds against, as x : 1? Enter x.`, `${setup} x : 1 olarak aleyhteki oran nedir? x'i gir.`) : tl(`${setup} What is the probability, in %?`, `${setup} Olasılık % olarak nedir?`);
  const answer: GAnswer = kind === 0 ? num(nots, 0) : kind === 1 ? num(odds, Math.max(0.01, odds * 0.01)) : { kind: 'num', value: (100 * r.wills) / r.total, tol: Math.max(0.01, (100 * r.wills) / r.total * 0.01), unit: '%', asPct: true };
  return {
    prompt,
    answer,
    solution: [
      ((_0, _1, _2) => tl(`WILLNOTs $= ${_0} - ${_1} = ${_2}$`, `OLMAYACAK $= ${_0} - ${_1} = ${_2}$`))(fmt(r.total), fmt(r.wills), fmt(nots)),
      ((_0, _1, _2, _3) => tl(`Odds $= \\text{WILLNOTs} : \\text{WILLs} = ${_0} : ${_1} = ${_2} : 1$ (book: ${_3})`, `Oran $= \\text{OLMAYACAK} : \\text{OLACAK} = ${_0} : ${_1} = ${_2} : 1$ (kitap: ${_3})`))(fmt(nots), fmt(r.wills), odds < 10 ? odds.toFixed(2) : odds.toFixed(1), r.book),
      ((_0, _1, _2) => tl(`Probability $= \\frac{${_0}}{${_1}} \\times 100 = ${_2}\\%$`, `Olasılık $= \\frac{${_0}}{${_1}} \\times 100 = ${_2}\\%$`))(fmt(r.wills), fmt(r.total), ((100 * r.wills) / r.total).toFixed(r.wills / r.total < 0.01 ? 4 : 2)),
      ...(r.note ? [tl(`**Book note:** ${r.note}`, `**Kitap notu:** ${r.note}`)] : []),
    ],
    rationale: tl('Dittmar’s method: define the sets (all possible cards or card combinations, and the ones that WILL make the hand), take the difference, and reduce WILLNOTs : WILLs to x : 1.', "Dittmar'ın yöntemi: kümeleri tanımla (olası tüm kartlar ya da kart kombinasyonları ve eli YAPACAK olanlar), farkı al ve OLMAYACAK : OLACAK'ı x : 1'e indir."),
  };
}

/** Wrap bare \\frac / \\binom that sit outside $…$ so Markdown renders them as math. */
function texify(s: string): string {
  const parts = s.split(/(?<!\\)\$/);
  return parts.map((seg, i) => (i % 2 === 0 ? seg.replace(/\\(frac|binom)\{[^{}]*\}\{[^{}]*\}/g, (m) => `$${m}$`) : seg)).join('$');
}

function exQ(rng: Rng, g: BookEx['group']) {
  const e = rng.pick(BOLLMAN_EX.filter((x) => x.group === g));
  return { prompt: tl(`**Bollman, Exercise ${e.n}.** ${e.prompt}`, `**Bollman, Alıştırma ${e.n}.** ${e.prompt}`), answer: e.answer as GAnswer, solution: [...e.solution, ((_0) => tl(`Book answer: **${_0}**.`, `Kitabın cevabı: **${_0}**.`))(typeof e.book === 'number' ? (e.answer.kind === 'num' && e.answer.asPct ? `${e.book}%` : e.book) : e.book)], rationale: e.rationale };
}

// ───────────────────────── extra question types (Dec 2026) ─────────────────────────
// More variety for the topics that repeated most. Used only for seeds ≥ V2_SEED (new practice, tests and
// reviews), so every question already saved in history, tests or the Mistake Notebook rebuilds exactly as before.
export const V2_SEED = 2_000_000_000;

type Ev2 = { en: string; tr: string; f: (a: number, b: number) => boolean };
const diceEvents = (): Ev2[] => [
  { en: 'the total is even', tr: 'toplam çift', f: (a, b) => (a + b) % 2 === 0 },
  { en: 'the total is at least 9', tr: 'toplam en az 9', f: (a, b) => a + b >= 9 },
  { en: 'a double is rolled', tr: 'iki zar aynı sayıyı gösterir', f: (a, b) => a === b },
  { en: 'at least one die shows a 6', tr: 'en az bir zar 6 gösterir', f: (a, b) => a === 6 || b === 6 },
  { en: 'the total is 7', tr: 'toplam 7', f: (a, b) => a + b === 7 },
  { en: 'both dice are odd', tr: 'iki zar da tek', f: (a, b) => a % 2 === 1 && b % 2 === 1 },
  { en: 'the total is at most 5', tr: 'toplam en fazla 5', f: (a, b) => a + b <= 5 },
  { en: 'the dice differ by exactly 1', tr: 'zarların farkı tam 1', f: (a, b) => Math.abs(a - b) === 1 },
];
const countDice = (f: (a: number, b: number) => boolean) => { let n = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (f(a, b)) n++; return n; };
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
type RlEv = { en: string; tr: string; f: (n: number) => boolean };
const wheelEvents = (): RlEv[] => [
  { en: 'red', tr: 'kırmızı', f: (n) => RED.has(n) }, { en: 'black', tr: 'siyah', f: (n) => !RED.has(n) },
  { en: 'odd', tr: 'tek', f: (n) => n % 2 === 1 }, { en: 'even', tr: 'çift', f: (n) => n % 2 === 0 },
  { en: 'low (1–18)', tr: 'düşük (1–18)', f: (n) => n <= 18 }, { en: 'high (19–36)', tr: 'yüksek (19–36)', f: (n) => n >= 19 },
  { en: 'in the first dozen (1–12)', tr: 'ilk düzinede (1–12)', f: (n) => n <= 12 }, { en: 'in the first column (1, 4, …, 34)', tr: 'ilk sütunda (1, 4, …, 34)', f: (n) => n % 3 === 1 },
];
const countWheel = (f: (n: number) => boolean) => { let k = 0; for (let n = 1; n <= 36; n++) if (f(n)) k++; return k; };
const nfT = (x: number) => nf(x).replace(/,/g, '{,}');
const FIB = (() => { const F = [0, 1, 1]; for (let i = 3; i < 40; i++) F[i] = F[i - 1] + F[i - 2]; return F; })();
const wheelName = (z: number) => (z === 1 ? tl('single-zero (37 pockets)', 'tek sıfırlı (37 cep)') : tl('double-zero (38 pockets)', 'çift sıfırlı (38 cep)'));

const EXTRA: Partial<Record<GTopic, Gen[]>> = {
  addition: [
    (rng) => {
      const [A, B] = rng.sample(diceEvents(), 2), nA = countDice(A.f), nB = countDice(B.f), nAB = countDice((a, b) => A.f(a, b) && B.f(a, b)), k = nA + nB - nAB;
      return { prompt: tl(`Two dice are rolled. What is the probability that **${A.en}** or **${B.en}** (or both)?`, `İki zar atılıyor. **${A.tr}** ya da **${B.tr}** (ya da ikisi birden) olma olasılığı nedir?`), answer: prob(k / 36),
        solution: [tl(`Count on the 36-square grid: A = ${nA}, B = ${nB}, both = ${nAB}.`, `36 karelik tabloda say: A = ${nA}, B = ${nB}, ikisi birden = ${nAB}.`), `$P(A\\cup B) = \\frac{${nA} + ${nB} - ${nAB}}{36} = ${frac(k, 36)} \\approx ${f4(k / 36)}$`],
        rationale: tl('Inclusion–exclusion: squares in both events would be counted twice, so subtract them once.', 'İçerme–dışlama: iki olayda da olan kareler iki kez sayılır, bu yüzden bir kez çıkarılır.') };
    },
    (rng) => {
      const z = rng.pick([1, 2]), N = 36 + z, [A, B] = rng.sample(wheelEvents(), 2), nA = countWheel(A.f), nB = countWheel(B.f), nAB = countWheel((n) => A.f(n) && B.f(n)), k = nA + nB - nAB;
      return { prompt: tl(`On a ${wheelName(z)} wheel, what is the probability that the ball lands on a number that is **${A.en}** or **${B.en}**? (Zeros are neither.)`, `${wheelName(z)} çarkta topun **${A.tr}** ya da **${B.tr}** bir sayıya düşme olasılığı nedir? (Sıfırlar hiçbiri değildir.)`), answer: prob(k / N),
        solution: [tl(`${A.en}: ${nA}, ${B.en}: ${nB}, both: ${nAB} numbers.`, `${A.tr}: ${nA}, ${B.tr}: ${nB}, ikisi birden: ${nAB} sayı.`), `$P = \\frac{${nA} + ${nB} - ${nAB}}{${N}} = ${frac(k, N)} \\approx ${f4(k / N)}$`],
        rationale: tl('Count the overlap once. The zeros belong to no outside bet, which is where the house edge comes from.', 'Kesişimi bir kez say. Sıfırlar hiçbir dış bahse ait değildir; kasa avantajı buradan gelir.') };
    },
  ],
  conditional: [
    (rng) => {
      let A: Ev2, B: Ev2, nB = 0, nAB = 0;
      do { [A, B] = rng.sample(diceEvents(), 2); nB = countDice(B.f); nAB = countDice((a, b) => A.f(a, b) && B.f(a, b)); } while (nB === 0);
      return { prompt: tl(`Two dice are rolled and you are told that **${B.en}**. What is the probability that **${A.en}**?`, `İki zar atılıyor ve **${B.tr}** olduğu söyleniyor. **${A.tr}** olma olasılığı nedir?`), answer: prob(nAB / nB),
        solution: [tl(`Keep only the ${nB} squares where ${B.en}.`, `Yalnızca ${B.tr} olan ${nB} kareyi tut.`), tl(`Of those, ${nAB} also have ${A.en}.`, `Bunların ${nAB} tanesinde ${A.tr} da var.`), `$P(A\\mid B) = \\frac{${nAB}}{${nB}}${nAB ? ` = ${frac(nAB, nB)} \\approx ${f4(nAB / nB)}` : ' = 0'}$`],
        rationale: tl('Given information shrinks the sample space: divide by the outcomes still possible, not by 36.', 'Verilen bilgi örnek uzayı daraltır: 36\'ya değil, hâlâ mümkün olan sonuçlara böl.') };
    },
    (rng) => {
      let A: RlEv, B: RlEv, nB = 0, nAB = 0;
      do { [A, B] = rng.sample(wheelEvents(), 2); nB = countWheel(B.f); nAB = countWheel((n) => A.f(n) && B.f(n)); } while (nB === 0);
      return { prompt: tl(`The roulette ball landed on a number that is **${B.en}**. What is the probability that the number is also **${A.en}**?`, `Rulet topu **${B.tr}** bir sayıya düştü. Sayının aynı zamanda **${A.tr}** olma olasılığı nedir?`), answer: prob(nAB / nB),
        solution: [tl(`${B.en} numbers: ${nB}. Of those, ${A.en}: ${nAB}.`, `${B.tr} sayılar: ${nB}. Bunlardan ${A.tr} olanlar: ${nAB}.`), `$P = \\frac{${nAB}}{${nB}}${nAB ? ` \\approx ${f4(nAB / nB)}` : ''}$`],
        rationale: tl('Once you know which group the number is in, the zeros and every number outside the group no longer count.', 'Sayının hangi grupta olduğunu bilince sıfırlar ve grubun dışındaki sayılar artık sayılmaz.') };
    },
  ],
  'cards-draw': [
    (rng) => {
      const n = rng.int(2, 6), k = nCr(4, 1) * nCr(48, n - 1), tot = nCr(52, n), p = k / tot;
      return { prompt: tl(`You are dealt **${n}** cards. What is the probability of **exactly one ace**?`, `**${n}** kart dağıtılıyor. **Tam bir as** gelme olasılığı nedir?`), answer: prob(p),
        solution: [tl(`Choose the ace: $\\binom41 = 4$. Choose the other ${n - 1} from the 48 non-aces: $\\binom{48}{${n - 1}} = ${nfT(nCr(48, n - 1))}$.`, `Ası seç: $\\binom41 = 4$. Diğer ${n - 1} kartı 48 as olmayandan seç: $\\binom{48}{${n - 1}} = ${nfT(nCr(48, n - 1))}$.`), `$P = \\frac{${nfT(k)}}{${nfT(tot)}} \\approx ${f4(p)}$`],
        rationale: tl('Hypergeometric count: (ways to pick the wanted cards) × (ways to pick the rest), over all hands.', 'Hipergeometrik sayım: (istenen kartları seçme yolları) × (kalanları seçme yolları), bölü tüm eller.') };
    },
    (rng) => {
      const n = rng.int(2, 5), p = nCr(40, n) / nCr(52, n);
      return { prompt: tl(`You are dealt **${n}** cards. What is the probability that **none** of them is a face card (J, Q, K)?`, `**${n}** kart dağıtılıyor. Hiçbirinin resimli kart (J, Q, K) **olmama** olasılığı nedir?`), answer: prob(p),
        solution: [tl('Non-face cards: 52 − 12 = 40.', 'Resimli olmayan kartlar: 52 − 12 = 40.'), `$P = \\binom{40}{${n}}/\\binom{52}{${n}} = ${nfT(nCr(40, n))}/${nfT(nCr(52, n))} \\approx ${f4(p)}$`],
        rationale: tl('“None of them” means every card comes from the allowed pile.', '"Hiçbiri" demek, her kartın izin verilen gruptan gelmesi demektir.') };
    },
    () => {
      const p = 12 / 51;
      return { prompt: tl('Two cards are dealt. What is the probability that they are of the **same suit**?', 'İki kart dağıtılıyor. **Aynı renkten** olma olasılıkları nedir?'), answer: prob(p),
        solution: [tl('The first card can be anything. 12 of the remaining 51 cards share its suit.', 'İlk kart herhangi biri olabilir. Kalan 51 kartın 12\'si onunla aynı renktedir.'), `$P = \\frac{12}{51} = ${frac(12, 51)} \\approx ${f4(p)}$`],
        rationale: tl('Fix the first card and ask only about the second — often the fastest route.', 'İlk kartı sabitle ve yalnızca ikincisini sor — çoğu zaman en hızlı yol.') };
    },
  ],
  ev: [
    (rng) => {
      const m = rng.pick([1, 2, 3, 5]), c = rng.pick([3, 4, 5, 8, 10, 12, 15, 20]), e = m * 3.5 - c;
      return { prompt: tl(`You pay **${c}** to roll one die and receive **${m} ×** the number rolled. What is your expected profit per game?`, `Bir zar atmak için **${c}** ödüyorsun ve gelen sayının **${m} katını** alıyorsun. Oyun başına beklenen kârın nedir?`), answer: num(e, 0.01),
        solution: [tl('Average face: $(1+2+\\dots+6)/6 = 3.5$.', 'Ortalama yüz: $(1+2+\\dots+6)/6 = 3.5$.'), `$E = ${m} \\times 3.5 - ${c} = ${e}$`],
        rationale: tl('Expected value is linear: scale the average outcome, then subtract the cost.', 'Beklenen değer doğrusaldır: ortalama sonucu ölçekle, sonra maliyeti çıkar.') };
    },
    (rng) => {
      const N = rng.pick([10, 20, 25, 40]), k1 = 1, k2 = rng.int(2, Math.floor(N / 4)), big = rng.pick([5, 8, 10, 15]), small = rng.pick([1, 2, 3]), cost = rng.pick([1, 2]);
      const e = (k1 * big + k2 * small) / N - cost;
      return { prompt: tl(`A prize wheel has **${N}** equal slots: 1 pays **${big}**, ${k2} pay **${small}**, the rest pay nothing. A spin costs **${cost}**. Expected profit per spin?`, `Bir ödül çarkında **${N}** eşit dilim var: 1 tanesi **${big}**, ${k2} tanesi **${small}** öder, kalanlar hiçbir şey ödemez. Bir çevirme **${cost}**. Çevirme başına beklenen kâr?`), answer: num(e, 0.01),
        solution: [`$E[\\text{${tl('prize', 'ödül')}}] = \\frac{1\\cdot ${big} + ${k2}\\cdot ${small}}{${N}} = ${f4((big + k2 * small) / N)}$`, `$E = ${f4((big + k2 * small) / N)} - ${cost} = ${f4(e)}$`],
        rationale: tl('Weight each prize by its probability and add; the cost is paid on every spin.', 'Her ödülü olasılığıyla ağırlıklandır ve topla; maliyet her çevirmede ödenir.') };
    },
  ],
  binomial: [
    (rng) => {
      const [name, p, ptex] = rng.pick([[tl('red on a single-zero wheel', 'tek sıfırlı çarkta kırmızı'), 18 / 37, '18/37'], [tl('one number on a single-zero wheel', 'tek sıfırlı çarkta tek sayı'), 1 / 37, '1/37'], [tl('a 6 with one die', 'tek zarda 6'), 1 / 6, '1/6'], [tl('a natural in blackjack (infinite deck)', 'blackjack\'te natural (sonsuz deste)'), 8 / 169, '8/169']] as [string, number, string][]);
      const n = rng.int(3, 20), P = 1 - (1 - p) ** n;
      return { prompt: tl(`The chance of **${name}** is ${ptex} per try. Over **${n}** independent tries, what is the probability of **at least one** success?`, `**${name}** olasılığı deneme başına ${ptex}. **${n}** bağımsız denemede **en az bir** başarı olasılığı nedir?`), answer: prob(P),
        solution: [tl(`P(no success) $= (1 - ${ptex})^{${n}} = ${f4((1 - p) ** n)}$`, `P(hiç başarı yok) $= (1 - ${ptex})^{${n}} = ${f4((1 - p) ** n)}$`), `$P = 1 - ${f4((1 - p) ** n)} = ${f4(P)}$`],
        rationale: tl('“At least one” is easiest through its complement, “none at all”.', '"En az bir" en kolay tümleyeniyle, "hiç yok" ile hesaplanır.') };
    },
    (rng) => {
      const n = rng.pick([36, 38, 50, 100, 200]), p = 18 / 38, sd = Math.sqrt(n * p * (1 - p));
      return { prompt: tl(`You bet on red **${n}** times on a double-zero wheel (p = 18/38). What is the **standard deviation** of the number of wins?`, `Çift sıfırlı çarkta kırmızıya **${n}** kez oynuyorsun (p = 18/38). Kazanç sayısının **standart sapması** nedir?`), answer: num(sd, 0.02),
        solution: [`$\\sigma = \\sqrt{np(1-p)} = \\sqrt{${n} \\cdot \\tfrac{18}{38} \\cdot \\tfrac{20}{38}} = ${sd.toFixed(3)}$`, tl(`Mean: $np = ${(n * p).toFixed(2)}$ wins.`, `Ortalama: $np = ${(n * p).toFixed(2)}$ kazanç.`)],
        rationale: tl('Short-run swings are of order $\\sqrt{n}$, while the expected loss grows like $n$ — why the edge wins in the long run.', 'Kısa vadeli dalgalanmalar $\\sqrt{n}$ mertebesindedir, beklenen kayıp ise $n$ gibi büyür — avantajın uzun vadede kazanmasının sebebi.') };
    },
  ],
  fallacy: [
    (rng) => {
      const n = rng.pick([5, 6, 8]), streak = 'H'.repeat(n), mix = Array.from({ length: n }, (_, i) => (i % 3 === 1 || i === n - 1 ? 'T' : 'H')).join('');
      const c = tl('They are equally likely', 'Eşit olasılıklılar');
      return { prompt: tl(`A fair coin is tossed ${n} times. Which exact sequence is more likely: **${streak}** or **${mix}**?`, `Adil bir para ${n} kez atılıyor. Hangi kesin dizi daha olası: **${streak}** mi **${mix}** mi?`),
        answer: choice(rng, c, [streak, mix, tl('It depends on the previous tosses', 'Önceki atışlara bağlı')]),
        solution: [tl(`Every exact sequence of ${n} tosses has probability $(1/2)^{${n}} = 1/${2 ** n}$.`, `${n} atışın her kesin dizisinin olasılığı $(1/2)^{${n}} = 1/${2 ** n}$.`)],
        rationale: tl('A streak “looks” less random, but each specific sequence is equally rare. What is more likely is the *category* “some mix of H and T”.', 'Bir seri daha az rastgele "görünür", ama her belirli dizi aynı derecede nadirdir. Daha olası olan, "H ve T karışımı" *kategorisidir*.') };
    },
    (rng) => {
      const k = rng.int(6, 9), n = rng.int(k + 1, k + 3);
      return { prompt: tl(`A fair coin came up heads in **${k} of the last ${n}** tosses. What is the probability that the next toss is heads?`, `Adil bir para son **${n}** atışın **${k}** tanesinde yazı geldi. Sonraki atışın yazı olma olasılığı nedir?`), answer: prob(0.5),
        solution: [tl('The coin is fair and tosses are independent.', 'Para adil ve atışlar bağımsız.'), '$P = \\frac12$'],
        rationale: tl('Past tosses do not change a fair coin. (If the coin might be biased, that is a different question: estimate the bias, do not expect a correction.)', 'Geçmiş atışlar adil bir parayı değiştirmez. (Para hileli olabilirse başka bir soru olur: hileyi tahmin et, bir düzeltme bekleme.)') };
    },
  ],
  fibonacci: [
    (rng) => {
      const n = rng.int(3, 14), nb = FIB[n + 2];
      return { prompt: tl(`Fibonacci progression 1, 2, 3, 5, 8, … (one step up after each loss). After **${n}** straight losses, how large is the **next** bet?`, `Fibonacci ilerlemesi 1, 2, 3, 5, 8, … (her kayıptan sonra bir adım yukarı). Art arda **${n}** kayıptan sonra **sıradaki** bahis ne kadar?`), answer: num(nb, 0.01),
        solution: [tl(`Bets so far: ${FIB.slice(2, n + 2).join(', ')}.`, `Şimdiye kadarki bahisler: ${FIB.slice(2, n + 2).join(', ')}.`), tl(`Next: $F_{${n + 2}} = ${nb}$ units.`, `Sıradaki: $F_{${n + 2}} = ${nb}$ birim.`)],
        rationale: tl('Each bet is the sum of the two before it, so it grows by about φ ≈ 1.618 per loss.', 'Her bahis kendinden önceki ikisinin toplamıdır; her kayıpta yaklaşık φ ≈ 1.618 kat büyür.') };
    },
    (rng) => {
      const L = rng.pick([50, 100, 200, 500, 1000]); let n = 1; while (FIB[n + 2] <= L) n++;
      let m = 0; while (2 ** m <= L) m++;
      return { prompt: tl(`Table maximum **${L}** units, Fibonacci progression from 1 unit. After how many straight losses does the next required bet **exceed** the maximum?`, `Masa üst sınırı **${L}** birim, 1 birimden Fibonacci ilerlemesi. Art arda kaç kayıptan sonra sıradaki gereken bahis üst sınırı **aşar**?`), answer: num(n, 0.01),
        solution: [tl(`Next bet after $n$ losses is $F_{n+2}$: ${FIB.slice(3, n + 3).join(', ')}.`, `$n$ kayıptan sonraki bahis $F_{n+2}$: ${FIB.slice(3, n + 3).join(', ')}.`), tl(`First above ${L}: $F_{${n + 2}} = ${FIB[n + 2]}$ → n = ${n}. (A martingale would hit it after ${m} losses.)`, `${L}'in ilk üstündeki: $F_{${n + 2}} = ${FIB[n + 2]}$ → n = ${n}. (Martingale ${m} kayıpta ulaşırdı.)`)],
        rationale: tl('The slower growth only delays the limit; it does not change the expected loss of each bet.', 'Daha yavaş büyüme yalnızca sınırı geciktirir; her bahsin beklenen kaybını değiştirmez.') };
    },
  ],
  'rl-zeros': [
    (rng) => {
      const z = rng.int(1, 3), n = rng.pick([100, 200, 500, 1000]), B = rng.pick([1, 5, 10, 25]), loss = (n * B * z) / (36 + z);
      return { prompt: tl(`A wheel has 1–36 and **${z}** zero(s). You make **${n}** single-number bets of **${B}** each (35 to 1). What is your expected total loss?`, `Bir çarkta 1–36 ve **${z}** sıfır var. Her biri **${B}** olan **${n}** tek sayı bahsi yapıyorsun (35'e 1). Beklenen toplam kaybın nedir?`), answer: num(loss, 0.05),
        solution: [`HA $= \\frac{${z}}{${36 + z}} = ${pct(z / (36 + z))}$`, tl(`Expected loss $= ${n} \\times ${B} \\times \\frac{${z}}{${36 + z}} = ${loss.toFixed(2)}$`, `Beklenen kayıp $= ${n} \\times ${B} \\times \\frac{${z}}{${36 + z}} = ${loss.toFixed(2)}$`)],
        rationale: tl('Expected loss = (total amount bet) × (house advantage). The number of spins does not change the percentage, only the amount.', 'Beklenen kayıp = (toplam yatırılan) × (kasa avantajı). Spin sayısı yüzdeyi değiştirmez, yalnızca tutarı.') };
    },
    (rng) => {
      const z = rng.pick([1, 2]), k = rng.int(5, 40), p = 1 - (36 / (36 + z)) ** k;
      return { prompt: tl(`On a ${wheelName(z)} wheel, what is the probability that **a zero comes up at least once** in **${k}** spins?`, `${wheelName(z)} çarkta **${k}** spinde **en az bir kez sıfır gelme** olasılığı nedir?`), answer: prob(p),
        solution: [tl(`No zero on one spin: $\\frac{36}{${36 + z}}$.`, `Tek spinde sıfır gelmemesi: $\\frac{36}{${36 + z}}$.`), `$P = 1 - \\left(\\frac{36}{${36 + z}}\\right)^{${k}} = ${f4(p)}$`],
        rationale: tl('Complement rule over independent spins.', 'Bağımsız spinlerde tümleyen kuralı.') };
    },
  ],
  'rl-partage': [
    (rng) => {
      const n = rng.pick([100, 200, 400, 1000]), B = rng.pick([5, 10, 20, 50]), loss = (n * B) / 74;
      return { prompt: tl(`Single-zero roulette with **la partage**. You make **${n}** even-money bets of **${B}**. What is the expected total loss?`, `**La partage** kurallı tek sıfırlı rulet. **${B}** tutarında **${n}** eşit para bahsi yapıyorsun. Beklenen toplam kayıp nedir?`), answer: num(loss, 0.05),
        solution: [tl('HA with la partage: $\\frac{1}{74} \\approx 1.35\\%$.', 'La partage ile KA: $\\frac{1}{74} \\approx \\%1.35$.'), `$${n} \\times ${B} / 74 = ${loss.toFixed(2)}$`],
        rationale: tl('Halving the zero loss halves the expected loss compared with 1/37.', 'Sıfır kaybını yarıya indirmek, 1/37\'ye göre beklenen kaybı yarıya indirir.') };
    },
    (rng) => {
      const c = tl('An even-money bet (red/black etc.)', 'Eşit para bahsi (kırmızı/siyah vb.)');
      return { prompt: tl('On a single-zero wheel with **la partage**, which bet has the **lowest** house advantage?', '**La partage** kurallı tek sıfırlı çarkta hangi bahsin kasa avantajı **en düşüktür**?'),
        answer: choice(rng, c, [tl('A single number (35 to 1)', 'Tek sayı (35\'e 1)'), tl('A dozen (2 to 1)', 'Düzine (2\'ye 1)'), tl('A corner bet (8 to 1)', 'Köşe bahsi (8\'e 1)')]),
        solution: [tl('La partage applies only to even-money bets: their HA is 1/74 ≈ 1.35%.', 'La partage yalnızca eşit para bahislerine uygulanır: KA\'ları 1/74 ≈ %1.35.'), tl('Every other bet keeps the full 1/37 ≈ 2.70%.', 'Diğer bütün bahisler tam 1/37 ≈ %2.70\'te kalır.')],
        rationale: tl('Read the rule before choosing the bet: the same wheel can offer two different edges.', 'Bahsi seçmeden önce kuralı oku: aynı çark iki farklı avantaj sunabilir.') };
    },
  ],
  'cr-point': [
    (rng) => {
      const p = rng.pick([4, 5, 6, 8, 9, 10]), w = ways2d6(p), P = 6 / (w + 6);
      return { prompt: tl(`The point is **${p}**. What is the probability that the shooter **sevens out** (rolls 7 before ${p})?`, `Puan **${p}**. Atıcının **seven-out** olma (${p}'dan önce 7 atma) olasılığı nedir?`), answer: prob(P),
        solution: [tl(`Ways: 7 → 6, ${p} → ${w}.`, `Yollar: 7 → 6, ${p} → ${w}.`), `$P = \\frac{6}{6 + ${w}} = ${frac(6, w + 6)} \\approx ${f4(P)}$`],
        rationale: tl('Only the two deciding totals matter; other rolls just repeat the wait.', 'Yalnızca iki belirleyici toplam önemlidir; diğer atışlar beklemeyi tekrarlatır.') };
    },
    (rng) => {
      const p = rng.pick([4, 5, 6, 8, 9, 10]), w = ways2d6(p);
      return { prompt: tl(`On the come-out roll, what is the probability that **${p}** becomes the point?`, `Come-out atışında **${p}**'nın puan olma olasılığı nedir?`), answer: prob(w / 36),
        solution: [tl(`${p} can be rolled ${w} ways of 36.`, `${p}, 36 yolun ${w} tanesiyle atılır.`), `$P = ${frac(w, 36)} \\approx ${f4(w / 36)}$`],
        rationale: tl('Points 6 and 8 are set most often (5 ways each), 4 and 10 least (3 ways each).', '6 ve 8 en sık puan olur (her biri 5 yol), 4 ve 10 en az (her biri 3 yol).') };
    },
  ],
  'cr-pass': [
    (rng) => {
      const m = rng.int(0, 2), [en, tr, k] = ([[ 'wins on the come-out roll (7 or 11)', 'come-out atışında kazanır (7 ya da 11)', 8], ['loses on the come-out roll (2, 3 or 12)', 'come-out atışında kaybeder (2, 3 ya da 12)', 4], ['sets a point (4, 5, 6, 8, 9 or 10)', 'puan kurar (4, 5, 6, 8, 9 ya da 10)', 24]] as [string, string, number][])[m];
      return { prompt: tl(`What is the probability that a Pass line bet **${en}**?`, `Bir Pass line bahsinin **${tr}** olasılığı nedir?`), answer: prob(k / 36),
        solution: [tl(`Count the ways on two dice: ${k} of 36.`, `İki zardaki yolları say: 36'da ${k}.`), `$P = ${frac(k, 36)} \\approx ${f4(k / 36)}$`],
        rationale: tl('8 + 4 + 24 = 36: every come-out roll either decides the bet or sets a point.', '8 + 4 + 24 = 36: her come-out atışı ya bahsi sonuçlandırır ya da puan kurar.') };
    },
  ],
  'cr-prop': [
    (rng) => {
      const [n, w] = rng.pick([['Any 7', 6], ['Any craps (2, 3, 12)', 4], ['Yo (11)', 2], ['Ace-deuce (3)', 2], ['Aces (2)', 1], ['Boxcars (12)', 1]] as [string, number][]), fair = (36 - w) / w;
      return { prompt: tl(`What payout (x to 1) would make the one-roll bet **${n}** a **fair** bet?`, `Tek atışlık **${n}** bahsini **adil** yapacak ödeme (x'e 1) nedir?`), answer: num(fair, 0.01),
        solution: [tl(`Win ${w} ways, lose ${36 - w} ways.`, `${w} yolla kazanır, ${36 - w} yolla kaybeder.`), `$x = \\frac{${36 - w}}{${w}} = ${fair.toFixed(2)}$`],
        rationale: tl('Fair odds = losing ways : winning ways. The casino pays less, and the gap is its edge.', 'Adil oran = kaybettiren yollar : kazandıran yollar. Kumarhane daha az öder; aradaki fark avantajıdır.') };
    },
    (rng) => {
      const n = rng.int(3, 10), p = (30 / 36) ** n;
      return { prompt: tl(`You bet **Any 7** on **${n}** rolls in a row. What is the probability that you **lose every one**?`, `Art arda **${n}** atışta **Any 7** oynuyorsun. **Hepsini kaybetme** olasılığı nedir?`), answer: prob(p),
        solution: [tl('One roll: not a 7 with probability 30/36 = 5/6.', 'Tek atış: 7 gelmemesi 30/36 = 5/6.'), `$P = (5/6)^{${n}} = ${f4(p)}$`],
        rationale: tl('Independent rolls multiply.', 'Bağımsız atışlar çarpılır.') };
    },
  ],
  'cr-hard': [
    (rng) => {
      const k = rng.pick([4, 6, 8, 10]), wEasy = ways2d6(k) - 1, P = 1 / (1 + wEasy + 6);
      return { prompt: tl(`What is the probability that **hard ${k}** (${k / 2}–${k / 2}) rolls **before** a 7 or an easy ${k}?`, `**Hard ${k}**'nın (${k / 2}–${k / 2}) 7'den ya da easy ${k}'dan **önce** gelme olasılığı nedir?`), answer: prob(P),
        solution: [tl(`Deciding outcomes: hard ${k} (1), easy ${k} (${wEasy}), 7 (6).`, `Belirleyici sonuçlar: hard ${k} (1), easy ${k} (${wEasy}), 7 (6).`), `$P = \\frac{1}{${1 + wEasy + 6}}$`],
        rationale: tl('Ignore the rolls that settle nothing; only the deciding ways count.', 'Hiçbir şeyi sonuçlandırmayan atışları yok say; yalnızca belirleyici yollar sayılır.') };
    },
    (rng) => {
      const k = rng.pick([4, 6, 8, 10]), wEasy = ways2d6(k) - 1, fair = wEasy + 6;
      return { prompt: tl(`What payout (x to 1) would make **hard ${k}** a fair bet?`, `**Hard ${k}**'yı adil bir bahis yapacak ödeme (x'e 1) nedir?`), answer: num(fair, 0.01),
        solution: [tl(`Lose ${wEasy + 6} ways (easy ${k} or 7), win 1 way.`, `${wEasy + 6} yolla kaybeder (easy ${k} ya da 7), 1 yolla kazanır.`), `$x = ${fair}$`],
        rationale: tl(`The casino pays ${k === 6 || k === 8 ? 9 : 7} to 1, below the fair ${fair} to 1.`, `Kumarhane ${k === 6 || k === 8 ? 9 : 7}'e 1 öder; adil ${fair}'e 1'in altında.`) };
    },
  ],
  'cr-field': [
    () => ({ prompt: tl('What is the probability that a **Field** bet wins (2, 3, 4, 9, 10, 11 or 12)?', 'Bir **Field** bahsinin kazanma (2, 3, 4, 9, 10, 11 ya da 12) olasılığı nedir?'), answer: prob(16 / 36),
      solution: [tl('Ways: 1 + 2 + 3 + 4 + 3 + 2 + 1 = 16.', 'Yollar: 1 + 2 + 3 + 4 + 3 + 2 + 1 = 16.'), `$P = ${frac(16, 36)} \\approx ${f4(16 / 36)}$`],
      rationale: tl('Seven numbers but only 16 of 36 ways: the four losing totals (5–8) are the most common.', 'Yedi sayı ama 36 yolun yalnızca 16\'sı: kaybettiren dört toplam (5–8) en yaygın olanlardır.') }),
    (rng) => {
      const t12 = rng.pick([2, 3]), n = rng.pick([50, 100, 200]), B = rng.pick([5, 10, 25]), e = (2 + t12 + 14 - 20) / 36, loss = -e * n * B;
      return { prompt: tl(`Field pays 2:1 on 2, **${t12}:1 on 12**, even money otherwise. Expected total loss over **${n}** bets of **${B}**?`, `Field 2'de 2:1, **12'de ${t12}:1**, diğerlerinde eşit para öder. **${B}** tutarında **${n}** bahiste beklenen toplam kayıp?`), answer: num(loss, 0.05),
        solution: [`$E = \\frac{2 + ${t12} + 14 - 20}{36} = ${frac(2 + t12 + 14 - 20, 36)}$`, tl(`Loss $= ${n} \\times ${B} \\times ${f4(-e)} = ${loss.toFixed(2)}$`, `Kayıp $= ${n} \\times ${B} \\times ${f4(-e)} = ${loss.toFixed(2)}$`)],
        rationale: tl('Expected loss scales with the amount bet; the 3:1 twelve cuts the edge from 5.56% to 2.78%.', 'Beklenen kayıp yatırılan tutarla ölçeklenir; 12\'de 3:1, avantajı %5.56\'dan %2.78\'e indirir.') };
    },
  ],
  'cr-place': [
    (rng) => {
      const [k, a, b] = rng.pick([[6, 7, 6], [8, 7, 6], [5, 7, 5], [9, 7, 5], [4, 9, 5], [10, 9, 5]] as [number, number, number][]), m = rng.int(1, 6), bet = b * m, win = a * m;
      return { prompt: tl(`A place bet of **${bet}** on **${k}** pays ${a} to ${b}. How much does it win if ${k} rolls before 7?`, `**${k}**'ya **${bet}** place bahsi ${a}'e ${b} öder. 7'den önce ${k} gelirse ne kadar kazanır?`), answer: num(win, 0.01),
        solution: [`$${bet} \\times \\frac{${a}}{${b}} = ${win}$`],
        rationale: tl(`Place bets are made in multiples of ${b} on ${k} so the ${a}:${b} payout is whole.`, `${k}'ya place bahisleri ${b}'in katlarıyla yapılır ki ${a}:${b} ödeme tam sayı olsun.`) };
    },
    (rng) => {
      const k = rng.pick([4, 5, 6, 8, 9, 10]), w = ways2d6(k), P = w / (w + 6);
      return { prompt: tl(`What is the probability that a place bet on **${k}** wins (${k} before 7)?`, `**${k}**'ya place bahsinin kazanma (7'den önce ${k}) olasılığı nedir?`), answer: prob(P),
        solution: [`$P = \\frac{${w}}{${w} + 6} = ${frac(w, w + 6)} \\approx ${f4(P)}$`],
        rationale: tl('Same race as the point: the number against the 6 ways of a 7.', 'Puandakiyle aynı yarış: sayı, 7\'nin 6 yoluna karşı.') };
    },
  ],
  'bj-bust': [
    (rng) => {
      const up = rng.int(1, 10), d = dealerDist(up), p = 1 - d.bust;
      return { prompt: tl(`Infinite deck, dealer stands on all 17s, upcard **${bjName(up)}**. What is the probability the dealer **does not bust** (ends on 17–21 or a natural)?`, `Sonsuz deste, krupiye tüm 17'lerde durur, açık kart **${bjName(up)}**. Krupiyenin **patlamama** (17–21 ya da natural ile bitirme) olasılığı nedir?`), answer: prob(p),
        solution: [tl(`P(bust | ${bjName(up)}) = ${f4(d.bust)}.`, `P(patlama | ${bjName(up)}) = ${f4(d.bust)}.`), `$P = 1 - ${f4(d.bust)} = ${f4(p)}$`],
        rationale: tl('Weak upcards (2–6) bust most often, which is why basic strategy stands on stiff hands against them.', 'Zayıf açık kartlar (2–6) en sık patlar; temel stratejinin onlara karşı sert ellerde durmasının sebebi budur.') };
    },
    (rng) => {
      const up = rng.int(2, 10), x = rng.pick([17, 18, 19, 20]) as 17 | 18 | 19 | 20, d = dealerDist(up);
      return { prompt: tl(`Infinite deck, dealer stands on all 17s, upcard **${bjName(up)}**. Probability the dealer finishes on **exactly ${x}**?`, `Sonsuz deste, krupiye tüm 17'lerde durur, açık kart **${bjName(up)}**. Krupiyenin **tam ${x}** ile bitirme olasılığı?`), answer: prob(d[x]),
        solution: [tl('From the dealer’s final-total distribution for this upcard (exact recursion over the draws).', 'Bu açık kart için krupiyenin son toplam dağılımından (çekişler üzerinden kesin özyineleme).'), `$P(${x}) = ${f4(d[x])}$`],
        rationale: tl('Knowing where the dealer usually lands tells you what your total must beat.', 'Krupiyenin genelde nerede bittiğini bilmek, toplamının neyi geçmesi gerektiğini söyler.') };
    },
  ],
  'bj-natural': [
    (rng) => {
      const n = rng.pick([1, 2, 6, 8]), p = (16 * n) / (52 * n - 1);
      return { prompt: tl(`${n}-deck shoe. Your **first card is an ace**. What is the probability that your second card is a ten-count (a natural)?`, `${n} desteli ayakkabı. **İlk kartın as**. İkinci kartının onluk olma (natural) olasılığı nedir?`), answer: prob(p),
        solution: [tl(`Ten-count cards: $16n = ${16 * n}$; cards left: $52n - 1 = ${52 * n - 1}$.`, `Onluk kartlar: $16n = ${16 * n}$; kalan kartlar: $52n - 1 = ${52 * n - 1}$.`), `$P = \\frac{${16 * n}}{${52 * n - 1}} \\approx ${f4(p)}$`],
        rationale: tl('Conditioning on the first card changes the deck only slightly — more so with fewer decks.', 'İlk karta göre koşullamak desteyi biraz değiştirir — deste azaldıkça daha çok.') };
    },
    (rng) => {
      const n = rng.pick([1, 2, 6, 8]), c = 4 * n * 16 * n;
      return { prompt: tl(`How many two-card **natural** combinations (ace + ten-count, order ignored) can be formed from a **${n}-deck** shoe?`, `**${n} desteli** ayakkabıdan kaç farklı iki kartlık **natural** kombinasyonu (as + onluk, sıra önemsiz) oluşur?`), answer: num(c, 0.01),
        solution: [tl(`Aces: ${4 * n}; ten-count cards: ${16 * n}.`, `Aslar: ${4 * n}; onluklar: ${16 * n}.`), `$${4 * n} \\times ${16 * n} = ${nfT(c)}$`],
        rationale: tl('Divide by all two-card hands, $\\binom{52n}{2}$, to get the probability.', 'Olasılık için tüm iki kartlık ellere, $\\binom{52n}{2}$, böl.') };
    },
  ],
  'bj-65': [
    (rng) => {
      const B = rng.pick([10, 15, 20, 25, 50, 100]), d = 0.3 * B;
      return { prompt: tl(`You bet **${B}** and get a natural. How much **less** do you win at 6:5 than at 3:2?`, `**${B}** oynuyorsun ve natural geliyor. 6:5'te 3:2'ye göre ne kadar **az** kazanırsın?`), answer: num(d, 0.01),
        solution: [`$3:2 → ${1.5 * B}$, $6:5 → ${1.2 * B}$`, tl(`Difference $= 0.3 \\times ${B} = ${d}$`, `Fark $= 0.3 \\times ${B} = ${d}$`)],
        rationale: tl('0.3 of the bet on roughly 1 hand in 21 is about 1.4% of all money bet.', 'Bahsin 0.3\'ü, yaklaşık 21 elde bir: tüm bahislerin kabaca %1.4\'ü.') };
    },
  ],
  'bj-insurance': [
    (rng) => {
      const N = rng.int(20, 150), need = Math.ceil(N / 3);
      return { prompt: tl(`The dealer shows an ace and **${N}** cards are unseen. Insurance pays 2 to 1. What is the **smallest number of ten-count cards** among them for insurance to have EV ≥ 0?`, `Krupiye as gösteriyor ve **${N}** kart görülmemiş. Sigorta 2'ye 1 öder. Sigortanın EV ≥ 0 olması için aralarında **en az kaç onluk** olmalı?`), answer: num(need, 0.01),
        solution: [tl('EV ≥ 0 when $2T - (N - T) \\ge 0$, i.e. $T \\ge N/3$.', 'EV ≥ 0 için $2T - (N - T) \\ge 0$, yani $T \\ge N/3$.'), `$T \\ge ${N}/3 → T = ${need}$`],
        rationale: tl('Insurance is a side bet on the hole card: worth it only when more than a third of the remaining cards are tens.', 'Sigorta kapalı karta yapılan bir yan bahistir: kalan kartların üçte birinden fazlası onluksa değer.') };
    },
    () => ({ prompt: tl('Infinite deck (P(ten) = 4/13). What is the **house advantage** of insurance (pays 2 to 1)?', 'Sonsuz deste (P(onluk) = 4/13). Sigortanın (2\'ye 1 öder) **kasa avantajı** nedir?'), answer: pctA(1 / 13),
      solution: [`$E = 2\\cdot\\frac{4}{13} - \\frac{9}{13} = -\\frac{1}{13}$`, `HA $= ${pct(1 / 13)}$`],
      rationale: tl('Without a count, insurance is a 7.69% bet — the basic strategy player never takes it.', 'Sayım olmadan sigorta %7.69\'luk bir bahistir — temel strateji oyuncusu onu hiç almaz.') }),
  ],
  'pk-start': [
    (rng) => {
      const n = rng.pick([50, 100, 200, 500]), p = 1 - (1 - 1 / 221) ** n;
      return { prompt: tl(`Pocket aces come 1 time in 221. What is the probability of being dealt them **at least once in ${n} hands**?`, `Cepte aslar 221 elde 1 gelir. **${n} elde en az bir kez** gelme olasılığı nedir?`), answer: prob(p),
        solution: [`$P = 1 - (220/221)^{${n}} = ${f4(p)}$`],
        rationale: tl('Each deal is independent, so the complement rule applies.', 'Her dağıtım bağımsızdır; tümleyen kuralı geçerlidir.') };
    },
    () => ({ prompt: tl('On average, how many hands do you wait between **pocket pairs**?', 'Ortalama kaç elde bir **cep çifti** gelir?'), answer: num(1326 / 78, 0.01),
      solution: [tl('P(pocket pair) = 78/1326 = 1/17.', 'P(cep çifti) = 78/1326 = 1/17.'), tl('Geometric waiting time: $1/p = 17$ hands.', 'Geometrik bekleme: $1/p = 17$ el.')],
      rationale: tl('The mean wait for an event of probability $p$ is $1/p$ tries.', 'Olasılığı $p$ olan bir olay için ortalama bekleme $1/p$ denemedir.') }),
  ],
  'pk-flop': [
    () => {
      const p = 1 - nCr(46, 3) / nCr(50, 3);
      return { prompt: tl('You hold no ace (and none is visible). What is the probability the flop contains **at least one ace**?', 'Elinde as yok (görünen de yok). Flop\'ta **en az bir as** olma olasılığı nedir?'), answer: prob(p),
        solution: [`$1 - \\binom{46}{3}/\\binom{50}{3} = ${f4(p)}$`],
        rationale: tl('Useful for judging how often an overcard ace arrives against your pair.', 'Çiftine karşı üstten bir asın ne sıklıkla geldiğini tartmak için yararlı.') };
    },
    () => ({ prompt: tl('You hold a pocket pair. What is the probability of flopping **four of a kind**?', 'Cep çiftin var. Flop\'ta **kare** gelme olasılığı nedir?'), answer: prob(48 / nCr(50, 3)),
      solution: [tl('Both remaining cards of your rank plus any third card: $1 \\times 48$.', 'Değerinin kalan iki kartı artı herhangi bir üçüncü kart: $1 \\times 48$.'), `$P = 48/19{,}600 \\approx ${f4(48 / 19600)}$`],
      rationale: tl('About 1 in 408 — rare enough to ignore when planning.', 'Yaklaşık 408\'de 1 — plan yaparken yok sayılacak kadar nadir.') }),
  ],
  'pk-outs': [
    (rng) => {
      const o = rng.pick([4, 8, 9, 12, 15]), p = nCr(47 - o, 2) / nCr(47, 2);
      return { prompt: tl(`After the flop you have **${o} outs**. What is the probability of **missing on both** the turn and the river?`, `Flop'tan sonra **${o} out**'un var. Turn ve river'da **ikisini de kaçırma** olasılığı nedir?`), answer: prob(p),
        solution: [`$\\binom{${47 - o}}{2}/\\binom{47}{2} = ${nfT(nCr(47 - o, 2))}/1081 = ${f4(p)}$`],
        rationale: tl('The complement of “hit at least once by the river”.', '"River\'a kadar en az bir kez tutturma"nın tümleyeni.') };
    },
  ],
  'pk-turn': [
    (rng) => {
      const o = rng.int(2, 15), x = (47 - o) / o;
      return { prompt: tl(`With **${o} outs** after the flop, what are the **odds against** hitting on the turn (x : 1)? Give x.`, `Flop'tan sonra **${o} out** ile turn'de tutturmanın **aleyhteki oranı** (x : 1) nedir? x'i ver.`), answer: num(x, 0.02),
        solution: [`$x = \\frac{47 - ${o}}{${o}} = ${x.toFixed(2)}$`],
        rationale: tl('Odds against = misses : hits. Compare with the pot odds you are offered.', 'Aleyhteki oran = ıskalar : isabetler. Sana sunulan pot oranıyla karşılaştır.') };
    },
  ],
  'pk-two': [
    (rng) => {
      const o = rng.int(2, 15), p = (o * (47 - o)) / nCr(47, 2);
      return { prompt: tl(`You have **${o} outs** with two cards to come. Probability of hitting **exactly once**?`, `Gelecek iki kartla **${o} out**'un var. **Tam bir kez** tutturma olasılığı?`), answer: prob(p),
        solution: [tl(`One out and one blank: $${o} \\times ${47 - o}$ pairs of $\\binom{47}{2} = 1081$.`, `Bir out ve bir boş: $\\binom{47}{2} = 1081$ çiftten $${o} \\times ${47 - o}$.`), `$P = ${o * (47 - o)}/1081 = ${f4(p)}$`],
        rationale: tl('“Exactly once” excludes the boards where both cards are outs.', '"Tam bir kez", iki kartın da out olduğu board\'ları dışarıda bırakır.') };
    },
  ],
  'pk-river': [
    (rng) => {
      const pot = rng.pick([60, 80, 100, 150, 200]), bet = rng.pick([20, 25, 40, 50, 75, 100]), need = bet / (pot + 2 * bet);
      return { prompt: tl(`River decision: pot **${pot}**, opponent bets **${bet}**. What winning probability do you need to call **break-even**?`, `River kararı: pot **${pot}**, rakip **${bet}** bahis yapıyor. Başa baş **call** için ne kadar kazanma olasılığı gerekir?`), answer: prob(need),
        solution: [tl(`You risk ${bet} to win ${pot + bet}.`, `${pot + bet} kazanmak için ${bet} riske atıyorsun.`), `$p = \\frac{${bet}}{${pot} + 2\\cdot${bet}} = ${f4(need)}$`],
        rationale: tl('Break-even when p × (pot + bet) = (1 − p) × bet.', 'p × (pot + bahis) = (1 − p) × bahis olduğunda başa baş.') };
    },
  ],
  'pk-runner': [
    () => {
      const p = pHit(2, 47, 2);
      return { prompt: tl('You hold a pocket pair and missed the flop. Probability of making a **set by the river** (2 outs, two cards)?', 'Cep çiftin var ve flop\'u kaçırdın. **River\'a kadar set** yapma olasılığı (2 out, iki kart)?'), answer: prob(p),
        solution: [`$1 - \\binom{45}{2}/\\binom{47}{2} = ${f4(p)}$`],
        rationale: tl('About 8.4% — roughly 11 to 1 against.', 'Yaklaşık %8.4 — kabaca aleyhte 11\'e 1.') };
    },
  ],
};

// ───────────────────────── more question types (26 Dec 2026) ─────────────────────────
// Used only for seeds ≥ V3_SEED; seeds in the V2 range keep their old mapping, so saved questions rebuild unchanged.
export const V3_SEED = 3_500_000_000;
const HAND_COUNT: { en: string; tr: string; n: number; how: string }[] = [
  { en: 'four of a kind', tr: 'kare (four of a kind)', n: 13 * 48, how: '13 \\times 48' },
  { en: 'a full house', tr: 'full house', n: 13 * 4 * 12 * 6, how: '13\\binom43 \\times 12\\binom42' },
  { en: 'a flush (not a straight flush)', tr: 'floş (kent floş hariç)', n: 4 * nCr(13, 5) - 40, how: '4\\binom{13}{5} - 40' },
  { en: 'a straight (not a straight flush)', tr: 'kent (kent floş hariç)', n: 10 * 4 ** 5 - 40, how: '10 \\times 4^5 - 40' },
  { en: 'three of a kind', tr: 'üçlü (three of a kind)', n: 13 * 4 * nCr(12, 2) * 16, how: '13\\binom43\\binom{12}{2}4^2' },
  { en: 'two pair', tr: 'iki çift', n: nCr(13, 2) * 36 * 44, how: '\\binom{13}{2}\\binom42^2 \\times 44' },
  { en: 'exactly one pair', tr: 'tek çift', n: 13 * 6 * nCr(12, 3) * 64, how: '13\\binom42\\binom{12}{3}4^3' },
];
const EXTRA3: Partial<Record<GTopic, Gen[]>> = {
  'dice-sum': [
    (rng) => {
      const s = rng.int(4, 10), above = rng.bool(), k = above ? [...Array(13).keys()].filter((x) => x > s).reduce((a, x) => a + ways2d6(x), 0) : [...Array(13).keys()].filter((x) => x >= 2 && x < s).reduce((a, x) => a + ways2d6(x), 0);
      return { prompt: tl(`Two dice are rolled. What is the probability that the total is **${above ? `greater than ${s}` : `less than ${s}`}**?`, `İki zar atılıyor. Toplamın **${s}${above ? '’ten büyük' : '’ten küçük'}** olma olasılığı nedir?`), answer: prob(k / 36),
        solution: [tl('Ways for each total: $6 - |s - 7|$.', 'Her toplamın yol sayısı: $6 - |s - 7|$.'), `$${(above ? [...Array(13).keys()].filter((x) => x > s) : [...Array(13).keys()].filter((x) => x >= 2 && x < s)).map((x) => ways2d6(x)).join(' + ')} = ${k}$`, `$P = \\frac{${k}}{36}${k ? ` = ${frac(k, 36)} \\approx ${f4(k / 36)}` : ''}$`],
        rationale: tl('Add the ways of every total that counts, then divide by the 36 equally likely rolls.', 'Sayılan her toplamın yollarını topla, sonra 36 eşit olasılıklı atışa böl.') };
    },
    (rng) => {
      const kind = rng.int(0, 2);
      if (kind === 0) return { prompt: tl('Three dice are rolled. What is the probability that **all three show the same number**?', 'Üç zar atılıyor. **Üçünün de aynı sayıyı göstermesi** olasılığı nedir?'), answer: prob(6 / 216),
        solution: [tl('All rolls: $6^3 = 216$. Triples: 6 (one per number).', 'Tüm atışlar: $6^3 = 216$. Üçlüler: 6 (her sayı için bir).'), `$P = \\frac{6}{216} = \\frac{1}{36} \\approx ${f4(1 / 36)}$`], rationale: tl('The first die can be anything; the other two must match it: $1 \\times \\frac16 \\times \\frac16$.', 'İlk zar herhangi bir şey olabilir; diğer ikisi ona uymalı: $1 \\times \\frac16 \\times \\frac16$.') };
      if (kind === 1) return { prompt: tl('Three dice are rolled. What is the probability that **all three numbers are different**?', 'Üç zar atılıyor. **Üç sayının da farklı** olma olasılığı nedir?'), answer: prob(120 / 216),
        solution: [`$6 \\times 5 \\times 4 = 120$`, `$P = \\frac{120}{216} = \\frac{5}{9} \\approx ${f4(5 / 9)}$`], rationale: tl('Each new die must avoid the numbers already shown.', 'Her yeni zar, gelmiş sayılardan kaçınmalı.') };
      const n = rng.int(2, 5), p = 1 - (5 / 6) ** n;
      return { prompt: tl(`You roll **${n}** dice. What is the probability of **at least one 6**?`, `**${n}** zar atıyorsun. **En az bir 6** gelme olasılığı nedir?`), answer: prob(p),
        solution: [tl(`No 6 at all: $(5/6)^{${n}} \\approx ${f4((5 / 6) ** n)}$.`, `Hiç 6 yok: $(5/6)^{${n}} \\approx ${f4((5 / 6) ** n)}$.`), `$P = 1 - (5/6)^{${n}} \\approx ${f4(p)}$`], rationale: tl('“At least one” = 1 − “none”.', '"En az bir" = 1 − "hiç".') };
    },
  ],
  'poker-hands': [
    (rng) => {
      const h = rng.pick(HAND_COUNT), asP = rng.bool(0.5), tot = nCr(52, 5);
      return asP
        ? { prompt: tl(`Five cards from a 52-card deck. What is the probability of **${h.en}**?`, `52’lik desteden beş kart. **${h.tr}** gelme olasılığı nedir?`), answer: prob(h.n / tot),
          solution: [tl(`Hands of this type: $${h.how} = ${nfT(h.n)}$.`, `Bu tür eller: $${h.how} = ${nfT(h.n)}$.`), tl(`All hands: $\\binom{52}{5} = ${nfT(tot)}$.`, `Tüm eller: $\\binom{52}{5} = ${nfT(tot)}$.`), `$P = \\frac{${nfT(h.n)}}{${nfT(tot)}} \\approx ${(h.n / tot).toPrecision(3)}$`],
          rationale: tl('Count ranks first, then suits — then divide by all 5-card hands.', 'Önce rütbeleri, sonra renkleri say — sonra tüm 5 kartlık ellere böl.') }
        : { prompt: tl(`How many five-card hands are **${h.en}**?`, `Beş kartlık ellerden kaç tanesi **${h.tr}**?`), answer: num(h.n, 0),
          solution: [`$${h.how} = ${nfT(h.n)}$`], rationale: tl('Theatre rule: pick the rows (ranks), then the seats (suits) in each row.', 'Tiyatro kuralı: önce sıraları (rütbeler), sonra her sıradaki koltukları (renkler) seç.') };
    },
  ],
  'rl-ha': [
    (rng) => {
      const n = rng.pick([50, 100, 200, 500]), x = rng.pick([5, 10, 20, 25]), z = rng.pick([1, 2]), N = 36 + z, loss = n * x * z / N;
      return { prompt: tl(`You bet **${x}** per spin for **${n}** spins on a ${wheelName(z)} wheel (any standard bet). How much do you expect to lose in total?`, `${wheelName(z)} çarkta **${n}** çevirme boyunca her çevirmede **${x}** yatırıyorsun (herhangi bir standart bahis). Toplamda ne kadar kaybetmeyi beklersin?`), answer: num(loss, 0.01),
        solution: [tl(`House advantage: $\\frac{${z}}{${N}} \\approx ${pct(z / N)}$.`, `Kasa avantajı: $\\frac{${z}}{${N}} \\approx ${pct(z / N)}$.`), tl(`Total wagered: $${n} \\times ${x} = ${n * x}$.`, `Toplam bahis: $${n} \\times ${x} = ${n * x}$.`), `$${n * x} \\times \\frac{${z}}{${N}} \\approx ${loss.toFixed(2)}$`],
        rationale: tl('Expected loss = total amount wagered × house advantage, whatever bets you choose.', 'Beklenen kayıp = toplam bahis × kasa avantajı; hangi bahisleri seçtiğin fark etmez.') };
    },
    () => ({ prompt: tl('On a double-zero wheel the **five-number bet** (0, 00, 1, 2, 3) pays **6 to 1**. What is its house advantage (%)?', 'Çift sıfırlı çarkta **beş sayı bahsi** (0, 00, 1, 2, 3) **6’ya 1** öder. Kasa avantajı (%) nedir?'), answer: pctA(3 / 38),
      solution: [`$E = \\frac{5 \\times 6 - 33}{38} = -\\frac{3}{38}$`, `$\\text{HA} = \\frac{3}{38} \\approx ${pct(3 / 38)}$`], rationale: tl('The one bet on the American wheel worse than 5.26%: it should pay 6.2 to 1 to match the others.', 'Amerikan çarkında 5.26%’dan kötü olan tek bahis: diğerleriyle eşit olması için 6.2’ye 1 ödemesi gerekirdi.') }),
  ],
  martingale: [
    (rng) => {
      const u = rng.pick([1, 5, 10]), M = u * rng.pick([100, 200, 500, 1000]), k = Math.floor(Math.log2(M / u)) + 1;
      return { prompt: tl(`Martingale with a **${u}** starting bet and a table maximum of **${M}**. How many losses in a row can you still answer by doubling (the last allowed bet is at most ${M})?`, `**${u}** başlangıç bahsi ve **${M}** masa limitiyle martingale. Katlayarak kaç kayba üst üste yanıt verebilirsin (son bahis en fazla ${M})?`), answer: num(k, 0),
        solution: [tl(`Bets: $${u}, ${2 * u}, ${4 * u}, \\dots, ${u}\\cdot 2^{k-1} \\le ${M}$.`, `Bahisler: $${u}, ${2 * u}, ${4 * u}, \\dots, ${u}\\cdot 2^{k-1} \\le ${M}$.`), `$2^{k-1} \\le ${M / u} \\Rightarrow k = ${k}$`, tl(`Money needed for all ${k} bets: $${u}(2^{${k}} - 1) = ${u * (2 ** k - 1)}$.`, `${k} bahsin hepsi için gereken para: $${u}(2^{${k}} - 1) = ${u * (2 ** k - 1)}$.`)],
        rationale: tl('The table limit caps the doubling: a streak one longer than this breaks the system.', 'Masa limiti katlamayı keser: bundan bir uzun seri sistemi çökertir.') };
    },
  ],
  'cr-odds': [
    (rng) => {
      const p = rng.pick([4, 5, 6, 8, 9, 10]), w = rng.pick([10, 20, 30, 60]), lay = (w * ways2d6(7)) / ways2d6(p);
      return { prompt: tl(`Don’t Pass, point **${p}**. How much must you **lay** in odds to win **${w}**?`, `Don’t Pass, puan **${p}**. **${w}** kazanmak için odds olarak ne kadar **yatırman (lay)** gerekir?`), answer: num(lay, 0.01),
        solution: [tl(`7 comes ${ways2d6(7)} ways, ${p} comes ${ways2d6(p)} ways: you are the favourite, so you lay $${ways2d6(7)} : ${ways2d6(p)}$.`, `7 ${ways2d6(7)} yolla, ${p} ${ways2d6(p)} yolla gelir: favori sensin, bu yüzden $${ways2d6(7)} : ${ways2d6(p)}$ yatırırsın.`), `$${w} \\times \\frac{${ways2d6(7)}}{${ways2d6(p)}} = ${lay}$`],
        rationale: tl('Laying odds is the mirror of taking them: true odds, no house edge.', 'Odds yatırmak, almanın aynadaki görüntüsüdür: gerçek oran, kasa avantajı yok.') };
    },
  ],
  'cr-rolls': [
    (rng) => {
      const p = rng.pick([4, 5, 6, 8, 9, 10]), w = ways2d6(p), pp = w / (w + 6);
      return { prompt: tl(`The point is **${p}**. What is the probability that it is made **before a 7**?`, `Puan **${p}**. Puanın **7’den önce** gelme olasılığı nedir?`), answer: prob(pp),
        solution: [tl(`Only ${p} and 7 matter: ${w} ways against 6 ways.`, `Yalnızca ${p} ve 7 önemli: ${w} yola karşı 6 yol.`), `$P = \\frac{${w}}{${w} + 6} = ${frac(w, w + 6)} \\approx ${f4(pp)}$`],
        rationale: tl('Rolls that are neither the point nor 7 change nothing; ignore them.', 'Ne puan ne 7 olan atışlar hiçbir şeyi değiştirmez; onları yok say.') };
    },
  ],
  'bac-ha': [
    (rng) => {
      const c = rng.pick([0.04, 0.03, 0.025]), r = baccarat(8), ev = (1 - c) * r.banker - r.player;
      return { prompt: tl(`8-deck baccarat. A casino charges only **${(c * 100).toFixed(1)}% commission** on Banker wins. What is the house advantage of Banker (%)? (P(Banker) ≈ ${f4(r.banker)}, P(Player) ≈ ${f4(r.player)})`, `8 desteli bakara. Bir kumarhane Banker kazançlarından yalnızca **%${(c * 100).toFixed(1)} komisyon** alıyor. Banker’ın kasa avantajı (%) nedir? (P(Banker) ≈ ${f4(r.banker)}, P(Player) ≈ ${f4(r.player)})`), answer: pctA(-ev, 0.01),
        solution: [`$E = ${(1 - c).toFixed(3)} \\times ${f4(r.banker)} - ${f4(r.player)} \\approx ${ev.toFixed(5)}$`, tl(`House advantage $\\approx ${pct(-ev, 3)}$ (ties push).`, `Kasa avantajı $\\approx ${pct(-ev, 3)}$ (beraberlikte iade).`)],
        rationale: tl('Each percentage point of commission is worth about 0.46% of edge, because Banker wins about 46% of hands.', 'Komisyonun her yüzde puanı yaklaşık %0.46 avantaj eder, çünkü Banker ellerin yaklaşık %46’sını kazanır.') };
    },
  ],
  'bac-total': [
    (rng) => {
      const v = () => rng.int(1, 13), cs = [v(), v(), v()], pts = (x: number) => (x >= 10 ? 0 : x), tot = cs.reduce((a, x) => a + pts(x), 0) % 10;
      const nm = (x: number) => RANK[x];
      return { prompt: tl(`Baccarat: a hand holds **${cs.map(nm).join(', ')}**. What is its total?`, `Bakara: bir elde **${cs.map(nm).join(', ')}** var. Elin toplamı kaçtır?`), answer: num(tot, 0),
        solution: [tl('Tens and faces count 0, aces 1.', 'Onlar ve resimli kartlar 0, as 1 sayılır.'), `$${cs.map(pts).join(' + ')} = ${cs.reduce((a, x) => a + pts(x), 0)}$`, tl(`Keep the last digit: **${tot}**.`, `Son rakamı tut: **${tot}**.`)],
        rationale: tl('A baccarat total is the sum modulo 10.', 'Bakara toplamı, toplamın 10’a bölümünden kalandır.') };
    },
  ],
  'bj-count': [
    (rng) => {
      const rc = rng.int(4, 18), dl = rng.pick([1, 1.5, 2, 2.5, 3, 4]), tc = Math.floor(rc / dl), bet = Math.max(1, tc - 1);
      return { prompt: tl(`Hi-Lo: running count **+${rc}** with **${dl}** decks left. Your bet ramp is “bet (true count − 1) units, minimum 1”. How many units do you bet? (Floor the true count.)`, `Hi-Lo: koşu sayımı **+${rc}**, kalan deste **${dl}**. Bahis kuralın: "(gerçek sayım − 1) birim, en az 1". Kaç birim yatırırsın? (Gerçek sayımı aşağı yuvarla.)`), answer: num(bet, 0),
        solution: [`$TC = \\lfloor ${rc} / ${dl} \\rfloor = ${tc}$`, tl(`Bet $= \\max(1, ${tc} - 1) = ${bet}$ units.`, `Bahis $= \\max(1, ${tc} - 1) = ${bet}$ birim.`)],
        rationale: tl('The true count, not the running count, measures how rich the rest of the shoe is in tens and aces.', 'Kalan kartların on ve aslarca ne kadar zengin olduğunu koşu sayımı değil, gerçek sayım ölçer.') };
    },
  ],
  'bj-65': [
    (rng) => {
      const b = rng.pick([10, 15, 20, 25, 40, 50]);
      return { prompt: tl(`You bet **${b}** and get a blackjack. How much more do you win at a **3:2** table than at a **6:5** table?`, `**${b}** yatırdın ve blackjack geldi. **3:2** masada **6:5** masaya göre ne kadar fazla kazanırsın?`), answer: num(1.5 * b - 1.2 * b, 0.01),
        solution: [`$3{:}2: ${b} \\times 1.5 = ${1.5 * b}$`, `$6{:}5: ${b} \\times 1.2 = ${1.2 * b}$`, `$${1.5 * b} - ${1.2 * b} = ${(0.3 * b).toFixed(2).replace(/\.?0+$/, '')}$`],
        rationale: tl('6:5 takes 0.3 of your bet on every natural — about 1.4% of all money bet.', '6:5 her natural’da bahsinin 0.3’ünü alır — tüm bahislerin yaklaşık %1.4’ü.') };
    },
  ],
  'pk-combos': [
    (rng) => {
      const pair = rng.bool(), r1 = rng.pick(['A', 'K', 'Q', 'J']), hold = rng.int(0, 2);
      if (pair) { const left = 4 - hold, n = nCr(left, 2);
        return { prompt: tl(`You can see **${hold}** of the ${r1}s (in your hand or on the board). How many **${r1}${r1}** combinations can your opponent still hold?`, `${r1}’lerden **${hold}** tanesini görüyorsun (elinde ya da masada). Rakibinin hâlâ kaç **${r1}${r1}** kombinasyonu olabilir?`), answer: num(n, 0),
          solution: [tl(`${left} ${r1}s left: $\\binom{${left}}{2} = ${n}$.`, `${left} ${r1} kaldı: $\\binom{${left}}{2} = ${n}$.`)], rationale: tl('A pocket pair has 6 combos; every card of that rank you see removes some.', 'Bir cep çiftinin 6 kombinasyonu vardır; o rütbeden gördüğün her kart bazılarını siler.') }; }
      const r2 = rng.pick(['K', 'Q', 'J', 'T'].filter((x) => x !== r1)), a = 4 - hold, b = 4 - rng.int(0, 1), n = a * b;
      return { prompt: tl(`${4 - a} ${r1} and ${4 - b} ${r2} are visible. How many **${r1}${r2}** combinations (suited and offsuit) are left?`, `${4 - a} ${r1} ve ${4 - b} ${r2} görünüyor. Kaç **${r1}${r2}** kombinasyonu (aynı renk ve farklı renk) kaldı?`), answer: num(n, 0),
        solution: [`$${a} \\times ${b} = ${n}$`], rationale: tl('Unpaired hands: (cards left of the first rank) × (cards left of the second); 16 with none seen.', 'Çift olmayan eller: (ilk rütbeden kalan) × (ikinci rütbeden kalan); hiç görünmüyorsa 16.') };
    },
  ],
  'pk-potodds': [
    (rng) => {
      const pot = rng.pick([40, 60, 80, 100, 150]), bet = rng.pick([10, 20, 25, 40, 50]), need = bet / (pot + 2 * bet);
      return { prompt: tl(`The pot is **${pot}**, your opponent bets **${bet}**. What equity (%) do you need to call profitably?`, `Pot **${pot}**, rakibin **${bet}** bahis yapıyor. Karlı call için ne kadar eşitlik (%) gerekir?`), answer: pctA(need, 0.05),
        solution: [tl(`You call ${bet} to win the pot plus the bet: ${pot + bet}.`, `${bet} ödeyerek pot artı bahsi kazanırsın: ${pot + bet}.`), `$\\text{equity} \\ge \\frac{${bet}}{${pot} + ${bet} + ${bet}} = ${frac(bet, pot + 2 * bet)} \\approx ${pct(need)}$`],
        rationale: tl('Break-even equity = call ÷ (final pot after your call).', 'Başabaş eşitlik = call ÷ (call’dan sonraki toplam pot).') };
    },
  ],
  'pk-ev': [
    (rng) => {
      const eq = rng.pick([0.2, 0.25, 0.3, 0.35, 0.4]), pot = rng.pick([50, 80, 100, 120]), bet = rng.pick([20, 25, 40, 50]), ev = eq * (pot + bet) - (1 - eq) * bet;
      return { prompt: tl(`Your hand wins **${Math.round(eq * 100)}%** of the time. Pot **${pot}**, opponent bets **${bet}**, no more betting. What is the EV of calling?`, `Elin zamanın **%${Math.round(eq * 100)}**’ünde kazanıyor. Pot **${pot}**, rakip **${bet}** bahis yapıyor, başka bahis yok. Call’un beklenen değeri nedir?`), answer: num(ev, 0.01),
        solution: [`$E = ${eq} \\times (${pot} + ${bet}) - ${(1 - eq).toFixed(2)} \\times ${bet}$`, `$= ${(eq * (pot + bet)).toFixed(2)} - ${((1 - eq) * bet).toFixed(2)} = ${ev.toFixed(2)}$`],
        rationale: tl('Win what is already in the middle, lose only your call.', 'Ortada olanı kazanırsın, yalnızca call’unu kaybedersin.') };
    },
  ],
  'pk-convert': [
    (rng) => {
      const p = rng.pick([0.2, 0.25, 0.1, 0.4, 0.125, 0.3]), x = (1 - p) / p;
      return { prompt: tl(`An event has probability **${p}**. What are the **odds against** it, as x : 1? Give x.`, `Bir olayın olasılığı **${p}**. **Aleyhteki oran** x : 1 şeklinde nedir? x’i ver.`), answer: num(x, 0.01),
        solution: [`$x = \\frac{1 - p}{p} = \\frac{${(1 - p).toFixed(3).replace(/0+$/, '')}}{${p}} = ${x.toFixed(2).replace(/\.?0+$/, '')}$`],
        rationale: tl('Odds against = misses : hits.', 'Aleyhteki oran = kaçırma : tutma.') };
    },
  ],
  'om-start': [
    (rng) => {
      const k = rng.int(0, 1);
      if (k === 0) { const p = 1 - nCr(48, 4) / nCr(52, 4);
        return { prompt: tl('Omaha: you get 4 hole cards. What is the probability that **at least one is an ace**?', 'Omaha: 4 kapalı kart alıyorsun. **En az birinin as** olma olasılığı nedir?'), answer: prob(p),
          solution: [`$1 - \\frac{\\binom{48}{4}}{\\binom{52}{4}} = 1 - \\frac{${nfT(nCr(48, 4))}}{${nfT(nCr(52, 4))}} \\approx ${f4(p)}$`], rationale: tl('About 28% — far more often than in Hold’em (15%).', 'Yaklaşık %28 — Hold’em’den (%15) çok daha sık.') }; }
      return { prompt: tl('How many different 4-card Omaha starting hands are there?', 'Kaç farklı 4 kartlık Omaha başlangıç eli vardır?'), answer: num(nCr(52, 4), 0),
        solution: [`$\\binom{52}{4} = \\frac{52 \\cdot 51 \\cdot 50 \\cdot 49}{24} = ${nfT(nCr(52, 4))}$`], rationale: tl('Order of the hole cards does not matter: a combination.', 'Kapalı kartların sırası önemsiz: kombinasyon.') };
    },
  ],
  'om-outs': [
    (rng) => {
      const o = rng.int(6, 17), p = 1 - nCr(45 - o, 2) / nCr(45, 2);
      return { prompt: tl(`Omaha, after the flop: **${o} outs**, 45 unseen cards. Probability of hitting by the **river**?`, `Omaha, floptan sonra: **${o} out**, 45 görünmeyen kart. **River**’a kadar tutma olasılığı nedir?`), answer: prob(p),
        solution: [`$1 - \\frac{\\binom{${45 - o}}{2}}{\\binom{45}{2}} = 1 - \\frac{${nCr(45 - o, 2)}}{${nCr(45, 2)}} \\approx ${f4(p)}$`, tl(`Rule of 4 estimate: $${4 * o}\\%$.`, `4 kuralı tahmini: $${4 * o}\\%$.`)],
        rationale: tl('Two cards to come: 1 − P(miss both).', 'İki kart kala: 1 − P(ikisini de kaçır).') };
    },
  ],
};

/** Variant used for a seed: 0 = the original generator, k ≥ 1 = EXTRA[topic][k − 1]. Old seeds (< V2_SEED) always use 0. */
export function variantOf(topic: GTopic, seed: number): number {
  const ex = EXTRA[topic]?.length ?? 0, ex3 = EXTRA3[topic]?.length ?? 0;
  if (seed < V2_SEED) return 0;
  if (seed < V3_SEED) return ex ? Math.floor((seed - V2_SEED) / 7) % (ex + 1) : 0; // the Dec 2026 mapping, unchanged
  return Math.floor((seed - V3_SEED) / 7) % (1 + ex + ex3);
}
export const variantCount = (topic: GTopic): number => 1 + (EXTRA[topic]?.length ?? 0) + (EXTRA3[topic]?.length ?? 0);
/** question types a topic had in the V2 range (Dec 2026) */
export const v2VariantCount = (topic: GTopic): number => 1 + (EXTRA[topic]?.length ?? 0);
const variantGen = (topic: GTopic, v: number): Gen => { const ex = EXTRA[topic] ?? []; return v === 0 ? GENS[topic] : v <= ex.length ? ex[v - 1] : EXTRA3[topic]![v - 1 - ex.length]; };

export function genGQ(topic: GTopic, seed: number, level = 3): GQ {
  const rng = new Rng(seed);
  const v = variantOf(topic, seed);
  const q = variantGen(topic, v)(rng, level);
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
  // exact decimal answers (arithmetic drills): show every digit, e.g. 123.4567
  if (a.exact) return String(+a.value.toPrecision(12));
  // very small values (e.g. a straight flush, 0.0000154) keep 3 significant digits instead of rounding to 0
  if (a.value !== 0 && Math.abs(a.value) < 0.001) return Number(a.value.toPrecision(3)).toString();
  const d = a.unit === 'p' ? 4 : Math.abs(a.value) >= 100 ? 2 : 4;
  return a.value.toFixed(d).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
};
