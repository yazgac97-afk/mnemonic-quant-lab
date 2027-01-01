/**
 * Calculator — "Hesap makinesi" (27 Dec 2026), both apps. Three tabs:
 *  1. Scientific: typed or keypad input, live result, DEG/RAD, 2nd functions, Ans, variables, memory, history.
 *  2. Probability & statistics: nCr/nPr, binomial, Poisson, normal / inverse normal, a data list, expected value table.
 *  3. Finance & betting: compound interest / TVM, percent change, odds ↔ probability, Kelly, break-even.
 * Every tool shows the formula it uses (LaTeX). History, memory and variables stay on this device.
 * The scientific calculator can float over any page ("Keep open").
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, History, PictureInPicture2, Trash2, X } from 'lucide-react';
import { L, useT, type L as LT } from '../../i18n';
import { Tex } from '../components/kit';
import {
  calculate, fmt, fmtGrouped, nCr, nPr, binomPdf, binomCdf, poissonPdf, poissonCdf, normalCdf, invNorm,
  mean, median, variance, stdev, quantile, modes, sum, FN_HELP, CalcError, type AngleMode, type CalcEnv,
} from '../../core/calc';
import { getState } from '../../core/store';
import { useExamLocked } from '../../core/examLock';
import './calc.css';

// ---------------- device-local store (history, memory, variables, angle) ----------------
const KEY = 'mql.calc.v1';
interface Saved { angle: AngleMode; ans: number; mem: number; vars: Record<string, number>; hist: { expr: string; val: string; t: number }[] }
const load = (): Saved => {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if (s && typeof s === 'object') return { angle: s.angle === 'rad' ? 'rad' : 'deg', ans: +s.ans || 0, mem: +s.mem || 0, vars: s.vars ?? {}, hist: Array.isArray(s.hist) ? s.hist.slice(0, 200) : [] }; } catch { /* */ }
  return { angle: 'deg', ans: 0, mem: 0, vars: {}, hist: [] };
};
const save = (s: Saved) => { try { localStorage.setItem(KEY, JSON.stringify({ ...s, hist: s.hist.slice(0, 200) })); } catch { /* */ } };
const FLOAT_KEY = 'mql.calc.float';
export const FLOAT_EVENT = 'mql:calc-float';
export const isFloatOpen = () => { try { return localStorage.getItem(FLOAT_KEY) === '1'; } catch { return false; } };
export const setFloatOpen = (on: boolean) => { try { localStorage.setItem(FLOAT_KEY, on ? '1' : '0'); } catch { /* */ } window.dispatchEvent(new Event(FLOAT_EVENT)); };

const TR_ERR: [RegExp, string][] = [
  [/^division by zero$/, 'sıfıra bölme'], [/^mod by zero$/, 'sıfıra göre mod'], [/^empty list$/, 'liste boş'], [/^empty$/, 'boş'],
  [/^need at least 2 values$/, 'en az 2 değer gerekli'], [/^bad number$/, 'hatalı sayı'], [/^incomplete expression$/, 'ifade eksik'],
  [/^missing \)$/, 'eksik )'], [/^not a real number$/, 'reel sayı değil'], [/^result is not finite$/, 'sonuç sonlu değil'],
  [/^even root of a negative number$/, 'negatif sayının çift dereceli kökü'], [/^√ of a negative number$/, 'negatif sayının karekökü'],
  [/^(ln|log) needs x > 0$/, '$1 için x > 0 olmalı'], [/^(asin|acos) needs −1 ≤ x ≤ 1$/, '$1 için −1 ≤ x ≤ 1 olmalı'],
  [/^tan is undefined here$/, 'tan burada tanımsız'], [/^n! needs n ≥ 0$/, 'n! için n ≥ 0 olmalı'],
  [/^p must be strictly between 0 and 1$/, 'p, 0 ile 1 arasında (uçlar hariç) olmalı'], [/^p must be between 0 and 1$/, 'p, 0 ile 1 arasında olmalı'],
  [/^λ must be > 0$/, 'λ > 0 olmalı'], [/^σ must be > 0$/, 'σ > 0 olmalı'],
  [/^(.+) must be a whole number ≥ 0$/, '$1 sıfır ya da pozitif tam sayı olmalı'], [/^(\w+) takes (.+) value\(s\)$/, '$1 $2 değer alır'],
  [/^(\w+)\( \) needs brackets$/, '$1( ) parantez ister'], [/^unknown name “(.+)”$/, 'bilinmeyen ad “$1”'],
  [/^unexpected character “(.+)”$/, 'beklenmeyen karakter “$1”'], [/^unexpected “(.+)”$/, 'beklenmeyen “$1”'], [/^“(.+)” is a built-in name$/, '“$1” yerleşik bir ad'],
];
const errText = (e: unknown) => {
  const m = e instanceof CalcError || e instanceof Error ? e.message : String(e);
  if (getState().settings.lang !== 'tr') return m;
  for (const [re, tr] of TR_ERR) if (re.test(m)) return m.replace(re, tr).replace('many', 'çok');
  return m;
};
const copy = (s: string) => { void navigator.clipboard?.writeText(s).catch(() => undefined); };

