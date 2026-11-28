/**
 * Shared finance UI: unit-explicit number fields (TR comma / EN point, never reinterpreted silently),
 * convention selectors, error presentation for FinError, data-source badges, key–value results and
 * the Excel/Python bridge panel with live engine verification.
 */
import { useMemo, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { L, useT, type Lang } from '../../i18n';
import { useAppState } from '../../core/store';
import { FinError, ANNUALIZATIONS, DAY_COUNTS, type Annualization, type DayCount } from '../../engines/fin/core';
import { excelToExpr, excelTR, pythonToExpr, type BridgeOut } from '../../engines/fin/bridge';
import { evaluate } from '../../core/expr';
import { Tex } from './kit';

export type Unit = '%' | 'bp' | 'days' | 'years' | 'x' | string;

/** Parse a user number. Accepts "1234.5", "1234,5", "1.234,5", "1,234.5"; rejects anything ambiguous. */
export function parseNum(raw: string): number | null {
  const s = raw.trim().replace(/\s/g, '').replace(/^\+/, '');
  if (!s || s === '-' || s === ',' || s === '.') return null;
  let t = s;
  const hasDot = t.includes('.'), hasComma = t.includes(',');
  if (hasDot && hasComma) {
    t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  } else if (hasComma) {
    if ((t.match(/,/g) ?? []).length > 1) return null;
    t = t.replace(',', '.');
  }
  if (!/^-?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

export function useFmt() {
  const lang = useAppState((s) => s.settings.lang);
  const fin = useAppState((s) => s.settings.fin);
  const locale = fin.decimalSep === ',' ? 'tr-TR' : fin.decimalSep === '.' ? 'en-US' : lang === 'tr' ? 'tr-TR' : 'en-US';
  return useMemo(() => {
    const nf = (d: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: d, maximumFractionDigits: d });
    const num = (x: number | null | undefined, d = fin.decimals) => (x == null || !Number.isFinite(x) ? '—' : nf(d).format(x));
    return {
      num,
      pct: (x: number | null | undefined, d = 4) => (x == null || !Number.isFinite(x) ? '—' : `${nf(d).format(x * 100)}%`),
      bp: (x: number | null | undefined, d = 1) => (x == null || !Number.isFinite(x) ? '—' : `${nf(d).format(x * 1e4)} bp`),
      money: (x: number | null | undefined, ccy = fin.currency, d = 2) => (x == null || !Number.isFinite(x) ? '—' : `${nf(d).format(x)} ${ccy}`),
      inf: (x: number, d = 2) => (x === Infinity ? '+∞' : x === -Infinity ? '−∞' : num(x, d)),
      locale,
    };
  }, [locale, fin.decimals, fin.currency]);
}

/** Number input with an explicit unit chip. `value` is in the DISPLAYED unit (e.g. 42 for 42 %). */
export function NumField({ label, value, onChange, unit, hint, width, min, max, id }: { label: L | string; value: number; onChange: (v: number) => void; unit?: Unit; hint?: L; width?: number; min?: number; max?: number; id?: string }) {
  const t = useT();
  const [text, setText] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const shown = text ?? (Number.isFinite(value) ? String(+value.toPrecision(12)) : '');
  const fid = id ?? `nf-${typeof label === 'string' ? label : label.en}`.replace(/\W+/g, '-');
  return (
    <label className={`numfield ${err ? 'bad' : ''}`} htmlFor={fid} style={width ? { width } : undefined}>
      <span className="nf-label">{typeof label === 'string' ? label : t(label)}</span>
      <span className="nf-box">
        <input id={fid} className="nf-input mono" inputMode="decimal" value={shown} aria-invalid={!!err} aria-describedby={err ? `${fid}-err` : undefined}
          onChange={(e) => {
            const raw = e.target.value;
            setText(raw);
            const v = parseNum(raw);
            if (v == null) { setErr(t(L('Not a number', 'Sayı değil'))); return; }
            if (min != null && v < min) { setErr(t(L(`Minimum ${min}`, `En az ${min}`))); return; }
            if (max != null && v > max) { setErr(t(L(`Maximum ${max}`, `En çok ${max}`))); return; }
            setErr(null);
            onChange(v);
          }}
          onBlur={() => { if (!err) setText(null); }} />
        {unit && <span className="nf-unit" aria-label={`unit ${unit}`}>{unit}</span>}
      </span>
      {err ? <span className="nf-err" id={`${fid}-err`} role="alert">{err}</span> : hint ? <span className="nf-hint">{t(hint)}</span> : null}
    </label>
  );
}

export function DateField({ label, value, onChange }: { label: L; value: string; onChange: (v: string) => void }) {
  const t = useT();
  return (
    <label className="numfield">
      <span className="nf-label">{t(label)}</span>
      <span className="nf-box"><input type="date" className="nf-input mono" value={value} onChange={(e) => e.target.value && onChange(e.target.value)} /></span>
    </label>
  );
}

export function Choice<T extends string | number>({ label, value, options, onChange }: { label: L; value: T; options: { v: T; label: L | string }[]; onChange: (v: T) => void }) {
  const t = useT();
  return (
    <label className="numfield">
      <span className="nf-label">{t(label)}</span>
      <select className="input" value={String(value)} onChange={(e) => onChange((typeof value === 'number' ? Number(e.target.value) : e.target.value) as T)}>
        {options.map((o) => <option key={String(o.v)} value={String(o.v)}>{typeof o.label === 'string' ? o.label : t(o.label)}</option>)}
      </select>
    </label>
  );
}

export const DayCountSelect = ({ value, onChange, label = L('Day count', 'Gün sayımı') }: { value: DayCount; onChange: (v: DayCount) => void; label?: L }) => (
  <Choice label={label} value={value} onChange={onChange} options={DAY_COUNTS.map((d) => ({ v: d.id, label: d.label }))} />
);
export const AnnSelect = ({ value, onChange }: { value: Annualization; onChange: (v: Annualization) => void }) => (
  <Choice label={L('Annualisation', 'Yıllıklandırma')} value={value} onChange={onChange} options={ANNUALIZATIONS.map((a) => ({ v: a.id, label: a.label }))} />
);

/** Always-visible statement of the conventions a result uses. */
export function ConventionBar({ items }: { items: (L | string)[] }) {
  const t = useT();
  return (
    <div className="conv-bar" aria-label={t(L('Active conventions', 'Etkin konvansiyonlar'))}>
      <span className="conv-k">{t(L('Conventions', 'Konvansiyonlar'))}</span>
      {items.map((x, i) => <span key={i} className="conv-chip">{typeof x === 'string' ? x : t(x)}</span>)}
    </div>
  );
}

export function SourceBadge({ kind }: { kind: 'manual' | 'simulated' | 'mixed' }) {
  const t = useT();
  const txt = { manual: L('MANUALLY ENTERED DATA', 'MANUEL GİRİLEN VERİ'), simulated: L('SIMULATED DATA — NOT LIVE MARKET PRICES', 'SİMÜLE VERİ — CANLI PİYASA FİYATI DEĞİLDİR'), mixed: L('SIMULATED + MANUAL INPUTS — NOT LIVE PRICES', 'SİMÜLE + MANUEL GİRDİ — CANLI FİYAT DEĞİL') }[kind];
  return <span className={`src-badge ${kind}`}>{t(txt)}</span>;
}

/** Run a calculation; FinError becomes a readable message instead of NaN. */
export function useCalc<T>(fn: () => T, deps: unknown[]): { v: T | null; err: L | null } {
  return useMemo(() => {
    try { return { v: fn(), err: null }; } catch (e) {
      if (e instanceof FinError) return { v: null, err: e.msg };
      return { v: null, err: L(String((e as Error).message), String((e as Error).message)) };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
export function ErrorNote({ err }: { err: L | null }) {
  const t = useT();
  return err ? <div className="fin-err" role="alert">{t(err)}</div> : null;
}

export function KV({ rows }: { rows: [ReactNode, ReactNode, ReactNode?][] }) {
  return (
    <dl className="kv">
      {rows.map(([k, v, note], i) => (
        <div className="kv-row" key={i}>
          <dt>{k}</dt>
          <dd className="mono">{v}</dd>
          {note && <dd className="kv-note">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** Equation → substitution → Excel / Python / mental, each checked against the engine value live. */
export function BridgePanel({ b, title, lang }: { b: BridgeOut; title?: L; lang?: Lang }) {
  const t = useT();
  const [tab, setTab] = useState<'tex' | 'excel' | 'excelTR' | 'python'>('tex');
  const [copied, setCopied] = useState(false);
  const check = useMemo(() => {
    try {
      const ex = evaluate(excelToExpr(b.excel)), py = evaluate(pythonToExpr(b.python));
      const ok = Math.abs(ex - b.value) <= 1e-7 * Math.max(1, Math.abs(b.value)) && Math.abs(py - b.value) <= 1e-7 * Math.max(1, Math.abs(b.value));
      return ok;
    } catch { return false; }
  }, [b]);
  const code = tab === 'excel' ? b.excel : tab === 'excelTR' ? excelTR(b.excel) : tab === 'python' ? b.python : '';
  return (
    <div className="bridge">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <b className="small">{title ? t(title) : t(L('Equation, Excel & Python', 'Denklem, Excel ve Python'))}</b>
        <span className={`small ${check ? 'green' : 'red'}`} title={t(L('Excel and Python text re-evaluated by the app parser and compared with the engine', 'Excel ve Python metni uygulama ayrıştırıcısıyla yeniden hesaplanıp motorla karşılaştırıldı'))}>
          {check ? '✓ ' + t(L('matches engine', 'motorla aynı')) : '✗ ' + t(L('mismatch', 'uyuşmazlık'))}
        </span>
      </div>
      <div className="seg sm mt" role="tablist">
        {(['tex', 'excel', 'excelTR', 'python'] as const).map((k) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{{ tex: t(L('Equation', 'Denklem')), excel: 'Excel', excelTR: 'Excel (TR ;)', python: 'Python' }[k]}</button>)}
      </div>
      {tab === 'tex' ? (
        <div className="bridge-body"><Tex tex={`${b.tex} = ${+b.value.toPrecision(10)}`} block />{b.mental && <div className="small muted">{t(L('Mental check: ', 'Zihinsel kontrol: '))}{t(b.mental)}</div>}</div>
      ) : (
        <div className="bridge-body">
          <pre className="code-line mono">{code}</pre>
          <button className="btn sm ghost" onClick={() => navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1200); })}>{copied ? <Check size={13} /> : <Copy size={13} />} {t(L('Copy', 'Kopyala'))}</button>
          {tab === 'python' && <div className="small faint">import math; from scipy.stats import norm</div>}
          {tab === 'excelTR' && <div className="small faint">{t(L('Separators only: function names may also be localised in your Excel.', 'Yalnızca ayırıcılar: Excel’inizde işlev adları da yerelleştirilmiş olabilir.'))}</div>}
        </div>
      )}
      {lang && null}
    </div>
  );
}

export function Section({ title, children, right }: { title: L; children: ReactNode; right?: ReactNode }) {
  const t = useT();
  return (
    <section className="panel">
      <div className="row" style={{ justifyContent: 'space-between' }}><h3>{t(title)}</h3>{right}</div>
      <div className="col mt">{children}</div>
    </section>
  );
}
export const Fields = ({ children }: { children: ReactNode }) => <div className="fields">{children}</div>;
