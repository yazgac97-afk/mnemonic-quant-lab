/**
 * Today's training, the mistake retry schedule and the per-topic mastery map.
 * Pure functions of the learner's own records — nothing here is invented: a topic with too few answers
 * is labelled "not enough data", never guessed.
 */
import type { MistakeRecord, SessionRecord } from './store';

export const DAY = 86_400_000;

// ------------------------------------------------------------------ mistake retry schedule
/** Days until the next retry, by the number of correct retries in a row (two in a row close the entry). */
export const RETRY_DAYS = [1, 3] as const;

/** Correct retries at the end of the attempt list. */
export function correctRun(m: MistakeRecord): number {
  let k = 0;
  for (let i = m.attempts.length - 1; i >= 0 && m.attempts[i].correct; i--) k++;
  return k;
}

/** When an open mistake should be asked again: one day after the miss (or a failed retry), three days after one correct retry. */
export function retryAt(m: MistakeRecord): number {
  const last = m.attempts.length ? m.attempts[m.attempts.length - 1].t : m.t;
  return last + RETRY_DAYS[Math.min(RETRY_DAYS.length - 1, correctRun(m))] * DAY;
}

/**
 * The seed a delayed review should use: the identical question until it has been answered correctly once,
 * then new numbers of the same kind (so the review checks the skill, not the memorised answer).
 */
export function reviewSeed(m: MistakeRecord): number {
  if (m.seed == null) return 0;
  if (correctRun(m) === 0) return m.seed;
  return (((m.seed >>> 0) * 7919 + (m.attempts.length + 1) * 104729) % 2147483646) + 1;
}

export function isRetryDue(m: MistakeRecord, now: number): boolean {
  return !m.resolved && retryAt(m) <= now;
}

/** Open mistakes that are due, oldest first. */
export function dueMistakes(ms: MistakeRecord[], now: number, filter: (m: MistakeRecord) => boolean = () => true): MistakeRecord[] {
  return ms.filter((m) => filter(m) && isRetryDue(m, now)).sort((a, b) => retryAt(a) - retryAt(b));
}

/** Record one answer to a question that can be rebuilt (gen + seed + level): opens a new entry on a miss, logs a retry otherwise. */
/**
 * The one place an answer updates the Mistake Notebook (drills, gambling practice, tests, retries).
 * - a miss opens an entry (once per question); its delayed review follows retryAt() (1 day, then 3 days);
 * - answering the identical question again is logged, but repeating the same numbers is not mastery:
 *   an entry closes only after two correct answers in a row, at least one of them on a NEW question of the
 *   same kind (same generator and level, different numbers);
 * - a correct answer on a new question of the same kind counts for every open entry of that kind.
 */
export function noteAnswer(list: MistakeRecord[], e: { module: string; gen: string; seed: number; level: number; prompt: string; given: string; answer: string; ok: boolean; ms: number; now: number; unit?: string; tags?: string[]; kind?: MistakeRecord['kind']; help?: boolean }): void {
  const same = list.find((m) => !m.resolved && m.gen === e.gen && m.seed === e.seed && m.difficulty === e.level);
  const touch = (m: MistakeRecord, similar: boolean) => {
    m.attempts.push(similar ? { t: e.now, correct: e.ok, ms: e.ms, similar: true } : { t: e.now, correct: e.ok, ms: e.ms });
    const last = m.attempts.slice(-2);
    if (last.length === 2 && last.every((a) => a.correct) && last.some((a) => a.similar)) m.resolved = true;
  };
  if (same) { touch(same, false); return; }
  // a new question of the same kind: counts toward open entries of that kind (only correct answers, only once per entry and day)
  if (e.ok) for (const m of list) if (!m.resolved && m.gen === e.gen && m.difficulty === e.level && m.seed !== e.seed && !m.attempts.some((a) => a.similar && a.correct && e.now - a.t < DAY / 2)) touch(m, true);
  if (e.ok) return;
  list.unshift({ id: `${e.now.toString(36)}-${e.seed}`, t: e.now, module: e.module, gen: e.gen, seed: e.seed, difficulty: e.level, prompt: e.prompt.slice(0, 600), given: e.given, answer: e.answer, unit: e.unit, ms: e.ms, tags: e.tags ?? [], attempts: [], ...(e.kind && e.kind !== 'wrong' ? { kind: e.kind } : {}), ...(e.help ? { help: true } : {}) });
  if (list.length > 2000) list.length = 2000;
}