// ---------------- scientific calculator ----------------
type Key = { l: string; ins?: string; act?: string; cls?: string; title?: string };
const K = (l: string, ins = l, cls = ''): Key => ({ l, ins, cls });
const A = (l: string, act: string, cls = '', title?: string): Key => ({ l, act, cls, title });

export function Scientific({ compact = false }: { compact?: boolean }) {
  const t = useT();
  const [st, setSt] = useState<Saved>(load);
  const [line, setLine] = useState('');
  const [second, setSecond] = useState(false);
  const [err, setErr] = useState('');
  const [showHist, setShowHist] = useState(!compact);
  const inp = useRef<HTMLInputElement>(null);
  // on touch screens the keypad is the keyboard — don't pop up the phone keyboard
  const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
  useEffect(() => save(st), [st]);
  // another calculator (page or floating) may have changed the store
  useEffect(() => { const f = (e: StorageEvent) => { if (e.key === KEY) setSt(load()); }; window.addEventListener('storage', f); return () => window.removeEventListener('storage', f); }, []);

  const env: CalcEnv = { angle: st.angle, ans: st.ans, vars: st.vars };
  const preview = useMemo(() => {
    if (!line.trim()) return '';
    try { const r = calculate(line, env); return fmtGrouped(r.value); } catch { return ''; }
  }, [line, st.angle, st.ans, st.vars]); // eslint-disable-line react-hooks/exhaustive-deps

  const focus = () => inp.current?.focus();
  const insert = (s: string) => {
    const el = inp.current;
    const a = el?.selectionStart ?? line.length, b = el?.selectionEnd ?? line.length;
    // an operator right after a finished calculation continues from Ans
    const base = !line && st.hist.length && /^[+\-*/^×÷!%]/.test(s) ? 'ans' : '';
    const next = base ? base + s : line.slice(0, a) + s + line.slice(b);
    const caret = base ? next.length : a + s.length - (s.endsWith('()') ? 1 : 0);
    setLine(next); setErr('');
    requestAnimationFrame(() => { if (el) { el.focus(); el.setSelectionRange(caret, caret); } });
  };
  const run = () => {
    if (!line.trim()) return;
    try {
      const r = calculate(line, env);
      const val = fmt(r.value);
      setSt((s) => ({ ...s, ans: r.value, vars: r.assigned ? { ...s.vars, [r.assigned]: r.value } : s.vars, hist: [{ expr: line.trim(), val: r.assigned ? `${r.assigned} = ${val}` : val, t: Date.now() }, ...s.hist] }));
      setLine(''); setErr('');
    } catch (e) { setErr(errText(e)); }
  };
  const act = (a: string) => {
    if (a === 'eq') return run();
    if (a === 'ac') { setLine(''); setErr(''); return; }
    if (a === 'del') { const el = inp.current; const p = el?.selectionStart ?? line.length; if (p > 0) { setLine(line.slice(0, p - 1) + line.slice(p)); requestAnimationFrame(() => el?.setSelectionRange(p - 1, p - 1)); } return; }
    if (a === '2nd') return setSecond((x) => !x);
    if (a === 'angle') return setSt((s) => ({ ...s, angle: s.angle === 'deg' ? 'rad' : 'deg' }));
    if (a === 'neg') return insert('(-');
    const cur = (() => { try { return line.trim() ? calculate(line, env).value : st.ans; } catch { return NaN; } })();
    if (a === 'mc') return setSt((s) => ({ ...s, mem: 0 }));
    if (a === 'mr') return insert(fmt(st.mem));
    if (a === 'm+' && Number.isFinite(cur)) return setSt((s) => ({ ...s, mem: s.mem + cur }));
    if (a === 'm-' && Number.isFinite(cur)) return setSt((s) => ({ ...s, mem: s.mem - cur }));
  };

  const rows: Key[][] = second
    ? [
        [A('2nd', '2nd', 'on'), A(st.angle.toUpperCase(), 'angle', 'mode'), K('asin', 'asin('), K('acos', 'acos('), K('atan', 'atan(')],
        [K('x³', '^3'), K('∛', 'cbrt('), K('ⁿ√', 'root('), K('eˣ', 'e^'), K('2ˣ', '2^')],
        [K('nPr', 'nPr('), K('gcd', 'gcd('), K('lcm', 'lcm('), K('mod', 'mod('), K('|x|', 'abs(')],
        [K('sinh', 'sinh('), K('cosh', 'cosh('), K('tanh', 'tanh('), K('round', 'round('), K('φ', 'phi')],
      ]
    : [
        [A('2nd', '2nd'), A(st.angle.toUpperCase(), 'angle', 'mode'), K('sin', 'sin('), K('cos', 'cos('), K('tan', 'tan(')],
        [K('x²', '^2'), K('√', 'sqrt('), K('xʸ', '^'), K('ln', 'ln('), K('log', 'log(')],
        [K('nCr', 'nCr('), K('n!', '!'), K('%', '%'), K('π', 'pi'), K('e', 'e')],
        [K('(', '('), K(')', ')'), K(',', ','), K('1/x', '^(-1)'), K('Ans', 'ans')],
      ];
  const pad: Key[][] = [
    [A('MC', 'mc', 'mem'), A('MR', 'mr', 'mem'), A('M+', 'm+', 'mem'), A('M−', 'm-', 'mem'), A('AC', 'ac', 'clear')],
    [K('7'), K('8'), K('9'), K('÷', '/', 'op'), A('⌫', 'del', 'op', t(L('Delete', 'Sil')))],
    [K('4'), K('5'), K('6'), K('×', '*', 'op'), K('−', '-', 'op')],
    [K('1'), K('2'), K('3'), K('+', '+', 'op'), A('±', 'neg', 'op')],
    [K('0'), K('.'), K('E', 'E', 'op'), K('x', 'x', 'op'), A('=', 'eq', 'eq')],
  ];
  const press = (k: Key) => (k.act ? act(k.act) : insert(k.ins ?? k.l));
  const vars = Object.entries(st.vars);

  return (
    <div className={`calc-sci ${compact ? 'compact' : ''}`}>
      <div className="calc-main">
        <div className="calc-display" onClick={focus}>
          <div className="calc-flags">
            <span>{st.angle.toUpperCase()}</span>
            {second && <span>2nd</span>}
            {st.mem !== 0 && <span title={fmt(st.mem)}>M</span>}
            <span className="calc-ans">Ans = {fmt(st.ans)}</span>
          </div>
          <input
            ref={inp} className="calc-input" value={line} spellCheck={false} autoComplete="off" inputMode={touch ? 'none' : 'text'}
            placeholder={t(L('Type or tap: 2(3+4)^2, sin(30), nCr(52,5)…', 'Yaz ya da dokun: 2(3+4)^2, sin(30), nCr(52,5)…'))}
            onChange={(e) => { setLine(e.target.value); setErr(''); }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); run(); }
              else if (e.key === 'Escape') { setLine(''); setErr(''); }
              else if (e.key === 'ArrowUp' && !line && st.hist[0]) { e.preventDefault(); setLine(st.hist[0].expr); }
            }}
          />
          <div className={`calc-out ${err ? 'err' : ''}`}>{err || (preview ? `= ${preview}` : st.hist[0] ? `= ${fmtGrouped(st.ans)}` : '0')}</div>
        </div>
        <div className="calc-keys fn">{rows.flat().map((k, i) => <button key={i} className={`ck ${k.cls ?? ''}`} onClick={() => press(k)} title={k.title}>{k.l}</button>)}</div>
        <div className="calc-keys num">{pad.flat().map((k, i) => <button key={i} className={`ck ${k.cls ?? ''}`} onClick={() => press(k)} title={k.title}>{k.l}</button>)}</div>
      </div>
      {!compact && (
        <aside className="calc-side">
          <div className="row between"><b className="row gap-s"><History size={15} />{t(L('History', 'Geçmiş'))}</b>
            {st.hist.length > 0 && <button className="cp-act" onClick={() => setSt((s) => ({ ...s, hist: [] }))}><Trash2 size={13} />{t(L('Clear', 'Temizle'))}</button>}
          </div>
          <div className="calc-hist">
            {!st.hist.length && <span className="tiny muted">{t(L('Your calculations appear here. Tap one to reuse it.', 'Hesapların burada görünür. Tekrar kullanmak için birine dokun.'))}</span>}
            {st.hist.map((h, i) => (
              <div key={h.t + '-' + i} className="calc-h">
                <button className="calc-h-e" onClick={() => insert(h.expr)} title={t(L('Insert the expression', 'İfadeyi ekle'))}>{h.expr}</button>
                <span className="row gap-s"><button className="calc-h-v" onClick={() => insert(h.val.replace(/^.*= /, ''))} title={t(L('Insert the result', 'Sonucu ekle'))}>= {h.val}</button>
                  <button className="cp-act" onClick={() => copy(h.val.replace(/^.*= /, ''))} aria-label={t(L('Copy', 'Kopyala'))}><Copy size={12} /></button></span>
              </div>
            ))}
          </div>
          {vars.length > 0 && (
            <>
              <b className="mt">{t(L('Variables', 'Değişkenler'))}</b>
              <div className="calc-vars">{vars.map(([k, v]) => (
                <span key={k} className="pill"><button className="calc-h-e" onClick={() => insert(k)}>{k} = {fmt(v)}</button>
                  <button className="cp-act" onClick={() => setSt((s) => { const n = { ...s.vars }; delete n[k]; return { ...s, vars: n }; })} aria-label="×"><X size={11} /></button></span>
              ))}</div>
            </>
          )}
          <details className="calc-help">
            <summary>{t(L('All functions', 'Tüm fonksiyonlar'))}</summary>
            <ul>{FN_HELP.map((f) => <li key={f.fn}><code>{f.fn}</code> <span className="muted">— {t(L(f.en, f.tr))}</span></li>)}</ul>
            <p className="tiny muted">{t(L('Keys: Enter = result, Esc = clear, ↑ = last expression. "x = 5" stores a variable. "200 + 10%" = 220.', 'Tuşlar: Enter = sonuç, Esc = temizle, ↑ = son ifade. "x = 5" bir değişken kaydeder. "200 + 10%" = 220.'))}</p>
          </details>
        </aside>
      )}
      {compact && showHist && st.hist[0] && <div className="tiny muted calc-last" onClick={() => setShowHist(false)}>{st.hist[0].expr} = {st.hist[0].val}</div>}
    </div>
  );
}

