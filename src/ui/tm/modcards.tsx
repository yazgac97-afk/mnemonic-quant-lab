/** module cards for hubs (28 Dec 2026): own icon, progress, status, Continue / Start / Review.
 *  29 Dec 2026: one progress wording (lessons / drills, or "practice · N sessions"); the ring only where a percentage means something. */
import { createElement } from 'react';
import { L } from '../../i18n';
import type { AppState } from '../../core/store';
import type { CatModule } from '../../core/curriculum';
import { moduleProgress, libraryRead, topicStats } from '../../core/modprogress';
import { progressText } from '../components/modlabel';
import type { CardDef } from './kit';
import type { Route } from '../routes';

export function moduleCards(s: AppState, mods: CatModule[], go: (r: Route, sub?: string) => void, t: (x: L) => string): CardDef[] {
  const read = libraryRead(), topics = topicStats(s.sessions);
  return mods.map((m) => {
    const p = moduleProgress(s, m, read, topics);
    const cta = p.status === 'done' ? L('Review', 'Tekrar et') : p.status === 'started' ? L('Continue', 'Devam et') : p.status === 'skipped' ? L('Open', 'Aç') : L('Start', 'Başla');
    return {
      id: m.id, art: 'mixed', icon: createElement(m.icon, { size: 54 }), accent: m.accent, pct: p.practice ? null : p.pct,
      status: p.status, title: m.title, blurb: m.blurb, cta, onOpen: () => go(m.route, m.sub),
      meta: progressText(s, m, p, t),
      search: `${m.title.en} ${m.title.tr} ${m.areaLabel.en} ${m.areaLabel.tr}`,
    };
  });
}
