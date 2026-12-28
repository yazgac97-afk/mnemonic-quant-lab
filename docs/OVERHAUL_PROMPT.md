# Görev: Mnemonic Quant Lab + Gambling Math Lab — navigasyon, ilerleme, atlama, modül sonu kartları ve YZ çıktıları

Bu, kendime yazdığım çalışma talimatı. Baştan sona, fazlar arasında onay beklemeden uygula. Her faz bittiğinde test et, sonra bir sonrakine geç. En sonda tek bir sürüm çıkar.

---

## 0. Bağlam ve değişmez kurallar

**Proje**
- Repo: `yazgac97-afk/mnemonic-quant-lab` (public), dal `main`, klon: `/home/claude/mnemonic-quant-lab`.
- Tek kod tabanından iki uygulama çıkıyor: MQL (`npx vite build`) ve Gambling Math Lab (`--mode gamble`). Ayrımı `IS_GAMBLE_APP` (`src/appKind`) yapıyor.
- Teknoloji: Vite/React/TS. Android tarafı Capacitor, Windows tarafı Electron.
- main'e her push CI'ı başlatıyor; CI `v2.0.<run>` release'ini (2 APK + 2 Windows zip) yayımlıyor.

**Kullanıcının isteği** (bire bir)
- "Uygulama daha kullanışlı, navigasyonu kolay, birbirine bağlı olsun."
- "Gelişmeyi takip edip kaydetsin."
- "İstemediğim yerleri geçsin."
- "Her modülün sonunda trickler, gereken mental formüller, örnekler, bilinmesi gereken formüller olsun."
- "YZ çıktıları çok kötü, düzelt."

**Yasaklar ve sınırlar**
- Hiçbir özelliği silme. Menüden kaldırdığın her şeye başka bir yoldan ulaşılabilmeli: alan merkezi, "Tüm araçlar" ya da arama.
- Kullanıcı verisine (`mql.state.v1`, IndexedDB `mql-durable`) dokunma. Şema değişirse yalnızca ekleyerek göç et; eski oturumlar, tamamlananlar, notlar, kartlar ve özetler aynen kalsın. Bunu bir göç testiyle kanıtla.
- `eval` kullanma. Formüller LaTeX olsun, ondalık ayırıcı nokta olsun.
- Anthropic anahtar akışını koru:
  - Anahtar platformun güvenli saklama alanında kalır.
  - Yedeğe, senkrona, günlüğe, ekran görüntüsüne, hata raporuna ve model girdisine girmez.
  - Yalnızca `https://api.anthropic.com`'a gönderilir.
  - Yeni ücretli servis veya zorunlu üyelik ekleme.
- Gambling uygulamasında para yatırma, gerçek bahis ya da kayıp kovalama akışı olmasın.
- Sonuç uydurma. Test edemediğin şeyi açıkça yaz: gerçek OneNote yapıştırma, gerçek Fold, Windows Electron, canlı YZ.
- Commit sonuna bu iki satırı ekle:
  - `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
  - `Claude-Session: https://claude.ai/code/session_01A1yGymqao5PuLDjNyKxMco`

---

## 1. Faz A — Denetim (önce ölç, sonra düzelt)

### Başlangıç bulguları (28 Ara 2026, v2.0.86, Playwright, 1366×900)

**Menü kalabalık ve örtüşüyor**
- Gamble menüsünde 16, MQL menüsünde 19 madde var.
- Aynı işi yapan yerler:
  - "Kontrol paneli" içindeki "Bugün" bölümü ile "Günlük plan"
  - "Kartlar" ile Olasılık kursu içindeki "Hafıza kartları"
  - "Ustalık", "Performans", "Geçmiş" ve "Bitirdiklerim" (dördü de ilerleme gösteriyor)

**Gamble'da iki ayrı "Dersler" sayfası var**
- `gamble` → "Konu kütüphanesi" (Bollman/Dittmar)
- `gcourses` → "Dersler / Adım adım kurslar"
- Menüdeki "Dersler" maddesi `gamble` sayfasını işaretliyor; kullanıcı hangisinin nerede olduğunu bilemiyor.

