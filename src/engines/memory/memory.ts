/**
 * Memory Gym engine: procedural stimulus generators, recall scoring and error analysis.
 * Everything is seeded (Rng) so any round can be replayed from its seed.
 */
import { Rng } from '../../core/rng';
import type { Lang } from '../../i18n/core';

// ---------------------------------------------------------------- Word banks (concrete, imageable nouns)
export const WORDS: Record<Lang, string[]> = {
  en: 'anchor apple arrow axe badge balloon banana barrel basket bell bicycle blanket bottle bowl bridge broom bucket butter button cactus camel candle cannon canoe carpet castle chain chair cheese cherry chess clock cloud coin comb compass crown crystal cup curtain diamond dolphin door dragon drum eagle egg elephant engine envelope feather fence flag flame flute fork fountain frog garlic ghost giraffe glove goat guitar hammer harp helmet honey horse island jacket jelly kettle key kite knife ladder lamp lemon lion lock magnet map mask mirror monkey moon mountain mushroom nail necklace needle nest ocean octopus onion orange owl paddle palace parrot peach pencil penguin piano pillow pipe pirate pizza planet pumpkin pyramid rabbit radio rainbow ring river robot rocket rope rose ruler sail saw scarf scissors shark shield ship shoe skull snake spider spoon star statue sword table tiger tomato torch tower tractor train tree trumpet tunnel umbrella vase violin volcano wagon wallet whale whistle window wolf zebra'.split(' '),
  tr: 'çapa elma ok balta rozet balon muz fıçı sepet zil bisiklet battaniye şişe kase köprü süpürge kova tereyağı düğme kaktüs deve mum top kano halı kale zincir sandalye peynir kiraz satranç saat bulut madeni para tarak pusula taç kristal fincan perde elmas yunus kapı ejderha davul kartal yumurta fil motor zarf tüy çit bayrak alev flüt çatal çeşme kurbağa sarımsak hayalet zürafa eldiven keçi gitar çekiç arp kask bal at ada ceket jöle çaydanlık anahtar uçurtma bıçak merdiven lamba limon aslan kilit mıknatıs harita maske ayna maymun ay dağ mantar çivi kolye iğne yuva okyanus ahtapot soğan portakal baykuş kürek saray papağan şeftali kalem penguen piyano yastık boru korsan pizza gezegen balkabağı piramit tavşan radyo gökkuşağı yüzük nehir robot roket halat gül cetvel yelken testere atkı makas köpekbalığı kalkan gemi ayakkabı kafatası yılan örümcek kaşık yıldız heykel kılıç masa kaplan domates meşale kule traktör tren ağaç trompet tünel şemsiye vazo keman yanardağ vagon cüzdan balina düdük pencere kurt zebra'.split(' '),
};

export const FIRST_NAMES: Record<Lang, { f: string[]; m: string[] }> = {
  en: {
    f: 'Beatrice Daphne Fiona Harriet Juliet Lydia Nadia Penelope Rosalind Theodora Vivian Ximena Zara Clara Iris Eleanor Margot Sylvia'.split(' '),
    m: 'Adrian Caleb Elliot Gideon Isaac Kieran Marcus Oscar Quentin Silas Ulric Wesley Yusuf Felix Hugo Julian Rafael Tobias'.split(' '),
  },
  tr: {
    f: 'Ayşe Ceren Ebru Feride Hande Jale Leyla Nesrin Pelin Selin Vildan Yasemin Cansu Damla Ece Defne Gülşen Melis'.split(' '),
    m: 'Ahmet Berk Emre Gökhan İlker Kerem Murat Oğuz Rıza Tarık Ufuk Zeki Barış Halil Deniz Serkan Volkan Kaan'.split(' '),
  },
};
export const LAST_NAMES: Record<Lang, string[]> = {
  en: 'Ashford Blackwood Carrington Delacroix Ellsworth Fairbanks Grantham Holloway Ingram Jessop Kingsley Lancaster Montague Northcott Osborne Pemberton Quincy Radcliffe Sinclair Thornbury Underhill Vance Whitmore Yardley'.split(' '),
  tr: 'Akın Bayraktar Coşkun Demirci Erdem Fidan Gündoğdu Hazar Işık Kaplan Lale Mutlu Nalbant Oral Pamuk Sarı Tekin Uysal Vural Yalçın Zengin Acar Bulut Çelik'.split(' '),
};
export const PROFESSIONS: Record<Lang, string[]> = {
  en: 'options trader|risk manager|quant researcher|portfolio manager|bond salesperson|compliance officer|FX strategist|data engineer|credit analyst|treasury manager|equity analyst|structurer'.split('|'),
  tr: 'opsiyon traderı|risk yöneticisi|kantitatif araştırmacı|portföy yöneticisi|tahvil satış uzmanı|uyum görevlisi|döviz stratejisti|veri mühendisi|kredi analisti|hazine müdürü|hisse analisti|yapılandırıcı'.split('|'),
};

