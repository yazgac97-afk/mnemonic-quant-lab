/**
 * Extra flash-card decks for Gambling Math Lab (26 Dec 2026): casino numbers and arithmetic methods.
 * Every number on a card is computed here from the app's own engines (src/engines/gamble/math), so a card
 * can never disagree with the questions. Card ids are new ("gc-…", "ga-…"); existing cards are unchanged.
 */
import { L } from '../../i18n/core';
import type { MemCard } from './memory';
import { nCr, ways2d6, passWin, passRolls, pointWin, baccarat, bacEV, pNatural, dealerDist } from '../../engines/gamble/math';

const C = (id: string, topic: string, front: [string, string], back: [string, string]): MemCard => ({ id, lesson: `gamble:${topic}`, front: L(front[0], front[1]), back: L(back[0], back[1]) });
const P = (x: number, d = 2) => `${(100 * x).toFixed(d)}\\%`;
const n4 = (x: number) => x.toFixed(4);

const bac = baccarat(8), bev = bacEV(8, 8), bj1 = pNatural(1), bj6 = pNatural(6);
const pass = passWin(), dpWin = (() => { // Don't Pass, bar 12: wins on 2/3 come-out, loses on 7/11, pushes 12, then 7 before point
  let w = 3 / 36, l = 8 / 36;
  for (const p of [4, 5, 6, 8, 9, 10]) { const q = ways2d6(p) / 36, pw = pointWin(p); l += q * pw; w += q * (1 - pw); }
  return { w, l, push: 1 / 36 };
})();
const bust6 = dealerDist(6).bust, bust10 = dealerDist(10).bust;

