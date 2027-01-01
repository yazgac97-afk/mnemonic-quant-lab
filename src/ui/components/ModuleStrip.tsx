/**
 * Module strip and footer (28 Dec 2026; one compact header since 29 Dec 2026), shown only on pages of a catalog module:
 *  - breadcrumb (menu item › Module › Unit), progress in one wording, ← Previous / Next →, "What you must know"
 *    (not on the module page, which lists it as its last step) and a "⋯" menu: AI module summary, mark as
 *    finished / I know this, skip
 *  - "Congratulations" banner when every unit is finished and the sheet has not been opened yet
 *  - footer: related pages and the next module
 * Also records the visit (for "Continue where you left off").
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, ScrollText, SkipForward, CheckCircle2, Undo2, PartyPopper, Play, MoreHorizontal, Sparkles } from 'lucide-react';
import { PageAI } from './PageAI';
import { IS_GAMBLE_APP } from '../../appKind';
import { progressText } from './modlabel';
import { L, useLang, useT } from '../../i18n';
import { setState, useAppState } from '../../core/store';
import { moduleFor, neighbours, catalog, type CatModule } from '../../core/curriculum';
import { moduleProgress, noteVisit, setSkipped, setKnown, nextUnit } from '../../core/modprogress';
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
  const st = useAppState((x) => x);
  const [menu, setMenu] = useState(false);
  const [summary, setSummary] = useState(false);
  useEffect(() => { if (m) noteVisit(m, r, sub); }, [m?.id, r, sub]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => { if (!(e.target as HTMLElement)?.closest?.('.mstrip-more')) setMenu(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [menu]);
  if (!m || !p) return null;
  const { prev, next } = neighbours(m.id);
  const pageKey = sub ? `${r}:${sub}` : r;
  const markPage = () => setState((s) => {
    const x = { ...(s.pagesDone ?? {}) };
    if (x[pageKey]) delete x[pageKey]; else x[pageKey] = { t: Date.now(), en: m.title.en, tr: m.title.tr, route: r, sub };
    s.pagesDone = x;
  }, { durable: true });
  const overview = r === m.route && (sub ?? '') === (m.sub ?? '') && r === 'gmodule'; // the module page lists the sheet as its last step
  // 29 Dec 2026: the breadcrumb starts with the menu item this page belongs to (Modules, or the area)
  const root = IS_GAMBLE_APP ? { label: L('Modules', 'Modüller'), go: () => go('gcourses') } : { label: m.areaLabel, go: () => go('mhub', m.area) };
  const label = progressText(st, m, p, t);
  const item = (on: () => void, icon: ReactNode, text: L) => <button role="menuitem" onClick={() => { setMenu(false); on(); }}>{icon}{t(text)}</button>;
  return (
    <div className="mstrip" data-module={m.id} style={{ ['--mod' as string]: m.accent }}>
      <div className="mstrip-row">
        <nav className="mstrip-crumb" aria-label={t(L('You are here', 'Buradasın'))}>
          <span className="mstrip-ic" aria-hidden="true"><m.icon size={14} /></span>
          <button className="link muted" onClick={root.go}>{t(root.label)}</button><span className="sep">›</span>
          {hit?.unit || r !== m.route || (sub ?? '') !== (m.sub ?? '')
            ? <button className="link" onClick={() => go(m.route, m.sub)}>{t(m.title)}</button>
            : <b>{t(m.title)}</b>}
          {hit?.unit && <><span className="sep">›</span><span className="mstrip-unit">{t(hit.unit.title).replace(/^[\d.–]+\s/, '')}</span></>}
        </nav>
        <div className="mstrip-prog" title={t(L('Module progress', 'Modül ilerlemesi'))}>
          {!p.practice && <div className="bar"><i style={{ width: `${p.pct}%` }} /></div>}
          <span className="tiny mstrip-pl">{label}</span>
          {p.status === 'done' && <span className="mstrip-ok" aria-label={t(L('finished', 'bitti'))}>✓</span>}
          {p.status === 'skipped' && <span className="tm-skip">{t(L('skipped', 'atlandı'))}</span>}
        </div>
      </div>
      <div className="mstrip-row acts">
        <span className="row gap-s">
          <button className="btn sm ghost" disabled={!prev} onClick={() => prev && go(prev.route, prev.sub)} title={prev ? t(prev.title) : ''} aria-label={t(L('Previous module', 'Önceki modül'))}><ChevronLeft size={14} /><span className="mstrip-tx">{t(L('Previous', 'Önceki'))}</span></button>
          <button className="btn sm ghost" disabled={!next} onClick={() => next && go(next.route, next.sub)} title={next ? t(next.title) : ''} aria-label={t(L('Next module', 'Sonraki modül'))}><span className="mstrip-tx">{t(L('Next', 'Sonraki'))}</span><ChevronRight size={14} /></button>
        </span>
        <span className="row gap-s">
          {!overview && <button className="btn sm" onClick={() => go('sheet', m.id)} title={t(L('What you must know', 'Bilmen gerekenler'))}><ScrollText size={14} /><span className="mstrip-tx">{t(L('What you must know', 'Bilmen gerekenler'))}</span></button>}
          <span className="menu-anchor mstrip-more">
            <button className="btn sm ghost" onClick={() => setMenu((x) => !x)} aria-expanded={menu} aria-haspopup="menu" aria-label={t(L('More', 'Diğer'))} title={t(L('More', 'Diğer'))}><MoreHorizontal size={16} /></button>
            {menu && (
              <div className="menu mstrip-menu" role="menu">
                {item(() => setSummary(true), <Sparkles size={14} />, L('Module summary (AI)', 'Modül özeti (YZ)'))}
                {p.practice && item(markPage, p.status === 'done' ? <Undo2 size={14} /> : <CheckCircle2 size={14} />, p.status === 'done' && !p.known ? L('Undo “finished”', '“Bitti” işaretini kaldır') : L('Mark as finished', 'Bitirdim olarak işaretle'))}
                {!p.practice && p.status !== 'done' && item(() => setKnown(m.id, true), <CheckCircle2 size={14} />, L('I already know this — count it as done', 'Bunu biliyorum — bitmiş say'))}
                {p.known && item(() => setKnown(m.id, false), <Undo2 size={14} />, L('Undo “I know this”', '“Biliyorum” işaretini kaldır'))}
                {p.status === 'skipped'
                  ? item(() => setSkipped(m.id, false), <Undo2 size={14} />, L('Undo skip', 'Atlamayı geri al'))
                  : item(() => { setSkipped(m.id, true); if (next) go(next.route, next.sub); }, <SkipForward size={14} />, L('Skip this module (leave it out of the plan)', 'Bu modülü atla (plana girmesin)'))}
                <span className="tiny muted mstrip-note">{t(L('Skipped modules are listed under Progress → Skipped.', 'Atlananlar İlerleme → Atlananlar’da durur.'))}</span>
              </div>
            )}
          </span>
        </span>
      </div>
      {summary && <ModuleSummary moduleKey={m.units.length === 1 ? `page:${pageKey}` : m.id} title={t(m.title)} autoOpen onClose={() => setSummary(false)} />}
      {p.complete && !p.practice && !p.sheetSeen && p.status !== 'skipped' && p.status !== 'done' && (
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
      {!IS_GAMBLE_APP && <PageAI title={t(m.title)} />}
      {m.related.length > 0 && (
        <div className="mfoot-rel">
          <span className="muted small">{t(L('Related', 'İlgili'))}:</span>
          {m.related.map((x, i) => <button key={i} className="chip" onClick={() => go(x.route, x.sub)}>{t(x.label)}</button>)}
        </div>
      )}
      {next && <button className="btn mfoot-next" onClick={() => go(next.route, next.sub)}><span className="muted small">{t(L('Next module', 'Sıradaki modül'))}</span><b>{t(next.title)}</b><ChevronRight size={16} /></button>}
    </footer>
  );
}

/**
 * "Next step" — the one primary action of the Today pages (29 Dec 2026). The module you were working in (if it is
 * started and not finished), else the first module that is neither finished, skipped nor hidden; it opens the
 * first unfinished lesson or drill of that module and says why it was chosen.
 */
