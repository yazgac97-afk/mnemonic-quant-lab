import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SelectionAsk } from './components/SelectionAsk';
import { Snip } from './components/Snip';
import { FloatingCalculator } from './screens/Calculator';
import { ZoomControl } from './components/ZoomControl';
import { ModuleStrip, ModuleFooter } from './components/ModuleStrip';
import { onAppUpdate } from '../platform';
import { setState, useAppState, type ThemeId } from '../core/store';
import { L, useT } from '../i18n';
import { useHotkeys } from './components/kit';
import { MODULES } from './modules';
import { Menu, Search, Star, PanelLeftClose, PanelLeftOpen, ChevronDown, ChevronRight, Maximize2, Minimize2, Palette, X } from 'lucide-react';
import { ALL_ROUTES, HOME_ROUTE, HOTKEY_ORDER, NAV_ENTRIES, SCREENS, WORKSPACES, workspaceOf, type NavEntry, type Route } from './routes';
import { APP_MARK, APP_NAME, IS_GAMBLE_APP } from '../appKind';
import { Copilot } from './components/Copilot';
import { canHistoryBack, historyBack, inPageBack, noteNavigation } from './back';
import { ArrowLeft } from 'lucide-react';
import { isNativeApp } from '../platform';
import { BookOpen, ClipboardCheck, Dumbbell, GraduationCap, Sun, Check } from 'lucide-react';
import { dayKey } from '../core/daily';
import { startPhoneServices } from './phone';
import { LogoSymbol } from './components/brand';
import { CommandPalette } from './components/CommandPalette';
import { ModuleDoneToast } from './components/ModuleDoneToast';
import { lazy } from 'react';
import { requestResume, useResumeRequest } from '../core/resume';
import { TM_NAV } from './tm/mode';
import { TmSide } from './tm/TmSide';
import './tm/tm.css';
const ResumeHost = lazy(() => import('./screens/ResumeHost'));

export type { Route, ScreenProps } from './routes';

export const THEMES: { id: ThemeId; label: L }[] = [
  { id: 'desk', label: L('Spread Desk', 'Spread Desk') },
  { id: 'desk-light', label: L('Spread Desk — light', 'Spread Desk — açık') },
  { id: 'tt', label: L('Trading Workstation', 'Trading İstasyonu') },
  { id: 'tt-light', label: L('Trading Workstation — white', 'Trading İstasyonu — beyaz') },
  { id: 'obsidian', label: L('TradingView', 'TradingView') },
  { id: 'amber', label: L('Terminal Amber', 'Terminal Kehribar') },
  { id: 'navy', label: L('Midnight Navy', 'Gece Laciverti') },
  { id: 'graphite', label: L('Professional Graphite', 'Profesyonel Grafit') },
  { id: 'amoled', label: L('AMOLED Black', 'AMOLED Siyah') },
  { id: 'light', label: L('Clean Light', 'Sade Açık') },
  { id: 'hc-dark', label: L('High Contrast Dark', 'Yüksek Kontrast Koyu') },
  { id: 'hc-light', label: L('High Contrast Light', 'Yüksek Kontrast Açık') },
  { id: 'system', label: L('System', 'Sistem') },
];

function parseHash(): { r: Route; sub?: string } {
  const [r, ...rest] = location.hash.replace(/^#\/?/, '').split('/');
  const sub = rest.join('/');
  return { r: ((ALL_ROUTES as string[]).includes(r) ? r : HOME_ROUTE) as Route, sub: sub || undefined };
}

function usePrefersDark() {
  const [dark, setDark] = useState(() => (typeof matchMedia === 'undefined' ? true : matchMedia('(prefers-color-scheme: dark)').matches));
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return;
    const m = matchMedia('(prefers-color-scheme: dark)');
    const h = () => setDark(m.matches);
    m.addEventListener?.('change', h);
    return () => m.removeEventListener?.('change', h);
  }, []);
  return dark;
}

