/** Start-of-game explanations for the games that are not memory games or 20-level games. */
import { L } from '../i18n';
import type { GameInfo } from './components/GameExplainer';
import type { L as LT } from '../i18n';

export const INFO_MM: GameInfo = {
  what: L('A market-making simulator. A hidden "true value" V of an instrument was drawn at random. Every round you see a noisy signal about V and you must show a two-sided price: a bid (where you buy) and an ask (where you sell). Traders then arrive: some are informed (they know V closely and only trade when your price is wrong), others are noise traders (they trade at random, more often when your spread is tight). At the end V is revealed and your position is settled at V.', 'Bir piyasa yapıcılık simülatörü. Bir enstrümanın gizli “gerçek değeri” V rastgele çekildi. Her tur V hakkında gürültülü bir sinyal görürsünüz ve iki yönlü fiyat vermeniz gerekir: alış (bu fiyattan alırsınız) ve satış (bu fiyattan satarsınız). Sonra traderlar gelir: bir kısmı bilgilidir (V’yi yakından bilir ve yalnızca fiyatınız yanlışsa işlem yapar), diğerleri gürültü traderlarıdır (rastgele işlem yapar, makasınız darsa daha sık). Sonunda V açıklanır ve pozisyonunuz V’den kapatılır.'),
  goal: L('Finish with a positive P&L: earn the spread from noise traders while losing as little as possible to informed traders, and keep inventory inside the limit.', 'Pozitif K/Z ile bitirin: gürültü traderlarından makası kazanın, bilgili traderlara olabildiğince az kaybedin ve envanteri limit içinde tutun.'),
  steps: [
    L('Read the new signal and update your estimate of V (the average of all signals so far is a good start).', 'Yeni sinyali okuyun ve V tahmininizi güncelleyin (şimdiye kadarki tüm sinyallerin ortalaması iyi bir başlangıçtır).'),
    L('Put your bid below and your ask above that estimate. A wider spread = fewer trades but less risk.', 'Alışı bu tahminin altına, satışı üstüne koyun. Daha geniş makas = daha az işlem ama daha az risk.'),
    L('If you are long (bought too much), shift both prices down so you sell more; if short, shift up.', 'Uzunsanız (fazla aldıysanız) iki fiyatı da aşağı kaydırın ki daha çok satın; kısaysanız yukarı kaydırın.'),
    L('Press Quote. The table shows who traded with you; the next signal appears.', 'Kote et’e basın. Tablo kimin sizinle işlem yaptığını gösterir; yeni sinyal gelir.'),
  ],
  scoring: [
    L('Final P&L = cash + inventory × V, after fees.', 'Nihai K/Z = nakit + envanter × V, komisyon sonrası.'),
    L('The coach compares every quote with the exact Bayesian fair value and splits your result into edge vs informed and edge vs noise traders.', 'Koç her kotayı kesin Bayesçi adil değerle karşılaştırır ve sonucunuzu bilgili ve gürültü traderlarına karşı kazanç olarak ayırır.'),
  ],
  levels: [
    L('Level 1 starts slowly: little uncertainty, few informed traders, wide allowed spread. Each level tightens these a little; from level 13 the true value moves during the game, from level 17 volatility can jump.', 'Seviye 1 yavaş başlar: az belirsizlik, az bilgili trader, geniş izinli makas. Her seviye bunları biraz sıkılaştırır; 13’ten itibaren gerçek değer oyun içinde hareket eder, 17’den itibaren volatilite sıçrayabilir.'),
    L('Automatic: after a game with positive P&L and quotes close to the fair value the next game is one level higher; after a losing game with quotes far from fair value it is one level lower; otherwise the level stays. The next game starts by itself.', 'Otomatik: K/Z pozitif ve kotalar adil değere yakınsa sonraki oyun bir seviye yukarıda; kotalar adil değerden uzak ve oyun zararlıysa bir seviye aşağıda; aksi halde aynı. Sonraki oyun kendiliğinden başlar.'),
  ],
  tips: [L('Turn on "Show Bayesian fair value" while learning; turn it off when you can follow the signals yourself.', 'Öğrenirken “Bayesçi adil değeri göster”i açın; sinyalleri kendiniz izleyebildiğinizde kapatın.')],
};

