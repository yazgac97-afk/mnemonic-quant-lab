/**
 * Lesson recall (31 Dec 2026): lessons come back for a short check after 1, 3, 7, 21 and 60 days. This page lists
 * what is due now (one check at a time) and what comes back in the next days. Reached from the Today page and
 * Today's training. See core/recall.ts.
 */
import { useMemo, useState } from 'react';
import { CalendarClock, CheckCircle2 } from 'lucide-react';
import { L, Lf, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import { dueRecalls, daysUntil, BOX_DAYS } from '../../core/recall';
import { RecallCheck } from '../components/QuickCheck';
import { Head } from '../tm/kit';
import type { ScreenProps } from '../routes';

/** the due checks one after another; onDone when none is left (Today's training) */
export function RecallRunner({ onDone }: { onDone?: () => void }) {
  const t = useT();
  const s = useAppState((x) => x);
  const [now] = useState(() => Date.now());
  // the list is fixed when the runner opens, so a finished check stays on screen until "next"
  const [list] = useState(() => dueRecalls(s, now));
  const [i, setI] = useState(0);
  if (!list.length) return <p className="small muted">{t(L('No lesson is due for recall today.', 'Bugün tekrarı gelen ders yok.'))}</p>;
  const it = list[i];
  const doneNow = (s.recall?.[it.key]?.last ?? 0) > now;
  return (
    <div className="col gap">
      <div className="row between wrap gap-s">
        <span className="small"><b>{t(L(it.en, it.tr))}</b> <span className="muted">· {i + 1}/{list.length}</span></span>
        <span className="tiny muted">{t(Lf('box {0} of {1}', '{0}. kutu / {1}', it.box, BOX_DAYS.length))}</span>
      </div>
      <RecallCheck key={it.key} k={it.key} item={it} />
      {doneNow && (i + 1 < list.length
        ? <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={() => setI(i + 1)}>{t(L('Next lesson', 'Sonraki ders'))} →</button>
        : onDone && <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={onDone}>{t(L('Done', 'Bitti'))} →</button>)}
    </div>
  );
}

export default function Recall({ go }: ScreenProps) {
  const t = useT();
  const recall = useAppState((s) => s.recall);
  const due = useAppState((s) => dueRecalls(s).length);
  const upcoming = useMemo(() => Object.entries(recall ?? {}).filter(([, x]) => x.due > Date.now()).sort((a, b) => a[1].due - b[1].due).slice(0, 30), [recall]);
  return (
    <div className="tm-sw">
      <Head title={t(L('Lesson recall', 'Ders tekrarı'))} lead={t(L('A short check on lessons you finished — after 1, 3, 7, 21 and 60 days. Two thirds right moves a lesson further out; less brings it back tomorrow.', 'Bitirdiğin derslere kısa bir kontrol — 1, 3, 7, 21 ve 60 gün sonra. Üçte iki doğru dersi ileri taşır; daha azı yarın geri getirir.'))} />
      {due > 0 ? <RecallRunner /> : (
        <div className="panel row gap-s"><CheckCircle2 size={18} color="#6fcf97" /><span>{t(L('Nothing is due now. Finish a lesson (and its quick check) and it will come back here.', 'Şu an tekrarı gelen yok. Bir dersi (ve hızlı kontrolünü) bitir, buraya geri gelir.'))}</span></div>
      )}
      {upcoming.length > 0 && (
        <section className="tm-sec">
          <h2><CalendarClock size={18} /> {t(L('Coming back', 'Geri gelecekler'))}</h2>
          <ul className="recall-list">
            {upcoming.map(([k, x]) => { const d = daysUntil(x.due); return (
              <li key={k}><button className="link" onClick={() => go(x.route as never, x.sub)}>{t(L(x.en, x.tr))}</button><span className="tiny muted">{d <= 1 ? t(L('tomorrow', 'yarın')) : t(Lf('in {0} days', '{0} gün sonra', d))} · {x.ok}/{x.n}</span></li>
            ); })}
          </ul>
        </section>
      )}
    </div>
  );
}