// ---------------------------------------------------------------- Stimulus generators
export const genDigits = (rng: Rng, n: number) => Array.from({ length: n }, () => rng.int(0, 9));
export const genBinary = (rng: Rng, n: number) => Array.from({ length: n }, () => rng.int(0, 1));
export const genWords = (rng: Rng, lang: Lang, n: number) => rng.sample(WORDS[lang], n);
export function genGrid(rng: Rng, size: number, lit: number): number[] {
  return rng.sample(Array.from({ length: size * size }, (_, i) => i), lit).sort((a, b) => a - b);
}
export const SUITS = ['♠', '♥', '♦', '♣'] as const;
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
export const DECK = SUITS.flatMap((s) => RANKS.map((r) => `${r}${s}`));
export const genCards = (rng: Rng, n: number) => rng.sample(DECK, n);
export const SYMBOLS = ['◆', '●', '▲', '■', '★', '✚', '◐', '⬟', '⬢', '✦', '◈', '⊕', '⊗', '△', '○', '□'];
export const genSymbols = (rng: Rng, n: number, pool = 8) => {
  const p = SYMBOLS.slice(0, pool);
  return Array.from({ length: n }, () => rng.pick(p));
};

export interface Person {
  first: string;
  last: string;
  profession: string;
  faceSeed: number;
  gender: 'f' | 'm';
  portraitId?: string;
}
/**
 * Generate n people. If a portrait pool is supplied, each person gets a distinct portrait
 * and a first name matching the portrait's gender; otherwise genders are random and the
 * procedural portrait is used.
 */
export function genPeople(rng: Rng, lang: Lang, n: number, pool: { id: string; gender: 'f' | 'm' }[] = []): Person[] {
  const chosen = rng.sample(pool, Math.min(n, pool.length));
  const lasts = rng.sample(LAST_NAMES[lang], n);
  const usedF = new Set<string>();
  const pickName = (g: 'f' | 'm') => {
    const opts = FIRST_NAMES[lang][g].filter((x) => !usedF.has(x));
    const name = rng.pick(opts.length ? opts : FIRST_NAMES[lang][g]);
    usedF.add(name);
    return name;
  };
  return Array.from({ length: n }, (_, i) => {
    const portrait = chosen[i];
    const gender = portrait?.gender ?? (rng.bool() ? 'f' : 'm');
    return { first: pickName(gender), last: lasts[i], profession: rng.pick(PROFESSIONS[lang]), faceSeed: rng.int(1, 2 ** 30), gender, portraitId: portrait?.id };
  });
}

