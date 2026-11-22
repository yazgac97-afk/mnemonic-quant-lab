import { useEffect, useState, type ComponentType } from 'react';
import { setState, useAppState } from '../core/store';
import { L, UI, useT } from '../i18n';
import { useHotkeys } from './components/kit';
import { MODULES } from './modules';
import { Menu } from 'lucide-react';
import Dashboard from './screens/Dashboard';
import Academy from './screens/Academy';
import MemoryGym from './screens/MemoryGym';
import QuickMath from './screens/QuickMath';
import AdvMath from './screens/AdvMath';
import FormulaVault from './screens/FormulaVault';
import Arena from './screens/Arena';
import Lab from './screens/Lab';
import Coach from './screens/Coach';
import Srs from './screens/Srs';
import Analytics from './screens/Analytics';
import SettingsScreen from './screens/Settings';

export type Route = 'dashboard' | 'academy' | 'memory' | 'math' | 'advmath' | 'vault' | 'arena' | 'lab' | 'coach' | 'srs' | 'analytics' | 'settings';
export interface ScreenProps {
  go: (r: Route, sub?: string) => void;
  sub?: string;
}

const NAV: { id: Route; label: L; C: ComponentType<ScreenProps> }[] = [
  { id: 'dashboard', label: L('Dashboard', 'Panel'), C: Dashboard },
  { id: 'academy', label: L('Memory Academy', 'Hafıza Akademisi'), C: Academy },
  { id: 'memory', label: L('Memory Gym', 'Hafıza Spor Salonu'), C: MemoryGym },
  { id: 'math', label: L('Quick Math Gym', 'Hızlı Matematik'), C: QuickMath },
  { id: 'advmath', label: L('Advanced Mathematics', 'İleri Matematik'), C: AdvMath },
  { id: 'vault', label: L('Formula Vault', 'Formül Kasası'), C: FormulaVault },
  { id: 'arena', label: L('Trading Interview Arena', 'Trading Mülakat Arenası'), C: Arena },
  { id: 'lab', label: L('Trading & Derivatives Lab', 'Trading ve Türev Lab'), C: Lab },
  { id: 'coach', label: L('AI Cognitive Coach', 'Yapay Zekâ Koçu'), C: Coach },
  { id: 'srs', label: L('Spaced Repetition', 'Aralıklı Tekrar'), C: Srs },
  { id: 'analytics', label: L('Performance Analytics', 'Performans Analitiği'), C: Analytics },
  { id: 'settings', label: L('Settings', 'Ayarlar'), C: SettingsScreen },
];

function parseHash(): { r: Route; sub?: string } {
  const [r, sub] = location.hash.replace(/^#\/?/, '').split('/');
  return { r: (NAV.some((n) => n.id === r) ? r : 'dashboard') as Route, sub: sub || undefined };
}

export default function App() {
  const t = useT();
  const settings = useAppState((s) => s.settings);
  const due = useAppState((s) => s.cards.filter((c) => !c.suspended && c.mem.due <= Date.now()).length);
  const [{ r, sub }, setRoute] = useState(parseHash);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const h = () => setRoute(parseHash());
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.dataset.motion = settings.reduceMotion ? 'reduce' : 'full';
    root.style.setProperty('--fs', String(settings.fontScale));
    root.lang = settings.lang;
  }, [settings.theme, settings.reduceMotion, settings.fontScale, settings.lang]);
  useEffect(() => {
    document.documentElement.style.setProperty('--accent', MODULES[r].accent);
  }, [r]);

  // Route state is authoritative; the hash is mirrored for bookmarks/back button where the host allows it.
  const go = (route: Route, s?: string) => {
    setRoute({ r: route, sub: s });
    try {
      location.hash = `/${route}${s ? '/' + s : ''}`;
    } catch {
      /* sandboxed hosts may refuse hash changes */
    }
    setOpen(false);
    document.querySelector('.main')?.scrollTo?.(0, 0);
  };
  // Desktop shortcuts: Alt+1..9,0 switch modules; Ctrl+L toggles language
  useHotkeys(
    {
      'mod+l': () => setState((s) => void (s.settings.lang = s.settings.lang === 'en' ? 'tr' : 'en')),
    },
    []
  );
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      const i = '1234567890-='.indexOf(e.key);
      if (i >= 0 && NAV[i]) {
        e.preventDefault();
        go(NAV[i].id);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  const current = NAV.find((n) => n.id === r)!;
  const C = current.C;
  return (
    <div className="shell">
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="navigation">
        <div className="brand">
          <div className="brand-logo">MQ</div>
          <div>
            <div className="name">{t(UI.appName)}</div>
            <div className="mark">v0.2</div>
          </div>
        </div>
        <nav className="nav">
          {NAV.map((n) => {
            const Ic = MODULES[n.id].icon;
            return (
            <button key={n.id} className={n.id === r ? 'active' : ''} onClick={() => go(n.id)} aria-current={n.id === r ? 'page' : undefined} style={{ ['--mod' as string]: MODULES[n.id].accent }}>
              <span className="ico"><Ic size={16} strokeWidth={2} /></span>
              <span style={{ flex: 1 }}>{t(n.label)}</span>
              {n.id === 'srs' && due > 0 && <span className="tag amber">{due}</span>}
            </button>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <div className="seg" role="radiogroup" aria-label="language">
            {(['en', 'tr'] as const).map((l) => (
              <button key={l} className={settings.lang === l ? 'on' : ''} onClick={() => setState((s) => void (s.settings.lang = l))}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <button className="btn sm ghost" onClick={() => setState((s) => void (s.settings.theme = s.settings.theme === 'dark' ? 'light' : 'dark'))} aria-label="theme">
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M8 1.5a6.5 6.5 0 0 1 0 13z" fill="currentColor" /></svg>
          </button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <button className="btn sm ghost menu-btn" onClick={() => setOpen(!open)} aria-label="menu">
            <Menu size={18} />
          </button>
          <span className="crumb">{(() => { const Ic = MODULES[r].icon; return <Ic size={16} />; })()}{t(current.label)}</span>
          <span className="spacer" />
          <span className="small faint hint" title="Alt+1…0 · Ctrl+L">
            <span className="kbd">Alt</span>+<span className="kbd">1…0</span> · <span className="kbd">Ctrl</span>+<span className="kbd">L</span>
          </span>
        </header>
        <div className="content">
          <C go={go} sub={sub} key={`${r}/${sub ?? ""}`} />
        </div>
      </main>
      <nav className="bottom-nav" aria-label="primary">
        {(['dashboard', 'memory', 'math', 'arena'] as Route[]).map((id) => {
          const Ic = MODULES[id].icon;
          return (
            <button key={id} className={r === id ? 'on' : ''} style={{ ['--mod' as string]: MODULES[id].accent }} onClick={() => go(id)}>
              <span className="bi"><Ic size={19} /></span>
              {t(MODULES[id].short)}
            </button>
          );
        })}
        <button className={!['dashboard', 'memory', 'math', 'arena'].includes(r) ? 'on' : ''} style={{ ['--mod' as string]: MODULES[r].accent }} onClick={() => setOpen(true)}>
          <span className="bi"><Menu size={19} /></span>
          {t(L('More', 'Diğer'))}
        </button>
      </nav>
    </div>
  );
}