export const INFO_MM_MULTI: GameInfo = {
  what: L('Market making on two or three instruments at the same time. All of them depend on one hidden factor F: instrument A is F itself, B moves with F (β = 1 or 0.5), and from level 13 C moves against F (β = −1). A signal on one instrument is information about all of them.', 'Aynı anda iki veya üç enstrümanda piyasa yapıcılık. Hepsi tek bir gizli F faktörüne bağlı: A enstrümanı F’nin kendisi, B F ile birlikte hareket eder (β = 1 veya 0.5), 13. seviyeden itibaren C F’ye ters hareket eder (β = −1). Bir enstrümandaki sinyal hepsi hakkında bilgidir.'),
  goal: L('Positive P&L across all instruments, quotes close to the joint fair values, and offsetting inventory so the factor exposure Σ β·inventory stays small.', 'Tüm enstrümanlarda pozitif K/Z, ortak adil değerlere yakın kotalar ve faktör pozisyonu Σ β·envanter küçük kalacak şekilde birbirini dengeleyen envanter.'),
  steps: [
    L('Read the signal row: a dash means that instrument’s signal is missing this round.', 'Sinyal satırını okuyun: tire, o enstrümanın sinyalinin bu tur olmadığı anlamına gelir.'),
    L('Estimate F from the available signals, then each fair value = β × F + constant.', 'Mevcut sinyallerden F’yi tahmin edin, sonra her adil değer = β × F + sabit.'),
    L('Quote bid/ask on every instrument; if you are long A and B has β = 1, being short B hedges you.', 'Her enstrümanda alış/satış kote edin; A’da uzunsanız ve B’nin β’sı 1 ise B’de kısa olmak sizi korur.'),
    L('Press "Quote all"; fills appear per instrument.', '“Hepsini kote et”e basın; dolumlar enstrüman başına görünür.'),
  ],
  scoring: [
    L('P&L = edge at fill + inventory carry (value moves) − fees; the identity is shown at settlement.', 'K/Z = dolumdaki avantaj + envanter taşıma (değer hareketi) − komisyon; özdeşlik uzlaşmada gösterilir.'),
    L('The coach uses the exact joint Bayesian (Kalman) fair values and checks how well you priced instruments whose signal was missing.', 'Koç kesin ortak Bayesçi (Kalman) adil değerleri kullanır ve sinyali olmayan enstrümanları ne kadar iyi fiyatladığınızı kontrol eder.'),
  ],
  levels: [
    L('Levels 1–6: two instruments that move one-for-one; 7–12: a hedge-ratio pair; 13–20: three instruments including an inverse one. Missing signals from level 4, factor-risk limit from 9, moving values from 15.', 'Seviye 1–6: birebir hareket eden iki enstrüman; 7–12: hedge oranlı çift; 13–20: ters olan dahil üç enstrüman. Eksik sinyaller 4’ten, faktör risk limiti 9’dan, hareket eden değerler 15’ten itibaren.'),
    L('Automatic: a profitable game with quotes close to fair value moves you up one level, a losing one far from fair value moves you down; the next game starts by itself.', 'Otomatik: adil değere yakın kotalarla kârlı bir oyun bir seviye yükseltir, adil değerden uzak zararlı bir oyun düşürür; sonraki oyun kendiliğinden başlar.'),
  ],
};

