# Taşınanlar — eski yer → yeni yer (29 Aralık 2026)

Hiçbir özellik, içerik ya da kullanıcı verisi silinmedi. Eski adresler (hash route) aynen açılıyor.

| Ne | Eski yer | Yeni yer |
|---|---|---|
| Modül listesi (Gamble) | Menü: **Dersler** | Menü: **Modüller** (aynı sayfa, `#/gcourses`) |
| Gamble Bugün'deki üç büyük kapı (Dersler / Alıştırmalar / Sınavlar) | Bugün sayfası | Sol menü (zaten oradaydı) |
| Gamble Bugün'deki Hatalar ve Kartlar kutuları | Bugün sayfası | Hatalar: etkinlik şeridindeki "Açık hatalar →" ve İlerleme → Hatalar. Kartlar: sol menü → Kartlar |
| Gamble Modüller'deki kurs kartları ("Adım adım kurslar") | Modüller sayfasının altı | Aynı kurslar modül olarak listenin içinde (Sıfırdan Olasılık, Kumar için kombinatorik) |
| Konu kütüphanesi, Hesaplayıcılar, Simülatörler, Kartlar kartları | Modüller sayfasının altı (açık) | Modüller sayfasının altında katlanmış **Diğer sayfalar** içinde; Araçlar'da da var |
| "Buradan başla / Kaldığın yerden devam" kartı | Bugün ve Modüller | Yalnızca Bugün ("Sıradaki adım") |
| Hafıza Sarayı, Major Sistemi, PAO modül kartları | Hafıza alanında ayrı modüller | Hafıza Akademisi'nin 1., 2. ve 4. dersleri (`#/academy/loci` vb. aynen açılıyor); "Bilmen gerekenler" kartları Akademi kartının altında |
| "Modül özeti (YZ)" düğmesi | Modül şeridinde ve konu sayfasında (iki kez) | Modül başlığının **⋯** menüsü. Konu sayfasındaki düğme artık "Alıştırma özeti", ders sayfalarındaki "Ders özeti" |
| "Bitirdim olarak işaretle" | Modül şeridinde düğme | Modül başlığının **⋯** menüsü (yalnızca pratik modüllerde) |
| "Atla" düğmesi | Modül şeridinde | Modül başlığının **⋯** menüsü |
| "Bilmen gerekenler" | Şerit + "Sınav ve kart" kutusu + İlgili çipi (3 kez) | Modül başlığında bir kez; oyun modülü sayfasında yalnızca 4. adım |
| Sayfanın "← DERSLER / ← ALIŞTIRMALAR" bağlantısı | Sayfa başlığının üstü | Modül başlığı varken gizli; breadcrumb aynı işi yapıyor, geri hareketi yine çalışıyor |
| Sayfa içi YZ sohbet kutuları (Sezgiyi açıkla, YZ'ye sor) | Sayfanın içinde ayrı sohbet | Tek YZ panelinde; sayfada yalnızca soru kartı. Anahtar yokken yerel çözüm sayfada kalır |
| Paneldeki 5 stil çipi | Giriş kutusunun üstünde | Girişin yanındaki **Cevap tarzı** seçicisi |
| Paneldeki "Sayfa" göz düğmesi | Panel başlığı | Giriş kutusunun üstünde "Gider: Sayfa / Modül kartı" düğmeleri |
| YZ Koçu sohbeti | YZ Koçu sayfasında ayrı sohbet | YZ paneli, koç modu seçili. Eski konuşmalar sayfada "Bu moddaki eski sohbet" altında |
| Sol menüde "YZ koçu" | Menü alt kısmı | Aynı yerde, adı **YZ asistanı** |
| Telefon üst çubuğundaki kırpma ve EN düğmeleri | Üst çubuk | Kırpma: YZ panelinin içinde (ve S tuşu). Dil: menünün altı ve Ayarlar |
| MQL Bugün'deki "Sıfırdan Olasılık" kartı | Bugün | "Sıradaki adım" kartı ve Matematik alanı |
| MQL Bugün'deki plan, son oturum, kuyruk | Açık | Katlanmış "Diğer öneriler" |
| MQL Bugün'deki "Bugünkü rutin" ve "Modül kutucukları" | Açık | Varsayılan gizli; Düzeni değiştir (kaydırıcı simgesi) ile açılır |
| Alan sayfalarında İlerleme / Araçlar / Kartlar / Ayarlar sayfaları (Aralıklı Tekrar, Performans, Hata Defteri, Defter, Hesap makinesi, YZ Koçu, Sonuçlar, Analitik, Ayarlar) | Zekâ ve Kişisel alanlarında da listeliydi | Yalnızca kendi menü öğelerinde (Kartlar, Araçlar, İlerleme, Ayarlar) |

## 31 Dec 2026 — learning and polish pass (v2.0.93)

| What | Where |
|---|---|
| Quick check (3 questions with fresh numbers) at the end of every book lesson that has drills | Gambling: Topic library → lesson |
| Lesson review: finished lessons come back after 1, 3, 7, 21, 60 days | Menu search "Ders tekrarı", Today step 3, card under "Next step" |
| Live calculators (sliders, result tiles, formula with your numbers) | Module pages (gambling), Tools |
| New module: Betting maths (odds formats, margin, Kelly, variance, ruin) — 5 drill topics + sheet | Gambling: Modules → Bahis matematiği |
| "Add to my cards" on every "What you must know" sheet | Sheet toolbar |
| Search button in the menu and on the phone bar (Ctrl+K); Gambling search now finds its own lessons, drills and calculators | Menu top / phone bar |
| Module finished: confetti + toast with the next module | Everywhere |
| Today: last seven days strip with streak | Today |
| Module icon and colour in the module strip; short page fade-in (off with reduced motion) | Every module page |

## 1 Jan 2027 — new names and number drills (v2.0.94)

| What | Where |
|---|---|
| Mnemonic Quant Lab → **Synapse**, Gambling Math Lab → **Alea** (same app IDs and data folders, so progress and the saved key stay) | Everywhere |
| Synapse pages use Alea's readable type sizes; 4 AI buttons (explain, example, quiz me, memory hook) at the end of every Synapse module page | Synapse |
| 3 × 3 digit multiplication (criss-cross + split), square roots by last digit, fraction table to memorise with tricks and cards | Synapse: Quick Math presets + table; Alea: Arithmetic drills + table |
