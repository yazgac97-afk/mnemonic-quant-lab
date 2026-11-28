/**
 * MQL 2.0 information architecture. Routes are grouped into workspaces; screens load lazily
 * (route-based code splitting). Route ids of v0.2 are unchanged so bookmarks, the Alt+number
 * shortcuts and stored "recent" entries keep working.
 */
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { L } from '../i18n/core';
import { MODULES, type ModuleId } from './modules';

export type Route = ModuleId;
export interface ScreenProps {
  go: (r: Route, sub?: string) => void;
  sub?: string;
}

export type WorkspaceId = 'today' | 'memory' | 'math' | 'finance' | 'trading' | 'intel' | 'personal';

export const WORKSPACES: { id: WorkspaceId; label: L }[] = [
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
export const NAV_ENTRIES: NavEntry[] = [
  e('dashboard', 'today', undefined, L('Command Center', 'Komuta Merkezi'), 'dashboard panel home today plan'),
  e('srs', 'today', 'review', L('Due Reviews', 'Vadesi Gelen Tekrarlar'), 'flashcards fsrs due'),
  e('academy', 'memory', undefined, undefined, 'lessons loci major pao'),
  e('memory', 'memory', undefined, undefined, 'games digit span names faces cards order book'),
  e('academy', 'memory', 'loci', L('Memory Palace', 'Hafıza Sarayı'), 'loci palace route'),
  e('academy', 'memory', 'major', L('Major System', 'Major Sistemi'), 'phonetic dictionary decoder'),
  e('academy', 'memory', 'pao', L('PAO', 'PAO'), 'person action object'),
  e('math', 'math', undefined, L('Mental Math', 'Zihinsel Matematik'), 'quick math sprint arithmetic shortcuts'),
  e('advmath', 'math', undefined, undefined, 'calculus linear algebra bayes stochastic'),
  e('vault', 'finance', undefined, undefined, 'formulas formula vault'),
  e('lab', 'finance', undefined, L('Desk Calculators', 'Masa Hesapları'), 'fx forward futures options bonds risk scenario calendar'),
  e('arena', 'trading', undefined, undefined, 'interview market making mock'),
  e('coach', 'intel', undefined, L('AI Professor', 'YZ Profesörü'), 'ai coach tutor claude'),
  e('srs', 'personal', undefined, undefined, 'spaced repetition flashcards'),
  e('analytics', 'personal', undefined, undefined, 'stats performance'),
  e('settings', 'personal', undefined, undefined, 'preferences theme language backup sync'),
];

/** v0.2 Alt+1…0,−,= order (kept for muscle memory). */
export const HOTKEY_ORDER: Route[] = ['dashboard', 'academy', 'memory', 'math', 'advmath', 'vault', 'arena', 'lab', 'coach', 'srs', 'analytics', 'settings'];

export const ALL_ROUTES = Object.keys(SCREENS) as Route[];
export function workspaceOf(r: Route): WorkspaceId {
  return NAV_ENTRIES.find((n) => n.route === r && !n.sub)?.ws ?? NAV_ENTRIES.find((n) => n.route === r)?.ws ?? 'today';
}