export const INFO_CI: GameInfo = {
  what: L('"Make me a market" — a classic trading-interview question. You get a quantity you can estimate but probably do not know exactly (for example a population or a distance) and give a bid and an ask: a range you are confident contains the true value.', '“Bana piyasa yap” — klasik bir trading mülakat sorusu. Tahmin edebileceğiniz ama muhtemelen tam bilmediğiniz bir büyüklük gelir (örneğin bir nüfus veya mesafe) ve bir alış ve satış verirsiniz: gerçek değeri içerdiğinden emin olduğunuz bir aralık.'),
  goal: L('About 90% of your markets should contain the truth, and they should be as tight as possible — calibration, not luck.', 'Piyasalarınızın yaklaşık %90’ı gerçeği içermeli ve olabildiğince dar olmalı — şans değil, kalibrasyon.'),
  steps: [L('Break the quantity into parts you can estimate (Fermi estimation).', 'Büyüklüğü tahmin edebileceğiniz parçalara bölün (Fermi tahmini).'), L('Type a bid (low end) and an ask (high end); scientific notation like 1.2e9 is fine.', 'Alış (alt uç) ve satış (üst uç) yazın; 1.2e9 gibi bilimsel gösterim olur.'), L('See whether the truth was inside and how tight you were, then the next question comes.', 'Gerçeğin içeride olup olmadığını ve ne kadar dar olduğunuzu görün, sonra sıradaki soru gelir.')],
  scoring: [L('A hit scores 1–100: the tighter the market (ask ÷ bid closer to 1), the higher; a miss scores 0. Every 10 markets are saved as one session.', 'İsabet 1–100 puan getirir: piyasa ne kadar darsa (satış ÷ alış 1’e ne kadar yakınsa) o kadar yüksek; ıska 0 puandır. Her 10 piyasa bir oturum olarak kaydedilir.')],
  tips: [L('If your hit rate is above 90% your markets are too wide; below 80% they are too narrow.', 'İsabet oranınız %90’ın üstündeyse piyasalarınız fazla geniş; %80’in altındaysa fazla dar.')],
};

export const INFO_MOCK: GameInfo = {
  what: L('A timed mock trading interview: 10 questions mixed from the chosen track (mental maths, probability, finance), 10 minutes on the clock.', 'Süreli deneme trading mülakatı: seçilen yoldan karışık 10 soru (zihinden matematik, olasılık, finans), saatte 10 dakika.'),
  goal: L('Answer correctly and quickly under time pressure, the way a first-round interview feels.', 'Zaman baskısı altında doğru ve hızlı cevaplayın — bir ilk tur mülakatın hissettirdiği gibi.'),
  steps: [L('Work on paper and think aloud; type only the final answer.', 'Kâğıt üzerinde sesli düşünün; yalnızca son cevabı yazın.'), L('Skip what you cannot do quickly and come back if time is left.', 'Hızlıca yapamadığınızı geçin, zaman kalırsa dönün.'), L('At the end you get a deterministic evaluation (and an AI debrief if the AI backend is configured).', 'Sonunda deterministik bir değerlendirme (ve YZ arka ucu yapılandırılmışsa YZ değerlendirmesi) alırsınız.')],
  scoring: [L('Score = correct answers; time per question and error types are shown per question.', 'Puan = doğru cevaplar; soru başına süre ve hata türleri her soru için gösterilir.')],
};

export const INFO_STAGES: GameInfo = {
  what: L('A multi-stage interview problem: each answer feeds the next question, like a real interviewer\'s follow-ups (for example: expected value → variance → optimal strategy → fair fee).', 'Çok aşamalı bir mülakat problemi: her cevap bir sonraki soruyu besler, gerçek bir mülakatçının takip soruları gibi (örneğin: beklenen değer → varyans → optimal strateji → adil ücret).'),
  goal: L('Get every stage right; if an early stage is wrong, use your own number consistently — that still earns credit.', 'Her aşamayı doğru yapın; erken bir aşama yanlışsa kendi sayınızı tutarlı kullanın — bu yine de puan kazandırır.'),
  steps: [L('Solve stage 1 and submit; the next stage appears.', '1. aşamayı çözüp gönderin; sonraki aşama görünür.'), L('Later stages reuse earlier results; after each stage you see whether it was right, and at the end how many stages were exact or carried.', 'Sonraki aşamalar önceki sonuçları kullanır; her aşamadan sonra doğru olup olmadığını, sonunda kaç aşamanın tam doğru veya taşınmış olduğunu görürsünüz.')],
  scoring: [L('Per stage: correct, carried forward (right method on your earlier wrong number) or wrong. Every stage is saved as you go.', 'Aşama başına: doğru, taşınan (önceki yanlış sayınızla doğru yöntem) veya yanlış. Her aşama ilerledikçe kaydedilir.')],
};

