/**
 * "Probability from scratch" — a beginner course. One idea per step, everyday examples (coins, dice,
 * cards, a bag of balls), one easy question after each idea, a hint before the answer.
 * Assumes nothing beyond school arithmetic. Bridges at the end to the Probability Gym and the
 * Gambling Math Lab.
 */
import { L } from '../../i18n/core';
import type { Hook } from './memory';
import type { Claim } from './claims';

export type Widget = 'coin' | 'die' | 'twodice' | 'deck' | 'lln' | 'urn';

export type Step =
  | { k: 'say'; md: L }
  | { k: 'try'; w: Widget; md: L }
  | { k: 'ask'; md: L; choices: (L | string)[]; correct: number; hint: L; why: L }
  | { k: 'num'; md: L; value: number; tol?: number; hint: L; why: L }
  /** "Remember it" card — added by the lesson player from memory.ts, not stored in lessons */
  | { k: 'mem'; md: L; hooks: Hook[] }
  /** labelled points (book academies): author / research / our note */
  | { k: 'claims'; md: L; claims: Claim[] }
  /** free recall: write what you remember, then compare with the key points */
  | { k: 'recall'; md: L; keys: L[] };

export interface CLesson {
  id: string;
  title: L;
  goal: L;
  steps: Step[];
}

const say = (en: string, tr: string): Step => ({ k: 'say', md: L(en, tr) });
const tryIt = (w: Widget, en: string, tr: string): Step => ({ k: 'try', w, md: L(en, tr) });
const ask = (md: L, choices: (L | string)[], correct: number, hint: L, why: L): Step => ({ k: 'ask', md, choices, correct, hint, why });
const num = (md: L, value: number, hint: L, why: L, tol = 0.006): Step => ({ k: 'num', md, value, tol, hint, why });

