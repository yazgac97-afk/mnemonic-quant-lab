import { strategyKey } from '../engines/strategies/keys';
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
  /** answer time (epoch ms) */
  t?: number;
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
  /** 'active' while running (saved after every answer); 'incomplete' if the app closed mid-session. Absent = completed (pre-2.0 records). */
  status?: 'active' | 'completed' | 'incomplete';
  /** level at start and every level the session moved to (20-level games) */
  levels?: number[];
  gameVersion?: string;
  hints?: number;
  /** How to reopen this session where it stopped (Dec 2026): runner kind, its props and the question that was on screen. */
  resume?: ResumeInfo;
  /** 29 Dec 2026: the page the session was played on (hash path, e.g. "arena" or "gdrills/rl-ha") — module progress */
  page?: string;
}

/** Everything needed to continue an unfinished session: the same runner, the same settings, the question that was showing. */
export interface ResumeInfo {
  kind: 'qr' | 'gamble';
  /** runner props (plain JSON: ids, counts, limits, titles) */
  props: Record<string, unknown>;
  /** the question shown when the app closed */
  pending?: { gen: string; seed: number; level: number };
  count?: number | null;
  timeLimitMs?: number | null;
}

/** Save resume data on a session (the question now on screen, or the runner setup). */
export function setResume(id: string, patch: Partial<ResumeInfo>): void {
  setState((s) => {
    const x = s.sessions.find((y) => y.id === id);
    if (!x || !x.resume) return;
    x.resume = { ...x.resume, ...patch };
  }, { durable: true });
}
/** Re-open a session that was left unfinished (it becomes active again; its answers are kept). */
export function reopenSession(id: string): void {
  setState((s) => { const x = s.sessions.find((y) => y.id === id); if (x && x.status !== 'completed') x.status = 'active'; }, { durable: true });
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
  /** Optional per-locus notes (aligned with loci) and room markers (room starts at loci[start]). */
  notes?: string[];
  rooms?: { name: string; start: number }[];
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
  /** false only on a fresh install of the bilingual build: the first screen asks for the language. */
  langChosen?: boolean;
  /** v0.2 values 'dark'/'light' are migrated: 'dark' → 'obsidian'. */
  theme: ThemeId;
  /** set once the Spread Desk theme has been applied (so a later choice of another theme is kept) */
  deskTheme?: boolean;
  fontScale: number;
  /** Independent scales (1 = default) for question text, financial tables, reading and formulas. */
  fontScaleQuestion: number;
  fontScaleTable: number;
  fontScaleReading: number;
  fontScaleFormula: number;
  uiFont: 'inter' | 'plex';
  numFont: 'jetbrains' | 'plex' | 'plex-all';
  readingSerif: boolean;
  /** Shell */
  sidebarCollapsed: boolean;
  collapsedGroups: string[];
  favorites: string[];
  recents: string[];
  mobileTabs: string[];
  /** Separate learning/explanation language (null = same as interface). */
  questionLang: Lang | null;
  explainLang: Lang | null;
  /** Financial defaults — always displayed by calculators, never applied silently. */
  fin: FinDefaults;
  /** Planner */
  trainingProfile: string;
  sessionMinutes: number;
  /** Command Center widgets the user has hidden. */
  dashHidden: string[];
  /** 29 Dec 2026: widgets that are hidden unless shown (routine, module tiles) */
  dashShown?: string[];
  /** market-side colours: green bid / red ask, blue bid / orange ask, or high-contrast */
  bidAskPalette: 'green-red' | 'blue-orange' | 'contrast';
  /** Mental math */
  keypad: 'auto' | 'always' | 'never';
  showMethodAfterCorrect: boolean;
  reduceMotion: boolean;
  sound: boolean;
  aiEndpoint: string; // backend URL, e.g. http://localhost:8787 — never an API key
  syncEndpoint: string;
  syncToken: string;
  requestRetention: number;
  dailyPlan: DailyBlock[];
  notifications: boolean;
  reminderHour: number;
  /** voice mode: read each question aloud (and show the mic on Android) */
  voice?: boolean;
}