export const INFO_QUICKMATH: GameInfo = {
  what: L('Mental-maths technique drills: each drill trains one method (for example ×25 = ×100 ÷ 4, squares near 50, percentage changes). Questions are generated fresh every time, with exact answers or a stated tolerance, and every question shows the fastest method after you answer.', 'Zihinden matematik teknik alıştırmaları: her alıştırma bir yöntemi çalıştırır (örneğin ×25 = ×100 ÷ 4, 50 civarı kareler, yüzde değişimler). Sorular her seferinde yeniden üretilir, kesin cevaplı veya belirtilmiş toleranslı; her sorudan sonra en hızlı yöntem gösterilir.'),
  goal: L('Answer correctly within the target time of the question.', 'Sorunun hedef süresi içinde doğru cevaplayın.'),
  steps: [L('Pick a mode (unlimited, sprint, survival…) and the drills or categories you want.', 'Bir mod (sınırsız, sprint, hayatta kalma…) ve istediğiniz alıştırmaları veya kategorileri seçin.'), L('Type the answer and press Enter; the next question follows immediately.', 'Cevabı yazıp Enter’a basın; sonraki soru hemen gelir.'), L('Wrong answers go to the error notebook for later review.', 'Yanlış cevaplar daha sonra tekrar için hata defterine gider.')],
  scoring: [L('Accuracy and time per question; records per drill and level.', 'Soru başına doğruluk ve süre; alıştırma ve seviye başına rekorlar.')],
  levels: [
    L('Each drill has levels 1–20 that follow you automatically: a correct answer within the target time raises your drill level a little, a wrong answer lowers it a little — the questions get harder gradually without you choosing anything.', 'Her alıştırmanın 1–20 seviyesi vardır ve sizi otomatik izler: hedef süre içinde doğru cevap alıştırma seviyenizi biraz yükseltir, yanlış cevap biraz düşürür — siz hiçbir şey seçmeden sorular kademeli zorlaşır.'),
    L('Above level 10 the numbers get harder where the method allows, the target time shrinks, and from level 14 the question hides after a short look.', '10. seviyenin üstünde yöntem izin verdiğinde sayılar zorlaşır, hedef süre kısalır, 14’ten itibaren soru kısa bir bakıştan sonra gizlenir.'),
  ],
};

export const INFO_STAGES_AUTO: LT = L('Automatic: when every stage is exactly right the next challenge is one level harder; when half or more are wrong it is one level easier. The next challenge starts by itself.', 'Otomatik: tüm aşamalar tam doğruysa sonraki görev bir seviye zor; yarısı veya fazlası yanlışsa bir seviye kolay olur. Sonraki görev kendiliğinden başlar.');

