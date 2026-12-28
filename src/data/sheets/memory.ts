/** "What you must know" — memory techniques, memory games, books and learning science */
import { L } from '../../i18n/core';
import type { Sheet } from './types';

const R = String.raw;
const l = (en: string, tr: string) => L(en, tr);

export const SHEETS_MEMORY: Sheet[] = [
  {
    id: 'academy',
    tricks: [
      l('Make images vivid, exaggerated, moving and a little absurd — ordinary images fade.', 'Görüntüleri canlı, abartılı, hareketli ve biraz saçma yap — sıradan görüntüler silinir.'),
      l('Chunk long strings: 7 digits are hard, 3 groups of 2–3 digits are easy.', 'Uzun dizileri parçala: 7 rakam zordur, 2–3 rakamlık 3 grup kolaydır.'),
      l('Recall before you re-read: testing yourself beats re-reading.', 'Tekrar okumadan önce hatırla: kendini sınamak tekrar okumaktan iyidir.'),
    ],
    mental: [
      { tex: R`\text{span} \approx 4 \pm 1 \text{ chunks}`, what: l('Working memory holds about four chunks — group items to fit more.', 'Çalışan bellek yaklaşık dört parça tutar — daha fazlası için grupla.') },
      { tex: R`1 \to 3 \to 7 \to 21 \text{ days}`, what: l('A simple expanding review schedule.', 'Basit, genişleyen bir tekrar takvimi.') },
      { tex: R`\text{image} = \text{place} + \text{action}`, what: l('Every image needs a location and something happening.', 'Her görüntünün bir yeri ve olan bir şeyi olmalı.') },
    ],
    formulas: [
      { tex: R`R(t) = e^{-t/S}`, what: l(R`Forgetting curve model: retention $R$ after time $t$ falls faster when memory strength $S$ is low.`, R`Unutma eğrisi modeli: hafıza gücü $S$ düşükse $t$ süre sonraki hatırlama $R$ daha hızlı düşer.`) },
      { tex: R`\text{loci} \leftrightarrow \text{order},\ \text{major} \leftrightarrow \text{digits},\ \text{PAO} \leftrightarrow \text{long numbers}`, what: l('Which technique fits which material.', 'Hangi teknik hangi malzemeye uyar.') },
      { tex: R`\text{peg}_k = \text{fixed image for } k`, what: l('Peg system: a fixed image per number to hang items on.', 'Çivi sistemi: maddeleri asmak için her sayıya sabit bir görüntü.') },
    ],
    examples: [
      { q: l(R`How many 2-digit chunks in a 12-digit number?`, R`12 haneli bir sayıda kaç tane 2 haneli parça var?`), steps: [l(R`$12 \div 2 = {{12/2}}$ chunks — with PAO, $12 \div 6 = {{12/6}}$ images`, R`$12 \div 2 = {{12/2}}$ parça — PAO ile $12 \div 6 = {{12/6}}$ görüntü`)], answer: l(R`{{12/2}} chunks, {{12/6}} PAO images`, R`{{12/2}} parça, {{12/6}} PAO görüntüsü`) },
      { q: l('Remember: milk, keys, stamp in a route of your home.', 'Evindeki bir rotada hatırla: süt, anahtar, pul.'), steps: [l('Door: milk pouring out of the keyhole.', 'Kapı: anahtar deliğinden süt akıyor.'), l('Hall: giant keys jingling on the coat hooks.', 'Hol: askılıklarda dev anahtarlar şıngırdıyor.'), l('Kitchen: a stamp stuck to the kettle, steaming.', 'Mutfak: çaydanlığa yapışmış, buharı tüten bir pul.')], answer: l('Walk the route in order and read the images back.', 'Rotayı sırayla yürü ve görüntüleri geri oku.') },
    ],
    mistakes: [
      l('Using vague, static images (“a bottle of milk on the table”).', 'Belirsiz, durağan görüntüler kullanmak (“masada bir şişe süt”).'),
      l('Never reviewing: even good images fade without spaced recall.', 'Hiç tekrar etmemek: iyi görüntüler bile aralıklı hatırlama olmadan silinir.'),
    ],
  },
  {
    id: 'loci',
    tricks: [
      l('Use places you know very well and walk them in a fixed direction.', 'Çok iyi bildiğin yerleri kullan ve hep aynı yönde yürü.'),
      l('One or two images per locus; make them interact with the place.', 'Her durağa bir ya da iki görüntü; yerle etkileşsinler.'),
      l('Keep loci distinct: avoid five identical doors in a row.', 'Durakları birbirinden ayır: arka arkaya beş aynı kapıdan kaçın.'),
    ],
    mental: [
      { tex: R`N \text{ items} \Rightarrow \lceil N/2 \rceil \text{ loci}`, what: l('With two images per locus.', 'Durak başına iki görüntüyle.') },
      { tex: R`\text{route} = 10 \text{ loci per room}`, what: l('A practical size for a first palace.', 'İlk saray için pratik bir boyut.') },
      { tex: R`\text{reuse after} \sim 1 \text{ week}`, what: l('Let old images fade before reusing a route.', 'Bir rotayı yeniden kullanmadan önce eski görüntülerin silinmesini bekle.') },
    ],
    formulas: [
      { tex: R`\text{palace} = (\text{locus}_1, \text{locus}_2, \dots, \text{locus}_n)`, what: l('An ordered list of places.', 'Sıralı bir yerler listesi.') },
      { tex: R`\text{item}_k \mapsto \text{locus}_k`, what: l('The k-th item goes to the k-th place — order comes for free.', 'k’ıncı madde k’ıncı yere gider — sıra kendiliğinden gelir.') },
      { tex: R`\text{recall} = \text{walk} + \text{decode}`, what: l('Walk the route and turn each image back into the item.', 'Rotayı yürü ve her görüntüyü maddeye geri çevir.') },
    ],
    examples: [
      { q: l('A 52-card deck with two cards per locus: how many loci?', 'Durak başına iki kartla 52 kartlık deste: kaç durak?'), steps: [l(R`$52 \div 2 = {{52/2}}$`, R`$52 \div 2 = {{52/2}}$`)], answer: l(R`{{52/2}} loci`, R`{{52/2}} durak`) },
      { q: l('Remember a speech with 5 points.', '5 noktalı bir konuşmayı hatırla.'), steps: [l('Pick 5 loci on your way to work.', 'İşe giden yolunda 5 durak seç.'), l('Place one key image per point at each locus.', 'Her durağa her nokta için bir anahtar görüntü koy.')], answer: l('Walk the route while you speak.', 'Konuşurken rotayı yürü.') },
    ],
    mistakes: [
      l('Building a palace from places you only half remember.', 'Sadece yarım hatırladığın yerlerden saray kurmak.'),
      l('Changing the walking direction between learning and recall.', 'Öğrenme ile hatırlama arasında yürüme yönünü değiştirmek.'),
    ],
  },
  {
    id: 'major',
    tricks: [
      l('Only consonant sounds count; vowels and w, h, y are free.', 'Sadece ünsüz sesler sayılır; ünlüler ve w, h, y serbesttir.'),
      l('Go by sound, not spelling: “phone” = f = 8.', 'Yazıya değil sese göre git: “phone” = f = 8.'),
      l('Fix one word per 2-digit number (00–99) and drill it until instant.', 'Her 2 haneli sayıya (00–99) bir kelime sabitle ve anlık olana kadar çalış.'),
    ],
    mental: [
      { tex: R`0{=}s,z\ \ 1{=}t,d\ \ 2{=}n\ \ 3{=}m\ \ 4{=}r`, what: l('Digits 0–4.', '0–4 rakamları.') },
      { tex: R`5{=}l\ \ 6{=}j,sh\ \ 7{=}k,g\ \ 8{=}f,v\ \ 9{=}p,b`, what: l('Digits 5–9.', '5–9 rakamları.') },
      { tex: R`10^2 = 100 \text{ words}`, what: l('A full 00–99 list.', 'Tam bir 00–99 listesi.') },
    ],
    formulas: [
      { tex: R`\text{digits} \to \text{consonants} \to \text{word} \to \text{image}`, what: l('Encoding chain.', 'Kodlama zinciri.') },
      { tex: R`\text{image} \to \text{word} \to \text{consonants} \to \text{digits}`, what: l('Decoding chain.', 'Çözme zinciri.') },
      { tex: R`n \text{ digits} \Rightarrow \lceil n/2 \rceil \text{ images}`, what: l('With one word per two digits.', 'İki hane başına bir kelimeyle.') },
    ],
    examples: [
      { q: l('Encode 32.', '32’yi kodla.'), steps: [l('3 = m, 2 = n → m_n', '3 = m, 2 = n → m_n'), l('Add vowels: “moon”.', 'Ünlü ekle: “moon” (ay).')], answer: l('moon', 'moon (ay)') },
      { q: l('How many images for a 20-digit number?', '20 haneli sayı için kaç görüntü?'), steps: [l(R`$20 \div 2 = {{20/2}}$`, R`$20 \div 2 = {{20/2}}$`)], answer: l(R`{{20/2}}`, R`{{20/2}}`) },
    ],
    mistakes: [
      l('Counting silent letters (the “k” in “knee” is silent → n = 2).', 'Okunmayan harfleri saymak (“knee” içindeki “k” okunmaz → n = 2).'),
      l('Changing words often — the list only works when it is automatic.', 'Kelimeleri sık değiştirmek — liste ancak otomatik olunca işe yarar.'),
    ],
  },
  {
    id: 'pao',
    tricks: [
      l('Each 2-digit number gets a Person, an Action and an Object.', 'Her 2 haneli sayının bir Kişisi, bir Eylemi ve bir Nesnesi olur.'),
      l('6 digits = one image: person of the 1st pair, action of the 2nd, object of the 3rd.', '6 hane = tek görüntü: 1. çiftin kişisi, 2.’nin eylemi, 3.’nün nesnesi.'),
      l('Choose people with a signature action and object you can see at once.', 'Hemen görebileceğin, imza eylemi ve nesnesi olan kişiler seç.'),
    ],
    mental: [
      { tex: R`6 \text{ digits} \to 1 \text{ image}`, what: l('Three times denser than one word per two digits.', 'İki haneye bir kelimeden üç kat yoğun.') },
      { tex: R`100 \times 3 = 300 \text{ items}`, what: l('A full PAO system (00–99).', 'Tam bir PAO sistemi (00–99).') },
      { tex: R`52 \text{ cards} \to 18 \text{ images}`, what: l('Cards with a PAO for each card, three cards per image.', 'Her karta bir PAO ile, görüntü başına üç kart.') },
    ],
    formulas: [
      { tex: R`(ab)(cd)(ef) \mapsto P_{ab}\,A_{cd}\,O_{ef}`, what: l('Six digits to one scene.', 'Altı haneden tek sahne.') },
      { tex: R`n \text{ digits} \Rightarrow \lceil n/6 \rceil \text{ images}`, what: l('Images needed.', 'Gereken görüntü sayısı.') },
      { tex: R`\text{scene} \to \text{locus}`, what: l('Put each PAO scene in a memory palace locus.', 'Her PAO sahnesini bir hafıza sarayı durağına koy.') },
    ],
    examples: [
      { q: l('How many PAO images for a 30-digit number?', '30 haneli sayı için kaç PAO görüntüsü?'), steps: [l(R`$30 \div 6 = {{30/6}}$`, R`$30 \div 6 = {{30/6}}$`)], answer: l(R`{{30/6}}`, R`{{30/6}}`) },
      { q: l('Digits 07 32 15: build the scene.', '07 32 15 rakamları: sahneyi kur.'), steps: [l('Person of 07, action of 32, object of 15 (from your own list).', '07’nin kişisi, 32’nin eylemi, 15’in nesnesi (kendi listenden).'), l('Make the person do that action with that object at the next locus.', 'O kişiyi bir sonraki durakta o nesneyle o eylemi yaparken gör.')], answer: l('One vivid scene stores all six digits.', 'Tek canlı sahne altı hanenin hepsini saklar.') },
    ],
    mistakes: [
      l('Using actions that look alike (several people “running”).', 'Birbirine benzeyen eylemler kullanmak (birkaç kişi “koşuyor”).'),
      l('Starting with all 300 items at once instead of 00–29 first.', 'Önce 00–29 yerine 300 maddenin hepsiyle birden başlamak.'),
    ],
  },
  {
    id: 'memory-games',
    tricks: [
      l('Train at the edge: raise the level when accuracy is above about 80%, lower it below 60%.', 'Sınırda çalış: doğruluk yaklaşık %80’in üstündeyse seviyeyi artır, %60’ın altındaysa düşür.'),
      l('Names and faces: link the name to a striking feature of the face.', 'İsim ve yüz: ismi yüzün çarpıcı bir özelliğine bağla.'),
      l('Short daily sessions beat one long session a week.', 'Kısa günlük oturumlar haftada bir uzun oturumdan iyidir.'),
    ],
    mental: [
      { tex: R`\text{acc} = \frac{\text{correct}}{\text{attempts}}`, what: l('Accuracy of a session.', 'Bir oturumun doğruluğu.') },
      { tex: R`\text{span}_{\text{digit}} \approx 7 \pm 2`, what: l('Typical digit span without technique.', 'Tekniksiz tipik rakam aralığı.') },
      { tex: R`\text{level}\uparrow \text{ if acc} \ge 0.8`, what: l('A simple progression rule.', 'Basit bir ilerleme kuralı.') },
    ],
    formulas: [
      { tex: R`\text{score} = \text{items} \times \text{accuracy}`, what: l('Items remembered, weighted by accuracy.', 'Hatırlanan maddeler, doğrulukla ağırlıklı.') },
      { tex: R`\text{rate} = \frac{\text{items}}{\text{minutes}}`, what: l('Speed of encoding.', 'Kodlama hızı.') },
      { tex: R`\Delta = \text{this week} - \text{last week}`, what: l('Weekly progress on the same game.', 'Aynı oyunda haftalık ilerleme.') },
    ],
    examples: [
      { q: l('17 correct out of 20. Accuracy and next step?', '20’de 17 doğru. Doğruluk ve sonraki adım?'), steps: [l(R`$\frac{17}{20} = {{17/20:%}}\%$`, R`$\frac{17}{20} = {{17/20:%}}\%$`), l('Above 80% → raise the level.', '%80’in üstünde → seviyeyi artır.')], answer: l(R`{{17/20:%}}%, level up`, R`%{{17/20:%}}, seviye artır`) },
      { q: l('40 digits memorised in 5 minutes. Rate?', '5 dakikada 40 rakam ezberlendi. Hız?'), steps: [l(R`$\frac{40}{5}$`, R`$\frac{40}{5}$`)], answer: l(R`{{40/5}} digits per minute`, R`Dakikada {{40/5}} rakam`) },
    ],
    mistakes: [
      l('Staying on a level you already master — no progress without difficulty.', 'Zaten ustalaştığın seviyede kalmak — zorluk olmadan ilerleme olmaz.'),
      l('Expecting memory games to raise general intelligence: the gain is specific to the task.', 'Hafıza oyunlarının genel zekâyı artırmasını beklemek: kazanç göreve özeldir.'),
    ],
  },
  {
    id: 'books',
    tricks: [
      l('After each chapter, write three things from memory before checking.', 'Her bölümden sonra kontrol etmeden önce aklından üç şey yaz.'),
      l('Turn headings into questions and answer them later.', 'Başlıkları soruya çevir ve sonra cevapla.'),
      l('Compare what two books say about the same idea — differences stick.', 'İki kitabın aynı fikir hakkında söylediklerini karşılaştır — farklar akılda kalır.'),
    ],
    mental: [
      { tex: R`\text{read} \to \text{recall} \to \text{check}`, what: l('The basic loop for every chapter.', 'Her bölüm için temel döngü.') },
      { tex: R`3 \text{ key ideas / chapter}`, what: l('A target for chapter recall.', 'Bölüm hatırlaması için hedef.') },
      { tex: R`\text{card} = 1 \text{ fact}`, what: l('One fact per flashcard.', 'Kart başına tek bilgi.') },
    ],
    formulas: [
      { tex: R`\text{retention}\uparrow \text{ with retrieval}`, what: l('Testing effect: recall strengthens memory more than re-reading.', 'Test etkisi: hatırlama, hafızayı tekrar okumaktan çok güçlendirir.') },
      { tex: R`\text{spacing} > \text{massing}`, what: l('Spread reviews over days.', 'Tekrarları günlere yay.') },
      { tex: R`\text{interleave} : A\,B\,C\,A\,C\,B`, what: l('Mix topics instead of blocks.', 'Konuları blok yerine karıştır.') },
    ],
    examples: [
      { q: l('A 12-chapter book, one chapter every 2 days. How long?', '12 bölümlük kitap, 2 günde bir bölüm. Ne kadar sürer?'), steps: [l(R`$12 \times 2 = {{12*2}}$ days`, R`$12 \times 2 = {{12*2}}$ gün`)], answer: l(R`{{12*2}} days`, R`{{12*2}} gün`) },
      { q: l('Turn a heading into a question: “The spacing effect”.', 'Bir başlığı soruya çevir: “Aralıklı tekrar etkisi”.'), steps: [l('“Why do spread-out reviews beat cramming, and how far apart should they be?”', '“Neden aralıklı tekrar, yığarak çalışmaktan iyidir ve aralar ne kadar olmalı?”')], answer: l('Answer it from memory after the chapter.', 'Bölümden sonra aklından cevapla.') },
    ],
    mistakes: [
      l('Highlighting and re-reading as the main way to learn.', 'Ana öğrenme yolu olarak altını çizip tekrar okumak.'),
      l('Making cards with several facts on one side.', 'Bir yüzünde birden çok bilgi olan kartlar yapmak.'),
    ],
  },
  {
    id: 'lsl',
    tricks: [
      l('Feeling that you know is not knowing: test it.', 'Bildiğini hissetmek bilmek değildir: sına.'),
      l('Rate your confidence before you see the answer; compare later.', 'Cevabı görmeden önce güvenini puanla; sonra karşılaştır.'),
      l('Recognition (multiple choice) is easier than free recall — practise recall.', 'Tanıma (çoktan seçmeli) serbest hatırlamadan kolaydır — hatırlamayı çalış.'),
    ],
    mental: [
      { tex: R`\text{calibration} = \text{confidence} - \text{accuracy}`, what: l('Positive = overconfident.', 'Pozitif = aşırı özgüven.') },
      { tex: R`\text{Brier} = (p - o)^2`, what: l(R`Forecast $p$ vs outcome $o \in \{0,1\}$; lower is better.`, R`Tahmin $p$ ve sonuç $o \in \{0,1\}$; düşük olan iyidir.`) },
      { tex: R`\text{spacing gap} \approx 10\text{–}20\% \text{ of retention time}`, what: l('Rule of thumb for review gaps.', 'Tekrar aralıkları için pratik kural.') },
    ],
    formulas: [
      { tex: R`\text{Brier} = \frac{1}{N}\sum_{i=1}^{N} (p_i - o_i)^2`, what: l('Average forecast error over N judgements.', 'N yargı üzerinden ortalama tahmin hatası.') },
      { tex: R`\text{acc}_{\text{recall}} \le \text{acc}_{\text{recognition}}`, what: l('Why recognition overstates what you know.', 'Tanımanın bildiğini neden olduğundan fazla gösterdiği.') },
      { tex: R`\text{gain} = \text{post} - \text{pre}`, what: l('Measure learning with a test before and after.', 'Öğrenmeyi öncesi ve sonrası testiyle ölç.') },
    ],
    examples: [
      { q: l('You say 90% sure, you are right. Brier score?', '%90 eminim dedin, haklıydın. Brier puanı?'), steps: [l(R`$(0.9 - 1)^2$`, R`$(0{,}9 - 1)^2$`)], answer: l(R`{{(0.9-1)^2:2}}`, R`{{(0.9-1)^2:2}}`) },
      { q: l('Average confidence 85%, accuracy 70%. Calibration?', 'Ortalama güven %85, doğruluk %70. Kalibrasyon?'), steps: [l(R`$0.85 - 0.70 = {{0.85-0.70:2}}$`, R`$0{,}85 - 0{,}70 = {{0.85-0.70:2}}$`)], answer: l(R`+{{(0.85-0.70)*100}} points: overconfident`, R`+{{(0.85-0.70)*100}} puan: aşırı özgüven`) },
    ],
    mistakes: [
      l('Judging learning by how fluent re-reading feels.', 'Öğrenmeyi tekrar okumanın ne kadar akıcı hissettirdiğine göre yargılamak.'),
      l('Reviewing only what you already know well.', 'Sadece zaten iyi bildiklerini tekrar etmek.'),
    ],
  },
];
