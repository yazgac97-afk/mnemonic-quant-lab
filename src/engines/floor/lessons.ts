/**
 * Step-by-step lessons for the Trading Floor games. A lesson alternates short explanations with small
 * questions that have one exact answer (number, fraction or choice), a hint and a worked explanation.
 * Every numeric answer is re-derived from the game engines in tests/lessons.test.ts.
 */
import { Fraction } from '../../core/fraction';
import { L, type L as LT } from '../../i18n/core';

export type Step =
  | { kind: 'read'; title: LT; body: LT }
  | { kind: 'num'; title: LT; body: LT; answer: number | string; tol?: number; hint: LT; explain: LT }
  | { kind: 'choice'; title: LT; body: LT; choices: LT[]; correct: number; hint: LT; explain: LT };

export interface Idea { title: LT; body: LT }
export interface Lesson { id: string; game: string | null; title: LT; minutes: number; steps: Step[]; intuition?: Idea[] }

/** numeric check: exact for fractions/integers, absolute tolerance otherwise; accepts comma decimals */
export function checkNum(step: Extract<Step, { kind: 'num' }>, raw: string): boolean {
  const s = raw.trim().replace(',', '.').replace('−', '-');
  if (!s) return false;
  if (typeof step.answer === 'string') {
    const want = Fraction.parse(step.answer), got = Fraction.parse(s);
    if (want && got && want.eq(got)) return true;
    if (step.tol != null && want) { const v = parseFloat(s); return Number.isFinite(v) && Math.abs(v - want.toNumber()) <= step.tol; }
    return false;
  }
  const f = Fraction.parse(s);
  const v = f ? f.toNumber() : parseFloat(s);
  return Number.isFinite(v) && Math.abs(v - step.answer) <= (step.tol ?? 1e-9);
}

const R = (title: LT, body: LT): Step => ({ kind: 'read', title, body });
const N = (title: LT, body: LT, answer: number | string, hint: LT, explain: LT, tol?: number): Step => ({ kind: 'num', title, body, answer, hint, explain, tol });
const C = (title: LT, body: LT, choices: LT[], correct: number, hint: LT, explain: LT): Step => ({ kind: 'choice', title, body, choices, correct, hint, explain });

