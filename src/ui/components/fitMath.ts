/**
 * 29 Dec 2026: a display formula wider than its box is shrunk to fit (down to 70 %); if it is still wider it scrolls
 * sideways and the box shows that it does (".scrolls"). A formula is never cut off silently.
 */
export function fitMath(root: ParentNode | null | undefined): void {
  if (!root) return;
  for (const box of root.querySelectorAll<HTMLElement>('.katex-display')) {
    const k = box.querySelector<HTMLElement>(':scope > .katex');
    if (!k) continue;
    k.style.fontSize = '';
    const avail = box.clientWidth - 4;
    const need = k.scrollWidth;
    if (avail <= 0 || need <= avail) { box.classList.remove('scrolls'); continue; }
    const f = Math.max(0.7, avail / need);
    k.style.fontSize = `${(f * 1.18).toFixed(3)}em`;
    box.classList.toggle('scrolls', k.scrollWidth > box.clientWidth + 1);
  }
}