**Konu kütüphanesinde numaralar tekrar ediyor**
- 2.3 iki kez, 3.2 iki kez geçiyor (alt bölümler aynı numarayı almış).

**`gdrills` sayfası çok uzun**
- Yaklaşık 9.000 px yükseklik ve 78 tıklanabilir öğe.
- Gruplar katlanmıyor; "kaldığın yer" ya da "önerilen" en üstte değil.

**MQL alan merkezleri (`mhub/*`) tekdüze**
- Her kart aynı illüstrasyonu taşıyor ("47×36").
- Kartlarda ilerleme yüzdesi ya da "devam et" yok.

**Modül çubuğu yanlış yerlerde çıkıyor**
- `ModuleBar` ("Bitirdim olarak işaretle" + "Modül özeti") kütüphane ve liste sayfalarında da görünüyor (`gamble` kök sayfası, `gamble/sim`, `gamble/tools`).
- Orada anlamsız; yalnızca gerçek modül sayfalarında olmalı.

**Modüller arasında bağ yok**
- Bir alıştırmanın, dersin, kartın, simülatörün ve hesaplayıcının birbirine "ilgili" linki yok.
- Modül sonunda "sıradaki modül" yok.

**Modül sonu içeriği eksik**
- Sabit, doğrulanmış bir "bilmen gerekenler" sayfası yok.
- Var olan tek şey YZ ile üretilen "Modül özeti" (anahtar gerektiriyor, tutarsız olabilir).

**YZ (`server/prompts.mjs`, `Copilot.tsx`, `AskAI.tsx`)**
- Sistem istemi çok uzun:
  - mod istemi
  - NUMERIC_RULE
  - FORMAT_RULE
  - 40.000 karaktere kadar `knowledge`
  - 8.000 karaktere kadar sayfa metni
- Sayfa metni menü, düğme ve istatistik gürültüsüyle geliyor.
- Cevaplar uzun ve dağınık; daha önce ham `[[calc:]]` etiketleri ekrana sızdı.
- Mod istemleri ortak bir cevap şablonu dayatmıyor.

### A1. Ölçüm betiği yaz (`/tmp/pw/audit.mjs`, kalıcı kopyası `tests/e2e/nav-audit.mjs`)

Her iki uygulama için, 1366 ve 412 genişlikte şunları kaydet:
- menü maddeleri
- her rotanın yüksekliği ve düğme sayısı
- kırık ya da dashboard'a düşen rotalar
- yatay taşma
- konsol hataları

Ayrıca tıklama metriklerini ölç:
- Kontrol panelinden herhangi bir modüle kaç tıkta gidiliyor?
- "Kaldığın yerden devam" kaç tıkta?
- Modül bitince sonrakine kaç tıkta geçiliyor?

Ekran görüntülerini `/tmp/pw/audit-*.png` olarak al. Bunlar "önce" ölçümü; Faz G'de "sonra" ölçümüyle karşılaştır.

### A2. YZ çıktı denetimi

Sandbox'ta API anahtarı yok. Bu yüzden:
- Kötü örneklerden (ham etiket, düz metin formül, `\(`, satır içinde `$$`, kaçışlı `\\frac`, çok uzun cevap, yanlış dil, kesik cevap) en az 25 "ham model çıktısı" fikstürü üret: `tests/fixtures/ai/*.md`.
- Kullanıcının daha önce gönderdiği ekran görüntülerindeki gerçek hataları da fikstüre çevir.
- Kullanıcı yeni ekran görüntüsü gönderirse onları da ekle.

---

## 2. Faz B — Bilgi mimarisi ve navigasyon

### Hedef
Kullanıcı hep şunu bilsin: nerede olduğunu, sırada ne olduğunu ve kaldığı yeri.

### B1. Tek öğrenme omurgası
**Alan → Modül → Birim (ders adımı / alıştırma turu / kart destesi) → Modül sonu kartı → Sıradaki modül**