// ---------------- small form helpers ----------------
function Num({ label, v, set, step = 'any', w }: { label: string; v: string; set: (s: string) => void; step?: string; w?: number }) {
  return <label className="calc-f" style={w ? { maxWidth: w } : undefined}><span>{label}</span><input inputMode="decimal" value={v} step={step} onChange={(e) => set(e.target.value)} /></label>;
}
const pct = (x: number) => `${fmt(x, 6)}%`;
const money = (x: number) => fmtGrouped(Math.round(x * 100) / 100);
const num = (s: string) => { const x = Number(String(s).replace(',', '.').trim()); return s.trim() === '' ? NaN : x; };
function Out({ rows }: { rows: [string, string | number][] }) {
  return <div className="calc-res">{rows.map(([k, v]) => <div key={k} className="row between"><span className="muted">{k}</span><b className="mono">{typeof v === 'number' ? fmtGrouped(v) : v}</b></div>)}</div>;
}
function Tool({ title, tex, children }: { title: LT; tex?: string; children: React.ReactNode }) {
  const t = useT();
  return <section className="panel calc-tool"><h3>{t(title)}</h3>{children}{tex && <div className="calc-tex"><Tex tex={tex} block /></div>}</section>;
}
function safe<T>(f: () => T): T | string { try { return f(); } catch (e) { return errText(e); } }
function Res({ r, ok }: { r: unknown; ok: (v: never) => React.ReactNode }) {
  return typeof r === 'string' ? <div className="calc-res err small">{r}</div> : <>{ok(r as never)}</>;
}

