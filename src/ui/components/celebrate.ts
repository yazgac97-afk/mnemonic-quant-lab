/**
 * A short confetti burst (31 Dec 2026) for a perfect quick check, a finished module or a cleared recall list.
 * One canvas, about a second, no library; skipped when the system asks for reduced motion.
 */
export function celebrate(origin?: { x: number; y: number }): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch { /* */ }
  const c = document.createElement('canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  Object.assign(c.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '9999' });
  document.body.appendChild(c);
  const g = c.getContext('2d');
  if (!g) { c.remove(); return; }
  const ox = (origin?.x ?? innerWidth / 2) * dpr, oy = (origin?.y ?? innerHeight * 0.35) * dpr;
  const colors = ['#e2b93b', '#6fcf97', '#5aa9ff', '#f2994a', '#eb5757', '#bb6bd9'];
  const P = Array.from({ length: 90 }, () => {
    const a = Math.random() * Math.PI * 2, v = (4 + Math.random() * 7) * dpr;
    return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4 * dpr, r: (3 + Math.random() * 4) * dpr, c: colors[(Math.random() * colors.length) | 0], s: Math.random() * 6, w: Math.random() < 0.5 };
  });
  const t0 = performance.now();
  const step = (now: number) => {
    const k = (now - t0) / 1100;
    g.clearRect(0, 0, c.width, c.height);
    for (const p of P) {
      p.vy += 0.32 * dpr; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.s += 0.2;
      g.globalAlpha = Math.max(0, 1 - k);
      g.fillStyle = p.c;
      g.save(); g.translate(p.x, p.y); g.rotate(p.s);
      if (p.w) g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); else { g.beginPath(); g.arc(0, 0, p.r / 1.4, 0, Math.PI * 2); g.fill(); }
      g.restore();
    }
    if (k < 1) requestAnimationFrame(step); else c.remove();
  };
  requestAnimationFrame(step);
}
