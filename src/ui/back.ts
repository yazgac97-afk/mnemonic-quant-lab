/**
 * One "Back" for the whole app: the top-bar arrow, the Android back button and Alt+←
 * all do the same thing, in this order:
 *   1. close an overlay (AI panel, menu drawer, search, theme menu);
 *   2. leave a view opened inside the page (a lesson, a practice run, a lesson player…) by pressing
 *      that view's own back control — marked with data-back, or recognised by its ← arrow;
 *   3. go back to the previous page you visited in the app;
 *   4. on the home page with nothing else open: leave the app (Android) / do nothing.
 */
export function inPageBack(): HTMLElement | null {
  const root = document.querySelector('.main .content');
  if (!root) return null;
  const marked = root.querySelector<HTMLElement>('[data-back]:not([disabled])');
  if (marked) return marked;
  // existing views: the first button whose label starts with ← or that shows a left-arrow icon
  for (const b of root.querySelectorAll<HTMLElement>('button:not([disabled])')) {
    const txt = (b.textContent ?? '').trim();
    if (txt.startsWith('←') || /^(back|geri|back to .+|.+'?[ae] dön)$/i.test(txt) || (b.querySelector('.lucide-arrow-left') && !b.closest('.bx-nav'))) return b;
  }
  return null;
}

let depth = 0; // in-app page visits that history.back() can undo
export const noteNavigation = () => { depth++; };
export const canHistoryBack = () => depth > 0;
export const historyBack = () => { depth = Math.max(0, depth - 1); history.back(); };
