/** Performance Center: categories, weak points, speed vs accuracy and daily/weekly/monthly reports from stored history. */
import { useMemo, useState } from 'react';
import { useAppState } from '../../core/store';
import { catOf, DAY, PERF_CATS, periodReport, recurringErrors, records, speedAccuracy, weakPoints, type PerfCat } from '../../core/progress';
import { GAMES20, GAME20_BY_ID } from '../../engines/games20';
import { ANY_GEN } from '../../engines/registry';
import { ERROR_LABELS, type ErrorTag } from '../../engines/math/check';
import { L, Lf, useLang, useT } from '../../i18n';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';
import { fmtPct } from '../components/kit';
import { ChevronRight } from 'lucide-react';

type Period = 'day' | 'week' | 'month';
const startOf = (t: number, p: Period) => {
  const d = new Date(t); d.setHours(0, 0, 0, 0);
  if (p === 'week') d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  if (p === 'month') d.setDate(1);
  return d.getTime();
};
const next = (t: number, p: Period) => { const d = new Date(t); if (p === 'day') d.setDate(d.getDate() + 1); else if (p === 'week') d.setDate(d.getDate() + 7); else d.setMonth(d.getMonth() + 1); return d.getTime(); };
const prev = (t: number, p: Period) => { const d = new Date(t); if (p === 'day') d.setDate(d.getDate() - 1); else if (p === 'week') d.setDate(d.getDate() - 7); else d.setMonth(d.getMonth() - 1); return d.getTime(); };

