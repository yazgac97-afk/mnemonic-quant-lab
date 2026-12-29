/**
 * Progress (28 Dec 2026): one page for everything about how far you are — modules by area with status and
 * percentage, recent activity, finished, skipped (undo), mastery map, mistakes, history (and reports in MQL).
 * 29 Dec 2026: "recent" lists modules with real activity only (answers, finished steps), never mere visits.
 * The old pages still open on their own routes; here they are tabs.
 */
import { lazy, Suspense, useMemo } from 'react';
import { Undo2 } from 'lucide-react';
import { L, Lf, useLang, useT, type L as LT } from '../../i18n';
import { progressText } from '../components/modlabel';
import { useAppState } from '../../core/store';
import { IS_GAMBLE_APP } from '../../appKind';
import { catalog, areasOf, moduleById } from '../../core/curriculum';
import { allProgress, setSkipped, setAreaHidden } from '../../core/modprogress';
import type { ScreenProps } from '../routes';
import { Head, Segs, Ring } from '../tm/kit';

const Finished = lazy(() => import('./Finished'));
const Mastery = lazy(() => import('./Mastery'));
const Mistakes = lazy(() => import('./Mistakes'));
const History = lazy(() => import('./History'));
const Performance = lazy(() => import('./Performance'));

type Tab = 'modules' | 'finished' | 'skipped' | 'mastery' | 'mistakes' | 'history' | 'reports';

export default function ProgressHub({ go, sub }: ScreenProps) {
  const t = useT();
  const tabs: [Tab, LT][] = [
    ['modules', L('Modules', 'Modüller')], ['finished', L('Finished', 'Bitirdiklerim')], ['skipped', L('Skipped', 'Atlananlar')],
    ['mastery', L('Mastery', 'Ustalık')], ['mistakes', L('Mistakes', 'Hatalar')], ['history', L('History', 'Geçmiş')],
    ...(IS_GAMBLE_APP ? [] : [['reports', L('Reports', 'Raporlar')] as [Tab, LT]]),
  ];
  const tab = (tabs.some(([k]) => k === sub) ? sub : 'modules') as Tab;
  const setTab = (v: Tab) => go('progress', v === 'modules' ? undefined : v);
  return (
    <div className="tm-sw progress-hub">
      <Head title={t(L('Progress', 'İlerleme'))} lead={t(L('Where you are in every module, what you finished or skipped, and how well you do.', 'Her modülde nerede olduğun, neleri bitirip atladığın ve ne kadar iyi gittiğin.'))} />
      <div className="ph-tabs"><Segs opts={tabs} value={tab} onChange={setTab} soft /></div>
      <Suspense fallback={<div className="muted small">…</div>}>
        {tab === 'modules' && <Modules go={go} />}
        {tab === 'finished' && <Finished go={go} />}
        {tab === 'skipped' && <Skipped go={go} />}
        {tab === 'mastery' && <Mastery go={go} />}
        {tab === 'mistakes' && <Mistakes go={go} />}
        {tab === 'history' && <History go={go} />}
        {tab === 'reports' && <Performance go={go} />}
      </Suspense>
    </div>
  );
}

