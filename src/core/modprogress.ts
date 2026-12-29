/**
 * Module progress (28 Dec 2026), derived from what is already saved — course steps, Academy lessons, library read
 * marks, drill rounds, pages marked finished — plus the new visit / skip / sheet records. Nothing old is rewritten.
 */
import { getState, setState, type AppState, type SessionRecord } from './store';
import { catalog, moduleById, isPractice, pathOf, type CatModule, type Unit } from './curriculum';
import { TOPIC_BY_ID, type GTopic } from '../engines/gamble/questions';
import { ANY_GEN } from '../engines/registry';
import { IS_GAMBLE_APP } from '../appKind';

export type ModStatus = 'new' | 'started' | 'done' | 'skipped';
export interface ModProgress {
  status: ModStatus; done: number; total: number; pct: number; lastAt: number; complete: boolean; sheetSeen: boolean; known: boolean;
  /** 29 Dec 2026: open-ended single-page module (no percentage) and how many sessions were played in it */
  practice: boolean; runs: number;
}

/** Sessions played on a module's own pages. Older sessions without a page are matched by their module name. */
const LEGACY_MODULE: Record<string, string> = { memory: 'memory', arena: 'arena', advmath: 'advmath', formula: 'vault' };
export function moduleSessions(sessions: SessionRecord[], m: CatModule): SessionRecord[] {
  const paths = new Set([pathOf(m), ...m.units.map(pathOf)]);
  const own = (p: string) => { for (const k of paths) if (p === k || p.startsWith(`${k}/`)) return true; return false; };
  const legacy = isPractice(m) ? Object.entries(LEGACY_MODULE).filter(([, r]) => r === pathOf(m)).map(([mod]) => mod) : [];
  return sessions.filter((x) => x.items.length > 0 && (x.page ? own(x.page) : legacy.includes(x.module)));
}

const READ_KEY = 'mql.lab.read.v1';
export function libraryRead(): Set<string> { try { return new Set(JSON.parse(localStorage.getItem(READ_KEY) ?? '[]')); } catch { return new Set(); } }

/** topic counts as done once one of its own rounds was completed, or 5 of its questions were answered in mixed rounds */
export function topicStats(sessions: SessionRecord[]): Map<string, { done: boolean; n: number; ok: number; last: number }> {
  const m = new Map<string, { done: boolean; n: number; ok: number; last: number }>();
  for (const s of sessions) {
    const fin = (s.status ?? 'completed') === 'completed';
    const end = s.startedAt + s.durationMs;
    const own = /(?:^|:)topic:([a-z0-9-]+)$/.exec(s.game)?.[1];
    if (own && fin && s.items.length) { const x = m.get(own) ?? { done: false, n: 0, ok: 0, last: 0 }; x.done = true; x.last = Math.max(x.last, end); m.set(own, x); }
    for (const it of s.items) {
      const id = it.category && TOPIC_BY_ID[it.category as GTopic] ? it.category : it.gen?.startsWith('gamble:') ? it.gen.slice(7) : null;
      if (!id) continue;
      const x = m.get(id) ?? { done: false, n: 0, ok: 0, last: 0 };
      x.n++; if (it.correct) x.ok++; x.last = Math.max(x.last, it.t ?? end);
      if (x.n >= 5 && fin) x.done = true;
      m.set(id, x);
    }
  }
  return m;
}

export function unitDone(s: AppState, u: Unit, read: Set<string>, topics: ReturnType<typeof topicStats>): boolean {
  switch (u.kind) {
    case 'course': return !!s.course?.[u.id]?.done;
    case 'academy': return (s.lessonsDone ?? []).includes(u.id);
    case 'library': return read.has(u.id);
    case 'topic': return !!topics.get(u.id)?.done;
    case 'page': { const k = u.sub ? `${u.route}:${u.sub}` : u.route; return !!s.pagesDone?.[k]; }
  }
}

