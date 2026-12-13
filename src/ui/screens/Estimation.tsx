/**
 * Estimation Lab (phase 5): shortcut encyclopedia (approximation vs exact, error, bias, range), timed estimates within a
 * chosen tolerance, and "which shortcut fits?". All values are computed; the shortcut is always shown next to the exact value.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Rng } from '../../core/rng';
import { recordSession } from '../../core/store';
import { useLiveSession } from '../../core/liveSession';
import { L, Lf, useT } from '../../i18n';
import { SHORTCUTS, SHORTCUT_BY_ID, errors, estItem, shortcutChoices, withinTol, type EstItem } from '../../engines/estimation';
import { RichText, Tex } from '../components/kit';
import { ModuleHeader } from '../components/visual';
import { AIButton } from '../components/AIButton';
import type { ScreenProps } from '../routes';

type View = 'book' | 'timed' | 'which';
const GROUPS: { id: 'core' | 'advanced' | 'finance'; name: L }[] = [
  { id: 'core', name: L('Core mental maths', 'Temel zihinsel matematik') },
  { id: 'advanced', name: L('Advanced estimation', 'İleri tahmin') },
  { id: 'finance', name: L('Financial mental maths', 'Finansal zihinsel matematik') },
];
const pct = (x: number) => `${(x * 100).toFixed(x !== 0 && Math.abs(x) < 0.001 ? 4 : 2)}%`;

function Compare({ it }: { it: EstItem }) {
  const t = useT();
  const e = errors(it);
  return (
    <table className="t small">
      <tbody>
        <tr><td>{t(L('Shortcut', 'Kısayol'))}</td><td><Tex tex={it.approxTex} /></td><td className="mono">{it.approx.toFixed(it.dp)}</td></tr>
        <tr><td>{t(L('Exact', 'Kesin'))}</td><td><Tex tex={it.exactTex} /></td><td className="mono">{it.exact.toFixed(it.dp)}</td></tr>
        <tr><td>{t(L('Error', 'Hata'))}</td><td className="mono">{e.abs >= 0 ? '+' : ''}{e.abs.toFixed(it.dp)}</td><td className="mono">{Number.isFinite(e.rel) ? (e.rel >= 0 ? '+' : '') + pct(e.rel) : '—'}</td></tr>
      </tbody>
    </table>
  );
}

function Encyclopedia() {
  const t = useT();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [seed, setSeed] = useState(1);
  const list = SHORTCUTS.filter((s) => !q || `${s.name.en} ${s.name.tr} ${s.tex}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="col">
      <input className="input" placeholder={t(L('Search shortcuts', 'Kısayol ara'))} value={q} onChange={(e) => setQ(e.target.value)} />
      {GROUPS.map((g) => {
        const ss = list.filter((s) => s.group === g.id);
        if (!ss.length) return null;
        return (
          <section key={g.id} className="col" style={{ gap: 6 }}>
            <strong>{t(g.name)}</strong>
            {ss.map((s) => {
              const it = open === s.id ? estItem(s.id, seed) : null;
              return (
                <div key={s.id} className="panel tight col" style={{ gap: 6 }}>
                  <button className="row between" style={{ background: 'none', border: 0, color: 'inherit', padding: 0, textAlign: 'left', cursor: 'pointer' }} onClick={() => setOpen(open === s.id ? null : s.id)}>
                    <span><strong>{t(s.name)}</strong></span><span className="faint small">{open === s.id ? '−' : '+'}</span>
                  </button>
                  <div style={{ overflowX: 'auto' }}><Tex tex={s.tex} /></div>
                  {it && (
                    <>
                      <div className="small"><b>{t(L('Where it works', 'Nerede işe yarar'))}:</b> <RichText text={t(s.range)} /></div>
                      <div className="small"><b>{t(L('Bias', 'Sapma yönü'))}:</b> <RichText text={t(s.bias)} /></div>
                      <div className="small muted">{t(L('Worked example (computed):', 'Çözümlü örnek (hesaplanmış):'))} <RichText text={t(it.prompt)} /></div>
                      <Compare it={it} />
                      <div className="row wrap gap-s">
                        <button className="btn sm" onClick={() => setSeed((x) => x + 1)}>{t(L('Another example', 'Başka örnek'))}</button>
                        <AIButton label={L('Explain this shortcut', 'Bu kısayolu açıkla')} context={`Shortcut: ${s.name.en}\nFormula: ${s.tex}\nRange: ${s.range.en}\nBias: ${s.bias.en}\nExample: ${it.prompt.en} approx ${it.approx} vs exact ${it.exact}`} />
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

function Timed() {
  const t = useT();
  const [tol, setTol] = useState(0.05);
  const [secs, setSecs] = useState(30);
  const [ids, setIds] = useState<string[]>(SHORTCUTS.map((s) => s.id));
  const [run, setRun] = useState<{ seed: number; i: number; started: number; items: { id: string; seed: number; given: string; ok: boolean; ms: number }[] } | null>(null);
  const [val, setVal] = useState('');
  const [shown, setShown] = useState<null | { ok: boolean; it: EstItem; late: boolean }>(null);
  const [now, setNow] = useState(Date.now());
  const qStart = useRef(Date.now());
  useEffect(() => { if (!run || shown) return; const h = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(h); }, [run, shown]);
  const N = 10;
  const cur = useMemo(() => { if (!run) return null; const r = new Rng(run.seed + run.i * 7919); const id = ids[r.int(0, ids.length - 1)]; const s = run.seed + run.i * 104729; return { id, seed: s, it: estItem(id, s) }; }, [run, ids]);
  const left = run && !shown ? Math.max(0, secs - (now - qStart.current) / 1000) : secs;
  const live = useLiveSession(() => ({ module: 'math', game: 'estimation:timed' }));
  const submit = () => {
    if (!run || !cur) return;
    const g = parseFloat(val.replace(',', '.'));
    const ms = Date.now() - qStart.current; const late = ms > secs * 1000;
    const ok = !late && withinTol(g, cur.it.exact, tol);
    setShown({ ok, it: cur.it, late });
    setRun({ ...run, items: [...run.items, { id: cur.id, seed: cur.seed, given: val, ok, ms }] });
    live.add({ prompt: cur.it.prompt.en, answer: String(cur.it.exact), given: val, correct: ok, ms, category: `est:${cur.id}`, difficulty: Math.round(1 / tol), seed: cur.seed, t: Date.now() }, { score: run.items.filter((x) => x.ok).length + (ok ? 1 : 0) });
  };
  const next = () => {
    if (!run) return;
    if (run.i + 1 >= N) {
      live.close({ score: run.items.filter((x) => x.ok).length, status: 'completed' });
      setRun({ ...run, i: N }); setShown(null); return;
    }
    setRun({ ...run, i: run.i + 1 }); setShown(null); setVal(''); qStart.current = Date.now(); setNow(Date.now());
  };
  if (run && run.i >= N) {
    const k = run.items.filter((x) => x.ok).length;
    return (
      <div className="col">
        <h3>{t(Lf('{0} of {1} within ±{2}%', '{1} tahminden {0}\'i ±%{2} içinde', k, N, Math.round(tol * 100)))}</h3>
        {run.items.map((x, j) => { const it = estItem(x.id, x.seed); return <div key={j} className="small row between"><span>{t(SHORTCUT_BY_ID[x.id].name)}</span><span className="mono">{x.given || '—'} / {it.exact.toFixed(it.dp)} {x.ok ? '✓' : '✗'}</span></div>; })}
        <button className="btn primary" onClick={() => setRun(null)}>{t(L('Done', 'Bitti'))}</button>
      </div>
    );
  }
  if (run && cur) return (
    <div className="col">
      <div className="row between small"><span>{run.i + 1} / {N} · ±{Math.round(tol * 100)}%</span><span className="mono" style={{ color: left < 5 ? 'var(--red)' : undefined }}>{left.toFixed(0)} s</span></div>
      <div className="panel"><RichText text={t(cur.it.prompt)} /></div>
      {!shown ? (
        <form className="row gap-s" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <input className="input mono" autoFocus inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} style={{ flex: 1 }} />
          <button className="btn primary">{t(L('Check', 'Kontrol'))}</button>
        </form>
      ) : (
        <div className="col">
          <div className={`feedback ${shown.ok ? 'ok' : 'bad'}`}>{shown.late ? t(L('Too late — over the time limit.', 'Geç kaldın — süre aşıldı.')) : shown.ok ? t(L('Within tolerance.', 'Tolerans içinde.')) : t(L('Outside tolerance.', 'Tolerans dışında.'))}</div>
          <div className="small muted">{t(SHORTCUT_BY_ID[cur.id].name)}</div>
          <Compare it={shown.it} />
          <button className="btn primary" autoFocus onClick={next}>{t(L('Next', 'Sonraki'))}</button>
        </div>
      )}
    </div>
  );
  return (
    <div className="col">
      <div className="small muted">{t(L('Ten estimates. Each must land within the tolerance of the exact value before the timer runs out. After each, you see the shortcut, the exact value and the error.', 'On tahmin. Her biri süre dolmadan kesin değerin tolerans aralığına düşmeli. Her birinden sonra kısayolu, kesin değeri ve hatayı görürsün.'))}</div>
      <label className="row gap-s small">{t(L('Tolerance', 'Tolerans'))}<div className="seg">{[0.01, 0.02, 0.05, 0.1].map((x) => <button key={x} className={tol === x ? 'on' : ''} onClick={() => setTol(x)}>±{x * 100}%</button>)}</div></label>
      <label className="row gap-s small">{t(L('Seconds per question', 'Soru başına saniye'))}<input className="input mono" type="number" min={5} max={300} value={secs} onChange={(e) => setSecs(Math.max(5, Math.min(300, Math.round(+e.target.value || 30))))} style={{ width: 80 }} /></label>
      <div className="row wrap gap-s">{SHORTCUTS.map((s) => <label key={s.id} className="small row gap-s"><input type="checkbox" checked={ids.includes(s.id)} onChange={(e) => setIds(e.target.checked ? [...ids, s.id] : ids.filter((x) => x !== s.id).length ? ids.filter((x) => x !== s.id) : ids)} />{t(s.name)}</label>)}</div>
      <button className="btn primary" onClick={() => { qStart.current = Date.now(); setNow(Date.now()); setVal(''); setShown(null); setRun({ seed: Rng.freshSeed() % 1e9, i: 0, started: Date.now(), items: [] }); }}>{t(L('Start', 'Başla'))}</button>
    </div>
  );
}

function Which() {
  const t = useT();
  const [seed, setSeed] = useState(() => Rng.freshSeed() % 1e9);
  const [pick, setPick] = useState<string | null>(null);
  const [score, setScore] = useState({ k: 0, n: 0 });
  const r = new Rng(seed);
  const id = SHORTCUTS[r.int(0, SHORTCUTS.length - 1)].id;
  const it = estItem(id, seed);
  const opts = shortcutChoices(id, seed);
  const choose = (x: string) => {
    if (pick) return;
    setPick(x); const ok = x === id; setScore((s) => ({ k: s.k + (ok ? 1 : 0), n: s.n + 1 }));
    recordSession({ module: 'math', game: 'estimation:which', startedAt: Date.now(), durationMs: 0, items: [{ prompt: it.prompt.en, answer: id, given: x, correct: ok, ms: 0, category: `est:${id}`, difficulty: 1, seed }], score: ok ? 1 : 0 });
  };
  return (
    <div className="col">
      <div className="small muted">{t(L('Which shortcut fits this problem best? Then see how good it is here.', 'Bu soruya en uygun kısayol hangisi? Sonra burada ne kadar iyi olduğuna bak.'))} <span className="mono">{score.k}/{score.n}</span></div>
      <div className="panel"><RichText text={t(it.prompt)} /></div>
      <div className="col gap-s">{opts.map((x) => <button key={x} className={`btn ${pick ? (x === id ? 'primary' : x === pick ? 'danger' : '') : ''}`} onClick={() => choose(x)} style={{ justifyContent: 'flex-start' }}><span style={{ textAlign: 'left' }}>{t(SHORTCUT_BY_ID[x].name)} · <Tex tex={SHORTCUT_BY_ID[x].tex} /></span></button>)}</div>
      {pick && (<><Compare it={it} /><button className="btn primary" onClick={() => { setPick(null); setSeed(Rng.freshSeed() % 1e9); }}>{t(L('Next', 'Sonraki'))}</button></>)}
    </div>
  );
}

export default function Estimation(_: ScreenProps) {
  const t = useT();
  const [view, setView] = useState<View>('book');
  return (
    <div className="col fade-in">
      <ModuleHeader id="estimation" chips={[{ k: t(L('Shortcuts', 'Kısayol')), v: SHORTCUTS.length }]} />
      <div className="tabbar sticky">
        {([['book', L('Shortcut encyclopedia', 'Kısayol ansiklopedisi')], ['timed', L('Estimate in time', 'Süreli tahmin')], ['which', L('Which shortcut?', 'Hangi kısayol?')]] as [View, L][]).map(([v, n]) => <button key={v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{t(n)}</button>)}
      </div>
      {view === 'book' && <Encyclopedia />}
      {view === 'timed' && <Timed />}
      {view === 'which' && <Which />}
    </div>
  );
}
