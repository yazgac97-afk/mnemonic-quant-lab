/**
 * Lesson recall (31 Dec 2026): after a lesson, a short check comes back after 1, 3, 7, 21 and 60 days (Leitner boxes).
 * Two thirds or more right moves the lesson up a box; less sends it back to tomorrow. Due lessons appear in Today's
 * training and on the Today page; the check itself is a few engine-generated questions (book lessons) or the
 * lesson's own questions (courses). Nothing else in the saved data changes.
 */
import { setState, type AppState, type RecallItem } from './store';

export const BOX_DAYS = [1, 3, 7, 21, 60];
const DAY = 86_400_000;

/** start of the local day of t (due dates are whole days: a lesson due "tomorrow" is due all of tomorrow) */
export const dayStart = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };

export function nextBox(prev: RecallItem | undefined, ok: number, n: number): number {
  const pass = n > 0 && ok / n >= 2 / 3;
  if (!prev) return pass ? 1 : 0;
  return pass ? Math.min(prev.box + 1, BOX_DAYS.length) : 0;
}

export function dueAt(box: number, now: number): number {
  const days = box <= 0 ? 1 : BOX_DAYS[Math.min(box, BOX_DAYS.length) - 1];
  return dayStart(now) + days * DAY;
}

/** record a finished check (or a finished lesson: ok = n) and schedule the next one */
export function scheduleRecall(key: string, meta: Omit<RecallItem, 'box' | 'due' | 'last' | 'n' | 'ok'>, ok: number, n: number, now = Date.now()): RecallItem {
  let out!: RecallItem;
  setState((s) => {
    const r = { ...(s.recall ?? {}) };
    const prev = r[key];
    const box = nextBox(prev, ok, n);
    out = { ...meta, box, due: dueAt(box, now), last: now, n, ok };
    r[key] = out;
    s.recall = r;
  }, { durable: true });
  return out;
}

export function dueRecalls(s: AppState, now = Date.now()): (RecallItem & { key: string })[] {
  return Object.entries(s.recall ?? {})
    .filter(([, x]) => x.due <= now && x.box < BOX_DAYS.length + 1)
    .map(([key, x]) => ({ key, ...x }))
    .sort((a, b) => a.due - b.due);
}

/** "in 3 days", "tomorrow" … for the recall list */
export function daysUntil(t: number, now = Date.now()): number { return Math.round((dayStart(t) - dayStart(now)) / DAY); }
