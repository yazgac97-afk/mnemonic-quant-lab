/**
 * Turkish versions of the craps "variations" lessons in ../bollmanVar.ts (same ids, numbers and formulas).
 * KA = kasa avantajı (HA). "Kitap notu" lines are the app's own checks, as in the English lessons.
 */
import type { GLessonTr } from './bollman.tr';

export const VAR_CRAPS_TR: Record<string, GLessonTr> = {
  'v3-2': {
    title: '3.2 Hazard — craps’ın atası',
    md: String.raw`Hazard'da **atıcı**, ortaya bir miktar koyan ve atıcının eşlediği **karşı taraf** (fader) oyuncularına karşı oynar.

### Kurallar
1. **Main (karşı tarafın puanı).** Atıcı 5, 6, 7, 8 ya da 9 gelene kadar atar — henüz anında kazanç ya da kayıp yok ve 7 *puan olabilir*.
2. **Chance (atıcının puanı).** Tekrar atar. Main dışındaki 4–10 arası bir toplam chance olur. Bazı atışlar oyunu hemen sonuçlandırır:
   - Main'i tekrarlamak kazandırır.
   - Main 7'ye karşı 11, main 6 ya da 8'e karşı 12 kazandırır.
   - 2 ya da 3 (**crab**) her zaman kaybettirir.
   - 11, main 5, 6, 8 ya da 9'a karşı; 12, main 5, 7 ya da 9'a karşı kaybettirir.
3. **Yarış.** Chance kurulunca chance (kazanır) ya da main (kaybeder) gelene kadar atar.

Örnekler: ilk atış 7 ise main 7 olur ve ikinci bir 7 kazandırır. İlk atış 3 main için yok sayılır. Main 6'dan sonra 11 kaybettirir.

### Ne kadar adil?
- Main 5–9 olasılıkları $\frac{4}{24}, \frac{5}{24}, \frac{6}{24}, \frac{5}{24}, \frac{4}{24}$'tür (yalnızca bu toplamlar sayılır).
- Main $m$ ve chance $k$ için yarış $\frac{\text{yol}(k)}{\text{yol}(k) + \text{yol}(m)}$ olasılıkla kazanılır. Main 5 ve chance 4: $\frac{3}{3+4} = .4286$.
- Main 5: crab'lar, 11 ve 12 hemen kaybettirir ($\frac{6}{36}$), ikinci bir 5 kazandırır ($\frac{4}{36}$), geri kalan her şey yarışır. Main 5 verildiğinde atıcı **.4924** kazanır.
- Bütün main'ler üzerinden atıcı **.4908** kazanır; karşı tarafın avantajı **%1.84**'tür.
- Bollman'ın pratik kuralı: kurallar karmaşıklaştıkça oyun başa başa yaklaşır.
- 12 chance'ını main 5 ya da 9'a karşı otomatik kazanç yap: oyun neredeyse tam dengelenir, atıcının avantajı **%0.02**.
- Atıcı main'i **seçebilseydi** en iyisi 7 olurdu: %49.29 kazanır, karşı taraf **%1.41** tutar; tam Pass line'ın avantajı. Hazard'ın craps'a dönüşmesi böyle oldu.
- Main ve chance kurulunca seyirciler hangisinin önce geleceğine **gerçek oranla** bahis yapar: main 6'ya karşı chance 9, 9'a 5'e 4 öder ($P = \frac{4}{9}$). Bu büyük olasılıkla craps'taki **free odds**'un kökenidir.`,
  },
  'v3-3': {
    title: '3.3 Sokak craps’ı ve dolandırıcının teklifleri',
    md: String.raw`Sokak craps'ı kumarhane craps'ıyla aynı atışları kullanır, ama her bahis oyuncular arasındadır. Atıcı bir Pass-line tutarı önerir; diğerleri o tutara kadar onu **fade** eder (karşısına oynar).

**Büyük kural farkı:** come-out'ta 12 **bar'lı değildir**; 2 ve 3 gibi atıcıya kaybettirir. Bu, karşı tarafa ("wrong" bahisçi) atıcıya karşı **%1.41** avantaj verir.

### Eşit para kuralı
- Eşit paralı bir bahis $p$ olasılıkla kazanıyorsa $E = 2p - 1$'dir ve sana karşı avantaj $1 - 2p$'dir.

### Tek atışlık teklifler
- **"Dolandırıcının hardway'i":** hiçbir zarın 1 ya da 2 göstermeyeceğine eşit para. Tek zarda bu $\frac23$'tür, ama iki zarla $\left(\frac23\right)^2 = \frac49$'dur. Avantaj **%11.11**.
- **"Sonraki atışta 5, 6, 7 ya da 8 yok"**, 2 ve 12 bonusları olmayan bir Field bahsidir: $1 - 2\cdot\frac{16}{36} = \frac19$, avantaj **%11.11** (bonuslu kumarhane Field'ı %5.56 ya da %2.78).

### İki atışlık teklifler
- **"Sonraki iki atışta bir 6 ya da 8"** eşit parayla: $\frac{10}{36} + \frac{26}{36}\cdot\frac{10}{36} = \frac{155}{324} \approx .4784$; dolandırıcıya **%4.32**.
- **"İki atışta 6 ya da 7 yok"** eşit parayla: $\left(\frac{25}{36}\right)^2 = \frac{625}{1296} \approx .4823$, dolandırıcıya **%3.55**. Taraf değiştirmek enayiyi kurtarmaz.

### Üç atışlık teklifler
- **"Üç atış içinde bir 2, 3, 11 ya da 12":** dolandırıcı olmayacağına oynar, $\left(\frac56\right)^3 = \frac{125}{216}$. Avantajı $\frac{34}{216} =$ **%15.74**.
- **Dört** atışta "olmaz" tarafı $\frac{625}{1296} < \frac12$'ye düşer. Dolandırıcı bu kez *diğer* tarafı önerir ve **%3.56** tutar.

### Açık uçlu bahisler
- **7'den önce 4 ya da 10:** 6 yola karşı 6 yol — adil.
- **7'den önce 3 ya da 10:** 6'ya karşı 5 yol, avantaj **%9.09**.
- Kumarhanede **hard 6** 9'a 1 öder (%9.09). $X$'e 1 öneren bir dolandırıcı alana $E = \frac{X - 10}{11}$ verir:

| X'e 1 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|
| Dolandırıcının avantajı | %45.45 | %36.36 | %27.27 | %18.18 | %9.09 | 0 |

- **İlk atış bar'lı:** dolandırıcı gerçek oran önerir, 7'den önce 10 geleceğine 2'ye 1, ama sonraki atış sana yararsa sayılmaz.
  - $\frac{6}{36} + \frac{30}{36}\cdot\frac23 = \frac{13}{18}$ ile kazanır.
  - Beklentisi $\frac{13}{18} - 2\cdot\frac{5}{18} = \frac16$, avantaj **%16.67**.
- Dolandırıcılar oyundan oyuna gezer ve sadık müşteriye ihtiyaç duymaz; bu yüzden hiçbir kumarhanenin koyamayacağı kadar kötü oranlar koyar.`,
  },
  'v3-4': {
    title: '3.4 Hileli zarlar — ağırlıklar, missout’lar, tops ve shapes',
    md: String.raw`Meşru kumarhaneler hile yapmaz: avantajlarını ödeme tablosundan alırlar ve lisanslarını kaybederler. Kumarhane zarları ayrıca düz noktalı ve şeffaftır, oyuncular da onlara dokunur. Hileli zarlar **sokak** oyunlarına aittir.

### İç işçilik: ağırlıklı zarlar
- Ağırlıklar opak zarlarda oyulmuş noktaların altına gizlenir; altın ya da platin diskler yeterince yoğundur.
- **6'yı ağırlaştırmak** zarı karşı yüz olan 1'e eğilimli yapar. $P(1) = \frac14$, $P(6) = \frac{1}{12}$ ve diğer yüzler $\frac16$ olsun.
- Böyle iki zarla: $P(2) = \frac{1}{16}$, $P(7) = \frac{11}{72}$, $P(12) = \frac{1}{144}$; düşük toplamlar daha olası olur.
  - Kumarhane oranıyla 30'a 1 **aslar**: $E = 30\cdot\frac{1}{16} - \frac{15}{16} = +\frac{15}{16}$, **%93.75** oyuncu avantajı — ve göze batan bir avantaj.
  - Daha ince bir oyun: artık 6 7'yi geçtiği için ($\frac{1}{6}$'ya karşı $\frac{11}{72}$) $P(7'\text{den önce } 6) = \frac{12}{23}$. 6'ya 7'ye 6'dan bahis **%13.04** kazandırır (eşit parada bile %4.35). Dolandırıcı 6'ya *karşı* oynamak isteyen oyuncuları arar.
  - Any 7 %16.67'den **%23.61**'e kötüleşir. Boxcars'a karşı ($P = \frac{1}{144}$) 120'ye 1 önermek bile dolandırıcıya yaklaşık **%16** bırakır. 40'a 1'de yaklaşık %71.5 (Bollman %72.5 basar).
- **Missout'lar:** köşe ağırlıkları ağırlıklı köşeden uzaktaki yüzleri kayırır. Bir zar 1, 2, 3'ü, diğeri 1, 4, 5'i kayırır; her kayırılan yüz $\frac29$, diğerleri $\frac19$. Birlikte daha çok 7 atarlar: $\frac{1}{6}$ yerine $P(7) = \frac{14}{81}$.
  - Aslar: $P(2) = \frac{4}{81}$; 30'a 1'lik bahis **%53.09** oyuncu avantajı taşır.
  - **Pass line:** come-out kazançları $\frac{17}{81}$'dir. Puanlar $\frac{8}{81}, \frac{10}{81}, \frac{13}{81}, \frac{10}{81}, \frac{7}{81}, \frac{5}{81}$ (4–10) olasılıkla kurulur ve $\frac{8}{22}, \frac{10}{24}, \frac{13}{27}, \frac{10}{24}, \frac{7}{21}, \frac{5}{19}$ ile yapılır.
  - Toplam pass kazancı **.4710**: Don't tarafı **%5.80** kazanır.

### Dış işçilik: yanlış noktalı zarlar
- **Tops** üç sayı taşır, her biri karşılıklı yüzlerde; böylece hiçbir izleyici tekrarı görmez.
  - **1–3–5 Tops** yalnızca çift toplam atar. Seven-out olamazsın ve atıcı yalnızca come-out 2'de kaybeder. Right bahisçinin **%77.8** avantajı vardır. **2–4–6 Tops** aynıdır, ama come-out 12'de kaybeder.
  - Bir 1–3–5 Top ve bir adil zar: 12 imkânsızdır, dolayısıyla boxcars'a karşı 33'e 1 önermek bedava paradır. 6'dan önce 8 geleceğine eşit para bahsi dolandırıcıya $\frac{6}{36} - \frac{4}{36} = \frac{1}{18}$ (**%5.56**) kazandırır.
  - Bir 2–4–6 Top ile bir 1–4–5 Top: 2 yok, 12 yok ve her 8 **hard** 8'dir (4–4); "hard 8'den önce easy 8" kazanamaz.
  - **Riviera ekibi** (John Soares, *Loaded Dice*'ta anlatılır): kullanılmış zar alıp kumarhane logosunu **4–5–6 Tops**'a kopyaladılar ve ortakları Field'a oynarken bunları el çabukluğuyla soktular. Atışlar yalnızca 8–12'dir; Field yalnızca 8'de kaybeder ve 12 zamanın $\frac19$'unda gelir. $E = \frac79 + 2\cdot\frac19 - \frac19 = \frac89$: **%88.9**, 12'nin 3'e 1 ödendiği yerde %100. Birkaç atıştan sonra geri değiştirdiler.
- **Tek bir değiştirilmiş yüz:** 2'si ikinci bir 5 ile değiştirilmiş bir zar, adil bir zarla atılınca 9, 10 ve 11'i daha olası yapar. 10'a \$5 place bahsinde $P(7'\text{den önce } 10) = \frac{4}{10}$; $E = 9\cdot0.4 - 5\cdot0.6 = +\$0.60$, **%12** oyuncu avantajı.
- Kumarhaneler artık krupiyelerin her zarın beş yüzünü görebilmesi için masa boyunca bir ayna tutar.

### Shapes: traşlanmış zarlar
- ¾ inçlik bir zarın 1 ve 6 yüzlerinden $s$ kalınlık traşla. Bu yüzler $A = \frac{9}{16}$ alanını korur; dört yan yüz $B = \frac34\left(\frac34 - 2s\right)$'ye küçülür.
- Olasılık alanla orantılıysa:
  - $$p = P(1) = P(6) = \frac{3}{18 - 32s}, \qquad q = \frac{3 - 8s}{18 - 32s}$$
  - $s = .004$, $p = .1679$, $q = .1661$ verir; $s = .04$, $p = .1794$, $q = .1603$ verir.
- Toplamlar: $P(2) = P(12) = p^2$, $P(3) = P(11) = 2pq$, $P(4) = 2pq + q^2$, $P(5) = 2pq + 2q^2$, $P(6) = 2pq + 3q^2$, $P(7) = 2p^2 + 4q^2$. Ortalama 7'de kalır.
- Daha çok 2, 3, 7, 11 ve 12, come-out'ta daha çok karar demektir. $s = .04$'te come-out kazancı .2247'dir (adil: .2222) ve sokak craps'ında (12 bar'sız) Don't'un come-out kazançları .0833'ten .1219'a çıkar.
- **Kitap notu:** bütün Pass bahsini bu formüllerden yeniden hesaplamak $s = .04$'te $P(\text{Pass}) = .4860$, $s = .004$'te $.4923$ verir; wrong bahisçinin avantajı **%2.80** ve **%1.54**'tür. Bollman .4896 (%2.07) ve %1.48 basar. Her iki durumda da dolandırıcı her zaman atıcıya *karşı* oynar ve küçük bir avantajı oyunda uzun bir ömre takas eder.`,
  },
  'v3-5': {
    title: '3.5 Kontrollü atış — ne gerekirdi',
    md: String.raw`Kumarhane kârları gerçek zarların teoriye uyduğunu varsayar, örneğin $P(7) = \frac16$. **Kontrollü atış** ("ritmik atış") bunu kaydırabildiğini iddia eder.

### Dizilişler
- **Hardway dizilişi:** zarlar uzun yüzlerde eşleşen sayılarla birlikte tutulur ve tek bir birim gibi dönmeleri için geri dönüşle atılır. İdeal durumda yalnızca 2–5 yüzleri gelebilir (her biri ¼), 1 ve 6 asla.
  - Zarlar bağımsız dönerse bu 7'yi daha olası yapar ($\frac14$). Ama hardway'ler çok olası olur: 4'ten 10'a toplamlar .0625, .125, .1875, .25, .1875, .125, .0625 olasılıkla.
  - Kusursuz kontrol, hard 4 ya da 10'a (1 için 8 öder) $E = 7\cdot\frac15 - \frac45 = +\frac35$ verir; **%60** atıcı avantajı.
  - Dizilişin asıl gücü zarlar bağımsız *dönmediğinde* ortaya çıkar. Çeyrek turluk bir kayma 5, 6, 8 ya da 9 verir.
- **3V dizilişi:** iki 3 üstte bir V oluşturur, uzun yüzlerde 6 ve 8 — hızlı kurulan başka bir anti-7 dizilişi.
- **Hepsi-yedi dizilişi:** her uzun yüz çiftinin toplamı 7'dir; ideal olarak 5–2 ya da 4–3'e düşer. 7'nin kazandırdığı come-out'ta kullanılır; çift atış onun yerine hardway'leri getirir.

### Ne kadar az kontrol yeter?
- $P(7)$'nin $\frac17$'ye düştüğünü, $P(6)$'nın $\frac{5}{36}$'da kaldığını varsay. 6'ya place bahsi $P = \frac{5/36}{1 - q} = \frac{35}{71}$ ile kazanır; burada $q = 1 - \frac17 - \frac{5}{36}$.
  - 7'ye 6'da: \$6'a $E = 7\cdot\frac{35}{71} - 6\cdot\frac{36}{71} = \frac{29}{71}$, **%6.81** oyuncu avantajı (8 için de aynı).
- Başa baş: $E = 0$ koy ve çöz; $P(7) = \frac{35}{216}$ yeter. Bu 6'da 1 yerine **6.17** atışta bir 7 demektir — $\frac{1}{216}$'lık bir kayma.
- Öbür yönde Any 7 (4'e 1) $5p - 1 > 0$, yani $P(7) > \frac15$ ister. %16.67'lik bir avantajı yenmek %1.52'lik bir avantajı yenmekten çok daha zordur.

### Fark eder miydin?
- 600 atışta 7 sayısı binomdur: ortalama 100, $\sigma = \sqrt{600\cdot\frac16\cdot\frac56} \approx 9.13$.
- Dürüst oturumların yaklaşık %95'i 82–118 arasında 7 gösterir; bunun dışı "anlamlı"dır.
- Ama bir avantaj için 600'de yaklaşık 97 yedi (6.17'de 1) yeter — normal aralığın içinde. Kârlı bir avantaj istatistiksel olarak görünmez olabilir.
- Kumarhane kuralları altında (zarlar uzak duvara çarpmalı) birinin bunu güvenilir biçimde yapıp yapamadığı tartışmalıdır ve blackjack gibi kolayca simüle edilemez. Kumarhaneler kart sayıcıları "zar dizenlerden" çok daha sık yasaklar.`,
  },
  'v3-6': {
    title: '3.6 Craps varyasyonları — crapless, Turn & Burn, Pentagon, Spider, Devil Dice',
    md: String.raw`### Crapless Craps (Bob Stupak, Vegas World; bugün Strat ve Plaza)
- Come-out'ta **2, 3, 11 ve 12 bahsi belirlemek yerine puan olur**. Don't Pass sunulmaz.
- Cömert görünür: dört kaybettiren atış (1-1, 1-2, 2-1, 6-6) puan olur. Ama yalnızca iki kazandıran atış (5-6, 6-5) puan olur — ve 11 puanı zamanın yalnızca ¼'ünde yapılır.

| Puan | P(atılır) | P(yapılır) | P(onunla kazanç) |
|---|---|---|---|
| 2 ya da 12 | 1/36 | 1/7 | 1/252 |
| 3 ya da 11 | 2/36 | 2/8 | 1/72 |
| 4 ya da 10 | 3/36 | 3/9 | 1/36 |
| 5 ya da 9 | 4/36 | 4/10 | 2/45 |
| 6 ya da 8 | 5/36 | 5/11 | 25/396 |

- $P(\text{Pass}) = \frac16 + 2\left(\frac{1}{252} + \frac{1}{72} + \frac{1}{36} + \frac{2}{45} + \frac{25}{396}\right) = \frac{6557}{13860} \approx .4730$; KA **%5.39** — yaklaşık Amerikan ruleti.
- **Free odds** gerçek oranla öder. 2 ya da 12'de 6'ya 1 (6'ya karşı 1 yol); 3 ya da 11'de 3'e 1.
  - Strat **10× odds**'a izin verir. \$5 pass bahsi artı \$50 odds:
  - $$E = 5\cdot\tfrac{6}{36} + 305\cdot\tfrac{2}{252} + 155\cdot\tfrac{2}{72} + 105\cdot\tfrac{2}{36} + 80\cdot\tfrac{4}{45} + 65\cdot\tfrac{50}{396} - 55\cdot\tfrac{7303}{13860} \approx -0.269$$
  - Bu, riskteki \$55'ın yalnızca **%0.489**'udur.
- **Craps Free Craps** (Hollywood Casino, Columbus OH) **Put** bahisleri de sunar: herhangi bir puanı seç ve oradan eşit parayla oyna.
  - 6 ya da 8'e Put $\frac{5}{11}$ kazanır: **%9.09**. 2 ya da 12'ye Put $\frac17$ kazanır: **%71.4**.
  - \$1'ı \$5 odds'la desteklemek bunu ancak %11.9'a getirir. 100× odds'la $E = 601\cdot\frac17 - 101\cdot\frac67 = -\frac57$, yani **%0.707** — ama yolda uzun bir \$101'lık kayıp dizisi olasıdır.
  - Kural: büyük odds olmadan asla Put yapma ve nadir puanlardan kaçın.
- Onun yerine 2'yi **Buy** et: gerçek oran 6'ya 1 eksi kazançtan %5 komisyon. $E = 5.7\cdot\frac17 - \frac67 = -\frac{0.3}{7}$; yani **%4.29**. 8'i buy etmek 6'ya 5 eksi %5, yani 1.14'e 1 öder: $E = -\frac{0.3}{11}$; yani **%2.73**.
- Come-out'u içermeyen bahisler (örneğin Place 5) değişmez.

### Turn & Burn Craps (River Rock, Geyserville CA)
- Bilgisayar zarları ve **her bahis tek atışlıktır** — Pass ya da Come yok — ama ödemeler telafi için yükseltilmiştir.
  - Any Seven 4½'e 1 öder: %16.67 → **%8.33**.
  - Field (2, 3, 4, 10, 11, 12) 2'de 2'ye 1, 12'de 3'e 1 öder: %8.33 → **%2.78**.

| Bahis | Craps ödemesi / KA | Turn & Burn ödemesi / KA |
|---|---|---|
| 2 ya da 12 | 30'a 1 / %13.89 | 33'e 1 / %8.33 |
| 3 ya da 11 | 15'e 1 / %11.11 | 16'ya 1 / %5.56 |
| Any Craps | 7'ye 1 / %11.11 | 7½'e 1 / %5.56 |
| Hop (adı verilen bir çift) | 30'a 1 / %13.89 | 33'e 1 / %5.56 |
| Turn (adı verilen çift olmayan) | 15'e 1 / %11.11 | 16'ya 1 / %5.56 |

- Yeni bahisler: 4½'e 1 **Any Pair**; 6'ya 1 tek atışlık **Big 6 / Big 8**.
- Craps'tan daha iyi tek atış oranları, ama craps'ın en iyi bahisleri (Pass, Don't, Come) yok.

### Pentagon Craps (patent 1990, Bernard Bereuter)
- İki 7 yüzlü zar: dikdörtgenlerin kenarlarında 1–5, beşgen uçlarda 6, 7 olan beşgen prizmalar.
- **Come-out (WIN-LINE):**
  - Beşgen yüzlü her atış (bir zar 6 ya da 7 gösterir) yok sayılır ve tekrar atılır.
  - 6 ya da 10 kazandırır; 2, 3 ya da 9 kaybettirir; 4, 5, 7 ya da 8 puan olur ve atıcı puanı 6'dan önce getirmelidir.
  - 49 sonucun 25'i sayılır: 2–10 toplamları 1, 2, 3, 4, 5, 4, 3, 2, 1 yolla olur.
- $P(\text{kazanç}) = \frac{6}{25} + 2\left(\frac{3}{25}\cdot\frac38 + \frac{4}{25}\cdot\frac49\right) = \frac{17}{36} \approx .4722$; KA **%5.56**.
- **LOSE-LINE** (Don't): ayna görüntüsü, ama come-out 3 berabere kalır.
  - Bollman $P(3) = \frac{2}{49}$ alır, kazanma olasılığını $\frac{859}{1764} \approx .4870$ bulur ve %2.61 KA verir (yani $1 - 2\times.4870$).
  - **Kitap notu:** sayılan 25 atış içinde $P(3) = \frac{2}{25}$'tir ve beraberlik kayıp değildir. Böyle sayılınca LOSE-LINE .4478 kazanır, .4722 kaybeder ve .08 berabere kalır; bahis başına avantaj **%2.44**.
- **Tek atışlık bahisler:**
  - Adı verilen bir çift 40'a 1; adı verilen farklı bir sayıyla 6 ya da 7, 20'ye 1; Any Pair 5'e 1; toplam 6, 7'ye 1.
  - Çift beşgen (iki uç) 10'a 1: $10\cdot\frac{4}{49} - \frac{45}{49} = -\frac{5}{49}$, **%10.2**.
  - Herhangi bir sayıyla 6 ya da 7, 3'e 1.
  - Dikdörtgen bahsi (iki zar da dikdörtgende; 1–2 berabere): $P = \frac{25}{49} - \frac{2}{49} = \frac{23}{49}$, **%6.12**.
  - Beşgen bahsi (bir ya da iki uç): $1 - \frac{25}{49} = \frac{24}{49}$, **%2.04**.

### Spider Craps (Jacob Engel, 2011; Epstein'ın "sparc"ı, 1977)
- İki **8 yüzlü** zar (oktahedron). En yaygın toplam 9'dur (64'te 8 yol).
- **Pass:** come-out'ta 9 ya da 15 kazandırır; 2, 3 ya da 16 kaybettirir. Aksi halde puan 9'dan önce tekrar gelmelidir; $k$ yolla atılan bir puan $\frac{k}{k+8}$ ile yapılır.
  - $$P = \tfrac{10}{64} + 2\left[\tfrac{3}{64}\cdot\tfrac{3}{11} + \tfrac{4}{64}\cdot\tfrac{4}{12} + \tfrac{5}{64}\cdot\tfrac{5}{13} + \tfrac{6}{64}\cdot\tfrac{6}{14} + \tfrac{7}{64}\cdot\tfrac{7}{15}\right] = \tfrac{37319}{80080} \approx .4660$$
  - KA **%6.80**. 11'e 10 ödemek bunu %2.14'e indirir; 6'ya 5 ödemek *oyuncuya* %2.52 verirdi.
  - Bir karar ortalama 4.14 atış sürer (craps: 3.38).
- **Don't Pass tasarımı.** Bollman 16'da berabereyi dener (kazanç .5184 — oyuncu avantajı), sonra 2 ve 16'da (.5027), ve **2 ile 3**'te berabereye karar verir: kazanç $\frac{156029}{320320} \approx .4871$; bunu %2.58 KA olarak puanlar.
  - **Kitap notu:** o %2.58 beraberlikleri kayıp sayar.
  - Doğru sayılınca 2 ve 3'te berabere, Don't bahisçisini .4660 kayba karşı .4871 kazançta bırakır — %2.11 *oyuncu* avantajı.
  - %2.58 kasa avantajı ancak 2, 3 **ve 4**'te berabere ile (64'te 6 atış) elde edilir.
- **Field:** 2–6 ve 12–16'da kazanır ($\frac{30}{64}$).
  - Eşit parada KA %6.25.
  - Bir uç sayıda 2'ye 1: %4.69. İkisinde 2'ye 1: **%3.13**.
- 9'a **"Big Red"** (tek atış, $P = \frac18$) $X$'e 1 ile oyuncuya $\frac{X-7}{8}$ verir: 4'e 1 → %37.5, 5'e 1 → %25, 6'ya 1 → **%12.5**, 6½'e 1 → %6.25.
- **Yan bahisler:** 55'e 1'den 2 ya da 16 → %12.50; 28'e 1'den 3 ya da 15 → %9.38; 14'e 1'den Any Craps (2, 3, 16) → **%6.25** (craps'taki karşılığı %11.11).

### Devil Dice — üç zar ve bir progresif
- **Standart versiyon.** Yalnızca come-out atışlarında üçüncü, mavi bir zar eklenir.
  - Üç 6 oyunu durdurur; atıcı üç altın zar atar ve üç 6 daha jackpot'u kazandırır: $\left(\frac{1}{216}\right)^2 = \frac{1}{46656}$.
  - Sonra oyun kırmızı 12 ile devam eder.
  - Zorunlu \$1 yan bahiste $J$ jackpot'unu paylaşan $n$ oyuncu için $E = \frac{J - 46655n}{46656n}$. 14 kişilik dolu bir masa $J > \$653{,}170$ ister.
  - O zaman bile \$1 bahiste $\sigma \approx \$216$: çok oynak.
- **Deluxe versiyon.** Her atışta üç zar; **kırmızı çiftin toplamı 7** olursa kaybeden sic bo tarzı bahisler:
  - Kırmızı 7'den önce adı verilen bir üçlü: 36 kaybettiren atışa (6 kırmızı yedi × 6 mavi yüz) karşı 1 kazandıran atış, yani $\frac{1}{37}$. 35'e 1'de %2.70, 30'a 1'de %16.22.
  - Kırmızı 7'den önce herhangi bir üçlü: $\frac{6}{42} = \frac17$; 5'e 1'de **%14.29**. Tek atışlık bahis olarak (sic bo'nun "Any Triple"ı) 216'da 6, 30'a 1'de **%13.89**.
  - Kırmızı 7'den önce kentler (1-2-3 … 4-5-6, isteğe bağlı 1-3-5 ve 2-4-6, ya da mavi zar adı verilen konumda). Kırmızı zarlarda 3 ve 4 olan bir 3-4-5 kaybettirir, çünkü kırmızı 7'dir.
  - **Kırmızı toplam = mavi:** örneğin mavi 5 ve kırmızı toplamı 5, 216'da 4 atış, $\frac{1}{54}$. 50'ye 1'de KA $\frac{1}{18} =$ **%5.56**; Field'ın avantajı.`,
  },
  'v3-7': {
    title: '3.7 Kartlı craps — kartlarla simüle edilen zarlar',
    md: String.raw`Zarın bir bahsi belirleyemediği yerlerde (Kaliforniya; 2018 öncesi Oklahoma) tasarımcılar craps oranlarını kartlarla korur.

### Kökenler (Jersey City, 1945)
- 48 kart: her renkte as–6'nın ikişer kopyası. İki kart "atışı" yapar; her seferinde geri konur ve karıştırılır.
- **Kartlarla çift daha nadirdir:** $\frac16$ yerine $\frac{48}{48}\cdot\frac{7}{47} = \frac{7}{47} \approx .149$. 72 kartlık desteyle (her karttan üç tane) $\frac{11}{71} \approx .155$. Yalnızca sonsuz deste ya da ilk kartı geri koymak $\frac16$ verir.
- Puan kurulunca oyuncular odds alır (right) ya da lay eder (wrong): 4 ya da 10'da 2'ye 1 / 1'e 2, 5 ya da 9'da 3'e 2 / 2'ye 3, 6 ya da 8'de 6'ya 5 / 5'e 6.
- **Çift hardway:** puan iki özdeş kartla (örneğin 3♣ 3♣) yapılırsa right bahisçiye **iki katı** ödenir: 4 ya da 10'da 4'e 1, 6 ya da 8'de 12'ye 5.
  - Puan 10, yalnızca 10'ları ve 7'leri sayarak:
    - 5+5: $\binom82 = 28$ yol, 4'ü özdeş kartlar.
    - 4+6: 64 yol. Bir 7: 192 yol. Toplam 284.
  - $E = 4\cdot\frac{4}{284} + 2\cdot\frac{88}{284} - \frac{192}{284} = 0$. Wrong bahisçinin $E = -2\cdot\frac{4}{284} - \frac{88}{284} + 0.5\cdot\frac{192}{284} = 0$ da.
  - Bahisler **adildir**, bu yüzden işletmeci ("book") bunun yerine komisyon alırdı: örneğin right bahislerde %5 ya da her şeyde %3.

### Modern kartlı craps
- **2018 öncesi Oklahoma:**
  - Downstream (Quapaw): oyuncular 12 kapalı karttan ikisini seçer; iki sıra A–6.
  - Choctaw (Durant): her renkli sıranın ilk kartı kullanılır.
  - Winstar (Thackerville): her zar sonucu için bir tane olmak üzere 36 barkodlu kart; üçü açılır, ortadaki okunur ve deste her atışta karıştırılır.
  - Hepsi 2018'de gerçek zarlarla değiştirildi.
- **Party Craps** (101 Casino, Petaluma, 2014): 18 desteye kadar A–6 (432 kart), her craps bahsi mevcut.
  - Karıştırma olmadan deste bileşimi kayar. Boxcars (30'a 1, normalde $-\frac{5}{36}$), $s$ altılı dahil $x$ karttan sonra $p = \frac{(72-s)(71-s)}{(432-x)(431-x)} > \frac{1}{31}$ olunca pozitife döner.
  - Altısız 34 kart $p \approx .0324$ verir, **+%0.29** avantaj.
  - Bollman bunun 437 ayakkabıda bir (.0023) olduğunu söyler. **Kitap notu:** $\prod_{i=0}^{33}\frac{360-i}{432-i} \approx .00154$, yaklaşık 648 ayakkabıda bir.
  - Her $s$ için başa baş $x$ bir ikinci derece denklemden gelir: $x = \frac{863 - \sqrt{863^2 - 4[186192 - 31(72-s)(71-s)]}}{2}$. Bu $s$ = 0, 1, 2 … için $x$ = 34, 39, 45, 51, 56 … verir.
  - **Sayma sistemi:** as–5 = +1, 6 = −5. Kalan 24 kartlık "destelere" böl; +3 gerçek sayım avantajı verir ($s \le 54$ için).
  - Savunma sürekli karıştırıcıdır. **Play Craps** (Nevada 2009; Viejas) bir CSM'de 324 kart kullanır ve oranları zarın %.004 yakınındadır.

### Seçici olarak zar kullanan kartlı craps
- **Barona** (Lakeside CA): her seven-out'tan sonra A–6 altı kart açık dağıtılır ve zarlar konum seçer. 3 ve 6 gösteren zar 3. ve 6. kart demektir. Bu yalnızca 1–6'yı permüte eder, oranlar değişmez.
- **Rincon Craps** (Harrah's SoCal; ayrıca kırmızı/mavi zarlarla Pechanga): kırmızı ve yeşil zarın her biri kendi A–6 sırasından bir kart seçer.
- **Firelake Grand:** 1, 1, 2, 2, 3, 3 işaretli bir zar kaç kart yakılacağını söyler; sonraki iki kart atışı yapar. İki deste dönüşümlü kullanılır ve karıştırılır.
- **Pala Casino:** kırmızı zar {2,2,2,5,5,5} ve mavi zar {3,3,3,4,4,4}; yüksek gelen zar iki kapalı karttan (36 kartlık zar destesinden) hangisinin çevrileceğini seçer. Mavi zar gereksizdir — kırmızı 2 "mavi kart", kırmızı 5 "kırmızı kart" demektir.

### Kaç "geçerli seçici zar çifti" var?
Geçerli bir çift yalnızca 1–6 kullanır, beraberlik veremez, her zara %50 yüksek gelme şansı verir ve bazen iki zarın da okunmasını gerektirir.
- Örnek: kırmızı {1,3,3,3,5,5} ve mavi {2,2,4,4,4,4}. Her biri 36'da 18 kazanır ve kırmızı 3 gösterdiğinde ikisine de bakmalısın.
- **Teorem:** en az 5 farklı sayı gerekir.
  - 3 sayıyla kırmızı tek başına karar verir.
  - $A < B < C < D$ 4 sayıyla, kırmızı A ve C'yi, mavi B ve D'yi tutar; $P(\text{kırmızı kazanır}) = \frac{bc}{36}$. $b, c \le 5$ iken bu $\frac12$ olamaz.
- **5 sayı:** kırmızı $A, C, E$, mavi $B, D$ taşır; $6e + bc = 18$ ve $6a + cd = 18$. **24** geçerli çift vardır ve iki zar zamanın $\frac{c}{6}$'sında gerekir.
- **6 sayı:** dört çiftin bir zarında ardışık sayı yoktur, örneğin kırmızı 1,3,5,5,5,5 ve mavi 2,2,4,4,6,6. Gerisi 5 sayılık çiftlerin değiştirilmesinden gelir.
  - Bollman'ın tablosu 29 listeler.
  - **Kitap notu:** kaba kuvvet kontrolü **32** bulur — kırmızı 1,1,4,4,4,6'nın mavi 2,2,2,3,5,5, 2,2,3,3,5,5 ve 2,3,3,3,5,5'e karşı çiftlerini atlar.`,
  },
  'v3-8': {
    title: '3.8 Craps yan bahisleri — hızlı ve uzun soluklu',
    md: String.raw`Kesin konuşursak craps masasında Pass ve Don't Pass dışındaki her şey yan bahistir. Deneyimli craps oyuncuları iyi bahislerin nerede olduğunu bilir, bu yüzden yeni yan bahisleri satmak zordur; kalıcı olanlar büyük bir en üst ödül sunar.

## Hızlı yan bahisler (bir ya da iki atışta sonuçlanır)

### 7 Point 7 (2008)
- Come-out atışından önce yapılır. Come-out 7 2'ye 1 öder; 2, 3, 11 ya da 12 kaybettirir. Puan kurulursa **sonraki** atış 7 olmalıdır, 3'e 1 öder.
- $P(\text{kazanç}) = \frac16 + \frac{24}{36}\cdot\frac16 = \frac{60}{216}$. $E = 2\cdot\frac16 + 3\cdot\frac{24}{216} - \frac{156}{216} = -\frac{1}{18}$: **%5.56**.
- Pass bahsinin yanında sigorta gibi görünür: puan kurulduktan sonra ikisi birden kazanamaz. Her birine \$1 ile:
  - Come-out: 7 net +\$3; 11 net 0; 2, 3 ya da 12 net −\$2.
  - Puandan sonraki atış: 7 net +\$2; puanın kendisi net 0.

### Hard Pass
- Puan (4, 6, 8 ya da 10) çiftle **kurulmalı** ve sonra aynı çiftle **yapılmalıdır**. Geri kalan her şey kaybettirir.
- $p = \frac{1}{36}\left[\frac19 + \frac1{11} + \frac1{11} + \frac19\right] = \frac{10}{891} \approx .0112$. 80'e 1'de: **%9.09**.
- Come-out 7 ya da 11'de de kazansaydı: $p = \frac{8}{36} + \frac{10}{891} = \frac{208}{891}$. 3'e 1'de: **%6.62**.

### Point Right Back
- Bir puan kur, sonra onu **hemen sonraki atışta** yap. $P = 2\left[\left(\frac3{36}\right)^2 + \left(\frac4{36}\right)^2 + \left(\frac5{36}\right)^2\right] = \frac{25}{324}$, yaklaşık 13'te 1.
- $X$ (4/10), $Y$ (5/9) ve $Z$ (6/8) ödemeleriyle: $E = \frac{18X + 32Y + 50Z}{1296} - \frac{299}{324}$.
  - İlk öneri, 12/12/10: **%7.41**. Düz 10'a 1: %15.12.
- **Promosyonlar:**
  - 15'e 1'lik günlük bonus puanı %11.65 (4/10), %8.95 (5/9) ya da %5.48 (6/8) verir.
  - 20'ye 1 4, 5, 9 ya da 10'da karşılanabilir, ama 6 ya da 8'de oyuncuya %4.17 verir.
  - 4'te kalıcı 25'e 1 (diyelim Four Queens'te) %4.71 verir.

### Fielder's Choice (Aces Up Gaming)
- Field üçe bölünmüş: **Sol** 2, 3, 4, 4'e 1; **Orta** 4, 9, 10, 2'ye 1; **Sağ** 10, 11, 12, 4'e 1.
- Sol ve Sağ $\frac16$ kazanır (5'e 1'de adil olurdu); Orta $\frac{10}{36}$ kazanır. Üçü de **%16.67** taşır — Field'ın %5.56'sının üç katı.

## Uzun soluklu yan bahisler (oyuncuları masada tutar)

### Fire Bet (Perry Stasi)
- Atıcı seven-out olmadan önce birkaç **farklı** puan yapar (4, 9, 4, 6 üç sayılır). Come-out 7 seriyi bitirmez.
- 3 puan için 1 için 7, 4 için 30, 5 için 150, 6 için 300 öder. Yapılan puanlar: 0 (.5939), 1 (.2608), 2 (.1013), 3 (.0334), 4 (.0088), 5 (.0016), 6 (.000162).
- $P(\text{herhangi bir kazanç}) = .0440$; $E = 7(.0334) + 30(.0088) + 150(.0016) + 300(.000162) - 1 = -0.2136$, yani **%21.36**. Buna rağmen popülerdir; tipik azami bahis \$5'dır.

### Different Doubles
- 7'den önce farklı çiftler: 3 çift 4'e 1, 4 çift 8'e 1, 5 çift 15'e 1, 6 çift 100'e 1 öder.
- Yalnızca çift ya da 7 olan 12 atış önemlidir ve atılmış her çift nötr olur:
  - $P(0) = \frac12$, $P(1) = \frac12\cdot\frac6{11} = \frac3{11}$, $P(2) = \frac3{22}$, $P(3) = \frac2{33}$, $P(4) = \frac1{44}$, $P(5) = \frac1{154}$, $P(6) = \frac1{924}$.
- $P(\text{kazanç}) = \frac1{11}$. KA **%27.92** (924'te 1'lik şansa 100'e 1). Altı için 300'e 1 ödemek bunu %6.28'e indirir.
- **Double D** (3 için hiçbir şey; 4 → 10'a 1, 5 → 50'ye 1, 6 → 250'ye 1): $E = -\frac{34}{231}$, **%14.72**; ve zamanın neredeyse %97'sinde kaybedersin.

### All / Tall / Small
- **Small:** 7'den önce 2, 3, 4, 5 ve 6'nın hepsi atılır, 34'e 1 (bazı kumarhanelerde 30'a 1). **Tall:** aynı şekilde 8–12. **All:** 2–12 arası her toplam, 150–175'e 1. Tekrarlar önemsizdir.
- Basit bir formül işlemez: sayılar geldikçe nötr atışlar artar, hem de sıraya bağlı biçimde (Small için 120 sıra; All için 113.400).
- Kesin değerler kalkülüs ya da Markov zincirleri ister (Shackleford); bir milyon denemelik simülasyon uyuşur.
  - **Small/Tall** .026354: 34'e 1'de **%7.76**.
  - **All** .005258: 175'e 1'de **%7.46**, 174'e 1'de %7.99.
- **Spider Craps (2d8):**
  - Small = 9'dan önce 2–8, Tall = 10–16, All = hepsi.
  - Teorik olasılıklar: All .001554 (yaklaşık 643.5'te 1), Tall/Small .010693.
  - Önerilen ödemeler: 600'e 1'de All → **%6.60**; 90'a 1'de Tall/Small → %2.69, ya da 85'e 1 → %8.04.
  - **Kitap notu:** Tablo 3.36 simüle edilen All değerini "−%0.26" hatayla .001155 basar; bu yalnızca .001550'ye uyar, yani rakamların yeri değişmiş.

### Repeater (Aces Up Gaming)
- Bir sayı seç ve 7'den önce onu $k$ kez at: 2 ya da 12 için $k = 2$ (1 için 40), 3 ya da 11 için 3 (50), 4 ya da 10 için 4 (65), 5 ya da 9 için 5 (80), 6 ya da 8 için 6 (90) ve 7 Craps-and-Eleven (100). Bahis come-out'larda geçersizdir.
- Sayının şansı $p$ ve nötr $q = \frac56 - p$ ile negatif binom toplamı
  - $$P(\text{kazanç}) = \sum_{i\ge k}\binom{i-1}{k-1}p^kq^{i-k} = \left(\frac{p}{1-q}\right)^k = \left(\frac{p}{p + \frac16}\right)^k$$
- 10 için: $\left(\frac13\right)^4 = \frac1{81}$, **%19.75**. Diğerleri: %18.37 (2, 12), %21.88 (3, 11), %18.08 (5, 9), %20.62 (6, 8), %21.87 (C & E).
- **Alternatif tablo:** $n$'yi tam $n$ kez at. 7'den önce on iki 12, $\left(\frac17\right)^{12} \approx 7.2\times10^{-11}$ (13.8 milyarda 1), 1 için 50.000.000.
  - **Kitap notu:** bu %99.64 kasa avantajıdır (Bollman %99.84 basar). 1 için 10 milyar bile %27.75 bırakır.

### No Lose Free Roll (Vegas World, 1980'ler)
- Bir Field varyantı: 2, 3, 11, 12 ya da herhangi bir hardway 4–10'da ($\frac{10}{36}$) eşit para kazanır; aksi halde kaybeder ($\frac{26}{36}$). Yalnız ilk atış: **%44.44**.
- "Kayıpsız": ilk kazançtan sonra kazanç masada kalır ve her atışta ikiye katlanır; ilk kayıp o ana kadar toplananın hepsini geri verir.
  - Toplamlar \$5, \$15, \$35 … $10\cdot2^{n-1} - 5$ diye gider, \$20.000 ile sınırlıdır (art arda 12 kazanç, $\left(\frac{10}{36}\right)^{12} \approx$ 4.7 milyonda 1).
- \$5'a $E = \sum_{n=1}^{11}(10\cdot2^{n-1} - 5)p^nq + 20000p^{12} - 5q \approx -0.4889$: **%9.78**. Sınır olmasa seri $\frac{25}{8}$'e toplanır, yani $E = -\frac{35}{72}$ (%9.72).
- Sınır kumarhaneyi iflastan korur: art arda 25 kazanç \$335 milyon borç doğururdu.

### Hard Hardway (Catlin & Frome, 1997)
- 7'den önce 2–12 arası her çift toplam **ikişer kez** hard yolla atılır. $p = \frac{9198254528424}{1458015678282240000}$, yaklaşık 158.510'da 1; bir milyar denemelik simülasyon 156.128'de 1 verir.
- 150.000'e 1'de KA yaklaşık **%5.4** — bir yan bahis için düşük. (Powerball jackpot'u 292 milyonda 1'dir.)`,
  },
};
