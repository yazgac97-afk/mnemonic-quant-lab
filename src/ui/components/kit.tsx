import { activeNow } from '../../core/clock';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import katex from 'katex';
import { Rng } from '../../core/rng';
import { UI, useT, type L } from '../../i18n';

/** Render LaTeX (display or inline). Invalid TeX shows the source instead of crashing. */
export function Tex({ tex, block = false }: { tex: string; block?: boolean }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, { displayMode: block, throwOnError: false, strict: 'ignore' });
    } catch {
      return tex;
    }
  }, [tex, block]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Text with inline $…$ LaTeX segments. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\$[^$]+\$)/g);
  return (
    <>
      {parts.map((p, i) => (p.startsWith('$') && p.endsWith('$') && p.length > 2 ? <Tex key={i} tex={p.slice(1, -1)} /> : <span key={i}>{p}</span>))}
    </>
  );
}

export function Seg<T extends string | number>({ value, options, onChange, label }: { value: T; options: { v: T; label: ReactNode }[]; onChange: (v: T) => void; label?: string }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.v)} role="radio" aria-checked={o.v === value} className={o.v === value ? 'on' : ''} onClick={() => onChange(o.v)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Stat({ k, v, d, tone }: { k: ReactNode; v: ReactNode; d?: ReactNode; tone?: 'cyan' | 'amber' | 'green' | 'red' }) {
  return (
    <div className="stat">
      <span className="k">{k}</span>
      <span className={`v ${tone ?? ''}`}>{v}</span>
      {d != null && <span className="d muted">{d}</span>}
    </div>
  );
}

export function SimBanner() {
  const t = useT();
  return <span className="sim-banner">{t(UI.simulated)}</span>;
}

export function Bi({ v }: { v: L }) {
  const t = useT();
  return <>{t(v)}</>;
}

/** Monotonic elapsed-time hook using activeNow() for accurate response timing. */
export function useStopwatch(running: boolean) {
  const start = useRef(activeNow());
  const [ms, setMs] = useState(0);
  useEffect(() => {
    if (!running) return;
    start.current = activeNow() - ms;
    let raf = 0;
    const tick = () => {
      setMs(activeNow() - start.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  return { ms, reset: () => { start.current = activeNow(); setMs(0); } };
}

/** Countdown that calls onDone once; returns remaining ms. */
export function useCountdown(totalMs: number | null, onDone: () => void, key: unknown) {
  const [left, setLeft] = useState(totalMs ?? 0);
  const done = useRef(false);
  useEffect(() => {
    if (totalMs == null) return;
    done.current = false;
    const end = activeNow() + totalMs;
    setLeft(totalMs);
    let raf = 0;
    const tick = () => {
      const l = Math.max(0, end - activeNow());
      setLeft(l);
      if (l <= 0 && !done.current) {
        done.current = true;
        onDone();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalMs, key]);
  return left;
}

export function useHotkeys(map: Record<string, (e: KeyboardEvent) => void>, deps: unknown[] = []) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const k = (e.ctrlKey || e.metaKey ? 'mod+' : '') + e.key.toLowerCase();
      if ((tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') && !k.startsWith('mod+') && k !== 'escape') return;
      if (map[k]) {
        e.preventDefault();
        map[k](e);
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Touch-friendly number pad with large targets; keys adapt to the question (empty slot = key not needed). */
export function NumPad({ value, onChange, onEnter, extra = ['.', '-', '/'] }: { value: string; onChange: (v: string) => void; onEnter: () => void; extra?: string[] }) {
  const keys = ['7', '8', '9', '⌫', '4', '5', '6', extra[0] ?? '.', '1', '2', '3', extra[1] ?? '-', 'C', '0', extra[2] ?? '/'];
  const label = (k: string) => (k === '⌫' ? 'backspace' : k === 'C' ? 'clear' : k === '-' ? 'minus' : k === '/' ? 'fraction bar' : k === ',' || k === '.' ? 'decimal separator' : k);
  return (
    <div className="numpad" aria-label="number pad">
      {keys.map((k, i) =>
        k ? (
          <button key={`${k}${i}`} type="button" onClick={() => (k === '⌫' ? onChange(value.slice(0, -1)) : k === 'C' ? onChange('') : onChange(value + k))} aria-label={label(k)}>
            {k === '-' ? '−' : k}
          </button>
        ) : <span key={`blank${i}`} aria-hidden="true" />
      )}
      <button type="button" className="wide" style={{ background: 'var(--accent-primary)', color: 'var(--background-canvas)', borderColor: 'var(--accent-primary)' }} onClick={onEnter}>
        Enter
      </button>
    </div>
  );
}

export function isTouch() {
  return typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
}

export function fmtMs(ms: number, digits = 1) {
  return Number.isFinite(ms) ? (ms / 1000).toFixed(digits) : '—';
}
export function fmtPct(x: number, digits = 0) {
  return Number.isFinite(x) ? `${(x * 100).toFixed(digits)}%` : '—';
}

/**
 * Deterministic, abstract monochrome portrait (geometric — not a cartoon). Used for the
 * Names & Faces game so that faces are procedurally unlimited and identical on replay.
 */
export function Face({ seed, size = 120 }: { seed: number; size?: number }) {
  const r = new Rng(seed);
  const hue = r.int(0, 360);
  const skin = `hsl(${r.int(20, 32)}, ${r.int(10, 22)}%, ${r.int(38, 70)}%)`;
  const hair = `hsl(${hue}, ${r.int(0, 10)}%, ${r.int(12, 48)}%)`;
  const faceW = r.int(36, 46);
  const faceH = r.int(46, 56);
  const eyeY = r.int(48, 56);
  const eyeDx = r.int(11, 16);
  const eyeR = r.int(2, 4);
  const browTilt = r.int(-1, 1);
  const noseL = r.int(6, 13);
  const mouthW = r.int(8, 16);
  const mouthCurve = r.int(-1, 2);
  const hairStyle = r.int(0, 3);
  const glasses = r.bool(0.25);
  const beard = false; // facial-hair feature disabled: names carry no metadata to keep features plausible
  const collar = r.pick(['#2b3a40', '#3a3428', '#2e3138', '#3b4048', '#26343a']);
  return (
    <svg className="face" width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="portrait">
      <rect x="0" y="0" width="120" height="120" fill="var(--panel-2)" />
      <path d={`M20 120 Q60 ${88 + r.int(-4, 4)} 100 120 Z`} fill={collar} />
      <rect x={60 - 7} y={86} width={14} height={14} fill={skin} />
      <ellipse cx="60" cy="58" rx={faceW / 1.6} ry={faceH / 1.6} fill={skin} />
      {hairStyle === 0 && <path d={`M${60 - faceW / 1.55} 52 Q60 ${8 + r.int(0, 8)} ${60 + faceW / 1.55} 52 Q60 34 ${60 - faceW / 1.55} 52Z`} fill={hair} />}
      {hairStyle === 1 && <path d={`M${60 - faceW / 1.5} 70 Q${60 - faceW / 1.3} 14 60 18 Q${60 + faceW / 1.3} 14 ${60 + faceW / 1.5} 70 L${60 + faceW / 1.8} 48 Q60 34 ${60 - faceW / 1.8} 48Z`} fill={hair} />}
      {hairStyle === 2 && <rect x={60 - faceW / 1.7} y={22} width={faceW * 1.18} height={14} rx={7} fill={hair} />}
      <line x1={60 - eyeDx - 5} y1={eyeY - 7 - browTilt} x2={60 - eyeDx + 5} y2={eyeY - 7 + browTilt} stroke={hair} strokeWidth="2.2" strokeLinecap="round" />
      <line x1={60 + eyeDx - 5} y1={eyeY - 7 + browTilt} x2={60 + eyeDx + 5} y2={eyeY - 7 - browTilt} stroke={hair} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx={60 - eyeDx} cy={eyeY} r={eyeR} fill="#1b1d20" />
      <circle cx={60 + eyeDx} cy={eyeY} r={eyeR} fill="#1b1d20" />
      {glasses && (
        <g fill="none" stroke="#2a2d31" strokeWidth="1.6">
          <circle cx={60 - eyeDx} cy={eyeY} r={7} />
          <circle cx={60 + eyeDx} cy={eyeY} r={7} />
          <line x1={60 - eyeDx + 7} y1={eyeY} x2={60 + eyeDx - 7} y2={eyeY} />
        </g>
      )}
      <path d={`M60 ${eyeY + 2} L${60 - 3} ${eyeY + 2 + noseL} L60 ${eyeY + 3 + noseL}`} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth="1.4" />
      <path d={`M${60 - mouthW / 2} ${eyeY + noseL + 10} Q60 ${eyeY + noseL + 10 + mouthCurve} ${60 + mouthW / 2} ${eyeY + noseL + 10}`} fill="none" stroke="#5a2b2b" strokeWidth="2" strokeLinecap="round" />
      {beard && <path d={`M${60 - faceW / 1.8} 66 Q60 ${100 + r.int(-3, 3)} ${60 + faceW / 1.8} 66 Q60 84 ${60 - faceW / 1.8} 66Z`} fill={hair} opacity="0.85" />}
    </svg>
  );
}