// ---------------- probability & statistics ----------------
function ProbStats() {
  const t = useT();
  const [n, setN] = useState('52'), [r, setR] = useState('5');
  const [bn, setBn] = useState('10'), [bp, setBp] = useState('0.5'), [bk, setBk] = useState('3');
  const [pl, setPl] = useState('2'), [pk, setPk] = useState('1');
  const [mu, setMu] = useState('0'), [sd, setSd] = useState('1'), [na, setNa] = useState('-1.96'), [nb, setNb] = useState('1.96'), [np, setNp] = useState('0.975');
  const [data, setData] = useState('2, 4, 4, 4, 5, 5, 7, 9');
  const [ev, setEv] = useState('35 1/38\n-1 37/38');
  const xs = data.split(/[\s,;]+/).map(num).filter((x) => Number.isFinite(x));
  const evRows = ev.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [x, p] = l.split(/[\s;]+/); return [num(x), parseProb(p)] as const; });

  return (
    <div className="calc-grid">
      <Tool title={L('Combinations & permutations', 'Kombinasyon ve permütasyon')} tex={String.raw`\begin{gathered}\binom{n}{r}=\frac{n!}{r!\,(n-r)!}\\ P(n,r)=\frac{n!}{(n-r)!}\end{gathered}`}>
        <div className="calc-row"><Num label="n" v={n} set={setN} /><Num label="r" v={r} set={setR} /></div>
        <Res r={safe(() => [nCr(num(n), num(r)), nPr(num(n), num(r))])} ok={([c, p]: number[]) => <Out rows={[['nCr', c], ['nPr', p], [t(L('Chance of one exact hand / outcome', 'Belirli tek bir sonucun olasılığı')), c ? `1 / ${fmtGrouped(c)}` : '—']]} />} />
      </Tool>
      <Tool title={L('Binomial', 'Binom')} tex={String.raw`\begin{gathered}P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}\\ \mu=np,\ \sigma=\sqrt{np(1-p)}\end{gathered}`}>
        <div className="calc-row"><Num label={t(L('n (trials)', 'n (deneme)'))} v={bn} set={setBn} /><Num label="p" v={bp} set={setBp} /><Num label="k" v={bk} set={setBk} /></div>
        <Res r={safe(() => { const N = num(bn), p = num(bp), k = num(bk); return [binomPdf(N, p, k), binomCdf(N, p, k), k > 0 ? 1 - binomCdf(N, p, k - 1) : 1, N * p, Math.sqrt(N * p * (1 - p))]; })}
          ok={([a, b, c, m, s]: number[]) => <Out rows={[['P(X = k)', a], ['P(X ≤ k)', b], ['P(X ≥ k)', c], ['μ', m], ['σ', s]]} />} />
      </Tool>
      <Tool title={L('Poisson', 'Poisson')} tex={String.raw`\begin{gathered}P(X=k)=\frac{e^{-\lambda}\lambda^k}{k!}\end{gathered}`}>
        <div className="calc-row"><Num label="λ" v={pl} set={setPl} /><Num label="k" v={pk} set={setPk} /></div>
        <Res r={safe(() => { const l = num(pl), k = num(pk); return [poissonPdf(l, k), poissonCdf(l, k), k > 0 ? 1 - poissonCdf(l, k - 1) : 1]; })}
          ok={([a, b, c]: number[]) => <Out rows={[['P(X = k)', a], ['P(X ≤ k)', b], ['P(X ≥ k)', c]]} />} />
      </Tool>
      <Tool title={L('Normal distribution', 'Normal dağılım')} tex={String.raw`\begin{gathered}P(a<X<b)=\Phi\!\left(\tfrac{b-\mu}{\sigma}\right)-\Phi\!\left(\tfrac{a-\mu}{\sigma}\right)\\ x_p=\mu+\sigma\,\Phi^{-1}(p)\end{gathered}`}>
        <div className="calc-row"><Num label="μ" v={mu} set={setMu} /><Num label="σ" v={sd} set={setSd} /></div>
        <div className="calc-row"><Num label="a" v={na} set={setNa} /><Num label="b" v={nb} set={setNb} /><Num label={t(L('p (for inverse)', 'p (ters için)'))} v={np} set={setNp} /></div>
        <Res r={safe(() => { const m = num(mu), s = num(sd), a = num(na), b = num(nb); return [normalCdf(b, m, s) - normalCdf(a, m, s), normalCdf(a, m, s), 1 - normalCdf(b, m, s), invNorm(num(np), m, s)]; })}
          ok={([i, lo, hi, q]: number[]) => <Out rows={[['P(a < X < b)', i], ['P(X < a)', lo], ['P(X > b)', hi], [t(L('x with P(X < x) = p', 'P(X < x) = p olan x')), q]]} />} />
      </Tool>
      <Tool title={L('Data list statistics', 'Veri listesi istatistikleri')} tex={String.raw`\begin{gathered}\bar x=\frac{1}{n}\sum x_i\\ s=\sqrt{\frac{\sum (x_i-\bar x)^2}{n-1}}\end{gathered}`}>
        <label className="calc-f wide"><span>{t(L('Numbers (comma, space or new line)', 'Sayılar (virgül, boşluk ya da yeni satır)'))}</span><textarea rows={3} value={data} onChange={(e) => setData(e.target.value)} /></label>
        {xs.length ? <Res r={safe(() => [xs.length, sum(xs), mean(xs), median(xs), modes(xs), xs.length > 1 ? stdev(xs) : NaN, stdev(xs, true), xs.length > 1 ? variance(xs) : NaN, Math.min(...xs), quantile(xs, 0.25), quantile(xs, 0.75), Math.max(...xs)] as const)}
          ok={([cnt, s, m, md, mo, ss, sp, vs, mn, q1, q3, mx]: [number, number, number, number, number[], number, number, number, number, number, number, number]) => (
            <Out rows={[['n', cnt], [t(L('Sum', 'Toplam')), s], [t(L('Mean', 'Ortalama')), m], [t(L('Median', 'Medyan')), md], [t(L('Mode', 'Mod')), mo.length ? mo.map((v) => fmt(v)).join(', ') : '—'],
              [t(L('Std. dev. (sample, s)', 'Std. sapma (örneklem, s)')), Number.isNaN(ss) ? '—' : ss], [t(L('Std. dev. (population, σ)', 'Std. sapma (kitle, σ)')), sp], [t(L('Variance (sample)', 'Varyans (örneklem)')), Number.isNaN(vs) ? '—' : vs],
              ['Min', mn], ['Q1', q1], ['Q3', q3], ['Max', mx], [t(L('Range', 'Açıklık')), mx - mn]]} />
          )} /> : <div className="tiny muted">{t(L('Enter some numbers.', 'Birkaç sayı gir.'))}</div>}
      </Tool>
      <Tool title={L('Expected value table', 'Beklenen değer tablosu')} tex={String.raw`\begin{gathered}E[X]=\sum_i x_i\,p_i\\ \operatorname{Var}(X)=\sum_i p_i\,(x_i-E[X])^2\end{gathered}`}>
        <label className="calc-f wide"><span>{t(L('One outcome per line: value  probability (0.25, 25% or 1/4)', 'Her satıra bir sonuç: değer  olasılık (0.25, %25 ya da 1/4)'))}</span><textarea rows={4} value={ev} onChange={(e) => setEv(e.target.value)} /></label>
        <Res r={safe(() => {
          if (!evRows.length || evRows.some(([x, p]) => !Number.isFinite(x) || !Number.isFinite(p))) throw new CalcError(t(L('Each line needs a value and a probability.', 'Her satırda bir değer ve bir olasılık olmalı.')));
          const P = sum(evRows.map(([, p]) => p)), E = sum(evRows.map(([x, p]) => x * p)), V = sum(evRows.map(([x, p]) => p * (x - E) ** 2));
          return [E, V, Math.sqrt(V), P];
        })} ok={([E, V, S, P]: number[]) => (
          <>
            <Out rows={[['E[X]', E], ['Var(X)', V], ['σ', S], [t(L('Sum of probabilities', 'Olasılıklar toplamı')), P]]} />
            {Math.abs(P - 1) > 1e-9 && <div className="tiny" style={{ color: 'var(--status-warning, #e2b93b)' }}>{t(L('The probabilities do not add up to 1.', 'Olasılıkların toplamı 1 değil.'))}</div>}
          </>
        )} />
      </Tool>
    </div>
  );
}
/** "0.25", "25%", "1/4" → 0.25 */
export function parseProb(s: string | undefined): number {
  if (!s) return NaN;
  const x = s.replace(',', '.').trim();
  if (x.endsWith('%')) return num(x.slice(0, -1)) / 100;
  if (x.includes('/')) { const [a, b] = x.split('/').map(num); return b ? a / b : NaN; }
  return num(x);
}

