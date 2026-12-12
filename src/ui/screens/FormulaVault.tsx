import { useMemo, useState } from 'react';
import { Rng } from '../../core/rng';
import { evaluate, freeVars, parseExpr } from '../../core/expr';
import { addCard } from '../../core/cards';
import { retrievability } from '../../core/fsrs';
import { recordSession, setState, uid, useAppState, type CustomFormula } from '../../core/store';
import { FORMULA_GROUPS, FORMULAS, type FormulaEntry } from '../../data/formulas';
import { L, Lf, UI, fmtNum, useLang, useT } from '../../i18n';
import { RichText, Tex, fmtPct } from '../components/kit';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';
import { FormulaIntel } from './FormulaIntel';

/** Mastery = mean FSRS retrievability of the formula's card (0 if not in deck) blended with practice accuracy. */
function useMastery(id: string): number | null {
  return useAppState((s) => {
    const c = s.cards.find((x) => x.source === `formula:${id}`);
    const prac = s.sessions.filter((x) => x.game === `formula:${id}`).flatMap((x) => x.items);
    const acc = prac.length ? prac.filter((i) => i.correct).length / prac.length : null;
    const r = c && c.mem.last ? retrievability((Date.now() - c.mem.last) / 86400000, c.mem.stability) : null;
    if (r == null && acc == null) return null;
    if (r == null) return acc;
    if (acc == null) return r;
    return 0.5 * r + 0.5 * acc;
  });
}

export default function FormulaVault({ sub, go }: ScreenProps) {
  const t = useT();
  const lang = useLang();
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<string>('all');
  const bookmarks = useAppState((s) => s.bookmarks);
  const custom = useAppState((s) => s.customFormulas);
  const [showCustom, setShowCustom] = useState(false);
  const [note, setNote] = useState('');
  const sel = FORMULAS.find((f) => f.id === sub);
  if (sel) return <FormulaDetail f={sel} onBack={() => go('vault')} onOpen={(id) => go('vault', id)} />;
  if (showCustom) return <CustomFormulas onBack={() => setShowCustom(false)} />;

  const norm = (s: string) => s.toLocaleLowerCase(lang).normalize('NFD').replace(/[̀-ͯ]/g, '');
  const list = FORMULAS.filter((f) => (group === 'all' || (group === 'bookmarks' ? bookmarks.includes(`formula:${f.id}`) : f.group === group)) && (!q || norm(f.name.en + ' ' + f.name.tr + ' ' + f.latex).includes(norm(q))));
  return (
    <div className="col fade-in">
      <ModuleHeader id="vault" chips={[{ k: t(L('Formulas', 'Formül')), v: FORMULAS.length }, { k: t(L('Bookmarked', 'Yer imli')), v: bookmarks.length }, { k: t(L('Custom', 'Özel')), v: custom.length }]} />
      <div className="panel">
        <div className="row">
          <input className="input" style={{ flex: 1, minWidth: 220 }} placeholder={t(L('Search formulas (name, symbol, TeX)…', 'Formül ara (isim, sembol, TeX)…'))} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t(UI.search)} />
          <select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="group">
            <option value="all">{t(L('All groups', 'Tüm gruplar'))}</option>
            <option value="bookmarks">★ {t(UI.bookmarked)}</option>
            {FORMULA_GROUPS.map((g) => <option key={g.id} value={g.id}>{t(g.name)}</option>)}
          </select>
          <button className="btn" onClick={() => { let n = 0; FORMULAS.forEach((f) => { if (addCard('formulas', f.name, f.latex, `formula:${f.id}`)) n++; }); setNote(t(Lf('{0} formula cards added to Spaced Repetition.', 'Aralıklı Tekrar’a {0} formül kartı eklendi.', n))); }}>{t(L('Add all to SRS', 'Tümünü SRS’e ekle'))}</button>
          <button className="btn" onClick={() => setShowCustom(true)}>{t(L('My formulas', 'Formüllerim'))} ({custom.length})</button>
        </div>
        {note && <div className="small green mt">{note}</div>}
        <div className="small faint mt">{FORMULAS.length} {t(L('formulas', 'formül'))} · {t(L('every example and practice value is computed by the expression engine', 'her örnek ve alıştırma değeri ifade motoruyla hesaplanır'))}</div>
      </div>
      {FORMULA_GROUPS.filter((g) => list.some((f) => f.group === g.id)).map((g) => (
        <div key={g.id} className="panel">
          <h2 className="mb">{t(g.name)}</h2>
          <div className="grid g2">
            {list.filter((f) => f.group === g.id).map((f) => <FormulaCard key={f.id} f={f} onOpen={() => go('vault', f.id)} />)}
          </div>
        </div>
      ))}
      {list.length === 0 && <div className="empty">{t(L('No formulas match.', 'Eşleşen formül yok.'))}</div>}
    </div>
  );
}

