# Mnemonic Quant Lab 2.0 — yenilikler ve kullanım

## Gezinme
Yan menüde yedi çalışma alanı var: Bugün, Hafıza, Matematik, Finans, Trading, Zekâ, Kişisel.
Ctrl+K ekranlar, dersler, oyunlar, formüller ve alıştırmalar arasında arama açar. Ctrl+\ yan menüyü
daraltır, Ctrl+. odak moduna geçer. Alt+1…0,−,= on iki orijinal modülü yine açar. Telefonda alt çubukta
Ayarlar → Gezinme'den seçtiğiniz dört sekme durur; geri kalanı "Diğer" altındadır.

## Komuta Merkezi (Bugün)
- **Bugünün planı** kendi verinizden kurulur: önce vadesi gelen kartlar, sonra açık hatalar, sonra
  antrenman profilinize göre dağılım (Ayarlar → Günlük rutin ve planlayıcı). Her blok neden orada
  olduğunu yazar.
- **Devam et** son oturumu açar; **Kuyruk** vadeli kartları ve açık hataları gösterir.
- **Düzen → Düzenle** bileşenleri gizler/gösterir. Gizlemek hiçbir veriyi silmez.

## Zihinsel matematik
- Yeni modlar: 15 sn / 30 sn / 2 dk sprint, beş dakika doğruluk, hız–doğruluk dengesi, zayıf nokta
  maratonu (en düşük seviyeli 8 alıştırmanız), süresiz öğrenme, tahmin (yalnızca yaklaşık sorular) ve
  özel oturum (soru sayısı ve/veya dakika).
- 22 yeni alıştırma ailesi: işlem önceliği ve kesirlerden baz puan komisyona, DV01'e ve yıllıklandırılmış
  vadeli baza kadar. Yüzde cevaplar yüzde olarak yazılır (31,6; 0,316 değil).
- Duraklat süreyi durdurur. Dokunmatik ekranda tuş takımı yalnızca sorunun gerektirdiği tuşları ekler (ondalık ayırıcı, eksi, kesir çizgisi).
- **Zihinsel Yöntem Akademisi** her alıştırmanın en hızlı yöntemini ve alternatiflerini çözümlü örnekle gösterir.

## Hata Defteri (Zekâ)
Her yanlış cevap sorunun kendisiyle saklanır. Alıştırma, hata türü veya duruma göre filtreleyin; aynı
soruları tekrar çözün, aynı alıştırmalardan yeni sorular çalışın, not veya kart ekleyin. Art arda iki
doğru tekrar kaydı kapatır. Hata türleri kontrolcünün tahminidir ve soru işaretiyle gösterilir.

## Olasılık Spor Salonu, Stokastik Stüdyo, Kalibrasyon
- **Olasılık Spor Salonu**: kesin cevaplı problemler (yazı-tura deseni bekleme süresi, kumarbazın iflası,
  kupon toplayıcı, sıra istatistikleri, koşullama…). Kesir ya da ±0,0005 içinde ondalık.
- **Stokastik Stüdyo**: GBM, ABM veya Ornstein–Uhlenbeck yolları simüle edip teoriyle karşılaştırın;
  Itô özdeşliklerini Monte Carlo ile kontrol edin; bir opsiyon fiyatının Black–Scholes'a yakınsamasını izleyin.
- **Tahmin ve Kalibrasyon**: %90 aralıklar verin; isabet oranı aşırı ya da eksik güveni gösterir. Tahmin
  günlüğü tutun; Brier skoru yalnızca tahminler sonuçlandığında görünür.

## Finans ve trading
- Sekiz finans laboratuvarı (yıllıklandırma, döviz ve taşıma, pay vadeli, endeks, opsiyon, volatilite,
  sabit getiri, portföy ve risk). Her biri kullandığı konvansiyonu ve formülün Excel/Python karşılığını gösterir.
- **Emir Defteri ve İcra Laboratuvarı**: simüle bir defterde limit/piyasa emri verin, kuyruk sıranızı ve
  kaymayı görün; tasfiye programlarını karşılaştırın (hemen, öne yüklü, TWAP, Almgren–Chriss).

## Hafıza sistemleri
Hafıza Sarayı: yeniden adlandırma, odalar, locus notları, sürükleyerek sıralama, rota testi ve öğe
testi, JSON dışa aktarma. Major: 00–99 ve 000–999, alternatiflerle; turuncu çerçeve kelimenin
numarasına çözülmediğini gösterir. PAO: 00–99 ve 6 haneli sahne kodlayıcı. Major ve PAO CSV içe/dışa aktarır.

## Veri, senkron, güncellemeler
Ayarlar → Veri: seçmeli dışa aktarma, içe aktarma önizlemesi, birleştir veya değiştir, yükseltme öncesi
anlık görüntüleri geri yükleme. Senkron v2 uçtan uca şifrelidir ve üzerine yazmak yerine birleştirir.
Web sürümü güncelleme geldiğinde "Yeni bir sürüm indirildi — Şimdi yenile / Sonra" gösterir.

## Windows'a kurulum
`MnemonicQuantLab-TR-<sürüm>-Windows-Setup.exe` dosyasını indirip çalıştırın; isterseniz klasör seçin.
Yalnızca sizin kullanıcınıza kurulur (yönetici izni gerekmez), Başlat menüsüne ve masaüstüne kısayol ekler,
Ayarlar → Uygulamalar'dan kaldırılabilir. Kaldırmak ilerlemenizi silmez. Portable `.exe` kurulum
gerektirmeden çalışmaya devam eder ve aynı ilerlemeyi kullanır. Paketler kod imzalı değildir: SmartScreen
uyarısında "Ek bilgi" → "Yine de çalıştır" seçin.