- `src/core/curriculum.ts` dosyasına iki uygulama için de tek bir **modül kataloğu** yaz. Her modülde şunlar olsun:
  - `id`, `app`, `area`, `order`, `title{en,tr}`
  - `units` (lesson id'leri, drill topic id'leri, kart desteleri)
  - `related` (simülatör, hesaplayıcı ve diğer modül rotaları)
  - `sheet` (modül sonu kartı id'si)
- Katalog var olan verilerden türesin: `COURSES`, `LESSONS`, gamble `TOPICS`, `NAV_ENTRIES`. Hiçbir içerik kopyalanmasın.
- Katalogda her modülün `prev` ve `next` değeri olsun.

### B2. Sade menü (iki uygulamada aynı iskelet)
- **Bugün**: Kontrol paneli ve Günlük plan tek sayfada birleşsin. Eski rotalar yönlendirme olarak çalışmaya devam etsin.
- **Öğren**: Alanlar. Gamble'da tek "Dersler" kalsın; Konu kütüphanesi ve Adım adım kurslar bu sayfada iki sekme olsun. MQL'de 6 alan.
- **Pratik**: Alıştırmalar, Sınavlar, Kartlar.
- **Araçlar**: Hesap makinesi, Hesaplayıcılar, Simülatörler, Defter.
- **İlerleme**: Ustalık, Performans, Geçmiş ve Bitirdiklerim tek sayfada sekme olsun. Eski rotalar yönlendirsin.
- Menü en fazla ~10 madde olsun. Kaldırılan her madde arama (Ctrl+K paleti) ve ilgili merkez sayfasından ulaşılabilir kalsın.
- Mobilde de aynı yapı geçerli; çekmece Fold'un iki ekranına da sığsın.

### B3. Her modül sayfasında sabit bir üst şerit
- Kırıntı yolu (Alan › Modül › Birim)
- İlerleme çubuğu
- "Önceki / Sonraki" düğmeleri
- "Bilmen gerekenler" düğmesi
- "Atla" menüsü

`ModuleBar` yalnızca katalogda olan modül sayfalarında görünsün; liste, merkez ve araç sayfalarında görünmesin.

### B4. "Kaldığın yerden devam"
- Kontrol panelinin en üstünde, son açık modül ve birim tek tıkla açılsın.
- Uygulama açılışında da gösterilsin (isteğe bağlı, Ayarlar'dan kapatılabilir).

### B5. Bağlantılar
Her modülün altında bir **İlgili** satırı olsun:
- bu konunun alıştırması
- kart destesi
- hesaplayıcı
- simülatör
- benzer modüller

Örnek: Rulet dersi ↔ Rulet alıştırması ↔ Rulet simülatörü ↔ Kasa avantajı hesaplayıcısı ↔ EV kartları.

### B6. Liste sayfalarını sadeleştir
- `gdrills` ve konu kütüphanesinde gruplar katlanabilir olsun.
- Üstte "Devam et", "Önerilen (zayıf konular)" ve "Yeni" şeritleri olsun.
- Filtreler: tamamlanan, atlanan, başlanmamış.
- Numaralandırma tekrarsız olsun (2.3a/2.3b ya da yeniden numara).

### B7. Merkez kartları
- Her modüle kendine ait illüstrasyon ya da ikon ver; `WS_ART` tekdüze kalmasın.
- Kartlarda ilerleme halkası (%), "Devam et / Başla / Tekrar et" düğmesi, ✓ ve "Atlandı" rozeti olsun.

---

## 3. Faz C — İlerleme takibi ve kayıt

**C1. Tek ilerleme modeli** (`src/core/progress.ts`)
- Her modül ve birim için şunları tut:
  - `status` (`new` | `started` | `done` | `skipped`)
  - `pct`
  - `lastAt`
  - `resume` (ders adımı, tur ya da kart konumu)
  - `mastery` (doğruluk ve hız)
- Bu değerler var olan verilerden türesin: `course`, `lessonsDone`, `sessions`, `pagesDone`, `srs`.
- Yeni alanlar yalnızca eklenebilir olsun (`state.progress?`).

**C2. Otomatik kayıt**
- Ders içindeki her adım, her soru ve her kart kalıcı olarak kaydedilsin (`setState(..., {durable:true})`, IndexedDB).
- Uygulama kapanıp açıldığında aynı adımdan devam edilsin.

**C3. Görünürlük**
- İlerleme menüde (alan yüzdeleri), merkez kartlarında, modül şeridinde ve "İlerleme" sayfasında görünsün.
- İlerleme sayfasında şunlar olsun: zaman çizelgesi, bitirilenler, atlananlar, zayıf konular.

**C4. Senkron**
- `sync.ts` içinde yeni alanlar için birleştirme kuralı yaz: en son değişen kazanır.

**C5. Testler**
- Göç: eski bir v2.0.80 state anlık görüntüsü yüklendiğinde hiçbir tamamlanan modül kaybolmasın.
- Devam: yarıda bırakılan bir ders aynı adımdan açılsın.

---

## 4. Faz D — "İstemediğim yerleri geçsin"

**D1. Modül atlama**
- "Bu modülü atla" seçeneği olsun. Atlanan modül plana ve önerilere girmesin.
- "Atladıklarım" listesinde görünsün ve tek tıkla geri alınabilsin.

**D2. Alan gizleme**
- Ayarlar → "Göstermek istemediğim bölümler" ile bütün bir alan menüden, plandan ve merkezlerden gizlenebilsin.
- Hiçbir veri silinmesin.

**D3. Birim ve adım atlama**
- Ders içinde "Bunu biliyorum, geç" ile adım atlanabilsin.
- Tanıtım ve "nasıl oynanır" ekranlarında "bir daha gösterme" seçeneği olsun.
- Sorularda Enter ile atlama zaten var; korunsun.

**D4. Seviye testi**
- Her modülün başında isteğe bağlı 5 soruluk kısa bir test olsun.
- Kullanıcı ≥ 4/5 yaparsa modülü "biliyorsun, geç mi?" diye işaretlemeyi önersin. Yalnızca öneri olsun, kendiliğinden atlamasın.

**D5. Atlananların yeri**
- Atlanan modüller "Bitirdiklerim"e girmesin; İlerleme'de ayrı bir sekmede dursun.

---

## 5. Faz E — Her modülün sonunda "Bilmen gerekenler" kartı

Bu kart **YZ değil, sabit ve doğrulanmış içerik**. Mevcut "Modül özeti (YZ)" isteğe bağlı ek olarak kalsın.

**E1. Veri**
- Kartlar `src/data/sheets/*.ts` altında, modül id'sine göre dursun. İçerik:
  - **Trickler**: en az 3 kısa püf noktası
  - **Zihinden formüller**: en az 3 mental kısayol (ör. $\frac{1}{38}\approx 2.6\%$, ×5 = ×10 ÷ 2, 72 kuralı)
  - **Bilinmesi gereken formüller**: en az 3, LaTeX, her sembolün anlamıyla
  - **Çözümlü örnekler**: en az 2, adım adım
  - **Sık hatalar**: en az 2
- Kaynak her zaman modülün kendi içeriği olsun: ders adımları, `TOPIC_GUIDE`, alıştırma motorları, kitap bölümleri. Dışarıdan bilgi ekleme.

**E2. Sayılar motordan gelsin**
- Örneklerdeki sayılar elle yazılmasın; `engines/gamble/math`, `core/calc` ve `core/expr` ile hesaplansın.
- Test her sayıyı motorla yeniden hesaplayıp karşılaştırsın.

**E3. Gösterim**
- Kart modül bitince kendiliğinden açılsın ("Tebrikler → Bilmen gerekenler → Sıradaki modül").
- Modül şeridinden ve Bitirdiklerim'den her zaman açılabilsin.
- Tek tıkla "Deftere kaydet" ve "OneNote için kopyala" (gerçek denklemler, `copyForOneNote`) yapılabilsin. Yazdırılabilir görünümü olsun.

**E4. Kapsama testi**
- Katalogdaki her modülün kartı olsun ve en az sayıları karşılasın.
- Hiçbir kartta `katex-error` olmasın.
- Hem TR hem EN metni dolu olsun.

**E5. Bitirme koşulu**
- Bir modül, birimleri tamamlanınca **ve** kartı en az bir kez açılınca "bitti" sayılsın.
- Eski tamamlananlar korunur.

---

## 6. Faz F — YZ çıktıları

**F1. Ortak cevap şablonu** (tüm sohbet modları, `FORMAT_RULE` yerine daha kısa bir `ANSWER_SHAPE`)
1. **Kısa cevap**: 1–2 cümle, sonuç önde.
2. **Adımlar**: numaralı, her adımda tek işlem ve formül.
3. **Formül**: anahtar formül tek bir `$$…$$` içinde, sembolleriyle.
4. **Örnek / sağlama**: zihinden tahmin ve kontrol.
5. **Tuzak**: tek satır, varsa.

Varsayılan uzunluk ~180 kelime olsun; kullanıcı "detaylı" derse uzasın. Dil kullanıcının diliyle aynı olsun.

**F2. Bağlamı küçült**
- Sayfa metnini menü, düğme ve istatistik gürültüsünden temizle. Yalnızca ana içeriği gönder (`.main .content` içinden; `nav`, `button`, `.mbar`, `.cp-*` hariç), en fazla ~3.000 karakter.
- `knowledge` alanına yalnızca ilgili modülün kartını ve kurallarını koy (~6.000 karakter). 40.000 karakterlik yığını gönderme.

**F3. Mod istemleri**
- tutor, copilot, socratic, examiner ve mentalmath istemlerini şablona göre yeniden yaz: kısa, net, örnekli.
- Copilot ekrandaki soruyu çözüyorsa önce soruyu bir satırda yeniden yazsın, sonra çözsün.

**F4. Biçimlendirme sağlamlığı** (`formatAiText`, `holdOpenMath`, `Markdown`)
- A2'deki 25+ fikstürün hepsi temiz render olsun:
  - ham `[[calc` yok
  - `katex-error` yok
  - düz metin `sqrt(`, `^` ve `*` yok
  - tablolar 360 px'e sığıyor
- Akış sırasında yarım formül görünmesin.

**F5. Kesilme ve hata**
- `max_tokens` devamı (zaten 2 kez) ve hata mesajları Türkçe ve anlaşılır olsun.
- "Yeniden yaz" ve "Daha kısa / Daha detaylı" düğmeleri eklensin.

**F6. Testler**
- Fikstür render testleri
- İstem uzunluğu sınırı testi
- Bağlam temizleme testi
- Anahtar hiçbir zaman isteme ya da günlüğe girmiyor testi

---

## 7. Faz G — Doğrulama ve teslim

**G1. Kontroller**
- `npx tsc --noEmit -p .` temiz.
- `npx vitest run` tümü geçiyor; yeni testler: katalog, ilerleme göçü, atlama, kart kapsama, YZ fikstürleri.

**G2. Playwright "sonra" ölçümü, iki uygulama, 1366 / 412 / 412@%150 zoom**
- Kontrol panelinden herhangi bir modüle ≤ 2 tık.
- "Devam et" 1 tık.
- Modül sonundan sonraki modüle 1 tık.
- Taşma yok, konsol hatası yok.
- Menü ≤ 10 madde ve kaldırılan her rota arama ya da merkez üzerinden açılabiliyor.
- Atlanan modül plana girmiyor; geri alınınca dönüyor.
- Bir dersi yarıda bırak, sayfayı yenile, aynı adımdan devam et.
- Her modülün "Bilmen gerekenler" kartı açılıyor; OneNote kopyasında `<math>` var.
- Önce/sonra ekran görüntülerini yan yana koy.

**G3. Teslim**
- Commit (trailer'larla) → push → CI'ı bekle (`gh run view`) → release'i indir.
- Kullanıcıya `MnemonicQuantLab-<sürüm>-Windows.zip`, `GamblingMathLab-<sürüm>-Windows.zip` ve iki APK'yı gönder. Yeni sürüm olduğunu söyle.
- Release linkini ver.

**G4. Rapor** (Türkçe, WhatsApp tarzı, kısa)
- Ne değişti?
- Nerede bulunur?
- Neyi test ettim?
- Neyi test edemedim?

---

## 8. Çalışma sırası özeti

A (denetim + fikstürler) → B (katalog + menü + şerit + bağlar) → C (ilerleme) → D (atlama) → E (modül sonu kartları; en uzun iş, alan alan ilerle) → F (YZ) → G (doğrulama + sürüm).

Ara sürüm gerekmez. Ancak E fazı çok uzarsa B+C+D'yi tek bir ara sürüm olarak çıkar, kullanıcıya haber ver ve E+F'ye devam et.
