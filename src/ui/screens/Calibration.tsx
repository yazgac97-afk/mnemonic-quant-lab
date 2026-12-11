/** Estimation & Calibration: 90% intervals on computable quantities + a personal forecast log. */
import { MathText } from '../mathText';
import { useMemo, useRef, useState } from 'react';
import { Rng } from '../../core/rng';
import { recordSession, setState, useAppState, type ForecastRecord } from '../../core/store';
import { brier, intervalQuestion, intervalScore, reliability, type IntervalQ } from '../../engines/calibration';
import { L, Lf, useLang, useT } from '../../i18n';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';
import { parseNum } from '../components/fin';
import { fmtPct } from '../components/kit';
import { activeNow } from '../../core/clock';

const ROUND = 10;
type Done = { q: IntervalQ; lo: number; hi: number; hit: boolean; score: number; ms: number };

export default function Calibration(_: ScreenProps) {
  const t = useT();
  const [tab, setTab] = useState<'intervals' | 'forecasts'>('intervals');
  const history = useAppState((s) => s.sessions.filter((x) => x.game === 'calibration'));
  const forecasts = useAppState((s) => s.forecasts);
  const hits = history.flatMap((s) => s.items);
  const b = brier(forecasts);
  return (
    <div className="col fade-in">
      <ModuleHeader id="calibration" chips={[
        { k: t(L('Interval hit rate', 'Aralık isabet oranı')), v: hits.length ? fmtPct(hits.filter((i) => i.correct).length / hits.length) : '—' },
        { k: t(L('Target', 'Hedef')), v: '90%' },
        { k: t(L('Brier (resolved)', 'Brier (sonuçlanan)')), v: b ? b.score.toFixed(3) : '—' },
      ]} />
      <div className="seg">
        <button className={tab === 'intervals' ? 'on' : ''} onClick={() => setTab('intervals')}>{t(L('90% intervals', '%90 aralıklar'))}</button>
        <button className={tab === 'forecasts' ? 'on' : ''} onClick={() => setTab('forecasts')}>{t(L('Forecast log', 'Tahmin günlüğü'))}</button>
      </div>
      {tab === 'intervals' ? <Intervals /> : <Forecasts />}
    </div>
  );
}

