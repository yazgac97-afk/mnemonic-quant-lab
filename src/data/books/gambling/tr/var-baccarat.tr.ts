/**
 * Turkish versions of the baccarat "variations" lessons in ../bollmanVar.ts (same ids, numbers and formulas).
 * KA = kasa avantajı (HA). "Kitap notu" lines are the app's own checks, as in the English lessons.
 */
import type { GLessonTr } from './bollman.tr';

export const VAR_BACCARAT_TR: Record<string, GLessonTr> = {
  'v4-2': {
    title: '4.2 Bakarada kart sayma — mümkün, ama işe yaramaz',
    md: String.raw`Kartlar geri konmaz, bu yüzden bakara elleri blackjack'teki gibi bağımlıdır. İki soru: bir sayım **kurabilir** misin ve **işe yarar** bir avantaj verir mi?

### Sayım kurmak kolay
- **Uç bir durum.** Sonraki altı kartın hepsi 7 olsaydı iki el de 4 olur, ikisi de çeker ve 1'de berabere kalırdı: kesin bir Tie bahsi.
  - 8 desteli bir ayakkabının herhangi bir yerinde art arda altı 7 olasılığı: onları tek bir bloğa yapıştır (411 "kart"). $P = \binom{32}{6}\,6!\,\frac{411!}{416!} \approx \frac{1}{18600}$.
  - Bollman bir satırda $\binom{32}{6}$'yı 906.912 yazar; doğrusu 906.192.
- **Player sayımı:** A 0, 2 −1, 3 −1, 4 −2, 5 −2, 6 +1, 7 +2, 8 +2, 9 +1, T 0.
  - Ayakkabıda kalan küçük kartlar 0–5'te çeken Player'a yarar.
  - Akan sayımı tut ve kalan desteye bölerek gerçek sayımı bul. Pozitif Player için iyi demektir.
- **Banker sayımı:** A 0, 2 +1, 3 +1, 4 +1, 5 +2, 6 −1, 7 −2, 8 −1, 9 −1, T 0.
  - Kalan yüksek kartlar Banker'a yarar; o zaman daha sık durur.
  - İki sayım birbirinin aynası değildir: 4'ler Player'a Banker'a yaradıklarından fazla zarar verir, 8'ler Player'a Banker'a zarar verdiklerinden fazla yarar.
- **Birleşik sayım (bölmesiz):** A +1, 2 +1, 3 +1, 4 +2, 5 −1, 6 −2, 7 −1, 8 −1, 9 0, T 0. +15 ya da altında Banker'a, +16 ya da üstünde Player'a oyna. Yalnızca hangi tarafın *daha iyi* olduğunu söyler, avantajın olup olmadığını değil.
- **Tie sayımı:** her tek kart için +1. +160'ta 8 destenin 160 tek kartının hepsi gitmiştir, yalnızca çift toplamlar kalır ve Tie bahsinin **%62** oyuncu avantajı vardır.

### Çözümlü bir ayakkabı (Örnek 4.9)
| El | Kartlar | Sonuç | Player / Banker / Birleşik / Tie sayımı |
|---|---|---|---|
| 1 | P 8♡K♣, B 10♢8♠ | 8'de berabere | +4 / −2 / −2 / 0 |
| 2 | P 10♠7♢, B A♣10♣ +6♡ | 7'de berabere | +7 / −5 / −4 / 2 |
| 3 | P 9♡5♣, B J♡8♠ | Banker natural | +8 / −5 / −6 / 4 |
| 4 | P 10♡A♠ +8♠, B 6♡7♡ | Player 9–3 | +12 / −9 / −7 / 6 |

- Gerçek sayımlar ±1 civarında kalır: sayımlar çok yavaş hareket eder ve avantaj ancak ayakkabının sonuna doğru görünür.
- Tek kartları tüketmek en az 27 el sürer.

### Neden kazandırmaz
- Kullanılacak oyuncu kararı yok (double, split ya da durma yok). Eller patlamaz, yani "krupiyenin patlamasına izin ver" diye bir şey yok. Natural yalnızca eşit para öder. Ve kurallar neredeyse simetrik, dolayısıyla hemen hiçbir kart bir tarafı belirgin biçimde kayırmaz.
- Thorp: bakara için "pratik bir kart sayma sistemi mümkün değil".
- **Simülasyon (100 milyon ayakkabı):**
  - +30 ya da üstü gerçek sayımda Player sayımı **%0.33** oyuncu avantajı verir; yaklaşık 1786 elde bir. Yalnızca o zaman \$1000 oynamak ayakkabı başına yaklaşık 15 sent eder.
  - Banker sayımı +30'un üstünde bile (5542 elde bir) kasaya **%0.19** bırakır.
  - Birleşik sayımla herhangi bir avantaj için +235 (Player) ya da −200 (Banker) gerekir.
- **Tie sayımı:** 350 karttan sonra 160 tek kartın hepsinin çıkmış olma olasılığı $\binom{256}{190}/\binom{416}{350} \approx 2.8\times10^{-16}$. Büyük Patlama'dan beri her gün bir ayakkabı dağıtsan bunu yaklaşık %0.1 olasılıkla görürdün.
- Son 14 kartın hepsinin çift olması bile (kesme kartı genelde sondan 14'tedir) yalnızca $\binom{256}{14}/\binom{416}{14} \approx \frac{1}{1031}$'dir.
- Kumarhaneler skor kartı ve iki renkli kalem dağıtır, çünkü oyuncuların çizdiği "desenlerin" tahmin değeri yoktur. Yan bahisler başka bir konudur (4.4).`,
  },
  'v4-3': {
    title: '4.3 Bakara varyasyonları — komisyonsuz, 3 kartlık, 7 Up, Scarney, Great 8, kart salonları',
    md: String.raw`### Komisyonsuz bakara
%5 komisyon olmadan Banker bahsi oyuncu lehine olurdu. Komisyonu toplamak da yavaştır, bu yüzden birçok oyun bunun yerine bir kuralı değiştirir.
- **EZ Baccarat / Dai Bacc:** **3 kartlık 7** ile Banker kazancı berabere sayılır ("Dragon 7").
  - Bollman Banker 3 kartlık 7'yi .0335 tahmin eder ve Player'da üç kartta 7, 8 ya da 9 ya da iki kartta 7 (.2112) yoksa kazandığını söyler. Kazanma şansını .0070 basar.
  - **Kitap notu:** $.0335 \times (1 - .2112) = .0264$'tür, .0070 değil. Bu uygulamanın motorundaki kesin 8 deste değeri **.0225**'tir ve EZ Banker avantajını **%1.02** yapar.
- **Nepal Baccarat** (Marina Bay Sands): kazanan Banker **6**, 20'ye 19 yerine 2'ye 1 öder. 6 ile Banker kazancı zamanın .0539'unda olur.
  - Bollman bunun %2.43 eklediğini söyler ve net %1.07 verir.
  - **Kitap notu:** komisyon olmadan Banker bahsi %1.24 *oyuncu* avantajıyla başlar ve bir 6'yı 1'e 1'den ½'ye indirmek $0.5 \times .0539 = \%2.69$'a mal olur. Bu **%1.46** verir; kesin motor değeri ("Super 6" ile aynı).
- **2–1 Baccarat:** kazanan 8 ve 9'lar 2'ye 1 öder, ama beraberlikte Player ve Banker ikisi de **kaybeder** — EZ'den büyük bir değişiklik.

### Üç kartlık bakara
- **Three Pictures** (Resorts World Genting): tek deste, herkes krupiyeye karşı kendi 3 kartlık elini alır. Bakara puanlaması; üç resimli kart ("Three Knights") 0 puan olsa da en yüksek eldir.
  - Kazançlar eşit para eksi %5 öder (Crown Melbourne'ün "Three-Card Baccarat"ı aynı oyundur). Komisyonsuz versiyon kazanan 6'ya 2'ye 1 öder.
  - Tie 8'e 1 öder.
- **Three Pictures yan bahsi** (Avustralya): 3 resimli 20'ye 1, 2 resimli 5'e 1 öder.
  - $P(3) = \binom{12}{3}/\binom{52}{3} = \frac{220}{22100}$ ve $P(2) = \frac{\binom{12}{2}\cdot40}{22100} = \frac{2640}{22100}$.
  - $E = \frac{20\cdot220 + 5\cdot2640 - 19240}{22100} = -\frac{1640}{22100}$: **%7.42**.
- **Three Faces** (Makao): yalnızca 3 resimli sayılır, 16'ya 1. $E = \frac{16\cdot220 - 21880}{22100} \approx -0.831$: **%83.1** — şimdiye kadar sunulmuş en kötü bahislerden. (Kitaptaki kesir eksi işaretini düşürür.)
  - Bir hedef için $\frac{220X - 21880}{22100}$'ü çözmek: %30 avantaj $X = 69.3$ ister (70'e 1 %28.96 verir). Avustralya'nın %7.42'sini yakalamak $X = 92$ ister.

### 7 Up Baccarat (Marina Bay Sands)
- Player elinin ilk kartı her zaman masa düzeninde basılı bir **7**'dir. Bu iki kartlık Player 7'yi çok daha olası yapar (.3077).
- Ödemeler:
  - Kazanan Banker 7 9'a 5 öder; kazanan Player 7 2'ye 1 öder.
  - 7'de beraberlik 9'a 1, diğer beraberlikler 7'ye 1.
- Avantajlar: Player **%2.59**, Banker **%2.58** — standart bakaranın yaklaşık iki katı.
- **Burada sayma işe yarar.** Aslar ve 2'ler Player natural'ı yapar.
  - Banker sayımı: A +2, 2 +2, 5 −1, 6 −1, 7 −2, 8 −2, 9 −2, T +1. +3 gerçek sayımda avantajı kazanır.
  - Player sayımı: A −3, 2 −3, 5 +1, 6 +1, 7 +1, 8 +2, 9 +1. +4 ister.

### Scarney Baccarat® (John Scarne; Curaçao, 1970'ler)
- Blackjack seçenekleriyle bakara puanlaması: her oyuncu 4 desteli ayakkabıdan kendi elini alır ve üçüncü kart alabilir, bölebilir, double edebilir ya da sigortalayabilir.
- Krupiye 5–9'da durur, 0–4'te çeker. Krupiyenin ilk iki kartı 10 ve üçüncüsü de 10 ise bu bir **Scarney Baccarat**'tır: krupiye toplam 0'ın üstüne çıkana kadar çekmeye devam eder.
  - K♢10♣J♠ bir Scarney'dir. 6♡4♢Q♢ yalnızca sıfırdır.
  - Yeni ayakkabıdan: $\frac{64}{208}\cdot\frac{63}{207}\cdot\frac{62}{206} = \frac{868}{30797} \approx \frac{1}{35.5}$. Kasanın avantajı bu kuraldır.
- Krupiyenin ilk iki kartı üzerine **craps tarzı bahisler**. $\binom{208}{2} = 21528$ iki kartlık elin toplamı 0: 3160; tek toplamlar: her biri 2048; çift toplamlar: her biri 2032 (özdeş kart çiftleri daha nadirdir).
  - Adı verilen bir 5–9 toplamı 1 için 10 öder: 5, 7 ya da 9 → $\frac{9\cdot2048 - 19480}{21528}$, **%4.87**; 6 ya da 8 → **%5.61**.
  - Eşit parayla **Field** (herhangi bir 5–9) .4742 kazanır: **%5.17**.
- **Sigorta** 2'ye 1 öder, bahsin yarısına kadar. Açık 9'a karşı Scarney sigortası (natural 9 bir onluk ister); krupiye çekmeye devam ettikçe her ek onluğa Scarney Baccarat sigortası. Yalnızca onlar kalan kartların ⅓'ünden fazlaysa değer.
- **Temel strateji** %2.44 kasa avantajını %2'nin altına indirir. Sayma sigorta dışında pek yardımcı olmaz: patlama yok ve dördüncü kart çekemezsin.

### Great 8 Baccarat (M Resort, Henderson, 2015)
- Altı deste artı deste başına iki **Great 8** kartı (324 kart). Amaç, üstünde ya da altında, **8'e en yakın** olmaktır; resimli kartlar 10 sayılır, dolayısıyla 9'un üstünde toplamlar vardır.
- Her ele bir kart: 1–5 bir kart daha çeker; 6, 7, 9 ya da 10 durur; 8 ya da Great 8 natural'dır. İkinci kart olarak Great 8 bir **Great 8 Natural** yapar.
  - P 5♣ 2♠ çekip 7 yapar; B J♡ 10'da durur. Player kazanır.
  - P 3♠ +K♡ = 13, B A♣ +10♡ = 11'e karşı. Banker kazanır.
- Eşit para; yalnızca Great 8 Natural 6'ya 5 öder ve kazanan **6** ("Tiger 6") **berabere** sayılır — bu komisyonun yerini tutar.
- $P(\text{son } 6) = \frac{24}{324}\left(1 + \frac{120}{324}\right) \approx .1015$ (sonsuz deste). 6, 2–5 ve 11–15'i yener (toplam .2195), dolayısıyla kazanan Tiger 6 zamanın yaklaşık **.0223**'ünde olur.

### 50 kartlık deste (Empire Global Gaming, 2013)
- Beş renkte as'tan 10'a. Player ve Banker pek oynamaz (%1.24 / %1.06'ya karşı %1.27 / %1.01), ama **Tie** yaklaşık %14.4'ten yaklaşık **%8.6**'ya düşer.

### Kaliforniya kart salonları ve 21st Century Baccarat
- Kaliforniya Ceza Kanunu 330 (1873) ticari kart salonlarında kasanın bankerlik yaptığı oyunları yasaklar. Salon bunun yerine bir **tahsil ücreti** alır, örneğin \$1 asgariyle %1.
  - \$25'ta bu %4 eder: Player bahsi $E = 25(.4932) - 26(.5068) = -0.85$, **%3.39** olur, Banker **%3.15** — kumarhane avantajının üç katı. En çok küçük bahisçiler öder.
- Dönüşümlü bir **oyuncu/banker** aksiyonu karşılar (ismen; kartları bir çalışan dağıtır).
- **21st Century Baccarat** (Ocean's Eleven, Oceanside):
  - Açık tek bir ortak oyuncu eli. Oyuncular 0–4'te çekmek, 7–9'da durmak zorundadır; 5 ya da 6'da her biri karar verir (fişi Hit Line'a taşıyarak). Krupiye 0–5'te çeker, 6–9'da durur; en çok bir ek kart.
  - 0 ya da 1'de beraberlikler oyuncu/krupiyeye gider; diğer beraberlikler push'tur.
  - Örnek: el 10♢5♠, krupiyenin açık kartı 7♢. Üç oyuncu çeker ve 4♢ alır (= 9); Chris 5'te durur. Krupiyenin 7♣'ü 4 yapar, 5♢ çekip 9 olur. Çekenler berabere; Chris kaybeder.
  - **Early Tie** (dağıtımdan önce) 8'e 1 öder. Dört karttan üçünü gördükten sonra **Late Tie**: early bahsine kadar 8'e 1, diğerleri için \$25 sınırıyla 6'ya 1. 5 ya da üstü görünür bir beraberlikte Late Tie yok.
- **Commerce Casino versiyonu:** 8 koltuk, iki ortak el (koltuk 1–4 ve 5–8) artı arka sıra bahisleri. Seçenekler:
  - Dur (7–9'da zorunlu).
  - Çek (0–4'te zorunlu).
  - 0–6'da double down.
  - 0–6'da yarısını teslim.
  - Natural kuralı yok; 0 ve 1'deki beraberlikleri krupiye kazanır.
- **Hustler Casino versiyonu:** 8 deste artı 8 wild joker. Bir joker 9 yapar; iki joker natural 9 yapar ($\frac{8\cdot7}{424\cdot423} \approx \frac{1}{3203}$). Bunun için bonus olmadığından jokerleri saymak bir şey kazandırmaz.`,
  },
  'v4-4': {
    title: '4.4 Bakara yan bahisleri — ve hangileri sayılabilir',
    md: String.raw`Stanley Roberts bakaraya "çok, çok sıkıcı" derdi: kararsız bir yazı-tura. Yan bahisler aksiyon ekler — ve ana bahislerin aksine bazıları sayarak **yenilebilir**.

### Natural 9 ve Natural 8 (ve Thorp'un baskını)
- İki elden birinde iki kartlık 9 (ya da 8) 9'a 1 öder. 8 desteden $P(9) = .0949$ (**%5.10**) ve $P(8) = .0945$ (**%5.47**).
- $P > \frac1{10}$'da adil olur ve ayakkabı bu çizginin etrafında dalgalanır.
  - Kalan $n$ kartın $t$'si 9 iken: $P(9 \mid n,t) = \frac{2(n-t)(32n + 351t - 32)}{1149n(n-1)}$. 8 formülü bundan en çok $\frac{1}{2298}$ farklıdır, dolayısıyla dört bahis de aynı şekilde sayılır.
- **1966:** Thorp'un ekibi yasaklanmadan önce bir kumarhanede yedi gece saatte \$100, bir diğerinde iki saat saatte \$1000 kazandı. Nevada bu bahisleri kaldırdı.
- **Sayım:** hedef değer (8 ya da 9) = −12, diğer her kart +1. +7 (Natural 9) ya da +8 (Natural 8) gerçek sayımda iki ele de oyna.
- **Savunmalar:** kesme kartını 14'ten 52 karta taşı ve/veya 8'e 1 öde (KA %14.59 / %14.95).

### WINSUIT (Roberts, 1990)
- **5. kartın rengine** bahis. Coup 4 kartla biterse kaybedersin. 5. kart gelirse rengin, değerine göre "1 için" öder: as 1 için 1 (berabere), 2–9 kendi değeri, onlar ve resimliler 1 için 10.
- Roberts 5. kartın zamanın .5941'inde geldiğini varsaydı ve %2.89 KA buldu.
- **Jacobson'ın 2014'te 4.998.398.275.503.360 coup'un hepsini sayması:** 4 kartlık coup'lar 1.893.735.611.458.560'tır, yani 5. kart zamanın **.6211**'inde gelir. Orijinal bahis aslında oyuncuya **+%1.53** verir.
- **Düzeltmeler:**
  - Düz 3'e 1 → %37.89; 4'e 1 → %22.36; 5'e 1 → %6.83; 6'ya 1 → %8.70 oyuncu avantajı.
  - As 20'ye 1, resimli 10'a 1, diğerleri 2'ye 1 → **%3.25**.
  - Genel olarak 13 değer toplam $X$ ödemeyi paylaşıyorsa (orijinal: 72) $E = 0.0119X - 0.8447$. $X = 64$ %8.02 verir (örneğin aslar 16'ya 1, diğerleri 4'e 1).

### Baccarat World (Washington eyaleti)
- Tarafın **art arda üç el** kazanır; beraberlik kaybettirir.
  - Banker: $(.4584)^3 = .0963$. 8, 8.5 ya da 9'a 1'de KA %13.33'ten %3.70'e iner.
  - Player: $(.4461)^3 = .0888$. 8 ile 10'a 1 arasında %20.08'den **%2.32**'ye iner.
- Ödemeleri "1'e" yerine "1 için" vermek daha düşük bir ödemeyi saklar.

### Fabulous 4 Baccarat (Marina Bay Sands)
- Seçilen elde **Precious Pair** (sonsuz deste):
  - 4♢4♢ 30'a 1 öder ($\frac1{2704}$); diğer 4-4 15'e 1 ($\frac{15}{2704}$); başka bir karo çifti 12'ye 1 ($\frac{3}{676}$); diğer her çift 9'a 1 ($\frac{45}{676}$).
  - Toplam $P(\text{çift}) = \frac1{13}$. Bizim hesabımız: $E = \frac{30 + 225 + 144 + 1620}{2704} - \frac{2496}{2704} \approx -0.176$.
- **Fabulous 4:** elin 4 toplamıyla kazanır. Player 50'ye 1, Banker 25'e 1 öder. Tablo 4.19'dan: Player 4 ile yaklaşık .0172 (≈ %12 KA), Banker yaklaşık .0326 (≈ %15) kazanır.

### Baccarat Bonus (Gardens Casino, Hawaiian Gardens; 6 deste)
- Dağıtılan dört kartta: **iki** elde de çift 40'a 1 (.0055); 4 kartlık flush 10'a 1 (.0147); **herhangi bir** elde çift 3'e 1 (.1424) öder.
- $E = 40(.0055) + 10(.0147) + 3(.1424) - .8374$: **%4.32**.

### Son toplamlara bahisler
- Kesin 8 deste tabloları:
  - 2 ve 3 kartta toplamlar (Tablo 4.17): iki kartlık 0 yalnızca diğer elde natural varken olur.
  - Tam Banker × Player matrisi (Tablo 4.19): örneğin 6–6 beraberlik .0192'dir; 5 katrilyon coup'un 96.170.001.308.416'sından.
- **ZooBac** (Bay 101, San Jose):
  - **Tavşan:** Player 3 kartlık 7 ile kazanır. 25'e 1, Banker'da 0 varsa 75'e 1 öder. KA %9.37.
  - **Kaplan:** Player 3 kartlık 8 ile kazanır, aynı ödemeler.
  - **Maymun:** 0–0 beraberlik (zorunlu olarak her biri 3 kart), 150'ye 1. $P = .0058$, **%12.42** — \$1 bahiste \$1 tahsil ücretiyle %112, \$100'da %13.42.
  - **Zoo:** üçünden herhangi biri; Banker'da 0 varsa 30'a 1, yoksa 10'a 1 ve Maymun'da 30'a 1.
  - **Dördü de sayılabilir** (indeks +5, Maymun +7):
    - Tavşan: A +1; 2, 3, 4, 5, 7 −1; 6, T 0; 8, 9 +2.
    - Kaplan: A, 2 +1; 3, 4, T 0; 5–8 −1; 9 +2.
    - Maymun: A–4 +2; 5, 6, 8, 9 +1; 7 0; T −3 (üç onluk alışılmış 3 kartlık 0'dır).
    - Zoo: A +2; 2, 3, 4, 6 0; 5, 7, T −1; 8 +1; 9 +3.
  - Aslar Zoo için neden sayılır: as hiçbir Zoo kazancının üçüncü kartı olamaz.
    - Player 6'da durur, dolayısıyla 3 kartlık hiçbir Player 7 asla bitemez.
    - Banker 7'de durur, dolayısıyla 3 kartlık hiçbir Banker 8 asla bitemez.
    - 0'a ulaşmak için üçüncü kart olarak as 9'da çekmeyi gerektirirdi; bu asla olmaz.
  - Örnek: 186 karttan sonra (A16, 2 13, 3 12, 4 17, 5 11, 6 16, 7 16, 8 15, 9 16, T 54) akan sayımlar Tavşan +9, Kaplan +3, Maymun +12, Zoo +14. Kalan 4½ desteye bölününce: +2, 0, +2, +3; yani bahis yok.
- **Golden Frog Baccarat** (Bay 101, Commerce; bunlarda tahsil ücreti yok):
  - Herhangi bir tarafta 3 kartlık 1 üzerine 3 kartlık 9: $P = .0057$, 150'ye 1, **%13.93**.
  - İki kartlık 7 üzerine natural 9: $P = .0180$, 50'ye 1, **%8.11**.
  - 6 üzerine 8 (herhangi kartlar): $.0156 + .0145 = .0301$, 25'e 1, **%21.74**.
- **Total Shot** (Capitol Casino, Sacramento; "Supreme" = Nepal bakarası ile): iki son toplamın toplamı 18 → 40'a 1, 17 → 20'ye 1.
  - Tablo 4.19'dan $P(18) = .0110$ (9–9) ve $P(17) = .0221$ (iki yönde 9–8). $E = 40(.0110) + 20(.0221) - (1 - .0331) = -0.0849$: **%8.49**.
  - Metindeki hızlı formül $(.0949)^2 + .0388\times.0335 \approx .0103$, tablonun .0110'unu üretmez; kesin olan tablodur.
  - **Sayım:** A, 2, 3 ve onlar +1; 4–7 0; 8 −1; 9 −6. +5 gerçek sayımın üstünde (zamanın yaklaşık ⅐'i) bahisçinin kabaca **+%9.8** avantajı vardır.
- **Flex Action** (Aviator Casino, Delano) — bakaranın "place bahsi":
  - **Banker 9'dan önce** gelecek bir Banker toplamı seç (0, 1, 2, 3, 5, 6 ya da 7). Banker 4 ya da 8 aksiyon değildir. 0–3 7'ye 5, 5–7 eşit para öder.
  - $P(\text{kazanç}) = \frac{P(k)}{P(k) + .1284}$.
    - **7**'de .49998: KA %0.0035, pratikte bedava bir yazı-tura (ve tahsil ücreti yok).
    - En kötüsü **2**: $\frac{.0691}{.0691 + .1284} = .3499$; 7'ye 5'te %16.03, 8'e 5'te %9.03, 9'a 5'te %2.04.`,
  },
};