// ---------------- finance & betting ----------------
function FinanceBetting() {
  const t = useT();
  const [pv, setPv] = useState('10000'), [rate, setRate] = useState('40'), [yrs, setYrs] = useState('2'), [m, setM] = useState('12'), [pmt, setPmt] = useState('0');
  const [a, setA] = useState('80'), [b, setB] = useState('100');
  const [odds, setOdds] = useState('2.50'), [prob, setProb] = useState('45');
  const [bank, setBank] = useState('1000');
  const [ret, setRet] = useState('25'), [days, setDays] = useState('90');

  const tvm = safe(() => {
    const P = num(pv), r = num(rate) / 100, T = num(yrs), k = Math.max(1, Math.round(num(m))), A = num(pmt) || 0;
    if (![P, r, T].every(Number.isFinite)) throw new CalcError(t(L('Fill in every field.', 'Tüm alanları doldur.')));
    const i = r / k, N = k * T, g = (1 + i) ** N;
    const fv = P * g + (i ? A * ((g - 1) / i) : A * N);
    return [fv, fv - P - A * N, Math.pow(1 + i, k) - 1, P * Math.exp(r * T), r > 0 ? Math.log(2) / Math.log(1 + i) / k : NaN];
  });
  const dec = num(odds), p = num(prob.replace('%', '')) / 100;
  const kelly = safe(() => {
    if (!(dec > 1)) throw new CalcError(t(L('Decimal odds must be above 1.', 'Ondalık oran 1’den büyük olmalı.')));
    if (!(p > 0 && p < 1)) throw new CalcError(t(L('Win probability must be between 0 and 100%.', 'Kazanma olasılığı %0 ile %100 arasında olmalı.')));
    const bb = dec - 1, f = (bb * p - (1 - p)) / bb, edge = p * dec - 1;
    return [1 / dec, edge, f, Math.max(0, f) * num(bank), bb * 100 >= 100 ? `+${Math.round(bb * 100)}` : `${Math.round(-100 / bb)}`, `${fmt(bb)} : 1`];
  });

  return (
    <div className="calc-grid">
      <Tool title={L('Compound interest / future value', 'Bileşik faiz / gelecek değer')} tex={String.raw`\begin{gathered}FV=PV\left(1+\tfrac{r}{m}\right)^{mT}\\ {}+PMT\,\frac{\left(1+\tfrac{r}{m}\right)^{mT}-1}{r/m}\\ r_{\text{eff}}=\left(1+\tfrac{r}{m}\right)^{m}-1\end{gathered}`}>
        <div className="calc-row"><Num label={t(L('Present value', 'Bugünkü değer'))} v={pv} set={setPv} /><Num label={t(L('Annual rate %', 'Yıllık faiz %'))} v={rate} set={setRate} /></div>
        <div className="calc-row"><Num label={t(L('Years', 'Yıl'))} v={yrs} set={setYrs} /><Num label={t(L('Compounding / year', 'Yılda bileşik'))} v={m} set={setM} /><Num label={t(L('Payment each period', 'Dönem başı ödeme'))} v={pmt} set={setPmt} /></div>
        <Res r={tvm} ok={([fv, int, eff, cont, dbl]: number[]) => <Out rows={[[t(L('Future value', 'Gelecek değer')), money(fv)], [t(L('Interest earned', 'Kazanılan faiz')), money(int)], [t(L('Effective annual rate', 'Efektif yıllık faiz')), pct(eff * 100)], [t(L('Continuous compounding FV', 'Sürekli bileşik GD')), money(cont)], [t(L('Doubling time (years)', 'İkiye katlanma (yıl)')), Number.isNaN(dbl) ? '—' : fmt(dbl, 4)]]} />} />
      </Tool>
      <Tool title={L('Percent change', 'Yüzde değişim')} tex={String.raw`\begin{gathered}\%\Delta=\frac{B-A}{A}\times 100\\ \frac{A}{B}\times100\end{gathered}`}>
        <div className="calc-row"><Num label="A" v={a} set={setA} /><Num label="B" v={b} set={setB} /></div>
        <Res r={safe(() => { const x = num(a), y = num(b); if (!x || !y) throw new CalcError(t(L('A and B must not be 0.', 'A ve B 0 olmamalı.'))); return [((y - x) / x) * 100, (x / y) * 100, ((x - y) / y) * 100]; })}
          ok={([c, s, back]: number[]) => <Out rows={[[t(L('A → B change', 'A → B değişim')), pct(c)], [t(L('A is what % of B', 'A, B’nin yüzde kaçı')), pct(s)], [t(L('B → A change', 'B → A değişim')), pct(back)]]} />} />
      </Tool>
      <Tool title={L('Annualised return', 'Yıllıklandırılmış getiri')} tex={String.raw`\begin{gathered}r_{a}=(1+R)^{365/d}-1\\ r_{\text{simple}}=R\cdot\frac{365}{d}\end{gathered}`}>
        <div className="calc-row"><Num label={t(L('Return over the period %', 'Dönem getirisi %'))} v={ret} set={setRet} /><Num label={t(L('Days', 'Gün'))} v={days} set={setDays} /></div>
        <Res r={safe(() => { const R = num(ret) / 100, d = num(days); if (!(d > 0)) throw new CalcError(t(L('Days must be above 0.', 'Gün 0’dan büyük olmalı.'))); return [((1 + R) ** (365 / d) - 1) * 100, R * (365 / d) * 100]; })}
          ok={([c, s]: number[]) => <Out rows={[[t(L('Compounded', 'Bileşik')), pct(c)], [t(L('Simple', 'Basit')), pct(s)]]} />} />
      </Tool>
      <Tool title={L('Odds, edge & Kelly', 'Oran, avantaj ve Kelly')} tex={String.raw`\begin{gathered}p_{0}=\frac{1}{o}\\ \text{EV}=p\,o-1\\ f^*=\frac{b\,p-(1-p)}{b},\ b=o-1\end{gathered}`}>
        <div className="calc-row"><Num label={t(L('Decimal odds', 'Ondalık oran'))} v={odds} set={setOdds} /><Num label={t(L('Your win probability %', 'Senin kazanma olasılığın %'))} v={prob} set={setProb} /><Num label={t(L('Bankroll', 'Kasa'))} v={bank} set={setBank} /></div>
        <Res r={kelly} ok={([imp, edge, f, stake, us, frac]: [number, number, number, number, string, string]) => (
          <Out rows={[[t(L('Implied probability (break-even)', 'İma edilen olasılık (başabaş)')), pct(imp * 100)], [t(L('EV per 1 staked', '1 birim bahis başına EV')), edge], [t(L('Kelly fraction', 'Kelly oranı')), f > 0 ? pct(f * 100) : t(L('0% — no edge, no bet', '%0 — avantaj yok, bahis yok'))], [t(L('Kelly stake', 'Kelly bahis miktarı')), money(stake)], [t(L('American odds', 'Amerikan oranı')), us], [t(L('Fractional odds', 'Kesirli oran')), frac]]} />
        )} />
        <div className="tiny muted">{t(L('For study only — the casino games here have a negative EV for the player.', 'Sadece çalışmak için — buradaki casino oyunlarının oyuncu için EV’si negatiftir.'))}</div>
      </Tool>
    </div>
  );
}

