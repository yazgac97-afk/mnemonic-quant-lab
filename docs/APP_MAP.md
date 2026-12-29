# APP_MAP — iki uygulamanın sayfa haritası (29 Aralık 2026, v2.0.90 kodu + navigasyon v2)

Kaynak: `src/ui/routes.ts` (SCREENS), `src/ui/modules.ts` (etiket ve açıklama), sayfa dosyalarının üst açıklamaları, `src/core/curriculum.ts` (katalog). Bu tablo kod taranarak üretildi.

## Sayılar

- MQL katalogu: **32 modül** (Hafıza Sarayı, Major ve PAO artık Hafıza Akademisi'nin 1., 2. ve 4. dersi), 6 alan.
- Gambling Math Lab katalogu: **11 modül** (9 oyun grubu + 2 kurs), 62 alıştırma konusu, 34 kitap dersi.
- Kurslar: Sıfırdan Olasılık 14 ders, Kumar için kombinatorik 12 ders. Hafıza Akademisi 11 ders.
- Soru üreteçleri: 94; "Bilmen gerekenler" kartı: 44.

## Bir modülün parçaları

| Tür | Ne | İlerleme kaynağı |
|---|---|---|
| ders (kurs) | Sıfırdan Olasılık / Kombinatorik adımları | `state.course[id].done` |
| ders (akademi) | Hafıza Akademisi dersleri | `state.lessonsDone` |
| ders (kitap) | Bollman / Dittmar dersleri | `localStorage mql.lab.read.v1` |
| alıştırma | 62 kumar konusu | kendi turu bitti ya da karışık turda ≥5 cevap (`topicStats`) |
| pratik sayfası | tek sayfalık açık uçlu modül (salon, lab, simülatör) | o sayfada oynanan oturumlar (`session.page`), "Bitirdim" işareti (`pagesDone`) |

## Sayfalar

| route | ad | ne yapar | MQL menüsü | Gamble menüsü | dosya |
|---|---|---|---|---|---|
| `dashboard` | Panel | Antrenmanınıza genel bakış | Bugün | — | `screens/Dashboard.tsx` |
| `academy` | Hafıza Akademisi | Test edilmeden önce tekniği öğrenin | alan sayfası (modül) | — | `screens/Academy.tsx` |
| `memory` | Hafıza Spor Salonu | Uyarlanabilir zorlukta prosedürel hafıza alıştırmaları | alan sayfası (modül) | — | `screens/MemoryGym.tsx` |
| `math` | Hızlı Matematik | Daha hızlı yöntemler, doğrulanmış cevaplar | alan sayfası (modül) | — | `screens/QuickMath.tsx` |
| `advmath` | İleri Matematik | Sezgi, türetme, görselleştirme, pratik | alan sayfası (modül) | — | `screens/AdvMath.tsx` |
| `vault` | Formül Kasası | Her formül türetme, kısayol ve hatırlama ile | Araçlar | — | `screens/FormulaVault.tsx` |
| `arena` | Trading Mülakat Arenası | Baskı altında kote et, fiyatla, akıl yürüt | alan sayfası (modül) | — | `screens/Arena.tsx` |
| `lab` | Trading ve Türev Lab | Açık konvansiyonlarla masa hesapları | Araçlar | — | `screens/Lab.tsx` |
| `coach` | YZ Koçu | Motorla doğrulanmış sayılarla kişisel eğitmen | Araçlar | — | `screens/Coach.tsx` |
| `srs` | Aralıklı Tekrar | Unutmak üzereyken tekrar edin | Kartlar | — | `screens/Srs.tsx` |
| `analytics` | Performans Analitiği | Yalnızca kendi verinizin desteklediği istatistikler | İlerleme | — | `screens/Analytics.tsx` |
| `settings` | Ayarlar | Dil, görünüm, veri ve entegrasyonlar | Ayarlar | Ayarlar | `screens/Settings.tsx` |
| `annual` | Yıllıklandırma Lab | Basit, efektif, sürekli ve günlük bileşik — yan yana, asla yer değiştirmeden | alan sayfası (modül) | — | `screens/fin/AnnualLab.tsx` |
| `fxcarry` | Döviz ve Taşıma | Faiz paritesi, işlem yapılabilir zımni fonlama, hedge’li ve hedge’siz taşıma | alan sayfası (modül) | — | `screens/fin/FxCarry.tsx` |
| `futures` | Pay Vadeli | Baz, temettü, vadeler ve işlem yapılabilir nakit-ve-taşı bacakları | alan sayfası (modül) | — | `screens/fin/EquityFutures.tsx` |
| `indexlab` | Endeks Replikasyonu | Endeks metodolojileri, bölenler, sepetler ve vadeli arbitrajı | alan sayfası (modül) | — | `screens/fin/IndexLab.tsx` |
| `options` | Opsiyonlar ve Greekler | Stratejiler, varsayımları açık fiyatlama modelleri, hedge | alan sayfası (modül) | — | `screens/fin/OptionsLab.tsx` |
| `vol` | Volatilite Lab | Tarihsel, EWMA, vade yapısı, forward varyans, çarpıklık | alan sayfası (modül) | — | `screens/fin/VolLab.tsx` |
| `fixed` | Sabit Getiri | Tarihli nakit akışları, temiz/kirli, durasyon, eğriler ve swaplar | alan sayfası (modül) | — | `screens/fin/FixedIncomeLab.tsx` |
| `risk` | Portföy ve Risk | Kovaryans kontrolleri, RMD/BK, Kelly, performans ve stres | alan sayfası (modül) | — | `screens/fin/RiskLab.tsx` |
| `mistakes` | Hata Defteri | Her hata, olası nedeni ve tekrar denenecek aynı soru — Mistake Notebook. Every wrong answer from the question runner is stored with its generator, seed and level, so the identical question can be rebuilt and retried. Error tags are hypotheses from the checker, shown as such. | İlerleme | İlerleme | `screens/Mistakes.tsx` |
| `history` | Sonuçlar | Oynadığın her şey, cevap verdikçe kaydedilir — her egzersiz için yapıldı işaretiyle — Results (Dec 2026): every saved session, newest first — answers are saved while playing, so a session left half-way is here too ("incomplete"). A second view lists each exercise once with ✓ done, times done, last date an | İlerleme | İlerleme | `screens/History.tsx` |
| `probgym` | Olasılık Spor Salonu | Kesin cevaplı olasılık: bekleme süreleri, iflas, koşullama, sıra istatistikleri — Probability Gym: interview-style probability with exact answers, drawn from the Arena and v2 families. | alan sayfası (modül) | — | `screens/ProbabilityGym.tsx` |
| `methods` | Zihinsel Yöntem Akademisi | Her alıştırmanın en hızlı yöntemi, alternatifleri ve çözümlü örneği — Mental Method Academy. The catalogue is generated from the drills themselves: every generator ships a fastest method and alternatives, so the worked example shown here is the same engine that grades you. | alan sayfası (modül) | — | `screens/MethodAcademy.tsx` |
| `calibration` | Tahmin ve Kalibrasyon | Hesaplanabilir büyüklüklerde %90 aralıklar ve yalnızca sonuçlandığında puanlanan tahmin günlüğü — Estimation & Calibration: 90% intervals on computable quantities + a personal forecast log. | alan sayfası (modül) | — | `screens/Calibration.tsx` |
| `stoch` | Stokastik Stüdyo | Simüle yollar, Itô kontrolleri ve Monte Carlo hatası — simülasyon olarak etiketli — Stochastic Studio: simulated paths vs theory, Itô identities by Monte Carlo, and MC pricing error. | alan sayfası (modül) | — | `screens/StochasticStudio.tsx` |
| `execlab` | Emir Defteri ve İcra Laboratuvarı | Fiyat-zaman eşleşmesi, kuyruk sırası, kayma ve optimal tasfiye — simüle — Order Book & Execution Lab — simulated limit order book and parent-order execution (Almgren–Chriss). | alan sayfası (modül) | — | `screens/ExecLab.tsx` |
| `games` | Oyun Merkezi | Oyun başına yirmi gerçek zorluk seviyesi; tanıtım, çözümlü örnek ve ilerlemenizle — Game Center: every 20-level game, its introduction, worked examples, guided practice, level ladder, personal progress and start panel. A game never starts on selection — the Start button starts it. | alan sayfası (modül) | — | `screens/GameCenter.tsx` |
| `performance` | Performans Merkezi | Kategoriler, zayıf noktalar, hız-doğruluk ve raporlar — kendi geçmişinizden — Performance Center: categories, weak points, speed vs accuracy and daily/weekly/monthly reports from stored history. | İlerleme | — | `screens/Performance.tsx` |
| `strategies` | Strateji Kütüphanesi | Her oyun için temelden ileriye yöntemler, odak stratejiniz ve kişisel öneriler — Strategy Library: every game's strategies, focus overview and recommendations in one place. | alan sayfası (modül) | — | `screens/Strategies.tsx` |
| `tmtests` | Trading Matematik Testleri | Firma formatlı zihinden matematik testleri (Optiver, Flow Traders, SIG…), hız sprintleri ve basamak formatları — Trading Math Tests: firm-format online-assessment simulations, speed sprints, digit-format tests, difficulty modes and a custom builder. Every question is generated with an exact answer; results are saved after each answ | alan sayfası (modül) | — | `screens/TradingMath.tsx` |
| `floor` | Trading Masası | Derin mülakat oyunları: gizli bilgi piyasası, botlara karşı kart masası, Kelly, ETF arbitrajı, diziler — Trading Floor: deeper interview games (original designs) — markets, betting, arbitrage, sequences. | alan sayfası (modül) | — | `screens/Floor.tsx` |
| `optlab` | Opsiyon Yapıları Lab | Cohen ve Overby’deki her strateji: kur, fiyatla, getirisini ve greeklerini oku — üretilmiş ve kitap örnekleriyle test — Option Structures Lab: every strategy from Cohen (The Bible of Options Strategies) and Overby (The Options Playbook), plus Passarelli (Trading Option Greeks) — learn the notes, see the exact payoff and greeks, and get te | alan sayfası (modül) | — | `screens/OptLab.tsx` |
| `gamble` | Kumar Matematiği Lab | Bollman’ın Büyük Dörtlüsü (rulet, craps, bakara, blackjack) ve Dittmar’ın poker matematiği — kesin olasılıklar, çözümlü testler ve YZ eğitmen — Gambling Math Lab: Bollman, Mathematics of the Big Four Casino Table Games, and Dittmar, Practical Poker Math. Lessons (paraphrased, English), generated practice and tests with worked solutions, rationale and an AI tutor | alan sayfası (modül) | Modüller (kütüphane, dersler) · Alıştırmalar (gamble/practice) · Sınavlar (gamble/test) · Araçlar (gamble/tools, gamble/sim) | `screens/Gamble.tsx` |
| `basics` | Sıfırdan Olasılık | Adım adım başlangıç kursu: her ekranda tek fikir, her fikirden sonra tek kolay soru — Courses ("Probability from scratch", "Combinatorics for gambling"): course map + a step-by-step lesson player. One idea per screen, one question after each idea; a hint after the first wrong answer, the answer after the | — | Modüller (kurslar) · Kartlar (basics/cards) | `screens/Basics.tsx` |
| `today` | Bugünün antrenmanı | Tek dokunuş: vadesi gelen kartlar, tekrar zamanı gelen hatalar, en zayıf konuların, sonra bir oyun — Today's training — one tap. Four steps chosen from the learner's own data: 1. cards that are due (spaced repetition), 2. mistakes whose retry date has come (1 day after a miss, 3 days after one correct retry), 3. the two | Bugün | Bugün | `screens/Today.tsx` |
| `mastery` | Ustalık haritası | Her konu kendi cevaplarına göre yeşil, sarı ya da kırmızı — ve en son ne zaman çalıştığın — Mastery map: every topic coloured from the learner's own answers (≥ 5 answers; accuracy over the last 20: green ≥ 85%, amber ≥ 60%, red below) and how many days since it was last practised. Tap a topic to practise it. | İlerleme | İlerleme | `screens/Mastery.tsx` |
| `books` | Kitap Akademileri | Baştan sona okunmuş dört hafıza ve öğrenme kitabı: bölüm dersleri, teknikler, kartlar, kapsam ve karşılaştırma — Book academies (route `books`): one academy per book the user supplied — Smile, Horsley, Oakley, Make It Stick. Sub-routes: `books` library · `books/compare` · `books/<id>` chapters · `books/<id>/techniques/cards/coverag | alan sayfası (modül) | — | `screens/Books.tsx` |
| `estimation` | Tahmin Laboratuvarı | Kesin değerin yanında kısayollar: hata, sapma ve aralık; süreli tahmin ve doğru kısayolu seçme — Estimation Lab (phase 5): shortcut encyclopedia (approximation vs exact, error, bias, range), timed estimates within a chosen tolerance, and "which shortcut fits?". All values are computed; the shortcut is always shown n | alan sayfası (modül) | — | `screens/Estimation.tsx` |
| `lsl` | Öğrenme Bilimi Laboratuvarı | Kendi üzerinde deneyler: tekrar okuma ve hatırlama, yığılmış ve aralıklı, bloklu ve karışık — güven puanlarıyla — Learning Science Lab (phase 2). Five two-arm experiments measured on the learner's own answers, a confidence rating before every answer, calibration across all runs, and flags for illusions of competence. Small samples a | alan sayfası (modül) | — | `screens/LearningLab.tsx` |
| `curriculum` | Müfredatlar | Matematik, kantitatif finans ve fizik: ne çalışılır, nerede — Curricula (phase 7): mathematics levels 1–10, quantitative finance and physics. Each topic says where it is trained: computed practice here, a link to the module that already covers it, or "not in the app yet". | alan sayfası (modül) | — | `screens/Curriculum.tsx` |
| `mybooks` | Kitaplarım | Herhangi bir kitabı içe aktar, bölüm bölüm geri getirerek öğren — Universal book engine (phase 6): import any TXT / Markdown / EPUB / DOCX book, split it into chapters, and learn each chapter by retrieval — free recall scored by key-term coverage, fill-in-the-blank questions, own cards | Araçlar | — | `screens/MyBooks.tsx` |
| `ghome` | Kontrol paneli | Kaldığın yerden devam et ya da ne çalışacağını seç — Dashboard (Trader Math layout): continue, three doors (Courses · Drills · Tests), activity strip, recent topics, bookmarks. | — | Bugün | `tm/GHome.tsx` |
| `gdrills` | Alıştırmalar | Her seferinde tek konu: ayarlar, istatistik, çözümlü örnek — Drills (Trader Math layout): hub of all gambling topics → topic page (settings left, statistics right, "How to play" with a worked example below) → 3-2-1 → menu-free round → result page. Rounds are ordinary gambling prac | — | Alıştırmalar (liste) · Modüller (konu sayfası) | `tm/GDrills.tsx` |
| `gcourses` | Dersler | Önce fikri öğren, sonra çalış — Courses (Trader Math layout): 28 Dec 2026 — the learning modules in order (courses and game modules, with progress), then the full topic library and reference tools. This is the app's single "Lessons" page. | — | Modüller | `tm/GCourses.tsx` |
| `mhub` | Kütüphane | Bu alanın bütün sayfaları tek yerde — Mnemonic Quant Lab library hubs in the Trader Math navigation (26 Dec 2026): one page per area (Memory, Mathematics, Finance, Trading, Intelligence, Personal) listing every page of that area as a card, with search, bookm | Hafıza / Matematik / Finans / Trading / Zekâ / Kişisel | — | `tm/MHub.tsx` |
| `notebook` | Defter | Kaydettiğin yöntemler ve önemli noktalar — Notebook (26 Dec 2026): everything saved with "Save to notebook" — AI answers, methods and important points. Filter by Methods / Important, search, read with formulas rendered, copy any note for OneNote, export all as on | Araçlar | Araçlar | `screens/Notebook.tsx` |
| `finished` | Bitirdiklerim | Tamamladığın modüller ve özetleri — Finished modules — "Bitirdiklerim" (27 Dec 2026): every lesson, Academy module and drill topic you completed, with the date, grouped, searchable. Open to revisit it, or read / write its AI module summary and copy it for | İlerleme | İlerleme | `screens/Finished.tsx` |
| `calc` | Hesap makinesi | Bilimsel, olasılık, istatistik ve finans hesap makinesi — Calculator — "Hesap makinesi" (27 Dec 2026), both apps. Three tabs: 1. Scientific: typed or keypad input, live result, DEG/RAD, 2nd functions, Ans, variables, memory, history. 2. Probability & statistics: nCr/nPr, binomi | Araçlar | Araçlar | `screens/Calculator.tsx` |
| `gmodule` | Modül | Bir oyun modülü: dersleri, alıştırmaları ve sınavı — Game module page (28 Dec 2026): everything of one game in one place, in order — book lessons → drills → optional 5-question placement test → test → "What you must know". The module strip above shows the breadcrumb, progr | — | Modüller | `tm/GModule.tsx` |
| `sheet` | Bilmen gerekenler | Bir modülün trickleri, zihinden formülleri, formülleri ve çözümlü örnekleri — "What you must know" page of a module (28 Dec 2026) — opening it closes the module once its units are finished. | — | Modüller | `screens/SheetPage.tsx` |
| `tools` | Araçlar | Hesap makinesi, hesaplayıcılar, simülatörler ve defter — Tools (28 Dec 2026): calculator, notebook and the reference tools, in one place (they left the main menu). | Araçlar | Araçlar | `screens/Tools.tsx` |
| `progress` | İlerleme | Modüller, bitenler, atlananlar, ustalık, hatalar ve geçmiş — Progress (28 Dec 2026): one page for everything about how far you are — modules by area with status and percentage, recent activity, finished, skipped (undo), mastery map, mistakes, history (and reports in MQL). The old | İlerleme | İlerleme | `screens/ProgressHub.tsx` |

## YZ giriş noktaları (hepsi tek panele gider)

- Sağ alttaki **YZ’ye sor** düğmesi, telefonda üst çubuktaki **YZ**, sol menüde **YZ asistanı**, Ctrl+J.
- Sayfada metin seçimi → Açıkla / Sezgi / Örnek / Sor… araç çubuğu (`SelectionAsk`).
- **S** tuşu ya da paneldeki kırpma düğmesi → ekrandan bölüm kesme (`Snip`).
- Ders ve alıştırmalardaki ✦ düğmeleri (`AIButton`) ve “YZ’ye sor” kartları (`AskAI`) — malzemeyi ekleyip panelde sorar.
- YZ Koçu sayfası — modu seçip paneli o modda açar.
- Modül / ders / alıştırma özeti (`ModuleSummary`) — sohbet değil, kaydedilen bir belge; Bitirdiklerim’de de görünür.
