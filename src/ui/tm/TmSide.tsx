/** Left menu of the Trader Math navigation (phone: drawer from a large ☰ button; the back gesture closes it). */
import { ZoomControl } from '../components/ZoomControl';
import { L, useT } from '../../i18n';
import { setState, useAppState } from '../../core/store';
import type { Route } from '../routes';
import { LogoSymbol } from '../components/brand';
import { APP_NAME } from '../../appKind';
import { LayoutDashboard, CalendarCheck, TriangleAlert, Layers, Dumbbell, Gamepad2, Calculator, ClipboardCheck, BookOpen, TrendingUp, History, Settings2, Sparkles, PanelLeft, Brain, Sigma, Landmark, Swords, Lightbulb, Users, Activity, NotebookPen, CircleCheckBig } from 'lucide-react';
import { IS_GAMBLE_APP } from '../../appKind';
import { MQL_NAV } from '../routes';
import type { ReactNode } from 'react';

type Item = { key: string; r: Route; sub?: string; icon: ReactNode; label: L };
const I = 18;
const GAMBLE_MENU: [L | null, Item[]][] = [
  [null, [{ key: 'home', r: 'ghome', icon: <LayoutDashboard size={I} />, label: L('Dashboard', 'Kontrol paneli') }]],
  [L('Practice', 'Çalışma'), [
    { key: 'daily', r: 'today', icon: <CalendarCheck size={I} />, label: L('Daily plan', 'Günlük plan') },
    { key: 'mistakes', r: 'mistakes', icon: <TriangleAlert size={I} />, label: L('Mistakes', 'Hatalar') },
    { key: 'notebook', r: 'notebook', icon: <NotebookPen size={I} />, label: L('Notebook', 'Defter') },
    { key: 'calc', r: 'calc', icon: <Calculator size={I} />, label: L('Calculator', 'Hesap makinesi') },
    { key: 'cards', r: 'basics', sub: 'cards', icon: <Layers size={I} />, label: L('Flashcards', 'Kartlar') },
  ]],
  [L('Library', 'Kütüphane'), [
    { key: 'drills', r: 'gdrills', icon: <Dumbbell size={I} />, label: L('Drills', 'Alıştırmalar') },
    { key: 'sims', r: 'gamble', sub: 'sim', icon: <Gamepad2 size={I} />, label: L('Simulators', 'Simülatörler') },
    { key: 'tools', r: 'gamble', sub: 'tools', icon: <Calculator size={I} />, label: L('Calculators', 'Hesaplayıcılar') },
    { key: 'tests', r: 'gamble', sub: 'test', icon: <ClipboardCheck size={I} />, label: L('Tests', 'Sınavlar') },
    { key: 'courses', r: 'gcourses', icon: <BookOpen size={I} />, label: L('Courses', 'Dersler') },
  ]],
  [L('Progress', 'İlerleme'), [
    { key: 'mastery', r: 'mastery', icon: <TrendingUp size={I} />, label: L('Mastery', 'Ustalık') },
    { key: 'finished', r: 'finished', icon: <CircleCheckBig size={I} />, label: L('Finished', 'Bitirdiklerim') },
    { key: 'history', r: 'history', icon: <History size={I} />, label: L('History', 'Geçmiş') },
  ]],
];
/** Mnemonic Quant Lab (26 Dec 2026): same layout; the library areas open hub pages listing their pages */
const MQL_MENU: [L | null, Item[]][] = [
  [null, [{ key: 'home', r: 'dashboard', icon: <LayoutDashboard size={I} />, label: L('Dashboard', 'Kontrol paneli') }]],
  [L('Practice', 'Çalışma'), [
    { key: 'daily', r: 'today', icon: <CalendarCheck size={I} />, label: L('Daily plan', 'Günlük plan') },
    { key: 'mistakes', r: 'mistakes', icon: <TriangleAlert size={I} />, label: L('Mistakes', 'Hatalar') },
    { key: 'notebook', r: 'notebook', icon: <NotebookPen size={I} />, label: L('Notebook', 'Defter') },
    { key: 'calc', r: 'calc', icon: <Calculator size={I} />, label: L('Calculator', 'Hesap makinesi') },
    { key: 'cards', r: 'srs', sub: 'review', icon: <Layers size={I} />, label: L('Flashcards', 'Kartlar') },
    { key: 'course', r: 'basics', icon: <BookOpen size={I} />, label: L('Probability course', 'Olasılık kursu') },
  ]],
  [L('Library', 'Kütüphane'), [
    { key: 'ws:memory', r: 'mhub', sub: 'memory', icon: <Brain size={I} />, label: L('Memory', 'Hafıza') },
    { key: 'ws:math', r: 'mhub', sub: 'math', icon: <Sigma size={I} />, label: L('Mathematics', 'Matematik') },
    { key: 'ws:finance', r: 'mhub', sub: 'finance', icon: <Landmark size={I} />, label: L('Finance', 'Finans') },
    { key: 'ws:trading', r: 'mhub', sub: 'trading', icon: <Swords size={I} />, label: L('Trading', 'Trading') },
    { key: 'ws:intel', r: 'mhub', sub: 'intel', icon: <Lightbulb size={I} />, label: L('Intelligence', 'Zekâ') },
    { key: 'ws:personal', r: 'mhub', sub: 'personal', icon: <Users size={I} />, label: L('Personal', 'Kişisel') },
  ]],
  [L('Progress', 'İlerleme'), [
    { key: 'mastery', r: 'mastery', icon: <TrendingUp size={I} />, label: L('Mastery', 'Ustalık') },
    { key: 'performance', r: 'performance', icon: <Activity size={I} />, label: L('Performance', 'Performans') },
    { key: 'finished', r: 'finished', icon: <CircleCheckBig size={I} />, label: L('Finished', 'Bitirdiklerim') },
    { key: 'history', r: 'history', icon: <History size={I} />, label: L('History', 'Geçmiş') },
  ]],
];
const NAV = IS_GAMBLE_APP ? GAMBLE_MENU : MQL_MENU;