function Modules({ go }: { go: ScreenProps['go'] }) {
  const t = useT();
  const lang = useLang();
  const st = useAppState((s) => s);
  const prog = useMemo(() => allProgress(st), [st]);
  const hidden = new Set(st.hiddenAreas ?? []);
  const cat = catalog();
  const totals = { done: 0, started: 0, skipped: 0, n: cat.length };
  for (const p of prog.values()) { if (p.status === 'done') totals.done++; else if (p.status === 'started') totals.started++; else if (p.status === 'skipped') totals.skipped++; }
  const recent = [...prog.entries()].filter(([, p]) => p.lastAt).sort((a, b) => b[1].lastAt - a[1].lastAt).slice(0, 8);
  const when = (ms: number) => new Date(ms).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return (
    <div className="col gap">
      <div className="ph-totals">
        <div><b>{totals.done}</b><span>{t(L('finished', 'tamamlandı'))}</span></div>
        <div><b>{totals.started}</b><span>{t(L('in progress', 'devam ediyor'))}</span></div>
        <div><b>{totals.n - totals.done - totals.started - totals.skipped}</b><span>{t(L('not started', 'başlanmadı'))}</span></div>
        <div><b>{totals.skipped}</b><span>{t(L('skipped', 'atlandı'))}</span></div>
      </div>
      {recent.length > 0 && (
        <section className="panel">
          <h3>{t(L('Recently', 'Son çalışılanlar'))}</h3>
          <ul className="ph-recent">{recent.map(([id, p]) => { const m = moduleById(id)!; return (
            <li key={id}><button className="link" onClick={() => go(m.route, m.sub)}>{t(m.title)}</button><span className="tiny muted">{when(p.lastAt)} · {progressText(st, m, p, t)}</span></li>
          ); })}</ul>
        </section>
      )}
      {areasOf().map((a) => (
        <section key={a.id} className={`panel ph-area ${hidden.has(a.id) ? 'is-hidden' : ''}`}>
          <div className="row between wrap gap-s">
            <h3>{t(a.label)}</h3>
            {!IS_GAMBLE_APP && <button className="btn sm ghost" onClick={() => setAreaHidden(a.id, !hidden.has(a.id))}>{t(hidden.has(a.id) ? L('Show area', 'Alanı göster') : L('Hide area', 'Alanı gizle'))}</button>}
          </div>
          <div className="ph-mods">{cat.filter((m) => m.area === a.id).map((m) => { const p = prog.get(m.id)!; const Icon = m.icon; return (
            <button key={m.id} className={`ph-mod st-${p.status}`} onClick={() => go(m.route, m.sub)} style={{ ['--acc' as string]: m.accent }}>
              <Icon size={18} /><span className="ph-mt">{t(m.title)}</span>
              {/* 29 Dec 2026: one figure per module — a ring for modules with lessons/drills, the session count for practice modules */}
              <span className="ph-ms">{p.status === 'done' ? '✓' : p.status === 'skipped' ? t(L('skipped', 'atlandı')) : p.practice ? (p.runs ? t(Lf('{0} sessions', '{0} tur', p.runs)) : '') : ''}</span>
              {!p.practice && p.status !== 'done' && p.status !== 'skipped' && <Ring pct={p.pct} size={30} />}
            </button>
          ); })}</div>
        </section>
      ))}
    </div>
  );
}

function Skipped({ go }: { go: ScreenProps['go'] }) {
  const t = useT();
  const skipped = useAppState((s) => s.skipped ?? {});
  const hidden = useAppState((s) => s.hiddenAreas ?? []);
  const ids = Object.keys(skipped).filter((id) => moduleById(id));
  return (
    <div className="col gap">
      {!ids.length && !hidden.length && <div className="panel muted">{t(L('Nothing skipped. Use “Skip” on a module page to leave a module out of the plan.', 'Atlanan bir şey yok. Bir modülü plandan çıkarmak için modül sayfasındaki “Atla”yı kullan.'))}</div>}
      {ids.map((id) => { const m = moduleById(id)!; return (
        <div key={id} className="panel row between wrap gap-s">
          <span><b>{t(m.title)}</b> <span className="tiny muted">· {t(m.areaLabel)}</span></span>
          <span className="row gap-s"><button className="btn sm ghost" onClick={() => go(m.route, m.sub)}>{t(L('Open', 'Aç'))}</button><button className="btn sm" onClick={() => setSkipped(id, false)}><Undo2 size={13} />{t(L('Undo skip', 'Atlamayı geri al'))}</button></span>
        </div>
      ); })}
      {hidden.map((a) => (
        <div key={a} className="panel row between wrap gap-s">
          <span><b>{t(areasOf().find((x) => x.id === a)?.label ?? L(a, a))}</b> <span className="tiny muted">· {t(L('hidden area', 'gizli alan'))}</span></span>
          <button className="btn sm" onClick={() => setAreaHidden(a, false)}><Undo2 size={13} />{t(L('Show again', 'Tekrar göster'))}</button>
        </div>
      ))}
    </div>
  );
}
