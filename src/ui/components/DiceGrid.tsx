/**
 * Two dice as a 6 × 6 table (Dec 2026). Rows = first die, columns = second die; the cells that make the chosen
 * total light up. A slider moves the total; fraction, decimal and percent come from one count (engines/gamble/math).
 * "Now you try" asks for a total of 9, then a new condition. The slider and the practice step are kept on this
 * device so the lesson reopens where it was. A text list of the cells is given for screen readers.
 */
import { useEffect, useMemo, useState } from 'react';
import { L, Lf, useT } from '../../i18n';
import { ways2d6 } from '../../engines/gamble/math';

const KEY = 'mql.diceGrid.v1';
type Saved = { total: number; step: number };
const load = (id: string): Saved | null => { try { return (JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, Saved>)[id] ?? null; } catch { return null; } };
const save = (id: string, v: Saved) => { try { const all = JSON.parse(localStorage.getItem(KEY) ?? '{}'); all[id] = v; localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* storage unavailable */ } };

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** count → "5/36", reduced form when it differs ("6/36 = 1/6") */
export function diceFraction(k: number): string {
  const g = gcd(k, 36) || 1;
  return g > 1 && k ? `${k}/36 = ${k / g}/${36 / g}` : `${k}/36`;
}
/** cells (first, second) making total s */
export const cellsFor = (s: number) => Array.from({ length: 36 }, (_, i) => [Math.floor(i / 6) + 1, (i % 6) + 1] as const).filter(([a, b]) => a + b === s);

/** Why a total has fewer cells than 7. */
export function whyFewer(s: number): L {
  if (s === 7) return L('Every first die has exactly one partner (1+6, 2+5, … 6+1): 6 cells — the most of any total.', 'Her ilk zarın tam bir eşi var (1+6, 2+5, … 6+1): 6 hücre — en çok hücre 7\'de.');
  if (s > 7) {
    const bad = Array.from({ length: s - 7 }, (_, i) => i + 1);
    return L(`If the first die is ${bad.join(' or ')}, the other die would need ${bad.map((x) => s - x).join(' or ')} — a die only goes to 6. So ${s} has ${ways2d6(s)} cells and 7 has 6.`,
      `İlk zar ${bad.join(' veya ')} ise diğer zarın ${bad.map((x) => s - x).join(' veya ')} gelmesi gerekirdi — zar en fazla 6. Bu yüzden ${s} toplamı ${ways2d6(s)} hücrede, 7 ise 6 hücrede.`);
  }
  const bad = Array.from({ length: 7 - s }, (_, i) => s + i); // first die s … 6
  return L(`If the first die is ${bad.join(' or ')}, the other die would need 0 or less. So ${s} has ${ways2d6(s)} cells and 7 has 6.`,
    `İlk zar ${bad.join(' veya ')} ise diğer zarın 0 ya da daha az gelmesi gerekirdi. Bu yüzden ${s} toplamı ${ways2d6(s)} hücrede, 7 ise 6 hücrede.`);
}

const TASKS = [
  { q: L('Now you try: how many cells make a total of 9?', 'Şimdi sen dene: kaç hücre 9 toplamını verir?'), ok: (n: number) => n === 4, cells: (a: number, b: number) => a + b === 9, answer: L('4 cells: (3,6), (4,5), (5,4), (6,3) → 4/36 = 1/9.', '4 hücre: (3,6), (4,5), (5,4), (6,3) → 4/36 = 1/9.') },
  { q: L('New condition: how many cells have a total of 10 or more?', 'Yeni koşul: kaç hücrede toplam 10 ya da daha fazla?'), ok: (n: number) => n === 6, cells: (a: number, b: number) => a + b >= 10, answer: L('3 + 2 + 1 = 6 cells → 6/36 = 1/6.', '3 + 2 + 1 = 6 hücre → 6/36 = 1/6.') },
];