export interface BookLevel {
  price: number;
  size: number;
}
export interface OrderBook {
  symbol: string;
  bids: BookLevel[];
  asks: BookLevel[];
  tick: number;
}
/** Synthetic L2 snapshot (always labelled SIMULATED in the UI). */
/**
 * opts.qtyDigits (2–4) fixes the number of digits of every size (e.g. 3 → 100–999; round sizes use steps of
 * 5 / 25 / 250); opts.priceDigits (2–4) fixes the integer digits of the price (2 → 10–99 …). Both
 * undefined = the original ranges, so level tables and seeds keep producing the same books.
 */
export function genOrderBook(rng: Rng, levels = 5, opts: { tick?: number; irregular?: boolean; qtyDigits?: number; priceDigits?: number } = {}): OrderBook {
  const tick = opts.tick ?? rng.pick([0.01, 0.05, 0.1, 0.25]);
  const qd = opts.qtyDigits;
  const size = () => {
    if (qd && qd >= 1) {
      const lo = 10 ** (qd - 1), hi = 10 ** qd - 1;
      if (opts.irregular) return rng.int(lo, hi);
      const step = qd <= 1 ? 1 : qd === 2 ? 5 : qd === 3 ? 25 : 250;
      return rng.int(Math.ceil(lo / step), Math.floor(hi / step)) * step;
    }
    return opts.irregular ? rng.int(3, 997) : rng.int(1, 40) * 25;
  };
  const pd = opts.priceDigits;
  const mid = Math.round((pd ? rng.int(10 ** (pd - 1) + 5, 10 ** pd - 5) : rng.int(20, 500)) / tick) * tick;
  const dec = (x: number) => +x.toFixed(2);
  const bids = Array.from({ length: levels }, (_, i) => ({ price: dec(mid - tick * (i + 1)), size: size() }));
  const asks = Array.from({ length: levels }, (_, i) => ({ price: dec(mid + tick * i), size: size() }));
  const sym = 'SIM' + String.fromCharCode(65 + rng.int(0, 25)) + String.fromCharCode(65 + rng.int(0, 25));
  return { symbol: sym, bids, asks, tick };
}
export interface BookQuestion {
  key: 'bestBid' | 'bestAsk' | 'bidSize' | 'askSize' | 'spread' | 'topBidDepth' | 'topAskDepth' | 'mid' | 'bidPrice' | 'askPrice' | 'changedLevel' | 'changedSize';
  level?: number;
  /** instrument symbol when several books are shown */
  sym?: string;
  answer: number;
}
export function bookQuestions(rng: Rng, b: OrderBook, n = 4, opts: { computed?: boolean } = {}): BookQuestion[] {
  const all: BookQuestion[] = [
    { key: 'bestBid', answer: b.bids[0].price },
    { key: 'bestAsk', answer: b.asks[0].price },
  ];
  if (b.bids.length > 1) all.push({ key: 'spread', answer: +(b.asks[0].price - b.bids[0].price).toFixed(4) });
  if (opts.computed) {
    all.push({ key: 'mid', answer: +((b.asks[0].price + b.bids[0].price) / 2).toFixed(5) });
    if (b.bids.length >= 3) { all.push({ key: 'topBidDepth', answer: b.bids.slice(0, 3).reduce((s, l) => s + l.size, 0) }); all.push({ key: 'topAskDepth', answer: b.asks.slice(0, 3).reduce((s, l) => s + l.size, 0) }); }
  }
  for (let i = 1; i < b.bids.length; i++) { all.push({ key: 'bidPrice', level: i + 1, answer: b.bids[i].price }); all.push({ key: 'askPrice', level: i + 1, answer: b.asks[i].price }); }
  for (let i = 0; i < b.bids.length; i++) {
    all.push({ key: 'bidSize', level: i + 1, answer: b.bids[i].size });
    all.push({ key: 'askSize', level: i + 1, answer: b.asks[i].size });
  }
  return rng.sample(all, Math.min(n, all.length));
}

