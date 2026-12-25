/** Left menu of the Trader Math navigation (phone: drawer from a large ☰ button; the back gesture closes it). */
import { L, useT } from '../../i18n';
import { setState, useAppState } from '../../core/store';
import type { Route } from '../routes';
import { LogoSymbol } from '../components/brand';
import { APP_NAME } from '../../appKind';
import { LayoutDashboard, CalendarCheck, TriangleAlert, Layers, Dumbbell, Gamepad2, Calculator, ClipboardCheck, BookOpen, TrendingUp, History, Settings2, Sparkles, PanelLeft } from 'lucide-react';
import type { ReactNode } from 'react';

type Item = { key: string; r: Route; sub?: string; icon: ReactNode; label: L };
const I = 18;
const NAV: [L | null, Item[]][] = [
  [null, [{ key: 'home', r: 'ghome', icon: <LayoutDashboard size={I} />, label: L('Dashboard', 'Kontrol paneli') }]],
  [L('Practice', 'Çalışma'), [
    { key: 'daily', r: 'today', icon: <CalendarCheck size={I} />, label: L('Daily plan', 'Günlük plan') },
    { key: 'mistakes', r: 'mistakes', icon: <TriangleAlert size={I} />, label: L('Mistakes', 'Hatalar') },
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
    { key: 'history', r: 'history', icon: <History size={I} />, label: L('History', 'Geçmiş') },
  ]],
];

/** Which menu item a page belongs to (lessons → Courses, a drill page → Drills…). */
export function activeKey(r: Route, sub?: string): string {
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
          {langBtn('tm-side-l')}
        </div>
      </nav>
      {drawer && <div className="tm-side-x" onClick={() => setDrawer(false)} aria-hidden="true" />}
    </>
  );
}
