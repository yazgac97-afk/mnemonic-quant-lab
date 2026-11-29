/**
 * Per-game progress, records, benchmarks, recommendations and periodic reports — all computed from the
 * stored session history on demand (nothing is invented; small samples are reported as such).
 */
import { L, Lf } from '../i18n/core';
import type { SessionRecord } from './store';
import { levelMatrix, type LevelRow } from './difficulty';

export interface FlatItem { correct: boolean; ms: number; difficulty: number; t: number; session: string; gen?: string; errorTag?: string }
export const DAY = 86_400_000;
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };

export function flatten(sessions: SessionRecord[]): FlatItem[] {
  return sessions.flatMap((s) => s.items.map((i, k) => ({ correct: i.correct, ms: i.ms, difficulty: i.difficulty, t: i.t ?? s.startedAt + k, session: s.id, gen: i.gen, errorTag: i.errorTag })));
}

export interface GameSummary {
  sessions: number; attempts: number; correct: number; durationMs: number; acc: number; recentAcc: number; recentN: number;
  medianMs: number; meanMs: number; first: number; last: number; activeDays30: number; highestLevel: number | null; matrix: LevelRow[];
}
export function summarize(sessions: SessionRecord[], now = Date.now()): GameSummary {
  const items = flatten(sessions);
  const recent = items.slice(-30);
  const ms = items.map((i) => i.ms);
  const matrix = levelMatrix(items);
  const ok = matrix.filter((r) => r.attempts >= 10 && r.acc >= 0.8);
  const days = new Set(items.filter((i) => i.t >= now - 30 * DAY).map((i) => Math.floor(i.t / DAY)));
  return {
    sessions: sessions.length, attempts: items.length, correct: items.filter((i) => i.correct).length,
    durationMs: sessions.reduce((a, s) => a + (s.durationMs || 0), 0),
    acc: items.length ? items.filter((i) => i.correct).length / items.length : NaN,
    recentAcc: recent.length ? recent.filter((i) => i.correct).length / recent.length : NaN, recentN: recent.length,
    medianMs: median(ms), meanMs: ms.length ? ms.reduce((a, b) => a + b, 0) / ms.length : NaN,
    first: sessions.length ? Math.min(...sessions.map((s) => s.startedAt)) : NaN,
    last: sessions.length ? Math.max(...sessions.map((s) => s.startedAt)) : NaN,
    activeDays30: days.size, highestLevel: ok.length ? Math.max(...ok.map((r) => r.level)) : null, matrix,
  };
}

export interface RecordEntry { name: L; value: string; level: number; t: number }
/** Personal records with their conditions. Derived from history, so later rule changes never overwrite them. */
export function records(sessions: SessionRecord[]): RecordEntry[] {
  const out: RecordEntry[] = [];
  const items = flatten(sessions);
  const fastest = items.filter((i) => i.correct).sort((a, b) => a.ms - b.ms)[0];
  if (fastest) out.push({ name: L('Fastest correct answer', 'En hızlı doğru cevap'), value: `${(fastest.ms / 1000).toFixed(2)} s`, level: fastest.difficulty, t: fastest.t });
  let best: { acc: number; s: SessionRecord } | null = null;
  for (const s of sessions) if (s.items.length >= 10) { const a = s.items.filter((i) => i.correct).length / s.items.length; if (!best || a > best.acc) best = { acc: a, s }; }
  if (best) out.push({ name: L('Best session accuracy (≥ 10 questions)', 'En iyi oturum doğruluğu (≥ 10 soru)'), value: `${Math.round(best.acc * 100)}%`, level: Math.round(median(best.s.items.map((i) => i.difficulty))), t: best.s.startedAt });
  const hi = levelMatrix(items).filter((r) => r.attempts >= 10 && r.acc >= 0.8).pop();
  if (hi) out.push({ name: L('Highest level with ≥ 10 attempts at ≥ 80%', '≥ 10 denemede ≥ %80 ile en yüksek seviye'), value: `L${hi.level}`, level: hi.level, t: hi.last });
  let streak = 0, bestStreak = 0, bestAt = 0, bestLv = 0;
  for (const i of items) { streak = i.correct ? streak + 1 : 0; if (streak > bestStreak) { bestStreak = streak; bestAt = i.t; bestLv = i.difficulty; } }
  if (bestStreak > 1) out.push({ name: L('Longest correct streak', 'En uzun doğru serisi'), value: String(bestStreak), level: bestLv, t: bestAt });
  return out;
}