export type ThemeId = 'desk' | 'desk-light' | 'tt' | 'tt-light' | 'obsidian' | 'amber' | 'navy' | 'graphite' | 'amoled' | 'light' | 'hc-dark' | 'hc-light' | 'system';

export interface FinDefaults {
  currency: string;
  dayBasis: 360 | 365;
  annualization: 'simple' | 'effective' | 'continuous';
  decimals: number;
  decimalSep: 'auto' | '.' | ',';
  bpFormat: 'bp' | 'pct';
  multiplier: number;
}

/** One entry of the error notebook (Mistake Intelligence). */
export interface MistakeRecord {
  id: string;
  t: number;
  module: string;
  gen?: string;
  seed?: number;
  difficulty?: number;
  prompt: string;
  given: string;
  answer: string;
  unit?: string;
  ms: number;
  /** Hypothesised classifications (never asserted as certain). */
  tags: string[];
  /** similar: answered on a new question of the same kind (new numbers), not the identical one */
  attempts: { t: number; correct: boolean; ms: number; similar?: boolean }[];
  note?: string;
  resolved?: boolean;
  /** answer state when it was recorded: wrong (default), skipped or timed out */
  kind?: 'wrong' | 'skipped' | 'timeout';
  /** used AI help / hint on this question */
  help?: boolean;
}

/** A binary probabilistic forecast for calibration practice. */
export interface ForecastRecord {
  id: string;
  t: number;
  question: string;
  p: number; // stated probability of YES
  criteria: string;
  outcome?: 0 | 1; // undefined = unresolved
  resolvedAt?: number;
  source: 'generated' | 'user';
}

export interface AppState {
  /** when the document was last written (to pick the newest copy at start-up) */
  savedAt?: number;
  /** true for a trimmed localStorage copy (old question texts shortened) */
  compacted?: boolean;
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
  mistakes: MistakeRecord[];
  forecasts: ForecastRecord[];
  /** per-game difficulty mode, level, range, timer and tutorial state (20-level games) */
  gamePrefs: Record<string, import('./difficulty').GamePrefs>;
  /** strategy learning per game key: current focus and per-strategy status */
  strategy: Record<string, { focus?: string; status?: Record<string, 'learning' | 'mastered'> }>;
  notes: { id: string; t: number; title: string; body: string; tags: string[] }[];
  /** Optional 000–999 Major dictionary and multiple candidates per number. */
  majorDict3: Record<string, string>;
  majorAlt: Record<string, string[]>;
  records: Record<string, number>; // personal bests, key → value
  aiLog: { t: number; role: 'user' | 'assistant'; text: string; mode: string }[];
  /** AI module summaries, kept so a finished module can be re-read without asking again (27 Dec 2026) */
  summaries?: Record<string, { t: number; text: string; lang: string }>;
  /** module progress (28 Dec 2026): visits, last opened module (resume), "must know" sheets opened, modules marked done */
  progress?: { visits?: Record<string, { first: number; last: number; n: number }>; last?: { id: string; route: string; sub?: string; t: number }; sheetSeen?: Record<string, number>; done?: Record<string, number>; known?: Record<string, number> };
  /** modules the learner chose to skip (not in the plan or suggestions; undo any time) */
  skipped?: Record<string, number>;
  /** areas hidden from the menu, hubs and the plan (no data is removed) */
  hiddenAreas?: string[];
  /** intro / how-to panels the learner chose not to open automatically again */
  hideIntro?: Record<string, number>;
  /** pages you marked as finished ("Bitirdim"), keyed route or route:sub, with the page name (27 Dec 2026) */
  pagesDone?: Record<string, { t: number; en: string; tr: string; route: string; sub?: string }>;
  /** 31 Dec 2026: lessons scheduled for a short recall check (Leitner boxes: 1, 3, 7, 21, 60 days) — see core/recall.ts */
  recall?: Record<string, RecallItem>;
  /** "Probability from scratch" course progress per lesson */
  course?: Record<string, { step: number; done?: boolean; right: number; asked: number; t?: number }>;
  /** spaced-repetition state of the course memory cards (box 0–5, next due time) */
  memCards?: Record<string, { box: number; due: number; reps: number; first?: number }>;
  /** Today's training: which steps are done today, and a step opened on another screen (shows the return bar). */
  daily?: { day: string; done: string[]; active?: string };
  /** Gambling tests: the running test (questions fixed at the start, so it resumes exactly) and finished tests. */
  gexam?: { active?: ExamState; history: ExamRecord[] };
  /** Cards the user made (e.g. from a mistake); reviewed with the same schedule as the built-in deck (state in memCards). */
  userCards?: UserCard[];
  /** Learning Science Lab runs (phase 2): each a two-arm comparison with confidence ratings. */
  lsl?: { runs: import('../engines/lsl').LslRun[] };
  /** Fear & Resilience Academy (phase 8): exposure ladders and thought records. */
  resil?: { ladders: ExposureLadder[]; records: ThoughtRecord[] };
  /** Universal book engine (phase 6): user-imported books (text lives in IndexedDB; this is the index and progress). */
  myBooks?: MyBook[];
}

