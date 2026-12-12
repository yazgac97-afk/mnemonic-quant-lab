/**
 * Turkish versions of the blackjack "variations" lessons in ../bollmanVar.ts (same ids, numbers and formulas).
 * KA = kasa avantajı (HA). "Kitap notu" lines are the app's own checks, as in the English lessons.
 */
import type { GLessonTr } from './bollman.tr';

export const VAR_BLACKJACK_TR: Record<string, GLessonTr> = {
  'v5-4': {
    title: '5.4 Blackjack varyasyonları — Experto 21’den Lucky 13s’e',
    md: String.raw`Blackjack fiilen kamu malıdır, bu yüzden tasarımcılar patent alabilecekleri bir şey için tek bir kuralı değiştirir.

### Experto 21 (Vegas World)
- Tek deste **son karta kadar** dağıtılır (bir yakma kartı, yani 50 kart oynanır).
- Bunun bedeli olarak natural'lar yalnızca eşit para öder, ama herhangi iki kartta double yapabilirsin ve krupiye yumuşak 17'de durur. Net: kasaya yaklaşık **+%2.32** — sıradan oyuncular için fazla.
- Tek tek değerleri izleyen bir uzman yine de büyük kazanabilir. Örneğin deste gerektirdiğinde 7'ye karşı 7-7'de dur.
- **Thorp'un uç örneği:** son 5 kartın üç 8 ve iki 7 olduğunu biliyorsun. Azami bahsi koy. 14–16 tutacaksın — dur — ve yine 14–16'daki krupiye çekmek zorunda kalıp kesinlikle patlar.

### Double Exposure (Epstein'ın "Zweikartenspiel"i, 1977; Stupak, 1979)
- Krupiyenin **iki** kartı da açık. Avantajı geri kazanmak için:
  - Natural'lar eşit para öder, A♠J♠ hariç (2'ye 1). Bu natural'ların $\frac{1}{16}$'sıdır; ortalama 1.0625'e 1 olur ve kasa yaklaşık **%2.03** kazanır.
  - Herhangi iki kartta double'a izin var (oyuncuya +%0.24).
  - Aynı renk 6-7-8 2'ye 1 öder. 5 destede bu $\frac{4\cdot5^3}{\binom{260}{3}} \approx \frac1{5791}$; peşinden koşmaya değmez.
  - **Krupiye natural'lar hariç tüm beraberlikleri kazanır** — tek başına **%9.23** değerinde.
- **Zorunlu oyunlar:** krupiyenin 20'sine karşı sert 20 **çekmelidir**. Burada sıradan temel stratejiyi kullanmak kasaya daha da fazla verir.
- **Krupiye pat ya da pata yakınken Double Exposure stratejisi:**
  - Yenilen ya da berabere kalan her sert 17+'da (9-9, T-T dahil) çek.
  - Yumuşak eli asla double etme. 11'i yalnızca 7–9'a, 10'u yalnızca 7–8'e karşı double et.
  - Asları 7–10'a karşı böl (krupiye yumuşak 17'de çekiyorsa A-6'ya karşı da). 9'ları 8 ya da 18'e karşı böl. 8'leri 7, 8 ve 17'ye karşı böl. 2'leri, 3'leri, 6'ları ve 7'leri yalnızca sert 17'ye karşı böl.
- **Krupiye stiff iken (sert 12–16 ya da çekmek zorunda olan yumuşak eller):**
  - Sert 14–16'ya karşı her sert 5–11'i double et. Her stiff ele karşı 13+'da dur; A-A ya da A-2 hariç 12'de dur.
  - A-A hariç her stiff ele karşı 11'i, A-A ya da A-2 hariç 10'u double et.
  - Sert 13–16'ya karşı **onları böl**, sonra iki elde de dur; 13'e karşı 12'de bile.
  - 9'ları A-4, A-5 ve as içermeyen her stiff ele karşı böl. Krupiyenin stiff elinde as yoksa 8'leri böl.
  - 7'leri sert 5+'ya, 6'ları sert 4+'ya, 4'leri sert 12+'ya, 2'leri ve 3'leri sert 6+'ya karşı böl.
- **Double Exposure II** kapalı kartı yalnızca açık kart onluk olduğunda gösterir.

### Jack Jack (Jack Casino, Cincinnati, 2017)
- Natural'lar iki kart da siyahsa 2'ye 1, ikisi de kırmızıysa 3'e 2, karışıksa 1'e 1 öder. Siyah bir as natural'larının yarısını siyah-siyah yapar; kırmızı için de aynısı.
- Yani ¼ siyah-siyah, ¼ kırmızı-kırmızı, ½ karışık: ortalama $2(.25) + 1.5(.25) + 1(.5) = 1.375$, yani **11'e 8**. Bu 6'ya 5 ile 3'e 2 arasındadır — ve kumarhanenin kendi 3'e 2'lik masalarından kötüdür.
- İki kişilik bir ekibin renge göre ayrılmış sayımı onu yenebilir.

### Easy Jack (Matthew Stream)
- Herkes tek kartla başlar; aşmadan **11**'e daha yakın ol (bir onluk zaten dağıtılmış gibi). İlk kart as ise 3'e 2 ödeyen natural'dır. Krupiye 6 ya da altında çeker.
- Krupiye 6 gösteriyor: $\frac{8}{13}$ ile patlar. 2–6'da durmak $E = \frac8{13} - \frac5{13} = +\frac3{13}$ (+%23.08) verir.
- Patlama şansı ½'nin üstünde olduğu sürece **krupiye 5 ya da 6 gösterdiğinde dur**.

### Crown Pontoon (Crown Casino New Games Lab, Melbourne)
- **İspanyol desteleri** (48 kart, 10'lar çıkarılmış): deste başına −4 başlangıç Hi-Lo gerçek sayımı, kasaya yaklaşık **+%2**.
- Natural'lar $2\cdot\frac4{48}\cdot\frac{12}{48} = \frac1{24}$'e düşer (yaklaşık 21'de 1'den).
- **Pontoon Pandemonium** bir natural'a rastgele 2'ye 1 ile 100'e 1 arası öder. %2'yi geri ödemek için $\frac{x}{24} - \frac{23}{24} = 0.02$, yani **ortalama en az 24'e 1** gerekirdi — pek olası değil.

### Black Jackpot (Atlantis, Reno, 2018) — "Krupiye Asla Kazanmaz"
- En az 2 oyuncu; sabit bir bahis (örneğin \$10) **ortak bir pota** girer.
  - Krupiye natural'ı potu alır.
  - Krupiye natural'ı yokken üç ya da daha fazla oyuncu natural'ı: kasa bahsin 25 katını ekler, natural'lar arasında paylaşılır.
  - Aksi halde double, sigorta ya da teslim yok; 3 kereye kadar bölmenin her biri bir birim daha tutar.
- **Pottaki paylar:**
  - Patlamadan 5 kart: 5. Natural: 4. Diğer 21: 3. Kazanç: 2. Berabere: 1.
  - Paylar 25 sente aşağı yuvarlanır. Krupiye herkesi yenerse pot devreder; artanlar bir rozet yarışmasını finanse eder.
- **Örnek (\$50 pot):** patlayan krupiyeyi yenen bir 17 \$9 alır (\$10'a kayıp!); natural \$18 alır; 5 kartlık 18 \$22.50 alır.
- $P(\ge 3 \text{ oyuncu natural'ı, krupiye natural'ı yok}) = \sum_{k\ge3}\binom nk\left(\frac8{169}\right)^k\left(\frac{161}{169}\right)^{n-k+1}$, 7 oyuncuda yalnızca %0.31.
- **Bir natural'ın payı** toplam $s$ payın $\frac{40n}{s}$'sidir:
  - Yalnızca $s \le \frac{8n}{5}$ ise 3'e 2'yi, yalnızca $s \le \frac{20n}{11}$ ise 6'ya 5'i geçer.
  - $s \ge 4n$ ise para kaybettirir.
- Kazananlar aynı masadaki arkadaşlarından para alır; bu yüzden oyun tutmadı.

### 50 kartlık deste (beş renkte A–10)
- Natural'lar: $2\cdot\frac5{50}\cdot\frac5{49} = \frac1{49}$ (21'de 1'e karşı); 6 desteyle $\frac6{299}$.
- **Five Color Blackjack** kuralları:
  - Natural'lar 2'ye 1 ya da 3'e 1 öder; krupiye yumuşak 17'de çeker.
  - Yalnızca bir bölme, bölünmüş aslara tek kart.
  - Herhangi iki kartta double; teslim yok.
- **Temel stratejisi çok farklıdır:**
  - Sert 16 ya da altında çek, 17+'da dur (asa karşı 17'de çek). 16'da çekmek yalnızca yarı yarıya patlatır.
  - Yumuşak 18 ya da altında çek (7'ye karşı yumuşak 18'de dur).
  - **Asla double etme**: 11'den 21 yalnızca $\frac1{10}$'dur.
  - Nadiren böl: 9'ları asa karşı; 8'leri ve 3'leri as dışında her şeye karşı; 7'leri 7'ye karşı; 4'leri 7, 8, 10'a karşı; 2'leri 5–10'a karşı. **Asları asla bölme**, onları da asla.
- Hi-Lo ile yeni bir deste −15 gerçek sayımdır. Sıradan temel strateji burada kasaya yaklaşık %8 verir.
- **Color Match 21 yan bahsi:** iki kartın renkte eşleşir, olasılık $p = \frac9{49}$; krupiyenin açık kartıyla da, $q = \frac9{49}\cdot\frac8{48} = \frac3{98}$.
  - $$E(X, Y) = \frac{15X + 3Y - 80}{98}$$
  - Örnekler: $(0, 25)$ → %5.10; $(3, 7)$ → %14.29; $(3, 11)$ → %2.04; $(4, 4)$ → %8.16; $(4, 6)$ → %2.04.

### Lucky 13s Blackjack (Engaging Table Games, 2014; İngiltere, Royal Caribbean)
- 64 kartlık deste: her renge 11, 12 ve 13'ler eklenmiş.
- Kural değişiklikleri: krupiye sert 16'da durur (yumuşak 16'da çeker); assız iki kartlık 21 (örneğin 12 + 9) yalnızca 21'dir, natural değil; 11'e karşı sigorta yok.
- Natural'lar: Bollman $2\cdot\frac4{65}\cdot\frac{16}{64} = \frac2{65} \approx .0308$ basar. **Kitap notu:** 64 karttan $2\cdot\frac4{64}\cdot\frac{16}{63} \approx .0317$'dir.
- **Açık kart 12 ya da 13'e karşı strateji** (krupiye iki kartta patlayabilir — 12'ye karşı 61'de 27, 13'e karşı 61'de 31):
  - Her sert 5–11'i ve 19'a kadar her yumuşak eli double et.
  - 10'lar ve 4'ler hariç her şeyi böl.
  - 11'e karşı 6–8, 11–13 ve asları böl.
  - 11–13 çiftlerini hemen her zaman böl, ama 9, 10 ya da asa karşı 13-13'te, asa karşı 12-12'de "patlamış" halde dur.
- **Protection yan bahsi:** ilk iki kartın patlar (aslar 1 sayılır). 22–25 toplamları 5'e 1, 26 (13-13) 40'a 1 öder ve krupiye 13'üne karşı ikisi de ×5'tir.
  - $\binom{64}{2} = 2016$ çiftin 210'u patlamış çifttir ($p = .1042$): 92'sinde 13 yok, 112'sinde bir, 6'sında iki.
  - Krupiye 13'ünün olasılığı o zaman $\frac{4-x}{62}$'dir; $x$ elindeki 13 sayısı.
  - $E \approx -0.1428$: 1 destede **%14.28**, 4 destede %8.45, sonsuz destede %6.45.
- Asa karşı 13-13'ü bölmek zamanın $\frac{2+4+4+16+4}{49} = .6122$'sinde patlar — durmak için bir neden daha.`,
  },
  'v5-5': {
    title: '5.5 Kaliforniya blackjack oyunları (hedef 22 ve jokerler)',
    md: String.raw`1989'dan beri tasarımcılar blackjack'i Kaliforniya kart salonu yasasına uyarlıyor. Ortak özellikler:
- **Hedef 21 değil.** California Aces ve LA Blackjack 22, Pure 21.5 21.5, Blackjack Elite 31 kullanır.
- **Patlama yok:** "en yakın" hedefin üstünde ya da altında olabilir.
- **Farklı krupiye kuralları**, örneğin krupiye sert 18'de durur, yumuşak 18'de çeker.
- **Zorunlu oyuncu hamleleri.** Hot Action: double etmiyorsan yumuşak 19–21'de durmalısın. LA Blackjack: sert 18 ya da yumuşak 19+'da durmalı ve **yumuşak 18'de çekmelisin**.
- Değeri her oyunda belirlenen **jokerler**.
- **El başına tahsil ücreti** (yaygın olarak \$1 asgariyle %1).
  - Capitol Casino, \$5–\$500 masaları: \$5–\$100'da \$0.50, \$105–\$300'da \$1, \$305–\$500'da \$2.
  - Ücret yalnızca ilk bahisten alınır (double ya da bölmede ek ücret yok, teslimde iade yok).
  - Bu büyüklükteki ücretler kart saymayı anlamsız kılar.
- **Dönüşümlü bir oyuncu/banker**; o da ücret öder (Capitol: \$5–50 / \$51–200 / \$201+ toplam aksiyona göre \$0.50 / \$1 / \$2). Banka en çok 2 elden sonra el değiştirir ve başka kimse istemediğinde yerinde yatırımcı "şirketler" bankerlik yapar.
- **Kum-kum bahsi:** oyuncular tek bir ücreti paylaşmak için tek bir bahiste birleşir. Dört \$25'lık bahis ücrette \$4 öder (%4); tek bir \$100'lık havuz \$1 öder (%1).
- **Aksiyon düğmesi**, kısa kalan bir banka tükendiğinde önce kime ödeneceğini belirler.
  - Artichoke Joe's (San Bruno) 3 zar atar, toplamları çiftler halinde kullanır: 9/17, 10/18, 3/11 ve 4/12'nin her biri 216'da 28 yol, 5/13 ve 8/16 27, 6/14 ve 7/15 25.
  - 216'yı yalnızca toplamlarla tam eşit bölmek imkânsızdır; dönüşümlü banka bunu dengeler.
- Oturan oyuncuların ellerine **arka sıra bahisleri**.
- Her varyantın **kendi** temel stratejisi gerekir; oyuncular bunu öğrenmeye nadiren zahmet eder.

### California (No-Bust) Blackjack — Roger Wisted, 1989
- 6 deste artı deste başına 1 **wild joker**. Joker, as ya da joker dışında herhangi bir kartla 21 yapar; joker + as, joker + joker ya da as + as **22, yani natural** yapar.
  - $P = \binom{30}{2}/\binom{318}{2} = \frac{435}{50403} \approx \frac1{116}$.
  - Natural'lar eşit para öder; jokersiz krupiyeye karşı joker çifti 2'ye 1 öder.
- **Joker kuralları:** krupiyenin açık kartı joker ise 21'in altındaki herkes hemen kaybeder. Joker kapalıdaysa 21 ya da 22'si olmayanlar yalnızca ilk bahislerini kaybeder.
- **Puanlama:** 22'ye en yakın kazanır, patlama yok. Eşit uzaklıkta 22'nin altındaki el kazanır (21, 23'ü yener).
- Krupiye 16'da ve yumuşak 17'de çeker, sert 17'de durur; son elleri 17–26'dır. 17'nin altında asla durma. Yalnızca tek kartta 18+'ya ulaşman olasıysa double et.
- **Örnekler:**
  - A♡3♠ çek → 10♣: 14 diye oku (24 nadiren kazanır) ve tekrar çek. Sonra 4♣ 18 yapar: dur, çünkü iyileşme yalnızca $\frac{100}{315}$.
  - 9'a karşı 3-7'yi double etme. 2–6 ($\frac{119}{315}$) kesin bir kaybeden bırakır, 7 ise yalnızca berabere getirir.
  - 8'e karşı 9-9'u yine böl: tek kartta 19–21'e ulaşmak .40'tır.
  - K-A = 21 natural değildir, ama dur.
- **Ücret:** bir sonraki dolara **yukarı** yuvarlanan %1; bu yüzden \$100'lık birimlerle oyna. \$25'lık eşit şanslı bir bahiste \$1 ücret %2 avantajdır.

### California Aces (Wisted, 1990'ların başı, Bicycle Casino)
- Bir deste artı **as gibi davranan 4 joker** (1 ya da 11). Hedef 22, patlama yok; iki kartlık 22 otomatik kazanır ama eşit para öder.
  - $P(\text{natural}) = \binom82/\binom{56}{2} = \frac1{55}$.
- **Poker tarzı versiyon:** üç havuz — \$5 (zorunlu), \$10–50 ve \$25–500 — her biri içindekiler arasındaki en iyi el tarafından kazanılır.
  - Örnek: Robin'in 23'ü (13 yüksek sayılmış) \$600'lık 3. Seviye havuzu için Sandy'nin 26'sını yener. Terry'nin 20'si 2. Seviye'yi alır. Robin ve Chris 23'te 1. Seviye'yi paylaşır.
  - 22'nin üstündeki eller çekemez.
- **Beat the Banker versiyonu:** banker 17'ye kadar çeker ve 18+'da durur; elleri 18–27'dir.
  - 12 ya da 17 kazanamaz, o yüzden çek. A + 6 + 10'u 27 değil 17 say (17 krupiyenin 27'sini yener).
  - 18'i iyileştirmek %65'tir: örnekteki 40 görülmemiş kartın 26'sı.
- Wisted lisans parasıyla **Blackjack Ranch** şarap evini kurdu.

### LA Blackjack
- 6 deste artı deste başına 2 joker (324 kart); **jokerler 2 ya da 12 sayılır**.
- **Sıralama:**
  1. A-A, tek natural (eşit para). İki joker yalnızca 4 ya da 14'tür.
  2. Joker + onluktan oluşan iki kartlık 22.
  3. Diğer her 22.
  4. 22'ye uzaklık — ama **22'nin altındaki her el 22'nin üstündeki her eli yener** (14, 23'ü yener).
- **Beraberlikler 18 hariç push'tur; 18'i kasa kazanır.** 18–18 beraberlik zamanın yaklaşık %1.77'sinde olur; bankerin avantajı budur.
- İki taraf da sert 18 ya da yumuşak 19+'da durmak zorundadır; oyuncular ayrıca yumuşak 18'de çekmelidir (18 kuralından kaçmak için). Double ya da bölme yok.
- Strateji "krupiyenin önce 22'yi geçmesine izin ver" gibidir: zayıf açık karta karşı 16 ve 17'de dur.
- **Ücret:** her \$100 ya da kesri için \$1 (\$101'da \$2); banker \$2 öder.
- **Avantaj:** %1.33 (sonsuz deste) — salona değil, bankere. Sayma işe yaramaz; elverişli bir ayakkabı milyonda 1'in altındadır.

### Hawaiian Blackjack (Gardens Casino, 2000)
- 4–8 deste artı deste başına 4 jokerle LA Blackjack (jokerler 2 ya da 12, aslar 1 ya da 11).
- **Natural 22** (A-A), **blackjack**'ten (joker + onluk = 21) üstündür. 6 destede $P(\text{A-A}) = \frac{23}{4690} \approx .0049$ ve $P(\text{BJ}) = \frac{96}{2345} \approx .0409$. Oranları $\frac{32n}{4n-1} \to 8$'dir.
- **Kurallar:**
  - Krupiye yumuşak 18 ya da altında çeker, sert 18'de durur.
  - Oyuncular her 21'e çekebilir ama 22'de çekemez. Bölünmüş jokerlere tek kart; asları asla bölme.
  - Natural ve blackjack'ler hariç herhangi iki kartta double. Teslime izin var (ücret iade edilmez).
  - 22'nin altı 22'nin üstünü yener. 22'nin üstündeki beraberlikler push'tur; natural 22 başka bir 22'yi yener; **18–18 krupiyeye gider**.
- **Örnekler:**
  - 4-10 + 10 = 24, krupiyenin 25+'ya ulaşmasını gerektirir.
  - 10-9 jokere karşı durur; krupiyenin joker + as'ı = 3/13, sonra +7 = 20, kazanır.
  - 8'e karşı 9-6-3'te (18) çekmek: 22 ya da altında kalmak .3591, 23–27 için .35, kesin kaybettiren 28 için .2909. Durmak savunulabilir.

### No-Bust 21st Century Blackjack Second Chance (Bicycle Casino)
- 8 deste artı her birine 1 wild joker (424 kart). Bir joker sert 21 yapar; iki joker en üstteki **Natural 22**'yi yapar.
- **Kurallar:**
  - 20, 21 ya da 22'de dur (10-10 bölünebilir); 11 ya da altında her zaman çek; 12–19 senin seçimin.
  - Avrupa usulü kapalı kartsız: krupiyenin açık kartı joker ise eller kilitlenir ve teslim yasaktır. Krupiyenin ikinci kartı aksiyon düğmesini yerleştirir.
  - Krupiye sert 17'ye kadar çeker. 22'nin altı 22'nin üstünü yener.
  - İki tarafın da 22'nin üstünde olması, sen daha yakın değilsen krupiyeye gider; daha yakınsan bile ancak krupiyenin 3 kartlık sert 26'sı varsa **berabere** kalırsın. 22'nin üstündeki beraberlikler krupiyeye gider.
  - Natural 22 2'ye 1, iki kartlık 21 6'ya 5 öder.
- **Second Chance:** elde bir kez, çekilen bir kartı değiştirmek için bahsin yarısını teslim edebilirsin.
  - 7-4'ü double et ve 5 yakala (16): değiştir, çünkü 6+ $\frac{295}{421} \approx .70$'tir.
  - **Kural:** 11'i double ettikten sonra 18 ya da altında ikinci şansı kullan. 18'i iyileştirmek yaklaşık %55; 19'u iyileştirmek yalnızca %47.27.
  - Burada 11 üzerine as 22 yapar. 11'den 21 ya da 22 yalnızca $\frac{21}{53} = \%39.9$'dur; bu yüzden bir 20'yi asla bozma.
  - Sert 12'yi double etmek mantıklıdır (patlama yok): 13–18 bırakan her şeyi değiştir.

### Hot Action Blackjack (California Grand, Contra Costa)
- Deste başına 1–4 joker, **2** (ya da 12) sayılır.
  - **Super Natural 24** (iki joker, yalnızca oyuncular) 4'e 1 öder.
  - **Natural 22** (aynı renk aslar) 2'ye 1 öder.
  - **Natural 21** 6'ya 5 öder.
- Patlama yok; 21'in altı 22'nin üstünü yener; 22'de beraberlik push'tur. Ek düşük kartlar bankere yarar.
- **Deste başına 3 jokerli 6 deste (330 kart):**
  - Super Natural 24: $\binom{18}{2}/\binom{330}{2} \approx \frac1{355}$ — 4'e 1'de fena halde düşük ödenmiş.
  - Natural 22: $4\binom62/\binom{330}{2} \approx \frac1{905}$.
  - Natural 21: Bollman ≈ 47'de 1 basar.
  - **Kitap notu:** $2\cdot\frac{24}{330}\cdot\frac{96}{329} \approx \frac{1}{23.6}$. Jokerler natural'ları "yarıdan fazla" değil yaklaşık %11 azaltır (yaklaşık 21'de 1'den); 2 çarpanı düşürülürse 47'de 1 çıkar.

| Oyun | Hedef | Deste başına joker | Joker değeri |
|---|---|---|---|
| California Blackjack | 22 | 1 | wild |
| California Aces | 22 | 4 | 1 ya da 11 |
| LA Blackjack | 22 | 2 | 2 ya da 12 |
| Hawaiian Blackjack | 22 | 4 | 2 ya da 12 |
| No-Bust | 22 | 1 | wild |
| Hot Action | 24 | 1–4 | 2 ya da 12 |`,
  },
  'v5-6': {
    title: '5.6 Blackjack yan bahisleri, tek tek',
    md: String.raw`### Field Bet (1980'ler)
- İlk iki kartın toplamı 12–16 ise eşit para; A-A ya da 8-8 2'ye 1 öder. Sonsuz deste: $P(12) = P(13) = \frac{16}{169}$, $P(14) = \frac{15}{169}$, $P(15) = \frac{14}{169}$, $P(16) = \frac{13}{169}$.
- $E = \frac{72}{169} + 2\cdot\frac2{169} - \frac{95}{169} = -\frac{19}{169}$: **%11.24**.

### 21 + 3
- İki kartın artı krupiyenin açık kartı 3 kartlık flush, kent, üçlü ya da straight flush yapar; 9'a 1 (as yüksek ya da düşük).
- Tek deste, 22.100 elden: 48 straight flush, 52 üçlü, 720 kent, 1096 flush. $P = \frac{1916}{22100}$, $E = -\frac{3540}{22100}$: **%13.30**.
- $n$ desteyle: $P(\text{kazanç}) = \frac{52 - 663n + 3485n^2}{26 - 2028n + 35152n^2}$.

| Deste | 1 | 2 | 4 | 6 | 8 | ∞ |
|---|---|---|---|---|---|---|
| P(kazanç) | .0867 | .0927 | .0959 | .0970 | .0975 | .0991 |
| KA | %13.30 | %7.26 | %4.10 | %3.03 | %2.49 | %0.86 |

- 8'e 1'de: tek destede %21.97, limitte %10.77.

### Lucky Ladies
- İki kartının toplamı 20.
  - Krupiye natural'ıyla Q♡Q♡ 1000'e 1.
  - Tek başına Q♡Q♡ 200'e 1.
  - Eşleşen 20 (özdeş kartlar) 25'e 1. Aynı renk 20 10'a 1. Farklı renk 20 4'e 1.
- 4 deste: en üst ödül $\frac{\binom42}{\binom{208}{2}}\left[2\cdot\frac{16}{206}\cdot\frac{62}{205}\right] \approx \frac1{76372}$; başka bir eşleşen 20 $\frac{90}{21528} \approx \frac{1}{239}$'dur.
- Ödeme tablosuna ve deste sayısına göre KA %5.19–30.05; bu tabloyla 2 destede **%24.94**.
- **Çok sayılabilir** (6 deste): A 0, 2–9 +1, T −2. **+8** gerçek sayımda pozitife döner. Hi-Lo ile 2 destede +7. Q♡ takibi eklemek (ilk Q♡ −4, ikincisi 0) daha da iyi sonuç verir.

### Super 31
- Bir **natural** ödendikten sonra, o ele dağıtılan **sonraki kartın** onluk olup 31 yapacağına kazancına kadar parlay yap (diğerleri masa asgarisiyle katılabilir) — turun sonunda 2'ye 1 ödenir.
- \$10, \$65 kâra dönüşebilir. Ama bir oyuncu, bir deste ve krupiyenin elinde $x$ onlukla \$2.50'lik parlay'de $E = \frac{-7.5x - 7.5}{48}$.
- Genel olarak: $E(n, x) = \frac{-10n - 7.5x + 2.5}{52n - 4}$; −\$0.18 ile −\$0.33 arası (orijinal \$1'ın %18–33'ü, riskteki \$2.50'nin %7–13'ü). $n \to \infty$ iken −\$0.19'a gider.
- Onluklar zenginken sayıcılar kâr edebilir.

### Progressive 21 (Atlantic City, 1993)
- Elindeki 5 sayısına \$1: dört aynı renk 5 jackpot'u kazanır (\$200.000'dan başlar), dört farklı renk \$750+, üç aynı renk \$500+, üç farklı renk \$100, iki aynı renk \$50, iki farklı renk \$10, bir 5 \$1.
- Peşinden koşmak **temel stratejiyle çatışır**: 5-5'i double etme ve 2–6'ya karşı 5-5-5'te çek. Bu çatışma kumarhanenin kârının bir parçasıdır.

### Over/Under 13 (Caesars Tahoe, 1988)
- İki kartının toplamı (as = 1) 13'ün altı ya da üstü; tam 13 ikisini de kaybettirir. Sonsuz deste: altı .4497, üstü .4675, tam 13 .0828.
- **Under** −.1006 (**%10.06**), **Over** −.0650 (**%6.50**). "13" bahsi 11.08'e 1'de adil olurdu; 10'a 1'de %8.92.
- **Sayım:** A–4 +1; 5–9 0; onlar −1. Over +3 ya da üstü gerçek sayımda, Under −4 ya da altında avantajlıdır. (Hi-Lo +5 ve −8 ister.)

### Red/Black (Four Queens)
- Krupiyenin açık kartının rengine eşit para; senin renginde bir ikili berabere sayılır. $E = \frac{24n - 26n}{52n} = -\frac1{26}$: deste sayısından bağımsız olarak **%3.85**.
- **Renk sayımı:** görülen her kırmızı kart için −1, her siyah için +1.
  - +7 gerçek sayımda kalan iki deste, siyahtan 14 fazla kırmızı demektir: 59 kırmızı, 45 siyah. Yaklaşık 5 kırmızı ikiliyle $E(\text{Kırmızı}) = \frac{54 - 45}{104} = +\frac9{104}$.
  - Kalan $(26 + k)n$ kırmızı ve $(26 - k)n$ siyah kartla (değerler eşit dağılmışken) $E(\text{Kırmızı}) = \frac{25k - 26}{676}$; $k > 1$ için pozitif; $E(\text{Siyah}) = \frac{-25k - 26}{676}$.
  - **Kitap notu:** Bollman'ın paydası 52'dir. Kendi payını sadeleştirmek 676 verir ($= 13\times52$); işaret testi değişmez.

### Flip Card (Aron Kock / Big Bet Gaming, 2015)
- Yalnızca **oyuncu blackjack'inde**, krupiyenin açık kartına göre öder: 2–10 için değerinin iki katına 1. Asa karşı:
  - Aynı renk (suited) blackjack: aynı renkten as 500'e 1, aksi halde 80'e 1.
  - Aynı renkli (kırmızı/siyah) blackjack: o renkten as 100'e 1, aksi halde 40'a 1.
  - Karışık renkler: 25'e 1.
- 6 deste: $p = \frac{192}{4043} \approx \frac1{21}$; aynı takım (.0059), aynı renk (.0059) ve karışık (.0119) olarak bölünür. Eşleşen as oranları: $\frac5{310}$'a karşı $\frac{18}{310}$, ve $\frac{11}{310}$'a karşı $\frac{12}{310}$.
- $E \approx -0.3088$: **%30.88**.

### Pick 'Em Blackjack (Instant 17 / 18 / 19)
- Hazır bir 17, 18 ya da 19 satın al ve krupiyeye karşı oyna. 17 3'e 2, 18 eşit para, 19 2'ye 1 öder.
- Avantaj = ödeme × P(kazanç) − P(kayıp), krupiyenin son el dağılımından:

| Oyun | 17 | 18 | 19 |
|---|---|---|---|
| 1 deste, S17 | %14.52 | **%0.31** | %1.40 |
| 1 deste, H17 | %14.69 | %1.65 | %2.08 |
| 6 deste, H17 | %15.20 | %2.02 | %2.36 |

- Tek deste S17 krupiye: 17 .1458, 18 .1381, 19 .1348, 20 .1758, 21 .1219, patlama .2836.
- 1 deste S17 oyununda Instant 18 neredeyse kendi elini oynamak kadar iyidir. Başka yerlerde normal eli oyna.

### Spanish 21 Super Bonus (Muckleshoot, Auburn WA; 8 deste)
- Bedava: krupiye 7'sine karşı üç aynı renk 7 \$1000 öder (\$25'lık bahiste).
- $\frac{4\binom83}{\binom{384}{3}}\cdot\frac{29}{381} \approx \frac{1}{549188}$; değeri 1 sentin altında — bir kuruşa sat.
- Bölersen ya da double edersen kaybolur; bu 7'ye karşı 7-7'yi bölmemek için (zayıf) bir neden verir.

### WINSURE (Roberts, 1990)
- **Açık kart onluk** iken krupiye natural'ına karşı bahsinin %10'u kadar "sigorta". Kazanç ana bahsini geri verir (10'a 1). Kendi natural'ınla "SURE WIN" olur: bahse eşit bir bonus.
- 6 deste, elinde as yok: $E = 10\cdot\frac{24}{309} - \frac{285}{309}$, **%14.56**.
- Yuvarlama zarar verir. \$2.50 WINSURE ile \$21'lık bahis → %26.99; \$3 ile → %37.86. Tek deste: %10.20, %23.27, %34.69.
- As olmayanlar : aslar = 10 : 1 olunca adildir — bu yüzden asları say.
- "\$uper In\$urance" (Mohegan Sun): 10'a 1, bahsin ⅕'i ile sınırlı; 8 destede yaklaşık %23.

### Super 4 Progressive
- **Krupiyenin** natural'ı olduğunda kazanır. Krupiyenin natural'ı artı iki kartından oluşan 4 kartlık poker eline göre öder:
  - Karo royal (A-K-Q-J): bütün progresif havuz (\$50.000'dan başlar). Diğer royal: onun %10'u.
  - Üçlü \$750; kent \$400; flush \$300; iki çift \$200; tek renk \$100 (1 için 20); çift \$50; diğer her şey \$25.
  - Onluksuz krupiye ası: \$10.
- $P(\text{herhangi bir kazanç}) = \frac1{13} + \frac{16}{663} \approx .1011$ (tek deste), .1007 (6 deste).
- As krupiyedeyken karo royal: $\frac12\cdot\frac{1}{\binom{52}{4}} = \frac1{541450}$.
- Amacı ana elin amacına ters düşen bir bahis daha.

### Destiny 21 (Olaf Vancura)
- Aldığın **çekiş sayısına** göre öder: 1 → 1'e 1, 2 → 2'ye 1, 3 → 4'e 1, 4 → 5'e 1, 5 → 15'e 1, 6 → 50'ye 1, 7 → 500'e 1, 8+ → 1000'e 1. İsteğe bağlı kurallar patlamaları, krupiyenin elini, diğer oyuncuların ellerini ve bölme ya da double'ları kapsar.
- **Yan bahis oyununu değiştirir.**
  - 6'ya karşı 3-2, 4 sonra A çek: yumuşak 20 olarak dururdun, ama 10 olarak 4'e 1 için risksiz çekebilirsin.
  - 3 daha sonra 13'te: tek destede patlama oranı $\frac{20}{47}$'dir. "Patlama son kazancı korur" kuralıyla çekmek \$4 yerine $5\cdot\frac{27}{47} + 4\cdot\frac{20}{47} \approx \$4.57$ eder.
- Tamamlanan el uzunlukları (1 milyar simüle el, temel strateji): 2 kart .5281, 3 .3791, 4 .0983, 5 .0181, 6 .0039, 7 .0002.
- $E \approx +0.1425$; %14.25'lik bir **oyuncu** avantajı. Kumarhane bunu kabul eder, çünkü bahis sınırlıdır (ana bahsin yaklaşık %20'si) ve çekişlerin peşine düşmek ana elde sana pahalıya mal olur.`,
  },
};