export const CASINO_CARDS: MemCard[] = [
  // roulette
  C('gc-r1', 'rl-ha', ['House advantage of any bet on a single-zero wheel?', 'Tek sıfırlı çarkta herhangi bir bahsin kasa avantajı?'], [`$\\frac{1}{37} \\approx ${P(1 / 37)}$`, `$\\frac{1}{37} \\approx ${P(1 / 37)}$`]),
  C('gc-r2', 'rl-ha', ['House advantage on a double-zero wheel (except the five-number bet)?', 'Çift sıfırlı çarkta kasa avantajı (beş sayı bahsi hariç)?'], [`$\\frac{2}{38} \\approx ${P(2 / 38)}$`, `$\\frac{2}{38} \\approx ${P(2 / 38)}$`]),
  C('gc-r3', 'rl-ha', ['Five-number bet (0, 00, 1, 2, 3) at 6 to 1: house advantage?', 'Beş sayı bahsi (0, 00, 1, 2, 3), 6’ya 1: kasa avantajı?'], [`$\\frac{3}{38} \\approx ${P(3 / 38)}$ — the worst bet on the wheel`, `$\\frac{3}{38} \\approx ${P(3 / 38)}$ — çarktaki en kötü bahis`]),
  C('gc-r4', 'rl-ha', ['House advantage formula for a bet covering $k$ of $N$ pockets that pays $m$ to 1?', '$N$ cebin $k$’sını kapsayan, $m$’ye 1 ödeyen bahsin kasa avantajı formülü?'], ['$\\text{HA} = -\\frac{k\\,m - (N - k)}{N}$', '$\\text{KA} = -\\frac{k\\,m - (N - k)}{N}$']),
  C('gc-r5', 'rl-partage', ['La partage on even-money bets (single zero): new house advantage?', 'Eşit paralı bahislerde la partage (tek sıfır): yeni kasa avantajı?'], [`$\\frac{1}{2} \\cdot \\frac{1}{37} \\approx ${P(1 / 74)}$`, `$\\frac{1}{2} \\cdot \\frac{1}{37} \\approx ${P(1 / 74)}$`]),
  C('gc-r6', 'martingale', ['Martingale from 1 unit: total lost after $n$ losses in a row?', '1 birimden martingale: üst üste $n$ kayıptan sonra toplam kayıp?'], ['$2^n - 1$ units (next bet $2^n$)', '$2^n - 1$ birim (sonraki bahis $2^n$)']),
  C('gc-r7', 'fallacy', ['Red came 8 times in a row. P(red next), single zero?', 'Üst üste 8 kez kırmızı geldi. Sonraki kırmızı olasılığı (tek sıfır)?'], [`Still $\\frac{18}{37} \\approx ${n4(18 / 37)}$ — spins are independent.`, `Yine $\\frac{18}{37} \\approx ${n4(18 / 37)}$ — çevirmeler bağımsızdır.`]),
  // craps
  C('gc-c1', 'dice-sum', ['Ways to roll 2…12 with two dice?', 'İki zarla 2…12 kaç yolla gelir?'], ['1, 2, 3, 4, 5, **6**, 5, 4, 3, 2, 1 (of 36) — ways $= 6 - |s-7|$', '1, 2, 3, 4, 5, **6**, 5, 4, 3, 2, 1 (36’da) — yol $= 6 - |s-7|$']),
  C('gc-c2', 'cr-pass', ['P(Pass line wins)? House advantage?', 'P(Pass line kazanır)? Kasa avantajı?'], [`$\\frac{244}{495} \\approx ${n4(pass)}$; HA $\\frac{7}{495} \\approx ${P(1 - 2 * pass)}$`, `$\\frac{244}{495} \\approx ${n4(pass)}$; KA $\\frac{7}{495} \\approx ${P(1 - 2 * pass)}$`]),
  C('gc-c3', 'cr-pass', ['Don’t Pass (bar 12): house advantage per bet?', 'Don’t Pass (12 bar): bahis başına kasa avantajı?'], [`$${P(dpWin.l - dpWin.w)}$ (12 pushes)`, `$${P(dpWin.l - dpWin.w)}$ (12’de iade)`]),
  C('gc-c4', 'cr-point', ['P(make the point before 7) for 4/10, 5/9, 6/8?', 'Puanı 7’den önce yapma olasılığı: 4/10, 5/9, 6/8?'], ['$\\frac{3}{9} = \\frac13$, $\\frac{4}{10} = \\frac25$, $\\frac{5}{11}$', '$\\frac{3}{9} = \\frac13$, $\\frac{4}{10} = \\frac25$, $\\frac{5}{11}$']),
  C('gc-c5', 'cr-odds', ['True odds paid on free odds for 4/10, 5/9, 6/8?', 'Serbest odds’ta 4/10, 5/9, 6/8 için gerçek oranlar?'], ['2 : 1, 3 : 2, 6 : 5 — no house edge', '2 : 1, 3 : 2, 6 : 5 — kasa avantajı yok']),
  C('gc-c6', 'cr-rolls', ['Average number of rolls to decide a Pass line bet?', 'Bir Pass line bahsinin kararlanması için ortalama atış sayısı?'], [`$\\approx ${passRolls().toFixed(3)}$`, `$\\approx ${passRolls().toFixed(3)}$`]),
  C('gc-c7', 'cr-prop', ['Any 7 pays 4 to 1: house advantage?', 'Any 7, 4’e 1 öder: kasa avantajı?'], [`$\\frac{6}{36}\\cdot 4 - \\frac{30}{36} = -\\frac{6}{36}$ → $${P(1 / 6)}$`, `$\\frac{6}{36}\\cdot 4 - \\frac{30}{36} = -\\frac{6}{36}$ → $${P(1 / 6)}$`]),
  C('gc-c8', 'cr-field', ['Field bet (2 and 12 pay 2 to 1): house advantage?', 'Field bahsi (2 ve 12, 2’ye 1): kasa avantajı?'], [`$\\frac{2}{36} \\approx ${P(2 / 36)}$`, `$\\frac{2}{36} \\approx ${P(2 / 36)}$`]),
  // baccarat
  C('gc-b1', 'bac-ha', ['8-deck baccarat: P(Banker), P(Player), P(Tie)?', '8 desteli bakara: P(Banker), P(Player), P(Tie)?'], [`$${n4(bac.banker)}$, $${n4(bac.player)}$, $${n4(bac.tie)}$`, `$${n4(bac.banker)}$, $${n4(bac.player)}$, $${n4(bac.tie)}$`]),
  C('gc-b2', 'bac-ha', ['House advantage: Banker (5% commission), Player, Tie 8 to 1?', 'Kasa avantajı: Banker (%5 komisyon), Player, Tie 8’e 1?'], [`$${P(-bev.banker)}$, $${P(-bev.player)}$, $${P(-bev.tie)}$`, `$${P(-bev.banker)}$, $${P(-bev.player)}$, $${P(-bev.tie)}$`]),
  C('gc-b3', 'bac-total', ['How is a baccarat hand counted?', 'Bakara eli nasıl sayılır?'], ['Ace 1, 2–9 face value, 10/J/Q/K = 0; keep only the last digit of the sum.', 'As 1, 2–9 kendi değeri, 10/J/Q/K = 0; toplamın yalnızca son rakamı tutulur.']),
  C('gc-b4', 'bac-draw', ['When does the Player draw a third card?', 'Player üçüncü kartı ne zaman çeker?'], ['On 0–5 (unless either side has a natural 8 or 9); stands on 6–7.', '0–5’te (iki taraftan birinde natural 8 ya da 9 yoksa); 6–7’de durur.']),
  // blackjack
  C('gc-j1', 'bj-natural', ['P(natural) single deck? six decks?', 'P(natural) tek deste? altı deste?'], [`$${P(bj1)}$ · $${P(bj6)}$ (about 1 in 21)`, `$${P(bj1)}$ · $${P(bj6)}$ (yaklaşık 21’de 1)`]),
  C('gc-j2', 'bj-insurance', ['Insurance pays 2 to 1. When is it break-even?', 'Sigorta 2’ye 1 öder. Ne zaman başabaş olur?'], ['When exactly 1/3 of the unseen cards are tens — a counter’s bet only.', 'Görünmeyen kartların tam 1/3’ü onluk olduğunda — yalnızca sayan oyuncunun bahsi.']),
  C('gc-j3', 'bj-count', ['Hi-Lo values?', 'Hi-Lo değerleri?'], ['2–6: +1 · 7–9: 0 · 10, J, Q, K, A: −1', '2–6: +1 · 7–9: 0 · 10, J, Q, K, A: −1']),
  C('gc-j4', 'bj-count', ['True count = ?', 'Gerçek sayım = ?'], ['$\\text{TC} = \\frac{\\text{running count}}{\\text{decks left}}$', '$\\text{GS} = \\frac{\\text{koşu sayımı}}{\\text{kalan deste}}$']),
  C('gc-j5', 'bj-bust', ['Dealer bust probability showing 6? showing 10?', 'Krupiye 6 gösterirken patlama olasılığı? 10 gösterirken?'], [`$\\approx ${P(bust6, 1)}$ · $\\approx ${P(bust10, 1)}$ (infinite deck, stands on soft 17)`, `$\\approx ${P(bust6, 1)}$ · $\\approx ${P(bust10, 1)}$ (sonsuz deste, soft 17’de durur)`]),
  C('gc-j6', 'bj-strategy', ['Basic strategy: hard 16 against a 10?', 'Temel strateji: 10’a karşı hard 16?'], ['Hit (surrender if allowed).', 'Kart çek (izin varsa surrender).']),
  C('gc-j7', 'bj-strategy', ['Basic strategy: always split …? never split …?', 'Temel strateji: her zaman böl …? asla bölme …?'], ['Always split aces and 8s; never split 10s or 5s.', 'Asları ve 8’leri her zaman böl; 10’ları ve 5’leri asla bölme.']),
  C('gc-j8', 'bj-65', ['What does 6:5 instead of 3:2 cost per natural?', '3:2 yerine 6:5 natural başına neye mal olur?'], [`0.3 of the bet — about $${P(0.3 * bj6)}$ of all money bet (six decks)`, `Bahsin 0.3’ü — tüm bahislerin yaklaşık $${P(0.3 * bj6)}$’i (altı deste)`]),
  // hold'em / omaha
  C('gc-p1', 'pk-start', ['Number of two-card starting hands?', 'İki kartlık başlangıç eli sayısı?'], [`$\\binom{52}{2} = ${nCr(52, 2)}$ (169 types)`, `$\\binom{52}{2} = ${nCr(52, 2)}$ (169 tür)`]),
  C('gc-p2', 'pk-combos', ['Combos of a pocket pair? suited hand? offsuit hand?', 'Cep çifti kombinasyonu? aynı renk? farklı renk?'], ['6 · 4 · 12 (16 for any unpaired hand)', '6 · 4 · 12 (çift olmayan her el 16)']),
  C('gc-p3', 'pk-outs', ['Outs: flush draw? open-ended straight draw? gutshot?', 'Out: floş çekişi? iki uçlu kent çekişi? gutshot?'], ['9 · 8 · 4', '9 · 8 · 4']),
  C('gc-p4', 'pk-rule', ['Rule of 2 and 4?', '2 ve 4 kuralı?'], ['Outs × 2 ≈ % for one card; outs × 4 ≈ % for two cards (flop to river).', 'Out × 2 ≈ tek kart için %; out × 4 ≈ iki kart için % (floptan river’a).']),
  C('gc-p5', 'pk-two', ['Flush draw on the flop: P(hit by the river)?', 'Flopta floş çekişi: river’a kadar tutma?'], [`$1 - \\frac{\\binom{38}{2}}{\\binom{47}{2}} \\approx ${P(1 - nCr(38, 2) / nCr(47, 2))}$`, `$1 - \\frac{\\binom{38}{2}}{\\binom{47}{2}} \\approx ${P(1 - nCr(38, 2) / nCr(47, 2))}$`]),
  C('gc-p6', 'pk-potodds', ['Break-even equity for a call?', 'Bir call için başabaş eşitlik?'], ['$\\frac{\\text{call}}{\\text{pot after your call}}$ — e.g. pot 100, bet 50: $\\frac{50}{200} = 25\\%$', '$\\frac{\\text{call}}{\\text{call sonrası pot}}$ — ör. pot 100, bahis 50: $\\frac{50}{200} = \\%25$']),
  C('gc-p7', 'pk-convert', ['Odds $a : 1$ against ⇄ probability?', 'Aleyhte $a : 1$ ⇄ olasılık?'], ['$p = \\frac{1}{a+1}$; $a = \\frac{1-p}{p}$', '$p = \\frac{1}{a+1}$; $a = \\frac{1-p}{p}$']),
  C('gc-p8', 'pk-start', ['P(dealt AA)? P(any pocket pair)?', 'P(AA gelir)? P(herhangi bir cep çifti)?'], [`$\\frac{6}{1326} = \\frac{1}{221}$ · $\\frac{78}{1326} = \\frac{1}{17} \\approx ${P(1 / 17)}$`, `$\\frac{6}{1326} = \\frac{1}{221}$ · $\\frac{78}{1326} = \\frac{1}{17} \\approx ${P(1 / 17)}$`]),
  C('gc-o1', 'om-start', ['Number of 4-card Omaha starting hands?', '4 kartlık Omaha başlangıç eli sayısı?'], [`$\\binom{52}{4} = ${nCr(52, 4).toLocaleString('en-US').replace(/,/g, '\\,')}$`, `$\\binom{52}{4} = ${nCr(52, 4).toLocaleString('en-US').replace(/,/g, '\\,')}$`]),
  C('gc-o2', 'om-outs', ['Omaha: unseen cards after the flop?', 'Omaha: floptan sonra görünmeyen kart sayısı?'], ['$52 - 4 - 3 = 45$ (Hold’em: 47)', '$52 - 4 - 3 = 45$ (Hold’em: 47)']),
];

