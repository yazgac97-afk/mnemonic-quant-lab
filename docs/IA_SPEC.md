# Bilgi mimarisi — navigasyon v2 (29 Aralık 2026)

Bu belge `docs/OVERHAUL_PROMPT_V2.md` B2 bölümünün kararlarını ve uygulanma biçimini anlatır.

## 1. Tek zihinsel model

Yapı şudur: Alan → Modül → adımlar.

Ders/alıştırma modülünün adımları sabittir:

1. **Öğren** — dersler
2. **Çalış** — alıştırmalar
3. **Kendini sına** — isteğe bağlı seviye testi ve süreli sınavlar
4. **Bilmen gerekenler**

Pratik modülü (salon, lab, simülatör) tek sayfadır, yüzdesi yoktur.

## 2. Her modülün tek evi var

Bir modülün bütün sayfaları tek bir menü öğesi altında yanar. Modül başlığındaki breadcrumb'ın ilk halkası her zaman o menü öğesidir.

- **Gamble:** Menü öğesi **Modüller**. Modül sayfası, kitap dersi, konu sayfası ve kurslar buraya aittir.
  - **Alıştırmalar** ve **Sınavlar** yalnızca liste sayfalarıdır.
  - Listeden bir konu açıldığında Modüller yanar, breadcrumb "Modüller › Rulet › Bahsin kasa avantajı" olur.
- **MQL:** Menü öğesi alanın kendisidir (Hafıza, Matematik…). Breadcrumb: "Hafıza › Hafıza Akademisi › Loci…".
- Menüde kendi yeri olan sayfalar alan sayfalarında tekrar listelenmez: Bugün, Kartlar, Araçlar, İlerleme, Ayarlar.

Kod: `TmSide.activeKey` ve `ModuleStrip` (breadcrumb kökü). Test: `tests/e2e/nav-audit-v2.mjs` (1. kontrol).

## 3. Modül başlığı (tek bileşen, iki uygulama)

`src/ui/components/ModuleStrip.tsx` iki satırdan oluşur.

**1. satır:** breadcrumb + ilerleme. İlerleme ortak sayaç biçimindedir; pratik modülde çubuk gösterilmez.

**2. satır:**
- ‹ Önceki / Sonraki ›
- **Bilmen gerekenler** — oyun modülü sayfasında yoktur, orada son adım olarak listelidir
- **⋯** menüsü:
  - Modül özeti (YZ)
  - Bitirdim olarak işaretle (pratik)
  - Bunu biliyorum — bitmiş say
  - Bu modülü atla / geri al

Diğer kurallar:
- Sayfanın kendi "← GERİ" bağlantısı modül başlığı varken gizlenir. Geri hareketi onu yine kullanır.
- Telefonda düğmeler yalnızca simge olur, başlık iki kısa satır kalır.

## 4. Oyun modülü sayfası

`src/ui/tm/GModule.tsx`:

- Üstte tek birincil düğme: "Başla / Devam et: <sıradaki ders ya da alıştırma>". Hepsi bittiyse "Son adım: Bilmen gerekenler".
- Altında numaralı adım kartları. Her adımda "yeni / devam / bitti" rozeti var.
- Sıradaki satır "SIRADAKİ" etiketiyle vurgulanır.
- "Bilmen gerekenler" sayfada tek kez geçer.

## 5. İlerleme anlamı

`src/core/modprogress.ts`:

- **Ziyaret başlamak değildir.** Ziyaretler yalnızca "kaldığın yer" için tutulur.
- **Başladı** sayılması için şunlardan biri gerekir:
  - bir birim bitti
  - bir kurs adımı geçildi
  - modülün sayfasında kaydedilmiş bir oturum var