/** "topic-123456" → seed (gambling question ids). */
export function seedFromId(id: string): number | null {
  const i = id.lastIndexOf('-');
  if (i < 0) return null;
  const n = Number(id.slice(i + 1));
  return Number.isFinite(n) ? n : null;
}

// ------------------------------------------------------------------ mastery
export type MasteryStatus = 'new' | 'red' | 'amber' | 'green';
export interface Mastery {
  key: string;
  /** answers ever */
  n: number;
  /** accuracy over the most recent answers (up to RECENT) */
  acc: number;
  /** answers in the recent window */
  recent: number;
  last: number;
  status: MasteryStatus;
  /** not practised for STALE_DAYS or more */
  stale: boolean;
  daysSince: number;
}

export const MIN_ANSWERS = 5;
export const RECENT = 20;
export const STALE_DAYS = 7;
export const GREEN = 0.85;
export const AMBER = 0.6;

export interface Answer { key: string; correct: boolean; t: number }

/** Flatten sessions into answers keyed by `keyOf(item)`; items the key function rejects (null) are skipped. */
export function answersFrom(sessions: SessionRecord[], keyOf: (gen: string | undefined, category: string, game: string) => string | null): Answer[] {
  const out: Answer[] = [];
  for (const s of sessions) for (const it of s.items) {
    const k = keyOf(it.gen, it.category, s.game);
    if (k) out.push({ key: k, correct: it.correct, t: it.t ?? s.startedAt });
  }
  return out;
}

export function statusOf(n: number, acc: number): MasteryStatus {
  if (n < MIN_ANSWERS) return 'new';
  return acc >= GREEN ? 'green' : acc >= AMBER ? 'amber' : 'red';
}

export function mastery(answers: Answer[], now: number): Map<string, Mastery> {
  const by = new Map<string, Answer[]>();
  for (const a of answers) { const xs = by.get(a.key); if (xs) xs.push(a); else by.set(a.key, [a]); }
  const out = new Map<string, Mastery>();
  for (const [key, xs] of by) {
    xs.sort((a, b) => a.t - b.t);
    const rec = xs.slice(-RECENT);
    const acc = rec.filter((a) => a.correct).length / rec.length;
    const last = xs[xs.length - 1].t;
    const daysSince = Math.floor((now - last) / DAY);
    out.set(key, { key, n: xs.length, acc, recent: rec.length, last, status: statusOf(xs.length, acc), stale: daysSince >= STALE_DAYS, daysSince });
  }
  return out;
}

export type WeakReason = 'red' | 'amber' | 'stale' | 'fresh';
/**
 * Topics to work on today: red first (lowest accuracy), then amber, then green topics that have gone stale,
 * then topics never tried from `candidates` (in the given order). Returns at most `k`.
 */
export function pickWeak(m: Map<string, Mastery>, candidates: string[], k: number): { key: string; why: WeakReason; info?: Mastery }[] {
  const known = candidates.filter((c) => m.has(c)).map((c) => m.get(c)!);
  const rank = (s: MasteryStatus) => (s === 'red' ? 0 : s === 'amber' ? 1 : 2);
  const weak = known.filter((x) => x.status === 'red' || x.status === 'amber').sort((a, b) => rank(a.status) - rank(b.status) || a.acc - b.acc);
  const stale = known.filter((x) => (x.status === 'green' || x.status === 'new') && x.stale).sort((a, b) => b.daysSince - a.daysSince);
  const fresh = candidates.filter((c) => !m.has(c) || m.get(c)!.status === 'new' && !m.get(c)!.stale);
  const out: { key: string; why: WeakReason; info?: Mastery }[] = [];
  for (const x of weak) out.push({ key: x.key, why: x.status as 'red' | 'amber', info: x });
  for (const x of stale) out.push({ key: x.key, why: 'stale', info: x });
  for (const c of fresh) if (!out.some((o) => o.key === c)) out.push({ key: c, why: 'fresh', info: m.get(c) });
  return out.slice(0, k);
}

// ------------------------------------------------------------------ the day
export const dayKey = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/** Days in a row (ending today or yesterday) with at least one session. */
export function streakDays(sessions: SessionRecord[], now: number): number {
  const days = new Set(sessions.map((s) => dayKey(s.startedAt)));
  const d = new Date(now);
  if (!days.has(dayKey(d.getTime()))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d.getTime()))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
