import { L } from '../../../i18n';
import type { GameInfo } from '../../components/GameExplainer';

export const FLOOR_INFO: Record<string, GameInfo> = {
  reveal: {
    what: L('Hidden cards and dice make up a settlement value; one item is turned over after each round. As a market maker you show a bid and an ask and a counterparty may trade on it; as a taker you decide whether to buy, sell or pass a counterparty’s market. Part of the flow is informed: it has seen the next item.', 'Gizli kartlar ve zarlar bir uzlaşma değeri oluşturur; her turdan sonra bir öğe açılır. Piyasa yapıcı olarak alış ve satış gösterirsiniz, karşı taraf buna işlem yapabilir; alıcı olarak karşı tarafın piyasasında almak, satmak ya da pas geçmek arasında karar verirsiniz. Akışın bir kısmı bilgilidir: sıradaki öğeyi görmüştür.'),
    goal: L('Positive edge: quote around the exact expected value with a spread that respects the uncertainty, and take only mispriced markets.', 'Pozitif avantaj: kesin beklenen değer etrafında, belirsizliğe uygun spread ile kote edin; yalnızca yanlış fiyatlı piyasalarda işlem yapın.'),
    steps: [
      L('Compute the expectation: known items + (unknown count) × (mean of what can still come).', 'Beklentiyi hesaplayın: bilinenler + (bilinmeyen sayısı) × (hâlâ gelebileceklerin ortalaması).'),
      L('Set the spread from the remaining uncertainty and stay under the maximum.', 'Spread’i kalan belirsizliğe göre ayarlayın ve maksimumun altında kalın.'),
      L('Shade quotes against your inventory; as taker, trade only when the price is outside your fair value.', 'Kotaları envanterinize göre kaydırın; alıcıyken yalnızca fiyat adil değerinizin dışındaysa işlem yapın.'),
    ],
    scoring: [L('P&L is split into edge (expected value of each trade when made) and luck. The level moves on edge and pricing accuracy, not on luck.', 'K/Z, avantaj (her işlemin yapıldığı andaki beklenen değeri) ve şans olarak ayrılır. Seviye şansa değil, avantaj ve fiyatlama doğruluğuna göre değişir.')],
    levels: [L('10 levels: card sums → dice products → dice + cards, red cards negative, more informed flow and tighter spreads.', '10 seviye: kart toplamları → zar çarpımları → zar + kart, kırmızı kartlar eksi, daha bilgili akış ve daha dar spread.')],
  },
  table: {
    what: L('You and several bots each hold one private card; community cards are turned over one per round. The market settles on the sum of every card. Bots quote around their own expectation, so each quote leaks the bot’s card. Take their markets and post your own.', 'Siz ve birkaç bot birer kapalı kart tutarsınız; ortak kartlar her tur bir tane açılır. Piyasa tüm kartların toplamından uzlaşır. Botlar kendi beklentileri etrafında kote eder; her kota botun kartını ele verir. Onların piyasalarında işlem yapın ve kendi piyasanızı gösterin.'),
    goal: L('Read the table: infer each bot’s card from its quote, compute the expectation with that information, and trade against the bots that are mispriced relative to it.', 'Masayı okuyun: her botun kartını kotasından çıkarın, bu bilgiyle beklentiyi hesaplayın ve buna göre yanlış fiyatlı botlarla işlem yapın.'),
    steps: [
      L('A bot’s mid ≈ its card + revealed cards + unknown cards × average of the rest. Solve for its card.', 'Botun ortası ≈ kartı + açılan kartlar + bilinmeyen kartlar × kalanların ortalaması. Kartını çözün.'),
      L('Add up what you now know and value the unknown community cards at the remaining average.', 'Bildiklerinizi toplayın ve bilinmeyen ortak kartları kalan ortalamadan değerleyin.'),
      L('Buy from bots whose ask is below that value, sell to bots whose bid is above it.', 'Satışı bu değerin altındaki botlardan alın, alışı bu değerin üstündeki botlara satın.'),
    ],
    scoring: [L('Trades are valued against the expectation with every private card known (what a perfect reader would know). Noise at higher levels makes the reading approximate.', 'İşlemler, tüm kapalı kartlar bilinseydi oluşacak beklentiye göre değerlenir (mükemmel okuyucunun bileceği). Üst seviyelerdeki gürültü okumayı yaklaşık yapar.')],
    levels: [L('8 levels: more bots, more community cards, narrower quotes, bots that bluff.', '8 seviye: daha çok bot, daha çok ortak kart, daha dar kotalar, blöf yapan botlar.')],
  },
  kelly: {
    what: L('Each round offers odds on an event whose probability you can compute exactly (dice, coins, cards, urns, birthdays). Decide the side and how much of your bankroll to stake. A “shadow” bettor who always stakes the exact Kelly fraction plays the same outcomes beside you.', 'Her tur, olasılığını kesin hesaplayabileceğiniz bir olaya oran verilir (zar, yazı-tura, kart, torba, doğum günü). Tarafı ve kasanın ne kadarını yatıracağınızı seçin. Her zaman tam Kelly oranı yatıran bir “gölge” bahisçi aynı sonuçlarla yanınızda oynar.'),
    goal: L('Pass negative-edge bets and size positive-edge bets near the Kelly fraction.', 'Negatif avantajlı bahisleri geçin, pozitif avantajlıları Kelly oranına yakın boyutlandırın.'),
    steps: [L('Compute p exactly.', 'p’yi kesin hesaplayın.'), L('Edge per unit: $p(b+1) - 1$. Negative → pass.', 'Birim avantaj: $p(b+1) - 1$. Negatifse → pas.'), L('Stake $f^* = (bp - q)/b$ of the bankroll.', 'Kasanın $f^* = (bp - q)/b$ kadarını yatırın.')],
    scoring: [L('Sizing score: 100% at Kelly, 0% at zero or at twice Kelly (where expected log growth falls to about zero). Side score: right side or a correct pass.', 'Miktar puanı: Kelly’de %100, sıfırda veya Kelly’nin iki katında %0 (beklenen log büyümenin ~0’a düştüğü yer). Taraf puanı: doğru taraf veya doğru pas.')],
  },
  nextcard: {
    what: L('A card is face up; bet whether the next card is higher or lower. The house prices as if the deck were fresh and ignores the cards already shown — counting them is your edge. Ties lose.', 'Bir kart açık; sonraki kartın büyük mü küçük mü olacağına bahis yapın. Kasa deste yeniymiş gibi fiyatlar ve açılmış kartları görmezden gelir — onları saymak sizin avantajınızdır. Eşitlik kaybeder.'),
    goal: L('Bet the side with positive expected value given the remaining deck; pass when neither side has it.', 'Kalan desteye göre beklenen değeri pozitif olan tarafa oynayın; iki tarafta da yoksa pas geçin.'),
    steps: [L('Count how many remaining cards are above and below the current card.', 'Kalan kartlardan kaçının mevcut karttan büyük ve küçük olduğunu sayın.'), L('EV per unit = P(win) × (odds + 1) − 1.', 'Birim BD = P(kazanç) × (oran + 1) − 1.'), L('Bet more when the edge is larger.', 'Avantaj büyüdükçe daha çok oynayın.')],
    scoring: [L('Decision score: share of rounds where you took the best positive-EV side, or passed when there was none.', 'Karar puanı: en iyi pozitif BD’li tarafı aldığınız ya da hiç yokken pas geçtiğiniz turların oranı.')],
  },
  etf: {
    what: L('An ETF trades at a bid and an ask while its basket of shares trades at its own bids and asks. An authorised participant can create ETF shares (deliver the basket + cash, pay a fee) or redeem them (deliver ETF shares, receive the basket + cash, pay a fee). Find the arbitrage and its exact profit per creation unit.', 'Bir ETF alış-satış fiyatıyla işlem görürken sepetindeki hisseler kendi alış-satışlarıyla işlem görür. Yetkili katılımcı ETF payı yaratabilir (sepet + nakit teslim eder, ücret öder) veya itfa edebilir (ETF payı teslim eder, sepet + nakit alır, ücret öder). Arbitrajı ve yaratma birimi başına kesin kârını bulun.'),
    goal: L('Choose create, redeem or no arbitrage, and compute the profit to the kuruş.', 'Yaratma, itfa veya arbitraj yok seçin ve kârı kuruşuna kadar hesaplayın.'),
    steps: [L('Create: unit × ETF bid − (basket at asks + cash + fee).', 'Yaratma: birim × ETF alış − (sepet satıştan + nakit + ücret).'), L('Redeem: basket at bids + cash − fee − unit × ETF ask.', 'İtfa: sepet alıştan + nakit − ücret − birim × ETF satış.'), L('At most one can be positive.', 'En fazla biri pozitif olabilir.')],
    scoring: [L('A case is right when the direction and the amount are both exact.', 'Yön ve tutar ikisi de tam doğruysa vaka doğrudur.')],
  },
  live: {
    what: L('A simulated basketball-style game. You make a market on the final combined score before tip-off and after quarters 1–3; a counterparty trades against you, sometimes knowing how the next quarter will go. At higher levels the teams’ scoring rates are unknown and must be learned from the score.', 'Simüle edilmiş basketbol benzeri bir maç. Maç öncesi ve 1–3. çeyreklerden sonra nihai toplam skora piyasa yaparsınız; karşı taraf size işlem yapar, bazen sonraki çeyreğin nasıl geçeceğini bilerek. Üst seviyelerde takımların skor oranları bilinmez, skordan öğrenilmelidir.'),
    goal: L('Quote around score so far + remaining possessions × expected points per possession, with a spread that shrinks as the game goes on.', 'Şimdiye kadarki skor + kalan hücum × hücum başına beklenen sayı etrafında, maç ilerledikçe daralan bir spread ile kote edin.'),
    steps: [L('Known rate: fair = score + remaining possessions × rate.', 'Bilinen oran: adil = skor + kalan hücum × oran.'), L('Unknown rate: shrink the observed rate toward the prior (posterior mean).', 'Bilinmeyen oran: gözlenen oranı önsele doğru çekin (sonsal ortalama).'), L('Uncertainty falls with the possessions left — narrow the spread.', 'Belirsizlik kalan hücumla azalır — spread’i daraltın.')],
    scoring: [L('Edge, mid error in σ and P&L, as in the other market games.', 'Diğer piyasa oyunlarındaki gibi avantaj, σ cinsinden orta hatası ve K/Z.')],
  },
  match: {
    what: L('Two teams score goals period by period. You make a market on Reds’ goals × Blues’ goals before every period; a counterparty trades against you, sometimes knowing how the next period will go. Each period also offers a one-shot side bet on that period.', 'İki takım dönem dönem gol atar. Her dönemden önce Kırmızıların golleri × Mavilerin golleri üzerine piyasa yaparsınız; karşı taraf, bazen sonraki dönemin nasıl geçeceğini bilerek, size işlem yapar. Her dönem ayrıca o döneme dair tek seferlik bir yan bahis sunar.'),
    goal: L('Quote around the expected product, widen for uncertainty, and take only side bets with positive expected value.', 'Beklenen çarpım etrafında kote edin, belirsizliğe göre genişletin ve yalnızca pozitif beklenen değerli yan bahisleri alın.'),
    steps: [L('Expected goals per team = goals so far + periods left × rate.', 'Takım başına beklenen gol = şimdiye kadarki goller + kalan dönem × oran.'), L('Fair value = product of the two expectations (teams are independent).', 'Adil değer = iki beklentinin çarpımı (takımlar bağımsız).'), L('Side bet: take it only if $p \times (b + 1) > 1$.', 'Yan bahis: yalnızca $p \times (b + 1) > 1$ ise alın.')],
    scoring: [L('Market-making P&L and side-bet P&L, each with its edge (expected value when taken).', 'Piyasa yapıcılık K/Z ve yan bahis K/Z, her biri avantajıyla (alındığı andaki beklenen değer).')],
    levels: [L('4 levels: equal known rates → different rates → unknown rates learned from the goals (Gamma–Poisson) → more periods and informed flow.', '4 seviye: eşit bilinen oranlar → farklı oranlar → gollerden öğrenilen bilinmeyen oranlar (Gamma–Poisson) → daha çok dönem ve bilgili akış.')],
  },
  rank3: {
    what: L('Three outcomes; order them from most to least likely. Every probability is exact; higher levels bring closer calls.', 'Üç sonuç; en olasıdan en aza sıralayın. Her olasılık kesindir; üst seviyeler daha yakın olasılıklar getirir.'),
    goal: L('Order all three correctly within the time.', 'Süre içinde üçünü de doğru sıralayın.'),
    steps: [L('Estimate each probability quickly (complements, counting, symmetry).', 'Her olasılığı hızlıca tahmin edin (tümleyen, sayma, simetri).'), L('Compute exactly only the close pair.', 'Yalnızca yakın çifti kesin hesaplayın.')],
    scoring: [L('A question is right when the full order is right; feedback shows how many of the three pairs were in order.', 'Tam sıra doğruysa soru doğrudur; geri bildirim üç çiftten kaçının doğru sırada olduğunu gösterir.')],
  },
  seq: {
    what: L('Number sequences from 24 rule families — arithmetic, geometric, polynomial, interleaved, recursive, primes, digit sums, fractions and more — with next-term and missing-term questions. Every question is checked so that no simpler rule fits the shown terms with a different answer.', '24 kural ailesinden sayı dizileri — aritmetik, geometrik, polinom, iç içe, özyinelemeli, asal, rakam toplamı, kesir ve dahası — sonraki terim ve eksik terim sorularıyla. Her soru, gösterilen terimlere farklı cevapla uyan daha basit bir kural olmayacak şekilde kontrol edilir.'),
    goal: L('Find the rule and the term quickly.', 'Kuralı ve terimi hızlıca bulun.'),
    steps: [L('First differences; then second differences; then ratios.', 'Önce birinci farklar; sonra ikinci farklar; sonra oranlar.'), L('Check odd and even positions separately.', 'Tek ve çift sıraları ayrı kontrol edin.'), L('Look for squares, cubes, primes, powers of two and recursions.', 'Kareler, küpler, asallar, 2’nin kuvvetleri ve özyinelemelere bakın.')],
    scoring: [L('Practice adapts the level automatically; tests ramp from easy to hard and report accuracy and time per question by family.', 'Pratik seviyeyi otomatik uyarlar; testler kolaydan zora ilerler ve aileye göre doğruluk ile soru başına süreyi raporlar.')],
  },
};