export const LESSONS: Lesson[] = [
  {
    id: 'basics', game: null, minutes: 6,
    title: L('Start here: what is market making?', 'Buradan başlayın: piyasa yapıcılık nedir?'),
    steps: [
      R(L('Two prices', 'İki fiyat'), L('A market is two prices. “20 at 24” means: I will BUY from you at 20 (the bid) and SELL to you at 24 (the ask). The difference, 4, is the spread; the middle, 22, is the mid. In an interview the other side chooses: they may sell to you at your bid, buy from you at your ask, or do nothing.', 'Piyasa iki fiyattır. “20’ye 24” şu demek: sizden 20’den ALIRIM (alış, bid) ve size 24’ten SATARIM (satış, ask). Aradaki 4 spread’dir; ortası 22 orta fiyattır (mid). Mülakatta seçimi karşı taraf yapar: alış fiyatınızdan size satabilir, satış fiyatınızdan sizden alabilir ya da hiçbir şey yapmaz.')),
      N(L('Which price?', 'Hangi fiyat?'), L('You quote 45 at 50. The interviewer BUYS one from you. At what price did you sell?', '45’e 50 kote ettiniz. Mülakatçı sizden bir tane SATIN ALIYOR. Hangi fiyattan sattınız?'), 50, L('When they buy, they pay your higher price.', 'Onlar aldığında sizin yüksek fiyatınızı öderler.'), L('They buy at your ask, 50. You are now short 1 (position −1).', 'Satış fiyatınızdan, 50’den alırlar. Artık 1 açığınız var (pozisyon −1).')),
      N(L('Profit and loss', 'Kâr ve zarar'), L('The value turns out to be 47. What is your profit on that trade?', 'Değer 47 çıktı. O işlemden kârınız ne?'), 3, L('You sold at 50 something worth 47.', '47 değerindeki bir şeyi 50’den sattınız.'), L('Sold at 50, worth 47: $50 - 47 = +3$. Had they sold to you at 45, you would have made $47 - 45 = +2$.', '50’den sattınız, değeri 47: $50 - 47 = +3$. Size 45’ten satsalardı $47 - 45 = +2$ kazanırdınız.')),
      R(L('Fair value = expected value', 'Adil değer = beklenen değer'), L('A good market is centred on your best estimate of the final value — its expected value. For a fair die every face 1–6 is equally likely, so the expected value is $(1+2+3+4+5+6)/6 = 3.5$. For sums, expected values add up.', 'İyi bir piyasa nihai değerin en iyi tahmininin, yani beklenen değerin etrafına kurulur. Hilesiz bir zarda 1–6 her yüz eşit olasılıklıdır; beklenen değer $(1+2+3+4+5+6)/6 = 3{,}5$’tir. Toplamlarda beklenen değerler toplanır.')),
      N(L('One card', 'Tek kart'), L('Cards numbered 1 to 10, four of each (40 cards). What is the expected value of one card?', '1’den 10’a numaralı kartlar, her birinden dört tane (40 kart). Tek bir kartın beklenen değeri nedir?'), 5.5, L('Average of 1…10.', '1…10’un ortalaması.'), L('$(1 + 10)/2 = 5.5$.', '$(1 + 10)/2 = 5{,}5$.')),
      N(L('Three cards', 'Üç kart'), L('Three cards are dealt face down from that deck. What is the expected SUM?', 'Bu desteden üç kart kapalı dağıtılıyor. TOPLAMIN beklenen değeri nedir?'), 16.5, L('Expected values add up.', 'Beklenen değerler toplanır.'), L('$3 \\times 5.5 = 16.5$. A sensible first market: around 14 at 19.', '$3 \\times 5{,}5 = 16{,}5$. Makul bir ilk piyasa: yaklaşık 14’e 19.')),
      N(L('A card is turned over', 'Bir kart açıldı'), L('The first card is a 10. What is the expected sum now? (Two decimals.)', 'İlk kart 10 çıktı. Toplamın beklenen değeri şimdi ne? (İki ondalık.)'), 20.77, L('The 10 has left the deck: the other 39 cards add up to $220 - 10$.', '10 desteden çıktı: kalan 39 kartın toplamı $220 - 10$.'), L('Remaining average $210/39 \\approx 5.385$, so $10 + 2 \\times 5.385 \\approx 20.77$. Move your market up to around 18.5 at 23.', 'Kalan ortalama $210/39 \\approx 5{,}385$, yani $10 + 2 \\times 5{,}385 \\approx 20{,}77$. Piyasanızı yaklaşık 18,5’e 23’e taşıyın.'), 0.02),
      R(L('Width and inventory', 'Genişlik ve envanter'), L('The spread should reflect how uncertain you still are: wide at the start, narrow when little is hidden. If you have bought a lot (long), lower both prices a little so you are more likely to sell and less likely to buy more; if short, raise them.', 'Spread ne kadar belirsiz olduğunuzu yansıtmalı: başta geniş, az şey gizli kaldığında dar. Çok aldıysanız (uzun), iki fiyatı da biraz düşürün ki satma olasılığınız artsın, daha fazla alma olasılığınız azalsın; açığınız varsa yükseltin.')),
      C(L('Skew', 'Kaydırma'), L('Fair value is 30 and you are already long 4. Which market is best?', 'Adil değer 30 ve zaten 4 uzunsunuz. Hangi piyasa en iyisi?'), [L('28 at 32', '28’e 32'), L('29 at 33', '29’a 33'), L('27 at 31', '27’ye 31')], 2, L('You want to sell, not buy more.', 'Daha fazla almak değil, satmak istiyorsunuz.'), L('27 at 31 still contains 30 but sits lower than a centred 28 at 32: your ask of 31 is more attractive to buyers (so you are more likely to sell and reduce the long), and your bid of 27 is less attractive to sellers (so you are less likely to buy more).', '27’ye 31 hâlâ 30’u içeriyor ama ortalı 28’e 32’den daha aşağıda: 31’lik satışınız alıcılar için daha cazip (satıp uzun pozisyonu azaltma olasılığınız artar), 27’lik alışınız satıcılar için daha az cazip (daha fazla alma olasılığınız azalır).')),
      R(L('Taking a market', 'Piyasada işlem yapmak'), L('Sometimes the interviewer shows YOU a market. Buy at their ask if it is below your fair value; sell at their bid if it is above; otherwise pass.', 'Bazen mülakatçı SİZE piyasa gösterir. Satış fiyatı adil değerinizin altındaysa ondan alın; alış fiyatı üstündeyse ona satın; değilse pas geçin.')),
      C(L('Buy, sell or pass?', 'Al, sat, pas?'), L('Your fair value is 25. They show 26 at 28.', 'Adil değeriniz 25. Size 26’ya 28 gösteriyorlar.'), [L('Buy at 28', '28’den al'), L('Sell at 26', '26’dan sat'), L('Pass', 'Pas')], 1, L('Compare both of their prices with 25.', 'İki fiyatlarını da 25 ile karşılaştırın.'), L('Their bid, 26, is above 25: selling to them at 26 is worth about +1 per lot.', 'Alış fiyatları 26, 25’in üstünde: onlara 26’dan satmak lot başına yaklaşık +1 eder.')),
      R(L('Edge and luck', 'Avantaj ve şans'), L('Your final profit depends on luck. The games therefore also show your edge: the expected value of each trade at the moment you made it, $(\\text{fair} - \\text{price}) \\times \\text{size}$. Positive edge with bad luck is still good trading.', 'Nihai kârınız şansa bağlıdır. Bu yüzden oyunlar avantajınızı da gösterir: her işlemin yapıldığı andaki beklenen değeri, $(\\text{adil} - \\text{fiyat}) \\times \\text{miktar}$. Kötü şansla pozitif avantaj yine de iyi trading’dir.')),
    ],
  },
  {
    id: 'reveal', game: 'reveal', minutes: 5,
    title: L('Hidden-information market', 'Gizli bilgi piyasası'),
    steps: [
      R(L('The game', 'Oyun'), L('Cards and/or dice are hidden; one is shown after each round. You either quote a market (maker) or decide on the counterparty’s market (taker). The value at the end is the sum (or the product) of everything. Part of the counterparty flow has already seen the next item, so it trades against you when you are wrong.', 'Kartlar ve/veya zarlar gizli; her turdan sonra biri gösterilir. Ya piyasa kote edersiniz (yapıcı) ya da karşı tarafın piyasasında karar verirsiniz (alıcı). Sonunda değer her şeyin toplamı (veya çarpımı) olur. Karşı tarafın bir kısmı sıradaki öğeyi önceden görmüştür; yanıldığınızda size karşı işlem yapar.')),
      N(L('Two groups of dice', 'İki grup zar'), L('Group A has 2 dice, group B has 2 dice. The value is (sum of A) × (sum of B). Expected value?', 'A grubunda 2, B grubunda 2 zar var. Değer (A toplamı) × (B toplamı). Beklenen değer?'), 49, L('Expected sum of two dice is 7; for independent groups the expectation of the product is the product of expectations.', 'İki zarın beklenen toplamı 7’dir; bağımsız gruplarda çarpımın beklentisi beklentilerin çarpımıdır.'), L('$7 \\times 7 = 49$.', '$7 \\times 7 = 49$.')),
      N(L('A die is shown', 'Bir zar gösterildi'), L('The first die of group A is a 6. New expected value?', 'A grubunun ilk zarı 6. Yeni beklenen değer?'), 66.5, L('A is now 6 + one hidden die.', 'A artık 6 + bir gizli zar.'), L('$(6 + 3.5) \\times 7 = 66.5$. One die moved the price by 17.5 — products move fast.', '$(6 + 3{,}5) \\times 7 = 66{,}5$. Tek zar fiyatı 17,5 oynattı — çarpımlar hızlı hareket eder.')),
      N(L('Red cards negative', 'Kırmızılar eksi'), L('Full deck A = 1 … K = 13; red cards count NEGATIVE. What is the expected value of one card?', 'Tam deste A = 1 … K = 13; kırmızı kartlar EKSİ sayılır. Tek kartın beklenen değeri nedir?'), 0, L('Every black card has a matching red card with the opposite value.', 'Her siyah kartın zıt değerli eşi bir kırmızı kart vardır.'), L('Symmetric around zero: expected value 0, but the spread of outcomes is wide, so your market must be wide too.', 'Sıfır etrafında simetrik: beklenen değer 0, ama sonuçların dağılımı geniş, bu yüzden piyasanız da geniş olmalı.')),
      C(L('Informed flow', 'Bilgili akış'), L('You quoted 40 at 44 and the counterparty bought immediately at 44. Part of the flow is informed. What do you do next round?', '40’a 44 kote ettiniz ve karşı taraf hemen 44’ten aldı. Akışın bir kısmı bilgili. Sonraki tur ne yaparsınız?'), [L('Same quote', 'Aynı kota'), L('Move the quote up a little', 'Kotayı biraz yukarı taşı'), L('Move the quote down', 'Kotayı aşağı taşı')], 1, L('A buyer may know the next item is high.', 'Alan taraf sıradaki öğenin yüksek olduğunu biliyor olabilir.'), L('Their buying is information: raise your mid somewhat (and you are now short, which also argues for higher quotes).', 'Almaları bir bilgidir: ortanızı biraz yükseltin (artık açığınız da var, bu da daha yüksek kotayı destekler).')),
    ],
  },
  {
    id: 'table', game: 'table', minutes: 6,
    title: L('Card table vs bots', 'Botlara karşı kart masası'),
    steps: [
      R(L('The game', 'Oyun'), L('Cards A = 1 … K = 13, full deck of 52 (total 364). You and the bots each hold one hidden card; some community cards are turned over round by round. The market is on the sum of ALL cards. Each bot quotes around what IT expects — so its quote gives away its card.', 'Kartlar A = 1 … K = 13, 52 kartlık tam deste (toplam 364). Siz ve botlar birer kapalı kart tutarsınız; bazı ortak kartlar tur tur açılır. Piyasa TÜM kartların toplamı üzerinedir. Her bot KENDİ beklentisi etrafında kote eder — bu yüzden kotası kartını ele verir.')),
      N(L('Average card', 'Ortalama kart'), L('Average value of a card in the full deck?', 'Tam destede bir kartın ortalama değeri?'), 7, L('364 / 52.', '364 / 52.'), L('$364 / 52 = 7$.', '$364 / 52 = 7$.')),
      N(L('Your expectation', 'Sizin beklentiniz'), L('You and 2 bots, 2 community cards: 5 cards in total. You hold a 10, nothing else is shown. Your expected total? (Two decimals.)', 'Siz ve 2 bot, 2 ortak kart: toplam 5 kart. Elinizde 10 var, başka bir şey açık değil. Beklenen toplamınız? (İki ondalık.)'), 37.76, L('The other 4 cards come from the 51 cards left, which add up to $364 - 10$.', 'Diğer 4 kart kalan 51 karttan gelir; toplamları $364 - 10$.'), L('$10 + 4 \\times \\frac{354}{51} \\approx 10 + 27.76 = 37.76$.', '$10 + 4 \\times \\frac{354}{51} \\approx 10 + 27{,}76 = 37{,}76$.'), 0.02),
      C(L('Read a bot', 'Botu okuyun'), L('Same table. Bot Ada (honest) quotes 37.5 at 41.5, mid 39.5. Which card does she most likely hold?', 'Aynı masa. Bot Ada (dürüst) 37,5’e 41,5 kote ediyor, orta 39,5. En olası kartı hangisi?'), [L('10', '10'), L('11', '11'), L('12', '12'), L('13', '13')], 2, L('Her mid = card + 4 × (364 − card)/51. Try the choices.', 'Ortası = kart + 4 × (364 − kart)/51. Seçenekleri deneyin.'), L('Card 12: $12 + 4 \\times 352/51 \\approx 39.6$, which rounds to 39.5. An 11 would give about 38.7, a 13 about 40.5.', 'Kart 12: $12 + 4 \\times 352/51 \\approx 39{,}6$, yuvarlanınca 39,5. 11 yaklaşık 38,7, 13 yaklaşık 40,5 verirdi.')),
      N(L('Pool the information', 'Bilgiyi birleştirin'), L('You know your 10 and Ada’s 12. The other 3 cards come from the remaining 50. Expected total? (Two decimals.)', 'Kendi 10’unuzu ve Ada’nın 12’sini biliyorsunuz. Diğer 3 kart kalan 50 karttan gelir. Beklenen toplam? (İki ondalık.)'), 42.52, L('The remaining 50 cards add up to $364 - 22$.', 'Kalan 50 kartın toplamı $364 - 22$.'), L('$22 + 3 \\times \\frac{342}{50} = 22 + 20.52 = 42.52$.', '$22 + 3 \\times \\frac{342}{50} = 22 + 20{,}52 = 42{,}52$.'), 0.02),
      C(L('Trade', 'İşlem'), L('With your estimate of 42.52, bot Bora shows 36.5 at 40.5. What do you do?', '42,52 tahmininizle bot Bora 36,5’e 40,5 gösteriyor. Ne yaparsınız?'), [L('Buy from Bora at 40.5', 'Bora’dan 40,5’ten al'), L('Sell to Bora at 36.5', 'Bora’ya 36,5’ten sat'), L('Pass', 'Pas')], 0, L('Is his ask below your value?', 'Satış fiyatı değerinizin altında mı?'), L('40.5 < 42.52: buying is worth about +2. (Bora’s low quote also says his card is low — read him too and your value moves a little.)', '40,5 < 42,52: almak yaklaşık +2 eder. (Bora’nın düşük kotası kartının düşük olduğunu da söyler — onu da okuyunca değeriniz biraz değişir.)')),
    ],
  },
  {
    id: 'live', game: 'live', minutes: 4,
    title: L('Live total market', 'Canlı toplam piyasası'),
    steps: [
      R(L('The game', 'Oyun'), L('A simulated game of four quarters. Each possession scores 0, 2 or 3 points. You quote the final combined score before tip-off and after quarters 1–3.', 'Dört çeyreklik simüle maç. Her hücum 0, 2 veya 3 sayı getirir. Maç öncesi ve 1–3. çeyreklerden sonra nihai toplam skoru kote edersiniz.')),
      N(L('Pre-game', 'Maç öncesi'), L('15 possessions per team per quarter, 1.05 points per possession on average. Expected final total?', 'Çeyrek başına takım başına 15 hücum, hücum başına ortalama 1,05 sayı. Beklenen nihai toplam?'), 126, L('2 teams × 4 quarters × 15 possessions.', '2 takım × 4 çeyrek × 15 hücum.'), L('$120 \\times 1.05 = 126$.', '$120 \\times 1{,}05 = 126$.')),
      N(L('After the first quarter', 'İlk çeyrekten sonra'), L('After Q1 the combined score is 34. Expected final total?', '1. çeyrekten sonra toplam skor 34. Beklenen nihai toplam?'), 128.5, L('Score so far + possessions left × rate.', 'Şimdiki skor + kalan hücum × oran.'), L('$34 + 90 \\times 1.05 = 128.5$.', '$34 + 90 \\times 1{,}05 = 128{,}5$.')),
      N(L('Unknown rate', 'Bilinmeyen oran'), L('At higher levels the rate is unknown: prior 1.05 with sd 0.1, and one possession has variance about 1.36. A team scored 21 points in 15 possessions. Posterior rate? (Two decimals.)', 'Üst seviyelerde oran bilinmez: önsel 1,05, sd 0,1; tek hücumun varyansı yaklaşık 1,36. Bir takım 15 hücumda 21 sayı attı. Sonsal oran? (İki ondalık.)'), 1.08, L('$\\hat\\mu = \\frac{1.05/0.01 + 21/1.36}{1/0.01 + 15/1.36}$', '$\\hat\\mu = \\frac{1{,}05/0{,}01 + 21/1{,}36}{1/0{,}01 + 15/1{,}36}$'), L('$\\frac{105 + 15.44}{100 + 11.03} \\approx 1.08$ — far closer to the prior than the raw 1.40.', '$\\frac{105 + 15{,}44}{100 + 11{,}03} \\approx 1{,}08$ — ham 1,40’tan çok önsele yakın.'), 0.01),
    ],
  },
  {
    id: 'match', game: 'match', minutes: 4,
    title: L('Live product match', 'Canlı çarpım maçı'),
    steps: [
      R(L('The game', 'Oyun'), L('Two teams score goals period by period. The market settles on Reds’ goals × Blues’ goals. You quote it before every period, and you may also take a one-shot side bet on the next period.', 'İki takım dönem dönem gol atar. Piyasa Kırmızıların golleri × Mavilerin golleri üzerinden uzlaşır. Her dönemden önce kote edersiniz; ayrıca sonraki dönem için tek seferlik bir yan bahis alabilirsiniz.')),
      N(L('Pre-match', 'Maç öncesi'), L('4 periods, both teams average 1 goal per period. Expected product?', '4 dönem, iki takım da dönem başına ortalama 1 gol. Beklenen çarpım?'), 16, L('Each team expects 4 goals; teams are independent.', 'Her takım 4 gol bekler; takımlar bağımsız.'), L('$4 \\times 4 = 16$.', '$4 \\times 4 = 16$.')),
      N(L('After one period', 'Bir dönem sonra'), L('After period 1 it is Reds 2, Blues 0. Expected product now?', '1. dönemden sonra Kırmızılar 2, Maviler 0. Şimdi beklenen çarpım?'), 15, L('Each team has 3 periods left.', 'Her takımın 3 dönemi kaldı.'), L('$(2 + 3) \\times (0 + 3) = 15$.', '$(2 + 3) \\times (0 + 3) = 15$.')),
      N(L('A side bet', 'Bir yan bahis'), L('Probability that NO goal is scored next period (both teams average 1, Poisson)? Four decimals.', 'Sonraki dönemde HİÇ gol olmama olasılığı (iki takım da ortalama 1, Poisson)? Dört ondalık.'), 0.1353, L('$P(0) = e^{-\\lambda}$ for each team.', 'Her takım için $P(0) = e^{-\\lambda}$.'), L('$e^{-1} \\times e^{-1} = e^{-2} \\approx 0.1353$. At 6 to 1 the edge is $0.1353 \\times 7 - 1 \\approx -0.05$: pass.', '$e^{-1} \\times e^{-1} = e^{-2} \\approx 0{,}1353$. 6’ya 1’de avantaj $0{,}1353 \\times 7 - 1 \\approx -0{,}05$: pas.'), 0.0005),
    ],
  },
  {
    id: 'kelly', game: 'kelly', minutes: 5,
    title: L('Kelly betting', 'Kelly bahisleri'),
    steps: [
      R(L('Odds', 'Oranlar'), L('“3 to 1” means: if you stake 10 and win, you get your 10 back plus 30. If you lose, you lose the 10.', '“3’e 1” şu demek: 10 yatırıp kazanırsanız 10’unuz geri gelir, üstüne 30 alırsınız. Kaybederseniz 10’u kaybedersiniz.')),
      N(L('Payout', 'Ödeme'), L('You stake 10 at 3 to 1 and win. Profit?', '3’e 1’de 10 yatırdınız ve kazandınız. Kâr?'), 30, L('Stake × odds.', 'Bahis × oran.'), L('$10 \\times 3 = 30$.', '$10 \\times 3 = 30$.')),
      N(L('Break-even', 'Başa baş'), L('At 3 to 1, what win probability makes the bet exactly fair?', '3’e 1’de hangi kazanma olasılığı bahsi tam adil yapar?'), '1/4', L('Win 3 with probability p, lose 1 otherwise: $3p = 1 - p$.', 'p olasılıkla 3 kazan, değilse 1 kaybet: $3p = 1 - p$.'), L('$p = 1/(3+1) = 1/4$. In general the break-even is $1/(b+1)$.', '$p = 1/(3+1) = 1/4$. Genel olarak başa baş $1/(b+1)$’dir.')),
      N(L('Exact probability', 'Kesin olasılık'), L('Probability that two dice sum to 10 or more? (Fraction.)', 'İki zarın toplamının 10 veya üstü olma olasılığı? (Kesir.)'), '1/6', L('Count: 10 (3 ways), 11 (2 ways), 12 (1 way) out of 36.', 'Sayın: 10 (3 yol), 11 (2 yol), 12 (1 yol), 36’da.'), L('$6/36 = 1/6$.', '$6/36 = 1/6$.')),
      C(L('Bet or pass?', 'Oyna mı pas mı?'), L('You are offered 4 to 1 on “two dice sum to 10 or more”.', '“İki zar toplamı 10 veya üstü” için 4’e 1 veriliyor.'), [L('Bet', 'Oyna'), L('Pass', 'Pas')], 1, L('Compare 1/6 with the break-even 1/5.', '1/6’yı başa baş 1/5 ile karşılaştırın.'), L('$1/6 < 1/5$: negative edge, $\\frac16 \\times 5 - 1 = -\\frac16$. Pass.', '$1/6 < 1/5$: negatif avantaj, $\\frac16 \\times 5 - 1 = -\\frac16$. Pas.')),
      R(L('How much?', 'Ne kadar?'), L('When the edge is positive, the Kelly criterion stakes the fraction $f^* = \\frac{bp - q}{b}$ of your bankroll ($q = 1 - p$). It maximises long-run growth; staking much more than that can lose money even with an edge.', 'Avantaj pozitifken Kelly kriteri kasanın $f^* = \\frac{bp - q}{b}$ kadarını yatırır ($q = 1 - p$). Uzun vadeli büyümeyi en çoklar; bunun çok üstünde yatırmak avantajla bile para kaybettirebilir.')),
      N(L('Kelly 1', 'Kelly 1'), L('p = 0.55 at evens (1 to 1). Kelly fraction?', 'Eşit oranda (1’e 1) p = 0,55. Kelly oranı?'), 0.1, L('$(1 \\times 0.55 - 0.45)/1$.', '$(1 \\times 0{,}55 - 0{,}45)/1$.'), L('$0.10$: stake 10% of the bankroll.', '$0{,}10$: kasanın %10’u.'), 1e-6),
      N(L('Kelly 2', 'Kelly 2'), L('p = 1/3 at 3 to 1. Kelly fraction? (Fraction.)', '3’e 1’de p = 1/3. Kelly oranı? (Kesir.)'), '1/9', L('$(3 \\cdot \\frac13 - \\frac23)/3$.', '$(3 \\cdot \\frac13 - \\frac23)/3$.'), L('$\\frac{1 - 2/3}{3} = \\frac19 \\approx 11\\%$.', '$\\frac{1 - 2/3}{3} = \\frac19 \\approx \\%11$.')),
    ],
  },
  {
    id: 'nextcard', game: 'nextcard', minutes: 4,
    title: L('Next card: higher or lower', 'Sonraki kart: büyük mü küçük mü'),
    steps: [
      R(L('The game', 'Oyun'), L('A card is face up; you bet whether the next card is higher or lower (ties lose). The house sets its odds as if the deck were fresh — it forgets the cards already shown. You do not.', 'Bir kart açık; sonraki kartın büyük mü küçük mü olacağına bahis yaparsınız (eşitlik kaybeder). Kasa oranlarını deste yeniymiş gibi belirler — açılmış kartları unutur. Siz unutmazsınız.')),
      N(L('Fresh deck', 'Yeni deste'), L('13-card deck 2, 3, …, 10, J, Q, K, A (ace high). The current card is 9. Probability the next is higher? (Fraction.)', '13 kartlık deste 2, 3, …, 10, J, Q, K, A (as en büyük). Mevcut kart 9. Sonrakinin büyük olma olasılığı? (Kesir.)'), '5/12', L('Higher cards: 10, J, Q, K, A out of the 12 others.', 'Büyük kartlar: diğer 12 kartın içinde 10, J, Q, K, A.'), L('$5/12$.', '$5/12$.')),
      N(L('Count the deck', 'Desteyi sayın'), L('Already gone: 10 and K, and the 9 is showing. Probability the next is higher? (Fraction.)', 'Çıkanlar: 10 ve K; 9 açık. Sonrakinin büyük olma olasılığı? (Kesir.)'), '3/10', L('Left: 10 cards. Higher ones still there: J, Q, A.', 'Kalan: 10 kart. Hâlâ duran büyükler: J, Q, A.'), L('$3/10$ — lower than the house thinks.', '$3/10$ — kasanın sandığından düşük.')),
      N(L('Value the lower side', 'Küçük tarafı değerleyin'), L('Lower cards left: 2–8, seven of them. The house offers 0.6 to 1 on “lower”. Expected value per 1 staked? (Two decimals.)', 'Kalan küçük kartlar: 2–8, yedi tane. Kasa “küçük” için 0,6’ya 1 veriyor. 1 birim başına beklenen değer? (İki ondalık.)'), 0.12, L('$P(\\text{win}) \\times (b + 1) - 1$ with $P = 7/10$.', '$P(\\text{kazanç}) \\times (b + 1) - 1$, $P = 7/10$.'), L('$0.7 \\times 1.6 - 1 = 0.12$: a good bet.', '$0{,}7 \\times 1{,}6 - 1 = 0{,}12$: iyi bir bahis.'), 0.005),
    ],
  },
  {
    id: 'etf', game: 'etf', minutes: 5,
    title: L('ETF creation and redemption', 'ETF yaratma ve itfa'),
    steps: [
      R(L('What is it?', 'Nedir?'), L('An ETF is a fund share that trades like a stock. A creation unit is a fixed basket (say 2 shares of A and 3 of B) plus some cash. Anyone authorised can hand in the basket and receive ETF shares (create), or hand in ETF shares and receive the basket (redeem), paying a fee. If the ETF is too expensive compared with its basket, create and sell the ETF; if too cheap, buy the ETF and redeem.', 'ETF, hisse gibi işlem gören bir fon payıdır. Bir yaratma birimi sabit bir sepettir (örneğin 2 adet A ve 3 adet B) artı biraz nakit. Yetkili olan herkes sepeti verip ETF payı alabilir (yaratma) ya da ETF payını verip sepeti alabilir (itfa), bir ücret ödeyerek. ETF sepetine göre pahalıysa yaratıp ETF satın; ucuzsa ETF alıp itfa edin.')),
      N(L('Basket cost', 'Sepet maliyeti'), L('Creation unit = 10 ETF shares = 2 × A + 3 × B + 5.00 cash, fee 2.00. A: 49.90 / 50.10, B: 19.90 / 20.10. What does the basket cost at the asks?', 'Yaratma birimi = 10 ETF payı = 2 × A + 3 × B + 5,00 nakit, ücret 2,00. A: 49,90 / 50,10, B: 19,90 / 20,10. Sepet satış fiyatlarından kaça mal olur?'), 160.5, L('$2 \\times 50.10 + 3 \\times 20.10$.', '$2 \\times 50{,}10 + 3 \\times 20{,}10$.'), L('$100.20 + 60.30 = 160.50$.', '$100{,}20 + 60{,}30 = 160{,}50$.'), 0.001),
      N(L('Create', 'Yaratma'), L('The ETF is 17.20 / 17.30. Profit per unit if you buy the basket, create and sell 10 ETF shares at the bid?', 'ETF 17,20 / 17,30. Sepeti alıp yaratır ve 10 ETF payını alıştan satarsanız birim başına kâr?'), 4.5, L('$10 \\times 17.20 - (160.50 + 5.00 + 2.00)$.', '$10 \\times 17{,}20 - (160{,}50 + 5{,}00 + 2{,}00)$.'), L('$172.00 - 167.50 = 4.50$ per creation unit.', 'Yaratma birimi başına $172{,}00 - 167{,}50 = 4{,}50$.'), 0.001),
      C(L('The other way', 'Diğer yön'), L('Would redeeming (buy 10 ETF at 17.30, sell the basket at the bids 2 × 49.90 + 3 × 19.90 = 159.50, receive 5.00 cash, pay 2.00) also make money?', 'İtfa etmek (10 ETF’yi 17,30’dan al, sepeti alıştan 2 × 49,90 + 3 × 19,90 = 159,50’ye sat, 5,00 nakit al, 2,00 öde) de para kazandırır mı?'), [L('Yes', 'Evet'), L('No', 'Hayır')], 1, L('$159.50 + 5.00 - 2.00 - 173.00$.', '$159{,}50 + 5{,}00 - 2{,}00 - 173{,}00$.'), L('$-10.50$: no. At most one direction can be profitable.', '$-10{,}50$: hayır. En fazla bir yön kârlı olabilir.')),
    ],
  },
  {
    id: 'rank3', game: 'rank3', minutes: 3,
    title: L('Rank three outcomes', 'Üç sonucu sırala'),
    steps: [
      N(L('Event 1', 'Olay 1'), L('Probability two dice sum to 7? (Fraction.)', 'İki zar toplamının 7 olma olasılığı? (Kesir.)'), '1/6', L('6 ways out of 36.', '36’da 6 yol.'), L('$6/36 = 1/6 \\approx 0.167$.', '$6/36 = 1/6 \\approx 0{,}167$.')),
      N(L('Event 2', 'Olay 2'), L('Probability of at least one six in 2 rolls? (Fraction.)', '2 atışta en az bir altı olasılığı? (Kesir.)'), '11/36', L('Complement: no six twice.', 'Tümleyen: iki kez altı gelmemesi.'), L('$1 - (5/6)^2 = 11/36 \\approx 0.306$.', '$1 - (5/6)^2 = 11/36 \\approx 0{,}306$.')),
      N(L('Event 3', 'Olay 3'), L('Probability that two cards from a deck form a pair? (Fraction.)', 'Desteden iki kartın çift oluşturma olasılığı? (Kesir.)'), '1/17', L('The second card must match: 3 of the 51 left.', 'İkinci kart eşleşmeli: kalan 51’in 3’ü.'), L('$3/51 = 1/17 \\approx 0.059$.', '$3/51 = 1/17 \\approx 0{,}059$.')),
      C(L('Order', 'Sıra'), L('Most to least likely?', 'En olasıdan en aza?'), [L('six in 2 rolls > sum 7 > pair', '2 atışta altı > toplam 7 > çift'), L('sum 7 > six in 2 rolls > pair', 'toplam 7 > 2 atışta altı > çift'), L('pair > sum 7 > six in 2 rolls', 'çift > toplam 7 > 2 atışta altı')], 0, L('0.306, 0.167, 0.059.', '0,306, 0,167, 0,059.'), L('In the game you rarely need all three exactly — buckets (≈1/3, ≈1/6, ≈1/17) are enough unless two are close.', 'Oyunda üçünü de kesin hesaplamanız nadiren gerekir — iki tanesi yakın değilse kovalar (≈1/3, ≈1/6, ≈1/17) yeterlidir.')),
    ],
  },
  {
    id: 'seq', game: 'seq', minutes: 4,
    title: L('Number sequences', 'Sayı dizileri'),
    steps: [
      N(L('Differences', 'Farklar'), L('3, 7, 13, 21, 31, ?', '3, 7, 13, 21, 31, ?'), 43, L('Differences: 4, 6, 8, 10, …', 'Farklar: 4, 6, 8, 10, …'), L('Next difference 12: $31 + 12 = 43$.', 'Sonraki fark 12: $31 + 12 = 43$.')),
      N(L('Multiply and add', 'Çarp ve ekle'), L('2, 5, 11, 23, 47, ?', '2, 5, 11, 23, 47, ?'), 95, L('Each term is about double the previous.', 'Her terim öncekinin yaklaşık iki katı.'), L('$\\times 2 + 1$: $47 \\times 2 + 1 = 95$.', '$\\times 2 + 1$: $47 \\times 2 + 1 = 95$.')),
      N(L('Two sequences', 'İki dizi'), L('1, 10, 3, 20, 5, 30, ?', '1, 10, 3, 20, 5, 30, ?'), 7, L('Look at positions 1, 3, 5, … separately.', '1, 3, 5, … sıraları ayrı inceleyin.'), L('Odd positions 1, 3, 5 → 7; even positions 10, 20, 30.', 'Tek sıralar 1, 3, 5 → 7; çift sıralar 10, 20, 30.')),
      N(L('Known sets', 'Bilinen kümeler'), L('3, 6, 11, 20, 37, ?', '3, 6, 11, 20, 37, ?'), 70, L('Subtract the powers of two 2, 4, 8, 16, 32.', '2’nin kuvvetlerini çıkarın: 2, 4, 8, 16, 32.'), L('$2^n + n$: $64 + 6 = 70$.', '$2^n + n$: $64 + 6 = 70$.')),
    ],
  },
];

