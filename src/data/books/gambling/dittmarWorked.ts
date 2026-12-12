/**
 * Every worked "Total Possibilities − WILLs = WILLNOTs" calculation in Dittmar, *Practical Poker Math*,
 * chapter 3 (Texas Hold'em) and chapter 5 (Omaha Hi-Lo), one row each, as drill data.
 * Labels are ours; the counts are the book's. Where an exact count differs from the book's method,
 * `note` says so (checked by brute-force enumeration — see tests/dittmar-worked.test.ts).
 */
import { tl, onGLang } from '../../../engines/gamble/lang';
export type WStage = 'starting' | 'flop' | 'turn' | 'two' | 'rr' | 'river';
export interface WorkedRow {
  game: 'holdem' | 'omaha';
  stage: WStage;
  hand: string; // what you hold
  target: string; // what you want
  total: number; // Total Possibilities
  wills: number; // WILLs
  book: string; // odds printed in the book, WILLNOTs : WILLs
  how: string; // how the WILLs are counted (our words)
  note?: string;
}

const H = (stage: WStage, hand: string, target: string, total: number, wills: number, book: string, how: string, note?: string): WorkedRow => ({ game: 'holdem', stage, hand, target, total, wills, book, how, note });
const O = (stage: WStage, hand: string, target: string, total: number, wills: number, book: string, how: string, note?: string): WorkedRow => ({ game: 'omaha', stage, hand, target, total, wills, book, how, note });

const buildStage = (): Record<WStage, string> => ({
  starting: tl('being dealt it', "ilk dağıtımda gelmesi"),
  flop: tl('on the flop', "flop'ta"),
  turn: tl('on the turn (one card)', "turn'de (tek kart)"),
  two: tl('by the river, with two cards to come', "river'a kadar, iki kart gelecekken"),
  rr: tl('runner-runner (needs both turn and river)', "runner-runner (turn ve river'ın ikisi de gerekli)"),
  river: tl('on the river (one card)', "river'da (tek kart)"),
});