export interface ExamItem { topic: string; seed: number; level: number }
export interface ExamState { id: string; title: string; kind: string; items: ExamItem[]; answers: (string | null)[]; flags: boolean[]; i: number; startedAt: number }
export interface ExamRecord { id: string; title: string; kind: string; items: ExamItem[]; answers: (string | null)[]; correct: boolean[]; startedAt: number; endedAt: number }
export interface ExposureLadder { id: string; name: string; createdAt: number; steps: { id: string; text: string; suds: number; tries: { t: number; before: number; peak: number; after: number }[] }[] }
export interface ThoughtRecord { id: string; t: number; situation: string; thought: string; distortions: string[]; forEv: string; againstEv: string; balanced: string; before: number; after: number }
export interface MyBookChapter { id: string; title: string; chars: number; recall?: string; recallScore?: number; quiz?: { k: number; n: number }; done?: boolean }
export interface MyBook { id: string; title: string; author?: string; format: string; addedAt: number; chars: number; chapters: MyBookChapter[] }
export interface UserCard { id: string; front: string; back: string; lesson: string; createdAt: number; mistakeId?: string; source?: 'user' | 'ai' }

/**
 * Language edition baked in at build time (VITE_APP_LANG=tr|en) for the separate Turkish and
 * English desktop/APK builds. Null for the plain bilingual build. The user can still switch
 * language in Settings; the edition only decides the starting language.
 */
export const EDITION_LANG: Lang | null = (() => {
  const v = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_APP_LANG;
  return v === 'tr' || v === 'en' ? v : null;
})();

/** Device language for a fresh install of the bilingual build: Turkish if the system is Turkish, else English. */
export function deviceLang(): Lang {
  try {
    const ls = typeof navigator !== 'undefined' ? [...(navigator.languages ?? []), navigator.language] : [];
    return ls.some((l) => /^tr\b/i.test(l ?? '')) ? 'tr' : 'en';
  } catch {
    return 'en';
  }
}

export function applyEdition(s: AppState, edition: Lang | null = EDITION_LANG): AppState {
  if (!edition || s.settings.editionApplied === edition) return s;
  return { ...s, settings: { ...s.settings, lang: edition, editionApplied: edition } };
}

export const SCHEMA_VERSION = 3;
const KEY = 'mql.state.v1';
import { idbGet, idbSet, requestPersistence } from './durable';

