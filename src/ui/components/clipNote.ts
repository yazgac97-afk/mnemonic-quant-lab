/**
 * Copy for OneNote (26 Dec 2026): puts the note on the clipboard twice — as formatted HTML (headings, lists,
 * bold; formulas as MathML, which Office apps can turn into equations) and as plain text with the LaTeX source.
 * OneNote and Word take the HTML version when pasting; plain editors take the text.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Markdown } from './Markdown';
import { formatAiText } from '../../ai/format';

export function noteHtml(title: string, md: string): string {
  const raw = renderToStaticMarkup(createElement(Markdown, { text: formatAiText(md) }));
  const doc = new DOMParser().parseFromString(`<div>${raw}</div>`, 'text/html');
  // keep only the MathML of each formula (the HTML layer of KaTeX needs its stylesheet)
  doc.querySelectorAll('.katex-display, .katex').forEach((k) => {
    if (!k.isConnected) return;
    const math = k.querySelector('math');
    if (math) {
      const clone = math.cloneNode(true) as Element;
      if (k.classList.contains('katex-display')) clone.setAttribute('display', 'block');
      k.replaceWith(clone);
    }
  });
  doc.querySelectorAll('[class]').forEach((e) => e.removeAttribute('class'));
  const body = doc.body.firstElementChild?.innerHTML ?? raw;
  return `<html><body><h2>${title.replace(/</g, '&lt;')}</h2>${body}</body></html>`;
}

export async function copyForOneNote(title: string, md: string): Promise<boolean> {
  const text = `${title}\n\n${formatAiText(md)}`;
  try {
    if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([noteHtml(title, md)], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
      return true;
    }
  } catch { /* fall back to plain text */ }
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}
