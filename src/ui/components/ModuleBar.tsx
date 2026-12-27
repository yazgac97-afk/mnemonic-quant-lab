/**
 * Module bar (27 Dec 2026): a slim strip at the top of every content page — "Mark as finished" (saved with the date,
 * listed under Finished) and the AI "Module summary" built from what this page shows. Lessons and drill topics
 * record completion themselves and have their own summary button, so they don't get the bar.
 */
import { CheckCircle2, Circle } from 'lucide-react';
import { L, useT, useLang } from '../../i18n';
import { setState, useAppState } from '../../core/store';
import { ModuleSummary } from './ModuleSummary';
import { MODULES } from '../modules';
import { NAV_ENTRIES as NAV, type Route } from '../routes';

const SKIP = new Set<string>(['dashboard', 'ghome', 'gdrills', 'gcourses', 'mhub', 'settings', 'notebook', 'finished', 'history', 'mastery', 'performance', 'today', 'mistakes', 'basics', 'academy', 'srs', 'copilot', 'calc']);

/** the visible text of the page, without this bar and the AI panel — the material for its summary */
export function pageText(): string {
  const root = document.querySelector('.main .content');
  if (!root) return '';
  const c = root.cloneNode(true) as HTMLElement;
  c.querySelectorAll('.mbar, .msum, input, textarea, select, script, style, svg').forEach((x) => x.remove());
  return (c.innerText || c.textContent || '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 14000);
}

export function ModuleBar({ r, sub }: { r: Route; sub?: string }) {
  const t = useT();
  const lang = useLang();
  const key = sub ? `${r}:${sub}` : r;
  const done = useAppState((s) => s.pagesDone?.[key]);
  if (SKIP.has(r)) return null;
  const entry = NAV.find((x) => x.route === r && x.sub === sub) ?? NAV.find((x) => x.route === r);
  const name = entry?.label ?? MODULES[r]?.label ?? L(r, r);
  const toggle = () => setState((s) => {
    const m = { ...(s.pagesDone ?? {}) };
    if (m[key]) delete m[key]; else m[key] = { t: Date.now(), en: name.en, tr: name.tr, route: r, sub };
    s.pagesDone = m;
  }, { durable: true });
  return (
    <div className="mbar">
      <button className={`btn sm ${done ? 'mbar-done' : 'ghost'}`} onClick={toggle} title={t(done ? L('Click to undo', 'Geri almak için tıkla') : L('Save this module as finished', 'Bu modülü bitti olarak kaydet'))}>
        {done ? <CheckCircle2 size={14} /> : <Circle size={14} />}
        {done ? `${t(L('Finished', 'Tamamlandı'))} · ${new Date(done.t).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB')}` : t(L('Mark as finished', 'Bitirdim olarak işaretle'))}
      </button>
      <ModuleSummary moduleKey={`page:${key}`} title={t(name)} getMaterial={pageText} />
    </div>
  );
}
