/**
 * MQL 2.0 information architecture. Routes are grouped into workspaces; screens load lazily
 * (route-based code splitting). Route ids of v0.2 are unchanged so bookmarks, the Alt+number
 * shortcuts and stored "recent" entries keep working.
 */
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { L } from '../i18n/core';
import { MODULES, type ModuleId } from './modules';
import { IS_GAMBLE_APP } from '../appKind';
import { TM_NAV } from './tm/mode';
import { initCatalog } from '../core/curriculum';
import { GROUP_NAME } from '../engines/gamble/questions';

export type Route = ModuleId;
export interface ScreenProps {
  go: (r: Route, sub?: string) => void;
  sub?: string;
}

export type WorkspaceId = 'today' | 'memory' | 'math' | 'finance' | 'trading' | 'intel' | 'personal';

const FULL_WORKSPACES: { id: WorkspaceId; label: L }[] = [
  { id: 'today', label: L('Today', 'Bugün') },
  { id: 'memory', label: L('Memory', 'Hafıza') },
  { id: 'math', label: L('Mathematics', 'Matematik') },
  { id: 'finance', label: L('Finance', 'Finans') },
  { id: 'trading', label: L('Trading', 'Trading') },
  { id: 'intel', label: L('Intelligence', 'Zekâ') },
  { id: 'personal', label: L('Personal', 'Kişisel') },
];

type Lazy = LazyExoticComponent<ComponentType<ScreenProps>>;
export const SCREENS: Record<Route, Lazy> = {
  dashboard: lazy(() => import('./screens/Dashboard')),
  academy: lazy(() => import('./screens/Academy')),
  memory: lazy(() => import('./screens/MemoryGym')),
  math: lazy(() => import('./screens/QuickMath')),
  advmath: lazy(() => import('./screens/AdvMath')),
  vault: lazy(() => import('./screens/FormulaVault')),
  arena: lazy(() => import('./screens/Arena')),
  lab: lazy(() => import('./screens/Lab')),
  coach: lazy(() => import('./screens/Coach')),
  srs: lazy(() => import('./screens/Srs')),
  analytics: lazy(() => import('./screens/Analytics')),
  settings: lazy(() => import('./screens/Settings')),
  annual: lazy(() => import('./screens/fin/AnnualLab')),
  fxcarry: lazy(() => import('./screens/fin/FxCarry')),
  futures: lazy(() => import('./screens/fin/EquityFutures')),
  indexlab: lazy(() => import('./screens/fin/IndexLab')),
  options: lazy(() => import('./screens/fin/OptionsLab')),
  vol: lazy(() => import('./screens/fin/VolLab')),
  fixed: lazy(() => import('./screens/fin/FixedIncomeLab')),
  risk: lazy(() => import('./screens/fin/RiskLab')),
  mistakes: lazy(() => import('./screens/Mistakes')),
  history: lazy(() => import('./screens/History')),
  probgym: lazy(() => import('./screens/ProbabilityGym')),
  methods: lazy(() => import('./screens/MethodAcademy')),
  calibration: lazy(() => import('./screens/Calibration')),
  stoch: lazy(() => import('./screens/StochasticStudio')),
  execlab: lazy(() => import('./screens/ExecLab')),
  games: lazy(() => import('./screens/GameCenter')),
  performance: lazy(() => import('./screens/Performance')),
  strategies: lazy(() => import('./screens/Strategies')),
  tmtests: lazy(() => import('./screens/TradingMath')),
  floor: lazy(() => import('./screens/Floor')),
  optlab: lazy(() => import('./screens/OptLab')),
  gamble: lazy(() => import('./screens/Gamble')),
  basics: lazy(() => import('./screens/Basics')),
  today: lazy(() => import('./screens/Today')),
  mastery: lazy(() => import('./screens/Mastery')),
  books: lazy(() => import('./screens/Books')),
  estimation: lazy(() => import('./screens/Estimation')),
  lsl: lazy(() => import('./screens/LearningLab')),
  curriculum: lazy(() => import('./screens/Curriculum')),
  mybooks: lazy(() => import('./screens/MyBooks')),
  social: lazy(() => import('./screens/Social').then((m) => ({ default: m.SocialAcademy }))),
  resilience: lazy(() => import('./screens/Social').then((m) => ({ default: m.ResilienceAcademy }))),
  ghome: lazy(() => import('./tm/GHome')),
  gdrills: lazy(() => import('./tm/GDrills')),
  gcourses: lazy(() => import('./tm/GCourses')),
  mhub: lazy(() => import('./tm/MHub')),
  notebook: lazy(() => import('./screens/Notebook')),
  finished: lazy(() => import('./screens/Finished')),
  recall: lazy(() => import('./screens/Recall')),
  calc: lazy(() => import('./screens/Calculator')),
  gmodule: lazy(() => import('./tm/GModule')),
  sheet: lazy(() => import('./screens/SheetPage')),
  tools: lazy(() => import('./screens/Tools')),
  progress: lazy(() => import('./screens/ProgressHub')),
};