export const COURSE: CLesson[] = [
  {
    id: 'c1', title: L('What is probability?', 'Olasılık nedir?'),
    goal: L('A number from 0 to 1 that says how likely something is.', 'Bir şeyin ne kadar muhtemel olduğunu söyleyen, 0 ile 1 arasında bir sayı.'),
    steps: [
      say('**Probability** is a way of saying *how likely* something is — with a number.\n\n- **0** means it never happens.\n- **1** means it certainly happens.\n- **1/2** means half the time: as likely to happen as not.\n\nEvery probability is somewhere between 0 and 1.',
        '**Olasılık**, bir şeyin *ne kadar muhtemel* olduğunu bir sayıyla söylemektir.\n\n- **0**: asla olmaz.\n- **1**: kesinlikle olur.\n- **1/2**: yarı yarıya; olma ihtimali olmama ihtimaline eşit.\n\nHer olasılık 0 ile 1 arasında bir yerdedir.'),
      ask(L('The sun rises tomorrow. Which number fits best?', 'Yarın güneşin doğması. Hangi sayı en uygun?'), ['0', '1/2', '1'], 2,
        L('Is there any real doubt about it?', 'Bunda gerçekten bir şüphe var mı?'), L('It is certain, so its probability is 1.', 'Kesin olduğu için olasılığı 1.')),
      ask(L('Rolling a **7** with one ordinary die (faces 1 to 6).', 'Normal bir zarla (yüzleri 1–6) **7** atmak.'), ['0', '1/6', '1/2'], 0,
        L('Look at the faces: is 7 one of them?', 'Yüzlere bak: 7 aralarında var mı?'), L('There is no 7 on a die, so it can never happen: probability 0.', 'Zarda 7 yok, yani asla olamaz: olasılık 0.')),
      tryIt('coin', 'Try it: flip the coin a few times. Heads and tails each come up about half the time — that is what "probability 1/2" means.',
        'Dene: parayı birkaç kez at. Yazı da tura da yaklaşık yarı yarıya gelir — "olasılık 1/2" tam olarak bu demek.'),
      say('Three words we will use all the time:\n\n- **Experiment**: something with an uncertain result — flipping a coin, rolling a die.\n- **Outcome**: one possible result — "heads", "a 4".\n- **Event**: the outcome(s) we care about — "an even number" means 2, 4 or 6.',
        'Sürekli kullanacağımız üç kelime:\n\n- **Deney**: sonucu belli olmayan bir şey; para atmak, zar atmak.\n- **Sonuç**: olabilecek tek bir şey; "tura", "4".\n- **Olay**: ilgilendiğimiz sonuç(lar); "çift sayı" demek 2, 4 veya 6 demek.'),
      ask(L('On a die, "an even number" is…', 'Zarda "çift sayı gelmesi"…'), [L('one outcome', 'tek bir sonuç'), L('an event made of 3 outcomes', '3 sonuçtan oluşan bir olay')], 1,
        L('Which faces are even?', 'Hangi yüzler çift?'), L('2, 4 and 6 — three outcomes grouped together form an event.', '2, 4 ve 6 — üç sonuç bir araya gelince bir olay oluşur.')),
      ask(L('Which of these can **not** be a probability?', 'Hangisi bir olasılık **olamaz**?'), ['0.3', '1.3', '0', '3/4'], 1,
        L('A probability must lie between 0 and 1.', 'Olasılık 0 ile 1 arasında olmalı.'), L('1.3 is bigger than 1 — nothing is "more than certain".', '1,3 sayısı 1\'den büyük; hiçbir şey "kesinden daha kesin" olamaz.')),
      say('**Summary.** Probability is a number from 0 (never) to 1 (certain). An experiment has outcomes; an event is the set of outcomes we care about.',
        '**Özet.** Olasılık 0 (asla) ile 1 (kesin) arasında bir sayıdır. Deneyin sonuçları vardır; olay, ilgilendiğimiz sonuçların kümesidir.'),
    ],
  },
  {
    id: 'c2', title: L('Fractions, decimals, percentages', 'Kesir, ondalık, yüzde'),
    goal: L('Three ways of writing the same probability.', 'Aynı olasılığın üç farklı yazılışı.'),
    steps: [
      say('The same probability can be written three ways:\n\n$$\\frac14 = 0.25 = 25\\%$$\n\n- Fraction → decimal: divide the top by the bottom ($1 \\div 4 = 0.25$).\n- Decimal → percent: multiply by 100 ($0.25 \\times 100 = 25\\%$).',
        'Aynı olasılık üç şekilde yazılabilir:\n\n$$\\frac14 = 0{,}25 = \\%25$$\n\n- Kesirden ondalığa: üstü alta böl ($1 \\div 4 = 0{,}25$).\n- Ondalıktan yüzdeye: 100 ile çarp ($0{,}25 \\times 100 = \\%25$).'),
      ask(L('$\\frac12$ as a percentage?', '$\\frac12$ yüzde kaç?'), ['5%', '50%', '12%'], 1,
        L('1 ÷ 2 = 0.5, then × 100.', '1 ÷ 2 = 0,5; sonra × 100.'), L('$\\frac12 = 0.5 = 50\\%$', '$\\frac12 = 0{,}5 = \\%50$')),
      ask(L('$0.1$ as a fraction?', '$0{,}1$ kesir olarak?'), ['1/10', '1/100', '1/1'], 0,
        L('0.1 is "one tenth".', '0,1 "onda bir" demek.'), L('$0.1 = \\frac{1}{10} = 10\\%$', '$0{,}1 = \\frac{1}{10} = \\%10$')),
      ask(L('$75\\%$ as a fraction?', '$\\%75$ kesir olarak?'), ['3/4', '7/5', '1/75'], 0,
        L('75% = 75/100. Simplify by dividing top and bottom by 25.', '%75 = 75/100. Üstü ve altı 25\'e böl.'), L('$\\frac{75}{100} = \\frac34$', '$\\frac{75}{100} = \\frac34$')),
      ask(L('About how much is $\\frac16$?', '$\\frac16$ yaklaşık kaçtır?'), ['6%', '16.7%', '60%'], 1,
        L('1 ÷ 6 ≈ 0.1667.', '1 ÷ 6 ≈ 0,1667.'), L('$\\frac16 \\approx 0.167 \\approx 16.7\\%$ — remember it, it is the chance of one face of a die.', '$\\frac16 \\approx 0{,}167 \\approx \\%16{,}7$ — bunu aklında tut, zarın bir yüzünün gelme olasılığı.')),
      num(L('Type $\\frac38$ as a decimal.', '$\\frac38$\'i ondalık olarak yaz.'), 0.375, L('3 ÷ 8.', '3 ÷ 8.'), L('$3 \\div 8 = 0.375 = 37.5\\%$', '$3 \\div 8 = 0{,}375 = \\%37{,}5$'), 0.001),
      say('**Summary.** Fraction, decimal and percent are the same number in different clothes. In the answers in this course you can type any of them: `1/4`, `0.25` or `25%`.',
        '**Özet.** Kesir, ondalık ve yüzde aynı sayının farklı kıyafetleri. Bu kurstaki cevaplarda hangisini istersen yazabilirsin: `1/4`, `0,25` ya da `%25`.'),
    ],
  },
  {
    id: 'c3', title: L('Counting the ways: wanted ÷ all', 'Yolları saymak: istenen ÷ tümü'),
    goal: L('When all outcomes are equally likely, count.', 'Tüm sonuçlar eşit olasılıklıysa saymak yeter.'),
    steps: [
      say('When every outcome is **equally likely**, probability is just counting:\n\n$$P(\\text{event}) = \\frac{\\text{number of outcomes we want}}{\\text{number of all outcomes}}$$\n\nA die has 6 equally likely faces. The chance of a 4 is $\\frac16$.',
        'Her sonuç **eşit olasılıklıysa** olasılık sadece saymaktır:\n\n$$P(\\text{olay}) = \\frac{\\text{istediğimiz sonuç sayısı}}{\\text{tüm sonuçların sayısı}}$$\n\nZarın 6 eşit olasılıklı yüzü var. 4 gelme olasılığı $\\frac16$.'),
      tryIt('die', 'Roll the die a few times. Each face has the same chance: 1 in 6.', 'Zarı birkaç kez at. Her yüzün şansı aynı: 6\'da 1.'),
      ask(L('One die: probability of **5 or 6**?', 'Tek zar: **5 veya 6** gelme olasılığı?'), ['1/6', '2/6 = 1/3', '5/6'], 1,
        L('How many faces do we want? How many are there in total?', 'Kaç yüz istiyoruz? Toplam kaç yüz var?'), L('2 wanted out of 6: $\\frac26 = \\frac13$.', '6 yüzden 2\'si: $\\frac26 = \\frac13$.')),
      num(L('One die: probability of an **even** number? (type a fraction or decimal)', 'Tek zar: **çift** sayı gelme olasılığı? (kesir veya ondalık yaz)'), 0.5,
        L('Even faces: 2, 4, 6.', 'Çift yüzler: 2, 4, 6.'), L('3 of 6: $\\frac36 = \\frac12$.', '6\'da 3: $\\frac36 = \\frac12$.')),
      say('A deck of cards has **52 cards**: 4 suits (♠ spades, ♥ hearts, ♦ diamonds, ♣ clubs) × 13 ranks (A, 2–10, J, Q, K).\n\nSo there are 4 aces, 4 kings…, and 13 hearts. Hearts and diamonds are red (26 cards), spades and clubs are black (26).',
        'Bir iskambil destesinde **52 kart** var: 4 renk (♠ maça, ♥ kupa, ♦ karo, ♣ sinek) × 13 değer (A, 2–10, J, Q, K).\n\nYani 4 as, 4 papaz… ve 13 kupa var. Kupa ve karo kırmızı (26 kart), maça ve sinek siyah (26).'),
      tryIt('deck', 'Draw a few cards (the deck is shuffled again each time).', 'Birkaç kart çek (deste her seferinde yeniden karıştırılıyor).'),
      ask(L('Probability that one card is an **ace**?', 'Çekilen kartın **as** olma olasılığı?'), ['1/52', '4/52 = 1/13', '1/4'], 1,
        L('How many aces are in the deck?', 'Destede kaç as var?'), L('4 aces in 52 cards: $\\frac{4}{52} = \\frac{1}{13} \\approx 7.7\\%$.', '52 kartta 4 as: $\\frac{4}{52} = \\frac{1}{13} \\approx \\%7{,}7$.')),
      ask(L('Probability that one card is a **heart**?', 'Kartın **kupa** olma olasılığı?'), ['1/4', '1/13', '1/2'], 0,
        L('13 hearts in 52 cards.', '52 kartta 13 kupa.'), L('$\\frac{13}{52} = \\frac14$.', '$\\frac{13}{52} = \\frac14$.')),
      ask(L('"Tomorrow it either rains or it doesn\'t — so the chance of rain is 1/2." Right?', '"Yarın ya yağmur yağar ya yağmaz, yani yağmur olasılığı 1/2." Doğru mu?'), [L('Yes', 'Evet'), L('No', 'Hayır')], 1,
        L('Counting works only if the outcomes are equally likely. Are they here?', 'Saymak, sonuçlar eşit olasılıklıysa işe yarar. Burada öyle mi?'), L('No. Two possible outcomes does not mean each has 1/2 — in the desert, rain is far less likely. "Wanted ÷ all" needs equally likely outcomes.', 'Hayır. İki sonuç olması her birinin 1/2 olduğu anlamına gelmez; çölde yağmur çok daha az olasıdır. "İstenen ÷ tümü" ancak sonuçlar eşit olasılıklıysa geçerli.')),
      say('**Summary.** With equally likely outcomes: probability = wanted ÷ all. Die: 6 outcomes. Deck: 52 cards.',
        '**Özet.** Sonuçlar eşit olasılıklıysa: olasılık = istenen ÷ tümü. Zar: 6 sonuç. Deste: 52 kart.'),
    ],
  },
  {
    id: 'c4', title: L('The opposite: "not"', 'Tersi: "olmaması"'),
    goal: L('$P(\\text{not } A) = 1 - P(A)$', '$P(A \\text{ olmaz}) = 1 - P(A)$'),
    steps: [
      say('Something either happens or it doesn\'t, so the two chances add up to 1:\n\n$$P(\\text{not } A) = 1 - P(A)$$\n\nA 6 comes up with $\\frac16$, so "no 6" has $1 - \\frac16 = \\frac56$.',
        'Bir şey ya olur ya olmaz; bu iki olasılığın toplamı 1\'dir:\n\n$$P(A \\text{ olmaz}) = 1 - P(A)$$\n\n6 gelme olasılığı $\\frac16$ ise "6 gelmeme" olasılığı $1 - \\frac16 = \\frac56$.'),
      ask(L('The chance of rain is 0.3. The chance of **no** rain?', 'Yağmur olasılığı 0,3. Yağmur **yağmama** olasılığı?'), ['0.3', '0.7', '1.3'], 1,
        L('1 − 0.3', '1 − 0,3'), L('$1 - 0.3 = 0.7$', '$1 - 0{,}3 = 0{,}7$')),
      num(L('Probability that a card is **not** an ace? (fraction is fine)', 'Kartın as **olmama** olasılığı? (kesir yazabilirsin)'), 12 / 13,
        L('P(ace) = 1/13.', 'P(as) = 1/13.'), L('$1 - \\frac{1}{13} = \\frac{12}{13} \\approx 0.923$', '$1 - \\frac{1}{13} = \\frac{12}{13} \\approx 0{,}923$')),
      ask(L('Why is this rule useful?', 'Bu kural neden işe yarar?'), [L('Sometimes "not" is much easier to count', 'Bazen "olmaması"nı saymak çok daha kolaydır'), L('It makes probabilities bigger', 'Olasılıkları büyütür')], 0,
        L('Think of "at least one six in ten rolls".', '"On atışta en az bir 6" gibi bir şeyi düşün.'), L('Counting what we *don\'t* want and subtracting from 1 is often the shortest path — we use it in the "at least one" lesson.', 'İstemediğimizi sayıp 1\'den çıkarmak çoğu zaman en kısa yoldur; "en az bir" dersinde kullanacağız.')),
      say('**Summary.** $P(\\text{not }A) = 1 - P(A)$. Keep it in your pocket — it saves a lot of work later.',
        '**Özet.** $P(A\\text{ olmaz}) = 1 - P(A)$. Cebinde dursun; ileride çok iş kurtarır.'),
    ],
  },
  {
    id: 'c5', title: L('"Or": adding', '"Veya": toplamak'),
    goal: L('Add, but don\'t count anything twice.', 'Topla ama hiçbir şeyi iki kez sayma.'),
    steps: [
      say('If two events **cannot happen together**, the chance of "A **or** B" is their sum.\n\nOne die: a 1 or a 2 → $\\frac16 + \\frac16 = \\frac26$.',
        'İki olay **aynı anda olamıyorsa**, "A **veya** B" olasılığı ikisinin toplamıdır.\n\nTek zar: 1 veya 2 → $\\frac16 + \\frac16 = \\frac26$.'),
      ask(L('One die: a 1 **or** a 6?', 'Tek zar: 1 **veya** 6?'), ['1/36', '2/6 = 1/3', '1/6'], 1,
        L('They cannot both happen on one roll, so add.', 'Tek atışta ikisi birden olamaz, topla.'), L('$\\frac16 + \\frac16 = \\frac13$', '$\\frac16 + \\frac16 = \\frac13$')),
      say('If they **can** happen together, adding counts the overlap twice. Subtract it once:\n\n$$P(A \\text{ or } B) = P(A) + P(B) - P(A \\text{ and } B)$$\n\nA heart **or** an ace: 13 hearts + 4 aces − 1 (the ace of hearts was counted twice) = 16 cards → $\\frac{16}{52}$.',
        'Aynı anda **olabiliyorlarsa**, toplarken ortak kısmı iki kez saymış oluruz. Bir kez çıkar:\n\n$$P(A \\text{ veya } B) = P(A) + P(B) - P(A \\text{ ve } B)$$\n\nKupa **veya** as: 13 kupa + 4 as − 1 (kupa ası iki kez sayıldı) = 16 kart → $\\frac{16}{52}$.'),
      ask(L('A king **or** a queen?', 'Papaz **veya** kız?'), ['8/52 = 2/13', '7/52', '1/169'], 0,
        L('Can one card be both? No — just add.', 'Bir kart ikisi birden olabilir mi? Hayır, sadece topla.'), L('4 + 4 = 8 cards: $\\frac{8}{52} = \\frac{2}{13}$.', '4 + 4 = 8 kart: $\\frac{8}{52} = \\frac{2}{13}$.')),
      ask(L('A heart **or** a face card (J, Q, K)?', 'Kupa **veya** resimli kart (J, Q, K)?'), ['25/52', '22/52', '12/52'], 1,
        L('13 hearts + 12 face cards — but 3 cards are both (J♥, Q♥, K♥).', '13 kupa + 12 resimli kart; ama 3 kart ikisi birden (J♥, Q♥, K♥).'), L('$13 + 12 - 3 = 22$ cards: $\\frac{22}{52} = \\frac{11}{26}$.', '$13 + 12 - 3 = 22$ kart: $\\frac{22}{52} = \\frac{11}{26}$.')),
      say('**Summary.** "Or" means add. If both can happen at once, subtract the overlap so nothing is counted twice.',
        '**Özet.** "Veya" toplamaktır. İkisi birden olabiliyorsa ortak kısmı çıkar ki hiçbir şey iki kez sayılmasın.'),
    ],
  },
  {
    id: 'c6', title: L('"And": multiplying', '"Ve": çarpmak'),
    goal: L('Independent events: multiply the chances.', 'Bağımsız olaylarda olasılıkları çarp.'),
    steps: [
      say('Two events are **independent** when one tells you nothing about the other — two coin flips, two dice.\n\nThen the chance of "A **and** B" is the product:\n\n$$P(A \\text{ and } B) = P(A) \\times P(B)$$\n\nTwo heads in two flips: $\\frac12 \\times \\frac12 = \\frac14$.',
        'İki olay **bağımsızsa** biri diğeri hakkında hiçbir şey söylemez: iki ayrı para atışı, iki zar gibi.\n\nO zaman "A **ve** B" olasılığı çarpımdır:\n\n$$P(A \\text{ ve } B) = P(A) \\times P(B)$$\n\nİki atışta iki tura: $\\frac12 \\times \\frac12 = \\frac14$.'),
      say('Why multiply? List everything that can happen with two coins: **HH, HT, TH, TT** — 4 equally likely outcomes, and only one of them is HH. So $\\frac14$.',
        'Neden çarpıyoruz? İki parada olabilecek her şeyi yaz: **TT, TY, YT, YY** (T = tura, Y = yazı). 4 eşit olasılıklı sonuç var, TT bunlardan sadece biri. Yani $\\frac14$.'),
      ask(L('Two dice: **both** show 6?', 'İki zar: **ikisi de** 6?'), ['1/6', '1/12', '1/36'], 2,
        L('$\\frac16 \\times \\frac16$', '$\\frac16 \\times \\frac16$'), L('$\\frac16 \\times \\frac16 = \\frac{1}{36}$', '$\\frac16 \\times \\frac16 = \\frac{1}{36}$')),
      num(L('Three coins: all three heads?', 'Üç para: üçü de tura?'), 1 / 8,
        L('Multiply 1/2 three times.', '1/2\'yi üç kez çarp.'), L('$\\left(\\frac12\\right)^3 = \\frac18 = 0.125$', '$\\left(\\frac12\\right)^3 = \\frac18 = 0{,}125$')),
      ask(L('Two coins: **exactly one** head?', 'İki para: **tam bir** tura?'), ['1/4', '1/2', '3/4'], 1,
        L('Look at the list HH, HT, TH, TT. Which ones have exactly one head?', 'TT, TY, YT, YY listesine bak. Hangilerinde tam bir tura var?'), L('HT and TH — two different outcomes out of 4: $\\frac24 = \\frac12$. Beginners often forget that HT and TH are different.', 'TY ve YT: 4 sonuçtan 2\'si, yani $\\frac24 = \\frac12$. Yeni başlayanlar çoğu zaman TY ile YT\'nin farklı sonuçlar olduğunu unutur.')),
      say('**Summary.** "And" (independent) means multiply. When in doubt, list all outcomes and count.',
        '**Özet.** "Ve" (bağımsız olaylar) çarpmaktır. Emin değilsen tüm sonuçları yaz ve say.'),
    ],
  },
  {
    id: 'c7', title: L('Two dice: the 36 squares', 'İki zar: 36 kare'),
    goal: L('See every outcome of two dice at once.', 'İki zarın tüm sonuçlarını bir bakışta gör.'),
    steps: [
      say('Two dice give $6 \\times 6 = 36$ equally likely pairs: (1,1), (1,2), … (6,6). Put them in a 6×6 grid and you can count anything about two dice.',
        'İki zar $6 \\times 6 = 36$ eşit olasılıklı çift verir: (1,1), (1,2), … (6,6). Bunları 6×6\'lık bir tabloya koyarsan iki zarla ilgili her şeyi sayabilirsin.'),
      tryIt('twodice', 'Pick a total: the squares that make it light up. Then roll and watch where you land.', 'Bir toplam seç: o toplamı veren kareler yanar. Sonra zar at ve nereye düştüğüne bak.'),
      ask(L('How many of the 36 squares make a total of **7**?', '36 karenin kaçı **7** toplamını verir?'), ['1', '6', '7'], 1,
        L('(1,6), (2,5), … keep going.', '(1,6), (2,5), … devam et.'), L('(1,6), (2,5), (3,4), (4,3), (5,2), (6,1): 6 squares, so $\\frac{6}{36} = \\frac16$. 7 is the most common total.', '(1,6), (2,5), (3,4), (4,3), (5,2), (6,1): 6 kare, yani $\\frac{6}{36} = \\frac16$. En sık gelen toplam 7.')),
      ask(L('Total of **2**?', 'Toplam **2**?'), ['1/36', '2/36', '1/6'], 0,
        L('Only one way…', 'Tek bir yolu var…'), L('Only (1,1): $\\frac{1}{36}$.', 'Sadece (1,1): $\\frac{1}{36}$.')),
      num(L('Total of **8**? (fraction)', 'Toplam **8**? (kesir)'), 5 / 36,
        L('(2,6), (3,5), (4,4), (5,3), (6,2).', '(2,6), (3,5), (4,4), (5,3), (6,2).'), L('5 squares: $\\frac{5}{36} \\approx 0.139$.', '5 kare: $\\frac{5}{36} \\approx 0{,}139$.')),
      ask(L('Both dice the same (a "double")?', 'İki zarın aynı gelmesi ("çift")?'), ['1/36', '6/36 = 1/6', '1/2'], 1,
        L('The diagonal of the grid.', 'Tablonun köşegeni.'), L('(1,1) … (6,6): 6 squares, $\\frac16$.', '(1,1) … (6,6): 6 kare, $\\frac16$.')),
      say('**Summary.** Two dice = 36 squares. Ways to make each total: 2→1, 3→2, 4→3, 5→4, 6→5, **7→6**, 8→5, 9→4, 10→3, 11→2, 12→1. This little table runs the whole game of craps.',
        '**Özet.** İki zar = 36 kare. Her toplamın yolları: 2→1, 3→2, 4→3, 5→4, 6→5, **7→6**, 8→5, 9→4, 10→3, 11→2, 12→1. Bütün craps oyunu bu küçük tabloyla döner.'),
    ],
  },
  {
    id: 'c8', title: L('When the first draw changes the second', 'İlk çekiliş ikinciyi değiştirince'),
    goal: L('Drawing without putting back; "given that".', 'Geri koymadan çekmek; "biliniyorsa".'),
    steps: [
      say('If you draw a card and **don\'t put it back**, the deck changes. After one ace is gone, 3 aces are left among 51 cards.\n\nTwo aces in a row:\n\n$$\\frac{4}{52} \\times \\frac{3}{51} = \\frac{1}{221}$$',
        'Bir kart çekip **geri koymazsan** deste değişir. Bir as gidince 51 kartın içinde 3 as kalır.\n\nArka arkaya iki as:\n\n$$\\frac{4}{52} \\times \\frac{3}{51} = \\frac{1}{221}$$'),
      tryIt('urn', 'A bag with 3 red and 2 blue balls. Draw without putting back and watch the bag change.', 'Torbada 3 kırmızı, 2 mavi top var. Geri koymadan çek, torbanın nasıl değiştiğine bak.'),
      num(L('Bag: 3 red, 2 blue. Draw two without putting back. Both red?', 'Torba: 3 kırmızı, 2 mavi. Geri koymadan iki top çek. İkisi de kırmızı?'), 3 / 10,
        L('First red: 3/5. Then 2 red are left among 4.', 'İlki kırmızı: 3/5. Sonra 4 topun 2\'si kırmızı.'), L('$\\frac35 \\times \\frac24 = \\frac{6}{20} = \\frac{3}{10}$', '$\\frac35 \\times \\frac24 = \\frac{6}{20} = \\frac{3}{10}$')),
      say('**"Given that"** — sometimes you learn something first. Then only the outcomes that are still possible count.\n\nA die is rolled and you are told it is **even**. Chance it is a 6? The possible outcomes are now just 2, 4, 6, so $\\frac13$.\n\nWritten $P(6 \\mid \\text{even}) = \\frac13$ — read "6 given even".',
        '**"Biliniyorsa"** — bazen önce bir bilgi öğrenirsin. O zaman yalnızca hâlâ mümkün olan sonuçlar sayılır.\n\nZar atıldı ve sana **çift** geldiği söylendi. 6 olma olasılığı? Artık mümkün sonuçlar sadece 2, 4, 6; yani $\\frac13$.\n\nYazılışı $P(6 \\mid \\text{çift}) = \\frac13$, "çift olduğu biliniyorsa 6" diye okunur.'),
      ask(L('The die shows more than 4. Chance it is a 6?', 'Zar 4\'ten büyük geldi. 6 olma olasılığı?'), ['1/6', '1/2', '1/3'], 1,
        L('Which faces are bigger than 4?', '4\'ten büyük yüzler hangileri?'), L('Only 5 and 6 are left: $\\frac12$.', 'Sadece 5 ve 6 kaldı: $\\frac12$.')),
      ask(L('A card is red. Chance it is a heart?', 'Kart kırmızı. Kupa olma olasılığı?'), ['1/4', '1/2', '13/52'], 1,
        L('Among the 26 red cards, how many are hearts?', '26 kırmızı kartın kaçı kupa?'), L('13 of 26: $\\frac12$.', '26\'da 13: $\\frac12$.')),
      say('**Summary.** Without putting back, update the counts after each draw. "Given that" shrinks the list of possible outcomes.',
        '**Özet.** Geri koymadan çekince her çekilişten sonra sayıları güncelle. "Biliniyorsa", mümkün sonuçların listesini küçültür.'),
    ],
  },
  {
    id: 'c9', title: L('"At least one": think backwards', '"En az bir": tersten düşün'),
    goal: L('$P(\\text{at least one}) = 1 - P(\\text{none})$', '$P(\\text{en az bir}) = 1 - P(\\text{hiç})$'),
    steps: [
      say('"At least one six in 4 rolls" has many cases (one six, two sixes…). The opposite has just one: **no six at all**.\n\n$$P(\\text{at least one}) = 1 - P(\\text{none}) = 1 - \\left(\\frac56\\right)^4 \\approx 0.518$$\n\nThis was a famous gambler\'s question in 17th-century France.',
        '"4 atışta en az bir 6" pek çok durum içerir (bir 6, iki 6…). Tersinin ise tek durumu var: **hiç 6 gelmemesi**.\n\n$$P(\\text{en az bir}) = 1 - P(\\text{hiç}) = 1 - \\left(\\frac56\\right)^4 \\approx 0{,}518$$\n\nBu, 17. yüzyıl Fransa\'sında ünlü bir kumarbaz sorusuydu.'),
      ask(L('Two coins: at least one head?', 'İki para: en az bir tura?'), ['1/2', '3/4', '1/4'], 1,
        L('The only way to fail: TT.', 'Tek başarısız durum: YY.'), L('$1 - \\frac14 = \\frac34$', '$1 - \\frac14 = \\frac34$')),
      num(L('Three dice: at least one 6? (decimal)', 'Üç zar: en az bir 6? (ondalık)'), 1 - 125 / 216,
        L('No six on one die: 5/6. On three dice: (5/6)³.', 'Bir zarda 6 gelmemesi: 5/6. Üç zarda: (5/6)³.'), L('$1 - \\frac{125}{216} = \\frac{91}{216} \\approx 0.421$', '$1 - \\frac{125}{216} = \\frac{91}{216} \\approx 0{,}421$')),
      ask(L('A common mistake: "at least one 6 in 6 rolls = 6 × 1/6 = 1, so it is certain." True?', 'Yaygın hata: "6 atışta en az bir 6 = 6 × 1/6 = 1, yani kesin." Doğru mu?'), [L('True', 'Doğru'), L('False — it is about 0.665', 'Yanlış; yaklaşık 0,665')], 1,
        L('Could you roll six times without any 6? Then it is not certain.', 'Altı kez atıp hiç 6 getirmemek mümkün mü? O zaman kesin değil.'), L('$1 - (5/6)^6 \\approx 0.665$. You can\'t just add because the cases overlap (you could get two sixes).', '$1 - (5/6)^6 \\approx 0{,}665$. Durumlar çakıştığı için (iki 6 da gelebilir) basitçe toplayamazsın.')),
      say('**Summary.** For "at least one", compute "none" and subtract from 1.', '**Özet.** "En az bir" için "hiç"i hesapla ve 1\'den çıkar.'),
    ],
  },
  {
    id: 'c10', title: L('Counting: how many ways?', 'Sayma: kaç farklı yol?'),
    goal: L('Multiply choices; order matters or not.', 'Seçenekleri çarp; sıra önemli mi değil mi?'),
    steps: [
      say('**Multiplication rule.** 3 shirts and 2 trousers make $3 \\times 2 = 6$ outfits. A die and a coin together: $6 \\times 2 = 12$ outcomes.',
        '**Çarpma kuralı.** 3 gömlek ve 2 pantolon $3 \\times 2 = 6$ kombin eder. Bir zar ve bir para birlikte: $6 \\times 2 = 12$ sonuç.'),
      say('**Arranging (order matters).** 3 people can stand in a line in $3 \\times 2 \\times 1 = 6$ ways. This is written $3!$ ("3 factorial").',
        '**Sıralamak (sıra önemli).** 3 kişi bir sıraya $3 \\times 2 \\times 1 = 6$ şekilde dizilir. Bu $3!$ ("3 faktöriyel") diye yazılır.'),
      num(L('In how many orders can 4 letters A, B, C, D be written?', 'A, B, C, D harfleri kaç farklı sırada yazılabilir?'), 24,
        L('4 × 3 × 2 × 1', '4 × 3 × 2 × 1'), L('$4! = 24$', '$4! = 24$'), 0),
      say('**Choosing (order doesn\'t matter).** Picking 2 people from 5 for a team: AB is the same team as BA. The count is\n\n$$\\binom{5}{2} = \\frac{5 \\times 4}{2 \\times 1} = 10$$',
        '**Seçmek (sıra önemsiz).** 5 kişiden 2 kişilik takım seçmek: AB ile BA aynı takım. Sayısı\n\n$$\\binom{5}{2} = \\frac{5 \\times 4}{2 \\times 1} = 10$$'),
      num(L('How many different 2-card hands from a 52-card deck?', '52 kartlık desteden kaç farklı 2 kartlık el çıkar?'), 1326,
        L('$\\frac{52 \\times 51}{2}$', '$\\frac{52 \\times 51}{2}$'), L('$\\binom{52}{2} = 1326$ — the number every poker player knows.', '$\\binom{52}{2} = 1326$; her poker oyuncusunun bildiği sayı.'), 0),
      ask(L('How many of those hands are a pair? (13 ranks, 6 pairs per rank)', 'Bu ellerin kaçı çift? (13 değer, her değerde 6 çift)'), ['13', '78', '52'], 1,
        L('13 × 6', '13 × 6'), L('$13 \\times 6 = 78$, so a pocket pair has probability $\\frac{78}{1326} = \\frac{1}{17}$.', '$13 \\times 6 = 78$; yani elde çift gelme olasılığı $\\frac{78}{1326} = \\frac{1}{17}$.')),
      say('**Summary.** Multiply the choices. Order matters → factorials. Order doesn\'t matter → $\\binom{n}{k}$.', '**Özet.** Seçenekleri çarp. Sıra önemliyse faktöriyel, önemli değilse $\\binom{n}{k}$.'),
    ],
  },
  {
    id: 'c11', title: L('Expected value: is the game fair?', 'Beklenen değer: oyun adil mi?'),
    goal: L('The average result per play in the long run.', 'Uzun vadede oyun başına ortalama sonuç.'),
    steps: [
      say('**Expected value** = each result × its probability, all added up. It is what you win or lose *per play on average* over many plays.\n\nGame: a 6 wins you 5 TL, anything else loses 1 TL.\n\n$$5 \\times \\frac16 - 1 \\times \\frac56 = 0$$\n\nOn average you neither win nor lose: the game is **fair**.',
        '**Beklenen değer** = her sonuç × olasılığı, hepsinin toplamı. Çok kez oynayınca *oyun başına ortalama* ne kazanıp ne kaybedeceğini söyler.\n\nOyun: 6 gelirse 5 TL kazanırsın, başka bir şey gelirse 1 TL kaybedersin.\n\n$$5 \\times \\frac16 - 1 \\times \\frac56 = 0$$\n\nOrtalamada ne kazanırsın ne kaybedersin: oyun **adil**.'),
      num(L('The average number shown by one die?', 'Bir zarın ortalama değeri?'), 3.5,
        L('(1+2+3+4+5+6) ÷ 6', '(1+2+3+4+5+6) ÷ 6'), L('$\\frac{21}{6} = 3.5$ — not a face you can roll, but the long-run average.', '$\\frac{21}{6} = 3{,}5$ — atabileceğin bir yüz değil ama uzun vadeli ortalama.'), 0.01),
      num(L('Heads wins 2 TL, tails loses 1 TL. Expected value per flip (TL)?', 'Tura gelirse 2 TL kazan, yazı gelirse 1 TL kaybet. Atış başına beklenen değer (TL)?'), 0.5,
        L('$2 \\times \\frac12 - 1 \\times \\frac12$', '$2 \\times \\frac12 - 1 \\times \\frac12$'), L('$1 - 0.5 = +0.5$ TL per flip — a game in your favour.', '$1 - 0{,}5 = +0{,}5$ TL; lehine bir oyun.'), 0.01),
      ask(L('Roulette (38 pockets): a single number pays 35 to 1. Expected value of a 1 TL bet?', 'Rulet (38 cep): tek sayıya bahis 35\'e 1 öder. 1 TL\'lik bahsin beklenen değeri?'), ['0', L('about −0.053 TL', 'yaklaşık −0,053 TL'), L('about +0.92 TL', 'yaklaşık +0,92 TL')], 1,
        L('Win 35 with probability 1/38, lose 1 with probability 37/38.', '1/38 olasılıkla 35 kazan, 37/38 olasılıkla 1 kaybet.'), L('$35 \\cdot \\frac{1}{38} - \\frac{37}{38} = -\\frac{2}{38} \\approx -0.053$: the casino keeps about 5.3% of every bet. This is the **house edge**.', '$35 \\cdot \\frac{1}{38} - \\frac{37}{38} = -\\frac{2}{38} \\approx -0{,}053$: kumarhane her bahsin yaklaşık %5,3\'ünü alır. Buna **kasa avantajı** denir.')),
      say('**Summary.** Expected value = Σ (result × probability). Positive: good for you over time. Zero: fair. Negative: the house wins in the long run.',
        '**Özet.** Beklenen değer = Σ (sonuç × olasılık). Pozitifse zamanla senin lehine, sıfırsa adil, negatifse uzun vadede kasa kazanır.'),
    ],
  },
  {
    id: 'c12', title: L('Odds vs probability', 'Oran (odds) ve olasılık'),
    goal: L('Reading "5 to 1" and turning it into a probability.', '"5\'e 1"i okumak ve olasılığa çevirmek.'),
    steps: [
      say('Gamblers speak in **odds against**: "bad cases : good cases".\n\nA 6 on a die: 5 faces lose, 1 wins → **5 : 1** against.\n\nBack to probability: $\\frac{1}{5 + 1} = \\frac16$. In general, odds of $a : b$ against mean $P = \\frac{b}{a + b}$.',
        'Kumarbazlar **aleyhte oran** (odds) ile konuşur: "kötü durumlar : iyi durumlar".\n\nZarda 6: 5 yüz kaybettirir, 1 yüz kazandırır → aleyhte **5 : 1**.\n\nOlasılığa geri dönmek için: $\\frac{1}{5 + 1} = \\frac16$. Genel olarak aleyhte $a : b$ oranı $P = \\frac{b}{a + b}$ demektir.'),
      ask(L('Probability 1/4. Odds against?', 'Olasılık 1/4. Aleyhte oran?'), ['4 : 1', '3 : 1', '1 : 3'], 1,
        L('Out of 4 cases, how many are bad?', '4 durumdan kaçı kötü?'), L('3 bad : 1 good → 3 : 1.', '3 kötü : 1 iyi → 3 : 1.')),
      num(L('Odds of 9 : 1 against. Probability?', 'Aleyhte 9 : 1. Olasılık?'), 0.1,
        L('$\\frac{1}{9 + 1}$', '$\\frac{1}{9 + 1}$'), L('$\\frac{1}{10} = 10\\%$', '$\\frac{1}{10} = \\%10$')),
      ask(L('Poker: 9 cards out of 47 complete your flush on the next card. Odds against?', 'Poker: 47 kartın 9\'u bir sonraki kartta floşunu tamamlıyor. Aleyhte oran?'), ['9 : 47', L('38 : 9 ≈ 4.2 : 1', '38 : 9 ≈ 4,2 : 1'), '47 : 9'], 1,
        L('Bad cards : good cards. 47 − 9 = ?', 'Kötü kartlar : iyi kartlar. 47 − 9 = ?'), L('38 bad, 9 good: $38 : 9 \\approx 4.2 : 1$. Dittmar calls these WILLNOTs : WILLs.', '38 kötü, 9 iyi: $38 : 9 \\approx 4{,}2 : 1$. Dittmar bunlara WILLNOTs : WILLs der.')),
      say('**Payout vs true odds.** If a bet whose true odds are 5 : 1 pays only 4 : 1, the difference is the casino\'s profit. Comparing the payout with the true odds is how you see the house edge at a glance.',
        '**Ödeme ve gerçek oran.** Gerçek oranı 5 : 1 olan bir bahis sadece 4 : 1 ödüyorsa aradaki fark kumarhanenin kârıdır. Ödemeyi gerçek oranla karşılaştırınca kasa avantajını bir bakışta görürsün.'),
      say('**Summary.** Odds against $a : b$ ↔ probability $\\frac{b}{a+b}$.', '**Özet.** Aleyhte $a : b$ ↔ olasılık $\\frac{b}{a+b}$.'),
    ],
  },
  {
    id: 'c13', title: L('The long run, and the gambler\'s mistake', 'Uzun vade ve kumarbaz yanılgısı'),
    goal: L('Short runs wander; long runs settle near the true probability.', 'Kısa serilerde sapma olur; uzun vadede oran gerçek olasılığa yaklaşır.'),
    steps: [
      tryIt('lln', 'Flip 10, then 100, then 1,000 coins and watch the share of heads. Early on it jumps around; later it hugs 50%.', 'Önce 10, sonra 100, sonra 1.000 para at ve turaların oranını izle. Başta zıplar, sonra %50\'ye yapışır.'),
      say('This is the **law of large numbers**: the more you repeat, the closer the observed share gets to the true probability. It says nothing about the *next* flip.',
        'Buna **büyük sayılar yasası** denir: ne kadar çok tekrarlarsan gözlenen oran gerçek olasılığa o kadar yaklaşır. *Bir sonraki* atış hakkında ise hiçbir şey söylemez.'),
      ask(L('A fair coin gave 5 tails in a row. Chance of heads on the next flip?', 'Hilesiz para üst üste 5 kez yazı geldi. Sonraki atışta tura olasılığı?'), [L('More than 1/2 — heads is "due"', '1/2\'den fazla; tura "sırası geldi"'), '1/2', L('Less than 1/2 — tails is "hot"', '1/2\'den az; yazı "açıldı"')], 1,
        L('Does the coin remember?', 'Para geçmişi hatırlar mı?'), L('The coin has no memory: still $\\frac12$. Believing a result is "due" is the **gambler\'s fallacy**.', 'Paranın hafızası yok: yine $\\frac12$. Bir sonucun "sırasının geldiğine" inanmak **kumarbaz yanılgısıdır**.')),
      say('**Summary.** Over many tries, frequencies settle at the probability. Each single try is still independent.', '**Özet.** Çok denemede sıklık olasılığa oturur. Ama her tek deneme yine bağımsızdır.'),
    ],
  },
  {
    id: 'c14', title: L('Bayes with counts', 'Sayılarla Bayes'),
    goal: L('Turning "how often A leads to B" into "how often B means A".', '"A ne sıklıkla B\'ye yol açar"ı "B görüldüğünde A olma ihtimali"ne çevirmek.'),
    steps: [
      say('Imagine **100 e-mails**. 20 are spam, 80 are normal.\n\nA filter flags 90% of spam (18 e-mails) and, by mistake, 10% of normal mail (8 e-mails).\n\nAn e-mail is flagged. Chance it really is spam? Count the flagged ones: 18 + 8 = 26, of which 18 are spam:\n\n$$\\frac{18}{26} \\approx 69\\%$$\n\nNot 90%! This "count the people" method is Bayes\' rule without the formula.',
        '**100 e-posta** düşün. 20\'si spam, 80\'i normal.\n\nFiltre spamlerin %90\'ını işaretliyor (18 e-posta) ve yanlışlıkla normal postaların %10\'unu da (8 e-posta).\n\nBir e-posta işaretlendi. Gerçekten spam olma olasılığı? İşaretlenenleri say: 18 + 8 = 26, bunların 18\'i spam:\n\n$$\\frac{18}{26} \\approx \\%69$$\n\n%90 değil! Bu "kafa sayma" yöntemi, formülsüz Bayes kuralıdır.'),
      num(L('1,000 dice games; a loaded die is used in 100 of them. The loaded die rolls a 6 half the time, a fair die 1/6 of the time. You see a 6. Chance the die was loaded? (decimal)', '1.000 zar oyunu; 100\'ünde hileli zar kullanılıyor. Hileli zar yarı yarıya 6 getiriyor, hilesiz zar 1/6. Bir 6 gördün. Zarın hileli olma olasılığı? (ondalık)'), 50 / 200,
        L('Loaded games with a 6: 100 × 1/2 = 50. Fair games with a 6: 900 × 1/6 = 150.', 'Hileli zarla 6: 100 × 1/2 = 50. Hilesiz zarla 6: 900 × 1/6 = 150.'), L('$\\frac{50}{50 + 150} = \\frac{50}{200} = 0.25$', '$\\frac{50}{50 + 150} = \\frac{50}{200} = 0{,}25$'), 0.01),
      say('**Summary.** Start from a round number of cases, split them step by step, then count only the cases that match what you observed.', '**Özet.** Yuvarlak bir sayıdan başla, adım adım böl, sonra yalnızca gözlediğine uyan durumları say.'),
      say('**You have finished the course.** Next steps in the app:\n\n- **Probability Gym** — exact-answer practice.\n- **Gambling Math Lab → Practice → Essential probability** — the same ideas on casino games.\n- Then Bollman\'s and Dittmar\'s chapters, which now build on everything here.',
        '**Kursu bitirdin.** Uygulamada sonraki adımlar:\n\n- **Olasılık Spor Salonu**: kesin cevaplı alıştırmalar.\n- **Kumar Matematiği Lab → Alıştırma → Temel olasılık**: aynı fikirler kumarhane oyunlarında.\n- Sonra Bollman ve Dittmar bölümleri; artık buradaki her şeyin üstüne kuruluyorlar.'),
    ],
  },
];

