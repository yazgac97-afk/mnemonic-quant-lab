/**
 * Finished modules (27 Dec 2026), derived from what is already saved — nothing new has to be recorded and
 * everything finished in earlier versions shows up too:
 *  - course lessons (Probability from scratch, Combinatorics) marked done,
 *  - Memory Academy lessons studied,
 *  - "Learn" lessons of the trading-floor games completed,
 *  - drill topics with at least one completed round.
 */
import type { AppState } from './store';
import { COURSES } from '../data/course';
import { LESSONS } from '../data/lessons';
import { TOPIC_BY_ID, type GTopic } from '../engines/gamble/questions';
import { sessionName } from './sessionNames';
import { L } from '../i18n/core';

export type ModuleKind = 'course' | 'lesson' | 'academy' | 'topic' | 'page';
export interface FinishedModule { key: string; kind: ModuleKind; title: L; group: L; t: number; route: string; sub?: string; times?: number }

export function finishedModules(s: AppState, gambleApp: boolean): FinishedModule[] {
  const out: FinishedModule[] = [];
  for (const c of COURSES) for (const l of c.lessons) {
    const p = s.course?.[l.id];
    if (p?.done) out.push({ key: `course:${l.id}`, kind: 'course', title: l.title, group: c.title, t: p.t ?? 0, route: 'basics', sub: c.id === 'prob' ? undefined : c.id });
  }
  if (!gambleApp) {
    for (const id of s.lessonsDone ?? []) {
      const l = LESSONS.find((x) => x.id === id);
      if (l) out.push({ key: `academy:${id}`, kind: 'academy', title: l.title, group: L('Memory Academy', 'Hafıza Akademisi'), t: 0, route: 'academy' });
    }
  }
  const floor = new Map<string, number>(), topics = new Map<string, { t: number; n: number }>();
  for (const x of s.sessions) {
    if ((x.status ?? 'completed') !== 'completed' || !x.items.length) continue;
    const end = x.startedAt + x.durationMs;
    if (x.game.startsWith('lesson:')) floor.set(x.game, Math.max(floor.get(x.game) ?? 0, end));
    const m = x.game.match(/(?:^|:)topic:([a-z0-9-]+)$/);
    if (m && TOPIC_BY_ID[m[1] as GTopic]) { const v = topics.get(m[1]) ?? { t: 0, n: 0 }; topics.set(m[1], { t: Math.max(v.t, end), n: v.n + 1 }); }
  }
  if (!gambleApp) for (const [game, t] of floor) {
    const id = game.slice(7);
    const ac = LESSONS.find((x) => x.id === id);
    if (ac && (s.lessonsDone ?? []).includes(id)) continue; // already listed as an Academy lesson
    out.push({ key: game, kind: 'lesson', title: ac?.title ?? sessionName({ game, module: 'arena' }), group: L('Trading floor lessons', 'Trading floor dersleri'), t, route: ac ? 'academy' : 'floor' });
  }
  for (const [id, v] of topics) {
    const tp = TOPIC_BY_ID[id as GTopic];
    out.push({ key: `topic:${id}`, kind: 'topic', title: L(tp.en, tp.tr), group: L('Drills', 'Alıştırmalar'), t: v.t, route: gambleApp ? 'gdrills' : 'gamble', sub: gambleApp ? id : 'practice', times: v.n });
  }
  for (const [k, v] of Object.entries(s.pagesDone ?? {})) out.push({ key: `page:${k}`, kind: 'page', title: L(v.en, v.tr), group: L('Pages', 'Sayfalar'), t: v.t, route: v.route, sub: v.sub });
  return out.sort((a, b) => b.t - a.t);
}
