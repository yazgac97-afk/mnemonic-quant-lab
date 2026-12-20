/** Lightweight SVG charts (no dependency). Only ever fed real user data. */
import { useState } from 'react';

const W = 640;
const H = 220;
const PAD = { l: 44, r: 12, t: 12, b: 26 };

function niceTicks(lo: number, hi: number, n = 4): number[] {
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return [];
  if (lo === hi) return [lo];
  const span = hi - lo;
  const step0 = span / n;
  const mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= step0) ?? step0;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toPrecision(10));
  return out;
}
const fmt = (v: number) => (Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(1)}k` : Math.abs(v) < 1 && v !== 0 ? v.toFixed(2) : String(+v.toFixed(1)));

export interface Series {
  name: string;
  color: string;
  points: { x: number; y: number }[];
  /** Background series (e.g. sample paths): drawn, but kept out of the legend and hover read-out. */
  quiet?: boolean;
}

export function LineChart({ series, xLabels, yMin, yMax, yFmt = fmt, height = H, area = false }: { series: Series[]; xLabels?: (x: number) => string; yMin?: number; yMax?: number; yFmt?: (v: number) => string; height?: number; area?: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  const all = series.flatMap((s) => s.points);
  if (!all.length) return null;
  const xs = all.map((p) => p.x);
  const ys = all.map((p) => p.y);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs) === x0 ? x0 + 1 : Math.max(...xs);
  let y0 = yMin ?? Math.min(...ys);
  let y1 = yMax ?? Math.max(...ys);
  if (y0 === y1) {
    y0 -= 1;
    y1 += 1;
  }
  const sx = (x: number) => PAD.l + ((x - x0) / (x1 - x0)) * (W - PAD.l - PAD.r);
  const sy = (y: number) => PAD.t + (1 - (y - y0) / (y1 - y0)) * (height - PAD.t - PAD.b);
  const ticks = niceTicks(y0, y1);
  const uniqX = [...new Set(xs)].sort((a, b) => a - b);
  const labelEvery = Math.max(1, Math.ceil(uniqX.length / 7));
  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${height}`} onMouseLeave={() => setHover(null)} role="img">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={sy(t)} y2={sy(t)} stroke="var(--line)" />
            <text x={PAD.l - 6} y={sy(t) + 4} textAnchor="end" fontSize="10" fill="var(--text-3)" fontFamily="var(--mono)">
              {yFmt(t)}
            </text>
          </g>
        ))}
        {uniqX.map((x, i) =>
          i % labelEvery === 0 ? (
            <text key={x} x={sx(x)} y={height - 8} textAnchor="middle" fontSize="10" fill="var(--text-3)" fontFamily="var(--mono)">
              {xLabels ? xLabels(x) : x}
            </text>
          ) : null
        )}
        {series.map((s) => {
          const pts = s.points.slice().sort((a, b) => a.x - b.x);
          const d = pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
          return (
            <g key={s.name}>
              {area && pts.length > 1 && <path d={`${d} L${sx(pts[pts.length - 1].x)},${sy(y0)} L${sx(pts[0].x)},${sy(y0)} Z`} fill={s.color} opacity="0.08" />}
              <path d={d} fill="none" stroke={s.color} strokeWidth="1.8" />
              {pts.length <= 60 && pts.map((p) => <circle key={p.x} cx={sx(p.x)} cy={sy(p.y)} r={hover === p.x ? 4 : 2.2} fill={s.color} />)}
            </g>
          );
        })}
        {uniqX.map((x, i) => {
          const left = i === 0 ? PAD.l : (sx(uniqX[i - 1]) + sx(x)) / 2;
          const right = i === uniqX.length - 1 ? W - PAD.r : (sx(x) + sx(uniqX[i + 1])) / 2;
          return <rect key={x} x={left} y={PAD.t} width={Math.max(1, right - left)} height={height - PAD.t - PAD.b} fill="transparent" onMouseEnter={() => setHover(x)} />;
        })}
        {hover != null && (
          <g pointerEvents="none">
            <line x1={sx(hover)} x2={sx(hover)} y1={PAD.t} y2={height - PAD.b} stroke="var(--line-2)" strokeDasharray="3 3" />
            {series.filter((s) => !s.quiet).map((s, i) => {
              const p = s.points.find((q) => q.x === hover);
              if (!p) return null;
              const tx = Math.min(sx(hover) + 8, W - 130);
              return (
                <text key={s.name} x={tx} y={PAD.t + 14 + i * 14} fontSize="11" fill={s.color} fontFamily="var(--mono)">
                  {s.name}: {yFmt(p.y)}
                </text>
              );
            })}
          </g>
        )}
      </svg>
      {series.filter((s) => !s.quiet).length > 1 && (
        <div className="row small wrap" style={{ gap: 14, marginTop: 4 }}>
          {series.filter((s) => !s.quiet).map((s) => (
            <span key={s.name} className="row gap-s">
              <span style={{ width: 10, height: 2, background: s.color, display: 'inline-block' }} />
              {s.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function BarChart({ bars, height = 200, yFmt = fmt, color = 'var(--cyan)', yMax }: { bars: { label: string; value: number; color?: string }[]; height?: number; yFmt?: (v: number) => string; color?: string; yMax?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  if (!bars.length) return null;
  const lo = Math.min(0, ...bars.map((b) => b.value));
  const hi = yMax ?? (Math.max(0, ...bars.map((b) => b.value)) || 1);
  const sy = (y: number) => PAD.t + (1 - (y - lo) / (hi - lo)) * (height - PAD.t - PAD.b);
  const bw = (W - PAD.l - PAD.r) / bars.length;
  const ticks = niceTicks(lo, hi);
  const every = Math.max(1, Math.ceil(bars.length / 10));
  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${height}`} role="img">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={sy(t)} y2={sy(t)} stroke="var(--line)" />
            <text x={PAD.l - 6} y={sy(t) + 4} textAnchor="end" fontSize="10" fill="var(--text-3)" fontFamily="var(--mono)">
              {yFmt(t)}
            </text>
          </g>
        ))}
        {bars.map((b, i) => {
          const y = sy(Math.max(0, b.value));
          const h = Math.abs(sy(b.value) - sy(0));
          return (
            <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={PAD.l + i * bw + bw * 0.15} y={y} width={bw * 0.7} height={Math.max(h, 0.5)} fill={b.color ?? color} opacity={hover == null || hover === i ? 0.9 : 0.45} rx="2" />
              {i % every === 0 && (
                <text x={PAD.l + i * bw + bw / 2} y={height - 8} textAnchor="middle" fontSize="10" fill="var(--text-3)" fontFamily="var(--mono)">
                  {b.label}
                </text>
              )}
              {hover === i && (
                <text x={PAD.l + i * bw + bw / 2} y={Math.max(12, y - 4)} textAnchor="middle" fontSize="11" fill="var(--text)" fontFamily="var(--mono)">
                  {yFmt(b.value)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function Sparkline({ values, width = 120, height = 28, color = 'var(--cyan)' }: { values: number[]; width?: number; height?: number; color?: string }) {
  if (values.length < 2) return <span className="faint small">—</span>;
  const lo = Math.min(...values);
  const hi = Math.max(...values) === lo ? lo + 1 : Math.max(...values);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${((i / (values.length - 1)) * width).toFixed(1)},${(height - 2 - ((v - lo) / (hi - lo)) * (height - 4)).toFixed(1)}`).join(' ');
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={d} fill="none" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}

/** Calendar heat-strip of training minutes per day (consistency view). */
export function HeatStrip({ days }: { days: { key: string; value: number }[] }) {
  const max = Math.max(1, ...days.map((d) => d.value));
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.ceil(days.length / 7)}, 12px)`, gridTemplateRows: 'repeat(7, 12px)', gridAutoFlow: 'column', gap: 3 }}>
      {days.map((d) => (
        <div key={d.key} title={`${d.key}: ${d.value.toFixed(0)} ${document.documentElement.lang === 'tr' ? 'dk' : 'min'}`} style={{ width: 12, height: 12, borderRadius: 2, background: d.value ? `color-mix(in srgb, var(--cyan) ${20 + (80 * d.value) / max}%, var(--panel-2))` : 'var(--panel-2)', border: '1px solid var(--line)' }} />
      ))}
    </div>
  );
}
