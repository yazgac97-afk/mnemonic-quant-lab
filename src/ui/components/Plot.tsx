/**
 * Responsive line plot for phones and desktops: measures its own width (so labels stay a readable size
 * instead of being scaled down), nice y-ticks that include the extremes, a bold zero line, profit/loss
 * shading under the first series, vertical markers (strikes, spot, breakevens) and a tap/hover readout.
 */
import { useEffect, useMemo, useRef, useState } from 'react';

export interface PlotSeries { name: string; color: string; points: { x: number; y: number }[]; shade?: boolean; dashed?: boolean }
export interface PlotMarker { x: number; label: string; color?: string; dot?: number /* y for a dot */ }

function niceStep(range: number, target: number) {
  const raw = range / Math.max(1, target);
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}

export function Plot({ series, markers = [], height = 240, xFmt = (x) => x.toFixed(0), yFmt = (y) => y.toFixed(2) }: {
  series: PlotSeries[]; markers?: PlotMarker[]; height?: number; xFmt?: (x: number) => string; yFmt?: (y: number) => string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(320);
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(240, el.clientWidth)));
    ro.observe(el); setW(Math.max(240, el.clientWidth));
    return () => ro.disconnect();
  }, []);

  const g = useMemo(() => {
    const all = series.flatMap((s) => s.points).filter((p) => Number.isFinite(p.y));
    const x0 = Math.min(...all.map((p) => p.x)), x1 = Math.max(...all.map((p) => p.x));
    let y0 = Math.min(0, ...all.map((p) => p.y)), y1 = Math.max(0, ...all.map((p) => p.y));
    if (y1 - y0 < 1e-9) { y0 -= 1; y1 += 1; }
    const step = niceStep(y1 - y0, height < 200 ? 3 : 4);
    y0 = Math.floor((y0 - (y1 - y0) * 0.04) / step) * step; y1 = Math.ceil((y1 + (y1 - y0) * 0.04) / step) * step;
    const ticks: number[] = []; for (let v = Math.ceil(y0 / step) * step; v <= y1 + 1e-9; v += step) ticks.push(Math.abs(v) < step * 1e-6 ? 0 : v);
    const xstep = niceStep(x1 - x0, Math.max(3, Math.floor(w / 80)));
    const xt: number[] = []; for (let v = Math.ceil(x0 / xstep) * xstep; v <= x1 + 1e-9; v += xstep) xt.push(v);
    return { x0, x1, y0, y1, ticks, xt };
  }, [series, w, height]);

  const L = 46, R = 10, T = 14, B = 24;
  const X = (x: number) => L + ((x - g.x0) / (g.x1 - g.x0 || 1)) * (w - L - R);
  const Y = (y: number) => T + (1 - (y - g.y0) / (g.y1 - g.y0)) * (height - T - B);
  const path = (pts: { x: number; y: number }[]) => pts.filter((p) => Number.isFinite(p.y)).map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(Math.max(g.y0, Math.min(g.y1, p.y))).toFixed(1)}`).join('');
  const main = series.find((s) => s.shade);
  const zy = Y(0);

  const onMove = (clientX: number) => {
    const r = box.current?.getBoundingClientRect(); if (!r) return;
    const px = clientX - r.left; if (px < L || px > w - R) { setHover(null); return; }
    setHover(g.x0 + ((px - L) / (w - L - R)) * (g.x1 - g.x0));
  };
  const valAt = (s: PlotSeries, x: number) => {
    const p = s.points; let best = p[0];
    for (const q of p) if (Math.abs(q.x - x) < Math.abs(best.x - x)) best = q;
    return best.y;
  };

  return (
    <div className="plot" ref={box} onMouseMove={(e) => onMove(e.clientX)} onMouseLeave={() => setHover(null)} onTouchStart={(e) => onMove(e.touches[0].clientX)} onTouchMove={(e) => onMove(e.touches[0].clientX)}>
      <svg width={w} height={height} role="img">
        <defs>
          <clipPath id="plot-up"><rect x={L} y={T} width={w - L - R} height={Math.max(0, zy - T)} /></clipPath>
          <clipPath id="plot-dn"><rect x={L} y={zy} width={w - L - R} height={Math.max(0, height - B - zy)} /></clipPath>
        </defs>
        {g.ticks.map((v) => (
          <g key={v}>
            <line x1={L} x2={w - R} y1={Y(v)} y2={Y(v)} className={v === 0 ? 'plot-zero' : 'plot-grid'} />
            <text x={L - 6} y={Y(v) + 4} textAnchor="end" className="plot-lbl">{yFmt(v)}</text>
          </g>
        ))}
        {g.xt.map((v) => <text key={v} x={X(v)} y={height - 6} textAnchor="middle" className="plot-lbl">{xFmt(v)}</text>)}
        {main && (() => {
          const pts = main.points.filter((p) => Number.isFinite(p.y));
          const area = `${path(pts)}L${X(pts[pts.length - 1].x)},${zy}L${X(pts[0].x)},${zy}Z`;
          return <>
            <path d={area} fill="var(--green)" opacity={0.14} clipPath="url(#plot-up)" />
            <path d={area} fill="var(--red)" opacity={0.14} clipPath="url(#plot-dn)" />
          </>;
        })()}
        {markers.map((m, i) => (
          <g key={i}>
            <line x1={X(m.x)} x2={X(m.x)} y1={T} y2={height - B} stroke={m.color ?? 'var(--text-3)'} strokeDasharray="3 4" strokeWidth={1} opacity={0.7} />
            <text x={X(m.x)} y={m.dot !== undefined ? height - B - 5 : T + 9} textAnchor="middle" className="plot-mk" fill={m.color ?? 'var(--text-2)'}>{m.label}</text>
            {m.dot !== undefined && <circle cx={X(m.x)} cy={Y(m.dot)} r={3.5} fill={m.color ?? 'var(--text)'} />}
          </g>
        ))}
        {series.map((s, i) => <path key={i} d={path(s.points)} fill="none" stroke={s.color} strokeWidth={s.shade ? 2.4 : 1.8} strokeDasharray={s.dashed ? '5 4' : undefined} strokeLinejoin="round" />)}
        {hover !== null && (
          <g>
            <line x1={X(hover)} x2={X(hover)} y1={T} y2={height - B} stroke="var(--text-2)" strokeWidth={1} />
            {series.map((s, i) => <circle key={i} cx={X(hover)} cy={Y(Math.max(g.y0, Math.min(g.y1, valAt(s, hover))))} r={3.5} fill={s.color} />)}
          </g>
        )}
      </svg>
      <div className="plot-legend">
        {series.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name}{hover !== null && <b className="mono"> {yFmt(valAt(s, hover))}</b>}</span>)}
        {hover !== null && <span className="muted mono">@ {hover.toFixed(2)}</span>}
      </div>
    </div>
  );
}