/** A navigation entry: a route, optionally with a sub-route (e.g. academy/major). */
export interface NavEntry {
  key: string; // unique: "route" or "route/sub"
  route: Route;
  sub?: string;
  ws: WorkspaceId;
  label: L;
  keywords?: string;
}

const e = (route: Route, ws: WorkspaceId, sub?: string, label?: L, keywords?: string): NavEntry => ({
  key: sub ? `${route}/${sub}` : route,
  route,
  sub,
  ws,
  label: label ?? MODULES[route].label,
  keywords,
});

/** Order inside each workspace = sidebar order. Every v0.2 module is present. */
const FULL_NAV: NavEntry[] = [
  e('dashboard', 'today', undefined, L('Command Center', 'Komuta Merkezi'), 'dashboard panel home today plan'),
  e('today', 'today', undefined, undefined, 'today daily session training plan one tap bugün günlük antrenman seans'),
  e('mastery', 'today', undefined, undefined, 'mastery map heatmap weak topics green amber red ustalık haritası zayıf konular'),
  e('basics', 'today', undefined, undefined, 'probability basics beginner course start from scratch olasılık sıfırdan başlangıç kurs ders'),
  e('basics', 'today', 'combi', L('Combinatorics for gambling', 'Kumar için kombinatorik'), 'combinatorics counting permutations combinations lottery keno binomial kombinatorik sayma permütasyon kombinasyon loto'),
  e('basics', 'today', 'cards', L('Memory cards', 'Hafıza kartları'), 'memory cards flashcards spaced repetition mnemonics hafıza kartları tekrar'),
  e('srs', 'today', 'review', L('Due Reviews', 'Vadesi Gelen Tekrarlar'), 'flashcards fsrs due'),
  e('academy', 'memory', undefined, undefined, 'lessons loci major pao'),
  e('books', 'memory', undefined, undefined, 'books academy reading unlimited memory horsley memory palace smile mind for numbers oakley make it stick brown roediger mcdaniel kitap akademi'),
  e('books', 'memory', 'compare', L('Books compared', 'Kitaplar karşılaştırma'), 'compare books agree differ conflict karşılaştır kitap'),
  e('mybooks', 'memory', undefined, undefined, 'my books import epub docx txt markdown any book chapter recall kitaplarım içe aktar'),
  e('lsl', 'memory', undefined, undefined, 'learning science lab experiment rereading retrieval spacing interleaving recognition recall confidence calibration illusion of competence öğrenme bilimi deney'),
  e('memory', 'memory', undefined, undefined, 'games digit span names faces cards order book'),
  e('academy', 'memory', 'loci', L('Memory Palace', 'Hafıza Sarayı'), 'loci palace route'),
  e('academy', 'memory', 'major', L('Major System', 'Major Sistemi'), 'phonetic dictionary decoder'),
  e('academy', 'memory', 'pao', L('PAO', 'PAO'), 'person action object'),
  e('math', 'math', undefined, L('Mental Math', 'Zihinsel Matematik'), 'quick math sprint arithmetic shortcuts carpma çarpma multiplication toplama addition kesir yüzde fraction percent'),
  e('tmtests', 'math', undefined, undefined, 'trading math test optiver flow traders akuna sig maven peak6 da vinci all options blackedge eclipse zetamac tradermath 80 in 8 sprint digit 2x2 3x3 multiplication division addition subtraction çarpma bölme toplama çıkarma'),
  e('games', 'math', undefined, undefined, 'games 20 levels difficulty tutorial multiplication percentages estimation probability bid ask oyun seviye'),
  e('methods', 'math', undefined, undefined, 'method shortcut technique trick yöntem kısayol'),
  e('advmath', 'math', undefined, undefined, 'calculus linear algebra bayes stochastic'),
  e('probgym', 'math', undefined, undefined, 'probability dice coins ruin waiting expectation olasılık ev expected value beklenen değer'),
  e('gamble', 'math', undefined, undefined, 'gambling casino roulette craps baccarat blackjack poker holdem omaha odds house advantage card counting martingale bollman dittmar kumar rulet zar bakara ev expected value beklenen değer'),
  e('stoch', 'math', undefined, undefined, 'brownian ito gbm ou monte carlo paths stochastic'),
  e('estimation', 'math', undefined, undefined, 'estimation approximation shortcut taylor binomial rule of 72 sqrt duration atm option delta gamma fx forward tahmin yaklaşım kısayol'),
  e('curriculum', 'math', undefined, undefined, 'curriculum mathematics algebra calculus linear algebra statistics physics quantum relativity quant finance müfredat matematik fizik'),
  e('calibration', 'intel', undefined, undefined, 'estimation fermi confidence interval forecast brier calibration'),
  e('vault', 'finance', undefined, undefined, 'formulas formula vault'),
  e('annual', 'finance', undefined, undefined, 'annualization annualisation yield simple effective continuous yıllık'),
  e('fxcarry', 'finance', undefined, undefined, 'fx forward cip carry usdtry implied funding swap points cross pip'),
  e('futures', 'finance', undefined, undefined, 'ssf single stock futures basis dividend viop cash and carry'),
  e('indexlab', 'finance', undefined, undefined, 'index divisor basket replication arbitrage weights'),
  e('options', 'finance', undefined, undefined, 'options greeks strategy straddle bsm black binomial monte carlo implied vol hedge opsiyon opsiyonlar option'),
  e('optlab', 'finance', undefined, undefined, 'option structures strategies cohen overby bible playbook payoff breakeven max profit loss greeks spread butterfly condor straddle strangle collar ladder ratio backspread calendar diagonal box combo synthetic opsiyon yapı strateji opsiyon opsiyon yapıları option'),
  e('vol', 'finance', undefined, undefined, 'volatility ewma term structure skew smile forward variance'),
  e('fixed', 'finance', undefined, undefined, 'bond duration convexity dv01 yield curve swap accrued clean dirty'),
  e('risk', 'finance', undefined, undefined, 'portfolio var expected shortfall kelly sharpe drawdown stress covariance pca'),
  e('lab', 'finance', undefined, L('Desk Calculators (v0.2)', 'Masa Hesapları (v0.2)'), 'fx forward futures options bonds risk scenario calendar'),
  e('arena', 'trading', undefined, undefined, 'interview market making mock'),
  e('arena', 'trading', 'full', L('Full mock interview', 'Tam deneme mülakatı'), 'full mock interview math test market making ai follow up report card tam deneme mülakatı karne'),
  e('floor', 'trading', undefined, undefined, 'trading floor market making cards dice product table bots kelly betting next card etf arbitrage creation redemption live total basketball rank likelihood sequences kart zar masa bahis arbitraj dizi'),
  e('execlab', 'trading', undefined, undefined, 'order book lob limit market queue slippage execution twap vwap almgren chriss implementation shortfall'),
  e('performance', 'intel', undefined, undefined, 'performance reports daily weekly monthly weak points records progress rapor'),
  e('strategies', 'intel', undefined, undefined, 'strategies methods techniques recommendations advanced strateji yöntem öneri teknik'),
  e('mistakes', 'intel', undefined, undefined, 'mistake notebook errors retry wrong answers hata defteri'),
  e('notebook', 'intel', undefined, undefined, 'notebook notes saved methods important onenote defter not kayıt yöntem önemli'),
  e('finished', 'intel', undefined, undefined, 'finished completed modules done summary bitirdiklerim tamamlanan modül özet'),
  e('recall', 'intel', undefined, undefined, 'recall review lessons spaced check tekrar ders hatırlama kontrol'),
  e('calc', 'math', undefined, undefined, 'calculator scientific probability statistics finance odds kelly binomial normal hesap makinesi bilimsel olasılık istatistik finans oran'),
  e('progress', 'intel', undefined, undefined, 'progress modules finished skipped mastery mistakes history ilerleme modüller bitirdiklerim atlananlar ustalık hatalar geçmiş'),
  e('tools', 'intel', undefined, undefined, 'tools calculator notebook simulators calculators araçlar hesap makinesi defter simülatör hesaplayıcı'),
  e('coach', 'intel', undefined, L('AI Coach', 'YZ Koçu'), 'ai coach tutor claude professor yz koç profesör yapay zeka'),
  e('social', 'personal', undefined, undefined, 'social intelligence body language observation interpretation scenarios conversation rapport sosyal zeka beden dili senaryo'),
  e('resilience', 'personal', undefined, undefined, 'fear anxiety resilience exposure ladder thought record cognitive distortions korku kaygı dayanıklılık maruz kalma düşünce kaydı'),
  e('srs', 'personal', undefined, undefined, 'spaced repetition flashcards'),
  e('analytics', 'personal', undefined, undefined, 'stats performance'),
  e('history', 'personal', undefined, undefined, 'results history saved sessions done exercises sonuçlar geçmiş yapılanlar kayıt'),
  e('settings', 'personal', undefined, undefined, 'preferences theme language backup sync'),
];