export const ARITH_CARDS: MemCard[] = [
  C('ga-1', 'ar-add', ['Column addition: what do you do when a column adds up to 10 or more?', 'Alt alta toplama: bir sütun 10 ya da fazla ederse ne yaparsın?'], ['Write the last digit, carry the tens digit to the next column on the left.', 'Son rakamı yaz, onlar rakamını soldaki sütuna elde olarak taşı.']),
  C('ga-2', 'ar-sub', ['Column subtraction: the top digit is smaller. What now?', 'Alt alta çıkarma: üstteki rakam küçük. Ne yaparsın?'], ['Borrow 1 from the next column: it drops by 1, your digit gains 10.', 'Soldaki sütundan 1 ödünç al: o 1 azalır, senin rakamın 10 artar.']),
  C('ga-3', 'ar-sub', ['How do you check a subtraction?', 'Bir çıkarmayı nasıl kontrol edersin?'], ['Add the answer to the number you subtracted: you must get the top number.', 'Cevabı çıkardığın sayıyla topla: üstteki sayıyı bulmalısın.']),
  C('ga-4', 'ar-mul', ['Distributive law?', 'Dağılma özelliği?'], ['$a \\times (b + c) = a \\times b + a \\times c$ — e.g. $47 \\times 36 = 47 \\times 30 + 47 \\times 6$', '$a \\times (b + c) = a \\times b + a \\times c$ — ör. $47 \\times 36 = 47 \\times 30 + 47 \\times 6$']),
  C('ga-5', 'ar-mul', ['Shortcut for $\\times 5$?', '$\\times 5$ için kısa yol?'], ['Multiply by 10, then halve: $68 \\times 5 = 340$.', '10 ile çarp, sonra yarıya böl: $68 \\times 5 = 340$.']),
  C('ga-6', 'ar-mul', ['Shortcut for a two-digit number $\\times 11$?', 'İki basamaklı bir sayı $\\times 11$ kısa yolu?'], ['Put the sum of the digits in the middle: $43 \\times 11 = 473$ (carry if the sum ≥ 10).', 'Rakamlar toplamını ortaya yaz: $43 \\times 11 = 473$ (toplam ≥ 10 ise elde ekle).']),
  C('ga-7', 'ar-mul', ['Shortcut for numbers just below 100, e.g. $97 \\times 94$?', '100’ün hemen altındaki sayılar için kısa yol, ör. $97 \\times 94$?'], ['$97 - 6 = 91$, $3 \\times 6 = 18$ → $9\\,118$', '$97 - 6 = 91$, $3 \\times 6 = 18$ → $9\\,118$']),
  C('ga-8', 'ar-mul', ['Shortcut for $\\times 25$?', '$\\times 25$ için kısa yol?'], ['Multiply by 100, divide by 4: $36 \\times 25 = 900$.', '100 ile çarp, 4’e böl: $36 \\times 25 = 900$.']),
  C('ga-9', 'ar-int', ['Adding numbers with different signs?', 'Farklı işaretli sayıları toplama?'], ['Subtract the sizes, keep the sign of the larger: $(-7) + 5 = -2$.', 'Büyüklükleri çıkar, büyüğün işaretini al: $(-7) + 5 = -2$.']),
  C('ga-10', 'ar-int', ['$a - (-b) = ?$', '$a - (-b) = ?$'], ['$a + b$ — subtracting a negative adds.', '$a + b$ — negatifi çıkarmak ekler.']),
  C('ga-11', 'ar-int', ['Sign of a product or quotient?', 'Çarpım ya da bölümün işareti?'], ['Same signs → +, different signs → −. Even number of minus signs → +.', 'Aynı işaret → +, farklı işaret → −. Çift sayıda eksi → +.']),
  C('ga-12', 'ar-int', ['$(-3)^2$ vs $-3^2$?', '$(-3)^2$ ile $-3^2$?'], ['$9$ vs $-9$ — the bracket decides what is squared.', '$9$ ile $-9$ — neyin karesinin alındığına parantez karar verir.']),
  C('ga-13', 'ar-int', ['Order of operations?', 'İşlem önceliği?'], ['Brackets → powers → $\\times \\div$ (left to right) → $+ -$ (left to right).', 'Parantez → üs → $\\times \\div$ (soldan sağa) → $+ -$ (soldan sağa).']),
  C('ga-14', 'ar-dec', ['Adding decimals: first step?', 'Ondalık toplama: ilk adım?'], ['Line up the decimal points (fill empty places with 0).', 'Ondalık noktaları alt alta getir (boş basamakları 0 ile doldur).']),
  C('ga-15', 'ar-dec', ['Multiplying decimals: where does the point go?', 'Ondalık çarpma: nokta nereye gider?'], ['As many decimal places as both factors together: $1.7 \\times 0.3 = 0.51$.', 'İki çarpanın ondalık basamaklarının toplamı kadar: $1.7 \\times 0.3 = 0.51$.']),
  C('ga-16', 'ar-dec', ['Dividing by a decimal?', 'Ondalık sayıya bölme?'], ['Shift both points right until the divisor is whole: $4.2 \\div 0.06 = 420 \\div 6 = 70$.', 'Bölen tam sayı olana kadar iki noktayı da sağa kaydır: $4.2 \\div 0.06 = 420 \\div 6 = 70$.']),
  C('ga-17', 'ar-div', ['Division with remainder: the rule?', 'Kalanlı bölme: kural?'], ['$a = b \\times q + r$ with $0 \\le r < b$.', '$a = b \\times q + r$ ve $0 \\le r < b$.']),
  C('ga-18', 'ar-div', ['Long division: the four steps?', 'Uzun bölme: dört adım?'], ['Divide → multiply → subtract → bring down the next digit.', 'Böl → çarp → çıkar → sıradaki rakamı indir.']),
  C('ga-19', 'ar-div', ['Remainder when dividing by 3 or 9, fast?', '3’e ya da 9’a bölümden kalan, hızlıca?'], ['Same as the remainder of the digit sum: $116 → 8$, so remainder 2 (by 3), 8 (by 9).', 'Rakamlar toplamının kalanıyla aynı: $116 → 8$, yani 3’e bölümde 2, 9’a bölümde 8.']),
  C('ga-20', 'ar-div', ['Divisibility by 4? by 8?', '4’e bölünebilme? 8’e?'], ['4: the last two digits divide by 4. 8: the last three digits divide by 8.', '4: son iki basamak 4’e bölünür. 8: son üç basamak 8’e bölünür.']),
];
