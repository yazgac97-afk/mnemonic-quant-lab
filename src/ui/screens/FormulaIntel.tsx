/**
 * Formula intelligence (phase 4) for every Formula Vault entry: visual intuition (how the result moves as one input
 * sweeps its range, all else fixed), sensitivity (elasticities at the current inputs), and active tests —
 * recognise the formula, match a symbol to its meaning, predict the direction of change. Everything is computed by the
 * expression engine at the shown inputs; directions are local statements, not global laws.
 */
import { useMemo, useState } from 'react';
import { evaluate } from '../../core/expr';
import { Rng } from '../../core/rng';
import { recordSession } from '../../core/store';
import { FORMULAS, type FormulaEntry } from '../../data/formulas';
import { L, Lf, useLang, useT, fmtNum } from '../../i18n';
import { Tex } from '../components/kit';
import { AIButton } from '../components/AIButton';

const safe = (expr: string, v: Record<string, number>) => { try { const x = evaluate(expr, v); return Number.isFinite(x) ? x : NaN; } catch { return NaN; } };

export function sweep(f: FormulaEntry, base: Record<string, number>, sym: string, n = 40) {
  const v = f.vars.find((x) => x.sym === sym)!;
  const [lo, hi] = v.range;
  return Array.from({ length: n + 1 }, (_, i) => { const x = lo + ((hi - lo) * i) / n; return { x, y: safe(f.expr, { ...base, [sym]: x }) }; }).filter((p) => Number.isFinite(p.y));
}
/** Elasticity: % change in the result for a +1% change in one input, by central difference at the current point. */
export function elasticity(f: FormulaEntry, base: Record<string, number>, sym: string): number {
  const x = base[sym]; if (!x) return NaN;
  const h = Math.abs(x) * 0.01, y0 = safe(f.expr, base);
  const up = safe(f.expr, { ...base, [sym]: x + h }), dn = safe(f.expr, { ...base, [sym]: x - h });
  return y0 ? ((up - dn) / (2 * h)) * (x / y0) : NaN;
}

function Chart({ pts, cur }: { pts: { x: number; y: number }[]; cur?: { x: number; y: number } }) {
  if (pts.length < 2) return null;
  const W = 320, H = 150, P = 6;
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const sx = (x: number) => P + ((x - x0) / (x1 - x0 || 1)) * (W - 2 * P), sy = (y: number) => H - P - ((y - y0) / (y1 - y0 || 1)) * (H - 2 * P);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: 480, height: 'auto' }} role="img">
      <rect x={0} y={0} width={W} height={H} fill="none" stroke="var(--line)" />
      <polyline fill="none" stroke="var(--accent-primary, var(--cyan))" strokeWidth={2} points={pts.map((p) => `${sx(p.x)},${sy(p.y)}`).join(' ')} />
      {cur && Number.isFinite(cur.y) && <circle cx={sx(cur.x)} cy={sy(cur.y)} r={4} fill="var(--amber)" />}
    </svg>
  );
}

type Quiz = { kind: 'which'; opts: string[]; right: string } | { kind: 'symbol'; sym: string; opts: number[]; right: number } | { kind: 'dir'; sym: string; right: 'up' | 'down' | 'flat' };

