/** Visual identity per module: icon, accent colour and tagline. */
import {
  LayoutDashboard, GraduationCap, Brain, Calculator, Sigma, Library, Swords, FlaskConical, Sparkles, Repeat2, Activity, Lightbulb, Settings2, Shapes, Percent, ArrowLeftRight, CandlestickChart, Layers, Spline, Waves, Landmark, ShieldAlert, NotebookPen, Dices, BookOpenCheck, Gauge, Waypoints, ListOrdered, Gamepad2, Timer, Store, Spade, type LucideIcon,
} from 'lucide-react';
import { L } from '../i18n/core';

export type ModuleId = 'dashboard' | 'academy' | 'memory' | 'math' | 'advmath' | 'vault' | 'arena' | 'lab' | 'coach' | 'srs' | 'analytics' | 'settings'
  | 'annual' | 'fxcarry' | 'futures' | 'indexlab' | 'options' | 'vol' | 'fixed' | 'risk'
  | 'mistakes' | 'probgym' | 'methods' | 'calibration' | 'stoch' | 'execlab' | 'games' | 'performance' | 'strategies' | 'tmtests' | 'floor' | 'optlab' | 'gamble' | 'basics';

export interface ModuleIdentity {
  icon: LucideIcon;
  accent: string;
  label: L;
  short: L;
  tagline: L;
}

