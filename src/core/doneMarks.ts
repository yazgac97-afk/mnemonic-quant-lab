/** "Done" marks (Dec 2026): which exercises have been played, how often, when last and the best score — derived from saved sessions. */
import type { SessionRecord } from './store';

export interface DoneInfo { game: string; module: SessionRecord['module']; completed: number; incomplete: number; answers: number; last: number; bestPct: number }

const pct = (s: SessionRecord) => (s.items.length ? Math.round((100 * s.items.filter((i) => i.correct).length) / s.items.length) : 0);

/** One row per exercise (session game key), most recently played first. */
export function doneByGame(sessions: SessionRecord[]): DoneInfo[] {
  const m = new Map<string, DoneInfo>();
  for (const s of sessions) {
    if (!s.items.length) continue;
    const d = m.get(s.game) ?? { game: s.game, module: s.module, completed: 0, incomplete: 0, answers: 0, last: 0, bestPct: 0 };
    if ((s.status ?? 'completed') === 'completed') d.completed++; else d.incomplete++;
    d.answers += s.items.length;
    d.last = Math.max(d.last, s.startedAt + s.durationMs);
    d.bestPct = Math.max(d.bestPct, pct(s));
    m.set(s.game, d);
  }
  return [...m.values()].sort((a, b) => b.last - a.last);
}

/** Done info for sessions matching a predicate (e.g. one game, or every session that answered a topic). */
export function doneWhere(sessions: SessionRecord[], match: (s: SessionRecord) => boolean): { times: number; last: number } | null {
  let times = 0, last = 0;
  for (const s of sessions) if (s.items.length && match(s)) { times++; last = Math.max(last, s.startedAt + s.durationMs); }
  return times ? { times, last } : null;
}