export function FormulaIntel({ f, base }: { f: FormulaEntry; base: Record<string, number> }) {
  const t = useT();
  const lang = useLang();
  const [sym, setSym] = useState(f.vars[0]?.sym ?? '');
  const pts = useMemo(() => (sym ? sweep(f, base, sym) : []), [f, base, sym]);
  const y = safe(f.expr, base);
  const els = f.vars.map((v) => ({ v, e: elasticity(f, base, v.sym) })).filter((x) => Number.isFinite(x.e)).sort((a, b) => Math.abs(b.e) - Math.abs(a.e));
  const [seed, setSeed] = useState(1);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ k: 0, n: 0 });
  const quiz = useMemo((): Quiz => {
    const r = new Rng(seed * 7919 + f.id.length);
    const k = r.int(0, 2);
    if (k === 0) { const same = FORMULAS.filter((g) => g.id !== f.id && g.group === f.group); const pool = same.length >= 3 ? same : FORMULAS.filter((g) => g.id !== f.id); const others: string[] = []; while (others.length < 3 && others.length < pool.length) { const g = pool[r.int(0, pool.length - 1)]; if (!others.includes(g.id)) others.push(g.id); } const opts = [f.id, ...others].sort(() => r.next() - 0.5); return { kind: 'which', opts, right: f.id }; }
    if (k === 1 && f.vars.length >= 2) { const i = r.int(0, f.vars.length - 1); const opts = f.vars.map((_, j) => j).sort(() => r.next() - 0.5).slice(0, Math.min(4, f.vars.length)); if (!opts.includes(i)) opts[0] = i; return { kind: 'symbol', sym: f.vars[i].sym, opts: opts.sort(() => r.next() - 0.5), right: i }; }
    const v = f.vars[r.int(0, f.vars.length - 1)]; const e = elasticity(f, base, v.sym);
    return { kind: 'dir', sym: v.sym, right: !Number.isFinite(e) || Math.abs(e) < 1e-6 ? 'flat' : e > 0 ? 'up' : 'down' };
  }, [seed, f, base]);
  const answer = (a: string) => {
    if (picked) return; setPicked(a);
    const right = quiz.kind === 'which' ? quiz.right : quiz.kind === 'symbol' ? String(quiz.right) : quiz.right;
    const ok = a === right; setScore((s) => ({ k: s.k + (ok ? 1 : 0), n: s.n + 1 }));
    recordSession({ module: 'formula', game: `formula-quiz:${f.id}`, startedAt: Date.now(), durationMs: 0, items: [{ prompt: `${quiz.kind}:${f.id}`, answer: right, given: a, correct: ok, ms: 0, category: f.group, difficulty: 1, seed }], score: ok ? 1 : 0 });
  };
  const vOf = (s: string) => f.vars.find((v) => v.sym === s)!;
  const btn = (a: string, label: React.ReactNode) => { const right = quiz.kind === 'which' ? quiz.right : quiz.kind === 'symbol' ? String(quiz.right) : quiz.right; return <button key={a} className={`btn ${picked ? (a === right ? 'primary' : a === picked ? 'danger' : '') : ''}`} style={{ justifyContent: 'flex-start' }} onClick={() => answer(a)}>{label}</button>; };
  return (
    <>
      <div className="panel">
        <h3>{t(L('Visual intuition', 'Görsel sezgi'))}</h3>
        <div className="row wrap gap-s small">{t(L('Sweep', 'Tara'))}: {f.vars.map((v) => <button key={v.sym} className={`btn sm ${sym === v.sym ? 'primary' : ''}`} onClick={() => setSym(v.sym)}><Tex tex={v.tex} /></button>)}</div>
        <Chart pts={pts} cur={sym ? { x: base[sym], y } : undefined} />
        <div className="small faint">{t(Lf('Result as {0} runs over its practice range, every other input held at the calculator values. The dot is the current point.', 'Sonuç, {0} alıştırma aralığında değişirken; diğer girdiler hesaplayıcıdaki değerlerde sabit. Nokta mevcut noktadır.', sym))}</div>
        {els.length > 0 && (
          <table className="t small mt"><thead><tr><th>{t(L('Input', 'Girdi'))}</th><th>{t(L('+1% in the input moves the result by', 'Girdide +%1, sonucu şu kadar değiştirir'))}</th></tr></thead>
            <tbody>{els.map(({ v, e }) => <tr key={v.sym}><td><Tex tex={v.tex} /></td><td className="mono">{e >= 0 ? '+' : ''}{fmtNum(e, lang, 3)}%</td></tr>)}</tbody></table>
        )}
        <div className="small faint">{t(L('Elasticities are local: they hold near these inputs and can change sign elsewhere.', 'Esneklikler yereldir: bu girdilerin yakınında geçerlidir, başka yerde işaret değiştirebilir.'))}</div>
      </div>
      <div className="panel col">
        <div className="row between"><h3>{t(L('Active test', 'Aktif test'))}</h3><span className="small mono">{score.k}/{score.n}</span></div>
        {quiz.kind === 'which' && (<><div>{t(Lf('Which one is “{0}”?', '“{0}” hangisi?', t(f.name)))}</div><div className="col gap-s">{quiz.opts.map((id) => btn(id, <Tex tex={FORMULAS.find((g) => g.id === id)!.latex} />))}</div></>)}
        {quiz.kind === 'symbol' && (<><div>{t(L('What does this symbol stand for here?', 'Bu sembol burada neyi ifade ediyor?'))} <Tex tex={vOf(quiz.sym).tex} /></div><div className="col gap-s">{quiz.opts.map((j) => btn(String(j), t(f.vars[j].desc)))}</div></>)}
        {quiz.kind === 'dir' && (<><div>{t(L('At the current inputs, if this input rises a little, the result…', 'Mevcut girdilerde bu girdi biraz artarsa sonuç…'))} <Tex tex={vOf(quiz.sym).tex} /></div><div className="row gap-s">{btn('up', t(L('rises', 'artar')))}{btn('down', t(L('falls', 'azalır')))}{btn('flat', t(L('does not change', 'değişmez')))}</div></>)}
        {picked && <button className="btn primary" onClick={() => { setPicked(null); setSeed((x) => x + 1); }}>{t(L('Next', 'Sonraki'))}</button>}
      </div>
      <div className="row wrap gap-s">
        <AIButton label={L('Explain this formula', 'Bu formülü açıkla')} context={`Formula: ${f.name.en}\n${f.latex}\nVariables: ${f.vars.map((v) => `${v.sym} = ${v.desc.en}`).join('; ')}\nAssumptions: ${f.assumptions.en}\nCurrent inputs: ${JSON.stringify(base)} → result ${y}`} suggestions={[t(L('Explain each symbol, where it is used in practice, and where it breaks', 'Her sembolü, pratikte nerede kullanıldığını ve nerede bozulduğunu açıkla'))]} />
      </div>
    </>
  );
}
