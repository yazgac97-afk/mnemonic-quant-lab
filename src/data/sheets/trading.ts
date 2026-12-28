/** "What you must know" — trading floor, interview arena, execution, calibration, strategies, social, resilience */
import { L } from '../../i18n/core';
import type { Sheet } from './types';

const R = String.raw;
const l = (en: string, tr: string) => L(en, tr);

export const SHEETS_TRADING: Sheet[] = [
  {
    id: 'floor',
    tricks: [
      l('Quote around your fair value: work out the EV first, then set bid and ask on both sides of it.', 'Adil değerinin etrafında kotasyon ver: önce EV’yi bul, sonra alış ve satışı iki yanına koy.'),
      l('Lean your quotes against your inventory: long → lower both prices, short → raise them.', 'Kotasyonlarını envantere karşı eğ: uzunsan iki fiyatı da indir, kısaysan yükselt.'),
      l('Update the fair value after every card or die you see.', 'Gördüğün her kart ya da zardan sonra adil değeri güncelle.'),
    ],
    mental: [
      { tex: R`E[\text{die}] = 3.5,\ E[n \text{ dice}] = 3.5\,n`, what: l('Fair value of dice sums.', 'Zar toplamlarının adil değeri.') },
      { tex: R`E[\text{card}] = 7 \ (A{=}1 \dots K{=}13)`, what: l('Average card value in a full deck.', 'Tam destede ortalama kart değeri.') },
      { tex: R`\text{edge} = \text{fair} - \text{price}`, what: l('Buy below fair, sell above.', 'Adilin altında al, üstünde sat.') },
    ],
    formulas: [
      { tex: R`E[\text{rest}] = \frac{\text{total} - \text{seen}}{\text{cards left}}`, what: l('Average of the unseen cards.', 'Görülmeyen kartların ortalaması.') },
      { tex: R`\text{NAV} = \frac{\sum_i P_i\,q_i}{\text{units}}`, what: l('ETF fair value per unit (creation basket).', 'Birim başına ETF adil değeri (yaratma sepeti).') },
      { tex: R`f^* = \frac{bp - q}{b}`, what: l(R`Kelly bet size: odds $b$, win probability $p$, $q = 1 - p$.`, R`Kelly bahis büyüklüğü: oran $b$, kazanma olasılığı $p$, $q = 1 - p$.`) },
    ],
    examples: [
      { q: l('Sum of 3 dice: fair value and a 2-wide market?', '3 zarın toplamı: adil değer ve 2 genişlikte piyasa?'), steps: [l(R`$3 \times 3.5 = {{3*3.5}}$`, R`$3 \times 3{,}5 = {{3*3.5}}$`), l(R`Bid $ {{3*3.5-1}}$, ask $ {{3*3.5+1}}$`, R`Alış $ {{3*3.5-1}}$, satış $ {{3*3.5+1}}$`)], answer: l(R`{{3*3.5-1}} – {{3*3.5+1}}`, R`{{3*3.5-1}} – {{3*3.5+1}}`) },
      { q: l('ETF basket: 2 × 50 + 3 × 20 per unit. ETF trades at 162. Trade?', 'ETF sepeti: birim başına 2 × 50 + 3 × 20. ETF 162’den işlem görüyor. İşlem?'), steps: [l(R`NAV $2 \cdot 50 + 3 \cdot 20 = {{2*50+3*20}}$`, R`NAV $2 \cdot 50 + 3 \cdot 20 = {{2*50+3*20}}$`), l('ETF above NAV → sell ETF, buy the basket, create units.', 'ETF NAV’ın üstünde → ETF sat, sepeti al, birim yarat.')], answer: l(R`edge {{162-(2*50+3*20)}} per unit`, R`birim başına {{162-(2*50+3*20)}} avantaj`) },
    ],
    mistakes: [
      l('Quoting the same prices after the information changed.', 'Bilgi değiştikten sonra aynı fiyatları kotasyonlamak.'),
      l('Letting inventory grow without leaning the quotes.', 'Kotasyonları eğmeden envanterin büyümesine izin vermek.'),
    ],
  },
  {
    id: 'arena',
    tricks: [
      l('Think aloud: interviewers grade the reasoning, not only the number.', 'Sesli düşün: mülakatçı sadece sayıyı değil akıl yürütmeyi puanlar.'),
      l('State assumptions, give a quick estimate, then refine.', 'Varsayımları söyle, hızlı bir tahmin ver, sonra incelt.'),
      l('If you get stuck, solve a smaller version first (2 cards instead of 52).', 'Takılırsan önce küçük bir sürümü çöz (52 yerine 2 kart).'),
    ],
    mental: [
      { tex: R`E[\max(\text{2 dice})] = \frac{161}{36} \approx 4.47`, what: l('A classic interview number.', 'Klasik bir mülakat sayısı.') },
      { tex: R`P(\text{same birthday, } 23) \approx 50\%`, what: l('Birthday problem.', 'Doğum günü problemi.') },
      { tex: R`E[\text{flips to HH}] = 6`, what: l('Expected flips until two heads in a row.', 'Arka arkaya iki tura için beklenen atış.') },
    ],
    formulas: [
      { tex: R`E[X] = \sum_x x\,P(X = x)`, what: l('Expected value.', 'Beklenen değer.') },
      { tex: R`E[\max(X_1, X_2)] = \sum_{k} k\,\frac{2k-1}{36}`, what: l('Max of two dice: P(max = k) = (2k − 1)/36.', 'İki zarın maksimumu: P(maks = k) = (2k − 1)/36.') },
      { tex: R`P(\text{no match}) = \prod_{i=0}^{n-1}\frac{365-i}{365}`, what: l('Birthday problem, exactly.', 'Doğum günü problemi, kesin.') },
    ],
    examples: [
      { q: l('Expected maximum of two dice?', 'İki zarın beklenen maksimumu?'), steps: [l(R`$\sum_{k=1}^{6} k\,\frac{2k-1}{36} = \frac{1 + 6 + 15 + 28 + 45 + 66}{36}$`, R`$\sum_{k=1}^{6} k\,\frac{2k-1}{36} = \frac{1 + 6 + 15 + 28 + 45 + 66}{36}$`)], answer: l(R`{{161/36:4}}`, R`{{161/36:4}}`) },
      { q: l('You roll a die and get paid the face; you may re-roll once. Value?', 'Bir zar atıp gelen sayı kadar ödeme alıyorsun; bir kez yeniden atabilirsin. Değeri?'), steps: [l(R`Re-roll is worth 3.5: keep 4, 5, 6`, R`Yeniden atış 3,5 eder: 4, 5, 6’yı tut`), l(R`$\frac{3}{6}\cdot 5 + \frac{3}{6}\cdot 3.5$`, R`$\frac{3}{6}\cdot 5 + \frac{3}{6}\cdot 3{,}5$`)], answer: l(R`{{3/6*5+3/6*3.5}}`, R`{{3/6*5+3/6*3.5}}`) },
    ],
    mistakes: [
      l('Going silent while calculating.', 'Hesaplarken sessizleşmek.'),
      l('Giving a precise number without a sanity check.', 'Mantık kontrolü olmadan kesin sayı vermek.'),
    ],
  },
  {
    id: 'execlab',
    tricks: [
      l('Market orders buy speed with spread and impact; limit orders buy price with the risk of not filling.', 'Piyasa emri hızı makas ve etkiyle satın alır; limit emir fiyatı dolmama riskiyle satın alır.'),
      l('Big orders: slice them (TWAP, VWAP) so that each child order is small against volume.', 'Büyük emirler: dilimle (TWAP, VWAP) ki her alt emir hacme göre küçük olsun.'),
      l('Measure every execution against the decision price (implementation shortfall).', 'Her uygulamayı karar fiyatına göre ölç (uygulama açığı).'),
    ],
    mental: [
      { tex: R`\text{impact} \approx \sigma\sqrt{\frac{Q}{V}}`, what: l('Square-root impact rule of thumb.', 'Karekök etki pratik kuralı.') },
      { tex: R`\text{cost}_{\text{market}} \approx \tfrac12\,\text{spread}`, what: l('Crossing the spread costs half of it per side.', 'Makası geçmek taraf başına yarısına mal olur.') },
      { tex: R`\text{TWAP slice} = \frac{Q}{N}`, what: l('Equal slices over N intervals.', 'N aralıkta eşit dilimler.') },
    ],
    formulas: [
      { tex: R`\text{VWAP} = \frac{\sum_i P_i\,V_i}{\sum_i V_i}`, what: l('Volume-weighted average price.', 'Hacim ağırlıklı ortalama fiyat.') },
      { tex: R`IS = (P_{\text{exec}} - P_{\text{decision}}) \times Q`, what: l('Implementation shortfall for a buy.', 'Alış için uygulama açığı.') },
      { tex: R`\text{bps} = \frac{P_{\text{exec}} - P_{\text{bench}}}{P_{\text{bench}}} \times 10^4`, what: l('Slippage in basis points.', 'Baz puan cinsinden kayma.') },
    ],
    examples: [
      { q: l('Fills: 100 @ 10.00, 200 @ 10.05, 100 @ 10.10. VWAP?', 'Dolumlar: 100 @ 10,00, 200 @ 10,05, 100 @ 10,10. VWAP?'), steps: [l(R`$\frac{100\cdot 10 + 200\cdot 10.05 + 100\cdot 10.1}{400}$`, R`$\frac{100\cdot 10 + 200\cdot 10{,}05 + 100\cdot 10{,}1}{400}$`)], answer: l(R`{{(100*10+200*10.05+100*10.1)/400:3}}`, R`{{(100*10+200*10.05+100*10.1)/400:3}}`) },
      { q: l('Decision 50.00, average buy 50.12. Slippage in bps?', 'Karar 50,00, ortalama alış 50,12. Baz puan kayma?'), steps: [l(R`$\frac{50.12 - 50}{50} \times 10^4$`, R`$\frac{50{,}12 - 50}{50} \times 10^4$`)], answer: l(R`{{(50.12-50)/50*10000}} bps`, R`{{(50.12-50)/50*10000}} bp`) },
    ],
    mistakes: [
      l('Sending the whole order at once into a thin book.', 'Bütün emri tek seferde ince bir defterle göndermek.'),
      l('Benchmarking against VWAP when the decision price is what matters.', 'Önemli olan karar fiyatıyken VWAP’a göre ölçmek.'),
    ],
  },
  {
    id: 'calibration',
    tricks: [
      l('A 90% interval should miss the truth only 1 time in 10 — most people make them too narrow.', '%90’lık aralık gerçeği 10’da sadece 1 kez kaçırmalı — çoğu insan çok dar yapar.'),
      l('Fermi estimates: break the quantity into factors you can guess, multiply.', 'Fermi tahminleri: büyüklüğü tahmin edebileceğin çarpanlara böl, çarp.'),
      l('Track your Brier score over time to see whether you are improving.', 'Gelişip gelişmediğini görmek için Brier puanını zaman içinde izle.'),
    ],
    mental: [
      { tex: R`\text{hit rate} \approx \text{stated confidence}`, what: l('What good calibration looks like.', 'İyi kalibrasyonun görünümü.') },
      { tex: R`\text{geo mean}(a, b) = \sqrt{ab}`, what: l('Midpoint of a wide estimate range (log scale).', 'Geniş tahmin aralığının orta noktası (log ölçek).') },
      { tex: R`\text{Brier} = (p - o)^2`, what: l('Single forecast score.', 'Tek tahmin puanı.') },
    ],
    formulas: [
      { tex: R`\text{Brier} = \frac1N\sum_{i}(p_i - o_i)^2`, what: l('Average squared error of probability forecasts.', 'Olasılık tahminlerinin ortalama kare hatası.') },
      { tex: R`\text{estimate} = \prod_k \text{factor}_k`, what: l('Fermi decomposition.', 'Fermi ayrıştırması.') },
      { tex: R`\text{overconfidence} = \bar p - \bar o`, what: l('Average confidence minus hit rate.', 'Ortalama güven eksi isabet oranı.') },
    ],
    examples: [
      { q: l('Piano tuners in a city of 3 million?', '3 milyonluk bir şehirde piyano akortçusu?'), steps: [l(R`Households $\approx \frac{3{,}000{,}000}{3} = {{3000000/3:,}}$; 1 in 20 has a piano → $ {{3000000/3/20:,}}$`, R`Hane $\approx \frac{3.000.000}{3} = {{3000000/3:,}}$; 20’de 1’inde piyano → $ {{3000000/3/20:,}}$`), l(R`Tuned once a year; a tuner does $4 \times 250 = {{4*250}}$ a year`, R`Yılda bir akort; bir akortçu yılda $4 \times 250 = {{4*250}}$ yapar`)], answer: l(R`≈ {{3000000/3/20/1000}}`, R`≈ {{3000000/3/20/1000}}`) },
      { q: l('You said 70% on 10 events; 4 happened. Calibrated?', '10 olaya %70 dedin; 4’ü gerçekleşti. Kalibre misin?'), steps: [l(R`Expected hits $0.7 \times 10 = {{0.7*10}}$, actual 4`, R`Beklenen isabet $0{,}7 \times 10 = {{0.7*10}}$, gerçekleşen 4`)], answer: l(R`Overconfident by {{0.7*100-40}} points`, R`{{0.7*100-40}} puan aşırı özgüven`) },
    ],
    mistakes: [
      l('Making 90% intervals that only catch the truth half the time.', 'Gerçeği ancak yarı yarıya yakalayan %90 aralıkları yapmak.'),
      l('Anchoring on the first number you heard.', 'Duyduğun ilk sayıya çapalanmak.'),
    ],
  },
  {
    id: 'strategies',
    tricks: [
      l('Retrieval practice: close the book and recall — the single strongest study habit.', 'Geri çağırma pratiği: kitabı kapat ve hatırla — en güçlü tek çalışma alışkanlığı.'),
      l('Spacing and interleaving: spread sessions out and mix problem types.', 'Aralıklama ve karıştırma: oturumları yay ve problem türlerini karıştır.'),
      l('Elaboration: ask “why?” and “how does this connect to what I know?”.', 'Detaylandırma: “neden?” ve “bunu bildiklerime nasıl bağlarım?” diye sor.'),
    ],
    mental: [
      { tex: R`\text{learn} = \text{encode} + \text{retrieve} + \text{space}`, what: l('Three ingredients.', 'Üç bileşen.') },
      { tex: R`\text{A A A B B B} \to \text{A B C A C B}`, what: l('Blocked vs interleaved practice.', 'Bloklu ve karışık pratik.') },
      { tex: R`\text{word} + \text{picture} > \text{word}`, what: l('Dual coding.', 'İkili kodlama.') },
    ],
    formulas: [
      { tex: R`\text{gap}_{k+1} \approx 2\text{–}3 \times \text{gap}_k`, what: l('Expanding review intervals.', 'Genişleyen tekrar aralıkları.') },
      { tex: R`\text{difficulty} \in [\text{desirable}]`, what: l('Make practice hard enough to need effort, not so hard you fail.', 'Pratiği çaba gerektirecek kadar zor yap, başarısız olacak kadar değil.') },
      { tex: R`\text{feedback} \to \text{fix} \to \text{retry}`, what: l('Close the loop on every mistake.', 'Her hatada döngüyü kapat.') },
    ],
    examples: [
      { q: l('Reviews at day 1, then ×2.5 each time. When are reviews 2–4?', 'Tekrarlar 1. gün, sonra her seferinde ×2,5. 2–4. tekrarlar ne zaman?'), steps: [l(R`$1 \times 2.5 = {{2.5}}$, $ {{2.5*2.5:1}}$, $ {{2.5^3:1}}$`, R`$1 \times 2{,}5 = {{2.5}}$, $ {{2.5*2.5:1}}$, $ {{2.5^3:1}}$`)], answer: l(R`days ≈ {{2.5}}, {{2.5^2:1}}, {{2.5^3:1}}`, R`gün ≈ {{2.5}}, {{2.5^2:1}}, {{2.5^3:1}}`) },
      { q: l('Turn a chapter on duration into a retrieval exercise.', 'Durasyon üzerine bir bölümü geri çağırma alıştırmasına çevir.'), steps: [l('Close the book; write the definition and the formula.', 'Kitabı kapat; tanımı ve formülü yaz.'), l('Solve one example; then check and fix.', 'Bir örnek çöz; sonra kontrol et ve düzelt.')], answer: l('Recall → check → correct.', 'Hatırla → kontrol et → düzelt.') },
    ],
    mistakes: [
      l('Cramming the night before — fast forgetting.', 'Son gece yığarak çalışmak — hızlı unutma.'),
      l('Practising only problems of one type in a row.', 'Arka arkaya sadece tek tür problem çalışmak.'),
    ],
  },
  {
    id: 'social',
    tricks: [
      l('Read clusters, not single signals: three signals pointing the same way mean more than one.', 'Tek sinyali değil kümeleri oku: aynı yöne işaret eden üç sinyal tek sinyalden çok şey söyler.'),
      l('Know the baseline: notice changes from how this person normally behaves.', 'Temel çizgiyi bil: kişinin normal davranışından sapmaları fark et.'),
      l('Context first: crossed arms in a cold room are not a signal.', 'Önce bağlam: soğuk bir odada kavuşturulmuş kollar sinyal değildir.'),
    ],
    mental: [
      { tex: R`\text{signal} = \text{behaviour} - \text{baseline}`, what: l('Deviation is what matters.', 'Önemli olan sapmadır.') },
      { tex: R`\ge 3 \text{ signals} \Rightarrow \text{cluster}`, what: l('A simple threshold before drawing conclusions.', 'Sonuç çıkarmadan önce basit bir eşik.') },
      { tex: R`\text{listen} : \text{talk} \approx 2 : 1`, what: l('A good conversational balance.', 'İyi bir sohbet dengesi.') },
    ],
    formulas: [
      { tex: R`\text{read} = \text{context} + \text{baseline} + \text{cluster}`, what: l('Three checks before interpreting.', 'Yorumlamadan önce üç kontrol.') },
      { tex: R`\text{congruent} \iff \text{words} \approx \text{body}`, what: l('Mismatch between words and body is worth noticing.', 'Sözlerle beden arasındaki uyumsuzluk dikkate değer.') },
      { tex: R`\text{rapport} \uparrow \text{ with mirroring, names, open questions}`, what: l('What builds rapport.', 'Yakınlık kuran şeyler.') },
    ],
    examples: [
      { q: l('A colleague crosses arms, leans back and looks away when the deadline comes up. Read?', 'Bir iş arkadaşı termin konusu açılınca kollarını kavuşturuyor, geriye yaslanıyor ve başka yere bakıyor. Okuma?'), steps: [l('Three signals in the same direction: a cluster.', 'Aynı yönde üç sinyal: bir küme.'), l('Check context and baseline: is the room cold, does he always sit like this?', 'Bağlamı ve temel çizgiyi kontrol et: oda soğuk mu, hep böyle mi oturur?')], answer: l('Likely discomfort with the topic — ask an open question.', 'Muhtemelen konudan rahatsızlık — açık uçlu bir soru sor.') },
      { q: l('In a 30-minute talk, how long should you mostly listen?', '30 dakikalık bir sohbette çoğunlukla ne kadar dinlemelisin?'), steps: [l(R`$30 \times \frac{2}{3}$`, R`$30 \times \frac{2}{3}$`)], answer: l(R`≈ {{30*2/3}} minutes`, R`≈ {{30*2/3}} dakika`) },
    ],
    mistakes: [
      l('Reading one gesture as proof (“he touched his nose, he is lying”).', 'Tek bir hareketi kanıt saymak (“burnuna dokundu, yalan söylüyor”).'),
      l('Ignoring culture and context.', 'Kültürü ve bağlamı yok saymak.'),
    ],
  },
  {
    id: 'resilience',
    tricks: [
      l('Exposure ladder: start with a step that scares you about 30/100 and climb only when it drops.', 'Maruz kalma merdiveni: seni yaklaşık 30/100 korkutan bir adımla başla, korku düşünce tırman.'),
      l('Thought record: situation → automatic thought → evidence for and against → balanced thought.', 'Düşünce kaydı: durum → otomatik düşünce → lehte ve aleyhte kanıt → dengeli düşünce.'),
      l('Name the distortion (catastrophising, mind reading, all-or-nothing) — naming weakens it.', 'Çarpıtmanın adını koy (felaketleştirme, zihin okuma, ya hep ya hiç) — ad koymak onu zayıflatır.'),
    ],
    mental: [
      { tex: R`\text{SUDS} \in [0, 100]`, what: l('Rate distress before and after each step.', 'Her adımdan önce ve sonra sıkıntıyı puanla.') },
      { tex: R`\text{next step when SUDS} \le \tfrac12 \text{ start}`, what: l('A practical rule to climb the ladder.', 'Merdiveni tırmanmak için pratik bir kural.') },
      { tex: R`\text{avoid} \Rightarrow \text{fear}\uparrow`, what: l('Avoidance keeps fear alive.', 'Kaçınma korkuyu canlı tutar.') },
    ],
    formulas: [
      { tex: R`\Delta = \frac{\text{SUDS}_{\text{start}} - \text{SUDS}_{\text{end}}}{\text{SUDS}_{\text{start}}}`, what: l('Relative drop in distress within an exposure.', 'Bir maruz kalma içinde sıkıntıdaki göreli düşüş.') },
      { tex: R`\text{ladder} = (s_1 < s_2 < \dots < s_n)`, what: l('Steps ordered by difficulty.', 'Zorluğa göre sıralı adımlar.') },
      { tex: R`\text{belief}_{\text{after}} < \text{belief}_{\text{before}}`, what: l('Goal of a thought record: lower belief in the distorted thought.', 'Düşünce kaydının amacı: çarpık düşünceye inancı azaltmak.') },
    ],
    examples: [
      { q: l('Exposure starts at SUDS 60 and ends at 25. Relative drop?', 'Maruz kalma SUDS 60’ta başlıyor, 25’te bitiyor. Göreli düşüş?'), steps: [l(R`$\frac{60 - 25}{60}$`, R`$\frac{60 - 25}{60}$`)], answer: l(R`{{(60-25)/60:%1}}% — ready for the next step`, R`%{{(60-25)/60:%1}} — sonraki adıma hazır`) },
      { q: l('Thought: “If I speak up, everyone will think I’m stupid.”', 'Düşünce: “Söz alırsam herkes aptal olduğumu düşünecek.”'), steps: [l('Distortions: mind reading, all-or-nothing.', 'Çarpıtmalar: zihin okuma, ya hep ya hiç.'), l('Evidence against: last time two people agreed with me.', 'Aleyhte kanıt: geçen sefer iki kişi bana katıldı.')], answer: l('“Some may disagree, some may agree; speaking up is how I get better.”', '“Bazıları katılmayabilir, bazıları katılabilir; söz almak gelişmemin yolu.”') },
    ],
    mistakes: [
      l('Jumping to the hardest step first and quitting.', 'Önce en zor adıma atlayıp bırakmak.'),
      l('Using safety behaviours during exposure (they block learning).', 'Maruz kalma sırasında güvenlik davranışları kullanmak (öğrenmeyi engeller).'),
    ],
  },
];