// ---------------- screen ----------------
type Tab = 'sci' | 'prob' | 'fin';
export default function Calculator() {
  const t = useT();
  const [tab, setTab] = useState<Tab>(() => { try { return (localStorage.getItem('mql.calc.tab') as Tab) || 'sci'; } catch { return 'sci'; } });
  useEffect(() => { try { localStorage.setItem('mql.calc.tab', tab); } catch { /* */ } }, [tab]);
  const tabs: [Tab, LT][] = [['sci', L('Scientific', 'Bilimsel')], ['prob', L('Probability & statistics', 'Olasılık ve istatistik')], ['fin', L('Finance & betting', 'Finans ve bahis')]];
  return (
    <div className="col gap fade-in calc-page">
      <header className="tm-ph">
        <h1 className="tm-h1">{t(L('Calculator', 'Hesap makinesi'))}</h1>
        <p className="tm-lead">{t(L('Scientific calculator, probability and statistics tools, finance and odds — every tool shows its formula.', 'Bilimsel hesap makinesi, olasılık ve istatistik araçları, finans ve oranlar — her araç formülünü gösterir.'))}</p>
      </header>
      <div className="row between wrap gap-s">
        <div className="calc-tabs" role="tablist">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t(l)}</button>)}</div>
        <button className="btn sm ghost" onClick={() => setFloatOpen(true)} title={t(L('Keep a small calculator open over every page', 'Küçük hesap makinesini her sayfanın üstünde açık tut'))}><PictureInPicture2 size={14} />{t(L('Keep open on every page', 'Her sayfada açık tut'))}</button>
      </div>
      {tab === 'sci' && <Scientific />}
      {tab === 'prob' && <ProbStats />}
      {tab === 'fin' && <FinanceBetting />}
    </div>
  );
}