/** Gambling Math Lab (separate app): the course, the two gambling books and settings only. */
const GAMBLE_WORKSPACES: { id: WorkspaceId; label: L }[] = [
  { id: 'today', label: L('Start here', 'Buradan başla') },
  { id: 'math', label: L('Bollman · Dittmar', 'Bollman · Dittmar') },
  { id: 'personal', label: L('App', 'Uygulama') },
];
const GAMBLE_NAV: NavEntry[] = [
  ...(TM_NAV ? [
    e('ghome', 'today', undefined, undefined, 'dashboard home kontrol paneli ana sayfa'),
    e('gdrills', 'math', undefined, undefined, 'drills practice topics alıştırmalar konular ev expected value beklenen değer zar dice rulet roulette poker blackjack bakara craps'),
    e('gcourses', 'today', undefined, undefined, 'courses lessons dersler kurs'),
  ] : []),
  e('today', 'today', undefined, undefined, 'today daily session training plan bugün günlük antrenman seans'),
  e('basics', 'today', undefined, L('Step-by-step course', 'Adım adım kurs'), 'probability basics beginner course step by step olasılık sıfırdan kurs adım adım'),
  e('basics', 'today', 'combi', L('Combinatorics for gambling', 'Kumar için kombinatorik'), 'combinatorics counting permutations combinations lottery keno binomial kombinatorik sayma permütasyon kombinasyon loto'),
  e('basics', 'today', 'cards', L('Memory cards', 'Hafıza kartları'), 'memory cards flashcards spaced repetition mnemonics hafıza kartları tekrar'),
  e('gamble', 'math', undefined, L('Topic library', 'Konu kütüphanesi'), 'lessons chapters library topics bollman dittmar dersler bölümler kütüphane konu'),
  e('gamble', 'math', 'practice', L('Practice', 'Alıştırma'), 'practice exercises drills alıştırma ev expected value beklenen değer zar dice olasılık'),
  e('gamble', 'math', 'test', L('Tests', 'Testler'), 'test exam sınav'),
  e('gamble', 'math', 'tools', L('Calculators', 'Hesaplayıcılar'), 'calculator simulator hesaplayıcı'),
  e('gamble', 'math', 'sim', L('Trainers', 'Simülatörler'), 'blackjack basic strategy trainer poker odds outs bankroll kelly risk of ruin simulator simülatör kasa iflas'),
  e('mastery', 'personal', undefined, undefined, 'mastery map weak topics ustalık haritası zayıf konular'),
  e('recall', 'personal', undefined, undefined, 'lesson review spaced repetition quick check due ders tekrarı hızlı kontrol aralıklı tekrar'),
  e('mistakes', 'personal', undefined, undefined, 'mistake notebook errors retry wrong answers hata defteri'),
  e('notebook', 'personal', undefined, undefined, 'notebook notes saved methods important onenote defter not kayıt yöntem önemli'),
  e('finished', 'personal', undefined, undefined, 'finished completed modules done summary bitirdiklerim tamamlanan modül özet'),
  e('calc', 'math', undefined, undefined, 'calculator scientific probability statistics finance odds kelly binomial normal hesap makinesi bilimsel olasılık istatistik finans oran'),
  e('history', 'personal', undefined, undefined, 'results history saved sessions done exercises sonuçlar geçmiş yapılanlar kayıt'),
  e('progress', 'personal', undefined, undefined, 'progress modules finished skipped mastery mistakes history ilerleme modüller bitirdiklerim atlananlar ustalık hatalar geçmiş'),
  e('tools', 'personal', undefined, undefined, 'tools calculator notebook simulators calculators araçlar hesap makinesi defter simülatör hesaplayıcı'),
  ...(['arith', 'prob', 'combi', 'betting', 'roulette', 'craps', 'baccarat', 'blackjack', 'holdem', 'omaha'] as const).map((g) => e('gmodule', 'math', g, L(GROUP_NAME[g][0], GROUP_NAME[g][1]), `module modül ${GROUP_NAME[g][0]} ${GROUP_NAME[g][1]}`)),
  e('settings', 'personal', undefined, undefined, 'preferences theme language backup'),
];

