/**
 * Results (Dec 2026): every saved session, newest first — answers are saved while playing, so a session left
 * half-way is here too ("incomplete"). A second view lists each exercise once with ✓ done, times done, last date
 * and best score. Reads the existing session records only; nothing here writes or changes stored data.
 */
import { useEffect, useMemo, useState } from 'react';
import { L, Lf, useLang, useT } from '../../i18n';
import { useAppState, type SessionRecord } from '../../core/store';
import { registerSessionNames, sessionName } from '../../core/sessionNames';
import { doneByGame } from '../../core/doneMarks';
import { isResumable, progressText, remainingMs, requestResume } from '../../core/resume';
import { COURSES } from '../../data/course';
import { IS_GAMBLE_APP } from '../../appKind';
import { ModuleHeader } from '../components/visual';
import { Seg } from '../components/kit';
import type { ScreenProps } from '../routes';
import { CheckCircle2, CircleDashed, ChevronDown, ChevronRight } from 'lucide-react';
import './history.css';

let namesReady = false;
function useNameSources(): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (namesReady) return;
    namesReady = true;
    const lessons = new Map(COURSES.flatMap((c) => c.lessons.map((l) => [l.id, L(`${c.title.en} · ${l.title.en}`, `${c.title.tr} · ${l.title.tr}`)] as const)));
    registerSessionNames((g) => (g.startsWith('course:') ? lessons.get(g.slice(7)) : undefined));
    if (!IS_GAMBLE_APP) {
      void import('../../engines/registry').then((m) => {
        registerSessionNames((g) => m.ANY_GEN[g]?.name ?? m.ANY_GEN[g.replace(/^[a-z]+:/, '')]?.name);
        setN((x) => x + 1);
      });
    }
    setN((x) => x + 1);
  }, []);
  return n;
}