const buildWorked = (): WorkedRow[] => [
  // ---------------- Chapter 3 — Texas Hold'em: starting hands (1,326 two-card hands)
  H('starting', tl('any two cards', "herhangi iki kart"), tl('a specific pair, e.g. AA', "belirli bir çift, örn. AA"), 1326, 6, '220 : 1', tl('$\\binom42 = 6$ ways to pair one rank', "bir değerden çift yapmanın $\\binom42 = 6$ yolu")),
  H('starting', tl('any two cards', "herhangi iki kart"), tl('any pocket pair', "herhangi bir cep çifti"), 1326, 78, '16 : 1', tl('13 ranks × $\\binom42$ = 78', "13 değer × $\\binom42$ = 78")),
  H('starting', tl('any two cards', "herhangi iki kart"), tl('JJ or better', "JJ ya da daha iyisi"), 1326, 24, '54.25 : 1', tl('4 ranks × 6 = 24', "4 değer × 6 = 24")),
  H('starting', tl('any two cards', "herhangi iki kart"), tl('a pair from 22 to TT', "22'den TT'ye bir çift"), 1326, 54, '23.6 : 1', tl('9 ranks × 6 = 54', "9 değer × 6 = 54")),
  H('starting', tl('any two cards', "herhangi iki kart"), tl('suited connectors 45 to TJ', "45'ten TJ'ye aynı renk ardışık kartlar"), 1326, 28, '46.4 : 1', tl('7 connected rank pairs × 4 suits = 28', "7 ardışık değer çifti × 4 renk = 28")),
  H('starting', tl('any two cards', "herhangi iki kart"), tl('a suited ace (Axs)', "aynı renk bir as (Axs)"), 1326, 48, '26.6 : 1', tl('12 kickers × 4 suits = 48', "12 kicker × 4 renk = 48")),
  H('starting', tl('one card already dealt', "bir kart zaten dağıtıldı"), tl('a second card of the same suit', "aynı renkten ikinci bir kart"), 51, 12, '3.25 : 1', tl('12 cards of that suit remain among 51', "51 kart arasında o renkten 12 kart kaldı")),
  H('starting', tl('any two cards', "herhangi iki kart"), tl('any two suited cards', "aynı renk herhangi iki kart"), 1326, 312, '3.25 : 1', '$4\\binom{13}{2} = 312$'),
  H('starting', tl('any two cards', "herhangi iki kart"), tl('any AK', "herhangi bir AK"), 1326, 16, '81.9 : 1', tl('4 aces × 4 kings = 16', "4 as × 4 papaz = 16")),
  H('starting', tl('any two cards', "herhangi iki kart"), tl('AK suited', "aynı renk AK"), 1326, 4, '330.5 : 1', tl('one AK per suit = 4', "her renkten bir AK = 4")),
  H('starting', tl('any two cards', "herhangi iki kart"), tl('two unpaired big cards (J or higher)', "çiftsiz iki büyük kart (J ya da üstü)"), 1326, 96, '12.8 : 1', tl('$\\frac{16 \\cdot 12}{2} = 96$ (16 big cards; the second must not pair the first)', "$\\frac{16 \\cdot 12}{2} = 96$ (16 büyük kart; ikincisi ilkiyle çift yapmamalı)")),
  H('starting', tl('any two cards', "herhangi iki kart"), tl('an ace with a non-ace', "as olmayan bir kartla bir as"), 1326, 192, '5.9 : 1', tl('4 aces × 48 non-aces = 192', "4 as × 48 as olmayan = 192"), tl('AA is not included; "any ace" including AA is 198 hands (5.7 : 1).', "AA dahil değil; AA dahil \"herhangi bir as\" 198 eldir (5.7 : 1).")),
  H('starting', tl('any two cards', "herhangi iki kart"), tl('rags (none of the 250 listed non-rag hands)', "çöp eller (listelenen 250 çöp olmayan elden hiçbiri)"), 1326, 1076, '0.23 : 1', tl('1,326 − 250 non-rag hands = 1,076', "1.326 − 250 çöp olmayan el = 1.076"), tl('Here the WILLs are the rags, so the odds are odds *for* rags: 250 : 1,076.', "Burada OLACAK'lar çöp ellerdir, yani oran çöp ellerin *lehindeki* orandır: 250 : 1.076.")),
  // ---------------- Hold'em: before the flop (19,600 three-card flops)
  H('flop', tl('a pocket pair', "bir cep çifti"), tl('a set only', "yalnızca set"), 19600, 2112, '8.28 : 1', tl('2 cards of your rank × $\\left[\\binom{48}{2} - 72\\right]$ non-paired others = 2,112', "senin değerinden 2 kart × $\\left[\\binom{48}{2} - 72\\right]$ çiftsiz diğer kart = 2.112")),
  H('flop', tl('a pocket pair', "bir cep çifti"), tl('a set or a full house', "set ya da full house"), 19600, 2304, '7.5 : 1', tl('set only 2,112 + full houses 192', "yalnızca set 2.112 + full house 192")),
  H('flop', tl('a pocket pair', "bir cep çifti"), tl('a full house', "full house"), 19600, 192, '101.1 : 1', tl('set + board pair: 2 × 72 = 144; board trips: 12 × 4 = 48', "set + board çifti: 2 × 72 = 144; board üçlüsü: 12 × 4 = 48")),
  H('flop', tl('a pocket pair', "bir cep çifti"), 'quads', 19600, 48, '407.3 : 1', tl('both remaining cards of your rank + any of 48 others', "senin değerinden kalan iki kartın ikisi + 48 diğer karttan herhangi biri")),
  H('flop', tl('a pocket pair', "bir cep çifti"), tl('a set or better', "set ya da daha iyisi"), 19600, 2352, '7.3 : 1', '2,112 + 192 + 48'),
  H('flop', tl('a pocket pair', "bir cep çifti"), tl('two pair (a pair on board)', "iki çift (board'da bir çift)"), 19600, 3168, '5.19 : 1', tl('12 ranks × 6 pairs × 44 third cards = 3,168', "12 değer × 6 çift × 44 üçüncü kart = 3.168")),
  H('flop', tl('two suited cards', "aynı renk iki kart"), tl('a flush draw (exactly two of your suit)', "flush çekişi (senin renginden tam iki kart)"), 19600, 2145, '8.14 : 1', '$\\binom{11}{2} \\cdot 39 = 2{,}145$'),
  H('flop', tl('two suited cards', "aynı renk iki kart"), tl('a flush', "flush"), 19600, 165, '117.8 : 1', '$\\binom{11}{3} = 165$'),
  H('flop', tl('suited connectors (e.g. 7♥8♥)', "aynı renk ardışık kartlar (örn. 7♥8♥)"), tl('an open-ended straight draw', "açık uçlu kent çekişi"), 19600, 1920, '9.2 : 1', tl('3 rank pairs × 16 suit combos × 40 blanks = 1,920', "3 değer çifti × 16 renk kombinasyonu × 40 boş kart = 1.920")),
  H('flop', tl('suited connectors', "aynı renk ardışık kartlar"), tl('a straight', "kent"), 19600, 256, '75.56 : 1', tl('4 rank triples × $4^3$ = 256', "4 değer üçlüsü × $4^3$ = 256")),
  H('flop', tl('suited connectors', "aynı renk ardışık kartlar"), tl('an open-ended straight flush draw', "açık uçlu straight flush çekişi"), 19600, 138, '141 : 1', tl('3 two-card draws × 46 third cards = 138', "3 iki kartlık çekiş × 46 üçüncü kart = 138")),
  H('flop', tl('suited connectors', "aynı renk ardışık kartlar"), tl('a straight flush', "straight flush"), 19600, 4, '4,899 : 1', tl('4 suited rank triples', "4 aynı renk değer üçlüsü")),
  H('flop', tl('two suited royal cards', "aynı renk iki royal kartı"), tl('a royal flush draw', "royal flush çekişi"), 19600, 141, '138 : 1', tl('3 two-card draws × 47 third cards = 141', "3 iki kartlık çekiş × 47 üçüncü kart = 141")),
  H('flop', tl('two suited royal cards', "aynı renk iki royal kartı"), tl('a royal flush', "royal flush"), 19600, 1, '19,599 : 1', tl('exactly one flop completes it', "onu tam olarak tek bir flop tamamlar")),
  H('flop', tl('AJ (two unpaired cards)', "AJ (çiftsiz iki kart)"), tl('a pair of aces', "as çifti"), 19600, 3243, '5 : 1', tl('3 aces × $\\binom{47}{2}$ = 3,243', "3 as × $\\binom{47}{2}$ = 3.243"), tl('This counts flops with exactly one ace; "at least one ace" adds 141 two-ace flops and 1 three-ace flop: 3,385 (4.79 : 1).', "Bu, tam bir as içeren flop'ları sayar; \"en az bir as\" 141 iki aslı ve 1 üç aslı flop ekler: 3.385 (4.79 : 1).")),
  H('flop', tl('two unpaired cards', "çiftsiz iki kart"), tl('a pair to either hole card', "el kartlarından birine çift"), 19600, 5676, '2.45 : 1', tl('6 matching cards, counted as in the book', "6 eşleşen kart, kitaptaki gibi sayıldı")),
  H('flop', tl('two unpaired cards', "çiftsiz iki kart"), tl('pairs to both hole cards', "iki el kartına da çift"), 19600, 396, '48.49 : 1', '3 × 3 × 44 = 396'),
  H('flop', tl('two unpaired cards', "çiftsiz iki kart"), tl('a set to either hole card', "el kartlarından birine set"), 19600, 264, '73.24 : 1', tl('2 ranks × $\\binom32$ × 44 = 264', "2 değer × $\\binom32$ × 44 = 264")),
  // ---------------- Hold'em: the turn (47 unseen)
  H('turn', tl('a pair', "bir çift"), tl('a set', "set"), 47, 2, '22.5 : 1', tl('2 outs', "2 out")),
  H('turn', tl('a four-flush', "dört kartlık flush"), tl('a flush', "flush"), 47, 9, '4.22 : 1', tl('9 outs', "9 out")),
  H('turn', tl('an open-ended straight draw', "açık uçlu kent çekişi"), tl('a straight', "kent"), 47, 8, '4.9 : 1', tl('8 outs', "8 out")),
  H('turn', tl('a gutshot', "gutshot"), tl('a straight', "kent"), 47, 4, '10.75 : 1', tl('4 outs', "4 out")),
  H('turn', tl('an open-ender plus a four-flush', "açık uçlu artı dört kartlık flush"), tl('a straight or a flush', "kent ya da flush"), 47, 15, '2.1 : 1', tl('8 + 9 − 2 shared = 15', "8 + 9 − 2 ortak = 15")),
  H('turn', tl('a pair plus an open-ender', "çift artı açık uçlu"), tl('a set or a straight', "set ya da kent"), 47, 10, '3.7 : 1', '2 + 8 = 10'),
  H('turn', tl('a pair plus a four-flush', "çift artı dört kartlık flush"), tl('a set or a flush', "set ya da flush"), 47, 11, '3.3 : 1', '2 + 9 = 11'),
  H('turn', tl('two pair', "iki çift"), tl('a full house', "full house"), 47, 4, '10.75 : 1', tl('2 + 2 = 4 outs', "2 + 2 = 4 out")),
  H('turn', tl('a set', "set"), tl('a full house or better', "full house ya da daha iyisi"), 47, 7, '5.7 : 1', tl('1 for quads + 6 that pair the board', "kare için 1 + board'u çift yapan 6")),
  H('turn', tl('two unpaired hole cards', "çiftsiz iki el kartı"), tl('a pair to a hole card', "bir el kartına çift"), 47, 6, '6.83 : 1', '3 + 3 = 6'),
  // ---------------- Hold'em: two cards to come (1,081 turn–river pairs)
  H('two', tl('a pair', "bir çift"), tl('a set or better', "set ya da daha iyisi"), 1081, 100, '9.8 : 1', tl('as counted in the book (sets, boats and quads)', "kitaptaki sayıma göre (set, full ve kare)")),
  H('two', tl('a four-flush', "dört kartlık flush"), tl('a flush', "flush"), 1081, 378, '1.86 : 1', '$1081 - \\binom{38}{2} = 1081 - 703$'),
  H('two', tl('an open-ended straight draw', "açık uçlu kent çekişi"), tl('a straight', "kent"), 1081, 340, '2.18 : 1', '$1081 - \\binom{39}{2} = 1081 - 741$'),
  H('two', tl('a gutshot', "gutshot"), tl('a straight', "kent"), 1081, 178, '5.07 : 1', '$1081 - \\binom{43}{2} = 1081 - 903$'),
  H('two', tl('an open-ender plus a four-flush', "açık uçlu artı dört kartlık flush"), tl('a straight or a flush', "kent ya da flush"), 1081, 585, '0.85 : 1', '$1081 - \\binom{32}{2} = 1081 - 496$'),
  H('two', tl('an open-ender plus a pair', "açık uçlu artı çift"), tl('a straight, a set or better', "kent, set ya da daha iyisi"), 1081, 424, '1.55 : 1', tl('$1081 - 657$ non-improving pairs', "$1081 - 657$ iyileştirmeyen çift")),
  H('two', tl('a four-flush plus a pair', "dört kartlık flush artı çift"), tl('a flush, a set or better', "flush, set ya da daha iyisi"), 1081, 460, '1.35 : 1', '$1081 - 621$'),
  H('two', tl('two pair', "iki çift"), tl('a full house or better', "full house ya da daha iyisi"), 1081, 177, '5.1 : 1', '$1081 - 904$'),
  H('two', tl('a set', "set"), tl('a full house or better', "full house ya da daha iyisi"), 1081, 367, '1.95 : 1', '$1081 - 714$'),
  // ---------------- Hold'em: runner-runner (1,081)
  H('rr', tl('one pair', "tek çift"), tl('a full house or quads', "full house ya da kare"), 1081, 28, '37.6 : 1', tl('trips-and-pair and quads combos, as listed in the book', "üçlü-artı-çift ve kare kombinasyonları, kitapta listelendiği gibi")),
  H('rr', tl('one pair', "tek çift"), 'quads', 1081, 1, '1,080 : 1', tl('only the last two cards of your rank', "yalnızca senin değerinin son iki kartı")),
  H('rr', tl('two pair', "iki çift"), 'quads', 1081, 2, '539.5 : 1', tl('both cards of either rank', "iki değerden birinin iki kartı")),
  H('rr', tl('an open three-straight (e.g. 6-7-8)', "açık üçlü kent dizisi (örn. 6-7-8)"), tl('a straight', "kent"), 1081, 48, '21.52 : 1', tl('3 rank pairs × 16 = 48', "3 değer çifti × 16 = 48")),
  H('rr', tl('a one-gap three-straight', "bir boşluklu üçlü kent dizisi"), tl('a straight', "kent"), 1081, 32, '32.8 : 1', tl('2 rank pairs × 16 = 32', "2 değer çifti × 16 = 32")),
  H('rr', tl('a two-gap three-straight', "iki boşluklu üçlü kent dizisi"), tl('a straight', "kent"), 1081, 16, '66.56 : 1', tl('1 rank pair × 16', "1 değer çifti × 16")),
  H('rr', tl('a backdoor flush draw', "backdoor flush çekişi"), tl('a flush', "flush"), 1081, 45, '23 : 1', '$\\binom{10}{2} = 45$'),
  H('rr', tl('two unpaired hole cards', "çiftsiz iki el kartı"), tl('a set to either hole card', "el kartlarından birine set"), 1081, 6, '179.2 : 1', tl('2 ranks × $\\binom32$ = 6', "2 değer × $\\binom32$ = 6")),
  H('rr', tl('two unpaired hole cards', "çiftsiz iki el kartı"), tl('pairs to both hole cards', "iki el kartına da çift"), 1081, 9, '119.5 : 1', '3 × 3 = 9', tl('The book gets 119.5 from the rounded probability .0083; exactly it is 1,072 : 9 = 119.1 : 1.', "Kitap 119.5'i yuvarlanmış .0083 olasılığından bulur; kesin değer 1.072 : 9 = 119.1 : 1.")),
  H('rr', tl('an open backdoor three-straight flush', "açık backdoor üçlü straight flush dizisi"), tl('a straight flush', "straight flush"), 1081, 3, '359.3 : 1', tl('3 suited rank pairs', "3 aynı renk değer çifti")),
  // ---------------- Hold'em: the river (46 unseen)
  H('river', tl('a pair', "bir çift"), tl('two pair', "iki çift"), 46, 12, '2.8 : 1', tl('3 cards of each of the 4 unpaired board/hole ranks', "4 çiftsiz board/el değerinin her birinden 3 kart")),
  H('river', tl('a pair', "bir çift"), tl('a set', "set"), 46, 2, '22 : 1', tl('2 outs', "2 out")),
  H('river', tl('two pair', "iki çift"), tl('a full house', "full house"), 46, 4, '10.5 : 1', tl('4 outs', "4 out")),
  H('river', tl('a set', "set"), 'quads', 46, 1, '45 : 1', '1 out'),
  H('river', tl('an open-ended straight draw', "açık uçlu kent çekişi"), tl('a straight', "kent"), 46, 8, '4.75 : 1', tl('8 outs', "8 out")),
  H('river', tl('a gutshot', "gutshot"), tl('a straight', "kent"), 46, 4, '10.75 : 1', tl('4 outs', "4 out"), tl('With 46 unseen cards the odds are 42 : 4 = 10.5 : 1; 10.75 : 1 is the turn figure (43 : 4).', "46 görülmemiş kartla oran 42 : 4 = 10.5 : 1'dir; 10.75 : 1 turn değeridir (43 : 4).")),
  H('river', tl('a four-flush', "dört kartlık flush"), tl('a flush', "flush"), 46, 9, '4.11 : 1', tl('9 outs', "9 out")),
  H('river', tl('an open-ender plus a four-flush', "açık uçlu artı dört kartlık flush"), tl('a straight or a flush', "kent ya da flush"), 46, 15, '2.06 : 1', tl('15 outs', "15 out")),
  H('river', tl('a pair plus an open-ender', "çift artı açık uçlu"), tl('a set or a straight', "set ya da kent"), 46, 10, '3.6 : 1', tl('10 outs', "10 out")),
  H('river', tl('a pair plus a four-flush', "çift artı dört kartlık flush"), tl('a set or a flush', "set ya da flush"), 46, 11, '3.18 : 1', tl('11 outs', "11 out")),
  H('river', tl('an open-ended straight flush draw', "açık uçlu straight flush çekişi"), tl('a straight flush', "straight flush"), 46, 2, '22 : 1', tl('2 outs', "2 out")),
  H('river', tl('two unpaired hole cards', "çiftsiz iki el kartı"), tl('a pair', "bir çift"), 46, 6, '6.67 : 1', tl('6 outs', "6 out")),
  // ---------------- Chapter 5 — Omaha Hi-Lo: starting hands (270,725 four-card hands)
  O('starting', tl('any four cards', "herhangi dört kart"), tl('exactly one pair of aces', "tam bir as çifti"), 270725, 6768, '39 : 1', '$\\binom42\\binom{48}{2} = 6 \\cdot 1128$'),
  O('starting', tl('any four cards', "herhangi dört kart"), tl('A2 in the hand', "elde A2"), 270725, 19600, '12.8 : 1', '$16 \\cdot \\binom{50}{2} = 16 \\cdot 1225$', tl('This method counts some hands twice (e.g. AA2x). Exactly 17,316 hands hold at least one ace and one deuce: 14.6 : 1.', "Bu yöntem bazı elleri iki kez sayar (örn. AA2x). Tam 17.316 elde en az bir as ve bir ikili vardır: 14.6 : 1.")),
  O('starting', tl('any four cards', "herhangi dört kart"), tl('A2 with the ace suited', "as aynı renkli A2"), 270725, 7296, '36.1 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('starting', tl('any four cards', "herhangi dört kart"), tl('A23 in the hand', "elde A23"), 270725, 3136, '85.3 : 1', '$4^3 \\cdot 49$', tl('Counts duplicates (the book says so). Exactly 2,848 hands: 94.1 : 1.', "Tekrarları sayar (kitap da bunu belirtir). Tam olarak 2.848 el: 94.1 : 1.")),
  O('starting', tl('any four cards', "herhangi dört kart"), tl('A23 with the ace suited', "as aynı renkli A23"), 270725, 768, '351.5 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('starting', tl('any four cards', "herhangi dört kart"), 'AA2x', 270725, 1128, '239 : 1', '$6 \\cdot 4 \\cdot 47$', tl('Counts AA22 twice. Exactly two aces with at least one deuce: 1,092 hands (246.9 : 1).', "AA22'yi iki kez sayar. Tam iki as ve en az bir ikili: 1.092 el (246.9 : 1).")),
  O('starting', tl('any four cards', "herhangi dört kart"), tl('AA2x single suited', "AA2x tek renkli"), 270725, 576, '469 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('starting', tl('any four cards', "herhangi dört kart"), tl('AA2x double suited', "AA2x çift renkli"), 270725, 144, '1,879 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('starting', tl('any four cards', "herhangi dört kart"), 'AA23', 270725, 96, '2,819.1 : 1', '$\\binom42 \\cdot 4 \\cdot 4 = 96$'),
  O('starting', tl('any four cards', "herhangi dört kart"), tl('AA23 with an ace suited to the 2 or 3', "aslardan biri 2 ya da 3 ile aynı renk AA23"), 270725, 48, '5,639.1 : 1', tl('48 such hands (adding a suited 2-3 instead gives 60)', "bu türden 48 el (yerine aynı renk 2-3 eklemek 60 verir)")),
  O('starting', tl('any four cards', "herhangi dört kart"), tl('AA23 double suited', "AA23 çift renkli"), 270725, 12, '22,559.4 : 1', tl('12 hands', "12 el")),
  O('starting', tl('any four cards', "herhangi dört kart"), tl('two pair', "iki çift"), 270725, 5616, '47.2 : 1', '$78 \\cdot 72$', tl('This counts each two-pair hand twice (pair 1 then pair 2, and the reverse). Exactly $\\binom{13}{2}\\binom42^2 = 2{,}808$ hands: 95.4 : 1.', "Bu, her iki çiftli eli iki kez sayar (önce çift 1 sonra çift 2, ve tersi). Tam olarak $\\binom{13}{2}\\binom42^2 = 2{,}808$ el: 95.4 : 1.")),
  // ---------------- Omaha: the flop (17,296 three-card flops)
  O('flop', 'AA23', tl('a nut low draw or better', "nut low çekişi ya da daha iyisi"), 17296, 12800, '0.35 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('flop', 'AA23', tl('a nut low or trip aces', "nut low ya da as üçlüsü"), 17296, 3200, '4.4 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('flop', 'AA23', tl('a wheel or aces full', "wheel ya da aces full"), 17296, 262, '65 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('flop', tl('AA23 double suited', "AA23 çift renkli"), tl('a nut flush draw or better', "nut flush çekişi ya da daha iyisi"), 17296, 5060, '2.4 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('flop', 'AA23', tl('a counterfeited A, 2 or 3', "sahtelenmiş A, 2 ya da 3"), 17296, 9024, '0.92 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('flop', 'AA2x', tl('a nut low draw', "nut low çekişi"), 17296, 9840, '0.76 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('flop', 'AA2x', tl('a nut low or aces full', "nut low ya da aces full"), 17296, 3980, '3.3 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('flop', tl('AA2x single suited', "AA2x tek renkli"), tl('an ace-high flush, a nut low or aces full', "as yüksek flush, nut low ya da aces full"), 17296, 4145, '3.2 : 1', '3,980 + $\\binom{11}{3}$ = 4,145'),
  O('flop', 'A23x', tl('a nut low draw', "nut low çekişi"), 17296, 6400, '1.7 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('flop', 'A23x', tl('a nut low', "nut low"), 17296, 3360, '4.1 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('flop', tl('A23x single suited', "A23x tek renkli"), tl('a nut low or an ace-high flush', "nut low ya da as yüksek flush"), 17296, 3525, '3.9 : 1', '3,360 + 165'),
  O('flop', 'A2xx', tl('a nut low draw', "nut low çekişi"), 17296, 9600, '0.8 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('flop', 'A2xx', tl('a nut low', "nut low"), 17296, 3840, '3.5 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('flop', 'A2xx', tl('a wheel (3-4-5 on board)', "wheel (board'da 3-4-5)"), 17296, 64, '269.3 : 1', '$4^3 = 64$'),
  O('flop', tl('A2xx with a suited ace', "aynı renk aslı A2xx"), tl('a nut low or an ace-high flush', "nut low ya da as yüksek flush"), 17296, 4005, '3.3 : 1', '3,840 + 165'),
  O('flop', 'A2xx', tl('a counterfeit of the ace, the deuce or both', "asın, ikilinin ya da ikisinin sahtelenmesi"), 17296, 6768, '1.6 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('flop', 'A3xx', tl('a nut low draw', "nut low çekişi"), 17296, 3200, '4.4 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('flop', 'A3xx', tl('a nut low', "nut low"), 17296, 640, '26 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  // ---------------- Omaha: the turn (45 unseen)
  O('turn', tl('a low draw', "low çekişi"), tl('a low', "low"), 45, 16, '1.8 : 1', tl('4 ranks × 4 = 16 outs', "4 değer × 4 = 16 out")),
  O('turn', tl('a low draw with a backup low card in the hand', "elde yedek low kartıyla low çekişi"), tl('a low', "low"), 45, 21, '1.1 : 1', tl('16 + 5 = 21 outs', "16 + 5 = 21 out")),
  O('turn', tl('a wheel draw', "wheel çekişi"), tl('a wheel', "wheel"), 45, 4, '10.3 : 1', tl('4 outs', "4 out")),
  O('turn', tl('a low draw or made low', "low çekişi ya da yapılmış low"), tl('a counterfeit of a low hole card', "bir low el kartının sahtelenmesi"), 45, 6, '6.5 : 1', '3 + 3 = 6'),
  O('turn', tl('a low draw plus a flush draw', "low çekişi artı flush çekişi"), tl('a low or a flush', "low ya da flush"), 45, 21, '1.1 : 1', tl('16 + 9 − 4 shared = 21', "16 + 9 − 4 ortak = 21")),
  O('turn', tl('a flush draw', "flush çekişi"), tl('a flush', "flush"), 45, 9, '4 : 1', tl('9 outs', "9 out")),
  O('turn', tl('an open-ended straight draw', "açık uçlu kent çekişi"), tl('a straight', "kent"), 45, 8, '4.6 : 1', tl('8 outs', "8 out")),
  O('turn', tl('a gutshot', "gutshot"), tl('a straight', "kent"), 45, 4, '10.3 : 1', tl('4 outs', "4 out")),
  O('turn', tl('low, flush and open-ended straight draws', "low, flush ve açık uçlu kent çekişleri"), tl('a low, a flush or a straight', "low, flush ya da kent"), 45, 27, '0.67 : 1', tl('27 outs', "27 out")),
  O('turn', tl('two pair', "iki çift"), tl('a full house', "full house"), 45, 4, '10.3 : 1', tl('4 outs', "4 out")),
  O('turn', tl('a set', "set"), tl('a full house or quads', "full house ya da kare"), 45, 7, '5.4 : 1', '1 + 6 = 7'),
  O('turn', tl('a set', "set"), tl('the board pairing', "board'un çift olması"), 45, 9, '4 : 1', tl('9 cards pair the board', "9 kart board'u çift yapar")),
  // ---------------- Omaha: two cards to come (990)
  O('two', tl('a low draw', "low çekişi"), tl('a low', "low"), 990, 488, '1.03 : 1', '$16 \\cdot 23 + \\binom{16}{2} = 368 + 120$'),
  O('two', tl('a low draw with a backup low card', "yedek low kartıyla low çekişi"), tl('a low', "low"), 990, 687, '0.4 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('two', tl('a wheel draw', "wheel çekişi"), tl('a wheel', "wheel"), 990, 170, '4.8 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('two', tl('a low draw', "low çekişi"), tl('a counterfeit of one or more low hole cards', "bir ya da daha fazla low el kartının sahtelenmesi"), 990, 249, '3 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('two', tl('a flush draw', "flush çekişi"), tl('a flush', "flush"), 990, 360, '1.75 : 1', '$\\binom{9}{2} + 9 \\cdot 36 = 36 + 324$'),
  O('two', tl('a flush draw plus a low draw', "flush çekişi artı low çekişi"), tl('a flush or a low', "flush ya da low"), 990, 714, '0.4 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('two', tl('a flush draw plus a low draw', "flush çekişi artı low çekişi"), tl('both a flush and a low', "hem flush hem low"), 990, 108, '8.2 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('two', tl('an open-ended straight draw', "açık uçlu kent çekişi"), tl('a straight', "kent"), 990, 324, '2.1 : 1', '$8 \\cdot 37 + \\binom82 = 296 + 28$', tl('The book’s heading for this box says "Flush" — it is the straight.', "Kitapta bu kutunun başlığı \"Flush\" diyor — aslında kent.")),
  O('two', tl('a gutshot', "gutshot"), tl('a straight', "kent"), 990, 170, '4.8 : 1', '$4 \\cdot 41 + \\binom42 = 164 + 6$'),
  O('two', tl('two pair', "iki çift"), tl('a full house or quads', "full house ya da kare"), 990, 178, '4.6 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('two', tl('a set', "set"), tl('a full house or quads', "full house ya da kare"), 990, 341, '1.9 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('two', tl('unpaired hole cards', "çiftsiz el kartları"), tl('the board pairing', "board'un çift olması"), 990, 417, '1.4 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  // ---------------- Omaha: runner-runner (990)
  O('rr', tl('a backdoor low draw', "backdoor low çekişi"), tl('a low', "low"), 990, 160, '5.2 : 1', '$\\binom{20}{2} - 30 = 160$'),
  O('rr', tl('a backdoor wheel draw', "backdoor wheel çekişi"), tl('a wheel', "wheel"), 990, 16, '60.9 : 1', '4 × 4 = 16'),
  O('rr', tl('a backdoor flush draw', "backdoor flush çekişi"), tl('a flush', "flush"), 990, 36, '26.5 : 1', '$\\binom92 = 36$'),
  O('rr', tl('an open backdoor three-straight', "açık backdoor üçlü kent dizisi"), tl('a straight', "kent"), 990, 48, '19.6 : 1', tl('3 rank pairs × 16', "3 değer çifti × 16")),
  O('rr', tl('four unpaired hole cards', "çiftsiz dört el kartı"), tl('a set', "set"), 990, 12, '81.5 : 1', tl('4 ranks × $\\binom32$ = 12', "4 değer × $\\binom32$ = 12")),
  O('rr', tl('four unpaired hole cards', "çiftsiz dört el kartı"), tl('two pair (pairing two hole cards)', "iki çift (iki el kartını çift yaparak)"), 990, 66, '14 : 1', tl('as counted in the book', "kitaptaki sayıma göre")),
  O('rr', tl('two pair in the hand', "elde iki çift"), 'quads', 990, 2, '494 : 1', tl('2 ways', "2 yol")),
  O('rr', tl('an open backdoor three-straight flush', "açık backdoor üçlü straight flush dizisi"), tl('a straight flush', "straight flush"), 990, 3, '329 : 1', tl('3 ways', "3 yol")),
  // ---------------- Omaha: the river (44 unseen)
  O('river', tl('a low draw', "low çekişi"), tl('a low', "low"), 44, 16, '1.75 : 1', tl('16 outs', "16 out")),
  O('river', tl('a low draw with a backup low card', "yedek low kartıyla low çekişi"), tl('a low', "low"), 44, 21, '1.1 : 1', tl('21 outs', "21 out")),
  O('river', tl('a low draw plus a flush draw', "low çekişi artı flush çekişi"), tl('a low or a flush', "low ya da flush"), 44, 21, '1.1 : 1', '16 + 9 − 4 = 21'),
  O('river', tl('two pair', "iki çift"), tl('a full house', "full house"), 44, 4, '10 : 1', tl('4 outs', "4 out")),
  O('river', tl('an open-ended straight draw', "açık uçlu kent çekişi"), tl('a straight', "kent"), 44, 8, '4.5 : 1', tl('8 outs', "8 out")),
  O('river', tl('a gutshot', "gutshot"), tl('a straight', "kent"), 44, 4, '10 : 1', tl('4 outs', "4 out")),
  O('river', tl('a flush draw', "flush çekişi"), tl('a flush', "flush"), 44, 9, '3.9 : 1', tl('9 outs', "9 out")),
  O('river', tl('an open-ender plus a flush draw', "açık uçlu artı flush çekişi"), tl('a straight or a flush', "kent ya da flush"), 44, 15, '1.9 : 1', tl('15 outs', "15 out")),
  O('river', tl('one pair plus a flush draw', "tek çift artı flush çekişi"), tl('a flush or a set', "flush ya da set"), 44, 11, '3 : 1', '9 + 2 = 11'),
  O('river', tl('an open-ended straight flush draw', "açık uçlu straight flush çekişi"), tl('a straight flush', "straight flush"), 44, 2, '21 : 1', tl('2 outs', "2 out")),
  O('river', tl('four unpaired hole cards', "çiftsiz dört el kartı"), tl('a pair to a hole card', "bir el kartına çift"), 44, 12, '2.7 : 1', '4 × 3 = 12'),
];

export let STAGE_TEXT: Record<WStage, string> = buildStage();
/** All worked rows, in the reader's language (rebuilt when the language changes; ES module bindings are live). */
export let DITTMAR_WORKED: WorkedRow[] = buildWorked();
onGLang(() => { STAGE_TEXT = buildStage(); DITTMAR_WORKED = buildWorked(); });
