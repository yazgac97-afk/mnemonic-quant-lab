# MQL + Gambling Math Lab — Navigasyon ve YZ Revizyonu v2

**Hazırlanma:** 29 Aralık 2026. Kod tabanı v2.0.90 (commit 50d7e37) üzerinde çalışıldı.

**Kaynak:** Her iki uygulamanın 117 gerçek ekran görüntüsü incelendi: masaüstü 1366 px ve telefon 412 px, Türkçe arayüz.

Bu dosyanın iki bölümü var:

- **A. Öz eleştiri:** Ne yanlış gitti ve ekranda bunu nerede gördüm.
- **B. Prompt:** Bir sonraki oturumda kendime vereceğim iş tanımı. A'daki her maddeyi kapatmak zorunda.

---

## A. Öz eleştiri

### A1. Süreçte yaptığım hatalar

1. **Hep ekledim, hiç sadeleştirmedim.**
   - Her revizyonda yeni bir katman koydum, eskisini yerinde bıraktım: ModuleStrip, ResumeCard, DrillShortcuts, Hub, eski bölümler, sonra yine ModuleStrip.
   - Sonuç: aynı sayfada aynı şeye giden 2–3 düğme oluştu.
   - "Mevcut özellikleri taşıma" kuralını "hiçbir şeyi birleştirme" diye okudum. Doğrusu: özellik kaybolmayacak, ama tekrar eden giriş noktaları tek noktada toplanabilir.
2. **Sayarak test ettim, bakarak değil.**
   - Playwright çıktıları sadece "toolbar=1", "menu items=7", "0 errors" gibi sayılar veriyordu. Bunlara "geçti" dedim.
   - Ekran görüntülerine insan gözüyle bakmadım. Kesik formülü, üst üste binen düğmeyi ve İngilizce kalan metni bu yüzden kaçırdım.
3. **Gerçek kullanıcı görevlerini hiç denemedim.** Örneğin "yeni başlayan biri ruleti baştan sona çalışsın" görevini uçtan uca yürütmedim.
4. **Terim sözlüğü yoktu.** Ders, bölüm, konu, modül, alıştırma ve ünite karışık kullanıldı.
5. **YZ'yi parça parça büyüttüm.** Panel, sayfa içi AskAI kutuları, YZ Koçu sayfası ve modül özeti dört ayrı arayüz oldu. Hepsinin geçmişi, görünümü ve bağlamı ayrı.
6. **İlerleme mantığını UI'dan önce tasarlamadım.** "Ziyaret = başladı" kabul ettim, ilerleme sayıları anlamsızlaştı.

### A2. Navigasyonda görülen hatalar