export function defaultState(): AppState {
  return {
    version: SCHEMA_VERSION,
    createdAt: Date.now(),
    settings: {
      lang: EDITION_LANG ?? deviceLang(),
      editionApplied: EDITION_LANG ?? undefined,
      langChosen: EDITION_LANG != null,
      theme: 'desk',
      deskTheme: true,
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
      fontScaleQuestion: 1,
      fontScaleTable: 1,
      fontScaleReading: 1,
      fontScaleFormula: 1,
      uiFont: 'inter',
      numFont: 'jetbrains',
      readingSerif: false,
      sidebarCollapsed: false,
      collapsedGroups: [],
      favorites: [],
      recents: [],
      mobileTabs: ['dashboard', 'memory', 'math', 'arena'],
      questionLang: null,
      explainLang: null,
      fin: { currency: 'TRY', dayBasis: 365, annualization: 'simple', decimals: 4, decimalSep: 'auto', bpFormat: 'bp', multiplier: 100 },
      trainingProfile: 'balanced',
      sessionMinutes: 30,
      dashHidden: [],
      bidAskPalette: 'green-red',
      keypad: 'auto',
      showMethodAfterCorrect: true,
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
    mistakes: [],
    gamePrefs: {},
    strategy: {},
    forecasts: [],
    notes: [],
    majorDict3: {},
    majorAlt: {},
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
  // existing installs already have a language: never show the first-run language picker to them
  if (s.settings && (s.settings as Partial<Settings>).langChosen === undefined) merged.settings.langChosen = true;
  // v1 → v2: introduced `records` and `aiLog`
  merged.records ??= {};
  merged.aiLog ??= [];
  // v2 → v3 (MQL 2.0): theme ids, new collections, nested financial defaults
  const th = merged.settings.theme as string;
  if (th === 'dark') merged.settings.theme = 'obsidian';
  if (!['desk', 'desk-light', 'tt', 'tt-light', 'obsidian', 'amber', 'navy', 'graphite', 'amoled', 'light', 'hc-dark', 'hc-light', 'system'].includes(merged.settings.theme)) merged.settings.theme = 'obsidian';
  merged.settings.fin = { ...base.settings.fin, ...(merged.settings.fin ?? {}) };
  merged.mistakes ??= [];
  merged.forecasts ??= [];
  merged.notes ??= [];
  merged.majorDict3 ??= {};
  merged.majorAlt ??= {};
  merged.gamePrefs ??= {};
  merged.strategy ??= {};
  // 2026-11-29: games progress automatically by default — earlier 'manual' 20-level prefs become adaptive once
  if (!(merged.settings as Settings & { autoProgress1?: boolean }).autoProgress1) {
    for (const [k, v] of Object.entries(merged.gamePrefs)) if (k.startsWith('g20:') && v?.mode === 'manual') merged.gamePrefs[k] = { ...v, mode: 'adaptive' };
    (merged.settings as Settings & { autoProgress1?: boolean }).autoProgress1 = true;
  }
  // 2026-12-08: the trading-workstation look becomes the default once; anyone on the previous default moves to it
  if (!(merged.settings as Settings & { ttLook1?: boolean }).ttLook1) {
    if (merged.settings.theme === 'obsidian') merged.settings.theme = 'tt';
    (merged.settings as Settings & { ttLook1?: boolean }).ttLook1 = true;
  }
  // 2026-12-12: the Spread Desk look (user's brief) replaces the workstation look once — dark → desk, white → desk-light;
  // a deliberately chosen other theme is kept, and a later choice is never overridden (flag read from the stored data)
  if (!(s.settings as Partial<Settings> | undefined)?.deskTheme) {
    const cur = merged.settings.theme;
    if (cur === 'tt' || cur === 'obsidian') merged.settings.theme = 'desk';
    else if (cur === 'tt-light') merged.settings.theme = 'desk-light';
    merged.settings.deskTheme = true;
  }
  // A session still marked active was cut off by the app closing: keep its answers, mark it honestly.
  for (const x of merged.sessions ?? []) if (x.status === 'active') x.status = 'incomplete';
  // Export metadata is not state.
  delete (merged as unknown as { _meta?: unknown })._meta;
  return merged;
}

type Listener = () => void;
let state: AppState = load();
const listeners = new Set<Listener>();

function load(): AppState {
  try {
    if (typeof localStorage === 'undefined') return defaultState();
    const txt = localStorage.getItem(KEY);
    if (!txt) return applyEdition(defaultState());
    const raw = JSON.parse(txt);
    // Before any schema upgrade keep an untouched copy of the previous data (rollback point).
    const v = Number(raw?.version ?? 1);
    if (v < SCHEMA_VERSION) {
      // rollback copy goes to IndexedDB: a second full copy in localStorage could fill it up
      void idbSet(`${KEY}.backup.v${v}`, txt);
    }
    // check before migrate(): it repairs sessions in place
    const repaired = v < SCHEMA_VERSION || (raw.sessions ?? []).some((x: { status?: string }) => x.status === 'active');
    const m = applyEdition(migrate(raw));
    // persist the repaired document (e.g. interrupted sessions marked incomplete) right after start-up
    if (repaired) setTimeout(() => flushNow(), 0);
    return m;
  } catch {
    return defaultState();
  }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
/** Write the whole document now. localStorage.setItem replaces the key in one step, so a write is all-or-nothing. */
export function flushNow(): boolean {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  if (typeof localStorage === 'undefined') return false;
  state.savedAt = Date.now();
  const txt = JSON.stringify(state);
  void idbSet(KEY, txt); // the durable, roomy copy (survives a full localStorage)
  if (writeLocal(txt)) return true;
  // localStorage full: free the old rollback copies (they live in IndexedDB now) and try again
  try { for (let v = 1; v < SCHEMA_VERSION; v++) localStorage.removeItem(`${KEY}.backup.v${v}`); } catch { /* */ }
  if (writeLocal(txt)) return true;
  // still too big: keep a trimmed copy for instant start-up; the full one is in IndexedDB
  if (writeLocal(JSON.stringify(compact(state)))) return true;
  console.error('Persist to localStorage failed (storage full); IndexedDB copy kept');
  return false;
}
function writeLocal(txt: string): boolean {
  try { localStorage.setItem(KEY, txt); return true; } catch { return false; }
}
/** Same document without the long question texts of old answers (scores, topics, seeds and times stay). */
export function compact(s: AppState): AppState {
  const keepFull = 20; // newest sessions keep everything
  return {
    ...s,
    compacted: true,
    sessions: s.sessions.map((x, i) => (i >= s.sessions.length - keepFull ? x : { ...x, items: x.items.map((it) => ({ ...it, prompt: it.prompt.slice(0, 60) })) })),
  };
}

/**
 * Start-up: if the IndexedDB copy is newer than what localStorage gave us (or localStorage only had a trimmed
 * copy), use it. Called before the first render, so nothing the user does can be overwritten.
 */
export async function hydrateDurable(timeoutMs = 2500): Promise<void> {
  requestPersistence();
  const txt = await Promise.race([idbGet<string>(KEY), new Promise<undefined>((r) => setTimeout(() => r(undefined), timeoutMs))]);
  if (!txt || typeof txt !== 'string') { void idbSet(KEY, JSON.stringify(state)); return; } // first run with this version: seed IndexedDB
  try {
    const raw = JSON.parse(txt);
    const idbAt = Number(raw.savedAt ?? 0), lsAt = Number(state.savedAt ?? 0);
    if (idbAt > lsAt || (state.compacted && !raw.compacted && idbAt >= lsAt)) {
      state = applyEdition(migrate(raw));
      listeners.forEach((l) => l());
      writeLocal(JSON.stringify(state)) || writeLocal(JSON.stringify(compact(state)));
    }
  } catch { /* keep what we have */ }
}
function persist() {
  if (typeof localStorage === 'undefined') return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(flushNow, 150);
}
// Never lose a pending write when the app is backgrounded, closed, folded away or the WebView is killed.
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => { if (saveTimer) flushNow(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && saveTimer) flushNow(); });
}

export function getState(): AppState {
  return state;
}

export function setState(fn: (s: AppState) => AppState | void, opts?: { durable?: boolean }): void {
  const draft = structuredClone(state);
  const res = fn(draft);
  state = res ?? draft;
  if (opts?.durable) flushNow(); else persist();
  listeners.forEach((l) => l());
}

// ------------------------------------------------------------------ incremental sessions
/** Start a session record that is saved immediately and updated after every answer. */
export function beginSession(rec: Omit<SessionRecord, 'id' | 'items' | 'score' | 'durationMs' | 'status'> & { id?: string }): string {
  const id = rec.id ?? uid();
  rec = withStrategy(rec);
  const page = rec.page ?? currentPage();
  setState((s) => { if (!s.sessions.some((x) => x.id === id)) s.sessions.push({ ...rec, page, id, items: [], score: 0, durationMs: 0, status: 'active' }); }, { durable: true });
  return id;
}
/** Append one answered item (idempotent per item index) and update running totals. */
export function appendItem(id: string, item: ItemResult, index: number, patch?: Partial<Pick<SessionRecord, 'score' | 'levels' | 'extra' | 'hints'>>): void {
  setState((s) => {
    const x = s.sessions.find((y) => y.id === id);
    if (!x || x.items.length !== index) return; // duplicate or out-of-order call: ignore
    x.items.push(item);
    x.durationMs = Date.now() - x.startedAt;
    Object.assign(x, patch);
  }, { durable: true });
}
/** Close a session; records are updated once, from the final score. */
export function endSession(id: string, patch: Partial<Pick<SessionRecord, 'score' | 'levels' | 'extra' | 'hints'>> & { status?: 'completed' | 'incomplete' }): void {
  setState((s) => {
    const x = s.sessions.find((y) => y.id === id);
    if (!x || x.status === 'completed') return;
    Object.assign(x, patch);
    x.status = patch.status ?? 'completed';
    x.durationMs = Date.now() - x.startedAt;
    if (!x.items.length) { s.sessions = s.sessions.filter((y) => y.id !== id); return; }
    if (x.status === 'completed') {
      const key = `${x.module}:${x.game}${x.mode ? ':' + x.mode : ''}`;
      if (!(key in s.records) || x.score > s.records[key]) s.records[key] = x.score;
    }
  }, { durable: true });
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

/** the page on screen (hash path without "#/"), recorded on sessions so module progress can count them */
export function currentPage(): string | undefined {
  try { const h = location.hash.replace(/^#\/?/, ''); return h || undefined; } catch { return undefined; }
}

export interface RecallItem {
  /** 'lib' = a book lesson (questions from its drill topics), 'course' = a course lesson (its own questions) */
  kind: 'lib' | 'course';
  ref: string; en: string; tr: string; route: string; sub?: string;
  topics?: string[];
  box: number; due: number; last: number; n: number; ok: number;
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** Sessions remember which strategy was in focus, so its effect can be measured later. */
function withStrategy<T extends { module: Module; game: string; extra?: Record<string, number | string> }>(rec: T): T {
  const k = strategyKey(rec.module, rec.game);
  const f = k ? state.strategy?.[k]?.focus : undefined;
  return f ? { ...rec, extra: { ...(rec.extra ?? {}), strategy: f } } : rec;
}

export function recordSession(rec: Omit<SessionRecord, 'id'>): SessionRecord {
  const full = { ...withStrategy(rec), page: rec.page ?? currentPage(), id: uid() };
  setState((s) => {
    s.sessions.push(full);
    const key = `${rec.module}:${rec.game}${rec.mode ? ':' + rec.mode : ''}`;
    if (!(key in s.records) || rec.score > s.records[key]) s.records[key] = rec.score;
  }, { durable: true });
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