export const INTUITION: Record<string, Idea[]> = {
  basics: [
    { title: L('A currency booth', 'Bir döviz bürosu'), body: L('Think of an exchange booth: it shows a buy rate and a sell rate and earns the difference on every customer. A market maker is that booth. The risk is that the price moves while you hold what you bought.', 'Bir döviz bürosunu düşünün: bir alış, bir satış kuru gösterir ve her müşteride aradaki farkı kazanır. Piyasa yapıcı o bürodur. Risk, elinizdekini tutarken fiyatın hareket etmesidir.') },
    { title: L('Why a spread at all?', 'Neden spread var?'), body: L('The spread is your payment for not knowing. Know little → quote wide, or anyone who knows more will pick you off. Too wide → nobody trades and you earn nothing. Good market makers live between the two.', 'Spread, bilmemenizin karşılığıdır. Az biliyorsanız geniş kote edin; yoksa sizden çok bilen herkes sizi avlar. Çok genişse kimse işlem yapmaz ve hiçbir şey kazanmazsınız. İyi piyasa yapıcılar ikisinin arasında yaşar.') },
    { title: L('What the interviewer is really testing', 'Mülakatçı aslında neyi ölçüyor'), body: L('Not whether you guess the answer. They watch whether you think in expected values, update quickly and consistently when new information arrives, keep your risk under control, and stay calm when you lose a trade.', 'Cevabı tahmin edip etmediğinizi değil. Beklenen değerle düşünüp düşünmediğinize, yeni bilgi gelince hızlı ve tutarlı güncelleyip güncellemediğinize, riskinizi kontrol edip etmediğinize ve bir işlem kaybedince sakin kalıp kalmadığınıza bakarlar.') },
  ],
  reveal: [
    { title: L('A forecast that sharpens', 'Netleşen bir tahmin'), body: L('Like a weather forecast that gets better as the day approaches: each revealed card replaces a guess with a fact. Your price should walk toward the final answer and your spread should shrink round after round.', 'Gün yaklaştıkça iyileşen bir hava tahmini gibi: açılan her kart bir tahmini bir gerçekle değiştirir. Fiyatınız nihai cevaba doğru yürümeli, spread’iniz tur tur daralmalı.') },
    { title: L('“Why do they want to trade?”', '“Neden işlem yapmak istiyorlar?”'), body: L('People trade with you when they think you are wrong. If someone buys eagerly, ask what they might know. That is adverse selection: your fills are worst exactly when the other side is informed. Respect it by moving your price after you are hit.', 'İnsanlar sizinle, yanıldığınızı düşündüklerinde işlem yapar. Biri hevesle alıyorsa ne biliyor olabileceğini sorun. Bu ters seçimdir: karşı taraf bilgili olduğunda işlemleriniz tam da en kötü hâlini alır. İşlem geldikten sonra fiyatınızı oynatarak buna saygı gösterin.') },
    { title: L('Sums vs products', 'Toplam ve çarpım'), body: L('In a sum each card adds its own value. In a product one number multiplies the other, so a single high die can move the price by a lot. Products need wider markets and faster updates.', 'Toplamda her kart kendi değerini ekler. Çarpımda bir sayı diğerini çarpar; tek bir yüksek zar fiyatı çok oynatabilir. Çarpımlar daha geniş piyasa ve daha hızlı güncelleme ister.') },
  ],
  table: [
    { title: L('A poker table where prices show the cards', 'Fiyatların kartları gösterdiği bir poker masası'), body: L('Every bot’s price is a confession: a high quote means a high card. You are not just trading — you are reading the table.', 'Her botun fiyatı bir itiraftır: yüksek kota yüksek kart demektir. Sadece işlem yapmıyorsunuz — masayı okuyorsunuz.') },
    { title: L('Information adds up', 'Bilgi birikir'), body: L('Each bot knows one card. If you read all of them, you know every private card — more than any single player. That is why markets aggregate information, and it is your edge here.', 'Her bot bir kart bilir. Hepsini okursanız tüm kapalı kartları bilirsiniz — tek bir oyuncunun bildiğinden fazlasını. Piyasaların bilgiyi bir araya getirmesinin nedeni budur ve buradaki avantajınız da budur.') },
    { title: L('Noise and bluffing', 'Gürültü ve blöf'), body: L('At higher levels bots shade their quotes. One quote is then a range, not a card. Trust a reading more when the same bot gives the same picture round after round.', 'Üst seviyelerde botlar kotalarını kaydırır. Tek kota bir kart değil aralık olur. Aynı bot tur tur aynı resmi verdiğinde okumaya daha çok güvenin.') },
  ],
  live: [
    { title: L('Already happened + still to come', 'Olan + olacak'), body: L('Final total = points already scored (certain) + points still to come (uncertain). As the game goes on, more of the total is certain, so your market tightens.', 'Nihai toplam = atılmış sayılar (kesin) + gelecek sayılar (belirsiz). Maç ilerledikçe toplamın daha büyük kısmı kesinleşir, piyasanız daralır.') },
    { title: L('Don’t chase a hot start', 'Sıcak başlangıcın peşinden gitmeyin'), body: L('A team that scores a lot in one quarter may simply have been lucky. Move your view only part of the way toward what you saw — regression to the mean. The more you have seen, the further you move.', 'Bir çeyrekte çok sayı atan takım sadece şanslı olmuş olabilir. Görüşünüzü gördüğünüze doğru yolun yalnızca bir kısmı kadar taşıyın — ortalamaya dönüş. Ne kadar çok görürseniz o kadar ileri gidin.') },
  ],
  match: [
    { title: L('Both teams matter together', 'İki takım birlikte önemli'), body: L('In a product, if one team is stuck on 0 late in the game, the product stays near 0 however many the other scores. A goal for the team that is behind moves the price far more than one for the team that is ahead.', 'Çarpımda bir takım oyunun sonlarında 0’da takılıysa, diğeri ne kadar atarsa atsın çarpım 0’a yakın kalır. Geride olan takımın golü fiyatı öndekinin golünden çok daha fazla oynatır.') },
    { title: L('Side bets are separate decisions', 'Yan bahisler ayrı kararlardır'), body: L('A side bet is worth taking only when probability × (odds + 1) > 1. It has nothing to do with your view on the main market.', 'Yan bahis yalnızca olasılık × (oran + 1) > 1 olduğunda alınmaya değer. Ana piyasadaki görüşünüzle ilgisi yoktur.') },
  ],
  kelly: [
    { title: L('Odds are a price for probability', 'Oran, olasılığın fiyatıdır'), body: L('3 to 1 means the bookmaker prices the event at 1/4. Betting is buying that price: worth it only if your probability is higher — exactly like buying below fair value.', '3’e 1, bahisçinin olayı 1/4’ten fiyatladığı demektir. Bahis yapmak o fiyattan almaktır: yalnızca sizin olasılığınız daha yüksekse değer — adil değerin altından almak gibi.') },
    { title: L('An edge is not enough — size matters', 'Avantaj yetmez — miktar önemli'), body: L('Stake everything on a 60% coin and one loss ends the game. Stake 1% and you waste the edge. Kelly is the size that grows your bankroll fastest in the long run; betting more than about twice Kelly grows it slower than not betting at all.', '%60’lık bir paraya her şeyi yatırırsanız tek kayıp oyunu bitirir. %1 yatırırsanız avantajı harcarsınız. Kelly, kasanızı uzun vadede en hızlı büyüten miktardır; Kelly’nin yaklaşık iki katından fazlası hiç oynamamaktan daha yavaş büyütür.') },
  ],
  nextcard: [
    { title: L('Stale prices are free money', 'Bayat fiyat bedava paradır'), body: L('The house prices with old information (a fresh deck); you use the current deck. Your edge appears exactly when the deck has become lopsided — after many high or many low cards have gone.', 'Kasa eski bilgiyle (yeni deste) fiyatlar; siz güncel desteyi kullanırsınız. Avantajınız tam da deste dengesizleştiğinde — çok sayıda büyük ya da küçük kart çıktıktan sonra — ortaya çıkar.') },
    { title: L('Patience', 'Sabır'), body: L('Middle cards rarely carry edge on either side, and with a house margin most bets are slightly negative. Passing is a decision too; bet big only when the count says so.', 'Ortadaki kartların iki tarafında da nadiren avantaj vardır ve kasa marjıyla çoğu bahis hafif negatiftir. Pas geçmek de bir karardır; yalnızca sayım söylediğinde büyük oynayın.') },
  ],
  etf: [
    { title: L('Same fruit, two prices', 'Aynı meyve, iki fiyat'), body: L('A fruit basket sold whole, and the same fruit sold separately. If the basket is dearer than the fruit plus the cost of packing it, buy the fruit, pack it and sell the basket. Creating and redeeming ETF shares is the packing and unpacking.', 'Bütün satılan bir meyve sepeti ve aynı meyvelerin tek tek satışı. Sepet, meyveler artı paketleme maliyetinden pahalıysa meyveleri alın, paketleyin ve sepeti satın. ETF yaratma ve itfa, paketleme ve paket açmadır.') },
    { title: L('Costs make a band', 'Maliyetler bir bant oluşturur'), body: L('Spreads and fees create a zone around fair value where nothing can be done. Free money only exists outside that band — that is why ETFs usually trade close to their baskets.', 'Spread’ler ve ücretler adil değer etrafında hiçbir şey yapılamayan bir bölge oluşturur. Bedava para yalnızca bu bandın dışında vardır — ETF’lerin genelde sepetlerine yakın işlem görmesinin nedeni budur.') },
  ],
  rank3: [
    { title: L('Rank, don’t compute', 'Hesaplama, sırala'), body: L('Ranking needs only rough sizes: about a half, a sixth, a twentieth. Spend precise effort only on the pair that is close — the same triage a trader does under time pressure.', 'Sıralamak için kaba büyüklükler yeter: yaklaşık yarım, altıda bir, yirmide bir. Kesin çabayı yalnızca yakın olan çifte harcayın — bir trader’ın zaman baskısı altında yaptığı önceliklendirme gibi.') },
    { title: L('“At least one” = 1 − “none”', '“En az bir” = 1 − “hiç”'), body: L('Most “at least one” events are easiest through the complement: $1 - (5/6)^n$ for a six in n rolls.', '“En az bir” olaylarının çoğu tümleyenle en kolaydır: n atışta altı için $1 - (5/6)^n$.') },
  ],
  seq: [
    { title: L('Every sequence is a small machine', 'Her dizi küçük bir makinedir'), body: L('Something turns each term into the next. Try the simplest machines first — add, multiply — then combinations, then two machines taking turns. The test measures a calm, structured search, not genius.', 'Bir şey her terimi bir sonrakine çevirir. Önce en basit makineleri deneyin — topla, çarp — sonra birleşimleri, sonra sırayla çalışan iki makineyi. Test dahiliği değil, sakin ve düzenli bir aramayı ölçer.') },
    { title: L('Check every term', 'Her terimi kontrol edin'), body: L('A rule that only fits the last few terms is a trap. Before answering, run your rule from the first term.', 'Yalnızca son birkaç terime uyan kural bir tuzaktır. Cevaplamadan önce kuralınızı ilk terimden çalıştırın.') },
  ],
};