export function DiceGrid({ id, total: total0 = 8, given }: { id: string; total?: number; given?: string }) {
  const t = useT();
  const saved = useMemo(() => load(id), [id]);
  const [total, setTotal] = useState(saved?.total ?? total0);
  const [step, setStep] = useState(saved?.step ?? 0); // 0 = explore, 1.. = tasks, TASKS.length+1 = done
  const [typed, setTyped] = useState('');
  const [msg, setMsg] = useState<null | { ok: boolean; text: L }>(null);
  useEffect(() => save(id, { total, step }), [id, total, step]);
  const k = ways2d6(total);
  const task = step >= 1 && step <= TASKS.length ? TASKS[step - 1] : null;
  const lit = (a: number, b: number) => (task && msg ? task.cells(a, b) : !task && a + b === total);
  const cells = cellsFor(total);
  const check = () => {
    if (!task) return;
    const m = /^\s*(\d+)\s*(?:\/\s*36)?\s*$/.exec(typed);
    const n = m ? Number(m[1]) : NaN;
    // right or wrong, the cells light up and the count is shown
    setMsg({ ok: task.ok(n), text: task.answer });
  };
  return (
    <div className="dice-grid" data-testid="dice-grid">
      {given && <div className="small"><b>{t(L('Your answer', 'Senin cevabın'))}:</b> <span className="mono">{given}</span>{given.replace(/\s/g, '') === '1/6' && ` — ${t(L('1/6 = 6/36 is the chance of a 7, the total with the most cells.', '1/6 = 6/36, en çok hücresi olan 7 toplamının olasılığı.'))}`}</div>}
      <div className="dg-wrap">
        <table className="dg-table" aria-hidden="true">
          <thead><tr><th className="dg-corner">{t(L('1st ↓ 2nd →', '1. ↓ 2. →'))}</th>{[1, 2, 3, 4, 5, 6].map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {[1, 2, 3, 4, 5, 6].map((a) => (
              <tr key={a}><th>{a}</th>{[1, 2, 3, 4, 5, 6].map((b) => <td key={b} className={lit(a, b) ? 'on' : ''}>{a + b}</td>)}</tr>
            ))}
          </tbody>
        </table>
        <div className="dg-side">
          {!task && (
            <>
              <label className="dg-slider">
                <span>{t(L('Total', 'Toplam'))} <b className="mono">{total}</b></span>
                <input type="range" min={2} max={12} step={1} value={total} onChange={(e) => setTotal(Number(e.target.value))} aria-label={t(L('Total of the two dice', 'İki zarın toplamı'))} aria-valuetext={t(Lf('total {0}, {1} cells', 'toplam {0}, {1} hücre', total, k))} />
              </label>
              <div className="dg-p mono" aria-live="polite">
                <span>{diceFraction(k)}</span><span>≈ {(k / 36).toFixed(4)}</span><span>≈ {((100 * k) / 36).toFixed(2)}%</span>
              </div>
              <p className="small">{t(whyFewer(total))}</p>
              <p className="sr-only">{t(Lf('Cells with total {0}: {1}.', '{0} toplamını veren hücreler: {1}.', total, cells.map(([a, b]) => `(${a},${b})`).join(', ') || '—'))}</p>
              <button className="btn primary" onClick={() => { setStep(1); setMsg(null); setTyped(''); }}>{t(L('Now you try', 'Şimdi sen dene'))} →</button>
            </>
          )}
          {task && (
            <form className="col gap-s" onSubmit={(e) => { e.preventDefault(); if (msg) { setStep(step + 1); setMsg(null); setTyped(''); } else check(); }}>
              <b>{t(task.q)}</b>
              <input className="input mono" inputMode="numeric" value={typed} onChange={(e) => setTyped(e.target.value)} disabled={!!msg} aria-label={t(L('Number of cells', 'Hücre sayısı'))} placeholder="4" />
              {msg && <div className={msg.ok ? 'green' : 'amber'} role="status">{msg.ok ? '✓ ' : ''}{t(msg.text)}</div>}
              <button className="btn primary" disabled={!msg && !typed.trim()}>{msg ? (step < TASKS.length ? t(L('Next condition', 'Sonraki koşul')) : t(L('Done', 'Bitti'))) : t(L('Check', 'Kontrol et'))}</button>
            </form>
          )}
          {step > TASKS.length && (
            <div className="col gap-s">
              <div className="green small">✓ {t(L('Both done. The table answers any two-dice question: count the cells, divide by 36.', 'İkisi de tamam. Tablo her iki-zar sorusunu cevaplar: hücreleri say, 36\'ya böl.'))}</div>
              <button className="btn sm ghost" onClick={() => { setStep(0); setMsg(null); }}>{t(L('Back to the table', 'Tabloya dön'))}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