/** First vs latest comparable attempts: same level, ≥ 10 attempts in each window. */
export function benchmark(sessions: SessionRecord[]): { level: number; first: { acc: number; med: number; n: number }; now: { acc: number; med: number; n: number } } | null {
  const items = flatten(sessions);
  const byLevel = new Map<number, FlatItem[]>();
  for (const i of items) byLevel.set(i.difficulty, [...(byLevel.get(i.difficulty) ?? []), i]);
  let pick: { level: number; xs: FlatItem[] } | null = null;
  for (const [level, xs] of byLevel) if (xs.length >= 20 && (!pick || xs.length > pick.xs.length)) pick = { level, xs };
  if (!pick) return null;
  const k = Math.min(30, Math.floor(pick.xs.length / 2));
  const st = (xs: FlatItem[]) => ({ acc: xs.filter((i) => i.correct).length / xs.length, med: median(xs.map((i) => i.ms)), n: xs.length });
  return { level: pick.level, first: st(pick.xs.slice(0, k)), now: st(pick.xs.slice(-k)) };
}

export type Advice = { id: 'up' | 'down' | 'repeat' | 'untimed' | 'mistakes' | 'tutorial'; text: L };
/** Optional next step after a session, with its reason. */
export function recommend(s: SessionRecord, targetMs?: number): Advice | null {
  const n = s.items.length;
  if (n < 5) return null;
  const acc = s.items.filter((i) => i.correct).length / n, med = median(s.items.map((i) => i.ms));
  const lv = s.levels?.at(-1) ?? Math.round(median(s.items.map((i) => i.difficulty)));
  const timeouts = s.items.filter((i) => i.errorTag === 'timeout').length;
  if (timeouts >= Math.max(2, n * 0.3)) return { id: 'untimed', text: Lf('{0} of {1} answers timed out — practise this level without the timer first.', '{1} cevabın {0}’i süre aşımı — önce bu seviyeyi zamanlayıcısız çalışın.', timeouts, n) };
  if (acc >= 0.9 && (!targetMs || med <= targetMs * 1.25) && lv < 20) return { id: 'up', text: Lf('{0}% correct with a median of {1} s — try level {2}.', 'Medyan {1} sn ile %{0} doğru — seviye {2}’yi deneyin.', Math.round(acc * 100), +(med / 1000).toFixed(1), lv + 1) };
  if (acc < 0.5 && lv > 1) return { id: 'down', text: Lf('{0}% correct over {1} questions — step down to level {2} or review the worked examples.', '{1} soruda %{0} doğru — seviye {2}’ye inin veya çözümlü örnekleri inceleyin.', Math.round(acc * 100), n, lv - 1) };
  if (acc < 0.75) return { id: 'mistakes', text: Lf('{0} wrong answers this session — retry them in the Mistake Notebook.', 'Bu oturumda {0} yanlış cevap — Hata Defteri’nde tekrar deneyin.', n - Math.round(acc * n)) };
  return { id: 'repeat', text: Lf('{0}% correct — repeat level {1} until it is consistently above 90%.', '%{0} doğru — seviye {1}’i sürekli %90’ın üstüne çıkana kadar tekrarlayın.', Math.round(acc * 100), lv) };
}

export interface PeriodReport { from: number; to: number; sessions: number; questions: number; durationMs: number; acc: number; games: Record<string, { n: number; acc: number; levels: number[] }>; activeDays: number }
export function periodReport(all: SessionRecord[], from: number, to: number): PeriodReport {
  const ss = all.filter((s) => s.startedAt >= from && s.startedAt < to);
  const items = ss.flatMap((s) => s.items);
  const games: PeriodReport['games'] = {};
  for (const s of ss) {
    const g = (games[s.game] ??= { n: 0, acc: 0, levels: [] });
    const ok = s.items.filter((i) => i.correct).length;
    g.acc = (g.acc * g.n + ok) / Math.max(1, g.n + s.items.length);
    g.n += s.items.length;
    g.levels.push(...(s.levels ?? []));
  }
  return { from, to, sessions: ss.length, questions: items.length, durationMs: ss.reduce((a, s) => a + (s.durationMs || 0), 0), acc: items.length ? items.filter((i) => i.correct).length / items.length : NaN, games, activeDays: new Set(ss.map((s) => Math.floor(s.startedAt / DAY))).size };
}

