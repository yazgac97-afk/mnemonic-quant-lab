/**
 * "Module finished" moment (31 Dec 2026): when a module turns done while the app is open (last step, sheet read,
 * marked finished), a short confetti burst and a toast with a link to the next module. Modules that were already
 * done when the app opened are not announced. Reads saved progress only; writes nothing.
 */
import { useEffect, useRef, useState } from 'react';
import { Trophy, X } from 'lucide-react';
import { getState, useAppState } from '../../core/store';
import { allProgress } from '../../core/modprogress';
import { catalog, moduleById } from '../../core/curriculum';
import { L, useT } from '../../i18n';
import { celebrate } from './celebrate';
import type { Route } from '../routes';

export function ModuleDoneToast({ go }: { go: (r: Route, sub?: string) => void }) {
  const t = useT();
  const sessions = useAppState((s) => s.sessions);
  const progress = useAppState((s) => s.progress);
  const course = useAppState((s) => s.course);
  const pages = useAppState((s) => s.pagesDone);
  const done = useRef<Set<string> | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    const id = window.setTimeout(() => {
      const p = allProgress(getState());
      const now = new Set([...p].filter(([, v]) => v.status === 'done' && !v.known).map(([k]) => k));
      if (done.current) {
        const fresh = [...now].find((k) => !done.current!.has(k));
        if (fresh) { setShown(fresh); celebrate(); }
      }
      done.current = now;
    }, 250);
    return () => window.clearTimeout(id);
  }, [sessions, progress, course, pages]);
  useEffect(() => { if (!shown) return; const id = window.setTimeout(() => setShown(null), 9000); return () => window.clearTimeout(id); }, [shown]);
  const m = shown ? moduleById(shown) : undefined;
  if (!m) return null;
  const list = catalog();
  const i = list.findIndex((x) => x.id === m.id);
  const st = allProgress(getState());
  const next = list.slice(i + 1).find((x) => x.area === m.area && st.get(x.id)?.status !== 'done') ?? list.slice(i + 1).find((x) => st.get(x.id)?.status !== 'done');
  return (
    <div className="mod-done-toast" role="status">
      <Trophy size={18} />
      <div className="mdt-b">
        <b>{t(L('Module finished', 'Modül bitti'))}: {t(m.title)}</b>
        <span className="small muted">{t(L('Saved in Finished — you can come back to it any time.', 'Bitirdiklerim’e kaydedildi — istediğin zaman geri dönebilirsin.'))}</span>
      </div>
      {next && <button className="btn sm primary" onClick={() => { setShown(null); go(next.route, next.sub); }}>{t(L('Next', 'Sıradaki'))}: {t(next.title)}</button>}
      <button className="mdt-x" aria-label={t(L('Close', 'Kapat'))} onClick={() => setShown(null)}><X size={14} /></button>
    </div>
  );
}