function FormulaCard({ f, onOpen }: { f: FormulaEntry; onOpen: () => void }) {
  const t = useT();
  const m = useMastery(f.id);
  return (
    <button className="list-item" onClick={onOpen}>
      <div className="row between"><strong>{t(f.name)}</strong><span className="mono small faint">{m == null ? '—' : fmtPct(m)}</span></div>
      <div style={{ overflowX: 'auto', marginTop: 6 }}><Tex tex={f.latex} /></div>
    </button>
  );
}

function FormulaDetail({ f, onBack, onOpen }: { f: FormulaEntry; onBack: () => void; onOpen: (id: string) => void }) {
  const t = useT();
  const lang = useLang();
  const bookmarked = useAppState((s) => s.bookmarks.includes(`formula:${f.id}`));
  const inDeck = useAppState((s) => s.cards.some((c) => c.source === `formula:${f.id}`));
  const mastery = useMastery(f.id);
  const exampleVars = useMemo(() => practiceVars(f, new Rng(7)), [f]);
  const [vars, setVars] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(exampleVars).map(([k, v]) => [k, String(v)])));
  let calc: string;
  try {
    calc = fmtNum(evaluate(f.expr, Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, parseFloat(v.replace(',', '.'))]))), lang, 8);
  } catch (e) {
    calc = '—';
  }
  const Section = ({ title, body }: { title: L; body: L }) => (
    <div className="panel tight"><div className="tiny cyan">{t(title)}</div><p><RichText text={t(body)} /></p></div>
  );
  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row between">
          <div className="row"><button className="btn sm ghost" onClick={onBack}>← {t(UI.back)}</button><h2>{t(f.name)}</h2></div>
          <div className="row">
            <span className="tag">{t(L('Mastery', 'Ustalık'))} {mastery == null ? '—' : fmtPct(mastery)}</span>
            <button className="btn sm" onClick={() => setState((s) => { const k = `formula:${f.id}`; s.bookmarks = s.bookmarks.includes(k) ? s.bookmarks.filter((x) => x !== k) : [...s.bookmarks, k]; })}>{bookmarked ? '★' : '☆'} {t(UI.bookmark)}</button>
            <button className="btn sm" disabled={inDeck} onClick={() => addCard('formulas', f.name, f.latex, `formula:${f.id}`)}>{inDeck ? t(L('In SRS deck ✓', 'SRS destesinde ✓')) : t(L('Add flashcard', 'Kart ekle'))}</button>
          </div>
        </div>
        <div className="formula-display mt"><Tex tex={f.latex} block /></div>
      </div>
      <div className="grid g2">
        <div className="panel">
          <h3>{t(L('Variables & units', 'Değişkenler ve birimler'))}</h3>
          <table className="t">
            <tbody>
              <tr><td><Tex tex={f.result.tex} /></td><td>{t(f.result.desc)}</td><td className="faint small">{f.result.unit ? t(f.result.unit) : ''}</td></tr>
              {f.vars.map((v) => <tr key={v.sym}><td><Tex tex={v.tex} /></td><td>{t(v.desc)}</td><td className="faint small">{v.unit ? t(v.unit) : ''}</td></tr>)}
            </tbody>
          </table>
        </div>
        <div className="panel">
          <h3>{t(L('Calculator (deterministic)', 'Hesaplayıcı (deterministik)'))}</h3>
          <div className="grid g2">
            {f.vars.map((v) => (
              <label key={v.sym} className="field"><span><Tex tex={v.tex} /></span><input className="input mono" value={vars[v.sym] ?? ''} onChange={(e) => setVars({ ...vars, [v.sym]: e.target.value })} inputMode="decimal" /></label>
            ))}
          </div>
          <div className="mt"><Tex tex={f.result.tex} /> = <span className="mono cyan" style={{ fontSize: '1.2em' }}>{calc}</span></div>
          <div className="small faint mt mono">{f.expr}</div>
        </div>
      </div>
      <div className="grid g2">
        <Section title={L('Intuition', 'Sezgi')} body={f.intuition} />
        <Section title={L('Derivation', 'Türetme')} body={f.derivation} />
        <Section title={L('Assumptions', 'Varsayımlar')} body={f.assumptions} />
        <Section title={L('Mental shortcut', 'Zihinsel kısayol')} body={f.shortcut} />
        <Section title={L('Common mistakes', 'Yaygın hatalar')} body={f.mistakes} />
        <Section title={L('Memorisation technique', 'Ezberleme tekniği')} body={f.mnemonic} />
      </div>
      <div className="panel">
        <h3>{t(L('Worked example', 'Çözümlü örnek'))}</h3>
        <p className="mono small">{Object.entries(exampleVars).map(([k, v]) => `${k} = ${fmtNum(v, lang, 6)}`).join(',  ')}</p>
        <p>⇒ <Tex tex={f.result.tex} /> = <span className="mono cyan">{fmtNum(evaluate(f.expr, exampleVars), lang, 8)}</span></p>
      </div>
      <FormulaIntel f={f} base={useMemo(() => { const o: Record<string, number> = {}; for (const v of f.vars) { const x = parseFloat((vars[v.sym] ?? '').replace(',', '.')); o[v.sym] = Number.isFinite(x) ? x : exampleVars[v.sym]; } return o; }, [vars, exampleVars, f])} />
      <FormulaPractice f={f} />
      {f.related.length > 0 && (
        <div className="panel">
          <h3>{t(L('Related formulas', 'İlgili formüller'))}</h3>
          <div className="row mt">{f.related.map((r) => { const g = FORMULAS.find((x) => x.id === r); return g ? <button key={r} className="btn sm" onClick={() => onOpen(r)}>{t(g.name)}</button> : null; })}</div>
        </div>
      )}
    </div>
  );
}

