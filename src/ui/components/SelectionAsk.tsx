/**
 * Select text → ask the AI (28 Dec 2026), like Marginalia: select a passage on the page or inside an AI answer and
 * a small toolbar appears — Explain / Intuition / Example send at once, "Ask…" opens the assistant with the passage
 * quoted so you can type your own question.
 */
import { useEffect, useState } from 'react';
import { Sparkles, Lightbulb, Calculator, MessageSquare, X } from 'lucide-react';
import { L, useT } from '../../i18n';
import { useExamLocked } from '../../core/examLock';
import { askAssistant } from './aiBus';

const ZONES = '.main .content, .cp-panel .cp-answer, .cp-panel .cp-bubble';

/** the selected text with formulas as TeX ($…$) instead of KaTeX's rendered glyphs */
export function selectionText(s: Selection): string {
  if (!s.rangeCount) return '';
  const div = document.createElement('div');
  for (let i = 0; i < s.rangeCount; i++) div.appendChild(s.getRangeAt(i).cloneContents());
  // a formula that is selected (even partly) is replaced by its TeX source
  const roots = new Set<Element>();
  div.querySelectorAll('.katex, .katex-mathml, .katex-html').forEach((el) => roots.add(el.closest('.katex-display') ?? el.closest('.katex') ?? el));
  for (const el of roots) {
    if (!el.parentNode || !div.contains(el)) continue;
    const tex = el.querySelector('annotation[encoding="application/x-tex"]')?.textContent;
    const display = el.classList.contains('katex-display');
    el.replaceWith(document.createTextNode(tex ? (display ? `\n$$${tex}$$\n` : `$${tex}$`) : ''));
  }
  const text = (div.innerText || div.textContent || '').replace(/\u200b/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return text || s.toString().trim();
}

export function SelectionAsk() {
  const t = useT();
  const locked = useExamLocked();
  const [sel, setSel] = useState<{ text: string; x: number; y: number } | null>(null);
  useEffect(() => {
    let timer = 0;
    const read = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const s = window.getSelection();
        const text = s ? selectionText(s) : '';
        if (!s || s.rangeCount === 0 || text.length < 2) { setSel(null); return; }
        const node = s.anchorNode instanceof Element ? s.anchorNode : s.anchorNode?.parentElement;
        if (!node || !node.closest(ZONES) || node.closest('input, textarea, [contenteditable="true"], .sel-ask')) { setSel(null); return; }
        const r = s.getRangeAt(0).getBoundingClientRect();
        if (!r.width && !r.height) { setSel(null); return; }
        const x = Math.min(window.innerWidth - 170, Math.max(170, r.left + r.width / 2));
        // below the selection (phones show their own menu above it); above when there is no room below
        const y = r.bottom + 54 < window.innerHeight ? r.bottom + 8 : Math.max(8, r.top - 48);
        setSel({ text: text.slice(0, 4000), x, y });
      }, 220);
    };
    const hide = () => setSel(null);
    document.addEventListener('selectionchange', read);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    return () => { document.removeEventListener('selectionchange', read); window.removeEventListener('scroll', hide, true); window.removeEventListener('resize', hide); window.clearTimeout(timer); };
  }, []);
  if (!sel || locked) return null;
  const go = (prompt: string | null) => {
    askAssistant(prompt ? { quote: sel.text, prompt, send: true } : { quote: sel.text });
    window.getSelection()?.removeAllRanges();
    setSel(null);
  };
  return (
    <div className="sel-ask" style={{ left: sel.x, top: sel.y }} onMouseDown={(e) => e.preventDefault()} role="toolbar" aria-label={t(L('Ask the AI about the selection', 'Seçimi YZ’ye sor'))}>
      <button onClick={() => go(t(L('Explain this selected part clearly, step by step.', 'Bu seçili kısmı adım adım, açıkça anlat.')))}><Sparkles size={14} />{t(L('Explain', 'Açıkla'))}</button>
      <button onClick={() => go(t(L('What is the intuition behind this? Plain words, a tiny example.', 'Bunun arkasındaki sezgi ne? Sade dille, küçük bir örnekle.')))}><Lightbulb size={14} />{t(L('Intuition', 'Sezgi'))}</button>
      <button onClick={() => go(t(L('Work through a numerical example of this.', 'Bununla ilgili sayısal bir örnek çöz.')))}><Calculator size={14} />{t(L('Example', 'Örnek'))}</button>
      <button onClick={() => go(null)}><MessageSquare size={14} />{t(L('Ask…', 'Sor…'))}</button>
      <button className="x" onClick={() => setSel(null)} aria-label={t(L('Close', 'Kapat'))}><X size={13} /></button>
    </div>
  );
}
