/** "N lessons are due for recall" — a secondary line on the Today pages (31 Dec 2026); hidden when nothing is due. */
import { CalendarClock } from 'lucide-react';
import { L, Lf, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import { dueRecalls } from '../../core/recall';
import type { Route } from '../routes';

export function RecallCard({ go }: { go: (r: Route, sub?: string) => void }) {
  const t = useT();
  const n = useAppState((s) => dueRecalls(s).length);
  if (!n) return null;
  return (
    <button className="recall-card" onClick={() => go('recall')}>
      <CalendarClock size={18} />
      <span><b>{t(Lf('{0} lessons are due for recall', '{0} dersin tekrarı geldi', n))}</b> <span className="small muted">{t(L('— a short check, about 2 minutes each', '— kısa bir kontrol, her biri yaklaşık 2 dakika'))}</span></span>
      <span className="recall-go">{t(L('Start', 'Başla'))} →</span>
    </button>
  );
}
