/**
 * Module strip and footer (28 Dec 2026), shown only on pages that belong to a catalog module:
 *  - breadcrumb (Area › Module › Unit), progress bar, ← Previous / Next →, "What you must know", Skip menu,
 *    "Mark as finished" (single-page modules) and the AI module summary
 *  - "Congratulations" banner when every unit is finished and the sheet has not been opened yet
 *  - footer: related pages and the next module
 * Also records the visit (for "Continue where you left off").
 */
import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ScrollText, SkipForward, CheckCircle2, Circle, Undo2, PartyPopper, Play } from 'lucide-react';
import { L, useLang, useT } from '../../i18n';
import { setState, useAppState } from '../../core/store';
import { moduleFor, neighbours, catalog, type CatModule } from '../../core/curriculum';
import { moduleProgress, noteVisit, setSkipped, nextUnit } from '../../core/modprogress';
import { ModuleSummary } from './ModuleSummary';
import type { Route } from '../routes';

type Go = (r: Route, sub?: string) => void;

/** re-renders when anything that feeds module progress changes */
function useProgressDeps() {
  useAppState((s) => s.sessions.length);
  useAppState((s) => s.course);
  useAppState((s) => s.lessonsDone);
  useAppState((s) => s.pagesDone);
  useAppState((s) => s.progress);
  return useAppState((s) => s.skipped);
}

export function useModuleProgress(m: CatModule | undefined) {
  useProgressDeps();
  const s = useAppState((x) => x);
  return m ? moduleProgress(s, m) : null;
}

export function ModuleStrip({ r, sub, go }: { r: Route; sub?: string; go: Go }) {
  const t = useT();
  const hit = moduleFor(r, sub);
  const m = hit?.mod;
  const p = useModuleProgress(m);
  const [menu, setMenu] = useState(false);
  useEffect(() => { if (m) noteVisit(m, r, sub); }, [m?.id, r, sub]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m || !p) return null;
  const { prev, next } = neighbours(m.id);
  const single = m.units.length === 1 && m.units[0].kind === 'page';
  const pageKey = sub ? `${r}:${sub}` : r;
  const markPage = () => setState((s) => {
    const x = { ...(s.pagesDone ?? {}) };
    if (x[pageKey]) delete x[pageKey]; else x[pageKey] = { t: Date.now(), en: m.title.en, tr: m.title.tr, route: r, sub };
    s.pagesDone = x;
  }, { durable: true });
  const pageDone = single && p.done === 1;
  return (
    <div className="mstrip" data-module={m.id}>
      <div className="mstrip-row">
        <nav className="mstrip-crumb" aria-label={t(L('You are here', 'Buradasın'))}>
          <span className="muted">{t(m.areaLabel)}</span><span className="sep">›</span>
          {hit?.unit || r !== m.route || (sub ?? '') !== (m.sub ?? '')
            ? <button className="link" onClick={() => go(m.route, m.sub)}>{t(m.title)}</button>
            : <b>{t(m.title)}</b>}
          {hit?.unit && <><span className="sep">›</span><span className="mstrip-unit">{t(hit.unit.title).replace(/^[\d.–]+\s/, '')}</span></>}
        </nav>
        <div className="mstrip-prog" title={t(L('Module progress', 'Modül ilerlemesi'))}>
          <div className="bar"><i style={{ width: `${p.pct}%` }} /></div>
          <span className="mono tiny">{p.total > 1 ? `${p.done}/${p.total}` : `${p.pct}%`}</span>
          {p.status === 'done' && <span className="mstrip-ok">✓</span>}
          {p.status === 'skipped' && <span className="tm-skip">{t(L('skipped', 'atlandı'))}</span>}
        </div>
      </div>
      <div className="mstrip-row acts">
        <span className="row gap-s">
          <button className="btn sm ghost" disabled={!prev} onClick={() => prev && go(prev.route, prev.sub)} title={prev ? t(prev.title) : ''}><ChevronLeft size={14} />{t(L('Previous', 'Önceki'))}</button>
          <button className="btn sm ghost" disabled={!next} onClick={() => next && go(next.route, next.sub)} title={next ? t(next.title) : ''}>{t(L('Next', 'Sonraki'))}<ChevronRight size={14} /></button>
        </span>
        <span className="row gap-s wrap">
          <button className="btn sm" onClick={() => go('sheet', m.id)}><ScrollText size={14} />{t(L('What you must know', 'Bilmen gerekenler'))}</button>
          {single && (
            <button className={`btn sm ${pageDone ? 'mbar-done' : 'ghost'}`} onClick={markPage}>
              {pageDone ? <CheckCircle2 size={14} /> : <Circle size={14} />}{t(pageDone ? L('Finished', 'Tamamlandı') : L('Mark as finished', 'Bitirdim olarak işaretle'))}
            </button>
          )}
          <span className="menu-anchor">
            <button className="btn sm ghost" onClick={() => setMenu((x) => !x)} aria-expanded={menu}><SkipForward size={14} />{t(L('Skip', 'Atla'))}</button>
            {menu && (
              <div className="menu mstrip-menu" onMouseLeave={() => setMenu(false)}>
                {p.status === 'skipped'
                  ? <button onClick={() => { setSkipped(m.id, false); setMenu(false); }}><Undo2 size={14} />{t(L('Undo skip', 'Atlamayı geri al'))}</button>
                  : <button onClick={() => { setSkipped(m.id, true); setMenu(false); if (next) go(next.route, next.sub); }}><SkipForward size={14} />{t(L('Skip this module (leave it out of the plan)', 'Bu modülü atla (plana girmesin)'))}</button>}
                {next && <button onClick={() => { setMenu(false); go(next.route, next.sub); }}><ChevronRight size={14} />{t(L('Go to the next module', 'Sonraki modüle geç'))}</button>}
                <span className="tiny muted" style={{ padding: '4px 10px' }}>{t(L('Skipped modules are listed under Progress → Skipped.', 'Atlananlar İlerleme → Atlananlar’da durur.'))}</span>
              </div>
            )}
          </span>
          <ModuleSummary moduleKey={m.units.length === 1 ? `page:${pageKey}` : m.id} title={t(m.title)} compact />
        </span>
      </div>
      {p.complete && !p.sheetSeen && p.status !== 'skipped' && (
        <div className="mstrip-done">
          <PartyPopper size={18} />
          <span><b>{t(L('Module finished!', 'Modülü bitirdin!'))}</b> {t(L('Read its “What you must know” sheet — tricks, mental formulas, formulas and examples — to close it.', '“Bilmen gerekenler” kartını oku — trickler, zihinden formüller, formüller ve örnekler — modül kapansın.'))}</span>
          <button className="btn sm primary" onClick={() => go('sheet', m.id)}>{t(L('Open the sheet', 'Kartı aç'))} →</button>
        </div>
      )}
    </div>
  );
}

