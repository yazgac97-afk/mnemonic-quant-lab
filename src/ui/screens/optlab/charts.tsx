/** Payoff and greek charts for an option structure instance (all values computed by the engine). */
import { useMemo, useState } from 'react';
import { L, useT } from '../../../i18n';
import { Plot, type PlotMarker, type PlotSeries } from '../../components/Plot';
import { analyzeExpiry, netGreeks, pnlAt, STRIKE_LABELS, type Instance } from '../../../engines/optstruct/analyze';
import { isTimeSpread } from '../../../engines/optstruct/catalog';

/** Strike letters, current spot and (single-expiry) breakevens as chart markers. */
function markersFor(inst: Instance, withBE = true): PlotMarker[] {
  const m: PlotMarker[] = inst.strikes.map((k, i) => ({ x: k, label: STRIKE_LABELS[i], color: 'var(--text-3)' }));
  m.push({ x: inst.S, label: 'S₀', color: 'var(--cyan)' });
  if (withBE && !isTimeSpread(inst.struct)) for (const b of analyzeExpiry(inst).breakevens) m.push({ x: b.value, label: 'BE', color: 'var(--amber)', dot: 0 });
  return m;
}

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
  const series: PlotSeries[] = [
    { name: t(L('At expiry', 'Vadede')), color: 'var(--amber)', shade: true, points: xs.map((x) => ({ x, y: pnlAt(inst, x, T, dv) })) },
    { name: t(L('Today', 'Bugün')), color: 'var(--cyan)', points: xs.map((x) => ({ x, y: pnlAt(inst, x, 0, dv) })) },
  ];
  if (controls && elapsed > 0 && elapsed < T) series.splice(1, 0, { name: `${t(L('After', 'Sonra'))} ${elapsed}${t(L('d', 'g'))}`, color: 'var(--violet, #a594ff)', dashed: true, points: xs.map((x) => ({ x, y: pnlAt(inst, x, elapsed, dv) })) });
  return (
    <div className="col gap-s">
      <div className="small muted">{t(L('P&L per share (× 100 per contract) vs stock price; curves before expiry are Black–Scholes model values. Tap to read.', 'Hisse fiyatına göre hisse başına K/Z (kontrat başına × 100); vade öncesi eğriler Black–Scholes model değerleridir. Okumak için dokunun.'))}</div>
      <Plot series={series} markers={markersFor(inst)} xFmt={(x) => (Math.abs(x - Math.round(x)) < 1e-6 ? x.toFixed(0) : x.toFixed(1))} yFmt={(v) => v.toFixed(2)} height={240} />
      {controls && (
        <div className="sliders">
          <label><span>{t(L('Days passed', 'Geçen gün'))} <b className="mono">{elapsed}/{T}</b></span>
            <input type="range" min={0} max={T} value={elapsed} onChange={(e) => setElapsed(+e.target.value)} />
          </label>
          <label><span>{t(L('IV shift', 'IV kayması'))} <b className="mono">{dv >= 0 ? '+' : ''}{(dv * 100).toFixed(0)} pts</b></span>
            <input type="range" min={-20} max={20} value={dv * 100} onChange={(e) => setDv(+e.target.value / 100)} />
          </label>
        </div>
      )}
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
  const series: PlotSeries[] = times.map((d, j) => ({ name: `${T - d}${t(L('d left', 'g kaldı'))}`, color: cols[j % 3], points: xs.map((x) => ({ x, y: netGreeks(inst, x, d)[g] })) }));
  const note: Record<G, ReturnType<typeof L>> = {
    delta: L('Δ: share-equivalents per share of structure. Watch it steepen around the strikes as expiry nears.', 'Δ: yapı başına hisse eşdeğeri. Vade yaklaştıkça kullanım fiyatları çevresinde dikleşir.'),
    gamma: L('Γ: change in Δ per $1. Concentrates at the strikes and spikes near expiry; long options = +Γ, short = −Γ.', 'Γ: 1$ başına Δ değişimi. Kullanım fiyatlarında yoğunlaşır, vadeye yakın sivrilir; uzun opsiyon = +Γ, kısa = −Γ.'),
    theta: L('Θ: P&L per calendar day from time decay alone. Mirror image of Γ: who owns gamma pays theta.', 'Θ: yalnızca zaman erimesinden günlük K/Z. Γ’nın aynası: gamma sahibi theta öder.'),
    vega: L('ν: P&L per 1 vol point. Largest for at-the-money, longer-dated options; shrinks as expiry nears.', 'ν: 1 vol puanı başına K/Z. ATM ve uzun vadeli opsiyonlarda en büyük; vade yaklaştıkça küçülür.'),
  };
  return (
    <div className="col gap-s">
      <div className="tabbar">
        {(['delta', 'gamma', 'theta', 'vega'] as G[]).map((x) => <button key={x} className={g === x ? 'on' : ''} onClick={() => setG(x)}>{{ delta: 'Δ delta', gamma: 'Γ gamma', theta: 'Θ theta', vega: 'ν vega' }[x]}</button>)}
      </div>
      <Plot series={series} markers={markersFor(inst, false)} xFmt={(x) => (Math.abs(x - Math.round(x)) < 1e-6 ? x.toFixed(0) : x.toFixed(1))} yFmt={(v) => v.toFixed(3)} height={220} />
      <div className="small muted">{t(note[g])}</div>
    </div>
  );
}
