/** module cards for hubs (28 Dec 2026): own icon, progress ring, status, Continue / Start / Review */
import { createElement } from 'react';
import { L, Lf } from '../../i18n';
import type { AppState } from '../../core/store';
import type { CatModule } from '../../core/curriculum';
import { moduleProgress, libraryRead, topicStats } from '../../core/modprogress';
import type { CardDef } from './kit';
import type { Route } from '../routes';

export function moduleCards(s: AppState, mods: CatModule[], go: (r: Route, sub?: string) => void, t: (x: L) => string): CardDef[] {
  const read = libraryRead(), topics = topicStats(s.sessions);
  return mods.map((m) => {
    const p = moduleProgress(s, m, read, topics);
    const cta = p.status === 'done' ? L('Review', 'Tekrar et') : p.status === 'started' ? L('Continue', 'Devam et') : p.status === 'skipped' ? L('Open', 'Aç') : L('Start', 'Başla');
    return {
      id: m.id, art: 'mixed', icon: createElement(m.icon, { size: 54 }), accent: m.accent, pct: m.units.length > 1 || p.pct > 0 ? p.pct : null,
      status: p.status, title: m.title, blurb: m.blurb, cta, onOpen: () => go(m.route, m.sub),
      meta: m.units.length > 1 ? t(Lf('{0}/{1} parts', '{0}/{1} bölüm', p.done, p.total)) : undefined,
      search: `${m.title.en} ${m.title.tr} ${m.areaLabel.en} ${m.areaLabel.tr}`,
    };
  });
}
