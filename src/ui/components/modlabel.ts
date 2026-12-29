/**
 * One wording for module progress everywhere (29 Dec 2026, see docs/GLOSSARY.md):
 * lessons are "ders", drill topics are "alıştırma", open-ended pages are practice modules ("N tur oynandı").
 */
import { L, Lf } from '../../i18n';
import type { AppState } from '../../core/store';
import type { CatModule } from '../../core/curriculum';
import { libraryRead, topicStats, unitDone, type ModProgress } from '../../core/modprogress';

export function progressParts(s: AppState, m: CatModule): { lessons: [number, number]; drills: [number, number] } {
  const read = libraryRead(), topics = topicStats(s.sessions);
  const lessons: [number, number] = [0, 0], drills: [number, number] = [0, 0];
  for (const u of m.units) {
    if (u.kind === 'page') continue;
    const d = unitDone(s, u, read, topics) ? 1 : 0;
    if (u.kind === 'topic') { drills[0] += d; drills[1]++; } else { lessons[0] += d; lessons[1]++; }
  }
  return { lessons, drills };
}

export function progressText(s: AppState, m: CatModule, p: ModProgress, t: (x: L) => string): string {
  if (p.practice) {
    if (p.status === 'done') return t(L('Finished', 'Tamamlandı'));
    return p.runs ? t(Lf('Practice · {0} sessions', 'Pratik · {0} tur', p.runs)) : t(L('Practice · not practised yet', 'Pratik · henüz çalışılmadı'));
  }
  const { lessons, drills } = progressParts(s, m);
  const out: string[] = [];
  if (lessons[1]) out.push(t(Lf('{0}/{1} lessons', '{0}/{1} ders', lessons[0], lessons[1])));
  if (drills[1]) out.push(t(Lf('{0}/{1} drills', '{0}/{1} alıştırma', drills[0], drills[1])));
  return out.join(' · ');
}
