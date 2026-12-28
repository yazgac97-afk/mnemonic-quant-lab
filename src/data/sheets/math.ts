/** "What you must know" — mental maths, methods, estimation, games, trading maths tests, probability, gambling, advanced maths */
import { L } from '../../i18n/core';
import type { Sheet } from './types';

const R = String.raw;
const l = (en: string, tr: string) => L(en, tr);

export const SHEETS_MATH: Sheet[] = [
  {
    id: 'mental-math',
    tricks: [
      l('Left to right: add the big parts first, then the small ones ($347 + 286 = 500 + 120 + 13$).', 'Soldan sağa: önce büyük parçaları, sonra küçükleri topla ($347 + 286 = 500 + 120 + 13$).'),
      l(R`Split one factor: $36 \times 7 = 30 \times 7 + 6 \times 7$.`, R`Bir çarpanı böl: $36 \times 7 = 30 \times 7 + 6 \times 7$.`),
      l('Percent swap: x% of y = y% of x (8% of 50 = 50% of 8).', 'Yüzde takası: y’nin %x’i = x’in %y’si (50’nin %8’i = 8’in %50’si).'),
      l('Always sanity-check the size of the answer with a rough estimate.', 'Cevabın büyüklüğünü her zaman kaba bir tahminle kontrol et.'),
    ],
    mental: [
      { tex: R`(10a+5)^2 = 100\,a(a+1) + 25`, what: l(R`Squares ending in 5: $65^2 = 4225$.`, R`5 ile biten kareler: $65^2 = 4225$.`) },
      { tex: R`a \times 9 = 10a - a`, what: l('Near-10 compensation.', '10’a yakınlık telafisi.') },
      { tex: R`\frac18 = 12.5\%,\ \frac16 \approx 16.7\%,\ \frac17 \approx 14.3\%`, what: l('Fractions as percentages.', 'Yüzde olarak kesirler.') },
    ],
    formulas: [
      { tex: R`a \cdot b = \left(\tfrac{a+b}{2}\right)^2 - \left(\tfrac{a-b}{2}\right)^2`, what: l('Multiplication from squares (difference of squares).', 'Karelerden çarpma (kareler farkı).') },
      { tex: R`x\% \text{ of } y = \frac{x \cdot y}{100}`, what: l('Percent of a number.', 'Bir sayının yüzdesi.') },
      { tex: R`\frac{a}{b} \pm \frac{c}{d} = \frac{ad \pm bc}{bd}`, what: l('Adding fractions.', 'Kesir toplama.') },
    ],
    examples: [
      { q: l(R`$65^2$`, R`$65^2$`), steps: [l(R`$a = 6$: $6 \times 7 = 42$`, R`$a = 6$: $6 \times 7 = 42$`), l('Append 25.', '25 ekle.')], answer: l(R`{{65^2}}`, R`{{65^2}}`) },
      { q: l('18% of 250', '250’nin %18’i'), steps: [l(R`10%: 25, 8%: $2 \times 10 = 20$`, R`%10: 25, %8: $2 \times 10 = 20$`), l(R`$25 + 20$`, R`$25 + 20$`)], answer: l(R`{{0.18*250}}`, R`{{0.18*250}}`) },
    ],
    mistakes: [
      l('Computing right to left as on paper — slower and harder to hold in memory.', 'Kâğıttaki gibi sağdan sola hesaplamak — daha yavaş ve akılda tutmak zor.'),
      l('Dropping a zero when splitting (30 × 7 = 21 instead of 210).', 'Bölerken bir sıfır düşürmek (30 × 7 = 210 yerine 21).'),
    ],
  },
  {
    id: 'methods',
    tricks: [
      l('Pick the method from the numbers: near 100 → base method; ends in 5 → square trick; close pair → difference of squares.', 'Yöntemi sayılardan seç: 100’e yakın → taban yöntemi; 5 ile biter → kare hilesi; yakın çift → kareler farkı.'),
      l('Division by 5 = ×2 ÷ 10; by 25 = ×4 ÷ 100.', '5’e bölmek = ×2 ÷ 10; 25’e bölmek = ×4 ÷ 100.'),
      l('Round, compute, then correct (compensation).', 'Yuvarla, hesapla, sonra düzelt (telafi).'),
    ],
    mental: [
      { tex: R`(100-a)(100-b) = 100(100-a-b) + ab`, what: l(R`Base 100: $97 \times 96 = 9312$.`, R`100 tabanı: $97 \times 96 = 9312$.`) },
      { tex: R`a \div 5 = \frac{2a}{10}`, what: l('Divide by 5.', '5’e bölme.') },
      { tex: R`a \times 11 = 10a + a`, what: l('Times 11.', '11 ile çarpma.') },
    ],
    formulas: [
      { tex: R`(a+b)^2 = a^2 + 2ab + b^2`, what: l(R`Squares near a round number: $103^2 = 10000 + 600 + 9$.`, R`Yuvarlak sayıya yakın kareler: $103^2 = 10000 + 600 + 9$.`) },
      { tex: R`a^2 - b^2 = (a-b)(a+b)`, what: l('Difference of squares.', 'Kareler farkı.') },
      { tex: R`x \cdot (1 \pm r) = x \pm x r`, what: l('Percentage changes as compensation.', 'Telafi olarak yüzde değişimler.') },
    ],
    examples: [
      { q: l(R`$97 \times 96$`, R`$97 \times 96$`), steps: [l(R`Deficits 3 and 4: $97 - 4 = 93$`, R`Eksikler 3 ve 4: $97 - 4 = 93$`), l(R`$3 \times 4 = 12$ → 93 | 12`, R`$3 \times 4 = 12$ → 93 | 12`)], answer: l(R`{{97*96}}`, R`{{97*96}}`) },
      { q: l(R`$103^2$`, R`$103^2$`), steps: [l(R`$100^2 + 2 \cdot 100 \cdot 3 + 3^2$`, R`$100^2 + 2 \cdot 100 \cdot 3 + 3^2$`)], answer: l(R`{{103^2}}`, R`{{103^2}}`) },
    ],
    mistakes: [
      l('Using the base-100 method when the numbers are far from 100 (the cross product gets big).', 'Sayılar 100’den uzakken 100 tabanı yöntemini kullanmak (çapraz çarpım büyür).'),
      l('Forgetting to pad the right part to two digits (97 × 98: 95 | 06, not 95 | 6).', 'Sağ kısmı iki haneye tamamlamayı unutmak (97 × 98: 95 | 06, 95 | 6 değil).'),
    ],
  },
  {
    id: 'estimation',
    tricks: [
      l('Round to one significant figure, compute, then adjust the direction of rounding.', 'Tek anlamlı basamağa yuvarla, hesapla, sonra yuvarlama yönünü düzelt.'),
      l('Rule of 72: doubling time ≈ 72 ÷ rate (%).', '72 kuralı: ikiye katlanma süresi ≈ 72 ÷ oran (%).'),
      l(R`Small changes: $(1+x)^n \approx 1 + nx$ when $x$ is small.`, R`Küçük değişimler: $x$ küçükken $(1+x)^n \approx 1 + nx$.`),
    ],
    mental: [
      { tex: R`T_2 \approx \frac{72}{r}`, what: l(R`At 8% a year money doubles in about 9 years.`, R`Yılda %8 ile para yaklaşık 9 yılda ikiye katlanır.`) },
      { tex: R`\sqrt{x^2 + \delta} \approx x + \frac{\delta}{2x}`, what: l(R`$\sqrt{50} \approx 7 + \frac{1}{14}$.`, R`$\sqrt{50} \approx 7 + \frac{1}{14}$.`) },
      { tex: R`\ln(1+x) \approx x`, what: l('Log returns ≈ simple returns for small moves.', 'Küçük hareketlerde log getiri ≈ basit getiri.') },
    ],
    formulas: [
      { tex: R`(1+x)^n \approx 1 + nx + \tfrac{n(n-1)}{2}x^2`, what: l('Binomial approximation (second order).', 'Binom yaklaşımı (ikinci derece).') },
      { tex: R`T_2 = \frac{\ln 2}{\ln(1+r)}`, what: l('Exact doubling time.', 'Kesin ikiye katlanma süresi.') },
      { tex: R`\Delta_{\text{ATM}} \approx 0.5,\ \ C_{\text{ATM}} \approx 0.4\,S\,\sigma\sqrt{T}`, what: l('At-the-money option shortcuts.', 'Paranın başındaki opsiyon kısayolları.') },
    ],
    examples: [
      { q: l('Doubling time at 6% a year?', 'Yılda %6 ile ikiye katlanma süresi?'), steps: [l(R`Rule of 72: $\frac{72}{6} = {{72/6}}$`, R`72 kuralı: $\frac{72}{6} = {{72/6}}$`), l(R`Exact: $\frac{\ln 2}{\ln 1.06} = {{ln(2)/ln(1.06):2}}$`, R`Kesin: $\frac{\ln 2}{\ln 1{,}06} = {{ln(2)/ln(1.06):2}}$`)], answer: l(R`≈ {{72/6}} years`, R`≈ {{72/6}} yıl`) },
      { q: l(R`$\sqrt{50}$`, R`$\sqrt{50}$`), steps: [l(R`$7 + \frac{1}{14} = {{7+1/14:3}}$`, R`$7 + \frac{1}{14} = {{7+1/14:3}}$`)], answer: l(R`{{7+1/14:3}} (exact {{sqrt(50):3}})`, R`{{7+1/14:3}} (kesin {{sqrt(50):3}})`) },
    ],
    mistakes: [
      l('Rounding every number the same way so the errors add up instead of cancelling.', 'Her sayıyı aynı yöne yuvarlamak; hatalar birbirini götürmek yerine birikir.'),
      l('Using the rule of 72 for very high rates (above ~20% it gets worse).', '72 kuralını çok yüksek oranlarda kullanmak (~%20’nin üstünde bozulur).'),
    ],
  },
  {
    id: 'games',
    tricks: [
      l('Read the whole question once, then compute — rushing costs more than it saves.', 'Soruyu bir kez tamamen oku, sonra hesapla — acele kazandırdığından fazlasını kaybettirir.'),
      l('Learn the 20 levels in order: each level adds one new difficulty.', '20 seviyeyi sırayla öğren: her seviye tek bir yeni zorluk ekler.'),
      l('Write down the methods that saved you time in the notebook.', 'Zaman kazandıran yöntemleri deftere yaz.'),
    ],
    mental: [
      { tex: R`\text{score} \propto \frac{\text{correct}}{\text{time}}`, what: l('Speed only counts with accuracy.', 'Hız ancak doğrulukla sayılır.') },
      { tex: R`\text{bid} < \text{fair} < \text{ask}`, what: l('Market-making games: quote around your fair value.', 'Piyasa yapıcılık oyunları: adil değerinin etrafında kotasyon ver.') },
      { tex: R`x\% \to \frac{x}{100}`, what: l('Percent questions.', 'Yüzde soruları.') },
    ],
    formulas: [
      { tex: R`\text{acc} = \frac{\text{correct}}{\text{answered}}`, what: l('Accuracy.', 'Doğruluk.') },
      { tex: R`\text{spread} = \text{ask} - \text{bid}`, what: l('Width of a quote.', 'Kotasyonun genişliği.') },
      { tex: R`\text{mid} = \frac{\text{bid} + \text{ask}}{2}`, what: l('Middle of a quote.', 'Kotasyonun ortası.') },
    ],
    examples: [
      { q: l('Bid 48, ask 52. Mid and spread?', 'Alış 48, satış 52. Orta ve makas?'), steps: [l(R`$\frac{48 + 52}{2} = {{(48+52)/2}}$`, R`$\frac{48 + 52}{2} = {{(48+52)/2}}$`), l(R`$52 - 48 = {{52-48}}$`, R`$52 - 48 = {{52-48}}$`)], answer: l(R`mid {{(48+52)/2}}, spread {{52-48}}`, R`orta {{(48+52)/2}}, makas {{52-48}}`) },
      { q: l('42 correct of 50 in 4 minutes. Accuracy and rate?', '4 dakikada 50’de 42 doğru. Doğruluk ve hız?'), steps: [l(R`$\frac{42}{50} = {{42/50:%}}\%$`, R`$\frac{42}{50} = {{42/50:%}}\%$`), l(R`$\frac{42}{4} = {{42/4}}$ per minute`, R`Dakikada $\frac{42}{4} = {{42/4}}$`)], answer: l(R`{{42/50:%}}%, {{42/4}}/min`, R`%{{42/50:%}}, {{42/4}}/dk`) },
    ],
    mistakes: [
      l('Guessing to keep speed up — wrong answers usually cost points.', 'Hızı korumak için tahmin etmek — yanlış cevaplar genellikle puan götürür.'),
      l('Skipping the tutorial of a new level.', 'Yeni seviyenin tanıtımını atlamak.'),
    ],
  },
  {
    id: 'tmtests',
    tricks: [
      l('Know the format before you start: number of questions, time, negative marking.', 'Başlamadan formatı bil: soru sayısı, süre, eksi puan.'),
      l('Skip a hard question fast and come back — every question is usually worth the same.', 'Zor soruyu hızla atla ve geri dön — genellikle her soru aynı puandır.'),
      l('Pre-learn squares to 30, fractions to 1/12 and the multiplication table to 20.', '30’a kadar kareleri, 1/12’ye kadar kesirleri ve 20’ye kadar çarpım tablosunu önceden öğren.'),
    ],
    mental: [
      { tex: R`80 \text{ in } 8 \Rightarrow 6 \text{ s / question}`, what: l('Pace for 80 questions in 8 minutes.', '8 dakikada 80 soru için tempo.') },
      { tex: R`\frac{1}{7} = 0.\overline{142857}`, what: l('Sevenths repeat the same six digits.', 'Yedide birler aynı altı haneyi tekrarlar.') },
      { tex: R`25^2 = 625,\ 15^2 = 225`, what: l('Squares to know instantly.', 'Anında bilinmesi gereken kareler.') },
    ],
    formulas: [
      { tex: R`\text{pace} = \frac{\text{time}}{\text{questions}}`, what: l('Seconds you have per question.', 'Soru başına sahip olduğun saniye.') },
      { tex: R`\text{net} = \text{correct} - k\cdot\text{wrong}`, what: l(R`With negative marking $k$.`, R`Eksi puan katsayısı $k$ ile.`) },
      { tex: R`E[\text{guess}] = \frac{1}{m}\cdot 1 - \frac{m-1}{m}\cdot k`, what: l(R`EV of a blind guess among $m$ options.`, R`$m$ seçenek arasında körlemesine tahminin EV’si.`) },
    ],
    examples: [
      { q: l('80 questions in 8 minutes: seconds per question?', '8 dakikada 80 soru: soru başına saniye?'), steps: [l(R`$\frac{8 \times 60}{80}$`, R`$\frac{8 \times 60}{80}$`)], answer: l(R`{{8*60/80}} s`, R`{{8*60/80}} sn`) },
      { q: l('4 options, −1 for a wrong answer. Is a blind guess worth it?', '4 seçenek, yanlışa −1. Körlemesine tahmin değer mi?'), steps: [l(R`$E = \frac14 \cdot 1 - \frac34 \cdot 1 = {{1/4-3/4}}$`, R`$E = \frac14 \cdot 1 - \frac34 \cdot 1 = {{1/4-3/4}}$`)], answer: l(R`No (EV {{1/4-3/4}})`, R`Hayır (EV {{1/4-3/4}})`) },
    ],
    mistakes: [
      l('Spending a minute on one question in a 6-seconds-per-question test.', 'Soru başına 6 saniyelik testte tek soruya bir dakika harcamak.'),
      l('Guessing blindly under negative marking.', 'Eksi puan varken körlemesine tahmin etmek.'),
    ],
  },
  {
    id: 'probgym',
    tricks: [
      l('Waiting times: expected tries until the first success = 1 / p.', 'Bekleme süreleri: ilk başarıya kadar beklenen deneme = 1 / p.'),
      l('Condition first: write what you know, then shrink the sample space.', 'Önce koşullandır: bildiğini yaz, sonra örnek uzayı daralt.'),
      l('Symmetry often gives the answer without algebra (each of n people is equally likely to be first).', 'Simetri çoğu zaman cebirsiz cevap verir (n kişinin her biri eşit olasılıkla birinci olur).'),
    ],
    mental: [
      { tex: R`E[\text{tries}] = \frac1p`, what: l('Geometric waiting time: a six takes 6 rolls on average.', 'Geometrik bekleme: bir 6 ortalama 6 atış sürer.') },
      { tex: R`P(\text{ruin}) = \frac{(q/p)^i - (q/p)^N}{1 - (q/p)^N}`, what: l(R`Gambler’s ruin with start $i$, target $N$, $p \neq q$.`, R`Kumarbazın iflası: başlangıç $i$, hedef $N$, $p \neq q$.`) },
      { tex: R`E[\text{runs}] = 1 + \frac{2n_1 n_2}{n_1 + n_2}`, what: l('Expected number of runs in a sequence.', 'Bir dizide beklenen seri sayısı.') },
    ],
    formulas: [
      { tex: R`P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}`, what: l('Bayes’ rule.', 'Bayes kuralı.') },
      { tex: R`E[X] = \sum_k P(X \ge k)`, what: l(R`For $X \in \{1, 2, \dots\}$ — handy for waiting times.`, R`$X \in \{1, 2, \dots\}$ için — bekleme sürelerinde pratik.`) },
      { tex: R`P(\text{ruin}) = 1 - \frac{i}{N}`, what: l('Fair game (p = q = ½).', 'Adil oyun (p = q = ½).') },
    ],
    examples: [
      { q: l('Fair coin, start with 3, stop at 0 or 10. Probability of ruin?', 'Adil para, 3 ile başla, 0 ya da 10’da dur. İflas olasılığı?'), steps: [l(R`$1 - \frac{3}{10}$`, R`$1 - \frac{3}{10}$`)], answer: l(R`{{1-3/10}}`, R`{{1-3/10}}`) },
      { q: l('Test 99% accurate, disease rate 1%. P(disease | positive)?', 'Test %99 doğru, hastalık oranı %1. P(hasta | pozitif)?'), steps: [l(R`$P(+) = 0.99 \cdot 0.01 + 0.01 \cdot 0.99$`, R`$P(+) = 0{,}99 \cdot 0{,}01 + 0{,}01 \cdot 0{,}99$`), l(R`$\frac{0.99 \cdot 0.01}{P(+)}$`, R`$\frac{0{,}99 \cdot 0{,}01}{P(+)}$`)], answer: l(R`{{0.99*0.01/(0.99*0.01+0.01*0.99):2}}`, R`{{0.99*0.01/(0.99*0.01+0.01*0.99):2}}`) },
    ],
    mistakes: [
      l('Ignoring the base rate in Bayes problems.', 'Bayes problemlerinde taban oranı yok saymak.'),
      l('Treating “expected time” as the most likely time.', '“Beklenen süreyi” en olası süre sanmak.'),
    ],
  },
  {
    id: 'gamble',
    tricks: [
      l('Every casino bet has a negative EV for the player; compare bets by house advantage.', 'Her casino bahsinin oyuncu için EV’si negatiftir; bahisleri kasa avantajıyla karşılaştır.'),
      l('Variance decides the short run, the edge decides the long run.', 'Kısa vadeyi varyans, uzun vadeyi avantaj belirler.'),
      l('Poker is different: you play against other players, so skill can give a positive EV.', 'Poker farklıdır: diğer oyunculara karşı oynarsın, bu yüzden beceri pozitif EV verebilir.'),
    ],
    mental: [
      { tex: R`\text{expected loss} = HA \times \text{total bet}`, what: l('Long-run cost of play.', 'Oyunun uzun vadeli maliyeti.') },
      { tex: R`HA_{\text{roulette}} = \frac{2}{38},\ HA_{\text{pass}} \approx 1.41\%`, what: l('Two edges to compare others with.', 'Diğerlerini karşılaştırmak için iki avantaj.') },
      { tex: R`\sigma_{\text{session}} \approx \sigma\sqrt{n}`, what: l('Swings grow with the square root of the number of bets.', 'Dalgalanma bahis sayısının kareköküyle büyür.') },
    ],
    formulas: [
      { tex: R`E = \sum_i \text{payout}_i\,p_i`, what: l('Expected value of a bet.', 'Bir bahsin beklenen değeri.') },
      { tex: R`HA = -\frac{E}{\text{bet}}`, what: l('House advantage.', 'Kasa avantajı.') },
      { tex: R`\text{fair odds} = \frac{1-p}{p} : 1`, what: l('Odds that would give zero EV.', 'Sıfır EV verecek oran.') },
    ],
    examples: [
      { q: l('200 bets of 10 on red (American wheel). Expected loss?', 'Kırmızıya 200 kez 10’ar bahis (Amerikan çarkı). Beklenen kayıp?'), steps: [l(R`Total bet $200 \times 10 = {{200*10}}$`, R`Toplam bahis $200 \times 10 = {{200*10}}$`), l(R`$ {{200*10}} \times \frac{2}{38}$`, R`$ {{200*10}} \times \frac{2}{38}$`)], answer: l(R`{{2000*2/38:2}}`, R`{{2000*2/38:2}}`) },
      { q: l('A bet wins with probability 1/4. Fair odds?', 'Bir bahis 1/4 olasılıkla kazanıyor. Adil oran?'), steps: [l(R`$\frac{1 - 1/4}{1/4} = {{(1-1/4)/(1/4)}}$`, R`$\frac{1 - 1/4}{1/4} = {{(1-1/4)/(1/4)}}$`)], answer: l(R`{{(1-1/4)/(1/4)}} to 1`, R`{{(1-1/4)/(1/4)}}’e 1`) },
    ],
    mistakes: [
      l('Believing a system can beat a fixed negative edge.', 'Bir sistemin sabit negatif avantajı yenebileceğine inanmak.'),
      l('Judging a bet by one session’s result.', 'Bir bahsi tek oturumun sonucuna göre yargılamak.'),
    ],
  },
  {
    id: 'advmath',
    tricks: [
      l('Draw first: a sketch of the function or space often shows the answer.', 'Önce çiz: fonksiyonun ya da uzayın bir taslağı cevabı çoğu zaman gösterir.'),
      l('Check limits and special cases (x = 0, x → ∞) to catch errors.', 'Hataları yakalamak için limitleri ve özel durumları (x = 0, x → ∞) kontrol et.'),
      l('Eigenvectors: directions that the matrix only stretches.', 'Özvektörler: matrisin sadece gerdiği yönler.'),
    ],
    mental: [
      { tex: R`\frac{d}{dx}e^{ax} = a\,e^{ax}`, what: l('Exponentials stay exponentials.', 'Üsteller üstel kalır.') },
      { tex: R`\det\begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc`, what: l('2×2 determinant.', '2×2 determinant.') },
      { tex: R`\int_{-\infty}^{\infty} e^{-x^2}\,dx = \sqrt{\pi}`, what: l('Gaussian integral.', 'Gauss integrali.') },
    ],
    formulas: [
      { tex: R`f(x) \approx f(a) + f'(a)(x-a) + \tfrac12 f''(a)(x-a)^2`, what: l('Taylor expansion to second order.', 'İkinci dereceye Taylor açılımı.') },
      { tex: R`A v = \lambda v`, what: l(R`Eigenvalue $\lambda$, eigenvector $v$.`, R`Özdeğer $\lambda$, özvektör $v$.`) },
      { tex: R`\operatorname{Var}(X) = E[X^2] - (E[X])^2`, what: l('Variance from moments.', 'Momentlerden varyans.') },
    ],
    examples: [
      { q: l(R`Eigenvalues of $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$`, R`$\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ matrisinin özdeğerleri`), steps: [l(R`$\det(A - \lambda I) = (2-\lambda)^2 - 1 = 0$`, R`$\det(A - \lambda I) = (2-\lambda)^2 - 1 = 0$`), l(R`$2 - \lambda = \pm 1$`, R`$2 - \lambda = \pm 1$`)], answer: l(R`$\lambda = {{2-1}}, {{2+1}}$`, R`$\lambda = {{2-1}}, {{2+1}}$`) },
      { q: l(R`$e^{0.1}$ by Taylor (two terms after 1)`, R`Taylor ile $e^{0{,}1}$ (1’den sonra iki terim)`), steps: [l(R`$1 + 0.1 + \frac{0.01}{2}$`, R`$1 + 0{,}1 + \frac{0{,}01}{2}$`)], answer: l(R`{{1+0.1+0.01/2:4}} (exact {{exp(0.1):4}})`, R`{{1+0.1+0.01/2:4}} (kesin {{exp(0.1):4}})`) },
    ],
    mistakes: [
      l('Using a Taylor approximation far from the expansion point.', 'Taylor yaklaşımını açılım noktasından uzakta kullanmak.'),
      l('Assuming AB = BA for matrices.', 'Matrislerde AB = BA varsaymak.'),
    ],
  },
  {
    id: 'stoch',
    tricks: [
      l('Brownian motion scales with √t: four times the time, twice the spread.', 'Brown hareketi √t ile ölçeklenir: dört kat süre, iki kat yayılım.'),
      l('In Itô calculus keep the second-order term: (dW)² = dt.', 'Itô hesabında ikinci derece terimi tut: (dW)² = dt.'),
      l('GBM: log prices are normal, prices are lognormal.', 'GBM: log fiyatlar normal, fiyatlar lognormaldir.'),
    ],
    mental: [
      { tex: R`\sigma_{\text{daily}} \approx \frac{\sigma_{\text{annual}}}{16}`, what: l(R`Because $\sqrt{252} \approx 16$.`, R`Çünkü $\sqrt{252} \approx 16$.`) },
      { tex: R`(dW)^2 = dt,\ dW\,dt = 0`, what: l('Itô multiplication table.', 'Itô çarpım tablosu.') },
      { tex: R`E[S_T] = S_0 e^{\mu T}`, what: l('Mean of GBM.', 'GBM’nin ortalaması.') },
    ],
    formulas: [
      { tex: R`dS = \mu S\,dt + \sigma S\,dW`, what: l('Geometric Brownian motion.', 'Geometrik Brown hareketi.') },
      { tex: R`S_T = S_0 \exp\!\left((\mu - \tfrac12\sigma^2)T + \sigma W_T\right)`, what: l('Its solution.', 'Çözümü.') },
      { tex: R`df = f'(X)\,dX + \tfrac12 f''(X)\,(dX)^2`, what: l('Itô’s lemma.', 'Itô lemması.') },
    ],
    examples: [
      { q: l('Annual vol 32%. Daily vol?', 'Yıllık volatilite %32. Günlük?'), steps: [l(R`$\frac{32\%}{\sqrt{252}} = {{32/sqrt(252):2}}\%$`, R`$\frac{\%32}{\sqrt{252}} = \%{{32/sqrt(252):2}}$`), l('Quick: 32 ÷ 16 = 2%.', 'Hızlı: 32 ÷ 16 = %2.')], answer: l(R`≈ {{32/sqrt(252):2}}%`, R`≈ %{{32/sqrt(252):2}}`) },
      { q: l(R`GBM with $\mu = 0.08$, $\sigma = 0.2$: drift of $\ln S$?`, R`$\mu = 0{,}08$, $\sigma = 0{,}2$ olan GBM: $\ln S$’nin sürüklenmesi?`), steps: [l(R`$\mu - \frac12\sigma^2 = 0.08 - 0.02$`, R`$\mu - \frac12\sigma^2 = 0{,}08 - 0{,}02$`)], answer: l(R`{{0.08-0.5*0.2^2:2}} per year`, R`Yılda {{0.08-0.5*0.2^2:2}}`) },
    ],
    mistakes: [
      l('Dropping the ½σ² term (median of a lognormal is below its mean).', '½σ² terimini düşürmek (lognormalin medyanı ortalamasının altındadır).'),
      l('Scaling volatility linearly with time instead of with √t.', 'Volatiliteyi √t yerine zamanla doğrusal ölçeklemek.'),
    ],
  },
  {
    id: 'curriculum',
    tricks: [
      l('Go in order: algebra → calculus → linear algebra → probability/statistics → stochastic calculus.', 'Sırayla git: cebir → kalkülüs → lineer cebir → olasılık/istatistik → stokastik kalkülüs.'),
      l('After each topic, solve 5 problems without looking at the notes.', 'Her konudan sonra notlara bakmadan 5 problem çöz.'),
      l('Link each idea to a finance use (derivative → delta, integral → expected payoff).', 'Her fikri bir finans kullanımına bağla (türev → delta, integral → beklenen ödeme).'),
    ],
    mental: [
      { tex: R`\frac{d}{dx}x^n = n x^{n-1}`, what: l('Power rule.', 'Kuvvet kuralı.') },
      { tex: R`\int x^n\,dx = \frac{x^{n+1}}{n+1}`, what: l(R`For $n \ne -1$.`, R`$n \ne -1$ için.`) },
      { tex: R`\ln(ab) = \ln a + \ln b`, what: l('Logs turn products into sums.', 'Logaritma çarpımı toplama çevirir.') },
    ],
    formulas: [
      { tex: R`x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}`, what: l(R`Roots of $ax^2 + bx + c = 0$.`, R`$ax^2 + bx + c = 0$’ın kökleri.`) },
      { tex: R`(fg)' = f'g + fg'`, what: l('Product rule.', 'Çarpım kuralı.') },
      { tex: R`E[aX + b] = a\,E[X] + b`, what: l('Linearity of expectation.', 'Beklenen değerin doğrusallığı.') },
    ],
    examples: [
      { q: l(R`Solve $x^2 - 5x + 6 = 0$`, R`$x^2 - 5x + 6 = 0$’ı çöz`), steps: [l(R`$\frac{5 \pm \sqrt{25 - 24}}{2}$`, R`$\frac{5 \pm \sqrt{25 - 24}}{2}$`)], answer: l(R`$x = {{(5-1)/2}}, {{(5+1)/2}}$`, R`$x = {{(5-1)/2}}, {{(5+1)/2}}$`) },
      { q: l(R`$\int_0^2 3x^2\,dx$`, R`$\int_0^2 3x^2\,dx$`), steps: [l(R`$\left[x^3\right]_0^2 = 2^3 - 0$`, R`$\left[x^3\right]_0^2 = 2^3 - 0$`)], answer: l(R`{{2^3}}`, R`{{2^3}}`) },
    ],
    mistakes: [
      l('Skipping the algebra basics and getting stuck later on calculus steps.', 'Cebir temellerini atlayıp sonra kalkülüs adımlarında takılmak.'),
      l('Forgetting the ± (two roots) in the quadratic formula.', 'İkinci derece formülünde ±’yı (iki kök) unutmak.'),
    ],
  },
];