export default function Performance({ go }: ScreenProps) {
  const t = useT();
  const lang = useLang();
  const sessions = useAppState((s) => s.sessions);
  const now = Date.now();
  const nameOf = (key: string) => { const id = key.replace(/^(gen|game):/, ''); return GAME20_BY_ID[id] ? t(GAME20_BY_ID[id].name) : ANY_GEN[id] ? t(ANY_GEN[id].name) : id; };
  const cats = useMemo(() => PERF_CATS.map((c) => {
    const ss = sessions.filter((s) => catOf(s) === c.id && s.items.length);
    const it = (from: number, to: number) => ss.filter((s) => s.startedAt >= from && s.startedAt < to).flatMap((s) => s.items);
    const cur = it(now - 30 * DAY, now + 1), old = it(now - 60 * DAY, now - 30 * DAY);
    const acc = (xs: { correct: boolean }[]) => (xs.length ? xs.filter((x) => x.correct).length / xs.length : NaN);
    const lv = ss.slice(-5).map((s) => s.levels?.at(-1)).filter((x): x is number => x != null);
    // speed over the same 30 days: answers with a measured time only (median, 90th percentile, correct per minute)
    const timed = cur.filter((x) => x.ms > 0).map((x) => x.ms).sort((a, b) => a - b);
    const q = (p: number) => (timed.length ? timed[Math.min(timed.length - 1, Math.ceil(p * timed.length) - 1)] : NaN);
    const mins = timed.reduce((a, b) => a + b, 0) / 60000;
    const speed = { n: timed.length, med: q(0.5), p90: q(0.9), cpm: mins > 0 ? cur.filter((x) => x.correct && x.ms > 0).length / mins : NaN };
    return { speed, c, n7: ss.filter((s) => s.startedAt >= now - 7 * DAY).length, acc30: acc(cur), n30: cur.length, accPrev: acc(old), nPrev: old.length, level: lv.length ? Math.round(lv.reduce((a, b) => a + b, 0) / lv.length) : null, weak: weakPoints(ss, now).slice(0, 2), sessions: ss.length };
  }), [sessions, now]);
  const weak = useMemo(() => weakPoints(sessions, now), [sessions, now]);
  const errs = useMemo(() => recurringErrors(sessions, now), [sessions, now]);

  return (
    <div className="col fade-in">
      <ModuleHeader id="performance" chips={[{ k: t(L('Sessions', 'Oturum')), v: sessions.length }, { k: t(L('Answers', 'Cevap')), v: sessions.reduce((a, s) => a + s.items.length, 0) }]} />
      <div className="small faint">{t(L('Everything here is computed from your own saved history. No overall IQ-style score is produced, and nothing is compared with other people.', 'Buradaki her şey kendi kayıtlı geçmişinizden hesaplanır. Genel IQ benzeri bir puan üretilmez ve kimseyle karşılaştırma yapılmaz.'))}</div>
      <div className="grid gauto">
        {cats.map(({ c, n7, acc30, n30, accPrev, nPrev, level, weak: w, sessions: total, speed }) => (
          <div key={c.id} className={`panel cat-accent ${catClass(c.id)}`}>
            <div className="row between"><strong>{t(c.name)}</strong><button className="btn sm ghost" onClick={() => go(c.route as never, c.sub)} aria-label="open"><ChevronRight size={14} /></button></div>
            {total === 0 ? <div className="small faint mt">{t(L('No sessions yet.', 'Henüz oturum yok.'))}</div> : (
              <div className="small col gap-s mt">
                <span>{t(Lf('{0} sessions in the last 7 days', 'Son 7 günde {0} oturum', n7))}</span>
                <span>{t(L('Accuracy (30 d)', 'Doğruluk (30 g)'))}: <strong className="mono">{n30 ? fmtPct(acc30) : '—'}</strong> <span className="faint">n={n30}</span></span>
                {speed.n >= 5 ? (
                  <span className="mono-nums">{t(L('Median', 'Medyan'))} <strong className="mono">{(speed.med / 1000).toFixed(1)} {t(L('s', 'sn'))}</strong> · p90 <strong className="mono">{(speed.p90 / 1000).toFixed(1)} {t(L('s', 'sn'))}</strong> · <strong className="mono">{speed.cpm.toFixed(1)}</strong> {t(L('correct/min', 'doğru/dk'))} <span className="faint">n={speed.n}</span></span>
                ) : n30 > 0 ? <span className="faint">{t(Lf('Speed: needs 5 timed answers (have {0})', 'Hız: 5 süreli cevap gerekir ({0} var)', speed.n))}</span> : null}
                {nPrev >= 10 && n30 >= 10 && <span>{t(L('Trend vs previous 30 d', 'Önceki 30 güne göre'))}: <strong className={`mono ${acc30 >= accPrev ? 'pnl-pos' : 'pnl-neg'}`}>{acc30 >= accPrev ? '+' : ''}{Math.round((acc30 - accPrev) * 100)} pp</strong> <span className="faint">n={nPrev}→{n30}</span></span>}
                {level != null && <span>{t(L('Recent level', 'Son seviye'))}: <strong className="mono">{level}/20</strong></span>}
                {w.map((x) => <span key={x.key} className="item-miss">⚠ {nameOf(x.key)} — {t(x.reason)}</span>)}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="grid g2">
        <div className="panel">
          <h2 className="mb">{t(L('Weak points (repeated evidence only)', 'Zayıf noktalar (yalnızca tekrarlanan kanıt)'))}</h2>
          {weak.length === 0 ? <div className="empty">{t(L('None: a weakness needs ≥ 8 attempts, ≥ 3 wrong and < 70% accuracy in the last 90 days.', 'Yok: zayıflık için son 90 günde ≥ 8 deneme, ≥ 3 yanlış ve < %70 doğruluk gerekir.'))}</div> :
            weak.map((w) => <div key={w.key} className="row between small" style={{ borderBottom: '1px solid var(--line)', padding: '4px 0' }}><span>{nameOf(w.key)}</span><span className="faint">{t(w.reason)}</span></div>)}
          {errs.length > 0 && <div className="small mt">{t(L('Recurring error types', 'Tekrarlayan hata türleri'))}: {errs.map((e) => `${e.tag in ERROR_LABELS ? t(ERROR_LABELS[e.tag as ErrorTag]) : e.tag} (${e.n}, ${Math.round(e.share * 100)}%)`).join(' · ')}</div>}
          <div className="tiny faint mt">{t(L('Error types are the checker’s best guess from your answers, not a diagnosis.', 'Hata türleri, kontrolcünün cevaplarınızdan yaptığı en iyi tahmindir; teşhis değildir.'))}</div>
        </div>
        <SpeedAccuracy />
      </div>
      <Reports lang={lang} />
    </div>
  );
}
const catClass = (c: PerfCat) => ({ memory: 'cat-memory', mental: 'cat-math', prob: 'cat-prob', adv: 'cat-adv', fin: 'cat-fin', trading: 'cat-trading', mm: 'cat-trading', interview: 'cat-trading', formula: 'cat-formula' })[c];

function SpeedAccuracy() {
  const t = useT();
  const sessions = useAppState((s) => s.sessions);
  const [g, setG] = useState(GAMES20[0].id);
  const rows = speedAccuracy(sessions.filter((s) => s.game === g));
  return (
    <div className="panel">
      <div className="panel-head"><h2>{t(L('Speed versus accuracy by level', 'Seviyeye göre hız ve doğruluk'))}</h2>
        <select value={g} onChange={(e) => setG(e.target.value)} aria-label="game">{GAMES20.map((x) => <option key={x.id} value={x.id}>{t(x.name)}</option>)}</select></div>
      {rows.length === 0 ? <div className="empty">{t(L('No attempts in this game yet.', 'Bu oyunda henüz deneme yok.'))}</div> : (
        <table className="table small mono"><thead><tr><th>L</th><th>n</th><th>%</th><th>{t(L('Median s', 'Medyan sn'))}</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.level}><td>{r.level}</td><td>{r.n}</td><td>{Math.round(r.acc * 100)}</td><td>{(r.medianMs / 1000).toFixed(1)}</td></tr>)}</tbody></table>
      )}
      <div className="tiny faint">{t(L('Speed is never rewarded at the expense of correctness: compare rows only with enough attempts (n).', 'Hız asla doğruluk pahasına ödüllendirilmez: satırları yalnızca yeterli deneme (n) varsa karşılaştırın.'))}</div>
    </div>
  );
}

function Reports({ lang }: { lang: 'en' | 'tr' }) {
  const t = useT();
  const sessions = useAppState((s) => s.sessions);
  const [p, setP] = useState<Period>('week');
  const [at, setAt] = useState(() => startOf(Date.now(), 'week'));
  const from = startOf(at, p), to = next(from, p);
  const r = periodReport(sessions, from, to);
  const before = periodReport(sessions, prev(from, p), from);
  const fmtD = (x: number) => new Date(x).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB');
  const recs = Object.keys(r.games).flatMap((g) => records(sessions.filter((s) => s.game === g)).filter((x) => x.t >= from && x.t < to).map((x) => ({ g, x })));
  const label = (g: string) => (GAME20_BY_ID[g] ? t(GAME20_BY_ID[g].name) : g);
  return (
    <div className="panel">
      <div className="panel-head">
        <h2>{t(L('Reports', 'Raporlar'))}</h2>
        <span className="row gap-s">
          <div className="seg">{(['day', 'week', 'month'] as Period[]).map((x) => <button key={x} className={p === x ? 'on' : ''} onClick={() => { setP(x); setAt(startOf(Date.now(), x)); }}>{t({ day: L('Daily', 'Günlük'), week: L('Weekly', 'Haftalık'), month: L('Monthly', 'Aylık') }[x])}</button>)}</div>
          <button className="btn sm" onClick={() => setAt(prev(from, p))}>‹</button>
          <span className="small mono">{fmtD(from)} – {fmtD(to - 1)}</span>
          <button className="btn sm" disabled={to > Date.now()} onClick={() => setAt(next(from, p))}>›</button>
        </span>
      </div>
      {r.sessions === 0 ? <div className="empty">{t(L('No training in this period.', 'Bu dönemde antrenman yok.'))}</div> : (
        <div className="col gap-s small">
          <div className="grid g4">
            <div>{t(L('Sessions', 'Oturum'))}: <strong className="mono">{r.sessions}</strong></div>
            <div>{t(L('Questions answered', 'Cevaplanan soru'))}: <strong className="mono">{r.questions}</strong></div>
            <div>{t(L('Training time', 'Antrenman süresi'))}: <strong className="mono">{Math.round(r.durationMs / 60000)} {t(L('min', 'dk'))}</strong></div>
            <div>{t(L('Accuracy', 'Doğruluk'))}: <strong className="mono">{fmtPct(r.acc)}</strong>{before.questions >= 10 && r.questions >= 10 && <span className="faint"> ({t(L('previous', 'önceki'))} {fmtPct(before.acc)})</span>}</div>
            {p !== 'day' && <div>{t(L('Active days', 'Aktif gün'))}: <strong className="mono">{r.activeDays}</strong></div>}
          </div>
          <table className="table small"><thead><tr><th>{t(L('Game', 'Oyun'))}</th><th>n</th><th>%</th><th>{t(L('Levels reached', 'Ulaşılan seviyeler'))}</th></tr></thead>
            <tbody>{Object.entries(r.games).sort((a, b) => b[1].n - a[1].n).map(([g, v]) => <tr key={g}><td>{label(g)}</td><td className="mono">{v.n}</td><td className="mono">{Math.round(v.acc * 100)}</td><td className="mono">{v.levels.length ? `${Math.min(...v.levels)}–${Math.max(...v.levels)}` : '—'}</td></tr>)}</tbody></table>
          {recs.length > 0 && <div>{t(L('Personal records set in this period', 'Bu dönemde kırılan kişisel rekorlar'))}: {recs.map(({ g, x }) => `${label(g)} — ${t(x.name)} ${x.value}`).join(' · ')}</div>}
        </div>
      )}
      <div className="tiny faint mt">{t(L('Reports are recalculated from history for any past period; no network or AI is needed.', 'Raporlar geçmiş her dönem için geçmişten yeniden hesaplanır; ağ veya YZ gerekmez.'))}</div>
    </div>
  );
}
