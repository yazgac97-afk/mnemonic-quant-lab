/**
 * Curricula (phase 7): mathematics levels 1–10, quantitative finance and physics. Each topic says where it is trained:
 * computed practice here, a link to the module that already covers it, or "not in the app yet".
 */
import { useMemo, useState } from 'react';
import { Rng } from '../../core/rng';
import { useAppState } from '../../core/store';
import { useLiveSession } from '../../core/liveSession';
import { L, Lf, useT } from '../../i18n';
import { TRACKS, cq, checkCQ, CGEN_BY_ID, type CTopic } from '../../engines/curriculum';
import { RichText } from '../components/kit';
import { ModuleHeader } from '../components/visual';
import { AIButton } from '../components/AIButton';
import type { ScreenProps } from '../routes';

function Practice({ topic, onExit }: { topic: CTopic; onExit: () => void }) {
  const t = useT();
  const N = 8;
  const [base] = useState(() => Rng.freshSeed() % 1e9);
  const [i, setI] = useState(0);
  const [val, setVal] = useState('');
  const [res, setRes] = useState<boolean | null>(null);
  const [log, setLog] = useState<{ gen: string; seed: number; given: string; ok: boolean }[]>([]);
  const gens = topic.gens!;
  const live = useLiveSession(() => ({ module: 'math', game: `cur:${gens.join('+')}` }));
  const cur = useMemo(() => { const gen = gens[i % gens.length]; const seed = base + i * 7919; return { gen, seed, q: cq(gen, seed) }; }, [i, base, gens]);
  if (i >= N) {
    const k = log.filter((x) => x.ok).length;
    return <div className="col"><h3>{t(topic.name)} · {k}/{N}</h3><button className="btn primary" onClick={onExit}>{t(L('Done', 'Bitti'))}</button></div>;
  }
  const check = () => { const ok = checkCQ(cur.q, val); setRes(ok); const nl = [...log, { gen: cur.gen, seed: cur.seed, given: val, ok }]; setLog(nl); live.add({ prompt: cur.q.prompt.en, answer: String(cur.q.answer), given: val, correct: ok, ms: 0, category: `cur:${cur.gen}`, difficulty: 1, seed: cur.seed, t: Date.now() }, { score: nl.filter((x) => x.ok).length }); };
  const next = () => {
    if (i + 1 >= N) live.close({ score: log.filter((x) => x.ok).length, status: 'completed' });
    setI(i + 1); setVal(''); setRes(null);
  };
  return (
    <div className="col">
      <div className="row between"><strong>{t(topic.name)}</strong><span className="small mono">{i + 1}/{N}</span></div>
      <div className="small muted">{t(CGEN_BY_ID[cur.gen].name)}</div>
      <div className="panel"><RichText text={t(cur.q.prompt)} /></div>
      <form className="row gap-s" onSubmit={(e) => { e.preventDefault(); res == null ? check() : next(); }}>
        <input className="input mono" autoFocus inputMode="decimal" disabled={res != null} value={val} onChange={(e) => setVal(e.target.value)} style={{ flex: 1 }} />
        {cur.q.unit && <span className="small muted">{cur.q.unit}</span>}
        <button className="btn primary">{res == null ? t(L('Check', 'Kontrol')) : t(L('Next', 'Sonraki'))}</button>
      </form>
      {res != null && (
        <div className="col">
          <div className={`feedback ${res ? 'ok' : 'bad'}`}>{res ? t(L('Correct', 'Doğru')) : t(L('Not quite', 'Tam değil'))} — <span className="mono">{cur.q.answer}</span>{cur.q.tol > 0 ? <span className="small faint"> (±{(cur.q.tol * 100).toFixed(1)}%)</span> : null}</div>
          {cur.q.steps.map((s, j) => <div key={j} className="small"><RichText text={t(s)} /></div>)}
          {!res && <AIButton label={L('Explain the wrong step', 'Hatalı adımı açıkla')} context={`Question: ${cur.q.prompt.en}\nCorrect answer: ${cur.q.answer}\nLearner's answer: ${val}\nSteps: ${cur.q.steps.map((s) => s.en).join(' | ')}`} />}
        </div>
      )}
    </div>
  );
}

export default function Curriculum({ go }: ScreenProps) {
  const t = useT();
  const [track, setTrack] = useState<(typeof TRACKS)[number]['id']>('math');
  const [practice, setPractice] = useState<CTopic | null>(null);
  const sessions = useAppState((s) => s.sessions);
  const acc = (gens: string[]) => {
    const its = sessions.filter((x) => x.game.startsWith('cur:')).flatMap((x) => x.items).filter((it) => gens.some((g) => it.category === `cur:${g}`));
    return its.length ? { n: its.length, a: its.filter((x) => x.correct).length / its.length } : null;
  };
  if (practice) return <div className="col fade-in"><button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setPractice(null)}>← {t(L('Back', 'Geri'))}</button><Practice topic={practice} onExit={() => setPractice(null)} /></div>;
  const tr = TRACKS.find((x) => x.id === track)!;
  const all = TRACKS.flatMap((x) => x.levels.flatMap((l) => l.topics));
  return (
    <div className="col fade-in">
      <ModuleHeader id="curriculum" chips={[{ k: t(L('Topics', 'Konu')), v: all.length }, { k: t(L('Practice here', 'Burada pratik')), v: all.filter((x) => x.gens).length }, { k: t(L('Not yet', 'Henüz yok')), v: all.filter((x) => !x.gens && !x.link).length }]} />
      <div className="tabbar sticky">{TRACKS.map((x) => <button key={x.id} className={track === x.id ? 'on' : ''} onClick={() => setTrack(x.id)}>{t(x.name)}</button>)}</div>
      {tr.levels.map((lv) => (
        <section key={lv.id} className="panel col" style={{ gap: 6 }}>
          <strong>{t(lv.name)}</strong>
          {lv.topics.map((tp, j) => {
            const a = tp.gens ? acc(tp.gens) : null;
            return (
              <div key={j} className="row between wrap gap-s">
                <span>{t(tp.name)}{a && <span className="small faint mono"> · {Math.round(a.a * 100)}% ({a.n})</span>}</span>
                <span className="row gap-s">
                  {tp.gens && <button className="btn sm primary" onClick={() => setPractice(tp)}>{t(L('Practise', 'Çalış'))}</button>}
                  {tp.link && <button className="btn sm" onClick={() => go(tp.link!.r, tp.link!.sub)}>{t(tp.link.label)} →</button>}
                  {!tp.gens && !tp.link && <span className="small faint">{t(L('not in the app yet', 'uygulamada henüz yok'))}</span>}
                </span>
              </div>
            );
          })}
        </section>
      ))}
      <div className="small faint">{t(Lf('{0} topics have computed practice here; the rest link to the module that trains them or are marked as not yet covered.', '{0} konunun burada hesaplanan pratiği var; diğerleri onları çalıştıran modüle bağlanır ya da henüz kapsanmadığı belirtilir.', all.filter((x) => x.gens).length))}</div>
    </div>
  );
}