export interface Quote {
  symbol: string;
  last: number;
  changePct: number;
}
/** Synthetic watch-list for Financial Data Recall (fictional tickers, labelled simulated). */
export function genWatchlist(rng: Rng, n: number, priceDigits?: number): Quote[] {
  const used = new Set<string>();
  const out: Quote[] = [];
  while (out.length < n) {
    const sym = Array.from({ length: 4 }, () => String.fromCharCode(65 + rng.int(0, 25))).join('');
    if (used.has(sym)) continue;
    used.add(sym);
    out.push({ symbol: sym, last: +((priceDigits ? rng.int(10 ** (priceDigits - 1) * 100, 10 ** priceDigits * 100 - 1) : rng.int(500, 50000)) / 100).toFixed(2), changePct: +(rng.normal(0, 2)).toFixed(2) });
  }
  return out;
}

// ---------------------------------------------------------------- Scoring & error analysis
export type PosStatus = 'ok' | 'wrong' | 'missing' | 'extra' | 'swap';
export interface SeqAnalysis {
  positions: PosStatus[];
  correctPositions: number;
  score: number; // 0..1, position-exact
  editDistance: number;
  transpositions: number;
  omissions: number;
  substitutions: number;
  longestCorrectPrefix: number;
  /** right item, wrong place (includes the two items of each swap): an ORDER error */
  misplaced: number;
  /** target items that do not appear anywhere in the answer: a MEMORY (missing item) error */
  absent: number;
}

