/** Visual building blocks of the v2 design: module header, rings, gauges, cards, order-book depth, portraits, radar. */
import { useState, type CSSProperties, type ReactNode } from 'react';
import { useT } from '../../i18n';
import { MODULES, type ModuleId } from '../modules';
import { PORTRAIT_BY_ID } from '../../data/portraits';
import type { OrderBook } from '../../engines/memory/memory';
import { Face } from './kit';

export function ModuleHeader({ id, chips, children }: { id: ModuleId; chips?: { k: ReactNode; v: ReactNode }[]; children?: ReactNode }) {
  const t = useT();
  const m = MODULES[id];
  const Icon = m.icon;
  return (
    <header className="mod-head fade-in">
      <div className="inner">
        <div className="mod-icon"><Icon size={26} strokeWidth={2} /></div>
        <div>
          <h1>{t(m.label)}</h1>
          <div className="tagline">{t(m.tagline)}</div>
        </div>
        {chips && chips.length > 0 && (
          <div className="chips">
            {chips.map((c, i) => (
              <div className="chip" key={i}>
                <div className="k">{c.k}</div>
                <div className="v">{c.v}</div>
              </div>
            ))}
          </div>
        )}
      </div>
      {children && <div className="inner" style={{ marginTop: 14 }}>{children}</div>}
    </header>
  );
}

/** Circular progress ring. value ∈ [0,1]. */
export function Ring({ value, size = 76, stroke = 6, color = 'var(--accent)', track = 'var(--line)', children }: { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} style={{ transition: 'stroke-dashoffset 0.25s linear', filter: `drop-shadow(0 0 6px ${color})` }} />
      </svg>
      <div className="ring-label">{children}</div>
    </div>
  );
}

const RED_SUITS = new Set(['♥', '♦']);
/** Realistic playing card in SVG (face or back). `card` like "10♥", "Q♠". */
export function PlayingCard({ card, w = 56, faceDown = false }: { card?: string; w?: number; faceDown?: boolean }) {
  const h = Math.round(w * 1.4);
  if (faceDown || !card) {
    return (
      <svg className="pcard" width={w} height={h} viewBox="0 0 100 140" aria-hidden="true">
        <defs>
          <pattern id="cb" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="10" height="10" fill="#17313a" />
            <rect width="5" height="10" fill="#1e4552" />
          </pattern>
        </defs>
        <rect x="1" y="1" width="98" height="138" rx="9" fill="#f4f1ea" />
        <rect x="7" y="7" width="86" height="126" rx="6" fill="url(#cb)" stroke="#4fc3d9" strokeWidth="1.5" />
      </svg>
    );
  }
  const suit = card.slice(-1);
  const rank = card.slice(0, -1);
  const red = RED_SUITS.has(suit);
  const ink = red ? '#c8303a' : '#15181c';
  const face = ['J', 'Q', 'K'].includes(rank);
  return (
    <svg className="pcard" width={w} height={h} viewBox="0 0 100 140" role="img" aria-label={card}>
      <defs>
        <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#ece8df" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="98" height="138" rx="9" fill="url(#paper)" stroke="#cfc9bd" />
      <g fill={ink} fontFamily="Georgia, 'Times New Roman', serif" fontWeight="700">
        <text x="9" y="25" fontSize={rank === '10' ? 19 : 22}>{rank}</text>
        <text x="10" y="44" fontSize="18">{suit}</text>
        <g transform="rotate(180 50 70)">
          <text x="9" y="25" fontSize={rank === '10' ? 19 : 22}>{rank}</text>
          <text x="10" y="44" fontSize="18">{suit}</text>
        </g>
        {face ? (
          <>
            <rect x="26" y="30" width="48" height="80" rx="4" fill="none" stroke={ink} strokeWidth="1.5" opacity="0.55" />
            <text x="50" y="82" fontSize="40" textAnchor="middle">{rank}</text>
            <text x="50" y="104" fontSize="18" textAnchor="middle">{suit}</text>
          </>
        ) : (
          <text x="50" y="86" fontSize={rank === 'A' ? 58 : 44} textAnchor="middle">{suit}</text>
        )}
      </g>
    </svg>
  );
}

