/**
 * Persistent application state. Single versioned JSON document in localStorage
 * (works offline on web, Electron and Capacitor WebView). Export/import produce the
 * same document, and the optional sync server stores it verbatim, so every device
 * speaks one schema. Migrations run on load when `version` is older.
 */
import { useRef, useSyncExternalStore } from 'react';
import type { CardMemory, ReviewLog } from './fsrs';
import type { SkillLevel } from './adaptive';

export type { Lang } from '../i18n/core';
import type { Lang } from '../i18n/core';
export type Module = 'memory' | 'math' | 'formula' | 'arena' | 'advmath' | 'lab' | 'srs';

export interface ItemResult {
  prompt: string;
  answer: string;
  given: string;
  correct: boolean;
  ms: number;
  category: string;
  difficulty: number;
  seed?: number;
  errorTag?: string; // e.g. 'sign', 'magnitude', 'transposition', 'omission'
  gen?: string; // generator id — with seed + difficulty the item can be regenerated exactly
}

export interface SessionRecord {
  id: string;
  module: Module;
  game: string; // e.g. 'digit-span', 'sprint-60', 'mm-sim'
  startedAt: number;
  durationMs: number;
  mode?: string;
  items: ItemResult[];
  score: number;
  extra?: Record<string, number | string>;
}

export interface SrsCard {
  id: string;
  deck: string; // 'formulas' | 'major' | 'glossary' | 'custom:<name>' ...
  front: string; // may contain $LaTeX$
  back: string;
  frontTr?: string;
  backTr?: string;
  source?: string; // formula id, etc.
  mem: CardMemory;
  history: ReviewLog[];
  createdAt: number;
  suspended?: boolean;
}

export interface MemoryPalace {
  id: string;
  name: string;
  loci: string[];
  createdAt: number;
}

export interface CustomFormula {
  id: string;
  name: string;
  expr: string; // evaluable expression
  latex: string;
  vars: Record<string, string>; // name → description
  notes: string;
}

export interface DailyBlock {
  key: 'memory' | 'math' | 'formula' | 'arena' | 'advmath';
  minutes: number;
}

export interface Settings {
  lang: Lang;
  /** Language edition whose default has already been applied (TR/EN builds). */
  editionApplied?: Lang;
  theme: 'dark' | 'light';
  fontScale: number;
  reduceMotion: boolean;
  sound: boolean;
  aiEndpoint: string; // backend URL, e.g. http://localhost:8787 — never an API key
  syncEndpoint: string;
  syncToken: string;
  requestRetention: number;
  dailyPlan: DailyBlock[];
  notifications: boolean;
  reminderHour: number;
}

export interface AppState {
  version: number;
  createdAt: number;
  settings: Settings;
  sessions: SessionRecord[];
  cards: SrsCard[];
  skills: Record<string, SkillLevel>;
  palaces: MemoryPalace[];
  majorDict: Record<string, string>; // "00".."99" → word/image
  pao: Record<string, { p: string; a: string; o: string }>;
  customFormulas: CustomFormula[];
  bookmarks: string[];
  lessonsDone: string[];
  records: Record<string, number>; // personal bests, key → value
  aiLog: { t: number; role: 'user' | 'assistant'; text: string; mode: string }[];
}

/**
 * Language edition baked in at build time (VITE_APP_LANG=tr|en) for the separate Turkish and
 * English desktop/APK builds. Null for the plain bilingual build. The user can still switch
 * language in Settings; the edition only decides the starting language.
 */
export const EDITION_LANG: Lang | null = (() => {
  const v = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_APP_LANG;
  return v === 'tr' || v === 'en' ? v : null;
})();

export function applyEdition(s: AppState, edition: Lang | null = EDITION_LANG): AppState {
  if (!edition || s.settings.editionApplied === edition) return s;
  return { ...s, settings: { ...s.settings, lang: edition, editionApplied: edition } };
}

