/**
 * Active-time clock. Monotonic (performance.now) and excludes time while the page is hidden
 * (app backgrounded, screen off, tab switched) or explicitly paused, so timed training never
 * counts background time as thinking time. Works the same in the Android WebView (visibilitychange).
 */
let hiddenTotal = 0;
let hiddenSince: number | null = null;
let pausedDepth = 0;
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
function stop() { if (hiddenSince == null) hiddenSince = now(); }
function start() { if (hiddenSince != null && pausedDepth === 0 && !(typeof document !== 'undefined' && document.hidden)) { hiddenTotal += now() - hiddenSince; hiddenSince = null; } }
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
}
export function activeNow(): number {
  return now() - hiddenTotal - (hiddenSince != null ? now() - hiddenSince : 0);
}
export function pauseClock() { pausedDepth++; stop(); }
export function resumeClock() { pausedDepth = Math.max(0, pausedDepth - 1); start(); }
export const isClockPaused = () => hiddenSince != null;