/** L2 order book with cumulative-depth bars. */
export function DepthBook({ book, label }: { book: OrderBook; label?: ReactNode }) {
  const maxSize = Math.max(...book.bids.map((b) => b.size), ...book.asks.map((a) => a.size));
  const spread = +(book.asks[0].price - book.bids[0].price).toFixed(4);
  const mid = (book.asks[0].price + book.bids[0].price) / 2;
  return (
    <div className="depth">
      <div className="hdr"><span>{book.symbol}</span>{label}<span>tick {book.tick}</span></div>
      <div className="row2">
        <div className="bid">
          {book.bids.map((b, i) => (
            <div className="lvl-row" key={i}>
              <div className="bar" style={{ width: `${(b.size / maxSize) * 100}%` }} />
              <span className="sz">{b.size}</span>
              <span className="px">{b.price.toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="ask">
          {book.asks.map((a, i) => (
            <div className="lvl-row" key={i}>
              <div className="bar" style={{ width: `${(a.size / maxSize) * 100}%` }} />
              <span className="px">{a.price.toFixed(2)}</span>
              <span className="sz">{a.size}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mid">mid {mid.toFixed(3)} · spread {spread}</div>
    </div>
  );
}

/**
 * Photorealistic portrait (Higgsfield) cropped to head & shoulders, falling back to the
 * procedural portrait if the image cannot load.
 */
export function PortraitImg({ portraitId, seed, w = 96 }: { portraitId?: string; seed: number; w?: number }) {
  const [failed, setFailed] = useState(false);
  const p = portraitId ? PORTRAIT_BY_ID[portraitId] : undefined;
  const h = Math.round(w * 1.2);
  if (!p || failed) return <Face seed={seed} size={w} />;
  // Crops verified against the actual 1536×2048 Higgsfield renders (head & shoulders).
  const style: CSSProperties = p.framing === 'full' ? { transform: 'scale(3.4)' } : { transform: 'scale(2.1) translateY(-8%)' };
  return (
    <div className="portrait" style={{ width: w, height: h }}>
      <img src={p.url} alt="" style={style} loading="eager" referrerPolicy="no-referrer" onError={() => setFailed(true)} draggable={false} />
    </div>
  );
}

/** Radar chart over [0,1] values. */
export function Radar({ axes, size = 260, color = 'var(--accent)' }: { axes: { label: string; value: number }[]; size?: number; color?: string }) {
  const n = axes.length;
  if (n < 3) return null;
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2 - 34;
  const pt = (i: number, r: number) => [cx + r * Math.sin((2 * Math.PI * i) / n), cy - r * Math.cos((2 * Math.PI * i) / n)];
  const poly = axes.map((a, i) => pt(i, R * Math.max(0.02, Math.min(1, a.value))).join(',')).join(' ');
  return (
    <svg viewBox={`0 0 ${size} ${size}`} style={{ width: '100%', maxWidth: size }}>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} points={axes.map((_, i) => pt(i, R * f).join(',')).join(' ')} fill="none" stroke="var(--line)" />
      ))}
      {axes.map((a, i) => {
        const [x, y] = pt(i, R);
        const [lx, ly] = pt(i, R + 18);
        return (
          <g key={a.label}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="var(--line)" />
            <text x={lx} y={ly} fontSize="10" fill="var(--text-2)" textAnchor="middle" dominantBaseline="middle">{a.label}</text>
          </g>
        );
      })}
      <polygon points={poly} fill={`color-mix(in srgb, ${color} 22%, transparent)`} stroke={color} strokeWidth="2" style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
    </svg>
  );
}