export const SCHEMA_VERSION = 2;
const KEY = 'mql.state.v1';

export function defaultState(): AppState {
  return {
    version: SCHEMA_VERSION,
    createdAt: Date.now(),
    settings: {
      lang: EDITION_LANG ?? 'en',
      editionApplied: EDITION_LANG ?? undefined,
      theme: 'dark',
      fontScale: 1,
      reduceMotion: false,
      sound: false,
      aiEndpoint: '',
      syncEndpoint: '',
      syncToken: '',
      requestRetention: 0.9,
      dailyPlan: [
        { key: 'memory', minutes: 10 },
        { key: 'math', minutes: 15 },
        { key: 'formula', minutes: 10 },
        { key: 'arena', minutes: 15 },
        { key: 'advmath', minutes: 10 },
      ],
      notifications: false,
      reminderHour: 9,
    },
    sessions: [],
    cards: [],
    skills: {},
    palaces: [],
    majorDict: {},
    pao: {},
    customFormulas: [],
    bookmarks: [],
    lessonsDone: [],
    records: {},
    aiLog: [],
  };
}

export function migrate(raw: unknown): AppState {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;
  const s = raw as Partial<AppState> & { version?: number };
  const merged: AppState = {
    ...base,
    ...s,
    settings: { ...base.settings, ...(s.settings ?? {}) },
    version: SCHEMA_VERSION,
  } as AppState;
  // v1 → v2: introduced `records` and `aiLog`
  merged.records ??= {};
  merged.aiLog ??= [];
  return merged;
}

type Listener = () => void;
let state: AppState = load();
const listeners = new Set<Listener>();

function load(): AppState {
  try {
    if (typeof localStorage === 'undefined') return defaultState();
    const txt = localStorage.getItem(KEY);
    return applyEdition(txt ? migrate(JSON.parse(txt)) : defaultState());
  } catch {
    return defaultState();
  }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
function persist() {
  if (typeof localStorage === 'undefined') return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Persist failed (storage full?)', e);
    }
  }, 150);
}

export function getState(): AppState {
  return state;
}

export function setState(fn: (s: AppState) => AppState | void): void {
  const draft = structuredClone(state);
  const res = fn(draft);
  state = res ?? draft;
  persist();
  listeners.forEach((l) => l());
}

export function subscribe(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

/**
 * Subscribe to a slice of state. Results are cached per (state version, selector) so that
 * selectors returning derived arrays/objects stay referentially stable between reads —
 * otherwise useSyncExternalStore would loop forever.
 */
export function useAppState<T>(sel: (s: AppState) => T): T {
  const cache = useRef<{ s?: AppState; sel?: (s: AppState) => T; v?: T }>({});
  const get = () => {
    const c = cache.current;
    if (c.s !== state || c.sel !== sel) {
      c.s = state;
      c.sel = sel;
      c.v = sel(state);
    }
    return c.v as T;
  };
  return useSyncExternalStore(subscribe, get, get);
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function recordSession(rec: Omit<SessionRecord, 'id'>): SessionRecord {
  const full = { ...rec, id: uid() };
  setState((s) => {
    s.sessions.push(full);
    const key = `${rec.module}:${rec.game}${rec.mode ? ':' + rec.mode : ''}`;
    if (!(key in s.records) || rec.score > s.records[key]) s.records[key] = rec.score;
  });
  return full;
}

export function exportJson(): string {
  return JSON.stringify(state, null, 2);
}

export function importJson(txt: string): void {
  const parsed = JSON.parse(txt);
  if (!parsed || typeof parsed !== 'object' || !('settings' in parsed)) throw new Error('Not a Mnemonic Quant Lab export');
  state = migrate(parsed);
  persist();
  listeners.forEach((l) => l());
}

export function resetAll(): void {
  state = defaultState();
  persist();
  listeners.forEach((l) => l());
}

/** For tests: replace the in-memory state without touching storage. */
export function __setStateForTest(s: AppState) {
  state = s;
}