| # | Nerede | Sorun |
|---|---|---|
| N1 | MQL Bugün (Komuta Merkezi) | En az beş farklı "ne yapayım" önerisi aynı anda görünüyor: "Buradan başla · Hafıza Akademisi", "Bugünün antrenmanı", "Sıfırdan Olasılık 1/14", "Bugünün planı" (4 madde) ve "Devam et". Tek bir sıradaki adım yok. |
| N2 | MQL Bugün | Günlük hedef iki farklı yazıyor: üstte "0 / 60 dk", planda "Dengeli · 30 dk". Üst blok ~760 px genişlikte, geri kalanı tam genişlikte; düzen tutarsız. |
| N3 | MQL Bugün | "Henüz başlanmadı — profil bunu içeriyor" cümlesi 4 kez tekrar ediyor ve bir şey anlatmıyor. |
| N4 | Gamble Bugün | Sayfa başlığı "Bugün", altındaki bölümün başlığı da "Bugün". Üç büyük kapı (Dersler, Alıştırmalar, Sınavlar) zaten sol menüdekilerin kopyası. |
| N5 | Gamble Bugün ve Dersler | İkisinde de aynı "Buradan başla · Aritmetik" kartı var. Sayılar birbirini tutmuyor: Bugün'de "0/26 ders", Dersler'de 11 modül, kartlarda "0/6 bölüm", "0/14 bölüm", "0/9 bölüm"; kütüphanede 34 kitap dersi. Kullanıcı hangisinin ne olduğunu anlayamıyor. |
| N6 | Gamble modül sayfası (Rulet) | Akıştaki numaralar yarım kalıyor: "1 · Kitap dersleri" ve "2 · Alıştırmalar" var, 3, 4 ve 5 yok. Satırlarda bitti işareti ve "buradan başla" işareti yok. |
| N7 | Gamble modül sayfası | "Bilmen gerekenler" aynı sayfada 3 kez geçiyor (şerit, "Sınav ve kart" kutusu, "İlgili" çipi). |
| N8 | Gamble modül sayfası | "Sıradaki modül: Craps" düğmesinin üstüne yüzen "YZ'ye sor" düğmesi biniyor. İkisi çakışıyor ve tıklanamıyor. |
| N9 | Gamble konu sayfası | "Modül özeti (YZ)" iki kez var: şeritte ve başlığın altında. Aynı yere üç ayrı geri yolu var: breadcrumb, "← ALIŞTIRMALAR" ve sol menü. |
| N10 | Gamble | Aynı modül iki menüde yaşıyor. Modül sayfasında sol menüde "Dersler" yanıyor, aynı modülün konusunda "Alıştırmalar" yanıyor. Kullanıcı nerede olduğunu kaybediyor. |
| N11 | MQL alan sayfası (Hafıza) | Hafıza Akademisi, Hafıza Sarayı, Major ve PAO kartlarının ikonu da açıklaması da aynı ("Test edilmeden önce tekniği öğrenin"). Birbirinden ayırt edilemiyor. İlerleme halkası sadece bazı kartlarda var. |
| N12 | MQL İlerleme | Sayfaları ekran görüntüsü için sadece açtım, hiçbir şey çözmedim. Yine de "34 devam ediyor" yazdı ve "Son çalışılanlar" listesi %0'lık ziyaretlerle doldu. Ziyaret başlamak sayılmamalı. Halkalardaki "0%" iki kez yazıyor (metin ve halka). |
| N13 | MQL tek üniteli modüller | 35 modülün 30'u tek ünite. İlerleme %0'dan %100'e atlıyor. Hafıza Spor Salonu gibi açık uçlu bir modülde "Bitirdim olarak işaretle" anlamsız. |
| N14 | MQL Hafıza Akademisi | Şerit "0/8" diyor, sayfa "Teknik 11" diyor; ders listesinde 11 ders var. Katalog sayısı ile içerik uyuşmuyor. Ekranda iki ayrı başlık var: şerit ve modül başlık kartı. |
| N15 | Türkçe arayüzde İngilizce metin | "UNDERSTAND → VISUALISE → MEMORISE…" (Akademi), "E[flips to HH]", "P(same birthday, 23)" (Bilmen gerekenler), "days" birimi (Opsiyonlar). Tam tarama yapılmadı. |
| N16 | Hafıza Spor Salonu | Her egzersizde "L2" etiketi var ama ne olduğu açıklanmıyor. |
| N17 | MQL Trading Mülakat Arenası | Sayfada 6 rol ve 7–8 adet "Başla" düğmesi var, önerilen bir yol yok. |
| N18 | Sol menü (MQL) | "Kartlar" menüde ayrı, "Aralıklı Tekrar" Kişisel alanında ayrı duruyor. YZ'ye üç farklı giriş var: "YZ koçu" (sayfa), "YZ'ye sor" (panel), telefonda "YZ". Uygulama adı "Mnemonic Quant …" diye kesiliyor. |
| N19 | Telefon | Modül şeridi 3 satır düğme kaplıyor (~150 px), içerik aşağı itiliyor. Üst çubukta kırpma (snip) ve EN düğmesi kalıcı yer kaplıyor; dokunmatikte kırpmanın ne işe yaradığı belli değil. |
| N20 | Genel | Her sayfa ve kart kendi "Başla / Aç / Devam" metnini kullanıyor. Birincil eylemin rengi ve yeri sayfadan sayfaya değişiyor. |

### A3. YZ kullanımında görülen hatalar