export function moduleProgress(s: AppState, m: CatModule, read = libraryRead(), topics = topicStats(s.sessions)): ModProgress {
  const total = m.units.length;
  const done = m.units.filter((u) => unitDone(s, u, read, topics)).length;
  const p = s.progress ?? {};
  const explicit = !!p.done?.[m.id];
  const practice = isPractice(m);
  const runs = moduleSessions(s.sessions, m);
  // 29 Dec 2026: opening a page is not "started" — an answer, a finished step or a lesson step is
  const stepped = m.units.some((u) => (u.kind === 'course' && (s.course?.[u.id]?.step ?? 0) > 0));
  const complete = explicit || (total > 0 && done === total);
  const sheetSeen = !!p.sheetSeen?.[m.id];
  const known = !!p.known?.[m.id];
  const skipped = !!s.skipped?.[m.id];
  let lastAt = 0;
  for (const x of runs) lastAt = Math.max(lastAt, x.startedAt + x.durationMs);
  if (done > 0) { const pd = s.pagesDone?.[m.units[0].sub ? `${m.units[0].route}:${m.units[0].sub}` : m.units[0].route]; if (pd) lastAt = Math.max(lastAt, pd.t ?? 0); }
  for (const u of m.units) {
    if (u.kind === 'course') lastAt = Math.max(lastAt, s.course?.[u.id]?.t ?? 0);
    if (u.kind === 'topic') lastAt = Math.max(lastAt, topics.get(u.id)?.last ?? 0);
  }
  // "done" = every unit finished and the module's "must know" sheet opened at least once (or marked as already known)
  // practice modules are done only when marked finished (or known); course modules when every unit is done and the sheet was read
  const finished = practice ? explicit || done === total : complete && (sheetSeen || explicit);
  const status: ModStatus = skipped ? 'skipped' : finished || known ? 'done' : done > 0 || runs.length > 0 || stepped || complete ? 'started' : 'new';
  return { status, done: complete && done < total ? total : done, total, pct: total ? Math.round((100 * (complete ? total : done)) / total) : 0, lastAt, complete, sheetSeen, known, practice, runs: runs.length };
}

export function allProgress(s: AppState = getState()): Map<string, ModProgress> {
  const read = libraryRead(), topics = topicStats(s.sessions);
  return new Map(catalog().map((m) => [m.id, moduleProgress(s, m, read, topics)]));
}

/** first unit of a module that is not finished (where "Continue" goes) */
export function nextUnit(s: AppState, m: CatModule): Unit | undefined {
  const read = libraryRead(), topics = topicStats(s.sessions);
  return m.units.find((u) => !unitDone(s, u, read, topics));
}

// ---------------- records ----------------
export function noteVisit(m: CatModule, route: string, sub?: string): void {
  const now = Date.now();
  setState((s) => {
    const p = (s.progress ??= {});
    const v = (p.visits ??= {});
    const x = v[m.id];
    v[m.id] = x ? { ...x, last: now, n: x.n + 1 } : { first: now, last: now, n: 1 };
    p.last = { id: m.id, route, sub, t: now };
  });
}
export const markSheetSeen = (id: string) => setState((s) => { const p = (s.progress ??= {}); (p.sheetSeen ??= {})[id] = p.sheetSeen[id] ?? Date.now(); }, { durable: true });
export const setSkipped = (id: string, on: boolean) => setState((s) => { const m = { ...(s.skipped ?? {}) }; if (on) m[id] = Date.now(); else delete m[id]; s.skipped = m; }, { durable: true });
export const setKnown = (id: string, on: boolean) => setState((s) => { const p = (s.progress ??= {}); const k = { ...(p.known ?? {}) }; if (on) k[id] = Date.now(); else delete k[id]; p.known = k; }, { durable: true });
export const setAreaHidden = (area: string, on: boolean) => setState((s) => { const a = new Set(s.hiddenAreas ?? []); if (on) a.add(area); else a.delete(area); s.hiddenAreas = [...a]; }, { durable: true });

// ---------------- plan exclusion ----------------
/** true if a plan / suggestion key belongs to a skipped module or a hidden area */
export function excludedKey(s: AppState, key: string): boolean {
  const skipped = s.skipped ?? {}, hidden = new Set(s.hiddenAreas ?? []);
  if (!Object.keys(skipped).length && !hidden.size) return false;
  let mod: CatModule | undefined;
  if (key.startsWith('gamble:')) { const id = key.slice(7); mod = catalog().find((m) => m.units.some((u) => u.kind === 'topic' && u.id === id)); }
  else if (key.startsWith('trainer:bj')) mod = moduleById('mod:g-blackjack');
  else if (key.startsWith('trainer:poker')) mod = moduleById('mod:g-holdem');
  else if (!IS_GAMBLE_APP && ANY_GEN[key]) mod = moduleById('mod:math');
  else mod = catalog().find((m) => m.route === key && !m.sub);
  if (!mod) return false;
  return !!skipped[mod.id] || hidden.has(mod.area);
}
export const routeExcluded = (s: AppState, route: string) => excludedKey(s, route);