function Intervals() {
  const t = useT();
  useLang();
  const rng = useMemo(() => new Rng(), []);
  const [round, setRound] = useState(0);
  const [q, setQ] = useState<IntervalQ>(() => intervalQuestion(rng));
  const [lo, setLo] = useState('');
  const [hi, setHi] = useState('');
  const [done, setDone] = useState<Done[]>([]);
  const [shown, setShown] = useState<Done | null>(null);
  const started = useRef(Date.now());
  const shownAt = useRef(activeNow());
  const fmt = (x: number) => x.toLocaleString('en-US', { maximumSignificantDigits: 6 });
  const l = parseNum(lo), h = parseNum(hi);
  const valid = l != null && h != null && h >= l;
  const finished = done.length >= ROUND;

  const submit = () => {
    if (!valid || shown) return;
    const d: Done = { q, lo: l!, hi: h!, hit: q.truth >= l! && q.truth <= h!, score: intervalScore(l!, h!, q.truth), ms: activeNow() - shownAt.current };
    const all = [...done, d];
    setDone(all);
    setShown(d);
    if (all.length === ROUND) {
      recordSession({
        module: 'math', game: 'calibration', mode: 'interval90', startedAt: started.current, durationMs: Date.now() - started.current,
        items: all.map((x) => ({ prompt: t(x.q.prompt), answer: String(x.q.truth), given: `[${x.lo}, ${x.hi}]`, correct: x.hit, ms: x.ms, category: 'calibration', difficulty: 0 })),
        score: all.filter((x) => x.hit).length,
        extra: { meanIntervalScore: all.reduce((a, x) => a + x.score, 0) / all.length },
      });
    }
  };
  const next = () => { setShown(null); setLo(''); setHi(''); setQ(intervalQuestion(rng)); shownAt.current = activeNow(); };
  const restart = () => { setDone([]); setRound((r) => r + 1); started.current = Date.now(); next(); };

  if (finished && !shown) {
    const hitRate = done.filter((x) => x.hit).length / done.length;
    const verdict = hitRate < 0.7 ? L('Your intervals are too narrow — overconfident. Widen them until about 9 in 10 contain the truth.', 'Aralıklarınız çok dar — aşırı güven. Yaklaşık 10’da 9’u gerçeği içerene kadar genişletin.')
      : hitRate > 0.95 ? L('Every interval hit. If they were also very wide, you can tighten them; the score below penalises width.', 'Tüm aralıklar tuttu. Çok genişse daraltabilirsiniz; aşağıdaki skor genişliği cezalandırır.')
        : L('Close to the 90% target. Ten questions is a small sample — keep going before drawing conclusions.', '%90 hedefine yakın. On soru küçük bir örneklem — sonuç çıkarmadan önce devam edin.');
    return (
      <div className="panel" key={round}>
        <h2>{t(Lf('{0} of {1} intervals contained the truth', '{1} aralığın {0}’i gerçeği içerdi', done.filter((x) => x.hit).length, done.length))}</h2>
        <p>{t(verdict)}</p>
        <p className="small muted">{t(Lf('Mean interval score (log scale, lower is better): {0}', 'Ortalama aralık skoru (log ölçek, düşük daha iyi): {0}', +(done.reduce((a, x) => a + x.score, 0) / done.length).toFixed(2)))}</p>
        <table className="table small"><tbody>{done.map((x, i) => (
          <tr key={i}><td>{t(x.q.prompt)}</td><td className="mono">[{fmt(x.lo)}, {fmt(x.hi)}]</td><td className="mono">{fmt(x.q.truth)}</td><td>{x.hit ? '✓' : '✗'}</td></tr>
        ))}</tbody></table>
        <button className="btn primary mt" onClick={restart}>{t(L('New round', 'Yeni tur'))}</button>
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>{t(Lf('Question {0} of {1}', 'Soru {0} / {1}', Math.min(done.length + (shown ? 0 : 1), ROUND), ROUND))}</h2>
        <span className="small faint">{t(L('Give a range you are 90% sure contains the exact value. No calculator.', 'Kesin değeri içerdiğinden %90 emin olduğunuz bir aralık verin. Hesap makinesi yok.'))}</span>
      </div>
      <div style={{ fontSize: 'calc(1.4rem * var(--fs-q, 1))' }} className="mono"><MathText text={t(q.prompt)} /></div>
      <div className="row wrap gap-s mt">
        <label className="col gap-s small">{t(L('Low', 'Alt'))}<input className="input mono" inputMode="decimal" value={lo} disabled={!!shown} onChange={(e) => setLo(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} /></label>
        <label className="col gap-s small">{t(L('High', 'Üst'))}<input className="input mono" inputMode="decimal" value={hi} disabled={!!shown} onChange={(e) => setHi(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} /></label>
      </div>
      <div className="small faint mt">{t(L('Scientific notation works: 2.1e13.', 'Bilimsel gösterim çalışır: 2.1e13.'))}{lo && hi && !valid ? ' ' + t(L('High must be ≥ low.', 'Üst ≥ alt olmalı.')) : ''}</div>
      {!shown ? (
        <button className="btn primary mt" disabled={!valid} onClick={submit}>{t(L('Lock interval', 'Aralığı kilitle'))}</button>
      ) : (
        <div className="mt">
          <div className={shown.hit ? 'tag green' : 'tag red'}>{shown.hit ? t(L('Inside', 'İçinde')) : t(L('Outside', 'Dışında'))}</div>
          <div className="mt">{t(L('Exact value', 'Kesin değer'))}: <span className="mono">{fmt(q.truth)}</span></div>
          <div className="small muted mt">{t(q.how)}</div>
          <button className="btn primary mt" onClick={next}>{done.length >= ROUND ? t(L('See results', 'Sonuçları gör')) : t(L('Next', 'Sonraki'))}</button>
        </div>
      )}
    </div>
  );
}

function Forecasts() {
  const t = useT();
  const lang = useLang();
  const forecasts = useAppState((s) => s.forecasts);
  const [question, setQuestion] = useState('');
  const [p, setP] = useState('');
  const [criteria, setCriteria] = useState('');
  const pv = parseNum(p);
  const ok = question.trim().length > 3 && criteria.trim().length > 3 && pv != null && pv >= 0 && pv <= 100;
  const add = () => {
    if (!ok) return;
    const rec: ForecastRecord = { id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, t: Date.now(), question: question.trim(), p: pv! / 100, criteria: criteria.trim(), source: 'user' };
    setState((s) => { s.forecasts.unshift(rec); });
    setQuestion(''); setP(''); setCriteria('');
  };
  const resolve = (id: string, o: 0 | 1 | undefined) => setState((s) => { const f = s.forecasts.find((x) => x.id === id); if (f) { f.outcome = o; f.resolvedAt = o === undefined ? undefined : Date.now(); } });
  const b = brier(forecasts);
  const rel = reliability(forecasts).filter((x) => x.n > 0);
  const date = (ms: number) => new Date(ms).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB');

  return (
    <>
      <div className="panel">
        <div className="panel-head"><h2>{t(L('New forecast', 'Yeni tahmin'))}</h2><span className="small faint">{t(L('You write the question and resolve it yourself. Nothing is scored until it is resolved.', 'Soruyu siz yazar ve kendiniz sonuçlandırırsınız. Sonuçlanana kadar hiçbir şey puanlanmaz.'))}</span></div>
        <div className="col gap-s">
          <input className="input" placeholder={t(L('Question (yes/no), e.g. “Will I finish chapter 4 by Friday?”', 'Soru (evet/hayır), örn. “4. bölümü cumaya kadar bitirecek miyim?”'))} value={question} onChange={(e) => setQuestion(e.target.value)} />
          <input className="input" placeholder={t(L('Resolution criteria: exactly what counts as YES', 'Sonuçlanma ölçütü: tam olarak neyin EVET sayılacağı'))} value={criteria} onChange={(e) => setCriteria(e.target.value)} />
          <div className="row gap-s">
            <label className="row gap-s small">{t(L('Probability of YES (%)', 'EVET olasılığı (%)'))}<input className="input mono" style={{ width: 90 }} inputMode="decimal" value={p} onChange={(e) => setP(e.target.value)} /></label>
            <button className="btn primary" disabled={!ok} onClick={add}>{t(L('Log forecast', 'Tahmini kaydet'))}</button>
          </div>
        </div>
      </div>
      <div className="grid g2">
        <div className="panel">
          <h2 className="mb">{t(L('Score', 'Skor'))}</h2>
          {b ? (
            <>
              <div className="mono" style={{ fontSize: '1.6em' }}>{b.score.toFixed(3)}</div>
              <div className="small muted">{t(Lf('Brier score over {0} resolved forecasts (0 = perfect, 0.25 = always saying 50%).', '{0} sonuçlanmış tahmin üzerinden Brier skoru (0 = mükemmel, 0.25 = hep %50 demek).', b.n))}</div>
            </>
          ) : <div className="empty">{t(L('No resolved forecasts yet — no score is shown until there is one.', 'Henüz sonuçlanmış tahmin yok — en az bir tane olana kadar skor gösterilmez.'))}</div>}
        </div>
        <div className="panel">
          <h2 className="mb">{t(L('Reliability', 'Güvenilirlik'))}</h2>
          {rel.length ? (
            <table className="table small"><thead><tr><th>{t(L('Stated', 'Belirtilen'))}</th><th>n</th><th>{t(L('Happened', 'Gerçekleşen'))}</th></tr></thead>
              <tbody>{rel.map((x) => <tr key={x.lo}><td className="mono">{Math.round(x.lo * 100)}–{Math.round(x.hi * 100)}%</td><td className="mono">{x.n}</td><td className="mono">{fmtPct(x.freq)}</td></tr>)}</tbody></table>
          ) : <div className="empty">{t(L('Appears once forecasts are resolved.', 'Tahminler sonuçlandıkça görünür.'))}</div>}
        </div>
      </div>
      <div className="col gap-s">
        {forecasts.map((f) => (
          <div key={f.id} className="panel tight">
            <div className="row between wrap gap-s">
              <strong>{f.question}</strong>
              <span className="row gap-s">
                <span className="mono tag">{Math.round(f.p * 1000) / 10}%</span>
                {f.outcome === undefined ? (
                  <>
                    <button className="btn sm" onClick={() => resolve(f.id, 1)}>{t(L('Resolved YES', 'EVET oldu'))}</button>
                    <button className="btn sm" onClick={() => resolve(f.id, 0)}>{t(L('Resolved NO', 'HAYIR oldu'))}</button>
                  </>
                ) : (
                  <>
                    <span className={`tag ${f.outcome ? 'green' : 'red'}`}>{f.outcome ? t(L('YES', 'EVET')) : t(L('NO', 'HAYIR'))}</span>
                    <button className="btn sm ghost" onClick={() => resolve(f.id, undefined)}>{t(L('Undo', 'Geri al'))}</button>
                  </>
                )}
              </span>
            </div>
            <div className="small muted mt">{f.criteria} · {date(f.t)}{f.resolvedAt ? ` → ${date(f.resolvedAt)}` : ''}</div>
          </div>
        ))}
      </div>
    </>
  );
}
