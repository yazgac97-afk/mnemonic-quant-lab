# YZ tasarımı — tek panel (29 Aralık 2026)

Bu belge `docs/OVERHAUL_PROMPT_V2.md` B3 bölümünün uygulanma biçimini anlatır.

## 1. Tek asistan, tek geçmiş

`src/ui/components/Copilot.tsx` uygulamadaki tek YZ sohbetidir. Bütün girişler `aiBus.askAssistant()` ile aynı panele ve aynı geçmişe gider:

- köşe düğmesi, telefon üst çubuğu ve Ctrl+J
- seçim araç çubuğu
- snip
- ✦ ders düğmeleri
- alıştırmalardaki "YZ'ye sor" kartları
- YZ Koçu sayfası

Sayfa içindeki eski sohbet kutuları kaldırıldı:
- `AskAI` artık panele soran küçük bir kart.
- `AIButton` basınca panelde hemen sorar.

**Bilinçli istisna — Modül / Ders / Alıştırma özeti:** Bunlar sohbet değil, `state.summaries` içinde saklanan belgelerdir; Bitirdiklerim'de listelenirler. Modül başlığının ⋯ menüsünden açılırlar, ders ve alıştırma özetleri kendi adlarını taşır.

## 2. Modlar

Panel başlığındaki seçici:

- Asistan (varsayılan)
- Öğretmen
- Sokratik
- Sınav görevlisi
- Hafıza koçu
- Zihinsel matematik koçu
- Trading mülakatçısı
- Formül öğretmeni
- Çalışma planlayıcı

Liste `src/ai/modes.ts` içinde. Kurallar:

- Malzeme taşıyan sorular (bir alıştırma ya da ders) Öğretmen modunda gider.
- YZ Koçu sayfası modu seçip paneli açar.
- Eski koç sohbetleri o sayfada "Bu moddaki eski sohbet" altında okunur ve silinebilir. Kullanıcı verisi silinmedi.

## 3. Bağlam sözleşmesi

Her soruyla birlikte şunlar gider:

| Ne | Ne zaman | Üst sınır |
|---|---|---|
| Sayfanın temizlenmiş metni (`cleanPageText`; Ayarlar sayfası hiçbir zaman gönderilmez) | "Sayfa" açıksa | 3000 karakter |
| Modülün "Bilmen gerekenler" kartı (`moduleKnowledge`; Akademi'nin Saray/Major/PAO derslerinde o dersin kartı önce) | "Modül kartı" açıksa | 6000 karakter |
| Alıştırma / ders malzemesi: soru, kullanıcının cevabı, doğru cevap, çözüm adımları, gerekçe | ✦ düğmesi ya da "YZ'ye sor" kartından | 20000 karakter / mesaj |
| Seçili alıntı | seçimden | 4000 karakter |
| Görseller (snip, dosya, yapıştırma) | eklenince | en çok 5, uzun kenar 1568 px |
| Toplu performans özeti (sayılar, ham kayıt değil) | yalnızca Çalışma planlayıcı, Sınav görevlisi, Trading mülakatçısı | — |

- Giriş kutusunun üstünde "Gider: [✓ Sayfa] [✓ Modül kartı]" düğmeleri var; tıklanınca kapanır.
- Her sorunun altında o soruyla neyin gittiği yazar, örneğin: "“2.1–2.2 Rulet…” · sayfa · modül kartı · Öğretmen".
- **Anahtar hiçbir zaman gönderilmez.** Test: `tests/e2e/ai-audit-v2.mjs` 5. kontrol.

## 4. Cevap arayüzü

- Tek eylem satırı: Kopyala · Deftere kaydet · OneNote için kopyala · ↻ (son cevapta yeniden yaz).
- En çok 3 takip çipi: Daha kısa, Daha detaylı, Sayısal bir örnek ver.
- Beş stil çipi (Kurallar, Kısayollar, Hafıza teknikleri, Örnekler, Sezgi) girişin yanındaki tek **Cevap tarzı** seçicisine indi.
- Stil seçiliyken kutuya yazılan konu, boş bırakılırsa bu sayfa sorulur.

## 5. Matematik

- `fitMath()` (`src/ui/components/fitMath.ts`) geniş display formülü kutuya sığacak kadar küçültür (en çok %70'e).
- Hâlâ geniş kalırsa formül yana kayar ve kutunun sağ kenarında bunu gösteren gölge olur. Formül sessizce kesilmez.
- Bu davranış panelde ve "Bilmen gerekenler" kartlarında geçerli.

## 6. Sayısal güvenlik

- Model hesapladığı her sayıyı `[[calc: …]]` etiketiyle yazar.
- Uygulama bu etiketi kendi motoruyla hesaplar ve gösterir (`formatAiText` → `processCalcTags`).
- Bu davranış değişmedi; `tests/copilot-ai.test.ts` ve fixture testleri kontrol ediyor.

## 7. Hata durumları

Her hata panelde bir Türkçe satır, ayrıntı ve doğru eylemle gösterilir:

| Durum | Mesaj | Eylem |
|---|---|---|
| Anahtar yok | anahtar kurulum ekranı | — |
| 401 | "Anahtar çalışmadı." | "Ayarlar → YZ'yi aç" |
| 429 / 5xx / 529 | "Servis şu an yoğun." | önce iki kez otomatik yeniden dener, sonra "Tekrar dene" |
| Ağ | "Anthropic'e bağlanılamadı." | "Tekrar dene" |
| Durdur | — | yarım cevap kalır, "(durduruldu)" |

Uzunluk sınırında kesilen cevap otomatik sürdürülür. Hepsi mock ile test edildi (`ai-audit-v2.mjs` 4. kontrol).

## 8. Sınav kilidi

Test sürerken panel kapanır ve açılmaz: düğme, Ctrl+J ve soru olayları dahil. Seçim araç çubuğu, snip ve "YZ'ye sor" kartları da kapalıdır.

## 9. Telefon

Panel altta, sayfanın bir parçası olarak açılır. Kullanıcının isteği gereği içeriğin önünü kapatmaz; yüksekliği sürüklenerek değişir. Seçim araç çubuğu dokunmatik seçimle (`selectionchange`) çalışır.

## 10. Güvenlik (değişmedi)

- Anahtar platformun güvenli alanında durur:
  - Android Keystore
  - Windows safeStorage (DPAPI)
  - tarayıcıda localStorage
- Yedeğe, senkrona, günlüğe ve model girdisine girmez.
- Yalnızca `https://api.anthropic.com` adresine gönderilir.
- Yeni ücretli servis ya da üyelik yok.
