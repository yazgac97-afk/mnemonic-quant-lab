/**
 * Turkish versions of the Bollman lessons in ../bollman.ts (same ids, same numbers and formulas).
 * The book is in English; these are the app's Turkish paraphrases of the English lessons, not a published translation.
 * KA = kasa avantajı (house advantage, HA).
 */
export interface GLessonTr { title: string; md: string }

export const GROUP_TR: Record<string, string> = {
  'Bollman — essential probability': 'Bollman — temel olasılık',
  'Bollman — roulette': 'Bollman — rulet',
  'Bollman — craps': 'Bollman — craps (barbut)',
  'Bollman — baccarat': 'Bollman — bakara',
  'Bollman — blackjack': 'Bollman — blackjack',
  'Dittmar — poker math': 'Dittmar — poker matematiği',
};

export const BOLLMAN_TR: Record<string, GLessonTr> = {
  b1a: {
    title: '1.1–1.2 Olaylar, olasılık, toplama ve çarpma kuralları',
    md: `### Temel kavramlar
- **Deney:** sonucu şansa bağlı bir süreç; örneğin iki zar atıp (2d6) toplamı yazmak.
- **Örnek uzay** $S$: olası tüm sonuçlar. 2d6 toplamı için $S = \\{2, \\dots, 12\\}$. Bu 11 sonuç **eşit olasılıklı değildir**: 7 yapmanın 6 yolu, 2 ya da 12 yapmanın yalnızca 1 yolu vardır.
- **Olay:** $S$'nin herhangi bir alt kümesi, örneğin "toplam çift". **Ayrık** olayların ortak sonucu yoktur.
- **Tümleyen** $A'$: $A$'da olmayan her şey.

$$P(A') = 1 - P(A)$$

  - "En az bir kez" sorularında bunu kullan. 10 spinde en az bir kez kazanma olasılığı $1 - P(\\text{10'unu da kaybet})$'tir; $P(1) + \\dots + P(10)$'u toplamaktan çok daha kolaydır.

### Olasılık atamak
- **Teorik olasılık** "ne olması gerekir?" sorusunu cevaplar. Sonuçlar eşit olasılıklıysa:

$$P(A) = \\frac{\\#(A)}{\\#(S)}$$

  - Pick-4 piyango bileti 1/10.000 olasılıkla kazanır.
- **Klasik tuzak:** 2d6'da P(7) 1/11 değildir. Zarları farklı renkte düşün: 36 sıralı sonuç var, 6'sının toplamı 7; cevap $6/36 = 1/6$.
- **Deneysel olasılık** "ne oldu?" sorusunu cevaplar (100 atışta 48 yazı → .48).
- **Büyük Sayılar Yasası:**

$$\\lim_{n \\to \\infty} \\frac{x}{n} = p$$

  - Yakınsayan *oran*dır; *fark* yakınsamak zorunda değildir. 100 milyon simüle atışta tura sayısı yazıdan 1.044 fazlaydı, yine de $P(Y)$ pratikte .5 idi.

### Toplama kuralları
- **Birbirini dışlayan** olaylar: $P(A \\text{ veya } B) = P(A) + P(B)$.
  - Örnek: tek toplam ya da çift zar (çift zarın toplamı hep çifttir): $\\tfrac12 + \\tfrac{6}{36} = \\tfrac23$.
- **Genel durumda** iki kez saydığın kesişimi çıkar:

$$P(A \\text{ veya } B) = P(A) + P(B) - P(A \\text{ ve } B)$$

  - Örnek: resimli kart ya da karo: $\\tfrac{12}{52} + \\tfrac14 - \\tfrac{3}{52} = \\tfrac{11}{26}$.

### Bağımsızlık ve çarpma kuralı
- **Bağımsız:** bir olay diğerinin olasılığını değiştirmez. Maça ve resimli kart bağımsızdır: $P(\\text{maça} \\mid \\text{resimli}) = 3/12 = 1/4$.
- **Birbirini dışlayan olaylar asla bağımsız değildir:** biri olursa diğeri olamaz.
- **Ardışık zar atışları, çark dönüşleri ve piyango çekilişleri bağımsızdır.** Bakara ve blackjack elleri değildir: dağıtılan kartlar karıştırmaya kadar destede yoktur.
- **Kumarbaz Yanılgısı** bağımsızlığı inkâr etmektir. 15 spinde 14 kırmızıdan sonra kırmızı daha olası değildir (çark kusurlu değilse), siyah da "sırası gelmiş" değildir.
- Bağımsız olaylar için **çarpma kuralı**:

$$P(A \\text{ ve } B) = P(A)\\,P(B)$$

  - Üst üste iki 7: $\\tfrac16 \\cdot \\tfrac16 = \\tfrac{1}{36}$.
  - Amerikan çarkında art arda 14 kırmızı: $(18/38)^{14} \\approx 1/34{,}927$. Nadir, ama dünyadaki bütün çarklar düşünülünce olur; kayıtlı Amerikan serisi 32 kırmızıdır.
- **Sonsuz deste yaklaşımı:** her kartı sabit değer olasılıklarıyla bağımsız say. 6+ deste ya da sürekli karıştırıcıyla bu genellikle çok iyi bir tahmindir.
  - Sonsuz destede as çifti: $(1/13)^2 = 1/169$.
  - Yeni 4 desteli ayakkabıdan kesin değer: $\\tfrac{16}{208} \\cdot \\tfrac{15}{207} = \\tfrac{5}{897}$; fark $4 \\times 10^{-4}$'ten küçük.

### Koşullu olasılık
- **Yeni bilgi örnek uzayı daraltır.** Bir kartın kız olma olasılığı 1/13'tür, ama resimli kart olduğu **biliniyorsa** $4/12 = 1/3$'tür:

$$P(B \\mid A) = \\frac{P(B \\text{ ve } A)}{P(A)} \\qquad P(A \\text{ ve } B) = P(A) \\cdot P(B \\mid A)$$

- **Örnek:** P(2d6 çift ve 9'dan büyük) $= \\tfrac12 \\cdot \\tfrac{4}{18} = \\tfrac{4}{36}$. Doğrudan sayım da aynı sonucu verir.`,
  },
  b1b: {
    title: '1.3–1.4 Sayma, beklenen değer, kasa avantajı, binom ve σ',
    md: `### Sayma
- **Temel sayma ilkesi:** $m_1, m_2, \\dots$ yolla yapılan işler art arda $m_1 m_2 \\cdots$ yolla yapılır. İki zar: $6 \\cdot 6 = 36$.
- **$n$ elemanlı bir kümenin $2^n$ alt kümesi (olayı) vardır:** her eleman ya içeridedir ya dışarıda.
- **Faktöriyel:** $n! = 1 \\cdot 2 \\cdots n$, ve $0! = 1$. Çok hızlı büyür: bir destenin 52! ≈ 8.07 × 10⁶⁷ dizilişi vardır.
- **Permütasyon — sıra önemli:**

$$_nP_r = \\frac{n!}{(n-r)!}$$

  - 12 atlı trifecta: $12 \\cdot 11 \\cdot 10 = 1320$.
  - Rouleno (numaralı 6 top sırayla çekilir): 6! = 720.
  - Bingo B sütunu: $_{15}P_5 = 360{,}360$. N sütununda 4 sayı ve FREE var: $_{15}P_4 = 32{,}760$; toplam $(360{,}360)^4 \\cdot 32{,}760 \\approx 5.5 \\times 10^{26}$ kart.
  - **Test:** seçilenler seçildikten sonra farklı muamele görüyorsa sıra önemlidir.
- **Kombinasyon — sıra önemsiz:**

$$\\binom{n}{r} = \\frac{n!}{(n-r)!\\,r!} = \\frac{_nP_r}{r!}$$

  - 5 kartlık eller: $\\binom{52}{5} = 2{,}598{,}960$.
  - Briç elleri: $\\binom{52}{13} = 635{,}013{,}559{,}600$.
  - Özellikler: $\\binom{n}{0} = \\binom{n}{n} = 1$, $\\binom{n}{1} = n$, $\\binom{n}{k} = \\binom{n}{n-k}$ (alınacakları seçmek = bırakılacakları seçmek) ve $\\sum_r \\binom{n}{r} = 2^n$.

### Rastgele değişkenler ve beklenen değer
- **Rastgele değişken:** şansa bağlı bir sayı; örneğin 2d6 toplamı, eldeki as sayısı ya da bir bahsin net sonucu.
- **Dağılım:** değerleri ve olasılıkları. Bir zarda ilk 4'ü beklemek: $P(X = k) = (5/6)^{k-1} \\cdot \\tfrac16$.
- **Beklenen değer** uzun vadeli ortalamadır:

$$E(X) = \\sum_x x \\cdot P(X = x)$$

  - Tek zarda $E = 3.5$; zarın asla gösteremeyeceği bir değer.

### Kasa avantajı (KA)
- **$N$ tutarındaki bir bahis için:**

$$\\text{KA} = -\\frac{E(X)}{N}$$

  - Uzun vadede yatırılan tüm paranın kumarhanede kalan payıdır.
- Michigan Daily 3, 1/1000 olasılıkla 1 *için* 500 öder (net 499'a 1): $E = 499 \\cdot \\tfrac{1}{1000} - \\tfrac{999}{1000} = -\\tfrac12$; KA %50.
- **$E = 0$ ise oyun adildir.** Özdeyiş: oyun adilse oynamaya değmez; adil değilse senin lehine adil olmadığından emin ol.
- **Beklenen değer toplanabilir:**

$$E(X_1 + \\dots + X_n) = \\sum E(X_i)$$

  - $n$ farklı Daily 3 numarası almak kazanma şansını artırır, ama beklenen kayıp yine harcadığının yarısıdır.
  - **Negatif EV'li bahislerin hiçbir birleşimi pozitif olmaz.** Bu tek gerçek bütün bahis sistemlerini çürütür.

### Binom dağılımı
- **Dört koşul:** sabit $n$ deneme, iki sonuç, sabit $p$ ve bağımsızlık. ("5. kazanca kadar bilet" saymak binom değildir: $n$ sabit değil.)

$$P(X = r) = \\binom{n}{r} p^r (1-p)^{n-r}, \\qquad E(X) = np, \\qquad \\sigma = \\sqrt{np(1-p)}$$

- **Florida Pick-2** ($p = 1/100$), 150 gün boyunca:
  - $P(5 \\text{ kazanç}) \\approx .0138$; ortalama 1.5 kazanç.
  - 50'ye 1 ödemeyle ortalama sonuç $1.5 \\cdot 50 - 150 = -75$: paranın yarısı gider.

### Standart sapma ve Ampirik Kural

$$\\sigma = \\sqrt{\\sum x^2 P(X = x) - \\mu^2}$$

- **σ yayılımı ölçer.** Çan biçimli verilerde yaklaşık %68 ortalamanın 1σ, %95'i 2σ, %99.7'si 3σ yakınındadır.
- **"İstatistiksel olarak anlamlı"** geleneksel olarak en az 2σ uzaklık demektir: şansla %5'in altında. Parçacık fiziği 5σ ister (yaklaşık 3.5 milyonda 1).
- **Örnekler:**
  - 100.000 simüle 2d6 atışında σ ≈ 2.4155: %66.7'si 7'nin 1σ, %94.4'ü 2σ yakınına düştü.
  - 150 biletlik Pick-2: σ ≈ 1.2186. 5'ten fazla kazanç (3σ'nın ötesi) piyangoyu incelemek için gerekçe olurdu.`,
  },
  b2a: {
    title: '2.1–2.2 Rulet bahisleri, kasa avantajı, en prison ve tarihçe',
    md: `### Bahisler ve ödemeler
- **İç bahisler** 6 ya da daha az sayıyı, **dış bahisler** 12 ya da daha fazlasını kapsar.

| Bahis | Sayı | Ödeme |
|---|---|---|
| Straight (tek sayı) | 1 | 35'e 1 |
| Split | 2 | 17'ye 1 |
| Street | 3 | 11'e 1 |
| Corner | 4 | 8'e 1 |
| Basket (0-00-1-2-3, yalnız Amerikan) | 5 | 6'ya 1 |
| Double street | 6 | 5'e 1 |
| Düzine / sütun | 12 | 2'ye 1 |
| Eşit para (kırmızı/siyah, tek/çift, düşük/yüksek) | 18 | 1'e 1 |
| Çift sütun | 24 | 1'e ½ |

- **Sıfırlar ne tek, ne çift, ne düşük ne yüksektir.** Masa düzeninde yan yana olan sayılar çarkta yan yana değildir; 0 ve 2 hariç.
- **Rulet "çekleri"** oyuncuya göre renklidir, alış değerindedir ve masadan ayrılmadan bozdurulmalıdır.

### Avantaj nereden geliyor
- **Ödemeler yalnızca 36 sayı varmış gibi hesaplanır:** $n$ sayıya bahis $\\frac{36-n}{n}$'ye 1 öder. $N$ cepli çarkta:

$$E = \\frac{36-n}{n}\\cdot\\frac{n}{N} - \\frac{N-n}{N} = \\frac{36-N}{N}$$

  - Beklenen değer **her bahis için aynıdır** ve yalnızca cep sayısına bağlıdır.
- **Basket** $6\\tfrac15$ yerine 6'ya 1 öder, bu yüzden $E = \\frac{35-N}{N}$.

| Çark | N | KA |
|---|---|---|
| En prison'lu Avrupa (eşit para) | 37 | %1.35 (partage) / %1.39 (en prison) |
| Avrupa | 37 | %2.70 |
| Amerikan | 38 | %5.26 |
| Amerikan basket | 38 | %7.89 |
| Sands / üç sıfır | 39 | %7.69 |
| Sands basket | 39 | %10.26 |

### En prison ve la partage (tek sıfır, eşit para bahisleri)
- **En prison:** 0 gelirse bahis tutulur. Sonraki spin kazanırsa bahis geri gelir (kâr yok); kayıp, ikinci bir 0 dahil, bahsi alır.
  - $P(+1) = 18/37$, $P(0) = 18/37^2$, $P(-1) = 18/37 + 19/37^2 = 685/1369$.
  - KA $= 19/1369 \\approx \\%1.39$.
- **Partage:** 0 gelirse kumarhane bahsin yarısını alır. KA $= \\tfrac12 \\cdot \\tfrac{1}{37} \\approx \\%1.35$.
- **Daha fazla yeşil cep:** Sands Roulette (2017) bir "S" cebi ekledi, ardından 000'lı çarklar geldi; ödemeler aynı. Varsayımsal 4 sıfırlı bir çark tam %10 olurdu.
- **Cömert bir ödeme:** 1991'de Four Queens tek sayıya 36'ya 1 ödedi; KA yarıya, %2.63'e indi.

### Tarihçe
- **Biribi** (İtalya): torbadan 70 sayı çekilir, tek sayı bahsi 64'e 1 öder, KA $5/70 \\approx \\%7.14$.
  - 2 sayılık bahsi aynı KA'ya ayarlamak 31.5'e 1 ödeme verir. Tam sayı seçenekleri: 31'e 1 (%8.57) ya da 32'ye 1 (%5.71).
  - Genel kural kabaca $\\frac{65-n}{n}$'ye 1'dir, ama 65'in az böleni vardır (1, 2, 3, 4, 6, 9, 12, 18, 36'ya bölünen 36'nın aksine), bu yüzden hep yuvarlama gerekir.
- **İlk Amerikan çarkında** 1–28 ile 0, 00 ve bir Kartal (üçüncü sıfır) vardı.
  - Tek sayılar 1 *için* 27 öderdi: KA $4/31 \\approx \\%12.90$. Sütun ve renklerde %9.68.
  - Hileli çarklarda dönüş yönüne göre krupiyenin bir rengi kayırabilmesi için dönüşümlü yüksek bölmeler vardı.
- **Polish Roulette** (Vegas World): sıfır yok, ödemeler adil.
  - Püf noktası \\$5'lık azami bahisti: üstünde 0 ve 00 geçerliydi, \\$5 ve altındaki bahisler sıfır gelince bir sonraki spine kalırdı.
  - \\$1'lık bir martingale sınıra varmadan yalnızca üç kayba dayanabilirdi.`,
  },
  b2b: {
    title: '2.7 Bahis sistemleri: yanılgı, martingale, Fibonacci, iptal, sektör bahisleri',
    md: `**Hiçbir sistem, kendisini oluşturan bahislerin beklenen değerini değiştirmez** (beklenen değer toplanabilir). Sistemler yalnızca *ne zaman* kazanıp kaybettiğini yeniden biçimlendirir.

### Kumarbaz Yanılgısı iş başında
- **Oranlar yakınsar, farklar değil.** 10 atışta 7 tura oranı 2.333 yapar. 517 tura / 483 yazıda oran 1.070'tir, ama fark 34'e çıkmıştır.
- **Sıfırları beklemek:** 0/00 gelmeden 40 spin bekle, sonra ikisine de oyna, her kayıptan sonra bir birim ekle.
  - P(belirli iki sayı 40 spin gelmez) $= (36/38)^{40} \\approx .1150$.
  - 10 kayıp daha sonra 110 birim eksiktesin; sonraki spin yine yalnızca 2/38 ile kazanır.
  - Tek gerçek kazanç, beklerken bahis yapmamaktır.
- **Phase One:** 5 kırmızıdan sonra 5–25–70–200–500–1000 ilerlemesiyle siyaha oyna.
  - 88.5'te 1, *ilk spinden önce* hesaplanan P(6 kırmızı)'dır. Önemli olan 5 kırmızı verildiğindeki koşullu olasılıktır; o da yalnızca 18/38'dir.
  - 6 bahsin hepsini kaybetmek (1.800 birim) yine o 88.5'te 1 olasılıkla olur.
- **Sıcak sayılar (Favored 5)** serilerin süreceğine oynar. Bu yalnızca kusurlu bir çarkta işe yarar ve kumarhaneler onları değiştirir.
- **"Çin ruleti" sistemi:** ROL (Kırmızı-Tek-Düşük) ve BEH (Siyah-Çift-Yüksek) bahislerini dönüşümlü oynamak. Yine bir dizi %5.26'lık bahistir.

### Martingale
- **Kural:** eşit paraya 1 birim oyna, her kayıptan sonra ikiye katla; her kazanç net +1 getirir.
- **Neden başarısız:** hiç kazanamama olasılığı 0'dır, ama **masa sınırları** (ve kasa) katlamayı durdurur.
  - \\$1–500'lük masada art arda 9 kayıp \\$511'a mal olur. Sonraki bahis \\$512 olmalı ama \\$500 ile sınırlıdır.
  - Kitap $(18/38)^9 \\approx 1/833$ değerini verir; kırmızıda art arda 9 *kayıp* olasılığı $(20/38)^9 \\approx 1/323$'tür. Her iki durumda da yüzlerce küçük kazancı siler.
- **$n$ kayıptan sonra toplam kayıp** (bahisler $1, 2, \\dots, 2^{n-1}$):

$$1 + 2 + \\cdots + 2^{n-1} = 2^n - 1$$

### Fibonacci ilerlemesi
- **Bahisler** $F_2, F_3, \\dots = 1, 2, 3, 5, 8, 13, \\dots$ şeklindedir ve 2 yerine yaklaşık $\\phi \\approx 1.618$ katı büyür.
  - Martingale 10. spinde 500 sınırına çarpar; Fibonacci 13. bahse (377) kadar dayanır, sıradaki 610'dur.
- **Bir kazançtan sonra iki sayı geri git.** Tek kazanç nadiren her şeyi geri getirir: 4 kayıp (11 birim), 5. spinde 8 kazan; hâlâ 3 eksiktesin.
- **Teorem (tümevarımla):** $n$ kayıptan sonra toplam kayıp

$$F_2 + \\cdots + F_{n+1} = F_{n+3} - 2$$

- **Varyant 1:** art arda iki kazanca kadar devam et. $n$ kayıp ve ardından iki kazançla kâr $F_{n+2} + 2$'dir.
- **Varyant 2:** 2'ye 1 bahislerde (sütun/düzine) kullan; her kazanç kâr getirir ($n$ kayıptan sonra $F_{n-1} + 2$).
  - Ama P(kazanç) 12/38'e düşer ve art arda 13 kayıp ($(26/38)^{13} \\approx .0072$, yaklaşık 139'da 1) 500 sınırında 975'e mal olur.

### İptal (Labouchère)
- **İşleyiş:** toplamı hedefe eşit bir liste yaz (15 için 1,2,3,4,5). İlk + son kadar oyna. Kazanç ikisini siler; kayıp kaybedilen tutarı sona ekler.
- **Sorunlar:** kayıplardan sonra bahisler çığ gibi büyür ({1,…,5}'ten 4 kayıp {1,…,9} bırakır, 30 eksik ve sıradaki bahis 10), kötü bir başlangıç uzun sürebilir ve sınırlar yine devreye girer.
- **"Guaranteed Roulette System" (Bartschelly):** her kaybı sona eklemek yerine listeye yay. Liste hiç uzamaz ama bahisler yine büyür.

### Sektör bahisleri
- **3 fişle 17 sayı:** basket + iki double street; çarkın 8 cepli iki yayını kapsar. Zamanın %44.7'sinde kazanır, ama o zaman bile 3 fişin 2'si kaybeder.

$$E = 3\\cdot\\tfrac{12}{38} + 4\\cdot\\tfrac{5}{38} - 3\\cdot\\tfrac{21}{38} = -\\tfrac{7}{38}$$

  - KA %6.14; basket bahsi yüzünden %5.26'dan kötü.

### Roulette Dinner (Avrupa, partage)
- **Bahisler:** 5 bahse yayılmış 143 birim biri hariç bütün sayıları kapsar. Diğer her sayı net +1 getirir; seçilen sayı 143 kaybettirir.
- **Sayılar:**

$$E = \\tfrac{36}{37} - \\tfrac{143}{37} = -\\tfrac{107}{37}$$

  - KA ≈ %2.02 (partage büyük bahse yardım eder). Spin başına σ ≈ 23.35 birim.
  - Art arda 143 kazanç olasılığı $(36/37)^{143} \\approx \\%2$'dir.`,
  },
  b2c: {
    title: '2.3–2.6 Yeni çarklar, elektronik ve kartlı rulet, yan bahisler — sayılar',
    md: `Her varyasyon aynı ölçüyle değerlendirilir: **KA = −E / bahis tutarı**. Bollman'ın ana rakamları:

### Yeni çarklar
- **Riverboat Roulette** (2012): ek renk bahisleri. Bir örnekte KA $2/11 \\approx \\%18.18$; diğerleri %13.33 ve %7.69.
- **Super 62:** $\\frac{60-n}{n}$'ye 1 ödemeli 62 cep; standart bahislerde 2/62 ≈ %3.23. 6 rakam bahsi (7'ye 1 ödenen 7 sayı) **%9.68**, üç kat kötü.
- **Alphabetic Roulette** (25 harf cebi, Fitzgerald's): tek harfte %4. Bonus serisini 2 adım sürdürmek $-74/625$, yaklaşık %11.8 verir.
- **Fast Action Roulette** (4 sıfır, Marina Bay Sands): rastgele çarpanlar KA'yı %10'un altında tutar.
- **Ohio piyango rulet oyunu:** bazı bahislerde KA 1/3, eşit şanslarda %25; piyangolar için tipiktir.

### Elektronik oyunlar
- **Mini Roulette:** 13 cep, $\\frac{12-n}{n}$ ödemeler, 0'da yarısı iade, KA $1/26 \\approx \\%3.85$. İade olmadan (ya da 0'ın kendisine oynayınca) %7.69.
- **100 To 1 Roulette:** 5 sembol "sıfırı" olan 105 cep. Standart bahisler %4.76; 100'e 1 tek sayı %3.81.
- **Chinese Roulette** (elektronik, 2018) 3'e 1'lik 9 sayı bahsini doldurur.
- **Double Bonus Spin:** bir Bonus cebi yeniden spin verir. 6 sayıya kadar iç bahislerde KA ≈ %3, ama düzinelerde %7.82, eşit parada %15.92.
- **Lightning Launch:** Bonus bahsi zamanın %10'undan biraz fazlasında kazanır; KA ≈ %14.29.

### Kartlı rulet (zar ve çarkın sonuç belirleyemediği yerlerde)
- **Richer Roulette, Triple Flop Roulette** (38 kart: 6'dan asa artı iki joker) **ve Pala Roulette** %5.26'lık Amerikan avantajını kartlarla yeniden üretir.
- **Oklahoma 2018:** el başına ücret. $N$ tutarlı eşit para bahsinde:

$$\\text{KA} = \\tfrac{1}{19} + \\tfrac{1}{N}$$

  - \\$100'da %6.26, \\$5'lık tek sayı bahsinde %25.26. Küçük bahisler zarar görür.
- **Joker Seven** (bir İngiliz kart oyunu): No Pair bahsi %4.75, Two Pairs %9.40.

### Yan bahisler
- **Newar bahisleri** (Londra): %5.41; %2.70'lik tabanın iki katı.
- **Prime Time** (çarktaki 11 asal): %7.22.
- **Colors:** rengin art arda üç kez gelirse 8'e 1. $(18/38)^3 \\approx .1063$; KA yaklaşık %4.34 (Avrupa çarkında daha iyi).
- **Roulette Rage:** tek renkte 5+ spin, ana masada %17.00.
- **Lucky Ball:** en iyi renk bahsi %4.05.
- **Touchdown:** %9.00.
- **Roul 8** (çark + zar): Avrupa %5.46, Amerikan %6.51.
- **Jackpot Streets Double Six:** Amerikan çarkında %7.68.
- **Flush Roulette:** %3.89.
- **Roulette Royale** (*zorunlu* progresif yan bahis): \\$2 toplamda %18.4.

**Ders:** büyük bir en üst ödül genellikle büyük bir KA saklar. Ödeme tablosundan etkilenmeden önce avantajı hesapla.`,
  },
  b3a: {
    title: '3.1 Craps: pass/don’t pass, free odds, come, field, merkez ve place bahisleri',
    md: `### Pass ve Don't Pass
- **Come-out atışı:** 7 ya da 11 Pass'i kazandırır; 2, 3 ya da 12 kaybettirir ("craps"). Don't Pass 2 ya da 3'te kazanır ve **12'de berabere (push) kalır**.
- **Diğer her toplam puan (point) olur:** 7'den önce tekrar gelirse Pass kazanır; önce 7 gelirse Don't Pass kazanır. Diğer atışlar önemsizdir.
- **Bir karar ne kadar sürer?** 1/3'ü come-out'ta biter. $k \\ge 2$ atış için $P(k) = p_1 p_2^{k-2} p_3$; burada:

| Puanlar | $p_1$ (kurulur) | $p_2$ (hiçbiri) | $p_3$ (çözülür) |
|---|---|---|---|
| 4, 10 | 3/36 | 27/36 | 9/36 |
| 5, 9 | 4/36 | 26/36 | 10/36 |
| 6, 8 | 5/36 | 25/36 | 11/36 |

- **Ortalama karar:** $557/165 \\approx 3.38$ atış.
- **P(Pass kazanır)**, $N$ puanını ($k$ yolla yapılır) kurup sonra yapmak:

$$P = \\frac{8}{36} + 2\\left[\\frac{3}{36}\\cdot\\frac{3}{9} + \\frac{4}{36}\\cdot\\frac{4}{10} + \\frac{5}{36}\\cdot\\frac{5}{11}\\right] = \\frac{244}{495} \\approx .4929$$

  - Yani KA = %1.41; kumarhanedeki en iyi bahislerden biri.
- **Don't Pass:** bar olmasa oyuncu lehine olurdu. 12'yi bar'lamak P(kazanç) $= 949/1980 \\approx .4793$ ve **%1.36** KA verir.
  - 2'yi bar'lamak eşdeğerdir. 3'ü bar'lamak (bir zamanlar kuzey Nevada'da) %4.14'e çıkarırdı.

### Free odds
- **Gerçek oranlarla ödenir, KA sıfır:** 4/10'da 2'ye 1, 5/9'da 3'e 2, 6/8'de 6'ya 5. Don't tarafında lay 1'e 2, 2'ye 3, 5'e 6.
- **Sınırlar** line bahsiyle ölçeklenir: 2×, "3-4-5×", hatta 1000× (Riviera, 2012).
- **Puan 4:** yalnız line bahsinde $E = -1/3$ (puan kurulunca KA %33). 5× odds eklemek $E$'yi $-1/3$'te bırakır ama KA %5.56'ya düşer.
- **9 üzerinde 1000× odds:**

$$E = 1501 \\cdot \\tfrac{4}{10} - 1001 \\cdot \\tfrac{6}{10} = -0.2$$

  - KA %0.02, çok büyük varyansla.

### Come / Don't Come
Pass / Don't Pass ile aynıdır, ama sonraki herhangi bir atışta başlar. Aynı odds'a izin verilir.

### Field (tek atış; 2, 3, 4, 9, 10, 11, 12'de kazanır = 16/36)

| Bonus | KA |
|---|---|
| yok (1970'ler Bahamalar) | %11.11 |
| 2/12'den birinde 2'ye 1 | %8.33 |
| ikisinde 2'ye 1, ya da 1'e 1 ve 3'e 1 | %5.56 |
| 2'de 2'ye 1, 12'de 3'e 1 | %2.78 |
| ikisinde 3'e 1 | 0 (adil) |

### Merkez bahisleri
- **Hard 8** 1 *için* 10 öder (9'a 1): KA %9.09. Londra'nın 9½'e 1'i %4.5 verir.
  - Four Queens bir zamanlar çift zar puanı kurduğunda bedava hardway bahsi verirdi: hard 4/10'da +0.78, 6/8'de +0.818.
- **Yo (11), 1 için 16:** %11.11. **Any 7, 4'e 1** (gerçek 5'e 1): %16.67.
  - "Üç 7" parlay sistemi %27.78 KA'ya sahiptir: negatif bahisleri birleştirip pozitif yapamazsın.
- **C & E:** C 7'ye 1 (2, 3, 12), E 15'e 1 öder. Birlikte %11.11.
- **Horn** (2, 3, 11, 12): %12.50. High horn %12.78 ya da %13.33. **World** (horn + any 7): %13.33.
- **Hop bahisleri:** çiftler 30'a 1 (35'e 1'lik şans), diğerleri 15'e 1 (17'ye 1). 7'yi kapsayan üç hop %11.11 verir; Big Red'in %16.67'sinden iyi.

### Place, buy ve lay
- **Place:** kendi puanını seç, ama come-out'un 8/36'lık avantajını kaybedersin.
  - 4/10 9'a 5 (%6.67), 5/9 7'ye 5 (%4.00), 6/8 7'ye 6 (%1.52) öder.
  - 8'e \\$5 bahis \\$5.83 değil \\$5 ödenir: %9.09 (\\$0.50 fişler \\$5.50'ye izin veriyorsa %4.55).
- **Lay bahisleri** (sayıdan önce 7) gerçek oranla öder, ama kazancın %5 komisyonu peşin alınır.
  - 10'u \\$20 kazanmak için \\$40'a lay etmek: $E = 20 \\cdot \\tfrac69 - 41 \\cdot \\tfrac39 = -\\tfrac13$; KA %0.813.
  - Komisyon yalnızca kazançta alınırsa $E = -\\tfrac23$, %1.67.

### KA ve bahis sıklığı
- **Field:** her atışta sonuçlanır. Saatte 60 atış × %5.56 = saatte 3⅓ birim kayıp.
- **Hard 8:** karar başına yaklaşık 4 atış; saatte 15 bahis × %11.11 = saatte 1⅔ birim.
- **Sonuç:** daha seyrek sonuçlanan bir bahis, KA'sı daha yüksek olsa da saatte daha az kaybettirebilir.`,
  },
  b3b: {
    title: '3.2–3.9 Hazard, sokak craps’ı, hileli zarlar, kontrollü atış, varyasyonlar ve yan bahisler',
    md: `### Hazard (craps'ın atası)
- **Main'i kurmak:** atıcı 5–9 gelene kadar atar. Bu **main** karşı tarafın puanıdır (olasılıklar 24 üzerinden 4, 5, 6, 5, 4).
- **Sonra chance** (4–10):
  - Main'i tekrarlamak kazandırır (*nick*). Main 7 iken 11, main 6/8 iken 12 de kazandırır.
  - Crab (2, 3) kaybettirir. 11, main 5, 6, 8, 9'da; 12, main 5, 7, 9'da kaybettirir.
  - Sonra main ya da chance tekrar gelene kadar atılır.
- **Sayılar:** P(atıcı kazanır) ≈ .4908; karşı tarafa %1.84 avantaj. Main 5 verildiğinde .4924.
  - 12'yi main 5 ve 9'a karşı kazandırmak bunu %0.02'ye getirir.
  - Atıcı main'i seçebilseydi 7'yi seçerdi: %49.29, tam Pass line. Hazard'ın craps'a dönüşmesi büyük olasılıkla böyle oldu.
- **Gerçek oranlı yan bahisler** (main 6'ya karşı chance 9: önce 9 gelme olasılığı $\\tfrac{4}{4+5}$) muhtemelen free odds'un kökenidir.
- **Bollman'ın pratik kuralı:** karmaşık kurallar düşük avantajlarla birlikte gelme eğilimindedir.

### Sokak craps'ı (dolandırıcı bahisleri)
- **Kumarhane koşullarında tek atış bahisleri:** dolandırıcı "any 7"deki aynı %16.67'yi kendine saklar.
- **İki atış:** "iki atışta 6 ya da 7 yok" $(25/36)^2 \\approx .4823$, ½'nin altında.
- **Üç atış:** örneğin dolandırıcıya %15.74 avantaj. 2, 3, 11, 12 olmadan dört atış: $(5/6)^4 \\approx .4823$.
- **Açık uçlu:** "7'den önce 3 ya da 10", adil görünen bir bahsi %9.09'a çevirir.
- **İlk atış bar'lı:** adil oran önerilir, ama dolandırıcının kaybettiği ilk atış berabere sayılır; avantajı bu yaratır.

### Hileli zarlar
- **Ağırlıklı (iç işçilik):** 6 yüzünü ağırlaştırınca 1'ler daha sık gelir.
- **Missout'lar:** köşelere yakın ağırlıklar 7'nin sıklığını kaydırır. Bollman bunlar için P(puan kurulur) ve P(puan yapılır) tablolar.
- **Tops** (üç sayı, her biri karşılıklı yüzlerde): dolandırıcıya %77.8 avantaj.
- **Shapes** (traşlanmış yüzler, 0.004–0.040 inç): don't tarafı yaklaşık %2.07 kazanır; s = 0.004 inçte %1.48'e düşer.

### Kontrollü atış
- **Zar dizilişleri:**
  - Hardway dizilişi (çiftler dışarıda tutulur).
  - 3V dizilişi.
  - Hepsi-yedi dizilişi (Any 7, $5p - 1 = 0$ yani $p = 1/5$ olunca adil olur).
- **Gerçek mi?** 600 atışta 7 sayısının σ ≈ 9.13. Yalnızca 82'den az ya da 118'den fazla 7 %5 düzeyinde anlamlı olur. İddialar büyük, belgelenmiş örnekler ister.

### Varyasyonlar
- **Crapless craps** (Vegas World; 2, 3, 11, 12 puan olur): Pass KA yaklaşık **%5.38**'e çıkar (uygulama hesabı).
- **Turn & Burn** (Kaliforniya kartlı craps'ı): Any 7'de 4½'e 1 avantajı yarıya, %8.33'e indirir.
- **Pentagon Craps** (7 yüzlü zarlar): Rectangle Bet %6.12.
- **Spider Craps** (8 yüzlü zarlar): 11'e 10 ödemek line bahsini %2.14'e indirirdi.
- **Devil Dice:** progresif üçüncü zar. Deluxe üçlü bahisler: 35'e 1'de %2.70, 30'a 1'de %16.22.
- **Kartlı craps:** sık karıştırma zar olasılıklarını korur. Bazı Oklahoma desteleri bileşime göre oyuncuya küçük avantajlar bile verdi (%0.01–0.46).

### Yan bahisler
- **7 Point 7:** ≤ 2 atışta sonuçlanır.
- **Hard Pass:** %9.09; 3'e 1 varyantı %6.62.
- **Point Right Back:** %7.41; düz 10'a 1 %15.12.
- **Fielder's Choice:** Sol/Sağ field %16.67.
- **Fire Bet:** %21.36.
- **Different Doubles:** %27.92.
- **All/Tall/Small:** 34'e 1'de Small/Tall için %7.76.
- **Repeater:** %18–22.
- **Yine aynı desen:** çok atışlı büyük jackpot'lar büyük avantaj saklar.`,
  },
  b4a: {
    title: '4.1 Bakara kuralları, tablonun nedeni, kasa avantajları',
    md: `### Kurallar
- **Bahisler:** Player, Banker ya da Tie (beraberlik). Bireysel el yoktur; herkes ikisinden birine oynar.
- **El değerleri:** as 1, 2–9 kendi değeri, onlar ve resimliler 0. Onlar basamağı atılır (9 + 5 = 14 → 4). El asla patlamaz.
- **Natural:** iki kartta 8 ya da 9 dağıtımı durdurur.
- **Player** 0–5'te üçüncü kart çeker, 6–7'de durur.
- **Banker:**

| Banker toplamı | Player'ın 3. kartı şuysa çeker |
|---|---|
| 0–2 | her kart |
| 3 | 8 değilse |
| 4 | 2–7 |
| 5 | 4–7 |
| 6 | 6 ya da 7 |
| 7 | durur |
| (Player durduysa) | 0–5'te çeker |

- **Saf şans:** karar yok. Banker bazen öndeyken bile çekmek zorundadır (Player 2-2 bir 7 çekip 1 yapar; Banker Q-5 = 5 yine çekmelidir).

### Bu kurallar neden (sonsuz deste)
- **İki kartlık toplamlar:**

$$P(0) = (4/13)^2 + 9(1/13)^2 = \\frac{25}{169}, \\qquad P(n) = \\frac{16}{169} \\ (n = 1..9)$$

  - P(Banker 0–2) $= 57/169$. 0, 1, 2'den iyileşme şansı 9/13, 8/13, 7/13'tür.
- **Player 6/7'ye karşı Banker 6/7:** ikisi de $32/169$; karşılaşma yazı-turadır.
- **Banker 3'ün Player'ın üçüncü kartı 8'e karşı durması:** Player 0–5'te $\\tfrac{105}{169}\\cdot\\tfrac{137}{169} \\approx .5037$ olasılıkla çeker.
  - Durmak Banker / Player / Tie için .4571 / .3905 / .1524 verir.
  - Çekmek .4755 / .4125 / .1121 verirdi. Durmak oyunu daha iyi dengeler.

### Kasa avantajları (8 deste)
- **Sonuçlanan bahisler** (beraberlikler hariç): P(Banker) = .5068, P(Player) = .4932. Banker'a eşit para *oyunculara* %1.36 verirdi; bu yüzden **%5 komisyon** var: Banker 1'e .95 öder (20'ye 19).

$$E(\\text{Player}) = .4932 - .5068 = -.0136 \\qquad E(\\text{Banker}) = .95(.5068) - .4932 = -.0117$$

$$E(\\text{Tie, } 8\\text{'e 1}) = 8(.0955) - .9045 = -.1405 \\qquad 9\\text{'a 1'de}: -.0450$$

- **Beraberlikler dahil bahis başına** (uygulamanın kesin 8 deste sayımı): Banker %1.06, Player %1.24, Tie %14.36.
- **Komisyon ayarları:** %4 KA'yı %0.67 yapar; %2.5 yaklaşık başa baştır (oyuncu +%0.093); komisyonsuz (Sahara, 1989) oyunculara +%1.23 verir.
- **\\$20 fişler ve lammer'lar** bir ayakkabı boyunca komisyonu takip eder.

### Komisyonsuz versiyonlar (4.3'ten)
- **EZ Baccarat / Dai Bacc:** 3 kartlık 7 ile Banker kazancı berabere sayılır. P ≈ .0335 × (1 − .2112) ≈ el başına .0070. Uygulama: Banker KA ≈ %1.02; 40'a 1'lik **Dragon 7** yan bahsi ≈ %7.61.
- **Nepal Baccarat:** kazanan Banker 6, 2'ye 1 öder. Uygulama: diğer Banker kazançları eşit para ödendiğinde Banker KA ≈ %1.46.
- **2–1 Baccarat:** kazanan 8 ve 9'lar 2'ye 1 öder, ama beraberlikte Banker/Player bahisleri kaybeder.`,
  },
  b4b: {
    title: '4.2–4.5 Bakarada kart sayma, varyasyonlar ve yan bahisler',
    md: `### Bakarada sayma yapılabilir mi?
- **Bir sayım tasarlamak kolay; ondan kâr etmek değil.**
- **8 desteli ayakkabıda art arda altı 7** (iki el de 4 → çeker → 1'de berabere) Tie'yi garantilerdi. Ayakkabının herhangi bir yerinde olma olasılığı yaklaşık 18.625'te 1'dir.
- **Sayımlar (Bollman'ın tablolarına göre):**

| Kart | A | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | T |
|---|---|---|---|---|---|---|---|---|---|---|
| Player sayımı | 0 | −1 | −1 | −2 | −2 | +1 | +2 | +2 | +1 | 0 |
| Banker sayımı | 0 | +1 | +1 | +1 | +2 | −1 | −2 | −1 | −1 | 0 |
| Birleşik (bölmesiz) | +1 | +1 | +1 | +2 | −1 | −2 | −1 | −1 | 0 | 0 |

- **Nasıl okunur:** ayakkabıda kalan küçük kartlar düşük toplamlara çeken Player'a, kalan büyük kartlar Banker'a yarar. Sayımlar birebir ayna değildir (4'ler ve 8'ler simetriyi bozar).
  - Birleşik sayım: +15 ya da altında Banker'a, +16 ya da üstünde Player'a oyna. Bu yalnızca iki bahsi sıralar; avantaj yaratmaz.
- **Tie sayımı:** her tek kart için +1. +160'ta (tüm tek kartlar gitmiş) yalnızca çift toplamlar kalır; Tie'de oyuncuya %62 avantaj.
  - P(350 kartta 160 tek kartın hepsi gitmiş) ≈ 2.8 × 10⁻¹⁶.
  - P(son 14 kartın hepsi çift) $= \\binom{256}{14}/\\binom{416}{14} \\approx 1/1031$.
- **Neden işe yaramaz:**
  - Oyuncu kararı yok.
  - Kullanılacak patlama yok.
  - Natural'lar eşit para öder.
  - Kurallar neredeyse simetrik.
- **Thorp:** "pratik bir kart sayma sistemi mümkün değil". 10⁸ ayakkabılık bir simülasyon yalnızca gerçek sayım ≥ +30'da +%0.33 buldu; o da ayakkabının en sonunda gelir.
- **Skor kartları ve desenler** kumarhaneye zarar vermez: desenler her zaman görünür ve hiçbir şeyi tahmin etmez.

### Varyasyonlar
- **3 kartlık eller:** %5 komisyon tüm kazançlarda alınır. Bazı bahisler birim başına −.8308 kadar kötüdür.
- **7 Up Baccarat:** Player'ın ilk kartı basılı bir 7'dir (P(iki kartta Player 7) ≈ .3077). Player KA %2.59, Banker %2.58.
- **Scarney Baccarat** (John Scarne): %2.44, en iyi oyunla %2'nin altı.
- **Great 8 Baccarat** (M Resort): destede iki "Great 8" kartı.
- **50 kartlık deste:** avantajlar pek oynamaz (Player %1.27'ye karşı %1.24).
- **21st Century Baccarat** (Kaliforniya): banker döner ve %1 tahsil ücreti uygulanır. Eşdeğer avantajlar %1.36 / %1.17 / %14.05.

### Yan bahisler
- **Natural 9:** P = .0949, KA %5.10. **Natural 8:** P = .0945, KA %5.47.
- **WINSUIT:** tasarımındaki bir sayma hatası (%4.35) avantajı oyunculara verdi.
- **Baccarat World** (seri bahisleri): %2.32–%20.08.
- **Baccarat Bonus** (Gardens): $E \\approx -.0432$.
- **ZooBac:** %13.42 (ücretle).
- **Golden Frog:** %8.11; 8 Over 6 %21.74.
- **Total Shot:** %8.49; özel bir sayımla sayılabilir.
- **Flex Action:** %0.0035'e kadar düşük.`,
  },
  b5a: {
    title: '5.1 Blackjack kuralları, natural’lar, kasa avantajı ve kural etkileri',
    md: `### Kurallar
- **Kart değerleri:** kartlar kendi değeri, resimliler 10, as 1 ya da 11.
- **Natural (blackjack):** iki kartta as + on, **3'e 2** ödenir (ya da 6'ya 5, bazen eşit para).
- **Yumuşak el (soft):** 11 sayılan bir as; tek kartta patlayamaz. **Stiff:** sert 12–16. **Pat:** 17–21.
- **Krupiye** 16'ya kadar çeker, 17'de durur. Artık birçok kumarhane **yumuşak 17'de çeker**.
- **Oyuncu seçenekleri:**
  - Bir çifti **bölmek (split)** (asları bölünce genelde yalnızca bir kart).
  - **Double down** (yalnızca bir kart daha; bunun için fiş ayır).
  - **Sigorta** (bahsin en çok yarısı, krupiyede natural varsa 2'ye 1 öder; kendi natural'ını sigortalamak "even money"dir).
  - **Teslim (surrender)** (yarısını kaybet): bakıştan sonra *geç*, önce *erken*.
- **Asıl amaç** patlamadan krupiyenin elini yenmektir, "21'e yaklaşmak" değil. Temel stratejinin bazen 12'de durması bu yüzdendir.

### P(natural)
- **$n$ desteli ayakkabının en üstünden:**

$$P = 2\\cdot\\frac{4n}{52n}\\cdot\\frac{16n}{52n-1} = \\frac{32n}{13(52n-1)}$$

  - 1 deste: .0483 (yaklaşık 21'de 1). 6 deste: .0475. Sonsuz: $8/169 = .0473$.

### Kumarhanenin avantajı nereden geliyor
- **Oyuncular önce oynar ve patlayınca kaybeder,** krupiye sonra patlasa bile.
- **"Krupiyeyi taklit et":** oyuncu krupiye kadar sık patlar (≈ %28.77), dolayısıyla çift patlama zamanın $.2877^2 \\approx .0828$'inde olur — kumarhanenin başlangıç avantajı. 3'e 2 bonusunu çıkar (½ × P(oyuncu natural, krupiye değil) ≈ .0259): KA ≈ **%5.68**.
- **Temel strateji** KA'yı yaklaşık %0.5'e ya da altına indirir.

### Kuralların KA'ya etkisi (topla)

| Kural | Δ KA |
|---|---|
| 2 / 4 / 6 / 8 deste | +%.32 / +%.48 / +%.54 / +%.57 |
| Sürekli karıştırıcı | +%.30 |
| Yumuşak ellerde double yok | +%.13 |
| Yalnız 10, 11'de double | +%.26 |
| Yalnız 11'de double | +%.78 |
| Hiç double yok | +%1.60 |
| Split sonrası double | −%.14 |
| As bölme yok | +%.18 |
| Çift bölme yok | +%.40 |
| Krupiye yumuşak 17'de çeker | +%.20 |
| Natural 6'ya 5 öder | +%1.39 |
| Natural eşit para öder | +%2.32 |
| Natural 2'ye 1 öder | −%2.32 |
| Beraberliği krupiye kazanır | +%9.00 |
| Geç / erken teslim | −%.06 / −%.62 |
| 21'in altında altı kart kazanır | −%.15 |

- **Las Vegas Strip kuralları** (S17, iki kartla double, as hariç 4'e kadar yeniden bölme, bölünmüş asa tek kart, DAS yok): %0.40 (1 deste) ile %0.97 (8 deste) arası.
- **Kuzey Nevada** (H17, yalnız 10/11'de double): +%0.46.
- **6'ya 5 iyi bir oyunun avantajını kabaca üçe katlar.**
  - Kontrol: yaklaşık 3 natural'lı 63 el × \\$10, \\$45 yerine \\$36 öder. \\$9 / \\$630 ≈ %1.42.
  - Kaynağı Super Fun 21'dir; orada 6'ya 5 cömert kurallarla dengelenmişti. Diğerleri yalnızca 6'ya 5'i kopyaladı.
- **Binion's'ın bayram dönemi 2'ye 1 natural'ları** (≤ \\$5 bahisler) oyunculara %2.32 verdi.
- **Örnek — elde dağıtılan bir oyun:** split yok (+.4), yalnız 10/11'de double (+.26), ama krupiye natural'ı 21'e çekerek berabere getirilebilir (yaklaşık −.5). KA ≈ %0.56.`,
  },
  b5b: {
    title: '5.2 Temel strateji ve yerel promosyonlar',
    md: `**Temel strateji**, her oyuncu elinin her açık karta karşı en iyi oyunudur. İlk kez Baldwin, Cantey, Maisel ve McDermott (JASA, 1956) tarafından yayımlandı; Aberdeen'deki dört Ordu matematikçisi.

### İki amacı
1. Krupiye zayıfken **masaya daha çok para koymak** (double, split), güçlüyken daha az.
2. **Krupiyenin önce patlamasına izin vermek:** patlama kartlarına (özellikle 4–6) karşı stiff'lerde durmak.

### Altı deste özeti (krupiye tüm 17'lerde durur)
- **Sert eller:**
  - 7–A'ya karşı 17'nin altındaki her sert elde çek.
  - 2–6'ya karşı 12+'da dur, ama **2 ya da 3'e karşı 12'de çek**.
- **Sert ellerde double:** 11'i as hariç; 10'u 10 ya da as hariç; 9'u 3–6'ya karşı double et.
  - Kitabın özet satırında 9 için "3–7" yazar; standart altı deste tabloları ve bu uygulama 3–6 kullanır.
- **Yumuşak eller:**
  - 19'un altındaki yumuşak ellerde asla durma; **yumuşak 18 ise 2, 7, 8'e karşı durur**.
  - Yumuşak 17 ve 18'i 3–6'ya, yumuşak 15–16'yı 4–6'ya, yumuşak 13–14'ü 5–6'ya karşı double et.
- **Çiftler:**
  - **Asları ve 8'leri her zaman böl.**
  - 4'leri, 5'leri, 10'ları asla bölme (5-5'i 10 gibi double et).
  - 9'ları 7, 10, A hariç böl. 7'leri 2–7'ye, 6'ları 3–6'ya, 2'leri ve 3'leri 4–7'ye karşı böl.
- **8'e karşı sert 15:** çek. Güçlü karta karşı 15'te çek; 15'in kazanmasının tek yolu krupiyenin patlamasıdır ve durmak daha sık kaybettirir.
- **Yumuşak 17'de çekmek** oyunculara "ikinci şans" diye satıldı. Aslında krupiyenin 17'sini oyuncuya zarar verecek kadar sık iyileştirir.
- **Split sonrası double'lı 4'ler:** 5 ve 6'ya karşı böl. 4 + {5, 6, 7, A} (4/13) iyi bir double eli yapar.
- **Teslim** (Tablo 5.3, güçlü kartlara karşı 15/16'da): 8-8'i böl, asla teslim etme.
  - P(kazanç) < %25 iken teslim doğrudur: oynamak $E = 2p - 1$, teslim $-0.5$ verir.

### Yerel promosyonlar (kurallar matematiği nasıl kaydırır)
- **Triple down** (Moskova): oyuncuya +%0.31; nakde çevirmedeki %35 vergiyle silinir.
- **Hard double** (Hart's Palace; ikisi de patlarsa double edilmiş bahis berabere): 4–6'ya karşı sert 12'yi double et. 12'de çekince P(patlama) = 4/13 ≈ %30.8, krupiye ise 4–6 ile %40'tan fazla patlar.
- **Tropicana'nın \\$1 sigortayı \\$1.50 gibi ödemesi:**

$$E = 3\\cdot\\tfrac{16}{52} - \\tfrac{36}{52} = \\tfrac{12}{52}$$

  - Natural'lar hariç her eli sigortala: toplamda $\\tfrac{12}{52}\\cdot\\tfrac{1}{13}\\cdot(1-\\tfrac{1}{21}) \\approx \\%1.7$ değerinde.
- **Jokerler:**
  - Sands, 3 wild joker: 21 yap, olmazsa 20, olmazsa 11 ya da as. +%1.8; birkaç gün sürdü.
  - Kewadin, joker ödemeyi ikiye katlar: +%1.3.
  - El Condado, joker = fazladan bir birim değerinde as: strateji değişmez.
- **Art arda natural bonusu** (Continental): el başına $2\\cdot\\tfrac{4}{52}\\cdot\\tfrac{16}{52} \\approx 1/446$. \\$500'da el başına \\$1.12 değerinde; \\$5 bahiste +%22.4.
- **8'e 5 natural'lar** (El Rancho): çift destede +%0.15.
- **Her 16'yı bölme** (Hide-Away): 10/6'yı bir 10'a (%13 avantajlı el) ve bir 6'ya çevirir.`,
  },
  b5c: {
    title: '5.3 Kart sayma: Hi-Lo, gerçek sayım, Illustrious 18, Fab 4, Hi-Opt I',
    md: `**Blackjack, elden ele bağımsızlığın olmadığı tek oyundur.** Kartların çıkması olasılıkları değiştirir.

### Tek destede natural, kart çıkarma

| Çıkan | P(natural) |
|---|---|
| hiçbiri | $2\\cdot\\tfrac{4}{52}\\cdot\\tfrac{16}{51} \\approx .0483$ (21'de 1) |
| bir as | $2\\cdot\\tfrac{3}{51}\\cdot\\tfrac{16}{50} \\approx .0376$ (−%22) |
| bir ikili | $2\\cdot\\tfrac{4}{51}\\cdot\\tfrac{16}{50} \\approx .0502$ |
| as ve on olmayan 7 kart | $2\\cdot\\tfrac{4}{45}\\cdot\\tfrac{16}{44} \\approx .0646$ (15'te 1) |
| 7 onluk | $2\\cdot\\tfrac{4}{45}\\cdot\\tfrac{9}{44} \\approx .0364$ |

### Hi-Lo (Yüksek-Düşük) sayımı
- **Etiketler:** 2–6 = +1, 7–9 = 0, 10–A = −1. Tam bir ayakkabı 0 sayar. Kartlar çıktıkça toplam **akan sayım (RC)**dır.
- **Gerçek sayım:**

$$\\text{TC} = \\frac{\\text{RC}}{\\text{kalan deste}}$$

  - Deste başına yüksek kart fazlasıdır. Kalan desteyi atık kutusundan tahmin et.
- **Yüksek kartlar oyuncuya neden yarar:** daha çok natural (oyuncuya 3'e 2 ödenir, krupiyenin aldığı ise yalnızca 1 birim) ve daha iyi double'lar.
- **İki kullanım:**
  1. **Bahis büyüklüğü.** Her +1 TC oyuncunun avantajına yaklaşık **%0.5** ekler.
  2. **Oyun sapmaları** (simülasyonla bulunan indeks sayıları).
- **Sigorta:** onlar kalan kartların 1/3'ünden fazlasıysa kârlıdır.
  - Görülmemiş 24 kartta 14 onluk varken 50 sentlik sigortanın $E = 1\\cdot\\tfrac{14}{24} - 0.5\\cdot\\tfrac{10}{24} > 0$.
  - Hi-Lo ile: TC ≥ +3'te sigortala (6 deste). Aslar da −1 sayıldığından TC onluk yoğunluğunun yalnızca bir göstergesidir.

### Illustrious 18 (Hi-Lo indeksleri)

| Oyun | TC |
|---|---|
| Sigorta | ≥ +3 |
| 10'a karşı 16'da dur | ≥ 0 |
| 10'a karşı 15'te dur | ≥ +4 |
| 5'e / 6'ya karşı 10'ları böl | ≥ +5 / ≥ +4 |
| 10'a karşı 10'u double et | ≥ +4 |
| 3'e / 2'ye karşı 12'de dur | ≥ +2 / ≥ +3 |
| A'ya karşı 11'i double et | ≥ +1 |
| 2'ye / 7'ye karşı 9'u double et | ≥ +1 / ≥ +3 |
| A'ya karşı 10'u double et | ≥ +4 |
| 9'a karşı 16'da dur | ≥ +5 |
| 2'ye karşı 13'te çek | ≤ −1 |
| 4'e / 5'e / 6'ya karşı 12'de çek | ≤ 0 / ≤ −2 / ≤ −1 |
| 3'e karşı 13'te çek | ≤ −2 |

- **Yalnız sigorta**, sayıma dayalı tüm oyun değişikliklerinin kazancının üçte birinden fazlasıdır.

### Fab 4 teslimleri
- 4'e karşı 14, TC ≥ +3'te; 10'a karşı 15, ≥ 0'da; 9'a karşı 15, ≥ +2'de; A'ya karşı 15, ≥ +1'de.
- **Kumarhaneler doğru teslim edeni izler** — bu bir sayıcıyı ele verebilir.

### Bir kartı çıkarmanın etkisi (Griffin modeli)

$$y = .14x_1 - .07x_2 - .18x_3$$

- $x_1$: kartın 17+'ya çevirdiği stiff'ler (12–16). $x_2$: patlattığı stiff'ler. $x_3$: on için 1, as için 4.
- A, 9 ya da 10'u **çıkarmak** oyuncuya zarar verir; 8 nötrdür; diğer her kart yarar.

### Aslar ve Hi-Opt I
- **Hi-Opt I:** 3–6 = +1; A, 2, 7–9 = 0; onlar = −1. **Asların yan sayımını** tut.
- **As düzeltmesi:** çeyrek deste başına birden fazla her as için 1 ekle, eksik her as için 1 çıkar; yalnızca bahis için.
  - Örnek: ilk 16 kartta 3 as (yaklaşık ¼ deste, 1 beklenir) 2 fazla dağıtıldı demektir. Düzeltilmiş sayım −2, TC $= -2/\\tfrac34 = -8/3$: en düşük bahsi koy.
- **Thorp'un Ultimate Count'u** (A −9, 2 +5, 3 +6, 4 +8, 5 +11, 6 +6, 7 +4, 8 0, 9 −3, T −7). Kullanmak için fazla ağır, ama **en önemli kartın 5 olduğunu** gösterir: 5'ler olmadan krupiye 16'larını ele çevirmekte zorlanır.`,
  },
  b5d: {
    title: '5.4–5.6 Blackjack varyasyonları, Kaliforniya oyunları, yan bahisler — sayılar',
    md: `### Varyasyonlar
- **Experto 21:** ilk başta sayıcının rüyası, ama kural değişiklikleri KA'ya %2.32 ekledi.
- **Double Exposure** (Epstein'ın Zweikartenspiel'i): krupiyenin iki kartı da açıktır; karşılığında beraberlikler kaybettirir ve natural'lar eşit para öder.
  - Aynı renk (suited) natural'ın 2'ye 1 ödemesi ortalama natural'ı $1\\cdot\\tfrac{15}{16} + 2\\cdot\\tfrac{1}{16} = 1.0625$'e 1 yapar; Strip kurallarına göre yaklaşık +%0.24 değerinde.
- **Jack Jack, Easy Jack, Crown Pontoon:**
  - Crown Pontoon her desteden dört onluk çıkarır; bu KA'ya yaklaşık %2 ekler. Bonusları bunu dengelemek için ne kadar büyük olmalı?
- **Black Jackpot:** "Krupiye Asla Kazanmaz" (berabere kalır); bedeli kuralların başka yerinde ödenir.
- **50 kartlık deste** (beş renkte as–10): sert 16'da çekmek %61.5 değil %50 patlatır. Sıradan temel strateji kumarhaneye yaklaşık %7.5 daha fazla verir (toplam ≈ %8).
- **Lucky 13s Blackjack:** 13 değerli kartlarla krupiye bir onlukta patlar.

### Kaliforniya oyunları
Kaliforniya sonuçların kartlarla belirlenmesini şart koşar; banker çoğu zaman bir oyuncudur ve tahsil ücreti uygulanır.
- **California Blackjack / No-Bust:** örneğin 9'a karşı 3♡7♡'yi double etmek $119/315 \\approx \\%37.8$ olasılıkla kaybedeni kilitler. Yukarı yuvarlanan %1 tahsil ücreti vardır.
- **California Aces:** jokerler 1/11 sayılır.
- **LA Blackjack:** 6 deste + deste başına 2 joker = 324 kart; jokerler 2 ya da 12 sayılır. 18'de beraberlik ≈ %1.77 olur; KA ≈ %1.33 ve banker'a aittir.
- **Hawaiian Blackjack:** teslime izin var, ama ücret iade edilmez.
- **No-Bust 21st Century Second Chance:** 8 deste + jokerler = 424 kart. P(11'i 21 ya da 22'ye çıkarmak) = 21/53.
- **Hot Action Blackjack.**

### Yan bahisler
- **Field bahsi:** $E = 1\\cdot\\tfrac{72}{169} + 2\\cdot\\tfrac{2}{169} - \\tfrac{95}{169} = -\\tfrac{19}{169}$, yani %11.24.
- **21 + 3** (iki kartın + krupiyenin açık kartı bir poker eli yapar): P(kazanç) .0867 (1 deste) ile .0970 (6 deste) arası.
  - 9'a 1'de: −%13.30 (1 deste), −%3.03 (6 deste).
  - 8'e 1'de: %21.97 (1 deste), %10.77 (sonsuz).
- **Lucky Ladies** (iki kartlık 20): Tablo 5.24 ödeme tablosunda %24.94.
- **Super 31:** elden sonra sonuçlanır.
- **Progressive 21.**
- **Over/Under 13:** Under $E = -.1006$; ilgili bir bahiste 10'a 1 %8.92 verir.
- **Red/Black** (krupiyenin açık kartının rengi).
- **Flip Card.**
- **Pick 'Em:** 18 bahsi %0.31 ile neredeyse adildir.
- **Spanish 21 Super Bonus:** onların çıkarılması, kural bonuslarından önce oyuncuyu %2 geride başlatır.
- **WINSURE:** %10'luk yan sigorta.
- **Super 4 Progressive.**
- **Destiny 21:** satıcı ana bahsin ≤ %20'sini önerir.

### Dört oyundan çıkan pratik kural
Kasa avantajını **ödeme tablosu ile gerçek oranlar** belirler. Dev bir en üst ödülü olan yan bahsin avantajı neredeyse her zaman iki basamaklıdır.`,
  },
};
