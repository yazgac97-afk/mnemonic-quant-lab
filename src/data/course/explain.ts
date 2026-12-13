/**
 * Worked explanations for every course question (Probability from scratch + Combinatorics).
 * Keyed by `<lessonId>#<question index in the lesson>` so the lesson data, step order and saved
 * progress stay untouched. Shown after the answer: a step-by-step solution and, where useful, the
 * mistake people usually make. `hint` (optional) replaces a hint that gave the answer away with one
 * that teaches the method. All texts are app-written teaching notes, not book quotations.
 */
import { L } from '../../i18n/core';
import { COURSES } from './index';
import type { Step } from './probability';

export interface QExplain { steps: L; trap?: L; hint?: L }

const E = (steps: [string, string], trap?: [string, string], hint?: [string, string]): QExplain => ({
  steps: L(steps[0], steps[1]),
  trap: trap ? L(trap[0], trap[1]) : undefined,
  hint: hint ? L(hint[0], hint[1]) : undefined,
});

export const EXPLAIN: Record<string, QExplain> = {
  // ---------------------------------------------------------------- 1. What is probability?
  'c1#0': E([
    '1. Ask: could this realistically fail to happen? No.\n2. "Certain" is the top of the scale, so the probability is $1$.\n3. The scale runs from $0$ (impossible) through $\\frac12$ (as likely as not) to $1$ (certain).',
    '1. Sor: bunun olmaması gerçekçi mi? Hayır.\n2. "Kesin" ölçeğin en üstüdür; olasılık $1$.\n3. Ölçek $0$ (imkânsız) → $\\frac12$ (yarı yarıya) → $1$ (kesin) şeklinde ilerler.',
  ], ['$\\frac12$ is not "I am not sure" — it means the event happens exactly half the time.', '$\\frac12$ "emin değilim" demek değildir; olayın tam olarak yarı yarıya olması demektir.']),
  'c1#1': E([
    '1. List the outcomes of one die: $1, 2, 3, 4, 5, 6$.\n2. Is $7$ in the list? No — zero outcomes are wanted.\n3. $\\frac{0}{6} = 0$: an impossible event.',
    '1. Bir zarın sonuçlarını yaz: $1, 2, 3, 4, 5, 6$.\n2. $7$ listede var mı? Yok; istenen sonuç sayısı sıfır.\n3. $\\frac{0}{6} = 0$: imkânsız olay.',
  ], ['$\\frac16$ is the chance of *one particular face that exists*. A face that does not exist has chance 0.', '$\\frac16$ *var olan* belirli bir yüzün olasılığıdır. Var olmayan bir yüzün olasılığı 0\'dır.']),
  'c1#2': E([
    '1. An **outcome** is one single result of the roll: "a 4".\n2. "An even number" is satisfied by $2$, $4$ or $6$ — three outcomes.\n3. A collection of outcomes we care about is an **event**.',
    '1. **Sonuç**, atışın tek bir sonucudur: "4 geldi".\n2. "Çift sayı" $2$, $4$ veya $6$ ile sağlanır: üç sonuç.\n3. İlgilendiğimiz sonuçların topluluğuna **olay** denir.',
  ]),
  'c1#3': E([
    '1. Every probability lies between $0$ and $1$.\n2. Check each: $0.3$ ✓, $1.3$ ✗ (above 1), $0$ ✓, $\\frac34 = 0.75$ ✓.\n3. So $1.3$ cannot be a probability.',
    '1. Her olasılık $0$ ile $1$ arasındadır.\n2. Tek tek bak: $0.3$ ✓, $1.3$ ✗ (1\'in üstünde), $0$ ✓, $\\frac34 = 0.75$ ✓.\n3. Yani $1.3$ olasılık olamaz.',
  ], ['A *percentage* can look bigger (e.g. 30%), but as a probability it is $0.3$. Above 1 (or above 100%) is never possible.', 'Yüzde büyük görünebilir (ör. %30), ama olasılık olarak $0.3$\'tür. 1\'in (ya da %100\'ün) üstü asla olmaz.']),

  // ---------------------------------------------------------------- 2. Fractions, decimals, percentages
  'c2#0': E([
    '1. Turn the fraction into a decimal: $1 \\div 2 = 0.5$.\n2. Percent means "out of 100": $0.5 \\times 100 = 50$.\n3. So $\\frac12 = 0.5 = 50\\%$.',
    '1. Kesri ondalığa çevir: $1 \\div 2 = 0.5$.\n2. Yüzde "100 üzerinden" demek: $0.5 \\times 100 = 50$.\n3. Yani $\\frac12 = 0.5 = \\%50$.',
  ]),
  'c2#1': E([
    '1. The first digit after the point is the *tenths* place.\n2. $0.1$ = one tenth $= \\frac{1}{10}$.\n3. Check: $1 \\div 10 = 0.1$ ✓.',
    '1. Noktadan sonraki ilk basamak *onda birler* basamağıdır.\n2. $0.1$ = onda bir $= \\frac{1}{10}$.\n3. Kontrol: $1 \\div 10 = 0.1$ ✓.',
  ], ['$\\frac{1}{100}$ would be $0.01$ — two places after the point.', '$\\frac{1}{100}$, $0.01$ olurdu; noktadan sonra iki basamak.']),
  'c2#2': E([
    '1. Percent = out of 100: $75\\% = \\frac{75}{100}$.\n2. Find a number that divides both: $25$.\n3. $\\frac{75 \\div 25}{100 \\div 25} = \\frac34$.',
    '1. Yüzde = 100 üzerinden: $\\%75 = \\frac{75}{100}$.\n2. İkisini de bölen bir sayı bul: $25$.\n3. $\\frac{75 \\div 25}{100 \\div 25} = \\frac34$.',
  ]),
  'c2#3': E([
    '1. $1 \\div 6 = 0.1666\\ldots$\n2. Times 100: about $16.7\\%$.\n3. Worth memorising: one face of a die ≈ $16.7\\%$, two faces ≈ $33.3\\%$, three ≈ $50\\%$.',
    '1. $1 \\div 6 = 0.1666\\ldots$\n2. 100 ile çarp: yaklaşık $\\%16.7$.\n3. Ezberlemeye değer: bir yüz ≈ $\\%16.7$, iki yüz ≈ $\\%33.3$, üç yüz ≈ $\\%50$.',
  ], ['Reading $\\frac16$ as "6%" mixes up the denominator with the percentage.', '$\\frac16$\'yı "%6" okumak, paydayı yüzdeyle karıştırmaktır.']),
  'c2#4': E([
    '1. A fraction is a division: $\\frac38 = 3 \\div 8$.\n2. $8$ goes into $30$ three times ($24$), remainder $6$; into $60$ seven times ($56$), remainder $4$; into $40$ five times. → $0.375$.\n3. Shortcut: $\\frac18 = 0.125$, so $3 \\times 0.125 = 0.375$.',
    '1. Kesir bir bölmedir: $\\frac38 = 3 \\div 8$.\n2. $30$\'da $8$ üç kez ($24$), kalan $6$; $60$\'ta yedi kez ($56$), kalan $4$; $40$\'ta beş kez. → $0.375$.\n3. Kısa yol: $\\frac18 = 0.125$, yani $3 \\times 0.125 = 0.375$.',
  ]),

  // ---------------------------------------------------------------- 3. Wanted ÷ all
  'c3#0': E([
    '1. All outcomes: $6$ faces, each equally likely.\n2. Wanted: $5$ and $6$ → $2$ faces.\n3. $P = \\frac{\\text{wanted}}{\\text{all}} = \\frac26 = \\frac13 \\approx 0.333$.',
    '1. Tüm sonuçlar: $6$ yüz, hepsi eşit olasılıklı.\n2. İstenen: $5$ ve $6$ → $2$ yüz.\n3. $P = \\frac{\\text{istenen}}{\\text{tümü}} = \\frac26 = \\frac13 \\approx 0.333$.',
  ]),
  'c3#1': E([
    '1. All outcomes: $6$.\n2. Even faces: $2, 4, 6$ → $3$.\n3. $\\frac36 = \\frac12 = 0.5$. You can type `1/2`, `0.5` or `50%`.',
    '1. Tüm sonuçlar: $6$.\n2. Çift yüzler: $2, 4, 6$ → $3$.\n3. $\\frac36 = \\frac12 = 0.5$. `1/2`, `0.5` ya da `%50` yazabilirsin.',
  ]),
  'c3#2': E([
    '1. All outcomes: $52$ cards, each equally likely to be drawn.\n2. Wanted: one ace in each of the 4 suits → $4$.\n3. $\\frac{4}{52} = \\frac{1}{13} \\approx 0.077$.',
    '1. Tüm sonuçlar: $52$ kart, hepsi eşit olasılıkla çekilir.\n2. İstenen: her renkte bir as → $4$.\n3. $\\frac{4}{52} = \\frac{1}{13} \\approx 0.077$.',
  ], ['$\\frac{1}{52}$ is the chance of one *specific* card, e.g. the ace of spades.', '$\\frac{1}{52}$ *belirli* bir kartın, ör. maça asının olasılığıdır.']),
  'c3#3': E([
    '1. All: $52$ cards.\n2. Wanted: hearts — one of 4 suits, $13$ cards.\n3. $\\frac{13}{52} = \\frac14 = 0.25$.',
    '1. Tümü: $52$ kart.\n2. İstenen: kupalar — 4 renkten biri, $13$ kart.\n3. $\\frac{13}{52} = \\frac14 = 0.25$.',
  ], ['$\\frac{1}{13}$ is the chance of a *rank* (e.g. any queen), not a suit.', '$\\frac{1}{13}$ bir *değerin* (ör. herhangi bir kız) olasılığıdır, rengin değil.']),
  'c3#4': E([
    '1. "Wanted ÷ all" only works when every outcome is **equally likely**.\n2. "Rain" and "no rain" are two outcomes, but nothing makes them equally likely — it depends on place and season.\n3. So the count "1 of 2" says nothing; you need weather data.',
    '1. "İstenen ÷ tümü" yalnızca her sonuç **eşit olasılıklıysa** işe yarar.\n2. "Yağmur" ve "yağmur yok" iki sonuçtur, ama eşit olasılıklı olmaları için bir sebep yok; yere ve mevsime bağlı.\n3. Yani "2\'de 1" saymak bir şey söylemez; hava verisi gerekir.',
  ], ['Two possible outcomes ≠ probability 1/2. Winning the lottery also has two outcomes.', 'İki olası sonuç ≠ 1/2 olasılık. Piyango kazanmanın da iki sonucu var.']),

  // ---------------------------------------------------------------- 4. The complement
  'c4#0': E([
    '1. Rain and no rain cover everything and cannot both happen.\n2. So $P(\\text{rain}) + P(\\text{no rain}) = 1$.\n3. $P(\\text{no rain}) = 1 - 0.3 = 0.7$.',
    '1. Yağmur ve yağmur yok her şeyi kapsar ve ikisi birden olamaz.\n2. Yani $P(\\text{yağmur}) + P(\\text{yağmur yok}) = 1$.\n3. $P(\\text{yağmur yok}) = 1 - 0.3 = 0.7$.',
  ]),
  'c4#1': E([
    '1. $P(\\text{ace}) = \\frac{4}{52} = \\frac{1}{13}$.\n2. Not an ace is the complement: $1 - \\frac{1}{13}$.\n3. $= \\frac{12}{13} \\approx 0.923$. Same as counting: $\\frac{48}{52}$.',
    '1. $P(\\text{as}) = \\frac{4}{52} = \\frac{1}{13}$.\n2. As olmaması tümleyendir: $1 - \\frac{1}{13}$.\n3. $= \\frac{12}{13} \\approx 0.923$. Saymakla aynı: $\\frac{48}{52}$.',
  ]),
  'c4#2': E([
    '1. "At least one six in ten rolls" happens in many different ways: one six, two sixes, …\n2. Its opposite, "no six at all", is a single simple case: $\\left(\\frac56\\right)^{10}$.\n3. Then $P(\\text{at least one}) = 1 - \\left(\\frac56\\right)^{10} \\approx 0.838$. One subtraction instead of ten cases.',
    '1. "On atışta en az bir altı" birçok farklı yolla olur: bir altı, iki altı, …\n2. Tersi, "hiç altı yok", tek ve basit bir durum: $\\left(\\frac56\\right)^{10}$.\n3. Sonra $P(\\text{en az bir}) = 1 - \\left(\\frac56\\right)^{10} \\approx 0.838$. On durum yerine tek çıkarma.',
  ]),

  // ---------------------------------------------------------------- 5. OR
  'c5#0': E([
    '1. Can one roll be both a 1 and a 6? No → the events don\'t overlap.\n2. For non-overlapping events, OR means add.\n3. $\\frac16 + \\frac16 = \\frac26 = \\frac13$.',
    '1. Tek atış hem 1 hem 6 olabilir mi? Hayır → olaylar çakışmaz.\n2. Çakışmayan olaylarda VEYA toplama demektir.\n3. $\\frac16 + \\frac16 = \\frac26 = \\frac13$.',
  ], ['$\\frac{1}{36}$ is "a 1 AND a 6" on *two* dice — a different question.', '$\\frac{1}{36}$, *iki* zarda "1 VE 6" demektir; başka bir soru.']),
  'c5#1': E([
    '1. A card can\'t be both a king and a queen → no overlap.\n2. Kings: $4$, queens: $4$ → $8$ wanted cards.\n3. $\\frac{8}{52} = \\frac{2}{13} \\approx 0.154$.',
    '1. Bir kart hem papaz hem kız olamaz → çakışma yok.\n2. Papaz: $4$, kız: $4$ → $8$ istenen kart.\n3. $\\frac{8}{52} = \\frac{2}{13} \\approx 0.154$.',
  ]),
  'c5#2': E([
    '1. Hearts: $13$. Face cards (J, Q, K in 4 suits): $12$.\n2. Overlap: J♥, Q♥, K♥ were counted twice → subtract $3$.\n3. $13 + 12 - 3 = 22$ cards → $\\frac{22}{52} = \\frac{11}{26} \\approx 0.423$.\n\nRule: $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.',
    '1. Kupa: $13$. Resimli kart (4 renkte J, Q, K): $12$.\n2. Çakışma: J♥, Q♥, K♥ iki kez sayıldı → $3$ çıkar.\n3. $13 + 12 - 3 = 22$ kart → $\\frac{22}{52} = \\frac{11}{26} \\approx 0.423$.\n\nKural: $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.',
  ], ['$\\frac{25}{52}$ forgets that the heart face cards were counted twice.', '$\\frac{25}{52}$, kupa resimli kartların iki kez sayıldığını unutur.']),

  // ---------------------------------------------------------------- 6. AND
  'c6#0': E([
    '1. The two dice don\'t influence each other → independent.\n2. For independent events, AND means multiply.\n3. $\\frac16 \\times \\frac16 = \\frac{1}{36} \\approx 0.028$. In the 6×6 grid it is the single square (6,6).',
    '1. İki zar birbirini etkilemez → bağımsız.\n2. Bağımsız olaylarda VE çarpma demektir.\n3. $\\frac16 \\times \\frac16 = \\frac{1}{36} \\approx 0.028$. 6×6 tabloda tek kare: (6,6).',
  ], ['$\\frac{1}{12}$ comes from adding the denominators — fractions never combine that way.', '$\\frac{1}{12}$ paydaları toplamaktan gelir; kesirler böyle birleşmez.']),
  'c6#1': E([
    '1. Each coin: heads with $\\frac12$, independent of the others.\n2. All three heads = H AND H AND H → multiply.\n3. $\\frac12 \\times \\frac12 \\times \\frac12 = \\frac18 = 0.125$. Check by listing: only HHH out of $8$ outcomes.',
    '1. Her para: $\\frac12$ ile yazı, diğerlerinden bağımsız.\n2. Üçü de yazı = Y VE Y VE Y → çarp.\n3. $\\frac12 \\times \\frac12 \\times \\frac12 = \\frac18 = 0.125$. Listeyle kontrol: $8$ sonuçtan yalnızca YYY.',
  ]),
  'c6#2': E([
    '1. List all 4 equally likely outcomes: HH, HT, TH, TT.\n2. Exactly one head: HT and TH → $2$.\n3. $\\frac24 = \\frac12$.',
    '1. Eşit olasılıklı 4 sonucu yaz: YY, YT, TY, TT.\n2. Tam bir yazı: YT ve TY → $2$.\n3. $\\frac24 = \\frac12$.',
  ], ['Treating HT and TH as the same outcome gives 3 "outcomes" (0, 1, 2 heads) that are *not* equally likely.', 'YT ile TY\'yi aynı saymak 3 "sonuç" (0, 1, 2 yazı) verir; bunlar eşit olasılıklı *değildir*.']),

  // ---------------------------------------------------------------- 7. Two dice: the 36 squares
  'c7#0': E([
    '1. Fix the first die and ask what the second must show to make 7: 1→6, 2→5, 3→4, 4→3, 5→2, 6→1.\n2. Every first value works once → $6$ squares.\n3. $\\frac{6}{36} = \\frac16$. That is the long diagonal of the grid, which is why 7 is the most common total.',
    '1. İlk zarı sabitle, ikincinin 7 için ne göstermesi gerektiğini sor: 1→6, 2→5, 3→4, 4→3, 5→2, 6→1.\n2. İlk zarın her değeri bir kez işe yarar → $6$ kare.\n3. $\\frac{6}{36} = \\frac16$. Tablonun uzun köşegeni; 7\'nin en sık toplam olmasının sebebi bu.',
  ], ['Counting (3,4) and (4,3) as one square. They are two different squares: die A = 3, die B = 4 is not the same as die A = 4, die B = 3.', '(3,4) ile (4,3)\'ü tek kare saymak. İkisi farklı kare: A zarı 3, B zarı 4 ile A zarı 4, B zarı 3 aynı şey değil.'],
  ['Go through the first die: if it shows 1, what must the second show? If it shows 2? …', 'İlk zarı tek tek dene: 1 gelirse ikinci ne olmalı? 2 gelirse? …']),
  'c7#1': E([
    '1. A total of 2 needs both dice at their smallest: (1,1).\n2. Only $1$ square of $36$.\n3. $\\frac{1}{36} \\approx 0.028$. The same is true for 12: only (6,6).',
    '1. 2 toplamı için iki zar da en küçük olmalı: (1,1).\n2. $36$ kareden yalnızca $1$.\n3. $\\frac{1}{36} \\approx 0.028$. 12 için de aynı: yalnızca (6,6).',
  ]),
  'c7#2': E([
    '1. Fix the first die and find the partner: 1 → would need 7 (impossible), 2→6, 3→5, 4→4, 5→3, 6→2.\n2. That is $5$ squares: (2,6), (3,5), (4,4), (5,3), (6,2).\n3. $P = \\frac{5}{36} \\approx 0.139$.\n\nQuick rule for two dice: the number of ways to make total $s$ is $6 - |7 - s|$. For $s = 8$: $6 - 1 = 5$.',
    '1. İlk zarı sabitle, eşini bul: 1 → 7 gerekir (imkânsız), 2→6, 3→5, 4→4, 5→3, 6→2.\n2. Bu $5$ kare eder: (2,6), (3,5), (4,4), (5,3), (6,2).\n3. $P = \\frac{5}{36} \\approx 0.139$.\n\nİki zar için kısa kural: $s$ toplamını yapmanın yolu $6 - |7 - s|$. $s = 8$ için: $6 - 1 = 5$.',
  ], ['$\\frac16 \\approx 0.1667$ is the answer for a total of **7** (6 squares). For 8, the first die can\'t be 1, so one square is lost: 5 squares.', '$\\frac16 \\approx 0.1667$ toplam **7** için cevaptır (6 kare). 8 için ilk zar 1 olamaz, bir kare kaybolur: 5 kare.'],
  ['Fix the first die: 1, 2, …, 6. For each, which value of the second die makes 8 — if any? Count the squares, then divide by 36.', 'İlk zarı sabitle: 1, 2, …, 6. Her biri için ikinci zar kaç olmalı ki toplam 8 olsun — mümkünse? Kareleri say, sonra 36\'ya böl.']),
  'c7#3': E([
    '1. A double is (1,1), (2,2), …, (6,6) → one for each face, $6$ squares.\n2. On the grid it is the diagonal from top-left to bottom-right.\n3. $\\frac{6}{36} = \\frac16$. Another way: whatever the first die shows, the second must match it — chance $\\frac16$.',
    '1. Çift: (1,1), (2,2), …, (6,6) → her yüz için bir tane, $6$ kare.\n2. Tabloda sol üstten sağ alta köşegen.\n3. $\\frac{6}{36} = \\frac16$. Başka yol: ilk zar ne gelirse gelsin, ikinci ona eşit olmalı; olasılık $\\frac16$.',
  ], ['$\\frac{1}{36}$ is one *particular* double, e.g. double six.', '$\\frac{1}{36}$ *belirli* bir çifttir, ör. düşeş (6-6).']),

  // ---------------------------------------------------------------- 8. Conditional
  'c8#0': E([
    '1. First draw: $3$ red of $5$ → $\\frac35$.\n2. A red ball is now out: $2$ red of $4$ left → $\\frac24$.\n3. Both must happen → multiply: $\\frac35 \\times \\frac24 = \\frac{6}{20} = \\frac{3}{10} = 0.3$.',
    '1. İlk çekiş: $5$ topun $3$\'ü kırmızı → $\\frac35$.\n2. Bir kırmızı çıktı: $4$ topta $2$ kırmızı kaldı → $\\frac24$.\n3. İkisi de olmalı → çarp: $\\frac35 \\times \\frac24 = \\frac{6}{20} = \\frac{3}{10} = 0.3$.',
  ], ['$\\frac35 \\times \\frac35 = 0.36$ treats the draws as if the ball were put back. Without replacement, the second fraction changes.', '$\\frac35 \\times \\frac35 = 0.36$ topu geri koymuşsun gibi hesaplar. Geri koymadan ikinci kesir değişir.']),
  'c8#1': E([
    '1. The information shrinks the outcomes: only faces greater than 4 remain → $5, 6$.\n2. They are still equally likely, so the new "all" is $2$.\n3. Wanted: the 6 → $\\frac12$.',
    '1. Bilgi sonuçları daraltır: yalnızca 4\'ten büyük yüzler kalır → $5, 6$.\n2. Hâlâ eşit olasılıklı; yeni "tümü" $2$.\n3. İstenen: 6 → $\\frac12$.',
  ], ['Answering $\\frac16$ ignores what you were told. "Given that…" always means: shrink the list first.', '$\\frac16$ demek söyleneni yok sayar. "…olduğu bilindiğine göre" her zaman önce listeyi daralt demektir.']),
  'c8#2': E([
    '1. Shrink to the red cards: hearts and diamonds, $26$ cards.\n2. Hearts among them: $13$.\n3. $P(\\text{heart} \\mid \\text{red}) = \\frac{13}{26} = \\frac12$.',
    '1. Kırmızı kartlara daralt: kupa ve karo, $26$ kart.\n2. İçlerinde kupa: $13$.\n3. $P(\\text{kupa} \\mid \\text{kırmızı}) = \\frac{13}{26} = \\frac12$.',
  ], ['$\\frac{13}{52}$ still divides by the whole deck — the "red" information was not used.', '$\\frac{13}{52}$ hâlâ tüm desteye böler; "kırmızı" bilgisi kullanılmamış.']),

  // ---------------------------------------------------------------- 9. At least one
  'c9#0': E([
    '1. Outcomes: HH, HT, TH, TT — equally likely.\n2. The only one with **no** head is TT: $\\frac14$.\n3. $P(\\text{at least one head}) = 1 - \\frac14 = \\frac34$.',
    '1. Sonuçlar: YY, YT, TY, TT; eşit olasılıklı.\n2. **Hiç** yazı olmayan tek sonuç TT: $\\frac14$.\n3. $P(\\text{en az bir yazı}) = 1 - \\frac14 = \\frac34$.',
  ]),
  'c9#1': E([
    '1. Opposite of "at least one 6": "no 6 on any die".\n2. One die without a 6: $\\frac56$. Three independent dice: $\\left(\\frac56\\right)^3 = \\frac{125}{216}$.\n3. $1 - \\frac{125}{216} = \\frac{91}{216} \\approx 0.421$.',
    '1. "En az bir 6"nın tersi: "hiçbir zarda 6 yok".\n2. Bir zarda 6 gelmemesi: $\\frac56$. Üç bağımsız zar: $\\left(\\frac56\\right)^3 = \\frac{125}{216}$.\n3. $1 - \\frac{125}{216} = \\frac{91}{216} \\approx 0.421$.',
  ], ['$3 \\times \\frac16 = 0.5$ double-counts the rolls with two or three sixes.', '$3 \\times \\frac16 = 0.5$ iki ya da üç altılı atışları iki kez sayar.']),
  'c9#2': E([
    '1. Six rolls *can* all miss the 6, so the chance is not 1.\n2. P(no six in 6 rolls) $= \\left(\\frac56\\right)^6 \\approx 0.335$.\n3. P(at least one) $= 1 - 0.335 \\approx 0.665$.',
    '1. Altı atışın hepsi 6\'yı *kaçırabilir*; yani olasılık 1 değil.\n2. P(6 atışta hiç altı yok) $= \\left(\\frac56\\right)^6 \\approx 0.335$.\n3. P(en az bir) $= 1 - 0.335 \\approx 0.665$.',
  ], ['Adding $\\frac16$ six times counts "two sixes" twice, "three sixes" three times… — the overlaps push the total too high.', '$\\frac16$\'yı altı kez toplamak "iki altı"yı iki kez, "üç altı"yı üç kez sayar; çakışmalar toplamı fazla şişirir.']),

  // ---------------------------------------------------------------- 10. Counting
  'c10#0': E([
    '1. First place: $4$ letters to choose from.\n2. Second: $3$ left. Third: $2$. Last: $1$.\n3. Multiply the choices: $4 \\times 3 \\times 2 \\times 1 = 4! = 24$.',
    '1. İlk yer: $4$ harften biri.\n2. İkinci: $3$ kaldı. Üçüncü: $2$. Son: $1$.\n3. Seçenekleri çarp: $4 \\times 3 \\times 2 \\times 1 = 4! = 24$.',
  ]),
  'c10#1': E([
    '1. Dealt in order: $52$ choices for the first card, $51$ for the second → $52 \\times 51 = 2652$.\n2. But A♠K♥ and K♥A♠ are the same hand: each hand was counted $2$ times.\n3. $2652 \\div 2 = 1326 = \\binom{52}{2}$.',
    '1. Sırayla dağıtım: ilk kart için $52$, ikinci için $51$ seçenek → $52 \\times 51 = 2652$.\n2. Ama A♠K♥ ile K♥A♠ aynı el: her el $2$ kez sayıldı.\n3. $2652 \\div 2 = 1326 = \\binom{52}{2}$.',
  ], ['2,652 counts the order of the two cards, which does not matter for a hand.', '2.652 iki kartın sırasını sayar; elde sıra önemli değil.']),
  'c10#2': E([
    '1. Pick the rank: $13$ ways.\n2. Pick 2 of its 4 suits: $\\binom42 = 6$ ways (♠♥, ♠♦, ♠♣, ♥♦, ♥♣, ♦♣).\n3. $13 \\times 6 = 78$ pairs → $P = \\frac{78}{1326} = \\frac{1}{17} \\approx 0.059$.',
    '1. Değeri seç: $13$ yol.\n2. 4 renginden 2\'sini seç: $\\binom42 = 6$ yol (♠♥, ♠♦, ♠♣, ♥♦, ♥♣, ♦♣).\n3. $13 \\times 6 = 78$ per → $P = \\frac{78}{1326} = \\frac{1}{17} \\approx 0.059$.',
  ]),

  // ---------------------------------------------------------------- 11. Expected value
  'c11#0': E([
    '1. Expected value = each value × its probability, summed.\n2. $E = \\frac16(1+2+3+4+5+6) = \\frac{21}{6}$.\n3. $= 3.5$. You can never roll 3.5; it is the long-run average.',
    '1. Beklenen değer = her değer × olasılığı, hepsinin toplamı.\n2. $E = \\frac16(1+2+3+4+5+6) = \\frac{21}{6}$.\n3. $= 3.5$. 3.5 atamazsın; bu uzun vadeli ortalamadır.',
  ]),
  'c11#1': E([
    '1. Heads (prob. $\\frac12$): $+2$ TL. Tails (prob. $\\frac12$): $-1$ TL.\n2. $E = 2 \\cdot \\frac12 + (-1) \\cdot \\frac12 = 1 - 0.5$.\n3. $= +0.5$ TL per flip: over 100 flips you expect to be about $+50$ TL.',
    '1. Yazı (olasılık $\\frac12$): $+2$ TL. Tura (olasılık $\\frac12$): $-1$ TL.\n2. $E = 2 \\cdot \\frac12 + (-1) \\cdot \\frac12 = 1 - 0.5$.\n3. $= +0.5$ TL/atış: 100 atışta yaklaşık $+50$ TL beklersin.',
  ], ['Losses enter with a minus sign. Forgetting it gives $1.5$.', 'Kayıplar eksi işaretle girer. Unutursan $1.5$ çıkar.']),
  'c11#2': E([
    '1. Win: probability $\\frac{1}{38}$, gain $+35$. Lose: probability $\\frac{37}{38}$, gain $-1$.\n2. $E = 35 \\cdot \\frac{1}{38} - 1 \\cdot \\frac{37}{38} = \\frac{35 - 37}{38} = -\\frac{2}{38}$.\n3. $\\approx -0.053$ TL per 1 TL bet: the 5.26% house edge.',
    '1. Kazanç: olasılık $\\frac{1}{38}$, $+35$. Kayıp: olasılık $\\frac{37}{38}$, $-1$.\n2. $E = 35 \\cdot \\frac{1}{38} - 1 \\cdot \\frac{37}{38} = \\frac{35 - 37}{38} = -\\frac{2}{38}$.\n3. 1 TL bahis başına $\\approx -0.053$ TL: %5.26 kasa avantajı.',
  ], ['A fair payout would be 37 to 1. The casino pays 35, and those 2 missing units are its edge.', 'Adil ödeme 37\'ye 1 olurdu. Kasa 35 öder; eksik 2 birim onun avantajıdır.']),

  // ---------------------------------------------------------------- 12. Odds
  'c12#0': E([
    '1. Probability $\\frac14$: imagine 4 equally likely cases, $1$ good.\n2. Bad cases: $4 - 1 = 3$.\n3. Odds against = bad : good = $3 : 1$.',
    '1. Olasılık $\\frac14$: eşit olasılıklı 4 durum düşün, $1$\'i iyi.\n2. Kötü durumlar: $4 - 1 = 3$.\n3. Aleyhte oran = kötü : iyi = $3 : 1$.',
  ], ['"4 : 1" mixes up odds with the denominator. Odds compare bad to good, not good to total.', '"4 : 1" oranı paydayla karıştırır. Oran kötüyü iyiyle kıyaslar, iyiyi toplamla değil.']),
  'c12#1': E([
    '1. $9 : 1$ against = $9$ bad cases for every $1$ good.\n2. Total cases: $9 + 1 = 10$.\n3. $P = \\frac{1}{10} = 0.1$.',
    '1. Aleyhte $9 : 1$ = her $1$ iyi duruma $9$ kötü.\n2. Toplam durum: $9 + 1 = 10$.\n3. $P = \\frac{1}{10} = 0.1$.',
  ], ['$\\frac19$ forgets to add the good case to the total.', '$\\frac19$ iyi durumu toplama eklemeyi unutur.']),
  'c12#2': E([
    '1. Unseen cards: $47$. Good (your suit): $9$.\n2. Bad: $47 - 9 = 38$.\n3. Odds against $= 38 : 9 \\approx 4.2 : 1$, probability $\\frac{9}{47} \\approx 0.19$.',
    '1. Görünmeyen kartlar: $47$. İyi (senin rengin): $9$.\n2. Kötü: $47 - 9 = 38$.\n3. Aleyhte oran $= 38 : 9 \\approx 4.2 : 1$, olasılık $\\frac{9}{47} \\approx 0.19$.',
  ]),

  // ---------------------------------------------------------------- 13. Gambler's fallacy
  'c13#0': E([
    '1. Each flip is independent: the coin has no memory of the past five.\n2. The next flip is still heads or tails, equally likely.\n3. $P(\\text{heads}) = \\frac12$. Five tails in a row ($\\frac{1}{32}$) is unusual, but it does not change the next flip.',
    '1. Her atış bağımsız: paranın önceki beş atışa dair hafızası yok.\n2. Sonraki atış yine yazı ya da tura, eşit olasılıklı.\n3. $P(\\text{yazı}) = \\frac12$. Arka arkaya beş tura ($\\frac{1}{32}$) nadir, ama sonraki atışı değiştirmez.',
  ], ['"Heads is due" is the gambler\'s fallacy. In the long run frequencies even out because of many new flips, not because the coin corrects itself.', '"Sıra yazıda" kumarbaz yanılgısıdır. Uzun vadede frekanslar dengelenir; çünkü çok sayıda yeni atış gelir, para kendini düzelttiği için değil.']),

  // ---------------------------------------------------------------- 14. Bayes
  'c14#0': E([
    '1. Think in games, not formulas. Loaded: $100$ games, a 6 in half → $50$. Fair: $900$ games, a 6 in $\\frac16$ → $150$.\n2. All games that show a 6: $50 + 150 = 200$.\n3. Of those, loaded: $\\frac{50}{200} = 0.25$.',
    '1. Formül yerine oyun say. Hileli: $100$ oyun, yarısında 6 → $50$. Adil: $900$ oyun, $\\frac16$\'sında 6 → $150$.\n2. 6 gelen tüm oyunlar: $50 + 150 = 200$.\n3. Bunların hileli olanı: $\\frac{50}{200} = 0.25$.',
  ], ['Answering $\\frac12$ uses only "a loaded die shows a 6 half the time" and ignores that loaded dice are rare (1 game in 10).', '$\\frac12$ demek yalnızca "hileli zar yarı yarıya 6 atar"ı kullanır; hileli zarın nadir olduğunu (10 oyunda 1) yok sayar.']),

  // ---------------------------------------------------------------- k1. Multiplication rule
  'k1#0': E([
    '1. Each die has $6$ faces, and the dice don\'t limit each other.\n2. Multiplication rule: $6 \\times 6 \\times 6$.\n3. $= 6^3 = 216$ equally likely ordered outcomes.',
    '1. Her zarın $6$ yüzü var ve zarlar birbirini kısıtlamaz.\n2. Çarpma kuralı: $6 \\times 6 \\times 6$.\n3. $= 6^3 = 216$ eşit olasılıklı sıralı sonuç.',
  ], ['Using $6 + 6 + 6 = 18$: choices that happen *together* multiply, they don\'t add.', '$6 + 6 + 6 = 18$ kullanmak: *birlikte* olan seçimler çarpılır, toplanmaz.']),
  'k1#1': E([
    '1. Spin 1: $38$ results. Spin 2: $38$ results, whatever spin 1 was.\n2. Ordered pairs: $38 \\times 38$.\n3. $= 1444$.',
    '1. 1. çevirme: $38$ sonuç. 2. çevirme: 1. ne olursa olsun $38$ sonuç.\n2. Sıralı çiftler: $38 \\times 38$.\n3. $= 1444$.',
  ]),

  // ---------------------------------------------------------------- k2. Permutations
  'k2#0': E([
    '1. Winner: any of $10$ horses.\n2. Second: any of the $9$ others (a horse can\'t finish twice).\n3. $10 \\times 9 = 90$ ordered results $= \\frac{10!}{8!}$.',
    '1. Birinci: $10$ attan herhangi biri.\n2. İkinci: diğer $9$\'dan biri (bir at iki kez bitiremez).\n3. $10 \\times 9 = 90$ sıralı sonuç $= \\frac{10!}{8!}$.',
  ], ['$10 \\times 10 = 100$ would allow the same horse to be both 1st and 2nd.', '$10 \\times 10 = 100$ aynı atın hem birinci hem ikinci olmasına izin verir.']),
  'k2#1': E([
    '1. First card dealt: $5$ choices, then $4$, $3$, $2$, $1$.\n2. $5 \\times 4 \\times 3 \\times 2 \\times 1 = 5!$.\n3. $= 120$ orders for the same five cards.',
    '1. İlk dağıtılan kart: $5$ seçenek, sonra $4$, $3$, $2$, $1$.\n2. $5 \\times 4 \\times 3 \\times 2 \\times 1 = 5!$.\n3. Aynı beş kart için $= 120$ sıra.',
  ]),

  // ---------------------------------------------------------------- k3. Combinations
  'k3#0': E([
    '1. Ordered: $52 \\times 51 = 2652$.\n2. Each 2-card hand appears in $2! = 2$ orders.\n3. $\\binom{52}{2} = \\frac{2652}{2} = 1326$.',
    '1. Sıralı: $52 \\times 51 = 2652$.\n2. Her iki kartlık el $2! = 2$ sırada görünür.\n3. $\\binom{52}{2} = \\frac{2652}{2} = 1326$.',
  ]),
  'k3#1': E([
    '1. Ordered deals: $52 \\cdot 51 \\cdot 50 \\cdot 49 \\cdot 48 = 311{,}875{,}200$.\n2. Every hand shows up in $5! = 120$ orders.\n3. $\\binom{52}{5} = \\frac{311{,}875{,}200}{120} = 2{,}598{,}960$.',
    '1. Sıralı dağıtımlar: $52 \\cdot 51 \\cdot 50 \\cdot 49 \\cdot 48 = 311{,}875{,}200$.\n2. Her el $5! = 120$ sırada görünür.\n3. $\\binom{52}{5} = \\frac{311{,}875{,}200}{120} = 2{,}598{,}960$.',
  ], ['Stopping at 311,875,200: that counts the order cards arrive in, which a poker hand ignores.', '311.875.200\'de durmak: bu kartların geliş sırasını sayar; poker eli sırayı önemsemez.']),
  'k3#2': E([
    '1. Ordered: $52 \\cdot 51 \\cdot 50 \\cdot 49 = 6{,}497{,}400$.\n2. Divide by the $4! = 24$ orders of the same four cards.\n3. $\\binom{52}{4} = \\frac{6{,}497{,}400}{24} = 270{,}725$.',
    '1. Sıralı: $52 \\cdot 51 \\cdot 50 \\cdot 49 = 6{,}497{,}400$.\n2. Aynı dört kartın $4! = 24$ sırasına böl.\n3. $\\binom{52}{4} = \\frac{6{,}497{,}400}{24} = 270{,}725$.',
  ]),
  'k3#3': E([
    '1. Test each case: if you swap two items, is it a different result?\n2. Trifecta: 1st A, 2nd B ≠ 1st B, 2nd A → order matters (permutation). Shuffle: order is the whole point (permutation).\n3. Lottery ticket {3, 17, 22, …}: same ticket in any order → **combination**, $\\binom{49}{6}$.',
    '1. Her durumu test et: iki öğenin yerini değiştirirsen farklı sonuç mu olur?\n2. Trifecta: 1. A, 2. B ≠ 1. B, 2. A → sıra önemli (permütasyon). Karıştırma: sıranın kendisi (permütasyon).\n3. Loto kuponu {3, 17, 22, …}: her sırada aynı kupon → **kombinasyon**, $\\binom{49}{6}$.',
  ]),

  // ---------------------------------------------------------------- k4. Binomial coefficient tricks
  'k4#0': E([
    '1. Choosing $43$ numbers to *take* is the same as choosing the $6$ to *leave out*.\n2. So $\\binom{49}{43} = \\binom{49}{6}$.\n3. $\\binom{49}{6} = \\frac{49 \\cdot 48 \\cdot 47 \\cdot 46 \\cdot 45 \\cdot 44}{720} = 13{,}983{,}816$.',
    '1. *Alınacak* $43$ sayıyı seçmek, *dışarıda kalacak* $6$\'yı seçmekle aynıdır.\n2. Yani $\\binom{49}{43} = \\binom{49}{6}$.\n3. $\\binom{49}{6} = \\frac{49 \\cdot 48 \\cdot 47 \\cdot 46 \\cdot 45 \\cdot 44}{720} = 13{,}983{,}816$.',
  ]),
  'k4#1': E([
    '1. Build a subset card by card: each of the $5$ cards is either **in** or **out** → $2$ choices.\n2. Five independent choices: $2 \\times 2 \\times 2 \\times 2 \\times 2$.\n3. $2^5 = 32$, including the empty set. Check: $\\binom50 + \\binom51 + \\dots + \\binom55 = 1 + 5 + 10 + 10 + 5 + 1 = 32$.',
    '1. Alt kümeyi kart kart kur: $5$ kartın her biri ya **içeride** ya **dışarıda** → $2$ seçenek.\n2. Beş bağımsız seçim: $2 \\times 2 \\times 2 \\times 2 \\times 2$.\n3. Boş küme dahil $2^5 = 32$. Kontrol: $\\binom50 + \\binom51 + \\dots + \\binom55 = 1 + 5 + 10 + 10 + 5 + 1 = 32$.',
  ]),

  // ---------------------------------------------------------------- k5. Lotteries and keno
  'k5#0': E([
    '1. All tickets: $\\binom{49}{6} = 13{,}983{,}816$, each equally likely.\n2. Winning tickets: exactly $1$.\n3. $P = \\frac{1}{13{,}983{,}816} \\approx 7.15 \\times 10^{-8}$. Type `1/13983816`.',
    '1. Tüm kuponlar: $\\binom{49}{6} = 13{,}983{,}816$, hepsi eşit olasılıklı.\n2. Kazanan kupon: tam $1$.\n3. $P = \\frac{1}{13{,}983{,}816} \\approx 7.15 \\times 10^{-8}$. `1/13983816` yaz.',
  ]),
  'k5#1': E([
    '1. All pairs you could have marked: $\\binom{80}{2} = 3160$.\n2. Good pairs: both from the $20$ drawn: $\\binom{20}{2} = 190$.\n3. $P = \\frac{190}{3160} \\approx 0.0601$. Same as $\\frac{20}{80} \\times \\frac{19}{79}$.',
    '1. İşaretleyebileceğin tüm çiftler: $\\binom{80}{2} = 3160$.\n2. İyi çiftler: ikisi de çekilen $20$\'den: $\\binom{20}{2} = 190$.\n3. $P = \\frac{190}{3160} \\approx 0.0601$. $\\frac{20}{80} \\times \\frac{19}{79}$ ile aynı.',
  ], ['$\\left(\\frac{20}{80}\\right)^2 = 0.0625$ treats the two numbers as independent; once one is drawn, only 19 drawn numbers remain among 79.', '$\\left(\\frac{20}{80}\\right)^2 = 0.0625$ iki sayıyı bağımsız sayar; biri çekildikten sonra 79 sayıda yalnızca 19 çekilmiş kalır.']),
  'k5#2': E([
    '1. Exactly 3 matches: 3 of the drawn numbers are yours, 3 are not.\n2. Hits come from your $6$: $\\binom63$. Misses come from the $49 - 6 = 43$ you didn\'t pick: $\\binom{43}{3}$.\n3. $P = \\frac{\\binom63\\binom{43}{3}}{\\binom{49}{6}} \\approx 0.0177$.',
    '1. Tam 3 bilme: çekilenlerin 3\'ü senin, 3\'ü değil.\n2. İsabetler senin $6$\'ndan: $\\binom63$. Iskalar seçmediğin $49 - 6 = 43$\'ten: $\\binom{43}{3}$.\n3. $P = \\frac{\\binom63\\binom{43}{3}}{\\binom{49}{6}} \\approx 0.0177$.',
  ]),

  // ---------------------------------------------------------------- k6. Poker hands
  'k6#0': E([
    '1. Sequences: A-2-3-4-5 up to 10-J-Q-K-A → $10$ choices of top card.\n2. Each of the 5 cards can be any of 4 suits: $4^5 = 1024$ → $10 \\times 1024 = 10{,}240$.\n3. Those include all-one-suit hands (straight flushes and royals): $10 \\times 4 = 40$. Subtract: $10{,}200$ straights.',
    '1. Diziler: A-2-3-4-5\'ten 10-J-Q-K-A\'ya → $10$ üst kart seçeneği.\n2. 5 kartın her biri 4 renkten biri olabilir: $4^5 = 1024$ → $10 \\times 1024 = 10{,}240$.\n3. Bunlar tek renkli elleri (floş ve royal floşlar) içerir: $10 \\times 4 = 40$. Çıkar: $10{,}200$ kent.',
  ]),
  'k6#1': E([
    '1. Count quads: choose the rank ($13$), all 4 cards of it, then any 5th card ($48$) → $13 \\times 48 = 624$.\n2. All hands: $2{,}598{,}960$.\n3. $\\frac{2{,}598{,}960}{624} = 4165$ → one hand in $4165$.',
    '1. Kare say: değeri seç ($13$), o değerin 4 kartı, sonra herhangi bir 5. kart ($48$) → $13 \\times 48 = 624$.\n2. Tüm eller: $2{,}598{,}960$.\n3. $\\frac{2{,}598{,}960}{624} = 4165$ → $4165$ elde bir.',
  ]),

  // ---------------------------------------------------------------- k7. Draws
  'k7#0': E([
    '1. Easier to count the miss: turn and river both from the $47 - 9 = 38$ non-flush cards: $\\binom{38}{2} = 703$.\n2. All turn–river pairs: $\\binom{47}{2} = 1081$.\n3. $P(\\text{hit}) = 1 - \\frac{703}{1081} = \\frac{378}{1081} \\approx 0.350$ (about $1.86 : 1$ against).',
    '1. Iskayı saymak daha kolay: turn ve river ikisi de $47 - 9 = 38$ floş olmayan karttan: $\\binom{38}{2} = 703$.\n2. Tüm turn–river çiftleri: $\\binom{47}{2} = 1081$.\n3. $P(\\text{tutar}) = 1 - \\frac{703}{1081} = \\frac{378}{1081} \\approx 0.350$ (aleyhte yaklaşık $1.86 : 1$).',
  ], ['$2 \\times \\frac{9}{47} \\approx 0.383$ counts the boards where *both* cards are flush cards twice.', '$2 \\times \\frac{9}{47} \\approx 0.383$ *iki* kartın da floş kartı olduğu boardları iki kez sayar.']),
  'k7#1': E([
    '1. You need both cards from your suit: $\\binom{10}{2} = 45$ good pairs.\n2. All pairs: $\\binom{47}{2} = 1081$.\n3. $\\frac{45}{1081} \\approx 0.0416$ (about $23 : 1$ against). Same as $\\frac{10}{47} \\times \\frac{9}{46}$.',
    '1. İki kartın da senin renginden gelmesi gerekir: $\\binom{10}{2} = 45$ iyi çift.\n2. Tüm çiftler: $\\binom{47}{2} = 1081$.\n3. $\\frac{45}{1081} \\approx 0.0416$ (aleyhte yaklaşık $23 : 1$). $\\frac{10}{47} \\times \\frac{9}{46}$ ile aynı.',
  ]),

  // ---------------------------------------------------------------- k8. Three dice
  'k8#0': E([
    '1. List the sets of faces that add to 10: {6,3,1}, {6,2,2}, {5,4,1}, {5,3,2}, {4,4,2}, {4,3,3}.\n2. Count the orders: all different → $3! = 6$; a pair → $3$. So $6 + 3 + 6 + 6 + 3 + 3 = 27$.\n3. $P = \\frac{27}{216} = 0.125$.',
    '1. Toplamı 10 eden yüz kümelerini yaz: {6,3,1}, {6,2,2}, {5,4,1}, {5,3,2}, {4,4,2}, {4,3,3}.\n2. Sıraları say: hepsi farklı → $3! = 6$; bir çift → $3$. Yani $6 + 3 + 6 + 6 + 3 + 3 = 27$.\n3. $P = \\frac{27}{216} = 0.125$.',
  ], ['$\\frac{6}{216}$ counts the six sets as six outcomes; the 216 outcomes are *ordered*, so each set must be counted in all its orders.', '$\\frac{6}{216}$ altı kümeyi altı sonuç sayar; 216 sonuç *sıralıdır*, her küme tüm sıralarıyla sayılmalı.']),
  'k8#1': E([
    '1. The dice are distinguishable (red, green, blue), so outcomes are ordered.\n2. {6,3,1}: the 6 can be on any of 3 dice, the 3 on either of the 2 others → $3! = 6$ outcomes.\n3. {3,3,3}: every die must show 3 → only $1$ outcome. A pair like {3,3,4} gives $\\frac{3!}{2!} = 3$.',
    '1. Zarlar ayırt edilebilir (kırmızı, yeşil, mavi); sonuçlar sıralıdır.\n2. {6,3,1}: 6, 3 zardan herhangi birinde, 3 kalan 2\'den birinde olabilir → $3! = 6$ sonuç.\n3. {3,3,3}: her zar 3 göstermeli → yalnızca $1$ sonuç. {3,3,4} gibi bir çift $\\frac{3!}{2!} = 3$ verir.',
  ]),

  // ---------------------------------------------------------------- k9. Blackjack / baccarat
  'k9#0': E([
    '1. A natural = an ace + a ten-value card (10, J, Q, K).\n2. Aces: $4$. Ten-value cards: $4 \\times 4 = 16$. Pairs: $4 \\times 16 = 64$.\n3. All 2-card hands: $1326$ → $\\frac{64}{1326} \\approx 0.0483$, about 1 in 21.',
    '1. Blackjack (natural) = bir as + on değerli kart (10, J, Q, K).\n2. As: $4$. On değerli: $4 \\times 4 = 16$. Çiftler: $4 \\times 16 = 64$.\n3. Tüm iki kartlık eller: $1326$ → $\\frac{64}{1326} \\approx 0.0483$, yaklaşık 21\'de 1.',
  ], ['Counting only the 4 tens (not J, Q, K) gives 16 hands, a quarter of the real number.', 'Yalnızca 4 onluyu sayıp J, Q, K\'yi atlamak 16 el verir; gerçeğin dörtte biri.']),
  'k9#1': E([
    '1. Pairs: choose the rank ($13$), then 2 of its $32$ cards: $13 \\times \\binom{32}{2} = 13 \\times 496 = 6448$.\n2. All 2-card hands from 416 cards: $\\binom{416}{2} = 86{,}320$.\n3. $\\frac{6448}{86{,}320} = \\frac{31}{415} \\approx 0.0747$. Paid 11 : 1, the expected value is $12 \\times 0.0747 - 1 \\approx -0.104$: a 10.36% house edge.',
    '1. Perler: değeri seç ($13$), sonra $32$ kartından 2\'si: $13 \\times \\binom{32}{2} = 13 \\times 496 = 6448$.\n2. 416 karttan tüm iki kartlık eller: $\\binom{416}{2} = 86{,}320$.\n3. $\\frac{6448}{86{,}320} = \\frac{31}{415} \\approx 0.0747$. 11 : 1 ödemeyle beklenen değer $12 \\times 0.0747 - 1 \\approx -0.104$: %10.36 kasa avantajı.',
  ]),

  // ---------------------------------------------------------------- k10. Binomial
  'k10#0': E([
    '1. Each pattern of 5 flips (e.g. HHHTT) has probability $\\left(\\frac12\\right)^5 = \\frac{1}{32}$.\n2. Patterns with exactly 3 heads: choose which 3 flips are heads, $\\binom53 = 10$.\n3. $P = 10 \\times \\frac{1}{32} = 0.3125$.',
    '1. 5 atışın her deseninin (ör. YYYTT) olasılığı $\\left(\\frac12\\right)^5 = \\frac{1}{32}$.\n2. Tam 3 yazılı desenler: hangi 3 atışın yazı olduğunu seç, $\\binom53 = 10$.\n3. $P = 10 \\times \\frac{1}{32} = 0.3125$.',
  ]),
  'k10#1': E([
    '1. One spin misses your number with probability $\\frac{37}{38}$.\n2. All 38 spins miss: $\\left(\\frac{37}{38}\\right)^{38} \\approx 0.363$.\n3. At least one hit: $1 - 0.363 \\approx 0.637$.',
    '1. Bir çevirme sayını $\\frac{37}{38}$ olasılıkla ıskalar.\n2. 38 çevirmenin hepsi ıskalar: $\\left(\\frac{37}{38}\\right)^{38} \\approx 0.363$.\n3. En az bir isabet: $1 - 0.363 \\approx 0.637$.',
  ], ['$38 \\times \\frac{1}{38} = 1$ is the expected *number* of hits, not the probability of at least one.', '$38 \\times \\frac{1}{38} = 1$ beklenen isabet *sayısıdır*, en az bir isabet olasılığı değil.']),

  // ---------------------------------------------------------------- k11. At least one, with combinations
  'k11#0': E([
    '1. Opposite: no heart at all → all 5 cards from the $52 - 13 = 39$ non-hearts: $\\binom{39}{5} = 575{,}757$.\n2. All hands: $\\binom{52}{5} = 2{,}598{,}960$ → $P(\\text{no heart}) \\approx 0.2215$.\n3. $P(\\text{at least one}) = 1 - 0.2215 \\approx 0.778$.',
    '1. Tersi: hiç kupa yok → 5 kartın hepsi $52 - 13 = 39$ kupa olmayan karttan: $\\binom{39}{5} = 575{,}757$.\n2. Tüm eller: $\\binom{52}{5} = 2{,}598{,}960$ → $P(\\text{kupa yok}) \\approx 0.2215$.\n3. $P(\\text{en az bir}) = 1 - 0.2215 \\approx 0.778$.',
  ]),
  'k11#1': E([
    '1. Forbidden cards: 4 aces + 4 kings = $8$.\n2. Allowed cards: $52 - 8 = 44$.\n3. Any 5 of them is an allowed hand, and every allowed hand is such a choice → $\\binom{44}{5}$.',
    '1. Yasak kartlar: 4 as + 4 papaz = $8$.\n2. İzinli kartlar: $52 - 8 = 44$.\n3. Bunlardan herhangi 5\'i izinli bir eldir ve her izinli el böyle bir seçimdir → $\\binom{44}{5}$.',
  ]),

  // ---------------------------------------------------------------- k12. Toolkit
  'k12#0': E([
    '1. Keno draws 20 of 80 **without replacement** from a fixed pool → hypergeometric.\n2. Your 3 hits come from the $20$ drawn: $\\binom{20}{3}$. Your 1 miss from the $60$ not drawn: $\\binom{60}{1}$.\n3. Divide by all ways to mark 4: $\\frac{\\binom{20}{3}\\binom{60}{1}}{\\binom{80}{4}} \\approx 0.043$.',
    '1. Keno 80\'den 20\'yi sabit bir havuzdan **geri koymadan** çeker → hipergeometrik.\n2. 3 isabetin çekilen $20$\'den: $\\binom{20}{3}$. 1 ıskan çekilmeyen $60$\'tan: $\\binom{60}{1}$.\n3. 4 işaretlemenin tüm yollarına böl: $\\frac{\\binom{20}{3}\\binom{60}{1}}{\\binom{80}{4}} \\approx 0.043$.',
  ], ['Binomial with $p = 0.25$ assumes each mark is an independent 25% chance, which would be true only with replacement.', '$p = 0.25$ ile binom, her işaretin bağımsız %25 şans olduğunu varsayar; bu yalnızca geri koyarak doğru olurdu.']),
  'k12#1': E([
    '1. Rolls are independent with the same $p = \\frac16$ → binomial.\n2. Choose which 2 of the 4 rolls are sixes: $\\binom42 = 6$. Each such pattern: $\\left(\\frac16\\right)^2\\left(\\frac56\\right)^2 = \\frac{25}{1296}$.\n3. $P = 6 \\times \\frac{25}{1296} = \\frac{150}{1296} \\approx 0.116$.',
    '1. Atışlar bağımsız ve hepsinde $p = \\frac16$ → binom.\n2. 4 atıştan hangi 2\'sinin altı olduğunu seç: $\\binom42 = 6$. Her desen: $\\left(\\frac16\\right)^2\\left(\\frac56\\right)^2 = \\frac{25}{1296}$.\n3. $P = 6 \\times \\frac{25}{1296} = \\frac{150}{1296} \\approx 0.116$.',
  ], ['Forgetting the $\\binom42$ gives $0.019$ — the chance of one *particular* pattern such as 6-6-x-x.', '$\\binom42$\'yi unutmak $0.019$ verir; bu 6-6-x-x gibi *belirli* bir desenin olasılığıdır.']),
};

export const explainFor = (lessonId: string, qIndex: number): QExplain | undefined => EXPLAIN[`${lessonId}#${qIndex}`];

/** Look up by the step object itself (the lesson player keeps the original step objects). */
const BY_STEP = new WeakMap<Step, QExplain>();
for (const c of COURSES) for (const l of c.lessons) {
  let q = 0;
  for (const st of l.steps) if (st.k === 'ask' || st.k === 'num') { const e = explainFor(l.id, q++); if (e) BY_STEP.set(st, e); }
}
export const explainStep = (st: Step): QExplain | undefined => BY_STEP.get(st);
