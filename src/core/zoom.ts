/**
 * Zoom in / zoom out (27 Dec 2026) for both apps, kept on this device.
 * Desktop (Electron): the real browser zoom (webFrame), so the layout reflows exactly like Ctrl + / Ctrl − in a browser.
 * Phone / web: CSS zoom on the page; full-height layouts divide by --z so the app still fits the screen.
 * Ctrl/⌘ + = / + / − / 0, Ctrl + mouse wheel, and a two-finger pinch on touch screens.
 */
const KEY = 'mql.zoom';
export const ZOOM_STEPS = [0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
export const ZOOM_MIN = ZOOM_STEPS[0], ZOOM_MAX = ZOOM_STEPS[ZOOM_STEPS.length - 1];

type Bridge = { get: () => number; set: (f: number) => void };
const bridge = (): Bridge | undefined => (typeof window !== 'undefined' ? (window as unknown as { mqlZoom?: Bridge }).mqlZoom : undefined);
const listeners = new Set<(z: number) => void>();
let current = 1;

export const clampZoom = (z: number) => Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z)) * 100) / 100;
export function nextZoom(z: number, dir: 1 | -1): number {
  if (dir > 0) return ZOOM_STEPS.find((s) => s > z + 0.001) ?? ZOOM_MAX;
  return [...ZOOM_STEPS].reverse().find((s) => s < z - 0.001) ?? ZOOM_MIN;
}
export const getZoom = () => current;
export function onZoom(f: (z: number) => void): () => void { listeners.add(f); return () => listeners.delete(f); }

export function setZoom(z: number, save = true): void {
  current = clampZoom(z);
  const b = bridge();
  const root = document.documentElement;
  if (b) { b.set(current); root.style.removeProperty('zoom'); root.style.setProperty('--z', '1'); }
  else { root.style.zoom = current === 1 ? '' : String(current); root.style.setProperty('--z', String(current)); }
  if (save) try { localStorage.setItem(KEY, String(current)); } catch { /* */ }
  listeners.forEach((f) => f(current));
}
export const zoomIn = () => setZoom(nextZoom(current, 1));
export const zoomOut = () => setZoom(nextZoom(current, -1));
export const zoomReset = () => setZoom(1);

let started = false;
export function initZoom(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  let z = 1;
  try { z = +(localStorage.getItem(KEY) ?? '1') || 1; } catch { /* */ }
  setZoom(z, false);
  window.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    if (e.key === '=' || e.key === '+' || e.code === 'NumpadAdd') { e.preventDefault(); zoomIn(); }
    else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') { e.preventDefault(); zoomOut(); }
    else if (e.key === '0' || e.code === 'Numpad0') { e.preventDefault(); zoomReset(); }
  }, true);
  let acc = 0;
  window.addEventListener('wheel', (e) => {
    if (!e.ctrlKey) return; // also trackpad pinch on desktop
    e.preventDefault();
    acc += e.deltaY;
    if (Math.abs(acc) >= 40) { if (acc < 0) zoomIn(); else zoomOut(); acc = 0; }
  }, { passive: false });
  // two-finger pinch (touch): follows the fingers, saved when they lift
  let d0 = 0, z0 = 1, raf = 0, pending = 0;
  const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  window.addEventListener('touchstart', (e) => { if (e.touches.length === 2) { d0 = dist(e.touches); z0 = current; } }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (e.touches.length !== 2 || !d0) return;
    e.preventDefault();
    pending = clampZoom(z0 * (dist(e.touches) / d0));
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (Math.abs(pending - current) >= 0.03) setZoom(pending, false); });
  }, { passive: false });
  window.addEventListener('touchend', (e) => { if (d0 && e.touches.length < 2) { d0 = 0; setZoom(current); } }, { passive: true });
  // desktop: Electron's own View-menu zoom keys may change the zoom too — keep the shown value in step
  const b = bridge();
  if (b) window.addEventListener('resize', () => { const f = clampZoom(b.get()); if (Math.abs(f - current) > 0.001) { current = f; try { localStorage.setItem(KEY, String(f)); } catch { /* */ } listeners.forEach((g) => g(f)); } });
}