type Range = 'today' | '7' | '30' | 'all';
const DAY = 86400000;
const dayKey = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fmtDur = (ms: number) => { const s = Math.round(ms / 1000); return s < 60 ? `${s} sn` : `${Math.floor(s / 60)} dk ${s % 60 ? `${s % 60} sn` : ''}`.trim(); };
const fmtDurEn = (ms: number) => { const s = Math.round(ms / 1000); return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m${s % 60 ? ` ${s % 60}s` : ''}`; };

export default function History(_: ScreenProps) {
  const t = useT();
  const lang = useLang();
  useNameSources();
  const sessions = useAppState((s) => s.sessions);
  const [view, setView] = useState<'list' | 'done'>('list');
  const [range, setRange] = useState<Range>('7');
  const [open, setOpen] = useState<string | null>(null);

  const since = range === 'all' ? 0 : range === 'today' ? new Date(new Date().setHours(0, 0, 0, 0)).getTime() : Date.now() - Number(range) * DAY;
  const shown = useMemo(() => sessions.filter((s) => s.startedAt >= since && s.items.length > 0).sort((a, b) => b.startedAt - a.startedAt), [sessions, since]);
  const byDay = useMemo(() => {
    const m = new Map<string, SessionRecord[]>();
    for (const s of shown) { const k = dayKey(s.startedAt); m.set(k, [...(m.get(k) ?? []), s]); }
    return [...m.entries()];
  }, [shown]);
  const done = useMemo(() => doneByGame(sessions), [sessions]);
  const answers = shown.reduce((a, s) => a + s.items.length, 0);
  const right = shown.reduce((a, s) => a + s.items.filter((i) => i.correct).length, 0);
  const completed = shown.filter((s) => (s.status ?? 'completed') === 'completed').length;
  const dur = (ms: number) => (lang === 'tr' ? fmtDur(ms) : fmtDurEn(ms));
  const dateLabel = (k: string) => {
    const d = new Date(`${k}T12:00:00`);
    const today = dayKey(Date.now()), yest = dayKey(Date.now() - DAY);
    if (k === today) return t(L('Today', 'Bugün'));
    if (k === yest) return t(L('Yesterday', 'Dün'));
    return d.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  };
  const time = (ts: number) => new Date(ts).toLocaleTimeString(lang === 'tr' ? 'tr-TR' : 'en-GB', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="col fade-in hist">
      <ModuleHeader id="history" chips={[
        { k: t(L('Sessions', 'Oturum')), v: shown.length },
        { k: t(L('Completed', 'Tamamlanan')), v: completed },
        { k: t(L('Answers', 'Cevap')), v: answers },
        { k: t(L('Accuracy', 'İsabet')), v: answers ? `${Math.round((100 * right) / answers)}%` : '—' },
      ]} />
      <div className="row hist-bar">
        <Seg value={view} onChange={setView} label={t(L('View', 'Görünüm'))} options={[{ v: 'list', label: t(L('History', 'Geçmiş')) }, { v: 'done', label: t(L('Done exercises', 'Yapılanlar')) }]} />
        {view === 'list' && <Seg value={range} onChange={setRange} label={t(L('Period', 'Dönem'))} options={[{ v: 'today', label: t(L('Today', 'Bugün')) }, { v: '7', label: t(L('7 days', '7 gün')) }, { v: '30', label: t(L('30 days', '30 gün')) }, { v: 'all', label: t(L('All', 'Hepsi')) }]} />}
      </div>

      {view === 'list' && (byDay.length === 0
        ? <div className="panel small muted">{t(L('Nothing saved in this period yet. Every answer you give is saved here as you play.', 'Bu dönemde henüz kayıt yok. Verdiğin her cevap, oynarken buraya kaydedilir.'))}</div>
        : byDay.map(([k, list]) => (
          <section key={k} className="col hist-day">
            <h3 className="hist-dh">{dateLabel(k)} <span className="muted small">· {list.length} {t(L('sessions', 'oturum'))}</span></h3>
            {list.map((s) => {
              const n = s.items.length, ok = s.items.filter((i) => i.correct).length;
              const st = s.status ?? 'completed';
              const isOpen = open === s.id;
              return (
                <div key={s.id} className={`panel hist-row st-${st}`}>
                  <button className="hist-head" onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen}>
                    {st === 'completed' ? <CheckCircle2 size={18} className="hist-ok" aria-hidden="true" /> : <CircleDashed size={18} className="hist-part" aria-hidden="true" />}
                    <span className="hist-name">{t(sessionName(s))}</span>
                    <span className="hist-meta mono">{time(s.startedAt)} · {ok}/{n} · {n ? Math.round((100 * ok) / n) : 0}%{s.durationMs > 0 ? ` · ${dur(s.durationMs)}` : ''}</span>
                    <span className={`hist-st ${st}`}>{st === 'completed' ? t(L('Done', 'Yapıldı')) : st === 'active' ? t(L('In progress', 'Sürüyor')) : t(L('Left half-way', 'Yarım kaldı'))}</span>
                    {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </button>
                  {isResumable(s) && (
                    <div className="hist-resume row">
                      <span className="small muted">{t(L('Left at', 'Kaldığın yer'))} <b className="mono">{progressText(s)}</b>{remainingMs(s) != null ? ` · ${t(Lf('{0} left', '{0} kaldı', dur(remainingMs(s)!)))}` : ''}</span>
                      <button className="btn sm primary" onClick={() => requestResume(s.id)}>{t(L('Continue', 'Devam et'))} →</button>
                    </div>
                  )}
                  {isOpen && (
                    <ol className="hist-items">
                      {s.items.slice(0, 60).map((it, j) => (
                        <li key={j} className={it.correct ? 'ok' : 'no'}>
                          <span className="mark" aria-label={it.correct ? t(L('correct', 'doğru')) : t(L('wrong', 'yanlış'))}>{it.correct ? '✓' : '✗'}</span>
                          <span className="p">{it.prompt.replace(/[*$\\]/g, '').slice(0, 140)}</span>
                          {!it.correct && it.answer && <span className="a small muted">{t(Lf('Answer: {0}', 'Cevap: {0}', it.answer.slice(0, 60)))}{it.given ? ` · ${t(Lf('you: {0}', 'sen: {0}', it.given.slice(0, 40)))}` : ''}</span>}
                        </li>
                      ))}
                      {s.items.length > 60 && <li className="small muted">+{s.items.length - 60}</li>}
                    </ol>
                  )}
                </div>
              );
            })}
          </section>
        )))}

      {view === 'done' && (done.length === 0
        ? <div className="panel small muted">{t(L('No exercise done yet.', 'Henüz yapılmış egzersiz yok.'))}</div>
        : (
          <div className="col hist-done">
            {done.map((d) => (
              <div key={d.game} className="panel hist-drow">
                <CheckCircle2 size={18} className="hist-ok" aria-hidden="true" />
                <span className="hist-name">{t(sessionName({ game: d.game, module: d.module }))}</span>
                <span className="hist-meta mono">
                  {t(Lf('{0}× played', '{0} kez yapıldı', d.completed + d.incomplete))}{d.incomplete ? ` (${t(Lf('{0} left half-way', '{0} yarım kaldı', d.incomplete))})` : ''} · {t(L('best', 'en iyi'))} {d.bestPct}% · {new Date(d.last).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short' })}
                </span>
              </div>
            ))}
          </div>
        ))}
    </div>
  );
}