export default function App() {
  const t = useT();
  const settings = useAppState((s) => s.settings);
  const due = useAppState((s) => s.cards.filter((c) => !c.suspended && c.mem.due <= Date.now()).length);
  const daily = useAppState((s) => s.daily);
  const [{ r, sub }, setRoute] = useState(parseHash);
  const [drawer, setDrawer] = useState(false);
  const [palette, setPalette] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  useEffect(() => onAppUpdate(() => setUpdateReady(true)), []);
  useEffect(() => { startPhoneServices(); }, []);
  const [themeMenu, setThemeMenu] = useState(false);
  const [focus, setFocus] = useState(false);
  const [filter, setFilter] = useState('');
  const prefersDark = usePrefersDark();

  useEffect(() => {
    const h = () => setRoute(parseHash());
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    const theme = settings.theme === 'system' ? (prefersDark ? 'desk' : 'desk-light') : settings.theme;
    root.dataset.theme = theme;
    if (theme === 'desk' || theme === 'desk-light') root.dataset.desk = '1'; else delete root.dataset.desk;
    root.dataset.look = theme === 'desk' || theme === 'desk-light' || theme === 'tt' || theme === 'tt-light' ? 'tt' : 'classic';
    root.dataset.bidask = settings.bidAskPalette ?? 'green-red';
    root.dataset.motion = settings.reduceMotion ? 'reduce' : 'full';
    root.dataset.uiFont = settings.uiFont;
    root.dataset.numFont = settings.numFont;
    root.dataset.readingSerif = settings.readingSerif ? '1' : '0';
    root.dataset.app = IS_GAMBLE_APP ? 'alea' : 'synapse'; // per-app typography (1 Jan 2027)
    root.style.setProperty('--fs', String(settings.fontScale));
    root.style.setProperty('--fs-q', String(settings.fontScaleQuestion));
    root.style.setProperty('--fs-table', String(settings.fontScaleTable));
    root.style.setProperty('--fs-read', String(settings.fontScaleReading));
    root.style.setProperty('--fs-formula', String(settings.fontScaleFormula));
    root.lang = settings.lang;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute('content', getComputedStyle(root).getPropertyValue('--background-canvas').trim() || '#080A0D');
  }, [settings, prefersDark]);
  useEffect(() => {
    document.documentElement.style.setProperty('--accent', MODULES[r].accent);
  }, [r]);
  useEffect(() => { document.title = APP_NAME; }, []);

  // ---- Back: one behaviour for the top-bar arrow, Android's back button and Alt+←
  const [hasInPageBack, setHasInPageBack] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setHasInPageBack(!!inPageBack())); };
    const content = document.querySelector('.main .content');
    const mo = new MutationObserver(check);
    if (content) mo.observe(content, { childList: true, subtree: true });
    check();
    return () => { mo.disconnect(); cancelAnimationFrame(raf); };
  }, [r, sub]);
  const atHome = r === HOME_ROUTE && !sub;
  const canBack = hasInPageBack || !atHome;
  const back = (): boolean => {
    if (document.documentElement.classList.contains('copilot-open')) { window.dispatchEvent(new Event('mql:copilot-close')); return true; }
    if (drawer) { setDrawer(false); return true; }
    if (palette) { setPalette(false); return true; }
    if (themeMenu) { setThemeMenu(false); return true; }
    const b = inPageBack();
    if (b) { b.click(); return true; }
    if (canHistoryBack()) { historyBack(); return true; }
    if (sub) { go(r); return true; }
    if (!atHome) { go(HOME_ROUTE); return true; }
    return false;
  };
  const backRef = useRef(back);
  backRef.current = back;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); backRef.current(); } };
    window.addEventListener('keydown', onKey);
    let remove: (() => void) | undefined;
    if (isNativeApp()) {
      void import('@capacitor/app').then(({ App: CapApp }) => CapApp.addListener('backButton', () => { if (!backRef.current()) void CapApp.exitApp(); })).then((h) => { remove = () => void h.remove(); });
    }
    return () => { window.removeEventListener('keydown', onKey); remove?.(); };
  }, []);

  const go = (route: Route, s?: string) => {
    if (route !== r || s !== sub) noteNavigation();
    requestResume(null);
    setRoute({ r: route, sub: s });
    try {
      location.hash = `/${route}${s ? '/' + s : ''}`;
    } catch {
      /* sandboxed hosts may refuse hash changes */
    }
    setDrawer(false);
    const key = s ? `${route}/${s}` : route;
    setState((st) => void (st.settings.recents = [key, ...st.settings.recents.filter((k) => k !== key)].slice(0, 6)));
    document.querySelector('.main')?.scrollTo?.(0, 0);
  };

  // 31 Dec 2026: the search buttons in the menu and the phone bar open the palette
  useEffect(() => { const o = () => setPalette(true); window.addEventListener('mql:palette-open', o); return () => window.removeEventListener('mql:palette-open', o); }, []);
  const toggleSidebar = () => setState((s) => void (s.settings.sidebarCollapsed = !s.settings.sidebarCollapsed));
  useHotkeys(
    {
      'mod+l': () => setState((s) => void (s.settings.lang = s.settings.lang === 'en' ? 'tr' : 'en')),
      'mod+k': () => setPalette(true),
      'mod+\\': toggleSidebar,
      'mod+.': () => setFocus((f) => !f),
    },
    []
  );
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && focus && !palette) setFocus(false);
      if (!e.altKey) return;
      const i = '1234567890-='.indexOf(e.key);
      if (i >= 0 && HOTKEY_ORDER[i]) {
        e.preventDefault();
        go(HOTKEY_ORDER[i]);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [focus, palette]);

  const ws = workspaceOf(r);
  const currentEntry = NAV_ENTRIES.find((n) => n.route === r && n.sub === sub) ?? NAV_ENTRIES.find((n) => n.route === r && !n.sub)!;
  const C = SCREENS[r];
  const resumeId = useResumeRequest();
  // any page change (menu, back button, link) closes a reopened session; its answers are already saved
  useEffect(() => { requestResume(null); }, [r, sub]);
  const entryByKey = (k: string) => NAV_ENTRIES.find((n) => n.key === k);
  const favs = settings.favorites.map(entryByKey).filter(Boolean) as NavEntry[];
  const recents = settings.recents.map(entryByKey).filter((n): n is NavEntry => !!n && !settings.favorites.includes(n.key)).slice(0, 4);
  const collapsed = settings.sidebarCollapsed && !drawer;

  const actions = useMemo(
    () => [
      { id: 'lang', title: L('Switch language EN/TR', 'Dili değiştir EN/TR'), run: () => setState((s) => void (s.settings.lang = s.settings.lang === 'en' ? 'tr' : 'en')) },
      { id: 'focus', title: L('Toggle focus mode', 'Odak modunu aç/kapat'), run: () => setFocus((f) => !f) },
      { id: 'sidebar', title: L('Collapse / expand sidebar', 'Yan menüyü daralt / genişlet'), run: toggleSidebar },
      ...THEMES.map((th) => ({ id: `theme-${th.id}`, title: L(`Theme: ${th.label.en}`, `Tema: ${th.label.tr}`), run: () => setState((s) => void (s.settings.theme = th.id)) })),
    ],
    []
  );

  const isOn = (n: NavEntry) => n.route === r && (n.sub ?? undefined) === (sub ?? undefined);
  const NavBtn = ({ n, compact }: { n: NavEntry; compact?: boolean }) => {
    const Ic = MODULES[n.route].icon;
    const fav = settings.favorites.includes(n.key);
    return (
      <div className={`nav-row ${isOn(n) ? 'active' : ''}`} style={{ ['--mod' as string]: MODULES[n.route].accent }}>
        <button className="nav-btn" onClick={() => go(n.route, n.sub)} aria-current={isOn(n) ? 'page' : undefined} title={collapsed ? t(n.label) : undefined}>
          <span className="ico"><Ic size={16} strokeWidth={2} /></span>
          {!collapsed && <span className="nav-label">{t(n.label)}</span>}
          {!collapsed && n.route === 'srs' && !n.sub && due > 0 && <span className="tag amber">{due}</span>}
          {collapsed && n.route === 'srs' && !n.sub && due > 0 && <span className="dot-badge" aria-label={`${due}`} />}
        </button>
        {!collapsed && !compact && (
          <button className={`fav-btn ${fav ? 'on' : ''}`} aria-label={t(fav ? L('Remove from favorites', 'Favorilerden çıkar') : L('Add to favorites', 'Favorilere ekle'))} aria-pressed={fav}
            onClick={() => setState((s) => void (s.settings.favorites = fav ? s.settings.favorites.filter((k) => k !== n.key) : [...s.settings.favorites, n.key]))}>
            <Star size={13} fill={fav ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>
    );
  };

  // accent- and case-insensitive (carpma finds Çarpma, ev finds EV), every word must appear
  const fold = (x: string) => x.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const f = fold(filter.trim());
  const matches = (n: NavEntry) => { if (!f) return true; const hay = fold(`${n.label.en} ${n.label.tr} ${n.keywords ?? ''}`); return f.split(/\s+/).every((w) => hay.includes(w)); };

  if (settings.langChosen === false) return <FirstRunLanguage current={settings.lang} />;

  // Gambling Math Lab: Trader Math navigation (left menu, hubs, game pages); the previous shell stays one switch away in Settings
  if (TM_NAV) return (
    <div className={`tm-shell ${drawer ? 'tm-open' : ''}`}>
      <TmSide r={r} sub={sub} go={go} drawer={drawer} setDrawer={setDrawer} />
      <main className="main">
        <div className="content">
          {!resumeId && <ModuleStrip r={r} sub={sub} go={go} key={`ms-${r}/${sub ?? ''}`} />}
          <Suspense fallback={<div className="route-loading" role="status">{t(L('Loading…', 'Yükleniyor…'))}</div>}>
            {resumeId ? <ResumeHost id={resumeId} key={resumeId} /> : <C go={go} sub={sub} key={`${r}/${sub ?? ''}`} />}
          </Suspense>
          {!resumeId && <ModuleFooter r={r} sub={sub} go={go} />}
        </div>
      </main>
      {daily?.active && daily.day === dayKey(Date.now()) && r !== 'today' && (
        <div className="daily-bar" role="status">
          <Sun size={15} color="var(--tm-acc)" />
          <span>{t(L('Today’s training', 'Bugünün antrenmanı'))}</span>
          <button className="btn sm primary" onClick={() => { setState((s) => { if (s.daily) { s.daily.done = [...new Set([...s.daily.done, s.daily.active!])]; s.daily.active = undefined; } }); go('today'); }}><Check size={14} />{t(L('Done, back', 'Bitti, dön'))}</button>
        </div>
      )}
      <Copilot />
      <FloatingCalculator />
      <SelectionAsk />
      <Snip />
      <CommandPalette open={palette} onClose={() => setPalette(false)} go={go} actions={actions} lang={settings.lang} />
      <ModuleDoneToast go={go} />
      {updateReady && (
        <div className="update-toast" role="status">
          <span>{t(L('A new version has been downloaded.', 'Yeni bir sürüm indirildi.'))}</span>
          <button className="btn sm primary" onClick={() => location.reload()}>{t(L('Reload now', 'Şimdi yenile'))}</button>
          <button className="btn sm ghost" onClick={() => setUpdateReady(false)}>{t(L('Later', 'Sonra'))}</button>
        </div>
      )}
    </div>
  );

  return (
    <div className={`shell ${collapsed ? 'rail' : ''} ${focus ? 'focus-mode' : ''}`}>
      <aside className={`sidebar ${drawer ? 'open' : ''}`} aria-label="navigation">
        <div className="brand">
          <LogoSymbol size={collapsed ? 30 : 32} />
          {!collapsed && (
            <div>
              <div className="name">{APP_NAME}</div>
              <div className="mark">{APP_MARK}</div>
            </div>
          )}
          <button className="btn sm ghost drawer-close" onClick={() => setDrawer(false)} aria-label={t(L('Close menu', 'Menüyü kapat'))}><X size={16} /></button>
        </div>
        {!collapsed && (
          <div className="nav-search">
            <Search size={14} aria-hidden="true" />
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={t(L('Filter modules', 'Modül filtrele'))} aria-label={t(L('Filter modules', 'Modül filtrele'))} />
          </div>
        )}
        <nav className="nav">
          {!f && favs.length > 0 && (
            <div className="nav-group">
              {!collapsed && <div className="nav-group-title static">{t(L('Favorites', 'Favoriler'))}</div>}
              {favs.map((n) => <NavBtn key={'f' + n.key} n={n} compact />)}
            </div>
          )}
          {!f && !collapsed && recents.length > 0 && (
            <div className="nav-group">
              <div className="nav-group-title static">{t(L('Recent', 'Son kullanılan'))}</div>
              {recents.map((n) => <NavBtn key={'r' + n.key} n={n} compact />)}
            </div>
          )}
          {WORKSPACES.map((w) => {
            const items = NAV_ENTRIES.filter((n) => n.ws === w.id && matches(n));
            if (!items.length) return null;
            const closed = !f && settings.collapsedGroups.includes(w.id) && w.id !== ws;
            return (
              <div className="nav-group" key={w.id}>
                {!collapsed ? (
                  <button className="nav-group-title" aria-expanded={!closed} onClick={() => setState((s) => void (s.settings.collapsedGroups = closed ? s.settings.collapsedGroups.filter((x) => x !== w.id) : [...s.settings.collapsedGroups, w.id]))}>
                    {closed ? <ChevronRight size={12} /> : <ChevronDown size={12} />} {t(w.label)}
                  </button>
                ) : (
                  <div className="nav-rail-sep" aria-hidden="true" />
                )}
                {!closed && items.map((n) => <NavBtn key={n.key} n={n} />)}
              </div>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          {!collapsed && (
            <div className="seg" role="radiogroup" aria-label="language">
              {(['en', 'tr'] as const).map((l) => (
                <button key={l} className={settings.lang === l ? 'on' : ''} role="radio" aria-checked={settings.lang === l} onClick={() => setState((s) => void (s.settings.lang = l))}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          )}
          <button className="btn sm ghost rail-toggle" onClick={toggleSidebar} aria-label={t(collapsed ? L('Expand sidebar', 'Yan menüyü genişlet') : L('Collapse sidebar', 'Yan menüyü daralt'))} title="Ctrl+\">
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>
      </aside>
      {drawer && <div className="drawer-scrim" onClick={() => setDrawer(false)} aria-hidden="true" />}
      <main className="main">
        <header className="topbar">
          <button className="btn sm ghost menu-btn" onClick={() => setDrawer(!drawer)} aria-label={t(L('Menu', 'Menü'))}>
            <Menu size={18} />
          </button>
          {canBack && (
            <button className="btn sm ghost back-btn" onClick={() => back()} aria-label={t(L('Back', 'Geri'))} title={t(L('Back (Alt+←)', 'Geri (Alt+←)'))}>
              <ArrowLeft size={18} />
            </button>
          )}
          <nav className="crumb" aria-label="breadcrumb">
            <span className="crumb-ws">{t(WORKSPACES.find((w) => w.id === ws)!.label)}</span>
            <ChevronRight size={13} className="faint" aria-hidden="true" />
            {(() => { const Ic = MODULES[r].icon; return <Ic size={15} />; })()}
            <span>{t(currentEntry.label)}</span>
          </nav>
          <span className="spacer" />
          <button className="search-trigger" onClick={() => setPalette(true)} aria-label={t(L('Search (Ctrl+K)', 'Ara (Ctrl+K)'))}>
            <Search size={14} />
            <span className="st-text">{t(L('Search', 'Ara'))}</span>
            <span className="kbd">Ctrl K</span>
          </button>
          <ZoomControl />
          <div className="menu-anchor">
            <button className="btn sm ghost" onClick={() => setThemeMenu(!themeMenu)} aria-haspopup="menu" aria-expanded={themeMenu} aria-label={t(L('Theme', 'Tema'))}><Palette size={16} /></button>
            {themeMenu && (
              <div className="pop-menu" role="menu" onMouseLeave={() => setThemeMenu(false)}>
                {THEMES.map((th) => (
                  <button key={th.id} role="menuitemradio" aria-checked={settings.theme === th.id} className={settings.theme === th.id ? 'on' : ''} onClick={() => { setState((s) => void (s.settings.theme = th.id)); setThemeMenu(false); }}>
                    <span className={`theme-swatch t-${th.id}`} aria-hidden="true" /> {t(th.label)}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="btn sm ghost" onClick={() => setFocus(!focus)} aria-pressed={focus} aria-label={t(L('Focus mode (Ctrl+.)', 'Odak modu (Ctrl+.)'))} title="Ctrl+.">
            {focus ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </header>
        {focus && (
          <button className="focus-exit" onClick={() => setFocus(false)} aria-label={t(L('Exit focus mode', 'Odak modundan çık'))}>
            <Minimize2 size={14} /> {t(L('Exit focus', 'Odaktan çık'))} <span className="kbd">Esc</span>
          </button>
        )}
        <div className="content">
          {!resumeId && <ModuleStrip r={r} sub={sub} go={go} key={`ms-${r}/${sub ?? ''}`} />}
          <Suspense fallback={<div className="route-loading" role="status">{t(L('Loading…', 'Yükleniyor…'))}</div>}>
            {resumeId ? <ResumeHost id={resumeId} key={resumeId} /> : <C go={go} sub={sub} key={`${r}/${sub ?? ''}`} />}
          </Suspense>
          {!resumeId && <ModuleFooter r={r} sub={sub} go={go} />}
        </div>
      </main>
      <nav className="bottom-nav" aria-label="primary">
        {IS_GAMBLE_APP && GAMBLE_TABS.map((x) => {
          const on = r === x.r && (sub ?? undefined) === x.sub;
          return (
            <button key={x.r + (x.sub ?? '')} className={on ? 'on' : ''} onClick={() => go(x.r, x.sub)} aria-current={on ? 'page' : undefined}>
              <span className="bi">{x.icon}</span>
              {t(x.label)}
            </button>
          );
        })}
        {!IS_GAMBLE_APP && (settings.mobileTabs as Route[]).filter((id) => MODULES[id]).slice(0, 4).map((id) => {
          const Ic = MODULES[id].icon;
          return (
            <button key={id} className={r === id ? 'on' : ''} style={{ ['--mod' as string]: MODULES[id].accent }} onClick={() => go(id)} aria-current={r === id ? 'page' : undefined}>
              <span className="bi"><Ic size={19} /></span>
              {t(MODULES[id].short)}
            </button>
          );
        })}
        <button className={!IS_GAMBLE_APP && !settings.mobileTabs.includes(r) ? 'on' : ''} style={{ ['--mod' as string]: MODULES[r].accent }} onClick={() => setDrawer(true)}>
          <span className="bi"><Menu size={19} /></span>
          {t(L('More', 'Diğer'))}
        </button>
      </nav>
      {daily?.active && daily.day === dayKey(Date.now()) && r !== 'today' && (
        <div className="daily-bar" role="status">
          <Sun size={15} color="var(--accent)" />
          <span>{t(L('Today’s training', 'Bugünün antrenmanı'))}</span>
          <button className="btn sm primary" onClick={() => { setState((s) => { if (s.daily) { s.daily.done = [...new Set([...s.daily.done, s.daily.active!])]; s.daily.active = undefined; } }); go('today'); }}><Check size={14} />{t(L('Done, back', 'Bitti, dön'))}</button>
        </div>
      )}
      <Copilot />
      <FloatingCalculator />
      <SelectionAsk />
      <Snip />
      <CommandPalette open={palette} onClose={() => setPalette(false)} go={go} actions={actions} lang={settings.lang} />
      <ModuleDoneToast go={go} />
      {updateReady && (
        <div className="update-toast" role="status">
          <span>{t(L('A new version has been downloaded.', 'Yeni bir sürüm indirildi.'))}</span>
          <button className="btn sm primary" onClick={() => location.reload()}>{t(L('Reload now', 'Şimdi yenile'))}</button>
          <button className="btn sm ghost" onClick={() => setUpdateReady(false)}>{t(L('Later', 'Sonra'))}</button>
        </div>
      )}
    </div>
  );
}

/** Bottom tabs of the Gambling Math Lab app (phone layout). The fifth button opens the menu. */
const GAMBLE_TABS: { r: Route; sub?: string; icon: ReactNode; label: L }[] = [
  { r: 'basics', icon: <GraduationCap size={19} />, label: L('Step by step', 'Adım adım') },
  { r: 'gamble', icon: <BookOpen size={19} />, label: L('Library', 'Kütüphane') },
  { r: 'gamble', sub: 'practice', icon: <Dumbbell size={19} />, label: L('Practice', 'Alıştırma') },
  { r: 'gamble', sub: 'test', icon: <ClipboardCheck size={19} />, label: L('Tests', 'Testler') },
];

/** First launch of the bilingual build: pick the language once (changeable any time in the sidebar or Settings). */
function FirstRunLanguage({ current }: { current: 'en' | 'tr' }) {
  const pick = (l: 'en' | 'tr') => setState((s) => { s.settings.lang = l; s.settings.langChosen = true; }, { durable: true });
  return (
    <main className="first-run-lang" aria-labelledby="frl-h">
      <div className="panel" style={{ maxWidth: 420, width: '100%', textAlign: 'center' }}>
        <LogoSymbol size={44} />
        <h1 id="frl-h" className="mt" style={{ fontSize: '1.35em' }}>{APP_NAME}</h1>
        <p className="muted"><span lang="en">Choose your language</span> · <span lang="tr">Dilinizi seçin</span></p>
        <div className="col gap-s mt">
          <button className={`btn ${current === 'tr' ? 'primary' : ''}`} style={{ justifyContent: 'center', minHeight: 48 }} onClick={() => pick('tr')} autoFocus={current === 'tr'} lang="tr">Türkçe</button>
          <button className={`btn ${current === 'en' ? 'primary' : ''}`} style={{ justifyContent: 'center', minHeight: 48 }} onClick={() => pick('en')} autoFocus={current === 'en'} lang="en">English</button>
        </div>
        <p className="small faint mt"><span lang="en">You can switch at any time in the menu or Settings.</span><br /><span lang="tr">Dili istediğiniz zaman menüden veya Ayarlar’dan değiştirebilirsiniz.</span></p>
      </div>
    </main>
  );
}
