/**
 * Method guides shown on a drill's page (26 Dec 2026): how to do this kind of question, step by step, with a
 * small example. Markdown + LaTeX, EN and TR.
 */
import type { GTopic } from './questions';

type Guide = { en: string; tr: string };
export const TOPIC_GUIDE: Partial<Record<GTopic, Guide>> = {
  'ar-add': {
    en: `**Column addition.** Write the numbers under each other, ones under ones, tens under tens.

1. Start with the **ones** column (on the right) and add its digits.
2. If the column total is 10 or more, write only its **last digit** and **carry** the tens digit to the next column.
3. Move one column left, add its digits **plus the carry**, and repeat.
4. In the last column write the whole total.

$$\\begin{array}{r} 647 \\\\ +\\;865 \\\\ \\hline 1\\,512 \\end{array}$$

Ones: $7 + 5 = 12$ → write 2, carry 1. Tens: $4 + 6 + 1 = 11$ → write 1, carry 1. Hundreds: $6 + 8 + 1 = 15$.

**Mental shortcut:** add the big parts first: $647 + 865 = 647 + 800 + 65 = 1\\,447 + 65 = 1\\,512$.

**Check:** round and add: $600 + 900 = 1\\,500$, close to $1\\,512$.`,
    tr: `**Alt alta toplama.** Sayıları birler birlerin, onlar onların altına gelecek şekilde yaz.

1. **Birler** sütunundan (en sağ) başla ve rakamları topla.
2. Sütun toplamı 10 ya da fazlaysa yalnızca **son rakamı** yaz, onlar rakamını bir sonraki sütuna **elde** olarak taşı.
3. Bir sütun sola geç, rakamları **eldeyle birlikte** topla ve tekrarla.
4. Son sütunda toplamın tamamını yaz.

$$\\begin{array}{r} 647 \\\\ +\\;865 \\\\ \\hline 1\\,512 \\end{array}$$

Birler: $7 + 5 = 12$ → 2 yaz, 1 elde. Onlar: $4 + 6 + 1 = 11$ → 1 yaz, 1 elde. Yüzler: $6 + 8 + 1 = 15$.

**Akıldan kısa yol:** önce büyük parçaları ekle: $647 + 865 = 647 + 800 + 65 = 1\\,447 + 65 = 1\\,512$.

**Kontrol:** yuvarla ve topla: $600 + 900 = 1\\,500$, $1\\,512$’ye yakın.`,
  },
  'ar-sub': {
    en: `**Column subtraction with borrowing.** Bigger number on top, digits lined up by place.

1. Start with the **ones**. If the top digit is at least the bottom digit, subtract.
2. If the top digit is **smaller**, **borrow 1** from the next column on the left: that column goes down by 1 and your digit goes up by **10**.
3. Repeat column by column to the left.

$$\\begin{array}{r} 647 \\\\ -\\;568 \\\\ \\hline 79 \\end{array}$$

Ones: $7 < 8$ → borrow: $17 - 8 = 9$. Tens: $4 - 1 = 3$, $3 < 6$ → borrow: $13 - 6 = 7$. Hundreds: $6 - 1 = 5$, $5 - 5 = 0$.

**Mental shortcut (count up):** from 568 to 600 is 32, from 600 to 647 is 47: $32 + 47 = 79$.

**Check:** add back: $79 + 568 = 647$ ✓`,
    tr: `**Ödünç alarak alt alta çıkarma.** Büyük sayı üstte, rakamlar basamaklarına göre hizalı.

1. **Birlerden** başla. Üstteki rakam alttakinden küçük değilse çıkar.
2. Üstteki rakam **küçükse**, soldaki sütundan **1 ödünç al**: o sütun 1 azalır, senin rakamın **10** artar.
3. Sola doğru sütun sütun tekrarla.

$$\\begin{array}{r} 647 \\\\ -\\;568 \\\\ \\hline 79 \\end{array}$$

Birler: $7 < 8$ → ödünç: $17 - 8 = 9$. Onlar: $4 - 1 = 3$, $3 < 6$ → ödünç: $13 - 6 = 7$. Yüzler: $6 - 1 = 5$, $5 - 5 = 0$.

**Akıldan kısa yol (yukarı say):** 568’den 600’e 32, 600’den 647’ye 47: $32 + 47 = 79$.

**Kontrol:** geri topla: $79 + 568 = 647$ ✓`,
  },
  'ar-mul': {
    en: `**Multiplication by splitting (distributive law).** $a \\times (b + c) = a \\times b + a \\times c$.

1. Split one number into its place values: $36 = 30 + 6$.
2. Multiply the other number by each part: $47 \\times 30 = 1\\,410$, $47 \\times 6 = 282$.
3. Add the partial products: $1\\,410 + 282 = 1\\,692$.

$$\\begin{array}{r} 47 \\\\ \\times\\; 36 \\\\ \\hline 282 \\\\ 1\\,410 \\\\ \\hline 1\\,692 \\end{array}$$

**Shortcuts worth knowing**
- $\\times 5$: multiply by 10 and halve. $68 \\times 5 = 680 \\div 2 = 340$.
- $\\times 11$ (two digits): add the digits and put the sum in the middle. $43 \\times 11 = 4\\,(4+3)\\,3 = 473$.
- Near 100: $97 \\times 94$: $97 - 6 = 91$ and $3 \\times 6 = 18$ → $9\\,118$.
- $\\times 25$: multiply by 100 and divide by 4.`,
    tr: `**Parçalayarak çarpma (dağılma özelliği).** $a \\times (b + c) = a \\times b + a \\times c$.

1. Sayılardan birini basamak değerlerine ayır: $36 = 30 + 6$.
2. Diğer sayıyı her parçayla çarp: $47 \\times 30 = 1\\,410$, $47 \\times 6 = 282$.
3. Kısmi çarpımları topla: $1\\,410 + 282 = 1\\,692$.

$$\\begin{array}{r} 47 \\\\ \\times\\; 36 \\\\ \\hline 282 \\\\ 1\\,410 \\\\ \\hline 1\\,692 \\end{array}$$

**Bilmeye değer kısa yollar**
- $\\times 5$: 10 ile çarp, yarıya böl. $68 \\times 5 = 680 \\div 2 = 340$.
- $\\times 11$ (iki basamaklı): rakamları topla, toplamı ortaya yaz. $43 \\times 11 = 4\\,(4+3)\\,3 = 473$.
- 100’e yakın sayılar: $97 \\times 94$: $97 - 6 = 91$ ve $3 \\times 6 = 18$ → $9\\,118$.
- $\\times 25$: 100 ile çarp, 4’e böl.`,
  },
  'ar-int': {
    en: `**Negative numbers.** Think of a number line: positive to the right of 0, negative to the left.

**Adding and subtracting**
- Same signs: add the sizes, keep the sign. $(-7) + (-5) = -12$.
- Different signs: subtract the smaller size from the larger, take the sign of the larger. $(-7) + 5 = -2$.
- Subtracting a number = adding its opposite. $3 - (-8) = 3 + 8 = 11$.

**Multiplying and dividing**
- Same signs → positive: $(-6) \\times (-4) = 24$.
- Different signs → negative: $(-6) \\times 4 = -24$, $24 \\div (-6) = -4$.
- Count the minus signs: even → positive, odd → negative.

**Order of operations:** brackets, powers, then $\\times \\div$, then $+ -$. Note $(-3)^2 = 9$ but $-3^2 = -9$.`,
    tr: `**Negatif sayılar.** Bir sayı doğrusu düşün: 0’ın sağı pozitif, solu negatif.

**Toplama ve çıkarma**
- İşaretler aynı: büyüklükleri topla, işareti koru. $(-7) + (-5) = -12$.
- İşaretler farklı: büyük büyüklükten küçüğü çıkar, büyüğün işaretini al. $(-7) + 5 = -2$.
- Bir sayıyı çıkarmak = tersini eklemek. $3 - (-8) = 3 + 8 = 11$.

**Çarpma ve bölme**
- Aynı işaret → pozitif: $(-6) \\times (-4) = 24$.
- Farklı işaret → negatif: $(-6) \\times 4 = -24$, $24 \\div (-6) = -4$.
- Eksi işaretlerini say: çiftse pozitif, tekse negatif.

**İşlem önceliği:** parantez, üs, sonra $\\times \\div$, en son $+ -$. Dikkat: $(-3)^2 = 9$ ama $-3^2 = -9$.`,
  },
  'ar-dec': {
    en: `**Decimals.**

**Adding / subtracting:** line up the **decimal points**, fill empty places with zeros, then work as with whole numbers.
$$\\begin{array}{r} 12.50 \\\\ +\\;3.75 \\\\ \\hline 16.25 \\end{array}$$

**Multiplying:** ignore the points, multiply whole numbers, then put the point back: the answer has as many decimal places as both factors **together**.
$1.7 \\times 0.3$: $17 \\times 3 = 51$, places $1 + 1 = 2$ → $0.51$.

**Dividing by a decimal:** move the point of **both** numbers to the right until the divisor is whole.
$4.2 \\div 0.06 = 420 \\div 6 = 70$.

**Check** by estimating: $1.7 \\times 0.3 \\approx 2 \\times 0.3 = 0.6$.`,
    tr: `**Ondalık sayılar.**

**Toplama / çıkarma:** **ondalık noktaları** alt alta getir, boş basamakları sıfırla doldur, sonra tam sayı gibi işlem yap.
$$\\begin{array}{r} 12.50 \\\\ +\\;3.75 \\\\ \\hline 16.25 \\end{array}$$

**Çarpma:** noktaları yok say, tam sayıları çarp, sonra noktayı geri koy: cevabın ondalık basamak sayısı iki çarpanınkinin **toplamı** kadardır.
$1.7 \\times 0.3$: $17 \\times 3 = 51$, basamaklar $1 + 1 = 2$ → $0.51$.

**Ondalık sayıya bölme:** bölen tam sayı olana kadar **iki sayının da** noktasını sağa kaydır.
$4.2 \\div 0.06 = 420 \\div 6 = 70$.

**Kontrol** için tahmin et: $1.7 \\times 0.3 \\approx 2 \\times 0.3 = 0.6$.`,
  },
  'ar-mul3': {
    en: `**3-digit × 3-digit.** Two ways, same answer.

**Split:** $123 \\times 456 = 123 \\times 400 + 123 \\times 50 + 123 \\times 6 = 49\\,200 + 6\\,150 + 738 = 56\\,088$.

**Criss-cross (faster with practice), right to left:**
1. ones × ones: $3 \\cdot 6 = 18$ → write 8, carry 1
2. the two crosses: $2 \\cdot 6 + 3 \\cdot 5 + 1 = 28$ → write 8, carry 2
3. the three products: $1 \\cdot 6 + 2 \\cdot 5 + 3 \\cdot 4 + 2 = 30$ → write 0, carry 3
4. $1 \\cdot 5 + 2 \\cdot 4 + 3 = 16$ → write 6, carry 1
5. $1 \\cdot 4 + 1 = 5$ → write 5. Answer $56\\,088$.`,
    tr: `**3 basamak × 3 basamak.** İki yol, aynı sonuç.

**Bölerek:** $123 \\times 456 = 123 \\times 400 + 123 \\times 50 + 123 \\times 6 = 49\\,200 + 6\\,150 + 738 = 56\\,088$.

**Çapraz çarpım (alıştıkça daha hızlı), sağdan sola:**
1. birler × birler: $3 \\cdot 6 = 18$ → 8 yaz, 1 elde
2. iki çapraz: $2 \\cdot 6 + 3 \\cdot 5 + 1 = 28$ → 8 yaz, 2 elde
3. üç çarpım: $1 \\cdot 6 + 2 \\cdot 5 + 3 \\cdot 4 + 2 = 30$ → 0 yaz, 3 elde
4. $1 \\cdot 5 + 2 \\cdot 4 + 3 = 16$ → 6 yaz, 1 elde
5. $1 \\cdot 4 + 1 = 5$ → 5 yaz. Cevap $56\\,088$.`,
  },
  'ar-sqrt': {
    en: `**Square root of a perfect square.** Example $\\sqrt{5329}$.

1. Cover the last two digits: $53$. The largest square not above it is $7^2 = 49$ → the root starts with **7**.
2. The last digit fixes the ending: a square ending in 1 → root ends in 1 or 9; 4 → 2 or 8; 5 → 5; 6 → 4 or 6; 9 → 3 or 7; 0 → 0. Here 9 → **73 or 77**.
3. Decide with the number ending in 5: $75^2 = 5625$. $5329$ is smaller → **73**. Check: $73^2 = 5329$ ✓`,
    tr: `**Tam karenin karekökü.** Örnek $\\sqrt{5329}$.

1. Son iki rakamı kapat: $53$. Bunu geçmeyen en büyük kare $7^2 = 49$ → kök **7** ile başlar.
2. Son rakam bitişi belirler: 1 ile biten kare → kök 1 veya 9; 4 → 2 veya 8; 5 → 5; 6 → 4 veya 6; 9 → 3 veya 7; 0 → 0. Burada 9 → **73 veya 77**.
3. 5 ile bitenle karar ver: $75^2 = 5625$. $5329$ daha küçük → **73**. Kontrol: $73^2 = 5329$ ✓`,
  },
  'ar-frac': {
    en: `**Fraction table by heart.** The module page has the full table with the repeating digits overlined and the tricks that rebuild it: eighths count in 0.125, ninths repeat the numerator, elevenths repeat 9 × the numerator, sevenths rotate 142857, twelfths are halves of sixths. Add the table to your cards and drill both directions.`,
    tr: `**Kesir tablosu ezberi.** Modül sayfasında tablonun tamamı (devreden rakamların üstü çizili) ve onu yeniden kurduran trickler var: sekizde birler 0.125’er artar, dokuzda birler payı tekrarlar, on birde birler payın 9 katını tekrarlar, yedide birler 142857’yi döndürür, on ikide birler altıda birlerin yarısıdır. Tabloyu kartlarına ekle ve iki yönde çalış.`,
  },
  'ar-div': {
    en: `**Division with remainder (long division).** $a = b \\times q + r$, with $0 \\le r < b$: $q$ is the quotient, $r$ the remainder.

1. Take as many leading digits as you need to get a number at least as big as the divisor.
2. Ask how many **whole** times the divisor fits. Write that digit of the quotient.
3. Multiply back and subtract; what is left must be smaller than the divisor.
4. **Bring down** the next digit and repeat. What is left at the end is the remainder.

$116 \\div 8$: $11 \\div 8 = 1$, $11 - 8 = 3$; bring down 6 → $36$; $36 \\div 8 = 4$, $36 - 32 = 4$.
Quotient $14$, remainder $4$. **Check:** $8 \\times 14 + 4 = 116$ ✓

**Quick remainder tricks:** by 2, 5, 10 look at the last digit; by 3 or 9 use the digit sum ($116$: $1+1+6 = 8$ → remainder by 3 is $2$).`,
    tr: `**Kalanlı bölme (uzun bölme).** $a = b \\times q + r$ ve $0 \\le r < b$: $q$ bölüm, $r$ kalandır.

1. Bölenden küçük olmayan bir sayı elde edene kadar baştan yeterince rakam al.
2. Bölenin bu sayıya kaç **tam** kez sığdığını bul. Bölümün o rakamını yaz.
3. Geri çarp ve çıkar; kalan bölenden küçük olmalı.
4. Sıradaki rakamı **indir** ve tekrarla. Sonda kalan, kalandır.

$116 \\div 8$: $11 \\div 8 = 1$, $11 - 8 = 3$; 6’yı indir → $36$; $36 \\div 8 = 4$, $36 - 32 = 4$.
Bölüm $14$, kalan $4$. **Kontrol:** $8 \\times 14 + 4 = 116$ ✓

**Hızlı kalan ipuçları:** 2, 5, 10’a bölümde son rakama bak; 3 ya da 9’a bölümde rakamlar toplamını kullan ($116$: $1+1+6 = 8$ → 3’e bölümden kalan $2$).`,
  },
};