// ------------------------------------------------------------------ categories & weak points
export type PerfCat = 'memory' | 'mental' | 'prob' | 'adv' | 'fin' | 'trading' | 'mm' | 'interview' | 'formula';
export const PERF_CATS: { id: PerfCat; name: L; route: string; sub?: string }[] = [
  { id: 'memory', name: L('Memory', 'Hafıza'), route: 'memory' },
  { id: 'mental', name: L('Mental mathematics', 'Zihinsel matematik'), route: 'games', sub: 'g20:mm' },
  { id: 'prob', name: L('Probability', 'Olasılık'), route: 'games', sub: 'g20:prob' },
  { id: 'adv', name: L('Advanced mathematics', 'İleri matematik'), route: 'advmath' },
  { id: 'fin', name: L('Financial mathematics', 'Finansal matematik'), route: 'games', sub: 'g20:fin' },
  { id: 'trading', name: L('Trading (bid/ask, execution)', 'Trading (alış/satış, icra)'), route: 'games', sub: 'g20:bidask' },
  { id: 'mm', name: L('Market making', 'Piyasa yapıcılık'), route: 'arena' },
  { id: 'interview', name: L('Interviews', 'Mülakatlar'), route: 'arena' },
  { id: 'formula', name: L('Formula knowledge', 'Formül bilgisi'), route: 'vault' },
];
export function catOf(s: SessionRecord): PerfCat {
  if (s.module === 'memory') return 'memory';
  if (s.game === 'mm-sim' || s.game === 'mm-multi') return 'mm';
  if (s.game === 'g20:prob' || s.game === 'probgym' || /prob/.test(s.game)) return 'prob';
  if (s.game === 'g20:fin') return 'fin';
  if (s.game === 'g20:bidask') return 'trading';
  if (s.module === 'advmath') return 'adv';
  if (s.module === 'formula' || s.module === 'srs') return 'formula';
  if (s.module === 'arena') return 'interview';
  return 'mental';
}

export interface Weakness { key: string; label: string; acc: number; n: number; wrong: number; since: number; reason: L }
/** A weakness needs repeated evidence: ≥ 8 attempts, ≥ 3 wrong and accuracy below 70 % in the window. */
export function weakPoints(sessions: SessionRecord[], now = Date.now(), days = 90): Weakness[] {
  const from = now - days * DAY;
  const by = new Map<string, { n: number; ok: number; first: number; label: string }>();
  for (const s of sessions) for (const [k, i] of s.items.entries()) {
    const t = i.t ?? s.startedAt + k; if (t < from) continue;
    const key = i.gen ? `gen:${i.gen}` : `game:${s.game}`;
    const v = by.get(key) ?? { n: 0, ok: 0, first: t, label: i.gen ?? s.game };
    v.n++; if (i.correct) v.ok++; v.first = Math.min(v.first, t); by.set(key, v);
  }
  const out: Weakness[] = [];
  for (const [key, v] of by) {
    const wrong = v.n - v.ok, acc = v.ok / v.n;
    if (v.n >= 8 && wrong >= 3 && acc < 0.7) out.push({ key, label: v.label, acc, n: v.n, wrong, since: v.first, reason: Lf('{0}% correct over {1} attempts ({2} wrong) in the last {3} days.', 'Son {3} günde {1} denemede %{0} doğru ({2} yanlış).', Math.round(acc * 100), v.n, wrong, days) });
  }
  return out.sort((a, b) => a.acc - b.acc).slice(0, 12);
}
/** Error categories that recur: ≥ 5 occurrences and ≥ 25 % of all tagged errors in the window. */
export function recurringErrors(sessions: SessionRecord[], now = Date.now(), days = 90): { tag: string; n: number; share: number }[] {
  const from = now - days * DAY, c = new Map<string, number>(); let tot = 0;
  for (const s of sessions) for (const i of s.items) if (!i.correct && i.errorTag && (i.t ?? s.startedAt) >= from) { c.set(i.errorTag, (c.get(i.errorTag) ?? 0) + 1); tot++; }
  return [...c].map(([tag, n]) => ({ tag, n, share: n / Math.max(1, tot) })).filter((x) => x.n >= 5 && x.share >= 0.25).sort((a, b) => b.n - a.n);
}
/** Speed vs accuracy per level for one game, with sample sizes. */
export function speedAccuracy(sessions: SessionRecord[]): { level: number; n: number; acc: number; medianMs: number }[] {
  const m = new Map<number, { ok: number; ms: number[] }>();
  for (const s of sessions) for (const i of s.items) { const v = m.get(i.difficulty) ?? { ok: 0, ms: [] }; if (i.correct) v.ok++; v.ms.push(i.ms); m.set(i.difficulty, v); }
  return [...m].sort((a, b) => a[0] - b[0]).map(([level, v]) => ({ level, n: v.ms.length, acc: v.ok / v.ms.length, medianMs: median(v.ms) }));
}
