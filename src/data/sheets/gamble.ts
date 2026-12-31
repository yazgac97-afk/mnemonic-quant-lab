/** "What you must know" — arithmetic, probability, combinatorics, the two courses and the casino game modules */
import { L } from '../../i18n/core';
import type { Sheet } from './types';

const R = String.raw;
const l = (en: string, tr: string) => L(en, tr);

export const SHEETS_GAMBLE: Sheet[] = [
  {
    id: 'g-arith',
    tricks: [
      l(R`Multiply by 5: multiply by 10, then halve ($48 \times 5 = 480 / 2$).`, R`5 ile çarpmak: 10 ile çarp, sonra yarıla ($48 \times 5 = 480 / 2$).`),
      l(R`Multiply a two-digit number by 11: write the digits apart and put their sum in the middle (carry if it is 10 or more).`, R`İki basamaklı bir sayıyı 11 ile çarpmak: rakamları ayır, toplamlarını ortaya yaz (10 veya üstüyse elde ekle).`),
      l(R`Near a round number, compensate: $98 \times 7 = 100 \times 7 - 2 \times 7$.`, R`Yuvarlak sayıya yakınsa telafi et: $98 \times 7 = 100 \times 7 - 2 \times 7$.`),
      l(R`Check a sum by estimating first: round each number, add, compare with your exact answer.`, R`Toplamı önce tahminle kontrol et: her sayıyı yuvarla, topla, kesin cevapla karşılaştır.`),
    ],
    mental: [
      { tex: R`a \times 25 = \frac{a \times 100}{4}`, what: l('×25 is ×100 then ÷4.', '×25, önce ×100 sonra ÷4 demektir.') },
      { tex: R`(a+b)(a-b) = a^2 - b^2`, what: l(R`$47 \times 53 = 50^2 - 3^2$.`, R`$47 \times 53 = 50^2 - 3^2$.`) },
      { tex: R`a \div 0.5 = 2a,\quad a \times 0.25 = \frac{a}{4}`, what: l('Decimals you meet all the time.', 'Sürekli karşılaşılan ondalıklar.') },
    ],
    formulas: [
      { tex: R`a = b \cdot q + r,\quad 0 \le r < b`, what: l(R`Division with remainder: $a$ dividend, $b$ divisor, $q$ quotient, $r$ remainder.`, R`Kalanlı bölme: $a$ bölünen, $b$ bölen, $q$ bölüm, $r$ kalan.`) },
      { tex: R`(-a)(-b) = ab,\quad (-a)\,b = -ab`, what: l('Sign rules for multiplication and division.', 'Çarpma ve bölmede işaret kuralları.') },
      { tex: R`a - (-b) = a + b`, what: l('Subtracting a negative is adding.', 'Negatif çıkarmak toplamaktır.') },
    ],
    examples: [
      { q: l(R`$47 \times 53$`, R`$47 \times 53$`), steps: [l(R`Both are 3 away from 50: $(50-3)(50+3)$.`, R`İkisi de 50’ye 3 uzaklıkta: $(50-3)(50+3)$.`), l(R`$50^2 - 3^2 = 2500 - 9$`, R`$50^2 - 3^2 = 2500 - 9$`)], answer: l(R`{{47*53}}`, R`{{47*53}}`) },
      { q: l(R`$365 \div 7$ with remainder`, R`$365 \div 7$, kalanlı`), steps: [l(R`$7 \times 52 = {{7*52}}$`, R`$7 \times 52 = {{7*52}}$`), l(R`$365 - {{7*52}} = {{365-7*52}}$`, R`$365 - {{7*52}} = {{365-7*52}}$`)], answer: l(R`52 remainder {{mod(365,7)}}`, R`52, kalan {{mod(365,7)}}`) },
    ],
    mistakes: [
      l('Forgetting the carry when the middle digit sum (×11 trick) is 10 or more.', '×11 hilesinde ortadaki toplam 10 veya üstüyse eldeyi unutmak.'),
      l(R`Writing $-3^2 = 9$: the power comes first, so $-3^2 = -9$.`, R`$-3^2 = 9$ yazmak: önce üs gelir, yani $-3^2 = -9$.`),
    ],
  },
  {
    id: 'g-prob',
    tricks: [
      l('“At least one” → work out “none” and subtract from 1.', '“En az bir” → “hiç”i hesapla, 1’den çıkar.'),
      l('Dice sums: 7 is most likely (6 ways of 36); 2 and 12 have one way each.', 'Zar toplamları: en olası 7 (36’da 6 yol); 2 ve 12’nin birer yolu var.'),
      l('House advantage = −EV per unit bet, written as a percentage.', 'Kasa avantajı = bahis başına −EV, yüzde olarak.'),
    ],
    mental: [
      { tex: R`P(\text{sum}=s) = \frac{6-|s-7|}{36}`, what: l('Two dice, any sum 2–12.', 'İki zar, 2–12 arası her toplam.') },
      { tex: R`\frac{1}{38} \approx 2.6\%,\ \frac{1}{37} \approx 2.7\%`, what: l('Single-zero vs double-zero pockets.', 'Tek sıfır ve çift sıfır cepleri.') },
      { tex: R`\sigma_{\text{binom}} = \sqrt{np(1-p)}`, what: l(R`For $n=100, p=\frac12$: $\sigma = 5$.`, R`$n=100, p=\frac12$ için: $\sigma = 5$.`) },
    ],
    formulas: [
      { tex: R`P(A \cup B) = P(A) + P(B) - P(A \cap B)`, what: l('Addition rule (subtract the overlap).', 'Toplama kuralı (kesişimi çıkar).') },
      { tex: R`E[X] = \sum_i x_i\,p_i`, what: l(R`Expected value: outcome $x_i$ times its probability $p_i$.`, R`Beklenen değer: her sonuç $x_i$ olasılığı $p_i$ ile çarpılır.`) },
      { tex: R`P(X=k) = \binom{n}{k} p^k (1-p)^{n-k}`, what: l(R`Binomial: $k$ successes in $n$ independent tries with success probability $p$.`, R`Binom: başarı olasılığı $p$ olan $n$ bağımsız denemede $k$ başarı.`) },
    ],
    examples: [
      { q: l('A single-number bet on an American wheel pays 35 to 1. EV per unit staked?', 'Amerikan çarkında tek sayı bahsi 35’e 1 öder. 1 birim başına EV?'), steps: [l(R`$E = 35 \cdot \frac{1}{38} - 1 \cdot \frac{37}{38}$`, R`$E = 35 \cdot \frac{1}{38} - 1 \cdot \frac{37}{38}$`), l(R`$E = -\frac{2}{38} = {{-2/38:4}}$`, R`$E = -\frac{2}{38} = {{-2/38:4}}$`)], answer: l(R`House advantage {{2/38:%}}%`, R`Kasa avantajı %{{2/38:%}}`) },
      { q: l('Probability of at least one six in 4 rolls of a die?', 'Bir zarla 4 atışta en az bir 6 gelme olasılığı?'), steps: [l(R`No six in 4 rolls: $\left(\frac56\right)^4 = {{(5/6)^4:4}}$`, R`4 atışta hiç 6 yok: $\left(\frac56\right)^4 = {{(5/6)^4:4}}$`), l(R`$1 - {{(5/6)^4:4}}$`, R`$1 - {{(5/6)^4:4}}$`)], answer: l(R`{{1-(5/6)^4:4}} ≈ {{1-(5/6)^4:%1}}%`, R`{{1-(5/6)^4:4}} ≈ %{{1-(5/6)^4:%1}}`) },
    ],
    mistakes: [
      l('Adding probabilities of events that overlap without subtracting the overlap.', 'Kesişen olayların olasılıklarını kesişimi çıkarmadan toplamak.'),
      l('Confusing odds “5 to 1” (probability 1/6) with probability 1/5.', '“5’e 1” oranını (olasılık 1/6) 1/5 olasılıkla karıştırmak.'),
    ],
  },
  {
    id: 'g-combi',
    tricks: [
      l('Order matters → permutation; order does not matter → combination.', 'Sıra önemli → permütasyon; sıra önemsiz → kombinasyon.'),
      l(R`Cancel before you multiply: $\binom{10}{3} = \frac{10 \cdot 9 \cdot 8}{3 \cdot 2 \cdot 1}$, never compute $10!$.`, R`Çarpmadan önce sadeleştir: $\binom{10}{3} = \frac{10 \cdot 9 \cdot 8}{3 \cdot 2 \cdot 1}$, asla $10!$ hesaplama.`),
      l(R`Use symmetry: $\binom{n}{k} = \binom{n}{n-k}$ (pick the smaller $k$).`, R`Simetriyi kullan: $\binom{n}{k} = \binom{n}{n-k}$ (küçük $k$’yi seç).`),
    ],
    mental: [
      { tex: R`\binom{n}{2} = \frac{n(n-1)}{2}`, what: l('Pairs from n items (handshakes).', 'n öğeden ikililer (tokalaşma).') },
      { tex: R`\binom{52}{5} \approx 2.6\text{ million}`, what: l('Five-card poker hands.', 'Beş kartlık poker elleri.') },
      { tex: R`\binom{49}{6} \approx 14\text{ million}`, what: l('6/49 lottery tickets.', '6/49 loto kuponları.') },
    ],
    formulas: [
      { tex: R`P(n,k) = \frac{n!}{(n-k)!}`, what: l(R`Ordered selections of $k$ from $n$.`, R`$n$ öğeden $k$ tanesini sıralı seçme.`) },
      { tex: R`\binom{n}{k} = \frac{n!}{k!\,(n-k)!}`, what: l(R`Unordered selections of $k$ from $n$.`, R`$n$ öğeden $k$ tanesini sırasız seçme.`) },
      { tex: R`P(\text{match } m) = \frac{\binom{6}{m}\binom{43}{6-m}}{\binom{49}{6}}`, what: l('Lottery: matching m of the 6 drawn numbers (hypergeometric).', 'Loto: çekilen 6 sayıdan m tanesini tutturmak (hipergeometrik).') },
    ],
    examples: [
      { q: l('How many 6/49 lottery tickets are there?', '6/49 lotoda kaç farklı kupon var?'), steps: [l(R`$\binom{49}{6} = \frac{49 \cdot 48 \cdot 47 \cdot 46 \cdot 45 \cdot 44}{6!}$`, R`$\binom{49}{6} = \frac{49 \cdot 48 \cdot 47 \cdot 46 \cdot 45 \cdot 44}{6!}$`)], answer: l(R`{{nCr(49,6):,}}`, R`{{nCr(49,6):,}}`) },
      { q: l('Win, place and show (first three in order) in an 8-horse race: how many outcomes?', '8 atlı koşuda ilk üç sıralı: kaç sonuç?'), steps: [l(R`Order matters: $P(8,3) = 8 \cdot 7 \cdot 6$`, R`Sıra önemli: $P(8,3) = 8 \cdot 7 \cdot 6$`)], answer: l(R`{{nPr(8,3)}}`, R`{{nPr(8,3)}}`) },
    ],
    mistakes: [
      l('Using a permutation when the order does not matter (counts every hand k! times).', 'Sıra önemsizken permütasyon kullanmak (her eli k! kez sayar).'),
      l('Forgetting that the cards already seen are no longer in the deck.', 'Görülen kartların artık destede olmadığını unutmak.'),
    ],
  },
  {
    id: 'g-betting',
    tricks: [
      l(R`Turn any price into a probability first: decimal $d$ → $1/d$. Only probabilities can be compared and added.`, R`Önce her oranı olasılığa çevir: ondalık $d$ → $1/d$. Yalnızca olasılıklar karşılaştırılıp toplanabilir.`),
      l('Add the implied probabilities of all outcomes: the excess over 100% is the bookmaker’s margin.', 'Bütün sonuçların zımni olasılıklarını topla: %100’ün üstündeki fazlalık bahisçinin marjıdır.'),
      l('No edge, no bet: if Kelly comes out zero or negative, the right stake is nothing.', 'Avantaj yoksa bahis yok: Kelly sıfır ya da negatif çıkıyorsa doğru bahis hiçtir.'),
      l(R`Swings grow with $\sqrt{n}$, the expected loss with $n$: in the short run luck dominates, in the long run the edge does.`, R`Dalgalanma $\sqrt{n}$ ile, beklenen kayıp $n$ ile büyür: kısa vadede şans, uzun vadede avantaj baskındır.`),
    ],
    mental: [
      { tex: R`d = 2 \;\Leftrightarrow\; p = 50\%,\quad d = 4 \;\Leftrightarrow\; p = 25\%`, what: l('Anchor prices to check any conversion.', 'Her dönüşümü kontrol etmek için çapa oranlar.') },
      { tex: R`1.91 / 1.91 \;\Rightarrow\; \text{margin} \approx 4.7\%`, what: l('The classic −110 / −110 two-way line.', 'Klasik −110 / −110 iki yönlü çizgi.') },
      { tex: R`f^{*} \approx \frac{\text{edge}}{\text{net odds}}`, what: l('Kelly in words: the edge divided by the net odds.', 'Kelimelerle Kelly: avantaj bölü net oran.') },
      { tex: R`\sigma_n = \sqrt{n}\,\sigma_1`, what: l('Spread of n independent equal bets.', 'n bağımsız eşit bahsin yayılımı.') },
    ],
    formulas: [
      { tex: R`p = \frac{1}{d},\quad d = 1 + \frac{a}{b},\quad d_{+A} = 1 + \frac{A}{100},\quad d_{-A} = 1 + \frac{100}{A}`, what: l(R`Implied probability from decimal odds $d$; fractional $a/b$ and American $\pm A$ converted to decimal.`, R`Ondalık oran $d$’den zımni olasılık; kesirli $a/b$ ve Amerikan $\pm A$ oranların ondalığa çevrilmesi.`) },
      { tex: R`\text{margin} = \sum_i \frac{1}{d_i} - 1,\qquad p_i^{\text{fair}} = \frac{1/d_i}{\sum_j 1/d_j}`, what: l('Overround of a market and the fair probabilities after removing it proportionally.', 'Bir piyasanın overround’u ve orantılı olarak çıkarıldıktan sonraki adil olasılıklar.') },
      { tex: R`f^{*} = \frac{b\,p - q}{b}`, what: l(R`Kelly stake as a fraction of the bankroll: $b$ net odds, $p$ win probability, $q = 1 - p$.`, R`Kasanın oranı olarak Kelly bahsi: $b$ net oran, $p$ kazanma olasılığı, $q = 1 - p$.`) },
      { tex: R`E = p\,b - q,\qquad \operatorname{Var} = p\,b^{2} + q - E^{2}`, what: l('Expectation and variance of a 1-unit bet paying b to 1.', 'b’ye 1 ödeyen 1 birimlik bahsin beklentisi ve varyansı.') },
      { tex: R`P(\text{target}) = \frac{1 - (q/p)^{i}}{1 - (q/p)^{N}}\;(p \ne q),\qquad \frac{i}{N}\;(p = q)`, what: l(R`Gambler’s ruin: start with $i$ units, stop at $N$ or $0$, 1-unit even-money bets.`, R`Kumarbazın iflası: $i$ birimle başla, $N$’de ya da $0$’da dur, 1 birimlik eşit paralı bahisler.`) },
    ],
    examples: [
      { q: l('American odds −150: implied probability?', 'Amerikan oranı −150: zımni olasılık?'), steps: [l(R`$d = 1 + \frac{100}{150} = {{1+100/150:4}}$`, R`$d = 1 + \frac{100}{150} = {{1+100/150:4}}$`), l(R`$p = \frac{150}{250}$`, R`$p = \frac{150}{250}$`)], answer: l(R`{{150/250:%}}\%`, R`%{{150/250:%}}`) },
      { q: l('Market 1.91 / 1.91: the margin?', 'Piyasa 1.91 / 1.91: marj?'), steps: [l(R`$\frac{1}{1.91} + \frac{1}{1.91} = {{2/1.91:4}}$`, R`$\frac{1}{1.91} + \frac{1}{1.91} = {{2/1.91:4}}$`)], answer: l(R`{{2/1.91-1:%}}\%`, R`%{{2/1.91-1:%}}`) },
      { q: l('A bet pays 2 to 1 and you win it 40% of the time: Kelly stake?', '2’ye 1 ödeyen ve %40 kazandığın bahis: Kelly bahsi?'), steps: [l(R`$f^{*} = \frac{2 \cdot 0.4 - 0.6}{2}$`, R`$f^{*} = \frac{2 \cdot 0.4 - 0.6}{2}$`)], answer: l(R`{{(2*0.4-0.6)/2:%}}\% of the bankroll`, R`kasanın %{{(2*0.4-0.6)/2:%}}’u`) },
      { q: l('Red on an American wheel: standard deviation of one 1-unit bet?', 'Amerikan çarkta kırmızı: 1 birimlik tek bahsin standart sapması?'), steps: [l(R`$E = \frac{18}{38} - \frac{20}{38} = {{18/38-20/38:4}}$`, R`$E = \frac{18}{38} - \frac{20}{38} = {{18/38-20/38:4}}$`), l(R`$\operatorname{Var} = 1 - E^{2}$`, R`$\operatorname{Var} = 1 - E^{2}$`)], answer: l(R`$\sigma \approx {{sqrt(1-(2/38)^2):4}}$`, R`$\sigma \approx {{sqrt(1-(2/38)^2):4}}$`) },
    ],
    mistakes: [
      l('Comparing decimal odds directly instead of their implied probabilities (and forgetting the margin inside them).', 'Ondalık oranları zımni olasılıkları yerine doğrudan karşılaştırmak (ve içlerindeki marjı unutmak).'),
      l('Plugging gross (decimal) odds into Kelly instead of net odds b = d − 1.', 'Kelly’ye net oran b = d − 1 yerine brüt (ondalık) oranı koymak.'),
      l('Expecting a short winning streak to show an edge — over a few hundred bets the swings are much larger than the expected result.', 'Kısa bir kazanç serisinin avantajı gösterdiğini sanmak — birkaç yüz bahiste dalgalanma beklenen sonuçtan çok daha büyüktür.'),
    ],
  },
  {
    id: 'g-roulette',
    tricks: [
      l('Every standard bet on a double-zero wheel has the same edge: 2/38 ≈ 5.26%.', 'Çift sıfırlı çarkta her standart bahsin avantajı aynıdır: 2/38 ≈ %5,26.'),
      l('The five-number bet (0, 00, 1, 2, 3) is the exception: 7.89%.', 'Beş sayı bahsi (0, 00, 1, 2, 3) istisnadır: %7,89.'),
      l('No betting system changes the edge: martingale and Fibonacci only reshape the risk.', 'Hiçbir bahis sistemi avantajı değiştirmez: martingale ve Fibonacci sadece riskin şeklini değiştirir.'),
    ],
    mental: [
      { tex: R`HA = \frac{\text{zeros}}{\text{pockets}}`, what: l('Edge of the standard bets: 1/37 or 2/38.', 'Standart bahislerin avantajı: 1/37 ya da 2/38.') },
      { tex: R`\text{fair payout} = \frac{N - w}{w} : 1`, what: l(R`$N$ pockets, $w$ winning numbers.`, R`$N$ cep, $w$ kazandıran sayı.`) },
      { tex: R`\text{en prison} \Rightarrow \tfrac12 HA`, what: l('La partage / en prison halves the edge on even-money bets.', 'La partage / en prison eşit paralı bahislerde avantajı yarıya indirir.') },
    ],
    formulas: [
      { tex: R`E = \text{pay} \cdot \frac{w}{N} - \frac{N - w}{N}`, what: l(R`EV of a bet paying “pay to 1” with $w$ winning pockets of $N$.`, R`$N$ cepten $w$ kazandıran cepli, “pay’e 1” ödeyen bahsin EV’si.`) },
      { tex: R`HA = -E`, what: l('House advantage per unit bet.', 'Birim bahis başına kasa avantajı.') },
      { tex: R`P(\text{lose } n \text{ in a row}) = \left(\tfrac{N-w}{N}\right)^n`, what: l('Why martingale streaks end the bankroll.', 'Martingale serilerinin kasayı neden bitirdiği.') },
    ],
    examples: [
      { q: l('Five-number bet (0, 00, 1, 2, 3) pays 6 to 1. House advantage?', 'Beş sayı bahsi (0, 00, 1, 2, 3) 6’ya 1 öder. Kasa avantajı?'), steps: [l(R`$E = 6 \cdot \frac{5}{38} - \frac{33}{38} = -\frac{3}{38}$`, R`$E = 6 \cdot \frac{5}{38} - \frac{33}{38} = -\frac{3}{38}$`)], answer: l(R`{{3/38:%}}%`, R`%{{3/38:%}}`) },
      { q: l('European wheel, red/black with la partage: edge?', 'Avrupa çarkı, la partage ile kırmızı/siyah: avantaj?'), steps: [l(R`Without la partage: $\frac{1}{37} = {{1/37:%}}\%$`, R`La partage olmadan: $\frac{1}{37} = {{1/37:%}}\%$`), l(R`Half of the bet comes back on zero: $\frac{1}{2} \cdot \frac{1}{37}$`, R`Sıfırda bahsin yarısı geri gelir: $\frac{1}{2} \cdot \frac{1}{37}$`)], answer: l(R`{{1/74:%}}%`, R`%{{1/74:%}}`) },
    ],
    mistakes: [
      l('Believing red is “due” after a run of blacks (gambler’s fallacy): spins are independent.', 'Siyah serisinden sonra kırmızının “geleceğine” inanmak (kumarbaz yanılgısı): atışlar bağımsızdır.'),
      l('Comparing payouts instead of edges: a bigger payout does not mean a better bet.', 'Avantaj yerine ödemeleri karşılaştırmak: büyük ödeme daha iyi bahis demek değildir.'),
    ],
  },
  {
    id: 'g-craps',
    tricks: [
      l('Know the ways: 7 has 6, 6 and 8 have 5, 5 and 9 have 4, 4 and 10 have 3.', 'Yolları bil: 7’nin 6, 6 ve 8’in 5, 5 ve 9’un 4, 4 ve 10’un 3 yolu var.'),
      l('Free odds pay true odds — zero edge, so they lower the combined edge.', 'Free odds gerçek oranla öder — avantajı sıfır, bu yüzden toplam avantajı düşürür.'),
      l('One-roll proposition bets carry the biggest edges (any seven: 16.67%).', 'Tek atışlık prop bahislerin avantajı en büyüktür (any seven: %16,67).'),
    ],
    mental: [
      { tex: R`4/10: 2{:}1,\ 5/9: 3{:}2,\ 6/8: 6{:}5`, what: l('True odds of the point against a 7.', 'Puanın 7’ye karşı gerçek oranları.') },
      { tex: R`P(\text{point before }7) = \frac{w}{w+6}`, what: l(R`$w$ = ways to roll the point.`, R`$w$ = puanı atma yolu sayısı.`) },
      { tex: R`HA_{\text{pass}} \approx 1.41\%`, what: l('Pass line; don’t pass ≈ 1.36%.', 'Pass line; don’t pass ≈ %1,36.') },
    ],
    formulas: [
      { tex: R`P(\text{pass}) = \frac{8}{36} + \sum_{p} \frac{w_p}{36}\cdot\frac{w_p}{w_p+6}`, what: l(R`Come-out win (7 or 11) plus making each point $p$.`, R`Çıkış atışında kazanç (7 ya da 11) artı her $p$ puanını yapmak.`) },
      { tex: R`HA = \frac{\text{expected loss}}{\text{expected amount bet}}`, what: l('With odds, divide by the average total bet.', 'Odds varken ortalama toplam bahse böl.') },
      { tex: R`E_{\text{prop}} = \text{pay}\cdot p - (1-p)`, what: l('Any one-roll bet.', 'Herhangi bir tek atış bahsi.') },
    ],
    examples: [
      { q: l('Probability of winning a pass-line bet?', 'Pass line bahsini kazanma olasılığı?'), steps: [l(R`Come-out 7 or 11: $\frac{8}{36}$`, R`Çıkışta 7 ya da 11: $\frac{8}{36}$`), l(R`Points: $2\left(\frac{3}{36}\cdot\frac{3}{9} + \frac{4}{36}\cdot\frac{4}{10} + \frac{5}{36}\cdot\frac{5}{11}\right)$`, R`Puanlar: $2\left(\frac{3}{36}\cdot\frac{3}{9} + \frac{4}{36}\cdot\frac{4}{10} + \frac{5}{36}\cdot\frac{5}{11}\right)$`)], answer: l(R`{{8/36+2*(3/36*3/9+4/36*4/10+5/36*5/11):5}} → edge {{1-2*(8/36+2*(3/36*3/9+4/36*4/10+5/36*5/11)):%}}%`, R`{{8/36+2*(3/36*3/9+4/36*4/10+5/36*5/11):5}} → avantaj %{{1-2*(8/36+2*(3/36*3/9+4/36*4/10+5/36*5/11)):%}}`) },
      { q: l('“Any seven” pays 4 to 1. House advantage?', '“Any seven” 4’e 1 öder. Kasa avantajı?'), steps: [l(R`$E = 4 \cdot \frac{6}{36} - \frac{30}{36}$`, R`$E = 4 \cdot \frac{6}{36} - \frac{30}{36}$`)], answer: l(R`{{-(4*6/36-30/36):%}}%`, R`%{{-(4*6/36-30/36):%}}`) },
    ],
    mistakes: [
      l('Thinking the pass line and don’t pass are mirror images: 12 on the come-out is a push for don’t pass.', 'Pass ile don’t pass’i tam ayna sanmak: çıkışta 12, don’t pass için beraberliktir.'),
      l('Taking “place” bets for free odds — place bets pay less than true odds.', '“Place” bahislerini free odds sanmak — place bahisleri gerçek orandan az öder.'),
    ],
  },
  {
    id: 'g-baccarat',
    tricks: [
      l('Banker is the best main bet even after the 5% commission.', 'Banker, %5 komisyondan sonra bile en iyi ana bahistir.'),
      l('Tie pays 8 to 1 but has a huge edge — avoid it.', 'Tie 8’e 1 öder ama avantajı çok büyük — uzak dur.'),
      l('The tableau is fixed: there are no decisions, only the choice of bet.', 'Tablo sabittir: karar yoktur, sadece bahis seçimi vardır.'),
    ],
    mental: [
      { tex: R`HA_{B} \approx 1.06\%,\ HA_{P} \approx 1.24\%`, what: l('Banker and player edges (8 decks).', 'Banker ve player avantajları (8 deste).') },
      { tex: R`HA_{\text{tie}\ 8:1} \approx 14.4\%`, what: l('Tie bet edge (8 decks).', 'Tie bahsi avantajı (8 deste).') },
      { tex: R`\text{hand value} = \text{sum} \bmod 10`, what: l('Only the last digit counts; tens and faces are 0.', 'Sadece son basamak sayılır; onluk ve resimli kartlar 0’dır.') },
    ],
    formulas: [
      { tex: R`E_B = 0.95\,p_B - p_P`, what: l(R`Banker bet: wins pay 0.95 after commission, ties push.`, R`Banker bahsi: kazanç komisyondan sonra 0,95 öder, beraberlik iade.`) },
      { tex: R`E_P = p_P - p_B`, what: l('Player bet: even money, ties push.', 'Player bahsi: eşit para, beraberlik iade.') },
      { tex: R`E_T = 8\,p_T - (1 - p_T)`, what: l('Tie bet paying 8 to 1.', '8’e 1 ödeyen tie bahsi.') },
    ],
    examples: [
      { q: l(R`With $p_B = 0.4586$, $p_P = 0.4462$ (8 decks), EV of the banker bet?`, R`$p_B = 0{,}4586$, $p_P = 0{,}4462$ (8 deste) iken banker bahsinin EV’si?`), steps: [l(R`$E_B = 0.95 \times 0.4586 - 0.4462$`, R`$E_B = 0{,}95 \times 0{,}4586 - 0{,}4462$`)], answer: l(R`{{0.95*0.4586-0.4462:4}} → about {{-(0.95*0.4586-0.4462):%}}% edge`, R`{{0.95*0.4586-0.4462:4}} → yaklaşık %{{-(0.95*0.4586-0.4462):%}} avantaj`) },
      { q: l(R`Tie probability $p_T = 0.0952$, payout 8 to 1. Edge?`, R`Tie olasılığı $p_T = 0{,}0952$, ödeme 8’e 1. Avantaj?`), steps: [l(R`$E_T = 8 \times 0.0952 - 0.9048$`, R`$E_T = 8 \times 0{,}0952 - 0{,}9048$`)], answer: l(R`{{-(8*0.0952-0.9048):%}}%`, R`%{{-(8*0.0952-0.9048):%}}`) },
    ],
    mistakes: [
      l('Following patterns on the scoreboard — past hands do not predict the next one.', 'Skor tablosundaki desenleri takip etmek — geçmiş eller sonrakini tahmin etmez.'),
      l('Forgetting the commission when comparing banker and player.', 'Banker ile player’ı karşılaştırırken komisyonu unutmak.'),
    ],
  },
  {
    id: 'g-blackjack',
    tricks: [
      l('Always split aces and eights; never split tens or fives.', 'As ve 8’leri her zaman böl; 10 ve 5’leri asla bölme.'),
      l('Stand on hard 17+; hit hard 12–16 against a dealer 7 or higher.', 'Sert 17+’da dur; krupiye 7 veya üstüyken sert 12–16’da kart çek.'),
      l('Hi-Lo: 2–6 = +1, 7–9 = 0, tens and aces = −1; divide by decks left for the true count.', 'Hi-Lo: 2–6 = +1, 7–9 = 0, onluklar ve as = −1; gerçek sayım için kalan desteye böl.'),
    ],
    mental: [
      { tex: R`TC = \frac{RC}{\text{decks left}}`, what: l('True count from the running count.', 'Akan sayımdan gerçek sayım.') },
      { tex: R`3{:}2 \to 6{:}5 \approx +1.4\%\ HA`, what: l(R`Blackjack comes ~4.75% of hands and pays 0.3 less.`, R`Blackjack ellerin ~%4,75’inde gelir ve 0,3 daha az öder.`) },
      { tex: R`\text{insurance} > 0 \iff \frac{\text{tens}}{\text{cards}} > \frac13`, what: l('Insurance pays 2 to 1.', 'Sigorta 2’ye 1 öder.') },
    ],
    formulas: [
      { tex: R`P(\text{blackjack}) = 2\cdot\frac{4}{52}\cdot\frac{16}{51}`, what: l('Ace and a ten-value card in two cards (one deck).', 'İki kartta as ve on değerli kart (tek deste).') },
      { tex: R`E_{\text{ins}} = 2\,p_{10} - (1-p_{10})`, what: l(R`Insurance; $p_{10}$ = chance the hole card is a ten.`, R`Sigorta; $p_{10}$ = kapalı kartın onluk olma olasılığı.`) },
      { tex: R`E_{\text{double}} = 2\,E_{\text{one card}}`, what: l('Double only when one card is better than playing on.', 'Tek kart, devam etmekten iyiyse katla.') },
    ],
    examples: [
      { q: l('One deck: probability of being dealt a blackjack?', 'Tek deste: blackjack gelme olasılığı?'), steps: [l(R`$2 \cdot \frac{4}{52} \cdot \frac{16}{51}$`, R`$2 \cdot \frac{4}{52} \cdot \frac{16}{51}$`)], answer: l(R`{{2*4/52*16/51:4}} ≈ {{2*4/52*16/51:%}}%`, R`{{2*4/52*16/51:4}} ≈ %{{2*4/52*16/51:%}}`) },
      { q: l('Running count +6 with 3 decks left. True count?', 'Akan sayım +6, kalan 3 deste. Gerçek sayım?'), steps: [l(R`$TC = \frac{6}{3}$`, R`$TC = \frac{6}{3}$`)], answer: l(R`+{{6/3}}`, R`+{{6/3}}`) },
    ],
    mistakes: [
      l('Taking insurance “to protect a good hand” — it is a separate bet with a negative EV off the count.', '“İyi eli korumak için” sigorta almak — sayım dışında EV’si negatif ayrı bir bahistir.'),
      l('Playing 6:5 tables: the lower blackjack payout costs more than any small rule gain.', '6:5 masalarda oynamak: düşük blackjack ödemesi küçük kural kazançlarından fazla götürür.'),
    ],
  },
  {
    id: 'g-holdem',
    tricks: [
      l('Rule of 4 and 2: outs × 4 on the flop (two cards to come), × 2 on the turn.', '4 ve 2 kuralı: flop’ta out × 4 (iki kart gelecek), turn’de × 2.'),
      l('Call when your chance to win beats the pot odds you are offered.', 'Kazanma şansın teklif edilen pot oranından büyükse call et.'),
      l('Count clean outs only: drop cards that also make an opponent’s better hand.', 'Sadece temiz out say: rakibe daha iyi el yapan kartları düş.'),
    ],
    mental: [
      { tex: R`P \approx 4 \cdot \text{outs}\ \%`, what: l('Flop to river (two cards).', 'Flop’tan river’a (iki kart).') },
      { tex: R`\text{pot odds} = \frac{\text{call}}{\text{pot} + \text{call}}`, what: l('Break-even probability for a call.', 'Call için başabaş olasılığı.') },
      { tex: R`\text{flush draw} \approx 35\%,\ \text{OESD} \approx 31.5\%`, what: l('9 and 8 outs, flop to river.', '9 ve 8 out, flop’tan river’a.') },
    ],
    formulas: [
      { tex: R`P(\text{hit by river}) = 1 - \frac{47-o}{47}\cdot\frac{46-o}{46}`, what: l(R`Exact, with $o$ outs on the flop.`, R`Kesin, flop’ta $o$ out ile.`) },
      { tex: R`P(\text{set on flop} \mid \text{pair}) = 1 - \frac{48}{50}\cdot\frac{47}{49}\cdot\frac{46}{48}`, what: l('Flopping three of a kind with a pocket pair.', 'Cep çiftiyle flop’ta üçlü yapmak.') },
      { tex: R`\binom{52}{2} = 1326`, what: l('Starting hands: 6 combos per pair, 4 suited, 12 offsuit.', 'Başlangıç elleri: her çift 6, suited 4, offsuit 12 kombinasyon.') },
    ],
    examples: [
      { q: l('Flush draw on the flop (9 outs). Chance to hit by the river?', 'Flop’ta flush çekişi (9 out). River’a kadar tutma şansı?'), steps: [l(R`Miss twice: $\frac{38}{47}\cdot\frac{37}{46}$`, R`İki kez kaçırma: $\frac{38}{47}\cdot\frac{37}{46}$`), l(R`$1 - \frac{38}{47}\cdot\frac{37}{46}$; rule of 4 gives $36\%$`, R`$1 - \frac{38}{47}\cdot\frac{37}{46}$; 4 kuralı $\%36$ verir`)], answer: l(R`{{1-38/47*37/46:%}}%`, R`%{{1-38/47*37/46:%}}`) },
      { q: l('Pot is 100, you must call 25. Break-even equity?', 'Pot 100, call 25. Başabaş kazanma payı?'), steps: [l(R`$\frac{25}{100 + 25}$`, R`$\frac{25}{100 + 25}$`)], answer: l(R`{{25/125:%}}% — call with a better chance`, R`%{{25/125:%}} — daha iyi şansla call et`) },
    ],
    mistakes: [
      l('Using the rule of 4 on the turn (only one card left): use × 2.', 'Turn’de 4 kuralını kullanmak (tek kart kaldı): × 2 kullan.'),
      l('Counting outs that give the opponent a bigger hand (e.g. flush cards that pair the board).', 'Rakibe daha büyük el veren out’ları saymak (ör. board’u eşleyen flush kartları).'),
    ],
  },
  {
    id: 'g-omaha',
    tricks: [
      l('Use exactly two hole cards and exactly three board cards — always.', 'Her zaman tam iki el kartı ve tam üç board kartı kullan.'),
      l('A low needs five different ranks of 8 or lower (8-or-better); A counts low.', 'Low için 8 veya altı beş farklı değer gerekir (8-or-better); as düşük sayılır.'),
      l('Hands with A-2 plus high potential scoop most often (win high and low).', 'A-2 artı yüksek potansiyelli eller en sık scoop yapar (high ve low’u birlikte kazanır).'),
    ],
    mental: [
      { tex: R`\binom{4}{2} = 6`, what: l('Two-card combinations in one Omaha hand.', 'Bir Omaha elinde iki kartlık kombinasyonlar.') },
      { tex: R`\text{scoop} \Rightarrow \text{whole pot}`, what: l('Splitting halves the pot; quartering gives one quarter.', 'Bölmek potu yarılar; çeyreklenmek dörtte bir verir.') },
      { tex: R`\text{no low if} < 3 \text{ board cards} \le 8`, what: l('A low is only possible with three low board cards.', 'Low ancak board’da üç düşük kart varsa mümkündür.') },
    ],
    formulas: [
      { tex: R`\binom{52}{4} = 270725`, what: l('Possible Omaha starting hands.', 'Olası Omaha başlangıç elleri.') },
      { tex: R`\text{hand} = 2 \text{ of } 4 \text{ hole} + 3 \text{ of } 5 \text{ board}`, what: l(R`$6 \times 10 = 60$ five-card hands to check.`, R`Kontrol edilecek $6 \times 10 = 60$ beş kartlık el.`) },
      { tex: R`E = \text{share} \cdot \text{pot} - \text{cost}`, what: l('Hi-Lo: your share is 1, 1/2 or 1/4 of the pot.', 'Hi-Lo: payın potun 1, 1/2 ya da 1/4’ü.') },
    ],
    examples: [
      { q: l('How many five-card hands must you check at the river?', 'River’da kaç beş kartlık eli kontrol etmelisin?'), steps: [l(R`Hole pairs: $\binom{4}{2} = {{nCr(4,2)}}$`, R`El kartı ikilileri: $\binom{4}{2} = {{nCr(4,2)}}$`), l(R`Board triples: $\binom{5}{3} = {{nCr(5,3)}}$`, R`Board üçlüleri: $\binom{5}{3} = {{nCr(5,3)}}$`)], answer: l(R`{{nCr(4,2)*nCr(5,3)}}`, R`{{nCr(4,2)*nCr(5,3)}}`) },
      { q: l('Pot 120. You win the high, the low is split between you and one player. Your share?', 'Pot 120. High’ı kazanıyorsun, low seninle bir oyuncu arasında bölünüyor. Payın?'), steps: [l(R`High half: $\frac{120}{2} = {{120/2}}$`, R`High yarısı: $\frac{120}{2} = {{120/2}}$`), l(R`Quarter of the low: $\frac{120}{4} = {{120/4}}$`, R`Low’un çeyreği: $\frac{120}{4} = {{120/4}}$`)], answer: l(R`{{120/2+120/4}}`, R`{{120/2+120/4}}`) },
    ],
    mistakes: [
      l('Reading a flush with only one suited hole card — you need two of your own.', 'Tek suited el kartıyla flush okumak — kendi iki kartın gerekir.'),
      l('Playing for half the pot with a hand that can only make a low and risks being quartered.', 'Sadece low yapabilen ve çeyreklenme riski olan elle potun yarısına oynamak.'),
    ],
  },
  {
    id: 'course-prob',
    tricks: [
      l('Probability is always between 0 and 1: favourable outcomes ÷ all equally likely outcomes.', 'Olasılık her zaman 0 ile 1 arasındadır: uygun sonuçlar ÷ eşit olası tüm sonuçlar.'),
      l('“And” for independent events → multiply; “or” for exclusive events → add.', 'Bağımsız olaylarda “ve” → çarp; ayrık olaylarda “veya” → topla.'),
      l('Turn odds into probability: “a to b against” = b / (a + b).', 'Oranı olasılığa çevir: “a’ya b aleyhte” = b / (a + b).'),
    ],
    mental: [
      { tex: R`P(\text{not } A) = 1 - P(A)`, what: l('The complement is often easier.', 'Tümleyen genellikle daha kolaydır.') },
      { tex: R`\frac{1}{6} \approx 16.7\%,\ \frac{1}{4} = 25\%,\ \frac{1}{3} \approx 33.3\%`, what: l('Fractions to know as percentages.', 'Yüzde olarak bilinmesi gereken kesirler.') },
      { tex: R`a{:}b \text{ against} \Rightarrow P = \frac{b}{a+b}`, what: l(R`“5 to 1 against” is $\frac16$.`, R`“5’e 1 aleyhte” $\frac16$’dır.`) },
    ],
    formulas: [
      { tex: R`P(A) = \frac{\text{favourable}}{\text{total}}`, what: l('Equally likely outcomes.', 'Eşit olası sonuçlar.') },
      { tex: R`P(A \cap B) = P(A)\,P(B)`, what: l('Independent events.', 'Bağımsız olaylar.') },
      { tex: R`P(A \mid B) = \frac{P(A \cap B)}{P(B)}`, what: l('Conditional probability: A given that B happened.', 'Koşullu olasılık: B olduğuna göre A.') },
    ],
    examples: [
      { q: l('Two cards from a deck: probability both are aces?', 'Desteden iki kart: ikisinin de as olma olasılığı?'), steps: [l(R`First ace $\frac{4}{52}$, then $\frac{3}{51}$`, R`İlk as $\frac{4}{52}$, sonra $\frac{3}{51}$`), l(R`$\frac{4}{52}\cdot\frac{3}{51}$`, R`$\frac{4}{52}\cdot\frac{3}{51}$`)], answer: l(R`{{4/52*3/51:5}} (1 in {{52*51/12}})`, R`{{4/52*3/51:5}} ({{52*51/12}}’de 1)`) },
      { q: l('A die shows an even number. Probability it is a 6?', 'Zar çift geldi. 6 olma olasılığı?'), steps: [l(R`$P(6 \mid \text{even}) = \frac{1/6}{3/6}$`, R`$P(6 \mid \text{çift}) = \frac{1/6}{3/6}$`)], answer: l(R`{{1/3:4}} = 1/3`, R`{{1/3:4}} = 1/3`) },
    ],
    mistakes: [
      l('Multiplying probabilities of events that are not independent without updating (cards are not replaced).', 'Bağımsız olmayan olayların olasılıklarını güncellemeden çarpmak (kartlar geri konmaz).'),
      l('Confusing P(A | B) with P(B | A).', 'P(A | B) ile P(B | A)’yı karıştırmak.'),
    ],
  },
  {
    id: 'course-combi',
    tricks: [
      l('Multiplication principle: k independent choices with n₁, n₂ … options → n₁ · n₂ · … outcomes.', 'Çarpma ilkesi: n₁, n₂ … seçenekli k bağımsız seçim → n₁ · n₂ · … sonuç.'),
      l('Probability of a hand = (ways to make it) ÷ (all hands).', 'Bir elin olasılığı = (onu yapma yolları) ÷ (tüm eller).'),
      l(R`Pascal: $\binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k}$ — handy for small tables.`, R`Pascal: $\binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k}$ — küçük tablolar için pratik.`),
    ],
    mental: [
      { tex: R`n! : 5! = 120,\ 6! = 720,\ 7! = 5040`, what: l('Factorials to know.', 'Bilinmesi gereken faktöriyeller.') },
      { tex: R`\binom{n}{1} = n,\ \binom{n}{n} = 1`, what: l('Edge cases.', 'Uç durumlar.') },
      { tex: R`2^n`, what: l(R`Subsets of $n$ items (each in or out).`, R`$n$ öğenin alt kümeleri (her biri içinde ya da dışında).`) },
    ],
    formulas: [
      { tex: R`\binom{n}{k} = \frac{n!}{k!(n-k)!}`, what: l('Combinations.', 'Kombinasyonlar.') },
      { tex: R`P(\text{4 of a kind}) = \frac{13 \cdot \binom{48}{1}}{\binom{52}{5}}`, what: l('Pick the rank, then any fifth card.', 'Değeri seç, sonra herhangi bir beşinci kart.') },
      { tex: R`P(k \text{ hits}) = \binom{n}{k}p^k(1-p)^{n-k}`, what: l('Binomial counting with probabilities.', 'Olasılıklı binom sayımı.') },
    ],
    examples: [
      { q: l('Probability of four of a kind in a 5-card hand?', '5 kartlık elde kare (four of a kind) olasılığı?'), steps: [l(R`Ways: $13 \cdot 48 = {{13*48}}$`, R`Yollar: $13 \cdot 48 = {{13*48}}$`), l(R`All hands: $\binom{52}{5} = {{nCr(52,5):,}}$`, R`Tüm eller: $\binom{52}{5} = {{nCr(52,5):,}}$`)], answer: l(R`{{13*48/nCr(52,5):6}} (1 in {{nCr(52,5)/(13*48):,}})`, R`{{13*48/nCr(52,5):6}} ({{nCr(52,5)/(13*48):,}}’de 1)`) },
      { q: l('Keno-style: pick 2 numbers from 10. How many pairs?', 'Keno benzeri: 10 sayıdan 2 seç. Kaç ikili?'), steps: [l(R`$\binom{10}{2} = \frac{10 \cdot 9}{2}$`, R`$\binom{10}{2} = \frac{10 \cdot 9}{2}$`)], answer: l(R`{{nCr(10,2)}}`, R`{{nCr(10,2)}}`) },
    ],
    mistakes: [
      l('Double counting: choosing “first” and “second” when the hand has no order.', 'Çift sayma: elin sırası yokken “birinci” ve “ikinci” seçmek.'),
      l('Forgetting to divide by all possible hands at the end.', 'Sonunda tüm olası ellere bölmeyi unutmak.'),
    ],
  },
];
