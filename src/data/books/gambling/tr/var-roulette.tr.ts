/**
 * Turkish versions of the roulette "variations" lessons in ../bollmanVar.ts (same ids, numbers and formulas).
 * KA = kasa avantajı (HA).
 */
import type { GLessonTr } from './bollman.tr';

export const VAR_ROULETTE_TR: Record<string, GLessonTr> = {
  'v2-3': {
    title: '2.3 Yeni çarklar, oyun oyun',
    md: String.raw`Yeni rulet *oyunları* nadirdir, çünkü standart dışı bir çark pahalıdır; "yeni" rulet çoğunlukla standart çarkta yeni **bahisler**dir. Bu bölüm çarkı gerçekten değiştiren oyunlara bakar.

### Riverboat Roulette (2012)
- 36 sayının 32'si ayrıca **ikinci bir renk** taşır. Sıfırların yanındaki sayılar (1, 2, 9, 10, 13, 14, 27, 28) **beyaz**dır; diğer altı renk komşu sayı bloklarıdır ("mahalleler"). 25, 26, 35 ve 36'nın ikinci rengi yoktur.
- **Beyaz**, 8 sayıya tek spinlik bir bahistir. Formül ödemesi $\frac{36-8}{8} = 3\tfrac12$'ye 1, yani 7'ye 2'dir; KA her zamanki %5.26'dır. Kumarhanenin yarım dolarlık fişi yokken tek tutarlı bahis yap: \$5'lık bahis \$17.50 yerine \$17 ödenir ve KA **%7.37**'ye çıkar.
- **Mahalle** bahsi (diğer altı renk), rengin **beyazdan önce** gelmesine oynanır; başka her şey beraberliktir ve bahis masada kalır. Bahsi yalnızca $x$ mahalle sayısı ve 8 beyaz sonuçlandırır:

| Renkler | $x$ | Ödeme | Sonuçlandıran sayılar | Sonuçlanan bahis başına KA |
|---|---|---|---|---|
| Turkuaz, sarı | 3 | 2'ye 1 | 11 | $2/11 = \%18.18$ |
| Pembe, mor | 4 | 8'e 5 | 12 | %13.33 |
| Turuncu, mavi | 5 | 7'ye 5 | 13 | %7.69 |

- Turkuaz: $E = 2\cdot\frac{3}{11} - 1\cdot\frac{8}{11} = -\frac{2}{11}$.
- **Sonuçlanan bahis başına mı, spin başına mı.** Beraberlikleri 38 sayının hepsinde 0 sayarsak turkuazın spin başına beklentisi $2\cdot\frac{3}{38} - \frac{8}{38} = -\frac{2}{38}$, yani **spin başına %5.26**.
  - Bahis ortalama $\frac{38}{11} = 3\tfrac{5}{11}$ spin sürer.
  - $3\tfrac{5}{11} \times \%5.26 = \%18.18$ — iki bakış uyuşur.
  - Spin başına pembe/mor %4.21, turuncu/mavi %2.63: sıradan bir bahisten iyi. Yani hangi "KA"yı söylediğin önemlidir.

### Super 62 Roulette
- 62 cep: 1–60, 0 ve 00. $n$ sayıya bahis $\frac{60-n}{n}$'ye 1 öder; her standart bahiste $E = -\frac{2}{62} = -\frac{1}{31}$, KA **%3.23** — Amerikan çarkından iyi, çünkü ödeme kazanma şansının düştüğünden daha hızlı artar.
- **Rakam bahisleri** (çıkan sayıda bir rakam bulunur): 1–5 rakamları 15 sayıda (3'e 1), 6 rakamı 7 sayıda (7'ye 1), 7, 8, 9 ve 0 rakamları 6 sayıda (9'a 1) geçer.
  - Hepsi $\frac{60-n}{n}$ kalıbına uyar (%3.23), **6 hariç**: $E = 7\cdot\frac{7}{62} - \frac{55}{62} = -\frac{6}{62}$, KA **%9.68**, üç kat kötü.

### Alphabetic Roulette (Fitzgerald's, Las Vegas)
- 25 cep: A'dan X'e artı avantajı sağlayan tek bir **YZ** cebi. 1, 2, 3, 4, 6 ya da 12 harfe bahis; 4 harflik renk blokları; kumarhanenin bir kelimeyle etiketleyebileceği iki özel alan (örneğin TROPICANA'nın 2'ye 1'lik 8 farklı harfi).
- $n$ harf $\frac{24-n}{n}$'ye 1 öder; 24 cepli çarkta adil olurdu, dolayısıyla $E = -\frac{1}{25}$: her standart bahiste **%4**.
- **Bonus Box:** az önce çıkan harfin tekrar gelmesine bahis.
  - İlk tekrar \$23 öder (sıradan %4).
  - Bırak devam etsin: ikinci tekrar \$550 öder. $E = 550\cdot\frac{1}{625} - \frac{624}{625} = -\frac{74}{625}$, KA **%11.84**.
  - Bir daha: üçüncü tekrar \$14.400 öder. $E = 14400\cdot\frac{1}{25^3} - \left(1 - \frac{1}{25^3}\right)$, KA **%7.83**.
  - En iyi Bonus Box stratejisi: bu bahsi yapmamak.

### Fast Action Roulette (Marina Bay Sands, 2020)
- 40 cepli çark: 1–36 artı 0, 00, **S** (000 gibi) ve **M** logosu (0000 gibi). Standart ödemelerle bu %10 avantaj olurdu. Dengelemek için her spinde **10 rastgele Bonus sayısı** yanar. Masa düzeninde 4 sayılık 10 sıra vardır. Yalnızca dört bahis vardır:
  - **Tek sayı:**
    - Normalde 35'e 1, Bonus sayısıysa 40'a 1, sırasındaki 4 sayının hepsi Bonus ise 80'e 1 öder (Super Bonus).
    - Kazanan sayı $\frac{10}{40} = \frac14$ olasılıkla Bonus sayısıdır. Bütün sırası $p = \binom{36}{6}/\binom{40}{10} = \frac{21}{9139}$ ile Bonus'tur.
    - $$E = \left[35\cdot\tfrac34 + 40\left(\tfrac14 - p\right) + 80p\right]\tfrac{1}{40} - \tfrac{39}{40} \approx -0.0665$$
    - KA **%6.65**; Amerikan (%5.26) ile Sands (%7.69) arasında.
  - **Bonus Win:** kazanan sayı bir Bonus sayısıdır, 2'ye 1. $E = 2\cdot\frac14 - \frac34 = -0.25$: KA **%25** (5'e 2 ödeseydi %12.5). Gizli bir 10 sayılık bahistir.
  - **Super Bonus Win:** kazanan sayı bir Super Bonus sırasındadır, 350'ye 1. $E = 351p - 1$: KA **%19.35**.
  - **Scattered Bonus:** her sırada bir Bonus sayısı, 700'e 1. $4^{10}$ kazanan küme var; $P = 4^{10}/\binom{40}{10} \approx \frac{1}{808}$: KA **%13.28**.
- **Bir split bahsi tasarlamak (Örnek 2.10).**
  - İki sayı. Hiçbiri $\frac{29}{52}$, tam biri $\frac{20}{52}$, ikisi birden $\frac{3}{52}$ olasılıkla Bonus sayısıdır.
  - 17'ye 1, $X$ ve $Y$ ödemeleriyle: $E = \left[17\cdot\frac{29}{52} + X\frac{20}{52} + Y\frac{3}{52}\right]\frac{2}{40} - \frac{38}{40}$.
  - KA'yı %5.26 ile %7.69 arasında tutmak $830.05 \le 40X + 6Y \le 880.59$ gerektirir.
  - Örneğin $X = 18, Y = 22$ %6.63 verir. $X = 17$ ile (tek Bonus sayısına ek ödeme yok) $26 \le Y \le 33$ arasındaki her değer olur; 30'a 1 %6.25 verir.

**Çıkarım:** yeni bir çarkı değerlendirmek için $E = \frac{\text{ödeme}\times\text{kazanma yolları} - \text{kaybetme yolları}}{\text{tüm sonuçlar}}$ kullan — ve avantajın sonuçlanan bahis başına mı, spin başına mı verildiğini netleştir.`,
  },
  'v2-4': {
    title: '2.4 Elektronik rulet oyunları',
    md: String.raw`Elektronik versiyonlar krupiyeyi ve diğer oyuncuları kaldırır — ve çoğu zaman ödeme tablosunu sessizce değiştirir. Oynamadan önce ödemeleri oku.

### "1 için" ve "1'e"
- Elektronik bir Amerikan oyununun ödeme tablosu (Rivers Casino, Des Plaines, Illinois): straight 1 **için** 32, split 1 için 16, street 1 için 11, corner 1 için 9, basket 1 için 7, double street 1 için 6, düzine 1 için 3, eşit para 1 için 2.
- "1 için x" bahsi de içerir: 1 için 32, canlı oyunun 35'e 1'ine karşı **31'e 1**'dir.
- **"1 için" ödemelerde kısayol:** bahsi her zaman gitmiş say ve ödeneni geri ekle. $E = 32\cdot\frac{1}{38} - 1 = -\frac{6}{38}$: KA **%15.79**, canlı oyunun üç katı.
- Split: $16\cdot\frac{2}{38} - 1$, **%15.79**. Street: $11\cdot\frac{3}{38} - 1$, **%13.16**.
- Corner, double street, düzine ve eşit para canlı oyunun %5.26'sını korur; basket canlı %7.89'unu korur.

### The Lucky One (Ohio Piyangosu keno eki, 2018)
- Her 4 dakikada 1–36 arasından bir sayı çekilir. **Sıfır yok** — ödeme tablosunu okuyana kadar adil görünür.
- Tek sayı 1 için 24, yani 35'e 1'lik şansa 23'e 1 öder: $E = 24\cdot\frac{1}{36} - 1 = -\frac13$. KA **%33.3**.
- Tek/Çift/Düşük/Yüksek 1 için 1.50 öder (dolar başına 50 sent kâr): KA **%25**. "Eşit para" denemez.
- Piyangolar avantajı ödeme tablosundan alır ve bu bir kumarhanenin avantajından çok daha büyüktür.

### Mini Roulette (çevrimiçi)
- 13 cep: 1–12 artı 0. $n$ sayıya bahis $\frac{12-n}{n}$'ye 1 öder.
- La partage kuralı: 0'da kaybeden bahisler yalnızca yarısını kaybeder.
  - $$E = \tfrac{12-n}{n}\cdot\tfrac{n}{13} - \tfrac12\cdot\tfrac{1}{13} - \tfrac{12-n}{13} = -\tfrac{1}{26}$$
  - KA **%3.85**; Avrupa ile Amerikan arasında.
- Yarı iade olmadan: $E = -\frac{1}{13}$, KA **%7.69** — jackpot'u olmayan bir oyun için fazla yüksek. 0'a tek sayı bahsi iadeyi kullanamaz, o yüzden %7.69'da kalır.

### 100 To 1 Roulette (çevrimiçi, caesarscasino.com)
- 105 cep: 1–100 artı sıfır gibi davranan beş sembol.
- 1, 2, 3 (en üst sıradan iki sayı artı bir sembol), 4, 5 (tüm semboller), 10 ("street": bir sıra ya da sütun), 15 ("avenue": semboller artı 1–10), 20 ve 50 sayıya bahisler.
- Formül $\frac{100-n}{n}$'ye 1'dir ve **%4.76** verir ($5/105$).
- **İstisna 1:** tek sayı 99'a 1 değil 100'e 1 öder. $E = 100\cdot\frac{1}{105} - \frac{104}{105} = -\frac{4}{105}$: KA **%3.81**. Vitrindeki bahis en iyi bahistir.
- **İstisna 2:** avenue $\frac{85}{15} = 5\tfrac23$'e 1 ödemeli. 11'e 2'ye yuvarlanınca **%7.14**'e mal olur; oysa bir bilgisayar tam kesir ödeyebilirdi.

### Chinese Roulette (Win Systems, 2018)
- Standart Avrupa çarkında, şans için 8 rakamı biçiminde bir video masa düzeni.
- $\frac{36-n}{n}$'deki tek boşluğu doldurur: 3'e 1'lik **9 sayı** bahsi (%5.26). Dokuz sayı, elemente göre gruplanmış (ağaç, ateş, metal, su) üç burç hayvanı street'idir (her biri ayrıca 11'e 1'lik street bahsidir).
- **Sıfır 50/50 koruması:** 0 gelince bir kart açılır. 8 ya da üstü (8'den asa: 13 değerin 7'si) tüm bahisleri iade eder; 0'da olmayan bir bahis sıfırda yalnızca $\frac{6}{13}$ oranında kaybeder.
  - $$E = \tfrac{36-n}{n}\cdot\tfrac{n}{37} - \left(\tfrac{36-n}{37} + \tfrac{1}{37}\cdot\tfrac{6}{13}\right) = -\tfrac{6}{481}$$
  - Bu %2.70 yerine **%1.25** eder.

### Double Bonus Spin Roulette (IGT)
- Amerikan çarkı artı 1.5 cep genişliğinde sarı bir **Bonus cebi**; "çark" 39.5 yuvalıdır. Bonus'a düşmek, tüm bahisler masada kalarak **iki bedava spin** verir.
- $Z(n)$, $n$ sayılık bahiste iki bonus spinindeki kazanç olsun; $p = \frac{n}{39.5}$ ve $q = 1 - p$:
  - $Z = -1$ olasılık $q^2$, $\frac{36-n}{n}$ olasılık $2pq$, $2\cdot\frac{36-n}{n}$ olasılık $p^2$.
  - $E[Z(n)] = \frac{2844 + 453n - 89n^2}{6241}$; yalnızca $n \le 8$ için pozitif.
- Toplamda:
  - $$E(n) = \tfrac{36-n}{n}\cdot\tfrac{n}{39.5} - \tfrac{38-n}{39.5} + E[Z(n)]\cdot\tfrac{1.5}{39.5} = \tfrac{-16432 + 1359n - 267n^2}{493039}$$

| $n$ | 1 | 2 | 3 | 4 | 6 | 12 | 18 |
|---|---|---|---|---|---|---|---|
| KA | %3.11 | %3.00 | %2.99 | %3.10 | %3.63 | %7.82 | %15.92 |

- İç bahisler yaklaşık %3'tür; düzineler ve eşit para bahisleri cezalandırılır.
- **Sarı bahisler** 12'ye 1 (tek sarı), 6'ya 1 (sarı artı bir sıfır) ya da 4'e 1 (sarı artı iki sıfır) öder; bonus turunda bir spin kazanırsa kazanç ×10, ikisi kazanırsa ×100'dür.
  - Tek sarı, $p = \frac{1.5}{39.5}$ ile: $E = \left(12q^2 + 120\cdot2pq + 1200p^2\right)p - q \approx -0.1416$; yani **%14.16**.
  - 00 ile split sarı: 00 6'ya 1 öder ama bonus turu başlatmaz. $E = p\left[6q^2 + 120(p+r)q + 600(p+r)^2\right] - q + 6r \approx -0.2235$; burada $q = \frac{37}{39.5}$ ve $r = \frac{1}{39.5}$.

### Lightning Launch Roulette (Scientific Games, 2018)
- Her birinin renkli bir topu olan dört oyunculu bir video oyunu. \$1'lık **Bonus bahsi**, 4 topun hepsine göre değerlendirilen tek sayıdır: 1 top 1 için 5, 2 top 1 için 75, 3 top 1 için 1000, 4 top 1 için 10.000 öder.
- Sayına düşen top sayısı binomdur, $X \sim B\!\left(4, \frac{1}{38}\right)$; dolayısıyla $P(\text{kazanç}) = 1 - \left(\frac{37}{38}\right)^4 \approx \%10.1$.
- $$E = 10000\,B(4) + 1000\,B(3) + 75\,B(2) + 5\,B(1) - 1 \approx -0.1429$$
- KA **%14.29**. Bir top yakalamak, top başına 35'e 1'lik bir şansa yalnızca 4'e 1 öder.`,
  },
  'v2-5': {
    title: '2.5 Kartlı rulet (Kaliforniya, Oklahoma)',
    md: String.raw`Kaliforniya yasası zarın ya da topun bir bahsi belirleyen **tek** araç olmasını yasaklar; oradaki kabile kumarhaneleri de buna uyar. Oklahoma'nın 2004 anlaşması da 2018'deki değişikliğe kadar craps ve ruleti dışarıda bırakmıştı. Tasarımcılar ruleti **kartlarla** belirleyerek ve Amerikan oranlarını koruyarak cevap verdi.

### Doğrudan ikameler
- **Mystery Card Roulette** (INAG): 38 işaretli kart, çark gibi dönen bir kart rafının 38 yuvasına karıştırılır; bir ibre kazanan kartı seçer.
- **Spinette** (Firelake Grand, Shawnee OK): 38 oyun kartı — her renkte 9 artı iki yeşil joker. Kartlara, kart gruplarına ya da bütün bir **renge** (9 kart, 3'e 1; Chinese roulette'in element bahisleri gibi) oynanır.
- **Card-Based Roulette** (Riverwind, Norman OK): 38 karttan üç kart açılır; ortadaki kart okunur ve bir video çark sonucu gösterir.
- Bunların hepsi Amerikan ruletinin %5.26'sını yeniden üretir.

### Richer Roulette (Valley View Casino, Kaliforniya)
- Üç halkalı bir "çift aksiyon" çarkı: 38 boş dilimli bir dış halka, 38 sayı karosunu kapalı tutan bir orta halka ve 38 boşluk arasında **2 kupa ve 4 maça** olan bir iç halka.
- Tek sayıya **Richer Bonus**, sayın gelir *ve* bir renk sembolüyle hizalanırsa kazanır. Kupa \$300 (sembolün 3'te 1 şansı), maça \$100 öder.
- $P(\text{kayıp}) = \frac{37}{38} + \frac{1}{38}\cdot\frac{32}{38} = \frac{719}{722}$. \$100'lık kazancın olasılığı $\frac{2}{722}$, \$300'lık kazancınki $\frac{1}{722}$.
- $E = 100\cdot\frac{2}{722} + 300\cdot\frac{1}{722} - \frac{719}{722} \approx -0.3033$: **%30.3**; herhangi bir masadaki en kötü bahislerden.

### Triple Flop Roulette (Orchid Casino, Aruba, 2018)
- 38 kart: 6'lardan aslara (36) artı **iki joker**. İlk kart sıradan rulet bahislerini sonuçlandırır (jokerler 0 ve 00 gibidir, standart ödemeler). Sonra **3 kartlık bir poker eli** için iki kart daha çekilir; orada joker wild'dır ve en iyi eli yapan değeri alır.
- **Bir rengi kapsamak:** her biri \$1 olan üç street bahsi (6–8, 9–J, Q–A). 9 kartta \$9 kazan, 29'da \$3 kaybet: \$3'a $E = -\frac{6}{38}$, bilinen %5.26.
- **Poker bahisleri:**
  - Çift 2'ye 1 (aslar 5'e 1); kent 7'ye 1; flush 11'e 1; straight flush 40'a 1; üçlü 50'ye 1.
  - Royal Jackpot: karo royal 1000'e 1, diğer doğal royal'ler 250'ye 1, jokerli royal 100'e 1.
  - Straight flush'lar kent ve flush bahislerini de öder, ama üçlüler çift bahsini **ödemez**.
  - A♡ 7♢ joker bir **as** çiftidir (5'e 1). A♣ 8♣ joker bir **flush**'tır (joker = K♣).
- **Çift bahsi.** $\binom{38}{3} = 8436$ el. İki jokerli eller straight ya da royal flush olur, bu yüzden asla çift sayılmaz.
  - Doğal çiftler, 6'lardan papazlara: $8\cdot\binom42\cdot32 = 1536$.
  - Doğal aslar: $6\cdot32 = 192$.
  - Jokerli çiftler: joker *en yüksek* kartınla eşleşir, ama yalnızca kent ya da flush yapamıyorsa. Bu yüzden jokerli 6, 7 ya da 8 çifti yoktur. Jokerli 9 çifti başka renkte bir 6 ister (3 yol), 10'larda 6 yol, J 9, Q 12, K 15. Toplam $2\cdot4\cdot45 = 360$.
  - Jokerli aslar: $2\cdot4\cdot18 = 144$.
  - $$E = 2\cdot\tfrac{1536+360}{8436} + 5\cdot\tfrac{192+144}{8436} - \tfrac{6204}{8436} \approx -0.0868$$
  - **%8.68** — rulet bahislerinden kötü.
- **Flush bahsi:** $4\binom93 = 336$ doğal flush, tek jokerle $2\cdot4\binom92 = 288$, iki jokerle 36. $P = \frac{660}{8436} \approx 0.0782$; 11'e 1'de KA **%6.12**.
- **Royal Jackpot:** 4 doğal royal ve 36 jokerli royal (24'ü tek, 12'si iki jokerle).
  - $E = \frac{1000 + 3\cdot250 + 36\cdot100}{8436} - \frac{8396}{8436} \approx -0.361$: **%36.1**.
  - Düzeltmeler: her doğal royal'e 1000'e 1 öde → %9.44. 1500'e 1'lik bir "günün rengi" ve diğerleri 1000'e 1 → %3.51. Jokerli royal'ler 150'ye 1 → %14.77, ama 200'e 1'de *oyuncu* %6.57 avantaj alır.

### Pala Roulette (Pala Casino, Kaliforniya)
- 12 kırmızı, 12 beyaz, 12 mavi ve 2 yeşil cepli bir çark. Rulet sayılarından oluşan 38 kartlık desteden her renge bir tane olmak üzere dört kapalı kart açılır; cebin rengi hangi kartın çevrileceğini seçer. Her bahis Amerikan oranlarını korur.
- **Super Green Bet:** top yeşile düşer **ve** kart 0 ya da 00'dır; 275'e 1. İki olay bağımsızdır, bu yüzden $P = \left(\frac{2}{38}\right)^2 = \frac{1}{361}$ ve KA **%23.55**.
- Bunu olağan $\frac{1}{19}$'a indirmek için: $\frac{x - 360}{361} = -\frac{1}{19}$, $x = 341$'e 1 verir.

### 2018 sonrası Oklahoma: spin başına sabit ücret
- Top ve zar oyunları yasallaştı, ama kart salonu geleneği sürdü: \$5'lık asgari bahsin üstüne **spin başına \$1 ante**.
- Eşit para bahsine \$5: $E = 5\cdot\frac{18}{38} - 5\cdot\frac{20}{38} - 1 = -\frac{48}{38}$; KA $= \frac{48}{190} = $ **%25.26**.
- \$N bahiste: $E(N) = \frac{-2N - 38}{38}$, dolayısıyla $\text{KA} = \frac{1}{19} + \frac{1}{N}$. Bahis büyüdükçe düşer: \$100'da **%6.26**.
- Basket hariç her bahis aynı davranır (\$5'lık tek sayı bahsi de %25.26). \$5'lık basket bahsi **%27.89**'a mal olur.
- Sabit ücret küçük bahisçilere bir vergidir.

### Joker Seven (İngiliz yolcu gemileri, 1960'lar)
- 54 kartlık desteden (2 joker) 7 kartlık eller, her elde karıştırılır. Bahisler renk, çift ve "prial"lar (üçlü) üzerinedir. Jokerlerin rengi ya da değeri yoktur; yalnızca iki joker birlikte bir çift sayılır.
- **No Pair** ve **Two Pairs** ikisi de 3'e 1 öder. Hangisi daha olası?
  - Çift yok: $\frac{\binom{13}{7}4^7 + 2\binom{13}{6}4^6}{\binom{54}{7}} \approx 0.2381$.
  - İki çift (kare iki çift sayılır): her biri joker sayısına göre ayrılan 8 yapı. Ana yapı AABBCDE tek başına 0.2015'tir ve toplam **0.2265**'tir.
- KA: No Pair **%4.75**, Two Pairs **%9.40**. Olasılıktaki küçük bir fark avantajı neredeyse ikiye katlar.`,
  },
  'v2-6': {
    title: '2.6 Rulet yan bahisleri, tek tek',
    md: String.raw`**Yan bahis**, mevcut bir oyuna eklenen ayrı bir bahistir. Tasarımcılar sever, çünkü ana oyun zaten kumarhanededir. Kumarhaneler sever, çünkü çoğunun avantajı çok daha yüksektir: %0.5'le \$100 ve %25'le \$2, kumarhaneye ikisi de 50 sent kazandırır. **Progresif** jackpot'lar bir başlangıç tutarından başlar ve vurulana kadar her bahsin bir payıyla büyür.

Karşılaştırma için: blackjack'in ana bahsi %0.5–5 (Lucky Ladies yan bahsi %24.94). Bakara Player %1.36, Banker %1.17. Craps Pass %1.41 (Field %5.56, All Tall/Small %7.76). Amerikan ruleti %5.26 (Colors %4.34, WINGO %3.78).

### Newar bahisleri (Golden Nugget, Londra, 1965–2014)
- Avrupa çarkında: kırmızı-çift ya da siyah-tek sayılara, 3'e 1. Sıfır 2'ye 1 öder.
- 8 kazanan sayı artı sıfır: $E = 3\cdot\frac{8}{37} + 2\cdot\frac{1}{37} - \frac{28}{37} = -\frac{2}{37}$; yani **%5.41**. Normal bir Avrupa bahsinin %2.70'inin iki katı.

### Prime Time
- Çarkta 11 asal var: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31. Bahis asal spin **serisinin uzunluğuna**dır: 1 → 1'e 1, 2 → 3'e 1, 3 → 6'ya 1, 4 → 10'a 1, 5 → 20'ye 1, 6 → 50'ye 1, 7 → 299'a 1.
- 1'e 1'den tek asal, bir düzineden (2'ye 1'den 12 sayı) kötüdür.
- $k \le 6$ için $P(\text{tam } k) = \left(\frac{11}{38}\right)^k\frac{27}{38}$, ve $P(7) = \left(\frac{11}{38}\right)^7 \approx \frac{1}{5871}$ (bahis 7'de durur).
- $E = \sum_k A(k)P(k) - \frac{27}{38} \approx -0.0722$: **%7.22**.

### WINGO (Stanley Roberts, 1990)
- Eşit para bahsini *kazandıktan* sonra "WINGO!" diye bağır: bahis ödenmek yerine 5 basamaklı bir merdivene çıkar. Aynı eşit para seçiminde 5 spin daha kazanmalıdır; sıfırlar berabere sayılır (ilerleme yok). Tepeye ulaşmak \$1'a \$64 öder ve merdivene çıkan bahis geri çekilemez.
- $p = \frac{18}{38}\left(\frac12\right)^5 = \frac{18}{1216}$; $E = 65p - 1 \approx -0.0378$: **%3.78**, ana bahsin %5.26'sından *iyi*.
- Merdiven gerçek oranla öder — ve merdivendeyken sıfırlar zarar vermez.

### Colors (Orleans, Las Vegas, 2008)
- Rengin art arda üç spin gelirse 8'e 1. $P = \left(\frac{18}{38}\right)^3 = \frac{729}{6859} \approx 0.1063$; $E = -\frac{298}{6859}$: **%4.34**, Amerikan masasındaki en iyi bahis.
- Avrupa çarkında $P = \left(\frac{18}{37}\right)^3$ ve $E = +\frac{1835}{50653} \approx +\%3.6$: **oyuncu** avantajı. Bunu sunan bir kumarhane hata yapmıştır — otur.

### Roulette Rage (İngiltere, Mississippi)
- Yalnızca renk değiştikten hemen sonra açılır (sıfır bir seriyi bitirir ama bahsi açmaz). Yeni rengin seri uzunluğuna göre öder: 4 → 5'e 1, 5 → 8'e 1, 6 → 15'e 1, 7 → 20'ye 1, 8 → 40'a 1, 9 → 60'a 1, 10 → 100'e 1, 11 → 200'e 1, 12 → 400'e 1, 13 → 1000'e 1, 14 → 2000'e 1.
- Avrupa çarkı: her spin seriyi $\frac{18}{37}$ ile uzatır. 4+ seri $\left(\frac{18}{37}\right)^4 \approx 0.056$, yaklaşık 18'de 1.
- En düşük tablo: **%17.00**. 3'lük seriye eşit para eklemek bunu %5.18'e getirir. Onaylı alternatif tablo (4–7 için 6, 10, 20, 30'a 1) **%4.61** verir.

### Pro-Aggressive Roulette (patent 2004)
- **Her spinde** yapılan progresif bir bahis.
  - **Küçük jackpot:** art arda üç spin masa düzeninde üçlü bir çizgi oluşturur — sıra, sütun ya da çapraz, herhangi bir sırayla.
  - **Büyük jackpot:** 0, 00 ve 2'nin oluşturduğu "V".
  - Bir spin olası bir çizgiyi uzatamadığı anda dizi biter; yenisi o sayıdan başlar.
- Büyük: $\frac{3}{38}\cdot\frac{2}{38}\cdot\frac{1}{38} = \frac{6}{54872} \approx \frac{1}{9145}$.
- Küçük, 34 gibi bir **köşeden** başlarsa: yalnızca 6 ikinci sayı çizgiyi canlı tutar, sonra tam 1 üçüncü sayı. $P = \frac{1}{38}\cdot\frac{6}{38}\cdot\frac{1}{38}$, V ile aynı.
- 17 gibi **merkezi** bir sayıdan: içinden 6 çizgi geçer, dolayısıyla 10 ikinci sayı işe yarar. Sekizi 1 tamamlayıcı sayı, ikisi (14, 20) 2 tamamlayıcı sayı bırakır: $P = \frac{8 + 4}{54872}$, köşenin iki katı.
- 36 başlangıç sayısının hepsi üzerinden toplam: yaklaşık **0.0067 (149'da 1)**.

### Rainbow Bet (INAG, 2015 — Riverboat Roulette'in yerine)
- Üç sayılık her sıra bir halka rengi alır: her biri 3 sayılık 8 farklı renk artı dört **beyaz** sıra.
- Bahis: beyaz ya da yeşil (38'in 14'ü) ya da tekrar eden bir renk gelmeden önce art arda 3 ya da daha fazla **farklı** renk. Ödemeler "1 için"dir: 3 → 2, 4 → 5, 5 → 10, 6 → 25, 7 → 200, 8 → 1000.
- Tam 3 renk: $\frac{24}{38}\cdot\frac{21}{38}\cdot\frac{18}{38}\cdot\frac{9 + 14}{38} \approx 0.1001$. Genel olarak her yeni renk havuzdan 3 sayı çıkarır ve "dur" kümesine 3 sayı ekler.

| Renk sayısı | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| P | .3684 | .2825 | .1837 | .1001 | .0447 | .0157 | .0041 | .00071 | .00006 |

- $E = \sum \text{ödeme}\cdot P - 1 = -0.1137$: **%11.37**, standart bir bahsin iki katından fazla.
- **Alternatif tablo:** yalnızca 6, 7 ve 8 renk için öder (1 için 50, 500, 2000). Bollman'ın çözümlü satırı en üst ödül için **5000** kullanır ve $-0.1353$ bulur. Tablosunda basılı 2000 ile avantaj aslında **%31.8**'dir; yani metin ve tablo uyuşmaz.

### Roulette Royale (çevrimiçi, Avrupa) — *zorunlu* yan bahis
- Her spinde sayının tekrar edeceğine ayrıca \$1 yatırmak zorundasın. 2'lik seri \$15, 3'lük \$200, 4'lük \$3000 öder; art arda 5 progresifi kazanır (olasılık $\frac{1}{37^4} = \frac{1}{1874161}$).
- \$40.000'lık jackpot'la: $E = \frac{15}{37} + \frac{200}{37^2} + \frac{3000}{37^3} + \frac{40000}{37^4} - \frac{36}{37} \approx -0.341$.
- \$1'lık eşit para bahsine eklenince: \$2 bahiste $-0.0270 - 0.341 = -0.368$, KA **%18.4**.
- Yalnızca $\frac{J}{37^4} > 0.3622$ olduğunda pozitife döner; yani seriyi paylaşan oyuncu başına en az **\$678.913** jackpot.

### Lucky Ball (elektronik ekran, Avrupa çarkı)
- Dört rastgele sayı kırmızı, yeşil, mavi ve sarıya atanır; bonus için bir renk seçilir. Renkli sayın $A$'ya 1, rengi bonus rengiyse (olasılık ¼) $B$'ye 1 öder:

| Renk | Kırmızı | Yeşil | Mavi | Sarı |
|---|---|---|---|---|
| A / B | 6 / 120 | 12 / 100 | 20 / 75 | 25 / 60 |

- $E = \left(\frac34A + \frac14B\right)\frac{1}{37} - \frac{36}{37} = \frac{3A + B - 144}{148}$. Her renkte $3A + B < 144$.
- En iyisi kırmızı, **%4.05** — yine de düz tek sayı bahsinden (%2.70) kötü.

### Touchdown Roulette (Interblock, Borgata, 2013)
- \$1–5'lık bir yan bahis. 0 ya da 00 bir "futbol maçı" başlatır: sonraki 4 spin topu orta sahadan çıkan rengin tarafına taşır.
  - Yarda: 1–10 → 3 yd, 11–20 → 5, 21–30 → 10, 31–36 → 15, sıfırlar → 0.
  - Bitiş yarda çizgisine göre ödemeler: touchdown 500'e 1; 1–10 → 250'ye 1; 11–20 → 75'e 1; 21–30 → 50'ye 1; 31–40 → 25'e 1; 41–49 → 10'a 1; orta saha iki tarafa 5'e 1; kaybeden takım eşit para alır.
  - Örnek: 36K, 4S, 26S, 23K Kırmızı'nın 38'inde biter → Kırmızı 25'e 1 öder.
- Sıfır olmayan her ilk spin kaybettirir: $\frac{18}{19}$. (Avrupa çarkında oyun son sayının tekrarıyla da başlar: kayıp $\frac{35}{37}$.)
- Touchdown 4 spinin hepsinin tek renkte olmasını ister: dört 15; üç 15 artı bir 5 ya da 10; ya da iki 15 ve iki 10. Renk başına $P = \frac{81 + 1080 + 1350}{38^4} = \frac{2511}{2085136} \approx \frac{1}{830}$; \$1'ın yaklaşık 3.2 senti değerinde.
- Tam bilgisayar sayımı: KA **%9.00**, menüsündeki en kötü bahis. Oyun başladığında ortalama ödeme \$16.29'dur.

### Roul 8 (Grand Casino Brüksel) — çark artı üç zar
- Her zarın bir yüzünde ∞ vardır. Ödemeler (1 için):
  - Top 8'e düşerse: 3 ∞ için 888, 2 için 88, 1 için 8, hiç yoksa 4.
  - Aksi halde: 3 ∞ için 88, 2 için 2, 1 ya da hiç için hiçbir şey.
- $P(\text{hiçbir şey}) = \frac{36}{37}\left[\left(\frac56\right)^3 + 3\left(\frac56\right)^2\frac16\right] = \frac{100}{111} \approx 0.90$. En üst ödül ($\frac{1}{7992}$) 11.1 sent değerindedir.
- KA Avrupa'da **%5.46**, Amerikan'da **%6.51**: bir yan bahis için alışılmadık derecede makul.

### Jackpot Streets Double Six — street bahsi artı 2d6
- Street'in 6'sız gelir → 5'e 1. Bir 6'yla gelir → 17'ye 1. Çift 6'yla gelir → 90'a 1.
- $E = \frac{3}{37}\left(5\cdot\frac{25}{36} + 17\cdot\frac{10}{36} + 90\cdot\frac{1}{36}\right) - \frac{34}{37}$: Avrupa'da **%5.18** (%2.70'e karşı), Amerikan'da **%7.68** (%5.26'ya karşı).

### Flush Roulette (Stephen Au-Yeung)
- İki renk bağımsız olarak çekilir (özel 12 yüzlü zarlar, kartlar ya da toplar). **Flush Bet** bir sayı artı bir renktir. Sayı gelirse eşleşme yokken 17'ye 1, bir eşleşmeyle 50'ye 1, ikiyle 100'e 1 öder.
- Ortalama kazanç ödemesi $17\cdot\frac{9}{16} + 50\cdot\frac{6}{16} + 100\cdot\frac{1}{16} = 34\tfrac{9}{16}$; 35'in hemen altı, dolayısıyla **%3.89**. 51'e 1 ve 101'e 1 ödemek %2.70'i geri getirir.

**Çıkarım:** bir yan bahis ancak ödemeleri olasılıklarıyla eşleştiğinde adildir. Çok spinli bahisler olasılıkları çarpar; adım arttıkça avantajın saklanacağı yer de artar.`,
  },
};
