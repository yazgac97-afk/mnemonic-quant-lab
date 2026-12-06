/** Payoff and greek charts for an option structure instance (all values computed by the engine). */
import { useMemo, useState } from 'react';
import { L, useT } from '../../../i18n';
import { LineChart, type Series } from '../../components/charts';
import { netGreeks, pnlAt, type Instance } from '../../../engines/optstruct/analyze';

const span = (inst: Instance) => {
  const ks = inst.strikes.length ? inst.strikes : [inst.S];
  const lo = Math.min(inst.S, ...ks), hi = Math.max(inst.S, ...ks);
  const w = Math.max(hi - lo, inst.S * 0.15);
  return [Math.max(0.01, lo - 0.6 * w), hi + 0.6 * w] as const;
};
const grid = (a: number, b: number, n = 81) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
const nearExpiry = (inst: Instance) => Math.min(...inst.legs.filter((l) => l.kind !== 'stock').map((l) => l.days));

/** P&L per share vs stock price: at first expiry, today, and halfway. Optional days/vol sliders. */
export function PayoffChart({ inst, controls = true }: { inst: Instance; controls?: boolean }) {
  const t = useT();
  const T = nearExpiry(inst);
  const [elapsed, setElapsed] = useState(Math.round(T / 2));
  const [dv, setDv] = useState(0);
  const [a, b] = span(inst);
  const xs = useMemo(() => grid(a, b), [a, b]);
  const series: Series[] = [
    { name: t(L('At (first) expiry', '(İlk) vadede')), color: 'var(--amber)', points: xs.map((x) => ({ x, y: pnlAt(inst, x, T, dv) })) },
    { name: t(L('Today', 'Bugün')), color: 'var(--cyan)', points: xs.map((x) => ({ x, y: pnlAt(inst, x, 0, dv) })) },
  ];
  if (controls && elapsed > 0 && elapsed < T) series.splice(1, 0, { name: `${t(L('After', 'Sonra'))} ${elapsed}${t(L('d', 'g'))}`, color: 'var(--violet, #a594ff)', points: xs.map((x) => ({ x, y: pnlAt(inst, x, elapsed, dv) })) });
  series.push({ name: t(L('zero', 'sıfır')), color: 'var(--line)', quiet: true, points: [{ x: a, y: 0 }, { x: b, y: 0 }] });
  return (
    <div className="col gap-s">
      <div className="small muted">{t(L('P&L per share (× 100 per contract). Stock now', 'Hisse başına K/Z (kontrat başına × 100). Hisse şu an'))} {inst.S.toFixed(2)}{inst.strikes.length ? ` · ${t(L('strikes', 'kullanımlar'))} ${inst.strikes.join(' / ')}` : ''}</div>
      <LineChart series={series} xLabels={(x) => x.toFixed(x >= 100 ? 0 : 1)} yFmt={(v) => v.toFixed(2)} height={230} />
      {controls && (
        <div className="row wrap gap">
          <label className="small col">{t(L('Days passed', 'Geçen gün'))}: <b className="mono">{elapsed}</b>
            <input type="range" min={0} max={T} value={elapsed} onChange={(e) => setElapsed(+e.target.value)} />
          </label>
          <label className="small col">{t(L('Implied vol shift', 'Örtük vol kayması'))}: <b className="mono">{dv >= 0 ? '+' : ''}{(dv * 100).toFixed(0)} pts</b>
            <input type="range" min={-20} max={20} value={dv * 100} onChange={(e) => setDv(+e.target.value / 100)} />
          </label>
        </div>
      )}
      <div className="small muted">{t(L('Curves before expiry use Black–Scholes with each leg’s IV and r as stated in the example — a model, not market prices.', 'Vade öncesi eğriler, örnekteki her bacağın IV ve r değeriyle Black–Scholes kullanır — piyasa fiyatı değil, modeldir.'))}</div>
    </div>
  );
}

type G = 'delta' | 'gamma' | 'theta' | 'vega';
/** One greek of the whole position vs stock price, at several times to expiry ("how the Greeks act"). */
export function GreekChart({ inst }: { inst: Instance }) {
  const t = useT();
  const [g, setG] = useState<G>('delta');
  const T = nearExpiry(inst);
  const [a, b] = span(inst);
  const xs = grid(a, b, 61);
  const times = [...new Set([0, Math.round(T * 0.5), Math.max(1, T - 3)])].filter((d) => d < T);
  const cols = ['var(--cyan)', 'var(--violet, #a594ff)', 'var(--amber)'];
  const series: Series[] = times.map((d, j) => ({ name: `${T - d}${t(L('d left', 'g kaldı'))}`, color: cols[j % 3], points: xs.map((x) => ({ x, y: netGreeks(inst, x, d)[g] })) }));
  series.push({ name: '0', color: 'var(--line)', quiet: true, points: [{ x: a, y: 0 }, { x: b, y: 0 }] });
  const note: Record<G, ReturnType<typeof L>> = {
    delta: L('Δ: share-equivalents per share of structure. Watch it steepen around the strikes as expiry nears.', 'Δ: yapı başına hisse eşdeğeri. Vade yaklaştıkça kullanım fiyatları çevresinde dikleşir.'),
    gamma: L('Γ: change in Δ per $1. Concentrates at the strikes and spikes near expiry; long options = +Γ, short = −Γ.', 'Γ: 1$ başına Δ değişimi. Kullanım fiyatlarında yoğunlaşır, vadeye yakın sivrilir; uzun opsiyon = +Γ, kısa = −Γ.'),
    theta: L('Θ: P&L per calendar day from time decay alone. Mirror image of Γ: who owns gamma pays theta.', 'Θ: yalnızca zaman erimesinden günlük K/Z. Γ’nın aynası: gamma sahibi theta öder.'),
    vega: L('ν: P&L per 1 vol point. Largest for at-the-money, longer-dated options; shrinks as expiry nears.', 'ν: 1 vol puanı başına K/Z. ATM ve uzun vadeli opsiyonlarda en büyük; vade yaklaştıkça küçülür.'),
  };
  return (
    <div className="col gap-s">
      <div className="row wrap gap-s">
        {(['delta', 'gamma', 'theta', 'vega'] as G[]).map((x) => <button key={x} className={`btn sm ${g === x ? 'primary' : 'ghost'}`} onClick={() => setG(x)}>{x}</button>)}
      </div>
      <LineChart series={series} xLabels={(x) => x.toFixed(x >= 100 ? 0 : 1)} yFmt={(v) => (Math.abs(v) >= 1 ? v.toFixed(2) : v.toFixed(3))} height={210} />
      <div className="small muted">{t(note[g])}</div>
    </div>
  );
}