export const WORKSPACES = IS_GAMBLE_APP ? GAMBLE_WORKSPACES : FULL_WORKSPACES;
export const NAV_ENTRIES: NavEntry[] = IS_GAMBLE_APP ? GAMBLE_NAV : FULL_NAV;
/** Mnemonic Quant Lab pages grouped by area (the Trader Math library hubs read this) */
export const MQL_NAV: NavEntry[] = FULL_NAV;
export const MQL_WORKSPACES = FULL_WORKSPACES;
/** the module catalog (core/curriculum) reads the MQL page labels from here */
initCatalog(FULL_NAV);

/** v0.2 Alt+1…0,−,= order (kept for muscle memory). */
export const HOTKEY_ORDER: Route[] = IS_GAMBLE_APP ? ['basics', 'gamble', 'settings', 'today'] : ['dashboard', 'academy', 'memory', 'math', 'advmath', 'vault', 'arena', 'lab', 'coach', 'srs', 'analytics', 'settings'];

export const ALL_ROUTES = (IS_GAMBLE_APP ? ['basics', 'gamble', 'settings', 'today', 'mastery', 'mistakes', 'history', 'notebook', 'finished', 'recall', 'calc', 'sheet', 'tools', 'progress', ...(TM_NAV ? ['ghome', 'gdrills', 'gcourses', 'gmodule'] : [])] : Object.keys(SCREENS).filter((k) => !['ghome', 'gdrills', 'gcourses', 'gmodule', ...(TM_NAV ? [] : ['mhub'])].includes(k))) as Route[];
export const HOME_ROUTE: Route = IS_GAMBLE_APP ? (TM_NAV ? 'ghome' : 'gamble') : 'dashboard';
export function workspaceOf(r: Route): WorkspaceId {
  return NAV_ENTRIES.find((n) => n.route === r && !n.sub)?.ws ?? NAV_ENTRIES.find((n) => n.route === r)?.ws ?? 'today';
}