export function ModuleFooter({ r, sub, go }: { r: Route; sub?: string; go: Go }) {
  const t = useT();
  const hit = moduleFor(r, sub);
  const m = hit?.mod;
  if (!m) return null;
  const { next } = neighbours(m.id);
  return (
    <footer className="mfoot">
      {m.related.length > 0 && (
        <div className="mfoot-rel">
          <span className="muted small">{t(L('Related', 'İlgili'))}:</span>
          {m.related.map((x, i) => <button key={i} className="chip" onClick={() => go(x.route, x.sub)}>{t(x.label)}</button>)}
          <button className="chip" onClick={() => go('sheet', m.id)}>{t(L('What you must know', 'Bilmen gerekenler'))}</button>
        </div>
      )}
      {next && <button className="btn mfoot-next" onClick={() => go(next.route, next.sub)}><span className="muted small">{t(L('Next module', 'Sıradaki modül'))}</span><b>{t(next.title)}</b><ChevronRight size={16} /></button>}
    </footer>
  );
}

/** "Continue where you left off" — top of the dashboard (one click) */
export function ResumeCard({ go }: { go: Go }) {
  const t = useT();
  const lang = useLang();
  const last = useAppState((s) => s.progress?.last);
  const skipped = useProgressDeps();
  const hidden = useAppState((s) => s.hiddenAreas);
  const s = useAppState((x) => x);
  const target = useMemo(() => {
    const cat = catalog();
    const lastMod = last ? cat.find((m) => m.id === last.id) : undefined;
    if (lastMod && last) { const pr = moduleProgress(s, lastMod); if (pr.status !== 'done' && pr.status !== 'skipped') return { mod: lastMod, route: last.route as Route, sub: last.sub, resume: true, pct: pr.pct }; }
    // otherwise the first module that is neither done, skipped nor hidden
    for (const m of cat) {
      if (skipped?.[m.id] || hidden?.includes(m.area)) continue;
      const pr = moduleProgress(s, m);
      if (pr.status === 'done') continue;
      const u = nextUnit(s, m);
      return { mod: m, route: (u?.route ?? m.route) as Route, sub: u ? u.sub : m.sub, resume: pr.status === 'started', pct: pr.pct };
    }
    return null;
  }, [last, s, skipped, hidden]);
  if (!target || (() => { try { return localStorage.getItem('mql.resume.hide') === '1'; } catch { return false; } })()) return null;
  const Icon = target.mod.icon;
  return (
    <button className="resume-card" onClick={() => go(target.route, target.sub)} style={{ ['--acc' as string]: target.mod.accent }}>
      <span className="resume-ico"><Icon size={26} /></span>
      <span className="resume-txt">
        <span className="small muted">{t(target.resume ? L('Continue where you left off', 'Kaldığın yerden devam et') : L('Start with', 'Buradan başla'))} · {t(target.mod.areaLabel)}</span>
        <b>{t(target.mod.title)}</b>
        <span className="bar"><i style={{ width: `${target.pct}%` }} /></span>
      </span>
      <span className="resume-go"><Play size={16} />{lang === 'tr' ? (target.resume ? 'Devam et' : 'Başla') : (target.resume ? 'Continue' : 'Start')}</span>
    </button>
  );
}
