# Terim sözlüğü (29 Aralık 2026)

UI'da sadece bu terimler kullanılır. Sayaçlar her yerde aynı biçimdedir. Ortak metinler `src/ui/components/modlabel.ts` içinde.

| Terim (TR) | EN | Anlamı | Sayaç biçimi |
|---|---|---|---|
| Alan | Area | Menüdeki üst grup (MQL: Hafıza, Matematik, Finans, Trading, Zekâ, Kişisel; Gamble: Öğren, Casino oyunları) | — |
| Modül | Module | Bir konunun bütün paketi: dersleri, alıştırmaları, sınavı ve "Bilmen gerekenler" kartı | — |
| Ders | Lesson | Okunan ya da adım adım ilerlenen öğrenme ekranı: kurs adımı, akademi dersi, kitap dersi | `x/y ders` |
| Alıştırma | Drill | Puanlanan soru turu, bir konu üzerine | `x/y alıştırma` |
| Pratik modülü | Practice module | Tek sayfalık açık uçlu modül: salon, lab, simülatör. Yüzde gösterilmez. | `Pratik · N tur` / `Pratik · henüz çalışılmadı` |
| Sınav | Test | Süreli, ipuçsuz tur (seviye testi dahil) | — |
| Kart | Flashcard | Aralıklı tekrar kartı | `N vadeli` |
| Bilmen gerekenler | What you must know | Modülün özet kartı: trickler, zihinden formüller, formüller, çözümlü örnekler, sık hatalar | — |
| Sıradaki adım | Next step | Bugün sayfasının tek birincil eylemi | — |
| Bugünün antrenmanı | Today's training | Kartlar → hatalar → zayıf konular → oyun; ikincil eylem | — |
| YZ asistanı | AI assistant | Tek YZ paneli. Modları: Asistan, Öğretmen, Sokratik, Sınav görevlisi, Hafıza koçu, Zihinsel matematik koçu, Trading mülakatçısı, Formül öğretmeni, Çalışma planlayıcı | — |
| Modül / Ders / Alıştırma özeti | Module / Lesson / Drill summary | YZ'nin yazdığı ve kaydedilen özet belge | — |

## Durumlar

| Durum | Ne zaman |
|---|---|
| yeni / başlanmadı | Hiçbir eylem yok. Sayfayı açmak başlamak sayılmaz. |
| devam | En az bir ders ya da alıştırma bitti, bir kurs adımı geçildi, ya da modülün sayfasında en az bir cevap verildi |
| bitti | Ders/alıştırma modülü: bütün birimler bitti ve "Bilmen gerekenler" okundu. Pratik modülü: "Bitirdim olarak işaretle". Her ikisinde de "Bunu biliyorum — bitmiş say". |
| atlandı | ⋯ menüsünden atlandı; plana ve önerilere girmez, İlerleme → Atlananlar'da geri alınır |

## Birincil eylem fiilleri

| Fiil | Ne zaman |
|---|---|
| Başla | Yeni |
| Devam et | Başlanmış |
| Tekrar et | Bitmiş |
| Aç | Araç ya da liste sayfası |

## Kaldırılan / kullanılmayan

- "bölüm" (birim sayacı olarak)
- "ünite"
- "Dersler" (modül listesinin adı olarak; artık "Modüller")
- "YZ koçu" (menü düğmesi olarak; artık "YZ asistanı", koç modları panelde)
