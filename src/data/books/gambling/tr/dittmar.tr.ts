/**
 * Turkish versions of the Dittmar lessons in ../dittmar.ts (same ids, numbers and formulas).
 * The book is in English; these are the app's Turkish paraphrases of the English lessons.
 */
import type { GLessonTr } from './bollman.tr';

export const DITTMAR_TR: Record<string, GLessonTr> = {
  d1: {
    title: '1 · Pokerde oyun teorisi',
    md: `### Oyun teorisi nereden geliyor
- **Bernoulli:** beklenen fayda ve azalan getiri; limitsiz bahisleri fiyatlarken işe yarar.
- **Bayes:** çıkarım olarak olasılık. Dittmar türev alım satımında Bayesçi YZ sistemleri kullandığını anlatır.
- **Cournot:** en iyi tepki. **Borel** (1920'ler): eksik bilgi, karma stratejiler, inandırıcılık. **von Neumann ve Morgenstern** (1944).
- **Julia Robinson:** oyunların yinelemeli çözümü. **John Nash:** denge; 1994 Nobel'inin üçte biri.

### Poker masasında oyun teorisi
- **İki amaç:** (1) rakipleri incelemek ve anlamak, (2) onları alt eden verimli bir strateji kurmak.
- **Rakibin beklediğinin *antitezi*, yalnızca "doğru" cevap değil.** Kazanamayacak bir elle bariz bir blöfle karşılaşınca doğru oyun pas geçmektir (fold); antitezi ise raise edip *onu* pas geçirmektir. Buna **hamle** denir.
- **Turnuvalarda** iyi eller yeterince sık gelmez; bu yüzden bir hamlenin ne zaman işe yarayacağını bilmen gerekir.
- **Biçimsel olarak** poker, ortak ama eksik bilgi altında oynanan **asenkron, işbirliksiz, sıfır toplamlı, dinamik bir karma stratejiler oyunudur**.
  - Kazananlar ortak bilgiyi (pot, board, bahisler) *daha eksiksiz* bilgiye çevirir.
- **Oyun teorisi** eşit bilgi ve rasyonel oyuncular varsayar. Poker masasında ikisi de geçerli değildir; avantaj bundan yararlanmaktan gelir.
- **Denge ve evrim:** teoride Nash dengesi kimsenin strateji değiştirerek kazanmadığı noktadır. Gerçek pokerde iyi bir oyuncunun stratejisi sürekli değişir ve rakipleri uyum sağlamaya zorlar; gerçek denge nadirdir.

### Verimlilik ve azalan getiri
- **Bir oyuncunun "Mo"su (gücü)** = masa imajı + stack büyüklüğü + el gücü. Birinde zenginsen diğer ikisine yaslanabilirsin.
- **Turnuvalarda** bir stack'in değeri zamanla erir; bu yüzden her bahsi **fiyatla**: hangi fiyat onu oyundan *çıkarır*, hangi fiyat *içeride tutar* ve sonucu alan en ucuz bahis hangisidir.
- **Büyük stack'ler:** eski bilgelik "büyük stack kısa stack'leri elemeli" der. Oyun teorisi: **kısa stack'leri şişirme** der. Yükselen blind'lar çoğunu zaten eleyecektir.

### Total Odds (Toplam Oranlar)
- **Pokerdeki en zor hesap:** potu kazanma toplam şansın = P(elin en iyi olması ya da olacak olması) **artı** P(doğru hamlenin onları pas geçirmesi); rakiplerin hakkında bildiklerini kullanarak.`,
  },
  d2: {
    title: '2 · Oran ve olasılık, kombinasyonlar, para oranları, beklenen değer, Total Odds',
    md: `### Oran ve olasılık aynı bilgidir
- **Oranlar** **OLMAYACAK : OLACAK** biçiminde (aleyhte) verilir. **Olasılık** $= \\frac{\\text{OLACAK}}{\\text{Toplam}}$. OLACAK, OLMAYACAK ve Toplam'dan herhangi ikisi üçüncüyü verir.
- **İlk kartın as olması:** 48 : 4 = aleyhte **12 : 1**; $P = 4/52 = \\%7.69$.
- **Dönüştürme:**

$$\\text{oran } a:1 \\Rightarrow P = \\frac{1}{a+1} \\qquad P \\Rightarrow \\text{oran } \\frac{1-P}{P} : 1$$

  - 12 : 1, 13'te 1 OLACAK demektir, yani .076923. Geri dönüş: .923077 / .076923 = 12.
- **Bileşen olasılıkları çarpmak da işe yarar.** Cepte aslar: $\\tfrac{4}{52}\\cdot\\tfrac{3}{51} = \\tfrac{6}{1326} = .0045249$, yani **220 : 1**.

### Kombinasyon, permütasyon, faktöriyel
- **Comb(n, k)** $= \\binom{n}{k}$:
  - başlangıç elleri $\\binom{52}{2} = 1{,}326$
  - iki kartından sonraki flop'lar $\\binom{50}{3} = 19{,}600$
  - as çiftleri $\\binom{4}{2} = 6$
  - 10 seçimden 4 takımlı parlay'ler: 210
- **Piyango (47'den 5 artı 27'den 1):** $1{,}533{,}939 \\times 27 = 41{,}416{,}353$. Yarı nakit ödeme ve üçte bir vergiyle, \\$1'lık biletin EV'si pozitif olmadan önce büyük ikramiye yaklaşık \\$125 milyon olmalıdır.
- **Perm(n, k):** sıralı çekilişler (2.652 iki kartlık sıra; 8 attan 336 trifecta). **Faktöriyeller** çoğunlukla sıralamalarla ilgilidir ve pokerde nadiren kullanılır.

### Para oranları ve beklenen değer
- **"Oranlar riski, pot ödülü söyler."** Para oranları kazanmanın aleyhindeki oranları geçiyorsa bahsin beklentisi pozitiftir.
- **Pot oranı:** pottaki para (bu turun bahisleri dahil) ile call maliyetinin oranı. \\$600 pot + \\$100 bahis, call için \\$100: **7 : 1**.
  - Başa baş call eşitliği (equity) $= \\frac{\\text{call}}{\\text{call'dan sonraki pot}}$.
- **İma edilen oranlar (implied odds):** sonraki sokaklarda gelecek paraya dair en iyi tahminini ekle. Bu, yalnızca potun karşılamadığı bir çekişi haklı çıkarabilir.
- **Beklenen değer uzun vadelidir:** \\$100'la 15 : 1 ödenen 12 : 1'lik bir şans 13'te 12 kez kaybeder, yine de 13 denemede \\$300, **bahis başına +\\$23.08** kazandırır.
  - Kısa vadeli dalgalanmalar normaldir (20 denemeden sonra \\$2.000 eksik). Kârı yalnızca iki şey durdurur: bahsi bırakmak ya da dalgalanmayı taşıyamayacak kadar küçük bir kasa.
- **Beklentiler oyuncular arasında sıfıra toplanır:** senin +23.08'in bahisçinin −23.08'idir.

### Total Odds ve Gerçek Beklenti
- **Gerçek beklenti**, kazanmanın **Total Odds**'unu (el oranları artı fold eşitliği) bütün strateji için para oranlarıyla karşılaştırır.
- **Örnek:** river'dan önce button'da %25'lik bir çekişle, yalnızca el oranlarına göre 4 : 1 gerekir. İki rakip de bir bahse zamanın %50'sinde fold ediyorsa toplam şansın yaklaşık %60'tır ve yaklaşık 2 : 1 ile bile kâr edebilirsin.
- **Uyarı iki yöne de keser:** *underlay* oynamak para kaybettirir; pozitif EV'li bir fırsatı kaçırmak da.`,
  },
  d3: {
    title: '3 · Texas Hold’em: başlangıç elleri, flop, turn, river, runner-runner',
    md: `### Yöntem
Her hesap ya **kümelerin karşılaştırılmasıdır** (Toplam, OLACAK, OLMAYACAK) ya da **olasılıkların çarpımıdır**. Çekişten çekişe değişen tek sayı out sayısıdır.

### Başlangıç elleri (1.326 içinden)

| El | Olasılık | Oran |
|---|---|---|
| Herhangi bir çift (78 kombinasyon) | %5.9 | 16 : 1 |
| Belirli bir çift (6) | %0.452 | 220 : 1 |
| Aynı renk herhangi iki kart (312) | %23.53 | 3.25 : 1 |
| Herhangi AK (16) | %1.2 | 81.9 : 1 |
| Aynı renk AK (4) | %0.30 | 330.5 : 1 |
| Herhangi bir as | %14.50 | 5.9 : 1 |
| J ya da üstü çift olmayan iki kart | %7.2 | 12.8 : 1 |
| Aynı renk ardışık 45–TJ | %2.10 | 46.4 : 1 |

### Flop'tan önce ($\\binom{50}{3} = 19{,}600$ flop içinden)
- **Cep çifti → set ya da full house:** iki kartından biri artı diğer 48'den herhangi ikisi $2\\binom{48}{2} = 2{,}256$ flop verir. Başka bir değerde flop'ta gelen 48 üçlüyü ekle: **2.304**.
  - $17{,}296 : 2{,}304 = 7.5 : 1$ (yaklaşık %11.8). Yalnızca set 8.28 : 1; kare 407.3 : 1.
- **Aynı renk kartlar:** flush çekişi 8.14 : 1, flush 117.8 : 1.
- **Çift olmayan kartlar:** el kartlarından birini eşleştirmek 2.45 : 1 (≈ %29); ikisini birden eşleştirmek 48.49 : 1.

### Flop'tan sonra: 47 görülmemiş kart
- **Turn:** oran = (47 − out) : out.
  - Açık uçlu kentin 8 out'u vardır: 39 : 8 = **4.9 : 1**. Dört kartlık flush: 4.22 : 1. Gutshot: 10.75 : 1.
- **Turn ve river birlikte** ($\\binom{47}{2} = 1{,}081$ iki kartlık açılış), açık uçlu kent için:
  - Tam bir kent kartı: $8 \\times 39 = 312$. İki kent kartı: $\\binom{8}{2} = 28$.
  - Toplam **340**; dolayısıyla $741 : 340 = 2.18 : 1$.
  - Dört olasılık: ikisini de kaçır, turn'de tuttur, river'da tuttur, ikisinde de tuttur.
- **Bunu yalnızca iki kartı da göreceksen kullan.** Turn'de daha fazla bahis gelecekse tek kart oranlarını kullan.
- **Runner-runner** (iki kartta da yardıma ihtiyacın var):
  - Açık üçlü kent (3 değer çifti × 16 = 48 açılış): $1{,}033 : 48 = 21.52 : 1$.
  - Backdoor flush: 23 : 1. Bunlar tek başına nadiren bir call'u haklı çıkarır.

### Son karttan önce: 46 görülmemiş
- **Açık uçlu kent** 38 : 8 = **4.75 : 1**; turn'dekinden biraz iyi: görülmemişler arasında bir eksik out-olmayan kart var.
- **River kazanç için son şanstır:** en iyi elle değer için bahis yap. Para oranları risk oranlarından iyi olan her bahis uzun vadede kazanır.

### Hızlı kural (Dittmar'ın tabloları değil, ama standart)
- Gelecek iki kartla **eşitlik ≈ out × 4**, bir kartla **× 2**.
- **Büyük çekişleri abartır:** 15 out kurala göre %60 verir, kesin değer yaklaşık %54'tür.`,
  },
  d4: {
    title: '5 · Omaha Hi-Lo: başlangıç elleri, scoop, nut çekişleri, out’lar',
    md: `### Omaha neden farklı
- **Dört el kartı, tam ikisini kullan.** Her el aslında $\\binom{4}{2} = 6$ iki kartlık eldir ve 10 kişilik bir oyunda 52 kartın 45'i oyundadır. Nut'lar çoğu zaman dışarıdadır.
- **Aslar:** cepte aslar Hold'em'de 220 : 1'dir, ama Omaha'da AAxx **39 : 1**'dir.
  - 10 kişilik masada Hold'em'de yaklaşık 22 elde bir birinde as çifti olur; Omaha'da yaklaşık 4 elde bir.
- **Tam iki as:** $\\binom{52}{4} = 270{,}725$ elden $\\binom{4}{2}\\binom{48}{2} = 6 \\times 1{,}128 = 6{,}768$ = %2.5.
  - Omaha'da bir değerden üç ya da dört kart *kötüdür*: 4 gizli as bir felakettir.
- **"Nut satıcılığı":** nut'ları tut ya da onlara çek.

### Hi-Lo: scoop ya da acı çek
- **Low:** 8-or-better; tam iki el kartı artı üç board kartı kullanılır.
- **Scoop** (potun tamamını almak) her şeydir. Kişi başı \\$200'la 4 oyuncu (\\$800 pot): scoop +\\$600, yarısı +\\$200, dörde bölünmüş low \\$0.
- **Kafa kafaya \\$1.000 pot**, nut low'un dörde bölünmüş: \\$500'a \\$250 geri alırsın, \\$250 kayıp.
- **Üç kişilik \\$1.200 pot:** tek başına nut low \\$400'a \\$600 kazanır (+\\$200); scoop +\\$800 kazanır.
- **Ders:** iki yönde de marjinal ellerin peşine düşme. İki yönlü elleri tercih et: renkli A2 ve yedek low kartları.

### Başlangıç elleri (gelme aleyhine oranlar)
- **A2xx** 12.8 : 1; **A23x** 85.3 : 1; **AA2x** 239 : 1; **AA23** 2.819,1 : 1 (çift renkli 22.559,4 : 1).
- **İki çift** 47.2 : 1. Ellerin yaklaşık %83'ü "muhtemelen oynanamaz".

### Flop ($\\binom{48}{3} = 17{,}296$ flop)

| El | Sonuç | Aleyhte oran |
|---|---|---|
| AA23 | nut low çekişi | 0.35 : 1 |
| AA23 | nut low | 4.4 : 1 |
| A2xx | nut low çekişi | 0.8 : 1 |
| A2xx | nut low | 3.5 : 1 |
| A2xx | wheel | 269.3 : 1 |
| A3xx | nut low | 26 : 1 |

### Sonraki sokaklar: flop'tan sonra 45, river'da 44 görülmemiş

| Çekiş | Turn | Turn + river | River |
|---|---|---|---|
| Low çekişi | 1.8 : 1 | 1.03 : 1 | 1.75 : 1 |
| Yedek low kartlı low çekişi | 1.1 : 1 | 0.4 : 1 | 1.1 : 1 |
| Flush çekişi | 4 : 1 | 1.75 : 1 | 3.9 : 1 |
| Açık uçlu kent | 4.6 : 1 | 2.1 : 1 | 4.5 : 1 |
| Set → full house ya da kare | 5.4 : 1 | 1.9 : 1 | — |

- **Sahteleme (counterfeiting):** board kartları low kartlarını tekrarlayıp low'unu öldürebilir (low çekişi ya da yapılmış low turn'de 6.5 : 1 sahtelenir).
- **Yapılmış bir kent ya da flush**, turn'de board'un çift olmasıyla 4 : 1 karşı karşıyadır.`,
  },
};
