/**
 * "Combinatorics for gambling" — the counting tools behind every casino and poker probability,
 * each taught with a gambling example and then used on the games: lotteries and keno, poker hands,
 * Hold'em, dice and craps, blackjack and baccarat, roulette runs. Same lesson format as the
 * probability course (one idea per step, one question after each idea, hint before the answer).
 * Every number here was checked with exact arithmetic (see tests/combinatorics-course.test.ts).
 */
import { L } from '../../i18n/core';
import type { CLesson, Step, Widget } from './probability';

const say = (en: string, tr: string): Step => ({ k: 'say', md: L(en, tr) });
const tryIt = (w: Widget, en: string, tr: string): Step => ({ k: 'try', w, md: L(en, tr) });
const ask = (md: L, choices: (L | string)[], correct: number, hint: L, why: L): Step => ({ k: 'ask', md, choices, correct, hint, why });
const num = (md: L, value: number, hint: L, why: L, tol = 0.006): Step => ({ k: 'num', md, value, tol, hint, why });

export const COMBI: CLesson[] = [
  {
    id: 'k1', title: L('Why gamblers need counting', 'Kumarda neden saymak gerekir'),
    goal: L('Probability = favourable ÷ total — and the totals are huge.', 'Olasılık = istenen ÷ tümü; ama "tümü" devasa sayılar.'),
    steps: [
      say('Every casino probability is **favourable outcomes ÷ all outcomes** (when they are equally likely). With one die you can list the 6 outcomes. With five cards there are **2,598,960** possible hands — nobody lists those. **Combinatorics** is the set of tools for counting without listing.',
        'Kumarhanedeki her olasılık **istenen sonuçlar ÷ tüm sonuçlar**dır (sonuçlar eşit olasılıklıysa). Tek zarda 6 sonucu tek tek yazabilirsin. Beş kartta ise **2.598.960** farklı el var; bunu kimse tek tek yazamaz. **Kombinatorik**, yazmadan saymanın araçlarıdır.'),
      say('**Rule 1 — the multiplication rule.** If a first step can happen in $a$ ways and a second in $b$ ways, together they happen in $a \\times b$ ways.\n\n- A die and a coin: $6 \\times 2 = 12$ outcomes.\n- Two dice: $6 \\times 6 = 36$ — the grid behind craps.\n- First card then second card (no putting back): $52 \\times 51 = 2{,}652$ ordered pairs.',
        '**Kural 1: çarpma kuralı.** Birinci adım $a$ yolla, ikincisi $b$ yolla olabiliyorsa ikisi birlikte $a \\times b$ yolla olur.\n\n- Bir zar ve bir para: $6 \\times 2 = 12$ sonuç.\n- İki zar: $6 \\times 6 = 36$; craps\'in arkasındaki tablo.\n- Önce bir kart, sonra ikinci kart (geri koymadan): $52 \\times 51 = 2{,}652$ sıralı çift.'),
      num(L('How many outcomes do **three dice** have (as in Chuck-a-luck or Sic Bo)?', '**Üç zarın** (Chuck-a-luck veya Sic Bo gibi) kaç sonucu var?'), 216,
        L('6 × 6 × 6', '6 × 6 × 6'), L('$6^3 = 216$ equally likely outcomes.', '$6^3 = 216$ eşit olasılıklı sonuç.'), 0),
      num(L('A roulette wheel (38 pockets) is spun twice. How many ordered pairs of results?', 'Rulet çarkı (38 cep) iki kez çevriliyor. Kaç sıralı sonuç çifti var?'), 1444,
        L('Each spin has 38 results and spins are independent.', 'Her çevirmede 38 sonuç var ve çevirmeler bağımsız.'), L('$38 \\times 38 = 1{,}444$.', '$38 \\times 38 = 1{,}444$.'), 0),
      say('**Summary.** Count the ways step by step and multiply. The next lessons add two refinements: when **order matters** and when it **doesn\'t**.',
        '**Özet.** Yolları adım adım say ve çarp. Sonraki derslerde iki ince ayar geliyor: **sıra önemliyse** ve **önemli değilse**.'),
    ],
  },
  {
    id: 'k2', title: L('Order matters: factorials and permutations', 'Sıra önemli: faktöriyel ve permütasyon'),
    goal: L('Arranging things in order — trifectas, shuffles.', 'Şeyleri sıraya dizmek: trifecta, deste karıştırma.'),
    steps: [
      say('**Factorial.** $n!$ ("n factorial") $= n \\times (n-1) \\times \\dots \\times 1$ is the number of ways to put $n$ different things in order. $3! = 6$, $5! = 120$, and by convention $0! = 1$.\n\nA shuffled deck is one of $52! \\approx 8.07 \\times 10^{67}$ orders — almost certainly an order no deck in history has ever had.',
        '**Faktöriyel.** $n!$ ("n faktöriyel") $= n \\times (n-1) \\times \\dots \\times 1$, $n$ farklı şeyin kaç farklı sırada dizilebileceğidir. $3! = 6$, $5! = 120$ ve kural olarak $0! = 1$.\n\nKarıştırılmış bir deste $52! \\approx 8{,}07 \\times 10^{67}$ sıradan biridir; büyük ihtimalle tarihte hiçbir destenin almadığı bir sıra.'),
      say('**Permutation.** Choosing $k$ things **in order** from $n$:\n\n$$P(n,k) = n \\times (n-1) \\times \\dots \\times (n-k+1) = \\frac{n!}{(n-k)!}$$\n\nA **trifecta** bet in an 8-horse race names 1st, 2nd and 3rd in order: $8 \\times 7 \\times 6 = 336$ possible results.',
        '**Permütasyon.** $n$ şeyden $k$ tanesini **sıralı** seçmek:\n\n$$P(n,k) = n \\times (n-1) \\times \\dots \\times (n-k+1) = \\frac{n!}{(n-k)!}$$\n\n8 atlı bir koşuda **trifecta** bahsi 1., 2. ve 3.\'yü sırasıyla tahmin eder: $8 \\times 7 \\times 6 = 336$ olası sonuç.'),
      num(L('An **exacta** names 1st and 2nd in order. How many results in a 10-horse race?', '**Exacta** 1. ve 2.\'yi sırasıyla tahmin eder. 10 atlı koşuda kaç sonuç var?'), 90,
        L('10 choices for the winner, then 9 for second.', 'Birinci için 10 seçenek, ikinci için 9.'), L('$10 \\times 9 = 90$; a random exacta wins with probability $\\frac{1}{90}$.', '$10 \\times 9 = 90$; rastgele bir exacta $\\frac{1}{90}$ olasılıkla kazanır.'), 0),
      num(L('In how many orders can the 5 cards of one poker hand be dealt?', 'Bir poker elindeki 5 kart kaç farklı sırada dağıtılabilir?'), 120,
        L('5!', '5!'), L('$5! = 120$. Keep this in mind: it is exactly why the next lesson divides by $k!$.', '$5! = 120$. Bunu aklında tut: bir sonraki derste tam da bu yüzden $k!$\'ya böleceğiz.'), 0),
      say('**Summary.** Order matters → multiply down: $n(n-1)\\cdots$. All $n$ things in order → $n!$.', '**Özet.** Sıra önemliyse aşağı doğru çarp: $n(n-1)\\cdots$. $n$ şeyin hepsi sırayla → $n!$.'),
    ],
  },
  {
    id: 'k3', title: L('Order doesn’t matter: combinations', 'Sıra önemsiz: kombinasyon'),
    goal: L('Hands, tickets and subsets: “n choose k”.', 'Eller, kuponlar ve alt kümeler: “n’nin k’lı kombinasyonu”.'),
    steps: [
      say('A poker hand is a **set** of cards: A♠K♠ is the same hand as K♠A♠. Counting ordered deals counts each hand $k!$ times, so divide:\n\n$$\\binom{n}{k} = \\frac{n!}{k!\\,(n-k)!} = \\frac{n(n-1)\\cdots(n-k+1)}{k!}$$\n\nRead $\\binom{n}{k}$ as "**n choose k**". It is also written $C(n,k)$ or ${}_nC_k$.',
        'Bir poker eli kartlardan oluşan bir **kümedir**: A♠K♠ ile K♠A♠ aynı eldir. Sıralı dağıtımları sayınca her eli $k!$ kez sayarız; o yüzden böleriz:\n\n$$\\binom{n}{k} = \\frac{n!}{k!\\,(n-k)!} = \\frac{n(n-1)\\cdots(n-k+1)}{k!}$$\n\n$\\binom{n}{k}$ "**n\'nin k\'lı kombinasyonu**" diye okunur; $C(n,k)$ ya da ${}_nC_k$ diye de yazılır.'),
      num(L('How many different 2-card Hold’em starting hands are there? $\\binom{52}{2} = ?$', 'Kaç farklı 2 kartlık Hold’em başlangıç eli var? $\\binom{52}{2} = ?$'), 1326,
        L('$\\frac{52 \\times 51}{2}$', '$\\frac{52 \\times 51}{2}$'), L('$\\frac{52 \\cdot 51}{2} = 1{,}326$ — the denominator of every pre-flop probability.', '$\\frac{52 \\cdot 51}{2} = 1{,}326$; her flop öncesi olasılığın paydası.'), 0),
      ask(L('How many 5-card poker hands are there? $\\binom{52}{5} = ?$', 'Kaç farklı 5 kartlık poker eli var? $\\binom{52}{5} = ?$'), ['311,875,200', '2,598,960', '1,326'], 1,
        L('$\\frac{52 \\cdot 51 \\cdot 50 \\cdot 49 \\cdot 48}{5!}$ — the ordered count divided by 120.', '$\\frac{52 \\cdot 51 \\cdot 50 \\cdot 49 \\cdot 48}{5!}$; sıralı sayının 120\'ye bölümü.'), L('$311{,}875{,}200 \\div 120 = 2{,}598{,}960$ hands. 311,875,200 is the ordered count — the classic mistake.', '$311{,}875{,}200 \\div 120 = 2{,}598{,}960$ el. 311.875.200 sıralı sayı; klasik hata budur.')),
      num(L('Omaha deals 4 hole cards. How many starting hands? $\\binom{52}{4}$', 'Omaha’da 4 kapalı kart dağıtılır. Kaç başlangıç eli var? $\\binom{52}{4}$'), 270725,
        L('$\\frac{52 \\cdot 51 \\cdot 50 \\cdot 49}{4 \\cdot 3 \\cdot 2 \\cdot 1}$', '$\\frac{52 \\cdot 51 \\cdot 50 \\cdot 49}{4 \\cdot 3 \\cdot 2 \\cdot 1}$'), L('$270{,}725$ — the total in Dittmar’s Omaha tables.', '$270{,}725$; Dittmar’ın Omaha tablolarındaki toplam.'), 0),
      ask(L('Which question needs a **combination**, not a permutation?', 'Hangi soru permütasyon değil **kombinasyon** gerektirir?'), [L('How many trifecta results in a 10-horse race?', '10 atlı koşuda kaç trifecta sonucu var?'), L('How many 6-number lottery tickets from 49 numbers?', '49 sayıdan kaç farklı 6\'lı loto kuponu yapılır?'), L('In how many orders can a deck be shuffled?', 'Bir deste kaç farklı sırada karıştırılabilir?')], 1,
        L('Ask: does swapping two items give a different result?', 'Kendine sor: iki öğenin yerini değiştirmek farklı bir sonuç verir mi?'), L('A lottery ticket {3, 17, 22, …} is the same whatever order you write it: combination. Trifectas and shuffles depend on order.', 'Loto kuponu {3, 17, 22, …} hangi sırayla yazarsan yaz aynıdır: kombinasyon. Trifecta ve karıştırma ise sıraya bağlıdır.')),
      say('**Summary.** Order matters → $P(n,k)$. Order doesn’t → $\\binom{n}{k} = P(n,k) / k!$. Hands, tickets and boards are combinations.', '**Özet.** Sıra önemliyse $P(n,k)$, önemsizse $\\binom{n}{k} = P(n,k) / k!$. Eller, kuponlar ve masadaki kartlar kombinasyondur.'),
    ],
  },
  {
    id: 'k4', title: L('Shortcuts: symmetry and Pascal’s triangle', 'Kısayollar: simetri ve Pascal üçgeni'),
    goal: L('Rules that make big counts easy.', 'Büyük sayıları kolaylaştıran kurallar.'),
    steps: [
      say('Three facts save a lot of work:\n\n- **Symmetry:** $\\binom{n}{k} = \\binom{n}{n-k}$ — choosing the 6 numbers you play is the same as choosing the 43 you don’t.\n- **Edges:** $\\binom{n}{0} = \\binom{n}{n} = 1$, $\\binom{n}{1} = n$.\n- **All subsets:** $\\binom{n}{0} + \\binom{n}{1} + \\dots + \\binom{n}{n} = 2^n$.',
        'Üç gerçek çok iş kurtarır:\n\n- **Simetri:** $\\binom{n}{k} = \\binom{n}{n-k}$; oynadığın 6 sayıyı seçmek, oynamadığın 43 sayıyı seçmekle aynıdır.\n- **Kenarlar:** $\\binom{n}{0} = \\binom{n}{n} = 1$, $\\binom{n}{1} = n$.\n- **Tüm alt kümeler:** $\\binom{n}{0} + \\binom{n}{1} + \\dots + \\binom{n}{n} = 2^n$.'),
      say('**Pascal’s triangle.** Each number is the sum of the two above it, and row $n$ lists $\\binom{n}{0}, \\binom{n}{1}, \\dots$\n\n```\n        1\n       1 1\n      1 2 1\n     1 3 3 1\n    1 4 6 4 1\n  1 5 10 10 5 1\n```\n\nRow 5 says: of the $2^5 = 32$ head/tail patterns in 5 flips, 10 have exactly 2 heads.',
        '**Pascal üçgeni.** Her sayı üstündeki iki sayının toplamıdır ve $n$. satır $\\binom{n}{0}, \\binom{n}{1}, \\dots$ değerlerini verir.\n\n```\n        1\n       1 1\n      1 2 1\n     1 3 3 1\n    1 4 6 4 1\n  1 5 10 10 5 1\n```\n\n5. satır şunu söyler: 5 atıştaki $2^5 = 32$ yazı/tura dizisinin 10 tanesinde tam 2 tura var.'),
      ask(L('$\\binom{49}{43} = ?$', '$\\binom{49}{43} = ?$'), ['13,983,816', '43', '2,598,960'], 0,
        L('Use symmetry: 49 − 43 = 6.', 'Simetriyi kullan: 49 − 43 = 6.'), L('$\\binom{49}{43} = \\binom{49}{6} = 13{,}983{,}816$ — the number of 6/49 lottery tickets.', '$\\binom{49}{43} = \\binom{49}{6} = 13{,}983{,}816$; 6/49 lotosundaki kupon sayısı.')),
      num(L('A side bet pays on any subset of 5 marked cards appearing (including none). How many subsets of 5 cards are there?', 'Bir yan bahis, işaretli 5 kartın herhangi bir alt kümesine (hiçbiri dahil) ödeme yapıyor. 5 kartın kaç alt kümesi var?'), 32,
        L('$2^n$', '$2^n$'), L('$2^5 = 32$ (each card is either in or out).', '$2^5 = 32$ (her kart ya içeride ya dışarıda).'), 0),
      say('**Summary.** Flip $k$ to $n-k$ when it is smaller; read small values straight off Pascal’s triangle.', '**Özet.** $n-k$ daha küçükse $k$ yerine onu kullan; küçük değerleri doğrudan Pascal üçgeninden oku.'),
    ],
  },
  {
    id: 'k5', title: L('Lotteries and keno: the hypergeometric count', 'Loto ve keno: hipergeometrik sayım'),
    goal: L('“Exactly k of my numbers come up” = choose the hits × choose the misses.', '"Sayılarımın tam k tanesi çıkar" = isabetleri seç × ıskaları seç.'),
    steps: [
      say('**6/49 lottery.** You pick 6 of 49; 6 are drawn. Only one ticket in $\\binom{49}{6} = 13{,}983{,}816$ wins the jackpot.\n\nFor **exactly 3 matches**: choose which 3 of your 6 numbers hit, $\\binom{6}{3}$, and which 3 of the 43 other numbers fill the draw, $\\binom{43}{3}$:\n\n$$P(3) = \\frac{\\binom{6}{3}\\binom{43}{3}}{\\binom{49}{6}} = \\frac{20 \\times 12{,}341}{13{,}983{,}816} \\approx 0.0177$$',
        '**6/49 loto.** 49 sayıdan 6\'sını seçersin; 6 sayı çekilir. Büyük ikramiyeyi $\\binom{49}{6} = 13{,}983{,}816$ kupondan yalnızca biri kazanır.\n\n**Tam 3 bilmek** için: 6 sayının hangi 3\'ünün tuttuğunu seç, $\\binom{6}{3}$; çekilişin geri kalan 3 sayısını diğer 43 sayıdan seç, $\\binom{43}{3}$:\n\n$$P(3) = \\frac{\\binom{6}{3}\\binom{43}{3}}{\\binom{49}{6}} = \\frac{20 \\times 12{,}341}{13{,}983{,}816} \\approx 0{,}0177$$'),
      say('This "**hits × misses ÷ total**" pattern is the **hypergeometric** count:\n\n$$P(k \\text{ hits}) = \\frac{\\binom{K}{k}\\binom{N-K}{n-k}}{\\binom{N}{n}}$$\n\n$N$ items in all, $K$ of them "good", $n$ drawn, $k$ good ones wanted. Lotteries, keno, cards dealt from a deck — all the same formula.',
        'Bu "**isabetler × ıskalar ÷ tümü**" kalıbına **hipergeometrik** sayım denir:\n\n$$P(k \\text{ isabet}) = \\frac{\\binom{K}{k}\\binom{N-K}{n-k}}{\\binom{N}{n}}$$\n\nToplam $N$ öğe, bunların $K$ tanesi "iyi", $n$ tane çekiliyor, $k$ iyi isteniyor. Loto, keno, desteden dağıtılan kartlar: hepsi aynı formül.'),
      num(L('6/49: probability of the jackpot (all 6)? Type it as 1/…', '6/49: büyük ikramiye (6\'sı da) olasılığı? 1/… şeklinde yaz.'), 1 / 13983816,
        L('One winning ticket out of $\\binom{49}{6}$.', '$\\binom{49}{6}$ kupondan biri kazanır.'), L('$\\frac{1}{13{,}983{,}816} \\approx 7.15 \\times 10^{-8}$.', '$\\frac{1}{13{,}983{,}816} \\approx 7{,}15 \\times 10^{-8}$.'), 1e-9),
      num(L('**Keno:** 80 numbers, 20 are drawn. You mark 2. Probability both are drawn? (decimal)', '**Keno:** 80 sayı var, 20\'si çekiliyor. 2 sayı işaretledin. İkisinin de çekilme olasılığı? (ondalık)'), 190 / 3160,
        L('Good outcomes: choose both from the 20 drawn, $\\binom{20}{2}$. All: $\\binom{80}{2}$.', 'İyi sonuçlar: ikisini çekilen 20\'den seç, $\\binom{20}{2}$. Tümü: $\\binom{80}{2}$.'), L('$\\frac{\\binom{20}{2}}{\\binom{80}{2}} = \\frac{190}{3{,}160} \\approx 0.0601$. (Marking 1 number: $\\frac{20}{80} = 0.25$.)', '$\\frac{\\binom{20}{2}}{\\binom{80}{2}} = \\frac{190}{3{,}160} \\approx 0{,}0601$. (Tek sayı işaretlersen: $\\frac{20}{80} = 0{,}25$.)'), 0.001),
      ask(L('In the 6/49 formula for exactly 3 matches, what does $\\binom{43}{3}$ count?', '6/49\'da tam 3 bilme formülünde $\\binom{43}{3}$ neyi sayar?'), [L('The ways to choose your 3 winning numbers', 'Tutan 3 sayını seçme yollarını'), L('The ways the other 3 drawn numbers come from the 43 you didn’t pick', 'Çekilen diğer 3 sayının, seçmediğin 43 sayıdan gelme yollarını'), L('All possible tickets', 'Tüm olası kuponları')], 1,
        L('49 − 6 = 43: which numbers are those?', '49 − 6 = 43: bunlar hangi sayılar?'), L('The misses: the drawn numbers you did not pick. Hits come from your 6, misses from the other 43.', 'Iskalar: çekilen ama senin seçmediğin sayılar. İsabetler senin 6 sayından, ıskalar diğer 43 sayıdan gelir.')),
      say('**Summary.** Exactly $k$ good ones = $\\binom{\\text{good}}{k}\\binom{\\text{bad}}{\\text{rest}} \\div \\binom{\\text{all}}{\\text{drawn}}$.', '**Özet.** Tam $k$ iyi = $\\binom{\\text{iyi}}{k}\\binom{\\text{kötü}}{\\text{kalan}} \\div \\binom{\\text{tümü}}{\\text{çekilen}}$.'),
    ],
  },
  {
    id: 'k6', title: L('Counting every poker hand', 'Bütün poker ellerini saymak'),
    goal: L('Pick ranks first, then suits — and never count twice.', 'Önce değerleri, sonra renkleri seç; hiçbir şeyi iki kez sayma.'),
    steps: [
      say('Recipe for any 5-card hand: **choose the ranks, then the suits for each rank**, and multiply.\n\n**Four of a kind:** rank of the quads $13$ × all four suits $\\binom44 = 1$ × fifth card $48$ = **624**.\n\n**Full house:** trips rank $13$ × $\\binom43$ suits × pair rank $12$ × $\\binom42$ suits $= 13 \\cdot 4 \\cdot 12 \\cdot 6 =$ **3,744**.',
        'Herhangi bir 5 kartlık el için tarif: **önce değerleri, sonra her değerin renklerini seç** ve çarp.\n\n**Kare (four of a kind):** karenin değeri $13$ × dört renk $\\binom44 = 1$ × beşinci kart $48$ = **624**.\n\n**Full house:** üçlünün değeri $13$ × $\\binom43$ renk × çiftin değeri $12$ × $\\binom42$ renk $= 13 \\cdot 4 \\cdot 12 \\cdot 6 =$ **3.744**.'),
      say('**Watch the double counting.** In **two pair** the two pair ranks are chosen **together**: $\\binom{13}{2}$, not $13 \\times 12$ (which would count "kings and fives" and "fives and kings" separately).\n\n$$\\binom{13}{2}\\binom42^2 \\times 44 = 78 \\cdot 36 \\cdot 44 = 123{,}552$$\n\nThe fifth card: any of the 44 cards of the other 11 ranks.',
        '**Çift saymaya dikkat.** **İki çift**te iki çiftin değerleri **birlikte** seçilir: $\\binom{13}{2}$; $13 \\times 12$ değil (o, "papaz ve beşli" ile "beşli ve papaz"ı ayrı sayar).\n\n$$\\binom{13}{2}\\binom42^2 \\times 44 = 78 \\cdot 36 \\cdot 44 = 123{,}552$$\n\nBeşinci kart: diğer 11 değerin 44 kartından biri.'),
      ask(L('Why is a **straight** $10 \\cdot 4^5 - 40$?', '**Kent (straight)** neden $10 \\cdot 4^5 - 40$?'), [L('10 possible top cards, any suit for each of the 5 cards, minus the 40 straight flushes', '10 olası en yüksek kart, 5 kartın her biri için herhangi bir renk, eksi 40 sıralı floş'), L('10 ranks × 4 suits, minus 40 jokers', '10 değer × 4 renk, eksi 40 joker'), L('It is just a rule to memorise', 'Ezberlenecek bir kural')], 0,
        L('A straight is 5 consecutive ranks; A-2-3-4-5 up to 10-J-Q-K-A gives 10 sequences.', 'Kent 5 ardışık değerdir; A-2-3-4-5\'ten 10-J-Q-K-A\'ya kadar 10 dizi var.'), L('$10 \\times 4^5 = 10{,}240$ includes the 40 hands that are also all one suit (straight flushes, royals included), which rank higher — subtract them: **10,200**.', '$10 \\times 4^5 = 10{,}240$, aynı zamanda tek renk olan 40 eli de (royal dahil sıralı floşlar) içerir; onlar daha üst el, çıkar: **10.200**.')),
      num(L('Probability of being dealt **four of a kind**: type it as 1 in N — enter N.', '**Kare** gelme olasılığı: 1/N olarak; N\'yi yaz.'), 4165,
        L('$\\binom{52}{5} \\div 624$', '$\\binom{52}{5} \\div 624$'), L('$2{,}598{,}960 / 624 = 4{,}165$: one hand in 4,165.', '$2{,}598{,}960 / 624 = 4{,}165$: 4.165 elde bir.'), 0.5),
      say('**The full table** (5 cards, 2,598,960 hands):\n\n| Hand | Count | How |\n|---|---:|---|\n| Straight flush (incl. royal) | 40 | $10 \\times 4$ |\n| Four of a kind | 624 | $13 \\cdot 48$ |\n| Full house | 3,744 | $13\\binom43 \\cdot 12\\binom42$ |\n| Flush | 5,108 | $4\\binom{13}{5} - 40$ |\n| Straight | 10,200 | $10 \\cdot 4^5 - 40$ |\n| Three of a kind | 54,912 | $13\\binom43\\binom{12}{2}4^2$ |\n| Two pair | 123,552 | $\\binom{13}{2}\\binom42^2 \\cdot 44$ |\n| One pair | 1,098,240 | $13\\binom42\\binom{12}{3}4^3$ |\n| Nothing | 1,302,540 | the rest |',
        '**Tam tablo** (5 kart, 2.598.960 el):\n\n| El | Sayı | Nasıl |\n|---|---:|---|\n| Sıralı floş (royal dahil) | 40 | $10 \\times 4$ |\n| Kare | 624 | $13 \\cdot 48$ |\n| Full house | 3.744 | $13\\binom43 \\cdot 12\\binom42$ |\n| Floş | 5.108 | $4\\binom{13}{5} - 40$ |\n| Kent | 10.200 | $10 \\cdot 4^5 - 40$ |\n| Üçlü | 54.912 | $13\\binom43\\binom{12}{2}4^2$ |\n| İki çift | 123.552 | $\\binom{13}{2}\\binom42^2 \\cdot 44$ |\n| Tek çift | 1.098.240 | $13\\binom42\\binom{12}{3}4^3$ |\n| Hiçbiri | 1.302.540 | geri kalanı |'),
    ],
  },
  {
    id: 'k7', title: L('Hold’em: hands, flops and draws', 'Hold’em: eller, floplar ve çekişler'),
    goal: L('The same counting on the poker table.', 'Aynı sayma, poker masasında.'),
    steps: [
      say('**Starting hands** (out of $\\binom{52}{2} = 1{,}326$):\n\n- A specific pair, e.g. AA: $\\binom42 = 6$ → $\\frac{6}{1326} = \\frac{1}{221}$.\n- Any pair: $13 \\times 6 = 78$ → $\\frac{1}{17}$.\n- Two suited cards: $4\\binom{13}{2} = 312$.\n- AK (any suits): $4 \\times 4 = 16$.',
        '**Başlangıç elleri** ($\\binom{52}{2} = 1{,}326$ elden):\n\n- Belirli bir çift, örn. AA: $\\binom42 = 6$ → $\\frac{6}{1326} = \\frac{1}{221}$.\n- Herhangi bir çift: $13 \\times 6 = 78$ → $\\frac{1}{17}$.\n- Aynı renk iki kart: $4\\binom{13}{2} = 312$.\n- AK (herhangi renk): $4 \\times 4 = 16$.'),
      say('**The flop** is a 3-card set from the 50 unseen cards: $\\binom{50}{3} = 19{,}600$ flops.\n\nWith a pocket pair, chance the flop holds **at least one** of the 2 cards of your rank (a set or better) — count the flops with **none** and subtract:\n\n$$1 - \\frac{\\binom{48}{3}}{\\binom{50}{3}} = 1 - \\frac{17{,}296}{19{,}600} \\approx 0.1176$$\n\nAbout 1 flop in 8.5.',
        '**Flop**, görünmeyen 50 karttan 3 kartlık bir kümedir: $\\binom{50}{3} = 19{,}600$ flop.\n\nElde çift varken flopta senin değerindeki 2 karttan **en az birinin** gelme olasılığı (set ya da daha iyisi): **hiç gelmeyen** flopları say ve çıkar:\n\n$$1 - \\frac{\\binom{48}{3}}{\\binom{50}{3}} = 1 - \\frac{17{,}296}{19{,}600} \\approx 0{,}1176$$\n\nYaklaşık 8,5 flopta bir.'),
      num(L('Flush draw on the flop: 9 of your suit among 47 unseen cards. Probability of hitting by the river (two cards to come)? (decimal)', 'Flopta floş çekişi: görünmeyen 47 kartın 9\'u senin renginde. River\'a kadar (iki kart kala) tutma olasılığı? (ondalık)'), 1 - 703 / 1081,
        L('Count the turn–river pairs with **no** flush card: $\\binom{38}{2}$ of $\\binom{47}{2}$.', 'Hiç floş kartı içermeyen turn–river çiftlerini say: $\\binom{47}{2}$ içinden $\\binom{38}{2}$.'), L('$1 - \\frac{703}{1{,}081} = \\frac{378}{1{,}081} \\approx 0.350$ — the 1.86 : 1 in Dittmar’s table.', '$1 - \\frac{703}{1{,}081} = \\frac{378}{1{,}081} \\approx 0{,}350$; Dittmar’ın tablosundaki 1,86 : 1.'), 0.003),
      num(L('Backdoor flush: you need both turn and river from the 10 cards of your suit left among 47. Probability? (decimal)', 'Backdoor floş: turn ve river\'ın ikisinin de, 47 kart içinde kalan 10 renk kartından gelmesi gerekiyor. Olasılık? (ondalık)'), 45 / 1081,
        L('$\\binom{10}{2}$ good pairs out of $\\binom{47}{2}$.', '$\\binom{47}{2}$ çiftten $\\binom{10}{2}$ iyi çift.'), L('$\\frac{45}{1{,}081} \\approx 0.0416$ (23 : 1).', '$\\frac{45}{1{,}081} \\approx 0{,}0416$ (23 : 1).'), 0.002),
      say('**Summary.** Pre-flop totals: 1,326; flops: 19,600; turn–river pairs: 1,081. "At least one" is easiest as 1 − (none).', '**Özet.** Flop öncesi toplam 1.326; flop 19.600; turn–river çiftleri 1.081. "En az bir" en kolay 1 − (hiç) diye hesaplanır.'),
    ],
  },
  {
    id: 'k8', title: L('Dice and craps: counting sums', 'Zar ve craps: toplamları saymak'),
    goal: L('Ordered outcomes are what is equally likely.', 'Eşit olasılıklı olan şey sıralı sonuçlardır.'),
    steps: [
      say('With dice, count **ordered** outcomes: (2,5) and (5,2) are different, equally likely rolls. That is why 7 (six ways) beats 12 (one way).',
        'Zarlarda **sıralı** sonuçları say: (2,5) ve (5,2) farklı, eşit olasılıklı atışlardır. 7\'nin (altı yol) 12\'yi (tek yol) geçmesinin sebebi budur.'),
      tryIt('twodice', 'Pick a total and count its squares: those are the ordered ways.', 'Bir toplam seç ve karelerini say: bunlar sıralı yollardır.'),
      say('**Galileo’s puzzle.** Gamblers noticed that with three dice a total of 10 comes up more often than 9, although both can be written in six ways as sets ({6,3,1}, {5,4,1}, …). Count ordered rolls instead: **27** ways for 10, **25** for 9, out of 216.',
        '**Galileo’nun bulmacası.** Kumarbazlar üç zarda 10 toplamının 9\'dan daha sık geldiğini fark etti; oysa ikisi de küme olarak altı şekilde yazılır ({6,3,1}, {5,4,1}, …). Sıralı atışları sayınca: 216\'da 10 için **27**, 9 için **25** yol.'),
      num(L('Three dice: probability the total is 10? (decimal)', 'Üç zar: toplamın 10 olma olasılığı? (ondalık)'), 27 / 216,
        L('27 ordered ways out of 216.', '216\'da 27 sıralı yol.'), L('$\\frac{27}{216} = 0.125$; for 9 it is $\\frac{25}{216} \\approx 0.116$.', '$\\frac{27}{216} = 0{,}125$; 9 için $\\frac{25}{216} \\approx 0{,}116$.'), 0.002),
      ask(L('Why does {6,3,1} count as 6 rolls but {3,3,3} as only 1?', '{6,3,1} neden 6 atış, {3,3,3} ise yalnızca 1 atış sayılır?'), [L('Three different faces can be arranged in 3! = 6 orders; three equal faces in only one', 'Üç farklı yüz 3! = 6 sırada dizilir; üç aynı yüz tek şekilde'), L('Because 3 is a lucky number', 'Çünkü 3 şanslı sayı')], 0,
        L('How many orders do three different things have?', 'Üç farklı şeyin kaç sırası var?'), L('Permutations of the faces: $3! = 6$ for all different, $\\frac{3!}{2!} = 3$ for a pair, 1 for triples.', 'Yüzlerin permütasyonları: hepsi farklıysa $3! = 6$, bir çift varsa $\\frac{3!}{2!} = 3$, üçü aynıysa 1.')),
      say('**Summary.** Dice probabilities use ordered outcomes: two dice 36, three dice 216.', '**Özet.** Zar olasılıkları sıralı sonuçlarla hesaplanır: iki zarda 36, üç zarda 216.'),
    ],
  },
  {
    id: 'k9', title: L('Blackjack and baccarat: shoes of many decks', 'Blackjack ve bakara: çok desteli sabotlar'),
    goal: L('Same formulas with bigger numbers.', 'Aynı formüller, daha büyük sayılar.'),
    steps: [
      say('**A blackjack natural** (ace + ten-value card) from one deck: 4 aces × 16 tens (10, J, Q, K) over $\\binom{52}{2}$:\n\n$$\\frac{4 \\times 16}{1{,}326} = \\frac{64}{1{,}326} \\approx 0.0483$$\n\nFrom a 6-deck shoe (312 cards): $\\frac{24 \\times 96}{\\binom{312}{2}} = \\frac{2{,}304}{48{,}516} \\approx 0.0475$ — slightly less, which is one reason casinos like many decks.',
        '**Blackjack natural** (as + on değerli kart), tek desteden: 4 as × 16 onluk (10, J, Q, K), bölü $\\binom{52}{2}$:\n\n$$\\frac{4 \\times 16}{1{,}326} = \\frac{64}{1{,}326} \\approx 0{,}0483$$\n\n6 desteli sabottan (312 kart): $\\frac{24 \\times 96}{\\binom{312}{2}} = \\frac{2{,}304}{48{,}516} \\approx 0{,}0475$; biraz daha az, kumarhanelerin çok desteyi sevmesinin bir sebebi.'),
      num(L('Single deck: probability of being dealt a natural? (decimal)', 'Tek deste: natural gelme olasılığı? (ondalık)'), 64 / 1326,
        L('4 × 16 two-card hands out of 1,326.', '1.326 iki kartlık elden 4 × 16.'), L('$\\frac{64}{1{,}326} \\approx 0.0483$ (about 1 in 21).', '$\\frac{64}{1{,}326} \\approx 0{,}0483$ (yaklaşık 21\'de bir).'), 0.001),
      num(L('Baccarat **Pair** side bet, 8 decks (416 cards): the first two cards of a hand have the same rank. 13 ranks, 32 cards each. Probability? (decimal)', 'Bakara **Pair** yan bahsi, 8 deste (416 kart): bir elin ilk iki kartı aynı değerde. 13 değer, her birinden 32 kart. Olasılık? (ondalık)'), (13 * 496) / 86320,
        L('Pairs: $13\\binom{32}{2}$. All two-card hands: $\\binom{416}{2}$.', 'Çiftler: $13\\binom{32}{2}$. Tüm iki kartlık eller: $\\binom{416}{2}$.'), L('$\\frac{13 \\times 496}{86{,}320} = \\frac{31}{415} \\approx 0.0747$. At 11 : 1 this bet has a 10.36% house edge.', '$\\frac{13 \\times 496}{86{,}320} = \\frac{31}{415} \\approx 0{,}0747$. 11 : 1 ödemeyle bu bahsin kasa avantajı %10,36.'), 0.001),
      say('**Summary.** A shoe is just a bigger deck: count with $\\binom{\\text{cards}}{2}$ and the number of copies of each card.', '**Özet.** Sabot sadece daha büyük bir destedir: $\\binom{\\text{kart}}{2}$ ve her karttan kaç kopya olduğuyla say.'),
    ],
  },
  {
    id: 'k10', title: L('Repeated bets: the binomial count', 'Tekrarlanan bahisler: binom sayımı'),
    goal: L('“n choose k” counts the ways k wins can fall among n plays.', '“n’nin k’lı kombinasyonu”, n oyunda k kazancın kaç farklı şekilde dağılabileceğini sayar.'),
    steps: [
      say('Bet red on an American wheel 5 times ($p = \\frac{18}{38}$). The chance of the pattern WWLLL is $p^2(1-p)^3$. But **which** 2 spins win can be chosen in $\\binom52 = 10$ ways, so\n\n$$P(\\text{exactly 2 wins}) = \\binom52 p^2 (1-p)^3 \\approx 0.327$$\n\nIn general: $P(k) = \\binom{n}{k}p^k(1-p)^{n-k}$ — the **binomial** formula.',
        'Amerikan çarkında 5 kez kırmızıya oyna ($p = \\frac{18}{38}$). KKYYY (K = kazanç, Y = kayıp) dizisinin olasılığı $p^2(1-p)^3$. Ama **hangi** 2 çevirmenin kazandığı $\\binom52 = 10$ şekilde seçilebilir:\n\n$$P(\\text{tam 2 kazanç}) = \\binom52 p^2 (1-p)^3 \\approx 0{,}327$$\n\nGenel olarak $P(k) = \\binom{n}{k}p^k(1-p)^{n-k}$; buna **binom** formülü denir.'),
      num(L('Five fair coin flips: probability of exactly 3 heads? (decimal)', 'Hilesiz parayla beş atış: tam 3 tura olasılığı? (ondalık)'), 10 / 32,
        L('$\\binom53$ patterns, each with probability $\\frac{1}{32}$.', '$\\binom53$ dizi, her biri $\\frac{1}{32}$ olasılıkla.'), L('$\\frac{10}{32} = 0.3125$.', '$\\frac{10}{32} = 0{,}3125$.'), 0.002),
      num(L('You bet one roulette number for 38 spins (American wheel). Probability it hits **at least once**? (decimal)', 'Amerikan çarkında 38 çevirme boyunca tek bir sayıya oynuyorsun. **En az bir kez** gelme olasılığı? (ondalık)'), 1 - (37 / 38) ** 38,
        L('1 − P(never) = 1 − (37/38)^38', '1 − P(hiç) = 1 − (37/38)^38'), L('$1 - (37/38)^{38} \\approx 0.637$ — not 1, even though you played "38 to 1".', '$1 - (37/38)^{38} \\approx 0{,}637$; "38\'de bir" kez oynamana rağmen 1 değil.'), 0.003),
      say('**Summary.** Binomial = (number of win/loss patterns $\\binom{n}{k}$) × (probability of one pattern).', '**Özet.** Binom = (kazanç/kayıp dizisi sayısı $\\binom{n}{k}$) × (bir dizinin olasılığı).'),
    ],
  },
  {
    id: 'k11', title: L('“At least one”, complements and overlaps', '"En az bir", tümleyen ve çakışmalar'),
    goal: L('Count the opposite; add and subtract the overlaps.', 'Tersini say; çakışmaları ekleyip çıkar.'),
    steps: [
      say('"At least one ace in five cards" has four cases. The opposite — **no ace** — is one count: choose all 5 cards from the 48 non-aces.\n\n$$P(\\ge 1 \\text{ ace}) = 1 - \\frac{\\binom{48}{5}}{\\binom{52}{5}} = 1 - \\frac{1{,}712{,}304}{2{,}598{,}960} \\approx 0.341$$',
        '"Beş kartta en az bir as" dört durum içerir. Tersi, yani **hiç as olmaması**, tek bir sayımdır: 5 kartın hepsini as olmayan 48 karttan seç.\n\n$$P(\\ge 1 \\text{ as}) = 1 - \\frac{\\binom{48}{5}}{\\binom{52}{5}} = 1 - \\frac{1{,}712{,}304}{2{,}598{,}960} \\approx 0{,}341$$'),
      num(L('Five cards: probability of **at least one heart**? (decimal)', 'Beş kart: **en az bir kupa** olasılığı? (ondalık)'), 1 - 575757 / 2598960,
        L('No heart = all 5 from the 39 non-hearts.', 'Hiç kupa yok = 5 kartın hepsi kupa olmayan 39 karttan.'), L('$1 - \\frac{\\binom{39}{5}}{\\binom{52}{5}} = 1 - \\frac{575{,}757}{2{,}598{,}960} \\approx 0.778$.', '$1 - \\frac{\\binom{39}{5}}{\\binom{52}{5}} = 1 - \\frac{575{,}757}{2{,}598{,}960} \\approx 0{,}778$.'), 0.003),
      say('**Inclusion–exclusion.** For "A or B" add both and subtract what you counted twice: $|A \\cup B| = |A| + |B| - |A \\cap B|$.\n\n"At least one ace **or** king" in five cards is easiest as 1 − (no ace and no king): $1 - \\frac{\\binom{44}{5}}{\\binom{52}{5}} \\approx 0.582$.',
        '**İçerme–dışlama.** "A veya B" için ikisini topla ve iki kez saydığını çıkar: $|A \\cup B| = |A| + |B| - |A \\cap B|$.\n\nBeş kartta "en az bir as **veya** papaz" en kolay 1 − (ne as ne papaz) diye bulunur: $1 - \\frac{\\binom{44}{5}}{\\binom{52}{5}} \\approx 0{,}582$.'),
      ask(L('Why is $\\binom{44}{5}$ the count for "no ace and no king"?', '"Ne as ne papaz" sayısı neden $\\binom{44}{5}$?'), [L('Remove the 4 aces and 4 kings: 44 cards remain, choose 5 of them', '4 as ve 4 papazı çıkar: 44 kart kalır, bunlardan 5\'ini seç'), L('There are 44 hands with aces', 'İçinde as olan 44 el var')], 0,
        L('52 − 8 = ?', '52 − 8 = ?'), L('Every allowed hand is a 5-card set from the 44 cards that are neither aces nor kings.', 'İzin verilen her el, ne as ne papaz olan 44 karttan oluşan 5 kartlık bir kümedir.')),
      say('**Summary.** "At least one" → 1 − none. "A or B" → add, subtract the overlap — or count "neither" and subtract from 1.', '**Özet.** "En az bir" → 1 − hiç. "A veya B" → topla, çakışmayı çıkar; ya da "hiçbiri"ni sayıp 1\'den çıkar.'),
    ],
  },
  {
    id: 'k12', title: L('Toolkit summary', 'Araç çantası özeti'),
    goal: L('Which tool for which question.', 'Hangi soruya hangi araç.'),
    steps: [
      say('| Question | Tool | Example |\n|---|---|---|\n| Steps in a row | multiply $a \\times b$ | two dice $= 36$ |\n| Order matters | $P(n,k) = \\frac{n!}{(n-k)!}$ | trifecta $8 \\cdot 7 \\cdot 6$ |\n| Order doesn’t | $\\binom{n}{k}$ | hands, tickets, flops |\n| Exactly $k$ good drawn | $\\frac{\\binom{K}{k}\\binom{N-K}{n-k}}{\\binom{N}{n}}$ | lotto, keno |\n| $k$ wins in $n$ plays | $\\binom{n}{k}p^k(1-p)^{n-k}$ | roulette runs |\n| At least one | $1 - P(\\text{none})$ | an ace in 5 cards |\n| A or B | add, minus overlap | heart or face card |',
        '| Soru | Araç | Örnek |\n|---|---|---|\n| Art arda adımlar | çarp $a \\times b$ | iki zar $= 36$ |\n| Sıra önemli | $P(n,k) = \\frac{n!}{(n-k)!}$ | trifecta $8 \\cdot 7 \\cdot 6$ |\n| Sıra önemsiz | $\\binom{n}{k}$ | eller, kuponlar, floplar |\n| Çekilenlerden tam $k$ iyi | $\\frac{\\binom{K}{k}\\binom{N-K}{n-k}}{\\binom{N}{n}}$ | loto, keno |\n| $n$ oyunda $k$ kazanç | $\\binom{n}{k}p^k(1-p)^{n-k}$ | rulet serileri |\n| En az bir | $1 - P(\\text{hiç})$ | 5 kartta bir as |\n| A veya B | topla, çakışmayı çıkar | kupa veya resimli kart |'),
      ask(L('Keno: you mark 4 numbers. Which tool gives P(exactly 3 of them drawn)?', 'Keno: 4 sayı işaretledin. P(tam 3\'ünün çekilmesi) için hangi araç?'), [L('Hypergeometric: $\\binom{20}{3}\\binom{60}{1} / \\binom{80}{4}$', 'Hipergeometrik: $\\binom{20}{3}\\binom{60}{1} / \\binom{80}{4}$'), L('Binomial with $p = 0.25$', '$p = 0{,}25$ ile binom'), L('$4!$', '$4!$')], 0,
        L('The draw is without replacement from a fixed pool.', 'Çekiliş, sabit bir havuzdan geri koymadan yapılır.'), L('Your 4 numbers are “drawn” from 80 of which 20 are winners: hits from the 20, misses from the 60. (Binomial would assume replacement.)', '4 sayın, 20\'si kazanan olan 80 sayıdan "çekilmiş" sayılır: isabetler 20\'den, ıskalar 60\'tan. (Binom, geri koymayı varsayardı.)')),
      num(L('Use the toolkit: probability of **exactly two 6s in four rolls** of a die? (decimal)', 'Araçları kullan: bir zarla **dört atışta tam iki 6** gelme olasılığı? (ondalık)'), 6 * 25 / 1296,
        L('Repeated independent plays → binomial: $\\binom42 (1/6)^2 (5/6)^2$.', 'Bağımsız tekrarlar → binom: $\\binom42 (1/6)^2 (5/6)^2$.'), L('$6 \\times \\frac{1}{36} \\times \\frac{25}{36} = \\frac{150}{1{,}296} \\approx 0.116$.', '$6 \\times \\frac{1}{36} \\times \\frac{25}{36} = \\frac{150}{1{,}296} \\approx 0{,}116$.'), 0.002),
      say('**You have the toolkit.** Practise it in **Practice → Combinatorics** (endless generated questions), then reread Bollman’s chapter 1 and Dittmar’s chapters — every count there is one of these tools.',
        '**Araç çantan hazır.** **Alıştırma → Kombinatorik** bölümünde (sonsuz üretilen sorular) pratik yap; sonra Bollman’ın 1. bölümünü ve Dittmar’ın bölümlerini yeniden oku: oradaki her sayım bu araçlardan biridir.'),
    ],
  },
];