function practiceVars(f: FormulaEntry, rng: Rng): Record<string, number> {
  const out: Record<string, number> = {};
  for (const v of f.vars) {
    const [lo, hi, dp] = v.range;
    const x = lo + rng.next() * (hi - lo);
    out[v.sym] = +x.toFixed(dp);
  }
  // keep integer-like variables sensible
  if ('d1' in out && 'T' in out) out.d1 = +out.d1.toFixed(2);
  return out;
}

function FormulaPractice({ f }: { f: FormulaEntry }) {
  const t = useT();
  const lang = useLang();
  const [seed, setSeed] = useState(() => Rng.freshSeed());
  const vars = useMemo(() => practiceVars(f, new Rng(seed)), [f, seed]);
  let truth = NaN;
  try { truth = evaluate(f.expr, vars); } catch { /* skip */ }
  const [v, setV] = useState('');
  const [res, setRes] = useState<boolean | null>(null);
  const [startedAt, setStartedAt] = useState(() => performance.now());
  const check = () => {
    const g = parseFloat(v.replace(',', '.'));
    const ok = Number.isFinite(g) && Math.abs(g - truth) <= Math.max(1e-6, 0.005 * Math.abs(truth));
    setRes(ok);
    recordSession({ module: 'formula', game: `formula:${f.id}`, startedAt: Date.now(), durationMs: performance.now() - startedAt, items: [{ prompt: f.id, answer: String(truth), given: v, correct: ok, ms: performance.now() - startedAt, category: f.group, difficulty: 1, seed }], score: ok ? 1 : 0 });
  };
  return (
    <div className="panel">
      <div className="panel-head"><h3>{t(L('Practice (numerical problem-solving, ±0.5%)', 'Alıştırma (sayısal problem çözme, ±%0.5)'))}</h3><span className="tag amber">{t(L('calculator allowed', 'hesap makinesi serbest'))}</span></div>
      <p className="mono">{Object.entries(vars).map(([k, x]) => `${k} = ${fmtNum(x, lang, 6)}`).join(',  ')}</p>
      <form className="row" onSubmit={(e) => { e.preventDefault(); res == null ? check() : (setRes(null), setV(''), setSeed(Rng.freshSeed()), setStartedAt(performance.now())); }}>
        <span><Tex tex={f.result.tex} /> =</span>
        <input className="input mono" value={v} onChange={(e) => setV(e.target.value)} disabled={res != null} inputMode="decimal" style={{ width: 200 }} />
        <button className="btn primary">{res == null ? t(UI.check) : t(UI.next)}</button>
      </form>
      {res != null && <div className={`feedback mt ${res ? 'ok' : 'bad'}`}>{res ? t(UI.correct) : t(UI.wrong)} — <span className="mono">{fmtNum(truth, lang, 8)}</span></div>}
    </div>
  );
}