export const lessonFor = (game: string) => LESSONS.find((l) => l.game === game) ?? null;

export const GLOSSARY: { term: string; tr: string; def: LT }[] = [
  { term: 'Bid', tr: 'Alış', def: L('The price at which you are willing to buy.', 'Almaya razı olduğunuz fiyat.') },
  { term: 'Ask / Offer', tr: 'Satış', def: L('The price at which you are willing to sell.', 'Satmaya razı olduğunuz fiyat.') },
  { term: 'Market (two-way price)', tr: 'Piyasa (iki yönlü fiyat)', def: L('A bid and an ask together, e.g. “20 at 24”.', 'Alış ve satış birlikte, ör. “20’ye 24”.') },
  { term: 'Spread', tr: 'Spread (makas)', def: L('Ask minus bid; how wide your market is.', 'Satış eksi alış; piyasanızın genişliği.') },
  { term: 'Mid', tr: 'Orta fiyat', def: L('Halfway between bid and ask.', 'Alış ile satışın tam ortası.') },
  { term: 'Hit the bid', tr: 'Alışa satmak', def: L('Sell to someone at their bid.', 'Birine alış fiyatından satmak.') },
  { term: 'Lift the offer', tr: 'Satıştan almak', def: L('Buy from someone at their ask.', 'Birinden satış fiyatından almak.') },
  { term: 'Long / Short', tr: 'Uzun / Kısa (açık)', def: L('Long: you own it (bought more than sold). Short: you owe it (sold more than bought).', 'Uzun: sahipsiniz (sattığınızdan çok aldınız). Kısa: borçlusunuz (aldığınızdan çok sattınız).') },
  { term: 'Position / Inventory', tr: 'Pozisyon / Envanter', def: L('Net amount you hold: + long, − short.', 'Net tuttuğunuz miktar: + uzun, − kısa.') },
  { term: 'Position limit', tr: 'Pozisyon limiti', def: L('The most you may be long or short at once.', 'Aynı anda en fazla ne kadar uzun veya kısa olabileceğiniz.') },
  { term: 'Settlement', tr: 'Uzlaşma', def: L('The final value everything is paid out at.', 'Her şeyin ödendiği nihai değer.') },
  { term: 'P&L', tr: 'K/Z (kâr/zarar)', def: L('Profit and loss.', 'Kâr ve zarar.') },
  { term: 'Expected value (EV)', tr: 'Beklenen değer (BD)', def: L('Probability-weighted average outcome; your fair value.', 'Olasılık ağırlıklı ortalama sonuç; adil değeriniz.') },
  { term: 'Fair value', tr: 'Adil değer', def: L('Your best estimate of the settlement given what you know.', 'Bildiklerinize göre uzlaşmanın en iyi tahmini.') },
  { term: 'Edge', tr: 'Avantaj', def: L('Expected profit of a trade at the moment you make it: (fair − price) × size.', 'Bir işlemin yapıldığı andaki beklenen kârı: (adil − fiyat) × miktar.') },
  { term: 'Skew', tr: 'Kaydırma', def: L('Shifting both quotes up or down to manage inventory.', 'Envanteri yönetmek için iki kotayı birlikte yukarı veya aşağı kaydırmak.') },
  { term: 'Adverse selection', tr: 'Ters seçim', def: L('Being traded with mostly when you are wrong, because the other side knows more.', 'Karşı taraf daha çok bildiği için çoğunlukla yanıldığınızda işlem almak.') },
  { term: 'Informed flow', tr: 'Bilgili akış', def: L('Counterparties who know something you do not.', 'Sizin bilmediğiniz bir şeyi bilen karşı taraflar.') },
  { term: 'Odds “b to 1”', tr: 'Oran “b’ye 1”', def: L('A winning stake s pays s × b profit.', 'Kazanan s bahis s × b kâr öder.') },
  { term: 'Kelly criterion', tr: 'Kelly kriteri', def: L('Stake $f^* = (bp - q)/b$ of the bankroll to maximise long-run growth.', 'Uzun vadeli büyümeyi en çoklamak için kasanın $f^* = (bp - q)/b$ kadarını yatırmak.') },
  { term: 'Creation / Redemption', tr: 'Yaratma / İtfa', def: L('Swapping a basket of shares for ETF shares, or ETF shares for the basket.', 'Bir hisse sepetini ETF payıyla ya da ETF payını sepetle değiştirmek.') },
  { term: 'Posterior', tr: 'Sonsal', def: L('Your updated belief after seeing data (prior + evidence).', 'Veriyi gördükten sonra güncellenmiş inancınız (önsel + kanıt).') },
];