export function ResumeCard({ go }: { go: Go }) {
  const t = useT();
  const lang = useLang();
  const last = useAppState((s) => s.progress?.last);
  const skipped = useProgressDeps();
  const hidden = useAppState((s) => s.hiddenAreas);
  const s = useAppState((x) => x);
  const target = useMemo(() => {
    const cat = catalog();
    const pick = (m: CatModule, resume: boolean) => {
      const pr = moduleProgress(s, m);
      const u = nextUnit(s, m);
      const unit = u && m.units.length > 1 ? u : undefined;
      return { mod: m, route: (unit?.route ?? m.route) as Route, sub: unit ? unit.sub : m.sub, unit, resume, pr };
    };
    const lastMod = last ? cat.find((m) => m.id === last.id) : undefined;
    if (lastMod && !skipped?.[lastMod.id] && !hidden?.includes(lastMod.area)) { const pr = moduleProgress(s, lastMod); if (pr.status === 'started') return pick(lastMod, true); }
    for (const m of cat) {
      if (skipped?.[m.id] || hidden?.includes(m.area)) continue;
      const pr = moduleProgress(s, m);
      if (pr.status === 'done') continue;
      return pick(m, pr.status === 'started');
    }
    return null;
  }, [last, s, skipped, hidden]);
  if (!target || (() => { try { return localStorage.getItem('mql.resume.hide') === '1'; } catch { return false; } })()) return null;
  const Icon = target.mod.icon;
  const why = target.resume ? L('You were working here', 'En son burada çalıştın') : target.pr.status === 'new' && catalog()[0]?.id === target.mod.id ? L('The first module', 'İlk modül') : L('The next module you have not finished', 'Bitirmediğin sıradaki modül');
  return (
    <button className="resume-card" onClick={() => go(target.route, target.sub)} style={{ ['--acc' as string]: target.mod.accent }}>
      <span className="resume-ico"><Icon size={26} /></span>
      <span className="resume-txt">
        <span className="small muted">{t(L('Next step', 'Sıradaki adım'))} · {t(target.mod.areaLabel)} · {t(why)}</span>
        <b>{t(target.mod.title)}{target.unit ? <span className="resume-unit"> — {t(target.unit.title).replace(/^[\d.–]+\s/, '')}</span> : null}</b>
        <span className="small muted">{progressText(s, target.mod, target.pr, t)}</span>
        {!target.pr.practice && <span className="bar"><i style={{ width: `${target.pr.pct}%` }} /></span>}
      </span>
      <span className="resume-go"><Play size={16} />{lang === 'tr' ? (target.resume ? 'Devam et' : 'Başla') : (target.resume ? 'Continue' : 'Start')}</span>
    </button>
  );
}