/**
 * Floating mini calculator over every page (27 Dec 2026; 1 Jan 2027: opened from the menu and the phone bar, draggable
 * by its title on a computer, a bottom sheet on a phone, closed during a test). Position stays on this device.
 */
const POS_KEY = 'mql.calc.pos';
const loadPos = (): { x: number; y: number } | null => { try { const p = JSON.parse(localStorage.getItem(POS_KEY) ?? 'null'); return p && Number.isFinite(p.x) && Number.isFinite(p.y) ? p : null; } catch { return null; } };
export function FloatingCalculator() {
  const t = useT();
  const [open, setOpen] = useState(isFloatOpen);
  const [pos, setPos] = useState(loadPos);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const locked = useExamLocked();
  useEffect(() => { const f = () => setOpen(isFloatOpen()); window.addEventListener(FLOAT_EVENT, f); return () => window.removeEventListener(FLOAT_EVENT, f); }, []);
  if (!open || locked) return null;
  const phone = typeof window !== 'undefined' && window.innerWidth <= 820;
  const clamp = (x: number, y: number) => {
    const el = box.current, w = el?.offsetWidth ?? 330, h = el?.offsetHeight ?? 420;
    return { x: Math.min(Math.max(0, x), window.innerWidth - w), y: Math.min(Math.max(0, y), window.innerHeight - 48 - Math.min(h, 48)) };
  };
  const down = (e: React.PointerEvent) => {
    if (phone || (e.target as HTMLElement).closest('button')) return;
    const r = box.current!.getBoundingClientRect();
    drag.current = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => { if (drag.current) setPos(clamp(e.clientX - drag.current.dx, e.clientY - drag.current.dy)); };
  const up = () => { if (drag.current) { drag.current = null; try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch { /* */ } } };
  const style = !phone && pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : undefined;
  return (
    <div className="calc-float" ref={box} style={style} role="dialog" aria-label={t(L('Calculator', 'Hesap makinesi'))}>
      <div className="calc-float-h" onPointerDown={down} onPointerMove={move} onPointerUp={up} title={phone ? undefined : t(L('Drag to move', 'Taşımak için sürükle'))}>
        <b>{t(L('Calculator', 'Hesap makinesi'))}</b>
        <span className="calc-float-acts">
          <button className="cp-act" onClick={() => { window.location.hash = '#/calc'; }} title={t(L('Open the full calculator (probability, statistics, finance)', 'Tam hesap makinesini aç (olasılık, istatistik, finans)'))}>{t(L('Full', 'Tam'))}</button>
          <button className="cp-act" onClick={() => setFloatOpen(false)} aria-label={t(L('Close', 'Kapat'))}><X size={14} /></button>
        </span>
      </div>
      <Scientific compact />
    </div>
  );
}