- Oturumlar artık oynandıkları sayfayı taşır (`SessionRecord.page`, `beginSession` / `recordSession` içinde).
- Eski oturumlar modül adıyla eşlenir: memory → Hafıza Spor Salonu, arena, advmath, formula → Formül Kasası.
- **Pratik modülü:** yüzde yoktur. Sayaç "Pratik · N tur" biçimindedir. Bitti sayılması için "Bitirdim olarak işaretle" ya da "Bunu biliyorum" gerekir.
- **Hafıza Sarayı, Major ve PAO** artık Hafıza Akademisi'nin dersleridir.
  - Akademi'nin 11 dersi var; başlıktaki "Teknik 11" ile katalog sayısı eşleşir.
  - Bu üç dersin "Bilmen gerekenler" kartları Akademi kartının altında görünür.
  - YZ, bu derslerden birindeyken önce o dersin kartını kullanır.

## 6. Bugün sayfaları

- **Tek birincil eylem:** "Sıradaki adım" kartı (`ResumeCard`). Kartta şunlar yazar:
  - modül ve ders/alıştırma
  - ilerleme
  - neden seçildiği: "En son burada çalıştın", "İlk modül" ya da "Bitirmediğin sıradaki modül"
- **İkincil eylem:** Bugünün antrenmanı.
- Yalnızca varsa: Yarım kalan oturumlar.
- **Gamble:** üç büyük kapı kaldırıldı (menünün kopyasıydı). Hatalar ve Kartlar kutuları da kaldırıldı; menüden ve etkinlik şeridinden ulaşılıyor. Çift "Bugün" başlığı yok.
- **MQL:**
  - Günlük hedef tek: antrenman profilinin süresi (Ayarlar → rutin). Bugünkü bütün oturumların dakikası sayılır.
  - "Bugünün planı / son oturum / kuyruk" katlanmış "Diğer öneriler" içinde.
  - "Bugünkü rutin" ve "Modül kutucukları" varsayılan olarak gizli; Düzeni değiştir'den açılır.
  - "Sıfırdan Olasılık" kartı kaldırıldı, Sıradaki adım onu zaten gösteriyor.
  - Plan gerekçeleri açıklayıcı: "Bunu henüz hiç çalışmadın; Dengeli profili ona günde 9 dk ayırıyor."

## 7. Kartlar ve hub'lar

- Kart sayacı ortak biçimdedir. Halka yalnızca yüzdenin anlamlı olduğu modüllerde görünür.
- Gamble "Modüller" sayfası:
  - Modül hub'ı.
  - Kurs kartlarının kopyası kaldırıldı.
  - Kitap kütüphanesi, hesaplayıcılar, simülatörler ve kartlar katlanmış "Diğer sayfalar" içinde.
- İlerleme sayfası:
  - "Son çalışılanlar" yalnızca gerçek etkinliği listeler.
  - Her modülde tek gösterge: halka ya da tur sayısı.

## 8. Eylem dili ve metin

- Terimler: `docs/GLOSSARY.md`.
- TR modunda İngilizce kalan arayüz metni tarandı (`tests/e2e/…` dışında `/tmp/pw/en.mjs` ile) ve düzeltildi:
  - Akademi müfredat satırı
  - Rulet bahis adları
  - Poker oran tablosu
  - Döviz konvansiyonu
  - Formül içindeki kelimeler (`src/data/sheets/texlang.ts`)
- Bilerek İngilizce kalanlar: kaynak listeleri, kitap adları, strateji adları (Covered Short Straddle vb.) ve Dittmar'ın "Total Odds" terimi.
- Hafıza Spor Salonu: "L2" yerine "Sv 2", ne olduğu ipucunda yazıyor.
- Trading Mülakat Arenası: "Önerilen yol" — rol seç → problem alıştırmaları → piyasa yapıcılık simülatörü → tam deneme mülakatı.

## 9. Yüzen YZ düğmesi ve telefon

- İçeriğin altında 96 px boşluk var. "Sıradaki modül" düğmesi sola alındı. Test: `nav-audit-v2` 3. kontrol.
- Telefon üst çubuğu: menü, uygulama adı ve YZ. Ekran kesme YZ panelinde, dil seçimi menüde.
- Uygulama adı kesilmez, iki satıra iner.
