/**
 * Mental Method Academy. The catalogue is generated from the drills themselves: every generator ships a
 * fastest method and alternatives, so the worked example shown here is the same engine that grades you.
 */
import { useMemo, useRef, useState } from 'react';
import { ALL_GENERATORS, buildQuestion } from '../../engines/registry';
import { DRILL_MAX, NATIVE20, drillLevelInfo } from '../../engines/drill20';
import { CATEGORIES } from '../../engines/math/all';
import type { CategoryId } from '../../engines/math/types';
import { useAppState } from '../../core/store';
import { tier20 } from '../../core/adaptive';
import { L, useT } from '../../i18n';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';
import { QuestionRunner } from '../components/QuestionRunner';
import { Search, Shuffle, Play } from 'lucide-react';

const CAT_NAMES: Record<string, L> = Object.fromEntries([
  ...CATEGORIES.map((c) => [c.id, c.name] as const),
  ['probability', L('Probability', 'Olasılık')],
  ['sequences', L('Sequences', 'Diziler')],
]);
const CAT_ORDER: CategoryId[] = ['arithmetic', 'shortcuts', 'percent', 'fractions', 'advanced', 'financial', 'probability', 'sequences'];

export default function MethodAcademy({ sub }: ScreenProps) {
  const t = useT();
  const skills = useAppState((s) => s.skills);
  const [q, setQ] = useState('');
  const [id, setId] = useState<string>(sub && ALL_GENERATORS.some((g) => g.id === sub) ? sub : ALL_GENERATORS[0].id);
  const [level, setLevel] = useState(3);
  const [seed, setSeed] = useState(1);
  const [practise, setPractise] = useState(false);
  const detail = useRef<HTMLDivElement>(null);
  const g = ALL_GENERATORS.find((x) => x.id === id)!;
  const lv = Math.max(level, g.minLevel);
  const ex = useMemo(() => buildQuestion(id, seed * 7919 + lv, lv), [id, seed, lv]);
  const needle = q.trim().toLowerCase();
  const list = ALL_GENERATORS.filter((x) => !needle || t(x.name).toLowerCase().includes(needle) || x.id.toLowerCase().includes(needle));

  if (practise) return <QuestionRunner module="math" game={`methods:${id}`} mode="learn" gens={[id]} title={g.name} onExit={() => setPractise(false)} />;

  return (
    <div className="col fade-in">
      <ModuleHeader id="methods" chips={[{ k: t(L('Methods', 'Yöntem')), v: ALL_GENERATORS.length }, { k: t(L('Categories', 'Kategori')), v: CAT_ORDER.length }]} />
      <div className="split">
        <div className="panel split-list">
          <label className="row gap-s mb"><Search size={15} /><input className="input" placeholder={t(L('Find a method', 'Yöntem ara'))} value={q} onChange={(e) => setQ(e.target.value)} /></label>
          {CAT_ORDER.map((c) => {
            const gs = list.filter((x) => x.category === c);
            if (!gs.length) return null;
            return (
              <div key={c} className="mb">
                <div className="small faint" style={{ textTransform: 'uppercase', letterSpacing: '.06em' }}>{t(CAT_NAMES[c])}</div>
                <div className="col gap-s mt">
                  {gs.map((x) => (
                    <button key={x.id} className="btn sm ghost" style={{ justifyContent: 'space-between', borderColor: x.id === id ? 'var(--accent)' : undefined }} onClick={() => { setId(x.id); setSeed(1); if (window.matchMedia('(max-width: 860px)').matches) setTimeout(() => detail.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0); }}>
                      <span style={{ textAlign: 'left' }}>{t(x.name)}</span>
                      <span className="mono faint">{skills[`math:${x.id}`] ? `L${tier20(skills[`math:${x.id}`].level)}` : ''}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className="col" style={{ minWidth: 0, scrollMarginTop: 64 }} ref={detail}>
          <div className="panel">
            <div className="panel-head">
              <h2>{t(g.name)}</h2>
              <span className="row gap-s wrap">
                <label className="small row gap-s">{t(L('Level', 'Seviye'))}
                  <input type="range" min={g.minLevel} max={DRILL_MAX} value={lv} onChange={(e) => setLevel(+e.target.value)} aria-label="level" />
                  <span className="mono">{lv}/{DRILL_MAX}</span>
                </label>
                <button className="btn sm" onClick={() => setSeed((s) => s + 1)}><Shuffle size={14} /> {t(L('Another example', 'Başka örnek'))}</button>
                <button className="btn sm primary" onClick={() => setPractise(true)}><Play size={14} /> {t(L('Practise this method', 'Bu yöntemi çalış'))}</button>
              </span>
            </div>
            <div className="tiny faint mb">{t(drillLevelInfo(id, lv))}{NATIVE20.has(id) ? '' : lv > 10 ? ` · ${t(L('This method has no new number tiers above level 10.', 'Bu yöntemin 10 üstünde yeni sayı katmanı yok.'))}` : ''}</div>
            <div className="row gap-s small">
              <span className="tag">{t(CAT_NAMES[g.category] ?? L(g.category, g.category))}</span>
              <span className={`tag ${ex.nature === 'exact' ? 'green' : 'amber'}`}>{ex.nature === 'exact' ? t(L('EXACT', 'TAM')) : t(L('APPROXIMATION', 'YAKLAŞIK'))}</span>
            </div>
            <div className="mt" style={{ fontSize: 'calc(1.15rem * var(--fs-q, 1))' }}>{t(ex.prompt)}</div>
            <div className="small mt">{t(L('Answer', 'Cevap'))}: <span className="mono" style={{ color: 'var(--green)' }}>{t(ex.answerText)}</span>
              {ex.tolerance.kind !== 'exact' && <span className="faint"> · {t(L('tolerance', 'tolerans'))} {ex.tolerance.kind === 'abs' ? `±${ex.tolerance.value}` : `±${ex.tolerance.value * 100}%`}</span>}
            </div>
          </div>
          <div className="panel">
            <h2 className="mb">{t(L('Fastest method', 'En hızlı yöntem'))}: {t(ex.fastest.title)}</h2>
            <ol className="col gap-s" style={{ paddingLeft: 20, margin: 0 }}>{ex.fastest.steps.map((s, i) => <li key={i}>{t(s)}</li>)}</ol>
          </div>
          <MethodCompare id={id} />
          {ex.alternatives.length > 0 && (
            <div className="panel">
              <h2 className="mb">{t(L('Alternatives and traps', 'Alternatifler ve tuzaklar'))}</h2>
              {ex.alternatives.map((m, i) => (
                <div key={i} className="mb"><strong>{t(m.title)}</strong><ul style={{ paddingLeft: 20, margin: '4px 0 0' }}>{m.steps.map((s, j) => <li key={j} className="small">{t(s)}</li>)}</ul></div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Two methods side by side, from your own answers only (no data → says so, never 0%). */
function MethodCompare({ id }: { id: string }) {
  const t = useT();
  const g = ALL_GENERATORS.find((x) => x.id === id)!;
  const peers = ALL_GENERATORS.filter((x) => x.category === g.category && x.id !== id);
  const [other, setOther] = useState<string>(peers[0]?.id ?? '');
  const items = useAppState((s) => s.sessions.flatMap((x) => x.items));
  const stat = (gid: string) => {
    const xs = items.filter((i) => i.gen === gid);
    const ms = xs.filter((i) => i.ms > 0).map((i) => i.ms).sort((a, b) => a - b);
    const q = (p: number) => ms[Math.min(ms.length - 1, Math.ceil(p * ms.length) - 1)];
    return { n: xs.length, acc: xs.length ? xs.filter((i) => i.correct).length / xs.length : null, med: ms.length ? q(0.5) : null, p90: ms.length ? q(0.9) : null };
  };
  if (!peers.length) return null;
  const a = stat(id), b = stat(other);
  const cell = (v: number | null, f: (x: number) => string) => (v == null ? '—' : f(v));
  return (
    <div className="panel">
      <div className="panel-head"><h2>{t(L('Compare with another method — your own results', 'Başka bir yöntemle karşılaştır — kendi sonuçların'))}</h2>
        <select value={other} onChange={(e) => setOther(e.target.value)} aria-label={t(L('Method to compare', 'Karşılaştırılacak yöntem'))}>{peers.map((x) => <option key={x.id} value={x.id}>{t(x.name)}</option>)}</select>
      </div>
      <table className="t"><thead><tr><th /><th className="num">n</th><th className="num">{t(L('Accuracy', 'Doğruluk'))}</th><th className="num">{t(L('Median', 'Medyan'))}</th><th className="num">p90</th></tr></thead>
        <tbody>{[[id, a], [other, b]].map(([gid, s]) => { const st = s as ReturnType<typeof stat>; return (
          <tr key={gid as string}><td>{t(ALL_GENERATORS.find((x) => x.id === gid)!.name)}</td><td className="num mono">{st.n}</td><td className="num mono">{st.n >= 5 ? cell(st.acc, (x) => `${Math.round(100 * x)}%`) : '—'}</td><td className="num mono">{st.n >= 5 ? cell(st.med, (x) => `${(x / 1000).toFixed(1)} ${t(L('s', 'sn'))}`) : '—'}</td><td className="num mono">{st.n >= 5 ? cell(st.p90, (x) => `${(x / 1000).toFixed(1)} ${t(L('s', 'sn'))}`) : '—'}</td></tr>); })}</tbody></table>
      <div className="tiny faint mt">{t(L('— means fewer than 5 answers so far; nothing is estimated.', '— henüz 5’ten az cevap demek; hiçbir şey tahmin edilmez.'))}</div>
    </div>
  );
}