/** Parse a typed answer: "3/8", "0,375", "37.5%", "%37,5". */
export function parseAnswer(raw: string): number | null {
  let s = raw.trim().replace(/\s+/g, '').replace(',', '.').replace('−', '-');
  let pct = false;
  if (s.startsWith('%')) { pct = true; s = s.slice(1); }
  if (s.endsWith('%')) { pct = true; s = s.slice(0, -1); }
  let v: number;
  const m = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(s);
  if (m) v = +m[1] / +m[2];
  else v = Number(s);
  if (!s || !Number.isFinite(v)) return null;
  return pct ? v / 100 : v;
}

/** For a wrong answer: the typed value written over the question's own denominator ("0.1667" on a
 * 5/36 question → 6/36), so the learner sees what they actually counted. Null when it doesn't apply. */
export function answerAsFraction(step: Extract<Step, { k: 'num' }>, raw: string): { k: number; d: number } | null {
  const v = parseAnswer(raw);
  if (v === null || !(step.value > 0 && step.value < 1) || !(v > 0 && v < 1)) return null;
  let d = 0;
  for (let n = 2; n <= 5000; n++) if (Math.abs(step.value * n - Math.round(step.value * n)) < 1e-7) { d = n; break; }
  if (!d) return null;
  const k = Math.round(v * d);
  if (k <= 0 || Math.abs(v * d - k) > 0.02 * Math.max(1, k)) return null;
  return { k, d };
}

export function checkNum(step: Extract<Step, { k: 'num' }>, raw: string): boolean {
  const v = parseAnswer(raw);
  if (v === null) return false;
  const tol = step.tol ?? 0.006;
  if (Math.abs(v - step.value) <= tol + 1e-9) return true;
  // "1 in N" answers typed as a fraction: 1/4165 for N = 4165
  if (step.value > 1 && v > 0 && v < 1 && Math.abs(1 / v - step.value) <= tol + 1e-9) return true;
  // a probability typed as a percentage without the % sign ("12.5" for 0.125)
  return step.value <= 1 && v > 1 && Math.abs(v / 100 - step.value) <= tol + 1e-9;
}
