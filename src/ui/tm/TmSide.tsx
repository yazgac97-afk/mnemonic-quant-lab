/** Left menu of the Trader Math navigation (phone: drawer from a large ☰ button; the back gesture closes it). */
import { ZoomControl } from '../components/ZoomControl';
import { L, useT } from '../../i18n';
import { setState, useAppState } from '../../core/store';
import type { Route } from '../routes';
import { LogoSymbol } from '../components/brand';
import { APP_NAME } from '../../appKind';
import { LayoutDashboard, Layers, Dumbbell, ClipboardCheck, BookOpen, TrendingUp, Settings2, Sparkles, PanelLeft, Brain, Sigma, Landmark, Swords, Lightbulb, Users, Wrench, Search, Calculator } from 'lucide-react';
import { IS_GAMBLE_APP } from '../../appKind';
import { MQL_NAV } from '../routes';
import { moduleFor, moduleById } from '../../core/curriculum';
import { useEffect, useState, type ReactNode } from 'react';
import { FLOAT_EVENT, isFloatOpen, setFloatOpen } from '../screens/Calculator';

type Item = { key: string; r: Route; sub?: string; icon: ReactNode; label: L };
const I = 18;
/** 28 Dec 2026: simplified menus (≤ 10 items). Everything that left the menu is still reachable — from Tools,
 *  Progress, the dashboard, the area hubs or the search (Ctrl+K). */
const GAMBLE_MENU: [L | null, Item[]][] = [
  [null, [{ key: 'home', r: 'ghome', icon: <LayoutDashboard size={I} />, label: L('Today', 'Bugün') }]],
  [L('Learn', 'Öğren'), [
    { key: 'courses', r: 'gcourses', icon: <BookOpen size={I} />, label: L('Modules', 'Modüller') },
  ]],
  [L('Practice', 'Pratik'), [
    { key: 'drills', r: 'gdrills', icon: <Dumbbell size={I} />, label: L('Drills', 'Alıştırmalar') },
    { key: 'tests', r: 'gamble', sub: 'test', icon: <ClipboardCheck size={I} />, label: L('Tests', 'Sınavlar') },
    { key: 'cards', r: 'basics', sub: 'cards', icon: <Layers size={I} />, label: L('Flashcards', 'Kartlar') },
  ]],
  [L('More', 'Diğer'), [
    { key: 'tools', r: 'tools', icon: <Wrench size={I} />, label: L('Tools', 'Araçlar') },
    { key: 'progress', r: 'progress', icon: <TrendingUp size={I} />, label: L('Progress', 'İlerleme') },
  ]],
];
const MQL_MENU: [L | null, Item[]][] = [
  [null, [{ key: 'home', r: 'dashboard', icon: <LayoutDashboard size={I} />, label: L('Today', 'Bugün') }]],
  [L('Learn', 'Öğren'), [
    { key: 'ws:memory', r: 'mhub', sub: 'memory', icon: <Brain size={I} />, label: L('Memory', 'Hafıza') },
    { key: 'ws:math', r: 'mhub', sub: 'math', icon: <Sigma size={I} />, label: L('Mathematics', 'Matematik') },
    { key: 'ws:finance', r: 'mhub', sub: 'finance', icon: <Landmark size={I} />, label: L('Finance', 'Finans') },
    { key: 'ws:trading', r: 'mhub', sub: 'trading', icon: <Swords size={I} />, label: L('Trading', 'Trading') },
    { key: 'ws:intel', r: 'mhub', sub: 'intel', icon: <Lightbulb size={I} />, label: L('Intelligence', 'Zekâ') },
    { key: 'ws:personal', r: 'mhub', sub: 'personal', icon: <Users size={I} />, label: L('Personal', 'Kişisel') },
  ]],
  [L('More', 'Diğer'), [
    { key: 'cards', r: 'srs', sub: 'review', icon: <Layers size={I} />, label: L('Flashcards', 'Kartlar') },
    { key: 'tools', r: 'tools', icon: <Wrench size={I} />, label: L('Tools', 'Araçlar') },
    { key: 'progress', r: 'progress', icon: <TrendingUp size={I} />, label: L('Progress', 'İlerleme') },
  ]],
];
const NAV = IS_GAMBLE_APP ? GAMBLE_MENU : MQL_MENU;
const PROGRESS_ROUTES = new Set(['progress', 'mastery', 'performance', 'history', 'finished', 'mistakes', 'analytics']);
const TOOL_PAGES = new Set(['tools', 'calc', 'notebook', 'vault', 'lab', 'mybooks', 'coach']);

/** Mnemonic Quant Lab: a page's menu item (its area hub unless it has its own item). */
function mqlKey(r: Route, sub?: string): string {
  if (r === 'dashboard' || r === 'today' || r === 'recall') return 'home';
  if (PROGRESS_ROUTES.has(r)) return 'progress';
  if (TOOL_PAGES.has(r) || (r === 'books' && sub === 'compare')) return 'tools';
  if (r === 'srs' || (r === 'basics' && sub === 'cards')) return 'cards';
  if (r === 'settings') return 'settings';
  if (r === 'mhub') return `ws:${sub ?? 'memory'}`;
  if (r === 'sheet' && sub) { const m = moduleById(sub); if (m) return `ws:${m.area}`; }
  const hit = moduleFor(r, sub);
  if (hit) return `ws:${hit.mod.area}`;
  const e = MQL_NAV.find((x) => x.route === r && x.sub === sub) ?? MQL_NAV.find((x) => x.route === r);
  return e ? `ws:${e.ws === 'today' ? 'personal' : e.ws}` : '';
}