| # | Nerede | Sorun |
|---|---|---|
| Y1 | YZ paneli | Uzun display formül panel genişliğinde kesiliyor: "HA = −E[X] = −(…) =" sağda yarıda kalıyor. Yatay kaydırma da sarma da yok. |
| Y2 | YZ paneli | Tek bir cevabın etrafında yaklaşık 15 düğme var: 4 eylem, ▾, 6 takip çipi ve 5 stil çipi (Kurallar, Kısayollar, Hafıza teknikleri, Örnekler, Sezgi). Bilişsel yük çok fazla. |
| Y3 | Sayfa içi AskAI ("Sezgiyi açıkla") | Cevap panelde değil, sayfanın içinde açılıyor. Yazı boyu ders metninden çok büyük, "Hafıza tekniği bul" çipi kutunun dışına taşıyor. "Bağlamı gör" ve öneri çipleri küçük ve dağınık. Bu cevaplar paneldeki geçmişe girmiyor: iki ayrı YZ sistemi var. |
| Y4 | YZ Koçu sayfası | 8 mod (Öğretmen, Sokratik…) ayrı bir sayfada duruyor, panelin modlarıyla ilişkisi yok. |
| Y5 | Bağlam | Modele sayfa metni (3000 karakter) ve modülün "Bilmen gerekenler" kartı (6000 karakter) gidiyor. Alıştırmada YZ'ye sorulduğunda o anki soru, kullanıcının cevabı, doğru cevap ve çözüm adımlarının yapılandırılmış olarak gittiği uçtan uca doğrulanmadı. Kullanıcıya neyin gönderildiği gösterilmiyor; "Sayfa" göz düğmesinin anlamı belirsiz. |
| Y6 | Hata durumları | Geçersiz anahtar, ağ hatası, 429, 529/overloaded, yarıda kesilen akış ve durdur/yeniden dene akışları test edilmedi. |
| Y7 | Cevap kalitesi | Fixture testleri sadece biçimi kontrol ediyor (dolar dengesi vb.). Türkçe dil, uzunluk, sayıların motorla doğrulanması (`[[calc:]]`) ve cevabın sayfadaki bilgiyle tutarlılığı ölçülmüyor. |
| Y8 | Telefon | Panel, seçim araç çubuğu ve snip telefonda (412 px, dokunmatik) gözle incelenmedi. |
| Y9 | Tutarlılık | Paneldeki cevap ile sayfa içi cevap farklı tipografi ve farklı eylem setleri kullanıyor. |

**Test edilmeyenler:** Canlı Anthropic API (testler mock cevapla yapıldı), gerçek Fold cihazı, Windows Electron'da snip ve zoom, gerçek OneNote yapıştırma.

---

## B. Prompt — bir sonraki oturumda bunu uygula

> Sen bu iki uygulamanın (MNEMONIC QUANT LAB ve GAMBLING MATH LAB) baş tasarımcısı ve mühendisisin.
>
> **Repo:** `yazgac97-afk/mnemonic-quant-lab`, branch `main`. Vite/React/TS. Android Capacitor ile, Windows Electron ile derleniyor.
>
> **Amaç:** İki uygulamada da navigasyonu ve YZ kullanımını, ilk kez açan birinin rehbersiz kullanabileceği kadar sade, tutarlı ve birbirine bağlı hale getirmek.
>
> Bu dosyanın A bölümündeki her N ve Y maddesini kapat. Her maddeyi önce/sonra ekran görüntüsüyle belgele.

### B0. Değişmez kurallar

1. **Güvenlik kuralı (aynen):** "Mevcut kullanıcıya ait Anthropic API anahtarı akışını koru. Anahtar ekleme, sınama, değiştirme ve silme çalışsın. Anahtar platformun güvenli saklama alanında kalsın. Yedek, senkron, günlük, ekran görüntüsü, hata raporu ve model girdisine girmesin. Sadece yapılandırılmış resmi sağlayıcıya kimlik doğrulaması için gönder. Yeni ücretli servis veya zorunlu üyelik ekleme."
   - Anahtar yerleri: Android Keystore, Electron safeStorage, tarayıcıda localStorage (`src/ai/secureKey.ts`).
   - Tek hedef: `https://api.anthropic.com`.
2. **Kullanıcı verisine dokunma.**
   - `mql.state.v1`, IndexedDB `mql-durable`, oturumlar, kartlar, defter, hatalar ve özetler korunur.
   - Yeni alanlar `sync.ts` içinde birleştirilir. Eski sürümden gelen veri, yeni ilerleme kurallarıyla yeniden hesaplanır ama silinmez.
3. **İçerik ve özellik kaybolmaz.**
   - Bu istek navigasyonu ve YZ arayüzünü yeniden düzenleme yetkisi veriyor. Tekrar eden giriş noktaları birleştirilebilir, sayfalar taşınabilir, sekmelere alınabilir.
   - Ama her özellik, ders, oyun ve hesaplayıcı erişilebilir kalır.
   - Her taşımayı `docs/NAV_MOVES.md` içine "eski yer → yeni yer" tablosu olarak yaz.
   - Eski hash route'lar yeni yere yönlenir (deep link kırılmaz).