/** Mnemonic Quant Lab: a page's menu item (its area hub unless it has its own item). */
function mqlKey(r: Route, sub?: string): string {
  if (r === 'dashboard') return 'home';
  if (r === 'today') return 'daily';
  if (r === 'mistakes') return 'mistakes';
  if (r === 'notebook') return 'notebook';
  if (r === 'finished') return 'finished';
  if (r === 'calc') return 'calc';
  if (r === 'srs' || (r === 'basics' && sub === 'cards')) return 'cards';
  if (r === 'basics') return 'course';
  if (r === 'mhub') return `ws:${sub ?? 'memory'}`;
  if (r === 'mastery' || r === 'performance' || r === 'history' || r === 'settings') return r;
  const e = MQL_NAV.find((x) => x.route === r && x.sub === sub) ?? MQL_NAV.find((x) => x.route === r);
  return e ? `ws:${e.ws === 'today' ? 'personal' : e.ws}` : '';
}

/** Which menu item a page belongs to (lessons → Courses, a drill page → Drills…). */
export function activeKey(r: Route, sub?: string): string {
  if (!IS_GAMBLE_APP) return mqlKey(r, sub);
  if (r === 'notebook') return 'notebook';
  if (r === 'finished') return 'finished';
  if (r === 'calc') return 'calc';
  if (r === 'ghome') return 'home';
  if (r === 'today') return 'daily';
  if (r === 'mistakes') return 'mistakes';
  if (r === 'basics') return sub === 'cards' ? 'cards' : 'courses';
  if (r === 'gdrills') return 'drills';
  if (r === 'gamble') return sub === 'sim' ? 'sims' : sub === 'tools' ? 'tools' : sub === 'test' ? 'tests' : sub === 'practice' ? 'drills' : 'courses';
  if (r === 'gcourses') return 'courses';
  if (r === 'mastery') return 'mastery';
  if (r === 'history') return 'history';
  if (r === 'settings') return 'settings';
  return '';
}

