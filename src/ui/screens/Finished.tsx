/**
 * Finished modules — "Bitirdiklerim" (27 Dec 2026): every lesson, Academy module and drill topic you completed, with
 * the date, grouped, searchable. Open to revisit it, or read / write its AI module summary and copy it for OneNote.
 * Built from progress that is already saved, so modules finished in earlier versions are listed too.
 */
import { useMemo, useState } from 'react';
import { CheckCircle2, Search } from 'lucide-react';
import { L, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import { finishedModules } from '../../core/completed';
import { IS_GAMBLE_APP } from '../../appKind';
import { ModuleSummary } from '../components/ModuleSummary';
import type { Route, ScreenProps } from '../routes';

export default function Finished({ go }: ScreenProps) {
  const t = useT();
  const lang = useAppState((s) => s.settings.lang);
  const course = useAppState((s) => s.course);
  const lessonsDone = useAppState((s) => s.lessonsDone);
  const sessions = useAppState((s) => s.sessions);
  const summaries = useAppState((s) => s.summaries);
  const pagesDone = useAppState((s) => s.pagesDone);
  const list = useMemo(() => finishedModules({ course, lessonsDone, sessions, pagesDone } as never, IS_GAMBLE_APP), [course, lessonsDone, sessions, pagesDone]);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const fold = (x: string) => x.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
  const shown = list.filter((m) => !q.trim() || fold(`${t(m.title)} ${t(m.group)}`).includes(fold(q.trim())));
  const groups = [...new Set(shown.map((m) => t(m.group)))];
  const date = (ms: number) => (ms ? new Date(ms).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : t(L('earlier', 'önceden')));

  return (
    <div className="col gap fade-in fin">
      <header className="tm-ph">
        <h1 className="tm-h1">{t(L('Finished', 'Bitirdiklerim'))}</h1>
        <p className="tm-lead">{t(L('Every module you completed, with the date. Open one to go back to it, or read its module summary and copy it for OneNote.', 'Tamamladığın her modül, tarihiyle. Birini açıp geri dönebilir ya da modül özetini okuyup OneNote için kopyalayabilirsin.'))}</p>
      </header>
      <div className="row gap-s wrap">
        <span className="pill"><CheckCircle2 size={14} /> {list.length} {t(L('finished', 'tamamlandı'))}</span>
        <span className="pill">{Object.keys(summaries ?? {}).length} {t(L('summaries', 'özet'))}</span>
        <label className="nb-search"><Search size={14} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(L('Search', 'Ara'))} /></label>
      </div>
      {!list.length && <div className="panel muted">{t(L('Nothing finished yet. Finish a lesson or a drill round and it appears here.', 'Henüz bitirilen bir şey yok. Bir dersi ya da bir alıştırma turunu bitirince burada görünür.'))}</div>}
      {groups.map((g) => (
        <section key={g} className="col gap-s">
          <h2 className="tm-h2">{g}</h2>
          {shown.filter((m) => t(m.group) === g).map((m) => (
            <div key={m.key} className="panel fin-row">
              <div className="row between wrap gap-s">
                <span className="col">
                  <b><span className="tm-done">✓</span> {t(m.title)}</b>
                  <span className="tiny muted">{t(L('Finished', 'Tamamlandı'))}: {date(m.t)}{m.times ? ` · ${m.times} ${t(L('rounds', 'tur'))}` : ''}{summaries?.[m.key] ? ` · ${t(L('summary saved', 'özet kayıtlı'))}` : ''}</span>
                </span>
                <span className="row gap-s">
                  <button className="btn sm ghost" onClick={() => setOpen(open === m.key ? null : m.key)}>{t(L('Module summary', 'Modül özeti'))}</button>
                  <button className="btn sm" onClick={() => go(m.route as Route, m.sub)}>{t(L('Open', 'Aç'))} →</button>
                </span>
              </div>
              {open === m.key && <ModuleSummary moduleKey={m.key} title={t(m.title)} scope={/^(academy|course|lesson):/.test(m.key) ? 'lesson' : m.key.startsWith('topic:') ? 'drill' : 'module'} />}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