function CustomFormulas({ onBack }: { onBack: () => void }) {
  const t = useT();
  const list = useAppState((s) => s.customFormulas);
  const [name, setName] = useState('');
  const [expr, setExpr] = useState('');
  const [latex, setLatex] = useState('');
  const [notes, setNotes] = useState('');
  const [testVars, setTestVars] = useState<Record<string, string>>({});
  let vars: string[] = [];
  let err = '';
  try {
    vars = expr ? [...freeVars(parseExpr(expr))] : [];
  } catch (e) {
    err = (e as Error).message;
  }
  let value = '';
  try {
    if (expr && !err && vars.every((v) => testVars[v])) value = String(evaluate(expr, Object.fromEntries(vars.map((v) => [v, parseFloat(testVars[v])]))));
  } catch (e) {
    value = (e as Error).message;
  }
  const save = () => {
    if (!name || !expr || err) return;
    const f: CustomFormula = { id: uid(), name, expr, latex: latex || expr, vars: Object.fromEntries(vars.map((v) => [v, ''])), notes };
    setState((s) => void s.customFormulas.push(f));
    addCard('custom:formulas', name, f.latex, `custom-formula:${f.id}`);
    setName(''); setExpr(''); setLatex(''); setNotes('');
  };
  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row"><button className="btn sm ghost" onClick={onBack}>← {t(UI.back)}</button><h2>{t(L('My formulas', 'Formüllerim'))}</h2></div>
        <p className="small muted mt">{t(L('Expressions are parsed with proper precedence (^ right-associative, implicit multiplication) and evaluated without eval().', 'İfadeler doğru öncelikle ayrıştırılır (^ sağdan birleşimli, örtük çarpma) ve eval() kullanılmadan hesaplanır.'))}</p>
        <div className="grid g2 mt">
          <label className="field">{t(L('Name', 'Ad'))}<input className="input" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="field">{t(L('Expression (e.g. P*(1+r/m)^(m*t))', 'İfade (örn. P*(1+r/m)^(m*t))'))}<input className="input mono" value={expr} onChange={(e) => setExpr(e.target.value)} /></label>
          <label className="field">LaTeX ({t(L('optional', 'isteğe bağlı'))})<input className="input mono" value={latex} onChange={(e) => setLatex(e.target.value)} /></label>
          <label className="field">{t(L('Notes', 'Notlar'))}<input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
        </div>
        {err && <div className="red small mt">{err}</div>}
        {(latex || expr) && !err && <div className="formula-display mt"><Tex tex={latex || expr} block /></div>}
        {vars.length > 0 && (
          <div className="row mt">
            {vars.map((v) => <label key={v} className="field">{v}<input className="input mono" style={{ width: 110 }} value={testVars[v] ?? ''} onChange={(e) => setTestVars({ ...testVars, [v]: e.target.value })} /></label>)}
            {value && <span className="mono cyan">= {value}</span>}
          </div>
        )}
        <button className="btn primary mt" disabled={!name || !expr || !!err} onClick={save}>{t(UI.save)}</button>
      </div>
      {list.map((f) => (
        <div key={f.id} className="panel tight row between">
          <div><strong>{f.name}</strong> <span className="small faint mono">{f.expr}</span><div><Tex tex={f.latex} /></div></div>
          <button className="btn sm danger" onClick={() => setState((s) => { s.customFormulas = s.customFormulas.filter((x) => x.id !== f.id); })}>{t(UI.delete)}</button>
        </div>
      ))}
    </div>
  );
}