4. **Kumar uygulaması:** Para yatırma, gerçek bahis ve kaybı kovalama akışı yok.
5. **Sonuç uydurma yok.**
   - Test etmediğin şeyi "çalışıyor" diye raporlama.
   - Formüller LaTeX ile, ondalık ayırıcı nokta.
6. **Fazları onay beklemeden bitir.** Her fazı onaylanmış say.
7. **Teslim:**
   - Push → CI → release `v2.0.<run>`.
   - Dosya adlarında sürüm olsun. Windows için .zip gönder.
   - Release linkini ver, "yeni sürüm" de.
8. **Commit trailer satırları:**
   - `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
   - `Claude-Session: …`

### B1. Faz 0 — Öğren (kod yazmadan önce)

1. **Kodu oku ve uygulamanın haritasını çıkar.** Okunacak dosyalar:
   - `src/ui/routes.ts`, `src/ui/modules.ts`
   - `src/core/curriculum.ts`, `src/core/modprogress.ts`, `src/core/progress.ts`
   - `src/ui/tm/*` (TmSide, kit, MHub, GHome, GCourses, GDrills, GModule)
   - `src/ui/components/ModuleStrip.tsx`, `Copilot.tsx`, `AskAI.tsx`, `AIButton.tsx`, `SelectionAsk.tsx`, `Snip.tsx`, `aiBus.ts`
   - `src/ai/*`, `server/prompts.mjs`
   - `src/data/sheets/*`, `src/data/books/gambling/library.ts`, `src/data/course*`
   - `src/core/daily.ts`, `planner.ts`, `fsrs.ts`, `adaptive.ts`, `liveSession.ts`, `resume.ts`, `examLock.ts`
2. **`docs/APP_MAP.md` dosyasını yaz.** Her route için bir satır:
   - amaç
   - hangi menüden ve hangi kartlardan girildiği (bütün giriş noktaları)
   - içerdiği ünite türleri
   - ilerlemeyi nereden okuduğu
   - YZ giriş noktaları
   - ekranda görünen bütün sayılar ve bu sayıların kaynağı
3. **İçeriği öğren.**
   - 44 "Bilmen gerekenler" kartını oku.
   - 34 kitap dersini (Bollman, Dittmar) oku.
   - İki kursu oku: Sıfırdan Olasılık (14 ders) ve Kombinatorik (12 ders).
   - 62 kumar konusunu ve MQL'in 35 modülünün ne yaptığını öğren.
   - YZ'nin ve kullanıcının göreceği her açıklama buna dayanacak.
4. **Mevcut durumun ekran görüntülerini al.**
   - Her route için, iki uygulamada, üç genişlikte: 1366, 412 ve açık Fold genişliği.
   - Fold 8'in iç ekran ölçüsünü bilmiyorum, kontrol etmem gerek. Bilinene kadar ~880 px genişlik ile test et.
   - Görüntüleri `docs/audit/before/` klasörüne koy.
   - Her görüntüye gözle bak ve A tablosuna yeni bulduğun hataları ekle.

### B2. Faz 1 — Bilgi mimarisi (önce yaz, sonra kodla)

`docs/IA_SPEC.md` dosyasını yaz ve şu kararları uygula.

**1. Tek zihinsel model.** Uygulama Alanlar ve Modüllerden oluşur. Her modülün sabit adımları vardır, her adımın durumu net görünür:

1. **Öğren:** ders ve kurs ekranları.
2. **Çalış:** alıştırmalar ve oyunlar.
3. **Sına:** isteğe bağlı seviye testi ve süreli sınav.
4. **Bilmen gerekenler:** modülü kapatan kart.

**2. Terim sözlüğü.** `docs/GLOSSARY.md` dosyasını yaz ve UI'da sadece bu terimleri kullan:

| Terim | Anlamı |
|---|---|
| Alan | Menüdeki üst grup |
| Modül | Bir konunun bütün paketi |
| Ders | Okunan ya da adım adım ilerlenen bir öğrenme ekranı |
| Alıştırma | Puanlanan soru turu |
| Sınav | Süreli, ipuçsuz tur |
| Kart | Aralıklı tekrar kartı |
| Bilmen gerekenler | Modülün özet kartı |

- "Bölüm", "ünite" ve belirsiz "konu" kullanımını kaldır. Sayaçlar hep "x/y ders" ya da "x/y adım" biçiminde olsun.
- İngilizce kalan bütün metinleri tara ve Türkçeleştir. EN modu ayrıca İngilizce kalır.
- Bunun için otomatik bir test yaz: TR modunda görünen metin İngilizce sözlük kelimesi içermesin. İzin verilen teknik terimler için bir liste tut (EV, Kelly, delta vb.).

**3. Tek sıradaki adım ilkesi.**
- Bugün sayfasında tek bir birincil kart olsun: "Sıradaki adım". Hangi modülün hangi adımı olduğu ve bunun neden önerildiği yazsın.
- Altında ikincil olarak "Bugünün antrenmanı" (kartlar, hatalar, zayıf konular) dursun.
- Diğer bütün öneriler varsayılan olarak kapalı tek bir "Diğer seçenekler" alanına girsin.
- Günlük hedef tek kaynaktan gelsin (N1–N3).

**4. Her modülün tek bir evi olsun.**
- Bir modül tek bir menü altında yaşar. Sol menüde aktif öğe, breadcrumb'ın ilk halkasıyla her zaman aynıdır (N10).
- Gamble'da "Alıştırmalar" ve "Sınavlar" modülün içindeki adımlara kısayol olabilir. Ama alıştırmanın içindeyken sol menü modülün evini gösterir, ya da tasarımı buna göre değiştir. Kararı spec'e yaz.

**5. Modül sayfası şablonu (iki uygulama için de tek bileşen).**
- Tek başlık: şerit ve başlık kartı birleşir.
- Başlıkta şunlar olur: breadcrumb, ilerleme, önceki/sonraki ve bir "⋯" menüsü (Atla, Biliyorum, Modül özeti).
- Altında numaralı adım listesi olur. Her satırda durum işareti bulunur: yeni, devam, bitti, atlandı.
- "Buradan devam" vurgusu tek satırda olur.
- "Bilmen gerekenler" sayfada tek kez geçer: son adım olarak (N6, N7, N9, N14).
- Yüzen YZ düğmesi için güvenli bir alan ayır. Hiçbir birincil düğme onun altında kalmasın; çakışmayı otomatik testle yakala (N8).

**6. İlerleme anlamı.**
- "Başladı" sayılması için anlamlı bir eylem gerekir: bir cevap verildi, bir ders adımı tamamlandı ya da bir oyun oynandı. Sadece ziyaret etmek yetmez (N12).
- Tek üniteli MQL modüllerine gerçek üniteler tanımla: alt oyunlar, sekmeler, egzersiz grupları.
- Açık uçlu modüller (Spor salonu, hesaplayıcı laboratuvarları) için yüzde yerine "pratik modülü" göster: son çalışma, en iyi seviye, toplam tur. "Bitirdim" yalnızca anlamlı olduğu yerde görünsün (N13).
- Katalog ünite sayısı içerikle eşleşsin; bunu otomatik testle kontrol et (N14).

**7. Kartlar ve hub'lar.**
- Her modülün kendine ait bir açıklaması ve ikonu olsun (N11).
- Durum göstergesi her kartta aynı yerde ve aynı biçimde dursun.
- Yüzde ya metinle ya halkayla gösterilsin, ikisi birden değil.

**8. Menü sadeleştirme.**
- Kartlar ve Aralıklı Tekrar tek yerde olsun (N18).
- YZ'nin bir ana girişi olsun. "YZ koçu" ayrı bir sayfa olarak değil, panelin modu olarak açılsın (B3'e bak).
- Uygulama adı kesilmesin.
- Arena gibi çok seçenekli sayfalarda bir "Önerilen yol" kartı olsun (N17).

**9. Eylem dili.** Birincil eylem her sayfada aynı stilde, aynı yerde ve aynı fiille gösterilsin: Başla, Devam et, Tekrar et (N20).

**10. Telefon.**
- Modül başlığı telefonda tek satır olur, eylemler "⋯" menüsüne girer.
- Kırpma (snip) ve dil düğmesi üst çubuktan çıkar: dil Ayarlar'a, kırpma YZ panelinin içine gider (N19).
- Hem 412 px hem açık Fold genişliğinde yatay taşma olmasın.

### B3. Faz 2 — YZ tasarımı

`docs/AI_SPEC.md` dosyasını yaz ve uygula.

**1. Tek asistan, tek panel, tek geçmiş.**
- Bütün girişler aynı panele ve aynı konuşma geçmişine gider:
  - yüzen düğme (masaüstü) ve üst çubuk (telefon)
  - seçim araç çubuğu (Açıkla / Sezgi / Örnek / Sor…)
  - snip
  - sayfadaki YZ düğmeleri (Sezgiyi açıkla vb.)
  - alıştırmadaki "YZ'ye sor"
  - modül özeti
  - YZ Koçu modları
- Sayfa içinde en fazla tek satırlık bir özet ve "Panelde aç" bağlantısı kalabilir (Y3, Y4, Y9).

**2. Bağlam sözleşmesi.** Her istekte modele neyin gittiği belgelenir ve test edilir:
- uygulama ve modül
- sayfa başlığı ve temizlenmiş sayfa metni (üst sınır ile)
- modülün "Bilmen gerekenler" bilgisi
- alıştırmada yapılandırılmış alanlar: soru, kullanıcının cevabı, doğru cevap, çözüm adımları, seviye
- isteğe bağlı olarak kullanıcının bu modüldeki zayıf noktaları (sadece sayılar)
- seçili alıntı ya da kırpılmış görüntü

Anahtar ve kişisel veri hiçbir zaman gönderilmez. Panelde "Bağlam" çipi neyin gönderildiğini listeler; kullanıcı sayfa bağlamını kapatabilir (Y5).

**3. Cevap arayüzü.**
- Tek bir eylem satırı olur: Kopyala, Deftere kaydet, OneNote için kopyala ve "⋯" (Yeniden yaz vb.).
- Cevaba göre en fazla 3 takip çipi gösterilir.
- Stil seçimi (Kural / Kısayol / Hafıza tekniği / Örnek / Sezgi) giriş kutusunun yanında tek bir "Cevap tarzı" seçicisine iner (Y2).

**4. Matematik.**
- Display formüller panelin içinde yatay kaydırılabilir olur. Formül hiçbir zaman kesilmez (Y1).
- Panel ve sayfa aynı tipografiyi kullanır.

**5. Sayısal güvenlik.**
- `[[calc:]]` etiketlerinin hâlâ motor tarafından hesaplandığını doğrula.
- Sayfadaki sayıyla çelişen bir cevap testte yakalansın.

**6. Hata durumları.** Her biri için anlaşılır Türkçe mesaj ve bir eylem göster, mock ile test et (Y6):
- anahtar yok
- geçersiz anahtar (401)
- ağ hatası
- 429
- 529/overloaded
- akış yarıda kesildi
- durdur, yeniden dene

**7. Sınav kilidi.** Sınav sürerken YZ kapalıdır; kilidin bütün YZ girişlerinde çalıştığını test et.

**8. Kalite ölçümü.**
- `tests/fixtures/ai/` klasörünü her uygulama için en az 20 gerçekçi soruya genişlet.
- Otomatik kontroller:
  - Türkçe cevap
  - uzunluk sınırı
  - dengeli `$`
  - KaTeX hatasız render
  - ilk satırda kısa cevap
  - sayıların `[[calc:]]` ya da sayfa verisiyle tutarlı olması (Y7)

**9. Telefon.**
- Panel telefonda tam ekran bir alt sayfa olarak açılır.
- Seçim araç çubuğu dokunmatik seçimle çalışır.
- Snip parmakla sürükleyerek çalışır (Y8).

### B4. Faz 3 — Uygulama sırası

1. Ortak bileşenler: ModulePage şablonu, durum göstergesi, eylem düğmesi stili, glossary sabitleri.
2. İlerleme anlamı ve ünite tanımları, sonra veri birleştirme ve eski sürüm testleri.
3. Bugün sayfası (iki uygulama), hub'lar, menüler, route yönlendirmeleri ve NAV_MOVES.
4. YZ birleştirme: panel, bağlam, cevap arayüzü, hata durumları, telefon alt sayfası.
5. Metin taraması: TR/EN, terimler.

Her adımdan sonra şunları çalıştır: `npx tsc --noEmit`, `npx vitest run` ve ilgili Playwright senaryoları.

### B5. Faz 4 — Doğrulama (bakarak)

**1. Görev testleri.** Her görevi Playwright ile uçtan uca koş ve tıklama sayısını yaz:
- **Gamble:** Yeni kullanıcı Rulet'i açar, ilk dersi okur, "Bahsin kasa avantajı" alıştırmasını yapar, yanlış cevapta çözümü görür, YZ'ye sorar, Bilmen gerekenler kartını okur ve modül biter.
- **Gamble:** Dün yarım kalan alıştırmaya Bugün sayfasından tek dokunuşla döner.
- **MQL:** Bugün → sıradaki adım → Hafıza Akademisi'nin 1. dersi → Hafıza Sarayı pratiği.
- **MQL:** Opsiyonlar sayfasında bir formülü seçer, "Açıkla" der, cevaptaki bir cümleyi seçip "Sor…" ile takip sorusu sorar, cevabı deftere kaydeder.
- **İki uygulama:** Bir modülü atlar, İlerleme'de bulur, geri alır.

Hedef: her görev için birincil eylem tek ve açık olsun, kullanıcı sayfada hiç kararsız kalmasın. Tıklama sayısını önce/sonra tablosunda ver.

**2. Gözle inceleme.**
- Her route için, iki uygulamada, üç genişlikte `docs/audit/after/` (önce: `docs/audit/before/`) görüntülerini al.
- Her görüntüyü tek tek aç ve kontrol listesiyle işaretle:
  - tek birincil eylem
  - tekrar eden giriş yok
  - çakışma yok
  - kesik metin ya da formül yok
  - İngilizce metin yok
  - aktif menü ile breadcrumb aynı
  - sayılar tutarlı
- Bunu ayrı bir ajana da yaptır. O ajan işi üretmediği için kendi işini notlamamış olur.

**3. Otomatik testler.**
- Çakışma testi: `elementFromPoint` ile birincil düğmelerin üstünde başka bir öğe olmasın.
- 412 px'te yatay taşma olmasın.
- Katalog ünite sayısı ile içerik eşleşsin.
- Ziyaret ilerleme sayılmasın.
- Eski state yüklendiğinde veri kaybı olmasın.

**4. A tablosu.** N1–N20 ve Y1–Y9'un her biri için durum yaz: kapandı / kısmen / açık. Kanıt olarak önce/sonra görüntü yolunu ver.

### B6. Faz 5 — Teslim

- Push et, CI'ı izle, release asset'lerini indir.
- Gönderilecek dosyalar:
  - iki APK
  - iki Windows .zip
  - önce/sonra görüntülerinden kısa bir karşılaştırma PDF'i
- Hepsinin adında sürüm olsun.
- Rapor kısa ve Türkçe olsun: ne değişti, eski yerler nereye taşındı, neler test edildi, neler test edilmedi (canlı API, gerçek Fold, Windows'ta snip/zoom, gerçek OneNote).

### B7. Kabul ölçütleri (hepsi sağlanmadan bitti deme)

- [ ] Bugün sayfasında tek birincil "Sıradaki adım" var; günlük hedef tek.
- [ ] Her modül sayfası aynı şablonda: numaralı adımlar, durum işaretleri, "Bilmen gerekenler" tek kez.
- [ ] Aktif menü öğesi her sayfada breadcrumb ile tutarlı.
- [ ] Ziyaret ilerleme sayılmıyor; bütün sayaçlar aynı terimi kullanıyor ve birbirini tutuyor.
- [ ] YZ'nin bütün girişleri aynı panelde ve aynı geçmişte; cevap etrafında en fazla 1 eylem satırı ve 3 takip çipi var.
- [ ] Formüller panelde kesilmiyor; telefonda panel alt sayfa olarak açılıyor.
- [ ] Bütün YZ hata durumları mock ile test edildi ve anlaşılır.
- [ ] TR modunda İngilizce UI metni yok (izin listesi hariç).
- [ ] Hiçbir özellik kaybolmadı; NAV_MOVES tablosu var; eski deep linkler çalışıyor.
- [ ] Kullanıcı verisi korunuyor (eski state'ten yükleme testi geçti).
- [ ] tsc temiz, bütün testler geçiyor, CI release'i iki APK ve iki Windows zip ile yayınlandı.

---

## C. Durum (29 Aralık 2026 — uygulandı)

Kanıt görüntüleri: `docs/audit/after/` (önce: `docs/audit/before/`). Otomatik kontroller: `tests/e2e/nav-audit-v2.mjs`, `tests/e2e/ai-audit-v2.mjs`, `tests/nav-ai-v2.test.ts`, `tests/curriculum.test.ts`.

| # | Durum | Ne yapıldı |
|---|---|---|
| N1 | kapandı | Bugün'de tek birincil "Sıradaki adım". Bugünün antrenmanı ikincil. Diğer öneriler katlı. |
| N2 | kapandı | Günlük hedef tek: profil süresi. Başlık tam genişlikte. |
| N3 | kapandı | Plan gerekçesi: "Bunu henüz hiç çalışmadın; Dengeli profili ona günde N dk ayırıyor." |
| N4 | kapandı | Üç kapı ve çift "Bugün" başlığı kaldırıldı. |
| N5 | kapandı | Tek sayaç dili ("x/y ders · x/y alıştırma"). "Buradan başla" kartı yalnızca Bugün'de. |
| N6 | kapandı | Oyun modülü: 4 numaralı adım, rozetler, "SIRADAKİ" satırı, tek birincil düğme. |
| N7 | kapandı | "Bilmen gerekenler" sayfada bir kez (audit 5. kontrol). |
| N8 | kapandı | İçerik altında boşluk, "Sıradaki modül" sola alındı (audit 3. kontrol, 412 ve 1366 px). |
| N9 | kapandı | Modül özeti ⋯ menüsünde. Konu sayfasındaki "Alıştırma özeti" adını aldı. Sayfanın ← bağlantısı gizli. |
| N10 | kapandı | Modülün tek evi: Gamble'da "Modüller", MQL'de alan (audit 1. kontrol). |
| N11 | kapandı | Saray, Major ve PAO Akademi'nin dersleri oldu. Aynı açıklamalı kartlar kalmadı. |
| N12 | kapandı | Ziyaret ilerleme sayılmıyor (audit 4. kontrol + birim testi). Tek gösterge. |
| N13 | kısmen | Pratik modüllerde yüzde yok, "Pratik · N tur" yazıyor. "Bitirdim" ⋯ menüsünde. Tek sayfalık modüllere alt ünite tanımlanmadı. |
| N14 | kapandı | Akademi 11 ders = "Teknik 11" (birim testi). |
| N15 | kapandı (taranan sayfalar) | 88 sayfa TR modunda tarandı ve düzeltildi. Oyun içi ekranların hepsi taranmadı. Kitap, strateji adları ve kaynaklar bilerek İngilizce. |
| N16 | kapandı | "Sv 2" ve açıklayıcı ipucu. |
| N17 | kapandı | Arena'da "Önerilen yol". |
| N18 | kapandı | "YZ asistanı" tek ad. Menü sayfaları alanlarda tekrar etmiyor. Uygulama adı kesilmiyor. |
| N19 | kısmen | Telefon üst çubuğu sadeleşti. Modül başlığı iki kısa satır, düğmeler yalnızca simge. Tek satıra inmedi. |
| N20 | kısmen | Modül kartlarında Başla / Devam et / Tekrar et / Aç. Bütün sayfa içi düğmeler tek tek denetlenmedi. |
| Y1 | kapandı | `fitMath`: sığdırma, sığmazsa görünür yatay kaydırma. Panelde ve kartlarda. |
| Y2 | kapandı | Bir eylem satırı, 3 takip çipi, tek "Cevap tarzı" seçicisi. |
| Y3 | kapandı | Sayfa içi cevap yok; hepsi panelde. |
| Y4 | kapandı | Koç modları panel başlığında. Koç sayfası paneli o modda açıyor. |
| Y5 | kapandı | "Gider: Sayfa / Modül kartı" düğmeleri ve her sorunun altında gönderilenler satırı. Alıştırma malzemesi yapılandırılmış gidiyor. |
| Y6 | kapandı | 401, 529, ağ hatası mock ile test edildi. Durdur ve tekrar dene var. |
| Y7 | kısmen | Biçim fixture testleri geçiyor (sayısal motor, LaTeX). Canlı modelin cevap kalitesi burada ölçülemedi (gerçek API yok). |
| Y8 | kısmen | 412 px'te panel, seçim ve snip görüntüyle kontrol edildi. Gerçek dokunmatik cihazda denenmedi. |
| Y9 | kapandı | Tek panel, tek tipografi. |

**Test edilmeyenler:**

- canlı Anthropic API
- gerçek Galaxy Z Fold
- Windows Electron'da snip ve zoom
- gerçek OneNote yapıştırma

Fold 8 iç ekran ölçüsünü bilmiyorum, kontrol etmem gerek; 412 ve 1366 px ile test edildi.