/** Position-by-position comparison plus Damerau–Levenshtein error decomposition. */
export function analyzeSequence<T>(target: T[], given: T[]): SeqAnalysis {
  const positions: PosStatus[] = target.map((t, i) => (i >= given.length ? 'missing' : given[i] === t ? 'ok' : 'wrong'));
  for (let i = 0; i + 1 < target.length; i++) {
    if (positions[i] === 'wrong' && positions[i + 1] === 'wrong' && given[i] === target[i + 1] && given[i + 1] === target[i]) {
      positions[i] = 'swap';
      positions[i + 1] = 'swap';
    }
  }
  // Damerau–Levenshtein (optimal string alignment)
  const n = target.length;
  const m = given.length;
  const d: number[][] = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const cost = target[i - 1] === given[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && target[i - 1] === given[j - 2] && target[i - 2] === given[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  const correctPositions = positions.filter((p) => p === 'ok').length;
  let lcp = 0;
  while (lcp < n && positions[lcp] === 'ok') lcp++;
  return {
    positions,
    correctPositions,
    score: n ? correctPositions / n : 0,
    editDistance: d[n][m],
    transpositions: positions.filter((p) => p === 'swap').length / 2,
    omissions: Math.max(0, n - m),
    substitutions: positions.filter((p) => p === 'wrong').length,
    longestCorrectPrefix: lcp,
    misplaced: positions.filter((p, i) => (p === 'wrong' || p === 'swap') && i < given.length && target.includes(given[i])).length,
    absent: target.filter((x) => !given.includes(x)).length,
  };
}

/** Free recall (order irrelevant), case/diacritic-insensitive. */
export function analyzeFreeRecall(target: string[], given: string[]) {
  const norm = (s: string) => s.trim().toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
  const tset = new Map(target.map((t) => [norm(t), t]));
  const hits = new Set<string>();
  const intrusions: string[] = [];
  for (const g of given) {
    const k = norm(g);
    if (!k) continue;
    if (tset.has(k)) hits.add(k);
    else intrusions.push(g);
  }
  const missed = target.filter((t) => !hits.has(norm(t)));
  // serial-position curve: which positions were recalled (primacy/recency effects)
  const recalledPositions = target.map((t) => hits.has(norm(t)));
  return { hits: hits.size, missed, intrusions, score: target.length ? hits.size / target.length : 0, recalledPositions };
}

// ---------------------------------------------------------------- Major System
/**
 * Major System decoding by sound groups:
 *   0 s z · 1 t d · 2 n · 3 m · 4 r · 5 l · 6 j sh ch (TR: c ç ş j) · 7 k g · 8 f v · 9 p b
 * Vowels and w/h/y are ignored. English decoding is spelling-based (ph→8, ck→7, sh/ch/tch→6,
 * th→1, x→70, doubled letters count once); Turkish is phonetic so decoding is exact.
 */
export function decodeMajor(word: string, lang: Lang): string {
  let w = word.toLocaleLowerCase(lang === 'tr' ? 'tr' : 'en').replace(/[^a-zçğıöşü]/g, '');
  if (lang === 'tr') {
    const map: Record<string, string> = { s: '0', z: '0', t: '1', d: '1', n: '2', m: '3', r: '4', l: '5', c: '6', ç: '6', ş: '6', j: '6', k: '7', g: '7', f: '8', v: '8', p: '9', b: '9' };
    return w.split('').map((ch) => map[ch] ?? '').join('');
  }
  w = w.replace(/dg(?=[eiy])/g, '6').replace(/c(?=[eiy])/g, 's').replace(/tch/g, '6').replace(/sh|ch/g, '6').replace(/ph/g, '8').replace(/ck/g, '7').replace(/th/g, '1').replace(/gh/g, '').replace(/x/g, '70').replace(/q/g, 'k');
  w = w.replace(/([a-z])\1/g, '$1');
  const map: Record<string, string> = { s: '0', z: '0', c: '7', t: '1', d: '1', n: '2', m: '3', r: '4', l: '5', j: '6', k: '7', g: '7', f: '8', v: '8', p: '9', b: '9' };
  return w
    .split('')
    .map((ch) => (/\d/.test(ch) ? ch : map[ch] ?? ''))
    .join('');
}

export const MAJOR_TABLE: { digit: number; en: string; tr: string }[] = [
  { digit: 0, en: 's, z (soft c)', tr: 's, z' },
  { digit: 1, en: 't, d, th', tr: 't, d' },
  { digit: 2, en: 'n', tr: 'n' },
  { digit: 3, en: 'm', tr: 'm' },
  { digit: 4, en: 'r', tr: 'r' },
  { digit: 5, en: 'l', tr: 'l' },
  { digit: 6, en: 'j, sh, ch, soft g', tr: 'c, ç, ş, j' },
  { digit: 7, en: 'k, hard c, hard g, q', tr: 'k, g' },
  { digit: 8, en: 'f, v, ph', tr: 'f, v' },
  { digit: 9, en: 'p, b', tr: 'p, b' },
];

/** Starter Major-System pegs (the user can override any of them in the Academy). */
export const DEFAULT_MAJOR: Record<Lang, Record<string, string>> = {
  en: { '00': 'sauce', '01': 'suit', '02': 'sun', '03': 'sumo', '04': 'sir', '05': 'sail', '06': 'sash', '07': 'sock', '08': 'sofa', '09': 'soap', '10': 'toes', '11': 'tot', '12': 'tuna', '13': 'dome', '14': 'tire', '15': 'tail', '16': 'dish', '17': 'duck', '18': 'dove', '19': 'tub', '20': 'nose', '21': 'net', '22': 'nun', '23': 'name', '24': 'Nero', '25': 'nail', '26': 'notch', '27': 'neck', '28': 'navy', '29': 'nap', '30': 'mouse', '31': 'mat', '32': 'moon', '33': 'mummy', '34': 'mower', '35': 'mule', '36': 'match', '37': 'mug', '38': 'movie', '39': 'map', '40': 'rose', '41': 'rat', '42': 'rain', '43': 'ram', '44': 'rower', '45': 'roll', '46': 'roach', '47': 'rock', '48': 'roof', '49': 'rope', '50': 'lace', '51': 'light', '52': 'lion', '53': 'lime', '54': 'lure', '55': 'lily', '56': 'leash', '57': 'log', '58': 'leaf', '59': 'lip', '60': 'cheese', '61': 'sheet', '62': 'chain', '63': 'jam', '64': 'cherry', '65': 'jail', '66': 'judge', '67': 'chick', '68': 'chef', '69': 'ship', '70': 'case', '71': 'cat', '72': 'coin', '73': 'gum', '74': 'car', '75': 'coal', '76': 'cash', '77': 'cake', '78': 'cave', '79': 'cap', '80': 'fez', '81': 'foot', '82': 'fan', '83': 'foam', '84': 'fire', '85': 'file', '86': 'fish', '87': 'fog', '88': 'fife', '89': 'fob', '90': 'bus', '91': 'bat', '92': 'bone', '93': 'beam', '94': 'bear', '95': 'bell', '96': 'beach', '97': 'book', '98': 'beef', '99': 'baby' },
  tr: { '00': 'sis', '01': 'set', '02': 'son', '03': 'sim', '04': 'sur', '05': 'sal', '06': 'saç', '07': 'saka', '08': 'sofa', '09': 'sap', '10': 'tas', '11': 'tat', '12': 'ton', '13': 'dam', '14': 'tura', '15': 'tel', '16': 'taç', '17': 'teke', '18': 'dev', '19': 'top', '20': 'naz', '21': 'not', '22': 'nine', '23': 'nem', '24': 'nar', '25': 'nal', '26': 'niş', '27': 'nuga', '28': 'nevi', '29': 'nebi', '30': 'masa', '31': 'mide', '32': 'mine', '33': 'mum', '34': 'mera', '35': 'mola', '36': 'maç', '37': 'mika', '38': 'mavi', '39': 'mop', '40': 'reis', '41': 'rota', '42': 'ren', '43': 'rom', '44': 'arar', '45': 'rol', '46': 'ruj', '47': 'rakı', '48': 'raf', '49': 'rap', '50': 'lise', '51': 'alet', '52': 'alın', '53': 'lama', '54': 'lira', '55': 'lale', '56': 'loca', '57': 'lake', '58': 'lav', '59': 'alp', '60': 'ceza', '61': 'çit', '62': 'çan', '63': 'çam', '64': 'çıra', '65': 'çöl', '66': 'cici', '67': 'çek', '68': 'cefa', '69': 'çip', '70': 'kaz', '71': 'kat', '72': 'kan', '73': 'kum', '74': 'kar', '75': 'kale', '76': 'koç', '77': 'kek', '78': 'kova', '79': 'kapı', '80': 'fes', '81': 'fide', '82': 'fon', '83': 'füme', '84': 'fare', '85': 'fil', '86': 'fiş', '87': 'fok', '88': 'fava', '89': 'fobi', '90': 'bez', '91': 'bot', '92': 'bina', '93': 'bamya', '94': 'bar', '95': 'bal', '96': 'baca', '97': 'pike', '98': 'büfe', '99': 'bebe' },
};

/** Second snapshot of a book: one bid level and one ask level change size. Questions ask which bid level changed and its new size. */
export function snapshotPair(rng: Rng, b: OrderBook): { snap: OrderBook; qs: BookQuestion[] } {
  const snap: OrderBook = { ...b, bids: b.bids.map((x) => ({ ...x })), asks: b.asks.map((x) => ({ ...x })) };
  const bi = rng.int(0, b.bids.length - 1), ai = rng.int(0, b.asks.length - 1);
  const bump = (v: number) => Math.max(1, v + (rng.bool() ? 1 : -1) * Math.max(1, Math.round(v * (0.2 + rng.next() * 0.5))));
  snap.bids[bi].size = bump(snap.bids[bi].size);
  snap.asks[ai].size = bump(snap.asks[ai].size);
  return { snap, qs: [{ key: 'changedLevel', answer: bi + 1, sym: b.symbol }, { key: 'changedSize', level: bi + 1, answer: snap.bids[bi].size, sym: b.symbol }] };
}