/** Which menu item a page belongs to (lessons → Lessons, a drill page → Drills…). */
export function activeKey(r: Route, sub?: string): string {
  if (!IS_GAMBLE_APP) return mqlKey(r, sub);
  if (r === 'ghome' || r === 'today' || r === 'recall') return 'home';
  if (PROGRESS_ROUTES.has(r)) return 'progress';
  if (TOOL_PAGES.has(r) || (r === 'gamble' && (sub === 'sim' || sub === 'tools'))) return 'tools';
  if (r === 'basics') return sub === 'cards' ? 'cards' : 'courses';
  // 29 Dec 2026: every page of a module lives under Modules (the breadcrumb starts there); Drills is the list only
  if (r === 'gdrills') return sub ? 'courses' : 'drills';
  if (r === 'gamble') return sub === 'test' ? 'tests' : sub === 'practice' ? 'drills' : 'courses';
  if (r === 'gcourses' || r === 'gmodule' || r === 'sheet') return 'courses';
  if (r === 'settings') return 'settings';
  return '';
}

export function TmSide({ r, sub, go, drawer, setDrawer }: { r: Route; sub?: string; go: (r: Route, sub?: string) => void; drawer: boolean; setDrawer: (v: boolean) => void }) {
  const [calcOpen, setCalcOpen] = useState(isFloatOpen);
  useEffect(() => { const f = () => setCalcOpen(isFloatOpen()); window.addEventListener(FLOAT_EVENT, f); return () => window.removeEventListener(FLOAT_EVENT, f); }, []);
  const hiddenAreas = useAppState((s) => s.hiddenAreas);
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
        {/* 29 Dec 2026: one AI button on the phone bar (screen snip is inside the AI panel; language is in the menu) */}
        <button className="tm-top-search" onClick={() => window.dispatchEvent(new Event('mql:palette-open'))} aria-label={t(L('Search', 'Ara'))}><Search size={18} /></button>
        <button className="tm-top-search" onClick={() => setFloatOpen(!isFloatOpen())} aria-label={t(L('Calculator', 'Hesap makinesi'))}><Calculator size={18} /></button>
        <button className="tm-top-ai" onClick={() => window.dispatchEvent(new Event('mql:copilot-toggle'))} aria-label={t(L('AI assistant', 'YZ asistanı'))}><Sparkles size={15} />{t(L('AI', 'YZ'))}</button>
      </header>
      <nav className={`tm-side ${collapsed ? 'sc' : ''} ${drawer ? 'open' : ''}`} aria-label={t(L('Main menu', 'Ana menü'))}>
        <div className="tm-side-h">
          <button className="tm-logo" onClick={() => { setDrawer(false); go('ghome'); }}><LogoSymbol size={26} /><span>{APP_NAME}</span></button>
          <button className="tm-side-c" aria-label={t(L('Collapse or expand the menu', 'Menüyü daralt ya da genişlet'))} title={t(L('Collapse / expand', 'Daralt / genişlet'))}
            onClick={() => (drawer ? setDrawer(false) : setState((s) => void (s.settings.sidebarCollapsed = !s.settings.sidebarCollapsed)))}><PanelLeft size={18} /></button>
        </div>
        <button className="tm-search" onClick={() => { setDrawer(false); window.dispatchEvent(new Event('mql:palette-open')); }} aria-label={t(L('Search (Ctrl+K)', 'Ara (Ctrl+K)'))} title={t(L('Search (Ctrl+K)', 'Ara (Ctrl+K)'))}>
          <Search size={15} /><span>{t(L('Search…', 'Ara…'))}</span><span className="kbd">Ctrl K</span>
        </button>
        <div className="tm-side-b">
          {NAV.map(([title, items], i) => (
            <div className="tm-sg" key={i}>
              {title && <div className="tm-sgt">{t(title)}</div>}
              {items.filter((x) => !(hiddenAreas ?? []).includes(x.key.startsWith('ws:') ? x.key.slice(3) : '')).map(item)}
            </div>
          ))}
        </div>
        <div className="tm-side-f">
          <button className={`tm-si${calcOpen ? ' on' : ''}`} title={collapsed ? t(L('Calculator', 'Hesap makinesi')) : t(L('Opens over every page; drag it by its title', 'Her sayfanın üstünde açılır; başlığından tutup taşıyabilirsin'))} aria-pressed={calcOpen} onClick={() => { setDrawer(false); setFloatOpen(!isFloatOpen()); }}>
            <span className="tm-ic"><Calculator size={I} /></span><span className="tm-sl">{t(L('Calculator', 'Hesap makinesi'))}</span>
          </button>
          <button className="tm-si" title={collapsed ? t(L('AI assistant', 'YZ asistanı')) : undefined} onClick={() => { setDrawer(false); window.dispatchEvent(new Event('mql:copilot')); }}>
            <span className="tm-ic"><Sparkles size={I} /></span><span className="tm-sl">{t(L('AI assistant', 'YZ asistanı'))}</span>
          </button>
          {item({ key: 'settings', r: 'settings', icon: <Settings2 size={I} />, label: L('Settings', 'Ayarlar') })}
          <div className="tm-foot-row">{langBtn('tm-side-l')}<ZoomControl /></div>
        </div>
      </nav>
      {drawer && <div className="tm-side-x" onClick={() => setDrawer(false)} aria-hidden="true" />}
    </>
  );
}