export const MODULES: Record<ModuleId, ModuleIdentity> = {
  dashboard: { icon: LayoutDashboard, accent: '#4fc3d9', label: L('Dashboard', 'Panel'), short: L('Home', 'Ana'), tagline: L('Your training at a glance', 'Antrenmanınıza genel bakış') },
  academy: { icon: GraduationCap, accent: '#a594ff', label: L('Memory Academy', 'Hafıza Akademisi'), short: L('Academy', 'Akademi'), tagline: L('Learn the technique before you are tested on it', 'Test edilmeden önce tekniği öğrenin') },
  memory: { icon: Brain, accent: '#4fd1c5', label: L('Memory Gym', 'Hafıza Spor Salonu'), short: L('Memory', 'Hafıza'), tagline: L('Procedural memory drills with adaptive difficulty', 'Uyarlanabilir zorlukta prosedürel hafıza alıştırmaları') },
  math: { icon: Calculator, accent: '#e8b04f', label: L('Quick Math Gym', 'Hızlı Matematik'), short: L('Math', 'Matematik'), tagline: L('Faster methods, verified answers', 'Daha hızlı yöntemler, doğrulanmış cevaplar') },
  advmath: { icon: Sigma, accent: '#7ea6ff', label: L('Advanced Mathematics', 'İleri Matematik'), short: L('Adv. Math', 'İleri Mat.'), tagline: L('Intuition, derivation, visualisation, practice', 'Sezgi, türetme, görselleştirme, pratik') },
  vault: { icon: Library, accent: '#d6b46d', label: L('Formula Vault', 'Formül Kasası'), short: L('Vault', 'Kasa'), tagline: L('Every formula with derivation, shortcut and recall', 'Her formül türetme, kısayol ve hatırlama ile') },
  arena: { icon: Swords, accent: '#f07f6e', label: L('Trading Interview Arena', 'Trading Mülakat Arenası'), short: L('Arena', 'Arena'), tagline: L('Quote, price and reason under pressure', 'Baskı altında kote et, fiyatla, akıl yürüt') },
  lab: { icon: FlaskConical, accent: '#63c98f', label: L('Trading & Derivatives Lab', 'Trading ve Türev Lab'), short: L('Lab', 'Lab'), tagline: L('Desk calculations with explicit conventions', 'Açık konvansiyonlarla masa hesapları') },
  coach: { icon: Sparkles, accent: '#e08ee0', label: L('AI Cognitive Coach', 'Yapay Zekâ Koçu'), short: L('Coach', 'Koç'), tagline: L('Personal tutoring with engine-verified numbers', 'Motorla doğrulanmış sayılarla kişisel eğitmen') },
  srs: { icon: Repeat2, accent: '#46c9a8', label: L('Spaced Repetition', 'Aralıklı Tekrar'), short: L('Review', 'Tekrar'), tagline: L('Review just before you would forget', 'Unutmak üzereyken tekrar edin') },
  analytics: { icon: Activity, accent: '#5ea9ff', label: L('Performance Analytics', 'Performans Analitiği'), short: L('Stats', 'Analiz'), tagline: L('Only statistics your own data supports', 'Yalnızca kendi verinizin desteklediği istatistikler') },
  annual: { icon: Percent, accent: '#7fb2ff', label: L('Annualisation Lab', 'Yıllıklandırma Lab'), short: L('Annual.', 'Yıllık.'), tagline: L('Simple, effective, continuous and daily-compounded — side by side, never swapped', 'Basit, efektif, sürekli ve günlük bileşik — yan yana, asla yer değiştirmeden') },
  fxcarry: { icon: ArrowLeftRight, accent: '#5fc6b0', label: L('FX & Carry', 'Döviz ve Taşıma'), short: L('FX', 'Döviz'), tagline: L('Interest parity, executable implied funding, hedged and unhedged carry', 'Faiz paritesi, işlem yapılabilir zımni fonlama, hedge’li ve hedge’siz taşıma') },
  futures: { icon: CandlestickChart, accent: '#e39b5b', label: L('Equity Futures', 'Pay Vadeli'), short: L('Futures', 'Vadeli'), tagline: L('Basis, dividends, maturities and executable cash-and-carry legs', 'Baz, temettü, vadeler ve işlem yapılabilir nakit-ve-taşı bacakları') },
  indexlab: { icon: Layers, accent: '#b9a3f0', label: L('Index Replication', 'Endeks Replikasyonu'), short: L('Index', 'Endeks'), tagline: L('Index methodologies, divisors, baskets and futures arbitrage', 'Endeks metodolojileri, bölenler, sepetler ve vadeli arbitrajı') },
  options: { icon: Spline, accent: '#f28fa6', label: L('Options & Greeks', 'Opsiyonlar ve Greekler'), short: L('Options', 'Opsiyon'), tagline: L('Strategies, pricing models with stated assumptions, hedging', 'Stratejiler, varsayımları açık fiyatlama modelleri, hedge') },
  vol: { icon: Waves, accent: '#6fc3e8', label: L('Volatility Lab', 'Volatilite Lab'), short: L('Vol', 'Vol'), tagline: L('Historical, EWMA, term structure, forward variance, skew', 'Tarihsel, EWMA, vade yapısı, forward varyans, çarpıklık') },
  fixed: { icon: Landmark, accent: '#d8c27a', label: L('Fixed Income', 'Sabit Getiri'), short: L('Bonds', 'Tahvil'), tagline: L('Dated cash flows, clean/dirty, duration, curves and swaps', 'Tarihli nakit akışları, temiz/kirli, durasyon, eğriler ve swaplar') },
  basics: { icon: GraduationCap, accent: '#2962ff', label: L('Probability from scratch', 'Sıfırdan Olasılık'), short: L('Basics', 'Temel'), tagline: L('A step-by-step beginner course: one idea per screen, one easy question after each', 'Adım adım başlangıç kursu: her ekranda tek fikir, her fikirden sonra tek kolay soru') },
  probgym: { icon: Dices, accent: '#7fd38a', label: L('Probability Gym', 'Olasılık Spor Salonu'), short: L('Probability', 'Olasılık'), tagline: L('Exact-answer probability: waiting times, ruin, conditioning, order statistics', 'Kesin cevaplı olasılık: bekleme süreleri, iflas, koşullama, sıra istatistikleri') },
  methods: { icon: BookOpenCheck, accent: '#9fb7ff', label: L('Mental Method Academy', 'Zihinsel Yöntem Akademisi'), short: L('Methods', 'Yöntemler'), tagline: L('Every drill’s fastest method, alternatives and a worked example', 'Her alıştırmanın en hızlı yöntemi, alternatifleri ve çözümlü örneği') },
  calibration: { icon: Gauge, accent: '#e7c26b', label: L('Estimation & Calibration', 'Tahmin ve Kalibrasyon'), short: L('Calibration', 'Kalibrasyon'), tagline: L('90% intervals on computable quantities, and a forecast log scored only when resolved', 'Hesaplanabilir büyüklüklerde %90 aralıklar ve yalnızca sonuçlandığında puanlanan tahmin günlüğü') },
  stoch: { icon: Waypoints, accent: '#c79bff', label: L('Stochastic Studio', 'Stokastik Stüdyo'), short: L('Stochastic', 'Stokastik'), tagline: L('Simulated paths, Itô checks and Monte Carlo error — labelled as simulation', 'Simüle yollar, Itô kontrolleri ve Monte Carlo hatası — simülasyon olarak etiketli') },
  execlab: { icon: ListOrdered, accent: '#6fd0c0', label: L('Order Book & Execution Lab', 'Emir Defteri ve İcra Laboratuvarı'), short: L('Execution', 'İcra'), tagline: L('Price-time matching, queue position, slippage and optimal liquidation — simulated', 'Fiyat-zaman eşleşmesi, kuyruk sırası, kayma ve optimal tasfiye — simüle') },
  games: { icon: Gamepad2, accent: '#e2b65e', label: L('Game Center', 'Oyun Merkezi'), short: L('Games', 'Oyunlar'), tagline: L('Twenty genuine difficulty levels per game, with introductions, worked examples and your progress', 'Oyun başına yirmi gerçek zorluk seviyesi; tanıtım, çözümlü örnek ve ilerlemenizle') },
  performance: { icon: Activity, accent: '#6295f5', label: L('Performance Center', 'Performans Merkezi'), short: L('Performance', 'Performans'), tagline: L('Categories, weak points, speed vs accuracy and reports — from your own history', 'Kategoriler, zayıf noktalar, hız-doğruluk ve raporlar — kendi geçmişinizden') },
  tmtests: { icon: Timer, accent: '#f0a35e', label: L('Trading Math Tests', 'Trading Matematik Testleri'), short: L('Math tests', 'Mat. testleri'), tagline: L('Firm-format mental-math tests (Optiver, Flow Traders, SIG…), speed sprints and digit formats', 'Firma formatlı zihinden matematik testleri (Optiver, Flow Traders, SIG…), hız sprintleri ve basamak formatları') },
  optlab: { icon: Shapes, accent: '#f5a3c0', label: L('Option Structures Lab', 'Opsiyon Yapıları Lab'), short: L('Structures', 'Yapılar'), tagline: L('Every strategy from Cohen and Overby: build it, price it, read its payoff and greeks — tested on generated and book examples', 'Cohen ve Overby’deki her strateji: kur, fiyatla, getirisini ve greeklerini oku — üretilmiş ve kitap örnekleriyle test')},
  gamble: { icon: Spade, accent: '#e8c46a', label: L('Gambling Math Lab', 'Kumar Matematiği Lab'), short: L('Gambling', 'Kumar'), tagline: L('Bollman’s Big Four (roulette, craps, baccarat, blackjack) and Dittmar’s poker math — exact probabilities, tested with solutions and an AI tutor', 'Bollman’ın Büyük Dörtlüsü (rulet, craps, bakara, blackjack) ve Dittmar’ın poker matematiği — kesin olasılıklar, çözümlü testler ve YZ eğitmen') },
  floor: { icon: Store, accent: '#7ec8a0', label: L('Trading Floor', 'Trading Masası'), short: L('Floor', 'Masa'), tagline: L('Deeper interview games: hidden-information markets, card table vs bots, Kelly, ETF arbitrage, sequences', 'Derin mülakat oyunları: gizli bilgi piyasası, botlara karşı kart masası, Kelly, ETF arbitrajı, diziler') },
  strategies: { icon: Lightbulb, accent: '#d9b44a', label: L('Strategy Library', 'Strateji Kütüphanesi'), short: L('Strategies', 'Stratejiler'), tagline: L('Methods for every game from basic to advanced, your focus strategy and personal recommendations', 'Her oyun için temelden ileriye yöntemler, odak stratejiniz ve kişisel öneriler') },
  mistakes: { icon: NotebookPen, accent: '#f2b36b', label: L('Mistake Notebook', 'Hata Defteri'), short: L('Mistakes', 'Hatalar'), tagline: L('Every miss, why it may have happened, and the exact question to retry', 'Her hata, olası nedeni ve tekrar denenecek aynı soru') },
  risk: { icon: ShieldAlert, accent: '#ef8a73', label: L('Portfolio & Risk', 'Portföy ve Risk'), short: L('Risk', 'Risk'), tagline: L('Covariance checks, VaR/ES, Kelly, performance and stress', 'Kovaryans kontrolleri, RMD/BK, Kelly, performans ve stres') },
  settings: { icon: Settings2, accent: '#9aa4b0', label: L('Settings', 'Ayarlar'), short: L('Settings', 'Ayarlar'), tagline: L('Language, appearance, data and integrations', 'Dil, görünüm, veri ve entegrasyonlar') },
};