export const INFO_PROB: GameInfo = {
  what: L('Probability drills for trading interviews: dice, cards, coins, Bayes, expected value, waiting times, order statistics and more. Each drill is one type of problem with an exact answer (a fraction or a decimal) and the full solution after you answer.', 'Trading mülakatları için olasılık alıştırmaları: zar, kart, para, Bayes, beklenen değer, bekleme süreleri, sıra istatistikleri ve daha fazlası. Her alıştırma tek bir problem türüdür; kesin cevabı (kesir veya ondalık) ve cevapladıktan sonra tam çözümü vardır.'),
  goal: L('Solve correctly and explain the method — exact answers, no guessing.', 'Doğru çözün ve yöntemi açıklayabilin — kesin cevap, tahmin yok.'),
  steps: [L('Pick a drill (or a 20-level game above).', 'Bir alıştırma (veya yukarıdaki 20 seviyeli oyunlardan birini) seçin.'), L('Answer as a fraction like 5/36 or a decimal; the method is shown after each answer.', 'Cevabı 5/36 gibi kesir veya ondalık olarak yazın; yöntem her cevaptan sonra gösterilir.')],
  scoring: [L('Accuracy and time per question; wrong answers go to the error notebook.', 'Soru başına doğruluk ve süre; yanlış cevaplar hata defterine gider.')],
  levels: [L('Your level per drill (1–20) follows you automatically: correct answers within the target time raise it a little, wrong answers lower it a little.', 'Alıştırma başına seviyeniz (1–20) sizi otomatik izler: hedef süre içinde doğru cevaplar biraz yükseltir, yanlışlar biraz düşürür.')],
};

export const INFO_TM: GameInfo = {
  what: L('Mental-maths tests in the formats trading firms are reported to use in their online assessments (Optiver, Flow Traders, Akuna, All Options, Maven, PEAK6, Da Vinci, SIG, BlackEdge, Eclipse), plus a classic speed sprint and digit-format tests (2×1, 2×2, 3×2, 3×3, +, −, ×, ÷). Every question is generated fresh with an exact answer, so the question set is practically unlimited. Formats come from preparation sites and candidate reports — firms do not publish their tests, and real versions change.', 'Trading firmalarının online değerlendirmelerinde kullandığı bildirilen formatlarda zihinden matematik testleri (Optiver, Flow Traders, Akuna, All Options, Maven, PEAK6, Da Vinci, SIG, BlackEdge, Eclipse), ayrıca klasik hız sprinti ve basamak formatı testleri (2×1, 2×2, 3×2, 3×3, +, −, ×, ÷). Her soru kesin cevaplı olarak yeniden üretilir; soru havuzu pratikte sınırsızdır. Formatlar hazırlık sitelerinden ve aday raporlarından gelir — firmalar testlerini yayımlamaz ve gerçek sürümler değişebilir.'),
  goal: L('Maximise the net score: correct answers minus the penalty for wrong ones, within the time.', 'Net puanı en yükseğe çıkarın: süre içinde doğrular eksi yanlışların cezası.'),
  steps: [
    L('Pick a firm test, a targeted practice drill, a sprint or a digit format.', 'Bir firma testi, hedefli pratik alıştırması, sprint veya basamak formatı seçin.'),
    L('Typed questions: type and press Enter (in sprints the answer is accepted the moment it is right). Multiple choice: tap an option or press 1–4.', 'Yazılı sorular: yazıp Enter’a basın (sprintlerde doğru yazdığınız anda kabul edilir). Çoktan seçmeli: seçeneğe dokunun veya 1–4’e basın.'),
    L('Answers are not shown during the test; the full review comes at the end.', 'Cevaplar test sırasında gösterilmez; tam inceleme sonda gelir.'),
  ],
  scoring: [
    L('Each test shows its scoring (for example +1 / −2). Skipped questions score 0 where skipping is allowed.', 'Her test kendi puanlamasını gösterir (örneğin +1 / −2). Atlamaya izin verilen testlerde atlanan soru 0 puandır.'),
    L('Results: net score, right / wrong / skipped, accuracy, questions per minute, personal best and a breakdown by question type.', 'Sonuçlar: net puan, doğru / yanlış / atlanan, doğruluk, dakikadaki soru, kişisel rekor ve soru türüne göre döküm.'),
  ],
  levels: [L('After each test the two weakest question types are offered as a focused drill.', 'Her testten sonra en zayıf iki soru türü odaklı alıştırma olarak önerilir.')],
};