export function TmSide({ r, sub, go, drawer, setDrawer }: { r: Route; sub?: string; go: (r: Route, sub?: string) => void; drawer: boolean; setDrawer: (v: boolean) => void }) {
  const t = useT();
  const lang = useAppState((s) => s.settings.lang);
  const collapsed = useAppState((s) => s.settings.sidebarCollapsed) && !drawer;
  const openMistakes = useAppState((s) => s.mistakes.filter((m) => !m.resolved).length);
  const cur = activeKey(r, sub);
  const langBtn = (cls = '') => (
    <button className={`tm-lang ${cls}`} onClick={() => setState((s) => void (s.settings.lang = s.settings.lang === 'tr' ? 'en' : 'tr'))} aria-label={lang === 'tr' ? 'English' : 'Türkçe'} title={lang === 'tr' ? 'English' : 'Türkçe'}>{lang === 'tr' ? 'EN' : 'TR'}</button>
  );
  const item = (x: Item) => {
    const on = x.key === cur;
    return (
      <button key={x.key} className={`tm-si ${on ? 'on' : ''}`} aria-current={on ? 'page' : undefined} title={collapsed ? t(x.label) : undefined} onClick={() => { setDrawer(false); go(x.r, x.sub); }}>
        <span className="tm-ic">{x.icon}</span>
        <span className="tm-sl">{t(x.label)}</span>
        {x.key === 'mistakes' && openMistakes > 0 && <b className="tm-sn">{openMistakes}</b>}
      </button>
    );
  };
  return (
    <>
      <header className="tm-top">
        <button className="tm-menu" aria-label={t(L('Menu', 'Menü'))} aria-expanded={drawer} onClick={() => setDrawer(!drawer)}><i /><i /><i /></button>
        <button className="tm-logo" onClick={() => go('ghome')}><LogoSymbol size={26} /><span>{APP_NAME}</span></button>
        <button className="tm-top-ai" onClick={() => window.dispatchEvent(new Event('mql:copilot-toggle'))} aria-label={t(L('AI coach', 'YZ koçu'))}><Sparkles size={15} />{t(L('AI', 'YZ'))}</button>
        {langBtn()}
      </header>
      <nav className={`tm-side ${collapsed ? 'sc' : ''} ${drawer ? 'open' : ''}`} aria-label={t(L('Main menu', 'Ana menü'))}>
        <div className="tm-side-h">
          <button className="tm-logo" onClick={() => { setDrawer(false); go('ghome'); }}><LogoSymbol size={26} /><span>{APP_NAME}</span></button>
          <button className="tm-side-c" aria-label={t(L('Collapse or expand the menu', 'Menüyü daralt ya da genişlet'))} title={t(L('Collapse / expand', 'Daralt / genişlet'))}
            onClick={() => (drawer ? setDrawer(false) : setState((s) => void (s.settings.sidebarCollapsed = !s.settings.sidebarCollapsed)))}><PanelLeft size={18} /></button>
        </div>
        <div className="tm-side-b">
          {NAV.map(([title, items], i) => (
            <div className="tm-sg" key={i}>
              {title && <div className="tm-sgt">{t(title)}</div>}
              {items.map(item)}
            </div>
          ))}
        </div>
        <div className="tm-side-f">
          <button className="tm-si" title={collapsed ? t(L('AI coach', 'YZ koçu')) : undefined} onClick={() => { setDrawer(false); window.dispatchEvent(new Event('mql:copilot')); }}>
            <span className="tm-ic"><Sparkles size={I} /></span><span className="tm-sl">{t(L('AI coach', 'YZ koçu'))}</span>
          </button>
          {item({ key: 'settings', r: 'settings', icon: <Settings2 size={I} />, label: L('Settings', 'Ayarlar') })}
          <div className="tm-foot-row">{langBtn('tm-side-l')}<ZoomControl /></div>
        </div>
      </nav>
      {drawer && <div className="tm-side-x" onClick={() => setDrawer(false)} aria-hidden="true" />}
    </>
  );
}
