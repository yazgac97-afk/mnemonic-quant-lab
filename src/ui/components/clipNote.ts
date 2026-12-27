/**
 * Copy for OneNote — same method as Marginalia (27 Dec 2026).
 *
 * Three ways, the last one chosen is remembered:
 *  - "Real equations" (default): HTML whose formulas are clean Presentation MathML (no KaTeX wrapper, no
 *    <semantics>/<annotation>, explicit namespace). OneNote and Word turn these into native, editable equations.
 *    The HTML is a plain fragment with inline Office styles (heading sizes, paragraph spacing, bordered tables,
 *    language tag + no spell-check squiggles). In the Windows app it is written by the main process, because the
 *    page's clipboard API cleans HTML and would drop the MathML.
 *  - "LaTeX text": the Markdown with $…$ formulas as plain text (newer Office converts these when pasted).
 *  - "As a picture": exactly what you see, as one image — always pastes.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import katex from 'katex';
import { Markdown } from './Markdown';
import { formatAiText } from '../../ai/format';

export type OneNoteMode = 'mathml' | 'latex' | 'picture';
const MODE_KEY = 'mql.onenote.mode';
export const getOneNoteMode = (): OneNoteMode => { try { const v = localStorage.getItem(MODE_KEY); return v === 'latex' || v === 'picture' ? v : 'mathml'; } catch { return 'mathml'; } };
export const setOneNoteMode = (m: OneNoteMode) => { try { localStorage.setItem(MODE_KEY, m); } catch { /* */ } };

type Desk = { copyRich?: (html: string, text: string) => Promise<boolean>; copyText?: (t: string) => Promise<boolean>; copyImage?: (d: string) => Promise<boolean> };
const desk = (): Desk | undefined => (globalThis as unknown as { mqlClip?: Desk }).mqlClip;

/** formulas out of the Markdown, replaced by placeholders that no Markdown rule touches */
function stashMath(src: string) {
  const math: { tex: string; display: boolean }[] = [];
  const stash = (tex: string, display: boolean) => { math.push({ tex: tex.trim(), display }); return `%%MATH${math.length - 1}%%`; };
  const s = src
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => stash(t, true))
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, t) => stash(t, true))
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, t) => stash(t, false))
    .replace(/(^|[^\\$])\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)/g, (_, pre, t) => pre + stash(t, false));
  return { s, math };
}

/** ∑ ∏ with only a lower limit → under-script, so OneNote shows no empty upper-limit box */
function naryLimits(m: string): string {
  if (!/<msub(sup)?>\s*<mo[^>]*>[∑∏⋃⋂⨁⨂∐]<\/mo>/.test(m)) return m;
  try {
    const doc = new DOMParser().parseFromString(m, 'application/xml');
    if (doc.querySelector('parsererror')) return m;
    for (const el of [...doc.getElementsByTagName('*')]) {
      if (el.localName !== 'msub' && el.localName !== 'msubsup') continue;
      const base = el.firstElementChild;
      if (!base || base.localName !== 'mo' || !/^[∑∏⋃⋂⨁⨂∐]$/.test((base.textContent ?? '').trim())) continue;
      const n = doc.createElementNS(el.namespaceURI, el.localName === 'msub' ? 'munder' : 'munderover');
      while (el.firstChild) n.append(el.firstChild);
      el.replaceWith(n);
    }
    return new XMLSerializer().serializeToString(doc.documentElement);
  } catch { return m; }
}

/** clean Presentation MathML for Office */
export function texToMathML(tex: string, display = false): string {
  try {
    const r = katex.renderToString(tex.replace(/\\dfrac/g, '\\frac').replace(/\\displaystyle\s*/g, ''), { displayMode: display, output: 'mathml', throwOnError: false });
    let m = (r.match(/<math[\s\S]*<\/math>/) || [''])[0];
    if (!m) return '';
    m = m.replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<\/?semantics>/g, '');
    m = m.replace(/^<math[^>]*>/, `<math xmlns="http://www.w3.org/1998/Math/MathML"${display ? ' display="block"' : ''}>`);
    return naryLimits(m);
  } catch { return ''; }
}

function guessLang(text: string): string {
  return /[ğĞışŞİ]/.test(text) || (/[çÇöÖüÜ]/.test(text) && /\b(ve|bir|bu|için|ile|olan|gibi|daha|değil)\b/i.test(text)) ? 'tr-TR' : 'en-US';
}

/** inline Office styles: headings a step smaller than OneNote's, spaced paragraphs, bordered tables, language */
function officeShape(html: string): string {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  const b = doc.body;
  const PT = [14, 12.5, 11.5, 11, 11, 11];
  for (const hd of [...b.querySelectorAll('h1,h2,h3,h4,h5,h6')]) {
    const lvl = +hd.tagName[1];
    const n = doc.createElement(`h${Math.min(6, lvl + 1)}`);
    n.innerHTML = hd.innerHTML;
    n.setAttribute('style', `font-size:${PT[lvl - 1]}pt;font-weight:bold;margin:14pt 0 4pt 0`);
    hd.replaceWith(n);
  }
  for (const hr of [...b.querySelectorAll('hr')]) { const p = doc.createElement('p'); p.textContent = '────────────────────────────────'; p.setAttribute('style', 'color:#a6a6a6;margin:10pt 0'); hr.replaceWith(p); }
  for (const p of [...b.querySelectorAll('p')]) if (!p.getAttribute('style') && !p.closest('td,li,blockquote')) p.setAttribute('style', 'margin:0 0 8pt 0');
  const cell = 'border:1pt solid #7f7f7f;padding:4pt 8pt;vertical-align:top';
  for (const t of [...b.querySelectorAll('table')]) {
    const nt = doc.createElement('table');
    nt.setAttribute('border', '1'); nt.setAttribute('cellspacing', '0'); nt.setAttribute('cellpadding', '5');
    nt.setAttribute('style', 'border-collapse:collapse;border:1pt solid #7f7f7f;margin:2pt 0 10pt 0');
    const tb = doc.createElement('tbody');
    for (const r of [...t.querySelectorAll('tr')]) {
      const nr = doc.createElement('tr');
      for (const c of [...r.children]) {
        const td = doc.createElement('td');
        const head = c.tagName === 'TH';
        td.setAttribute('style', cell + (head ? ';background-color:#d9e2f3' : ''));
        td.innerHTML = head ? `<b>${c.innerHTML.trim()}</b>` : c.innerHTML.trim() || '&nbsp;';
        nr.append(td);
      }
      tb.append(nr);
    }
    nt.append(tb);
    t.replaceWith(nt);
  }
  const lang = guessLang(b.textContent ?? '');
  const ms = lang.split('-')[0].toUpperCase();
  b.querySelectorAll('p,li,td,h1,h2,h3,h4,h5,h6,blockquote,span,b,strong,i,em,ul,ol,table,div').forEach((el) => {
    if (el.closest('math')) return;
    el.setAttribute('lang', lang);
    el.setAttribute('style', `${el.getAttribute('style') ? `${el.getAttribute('style')!.replace(/;?\s*$/, ';')}` : ''}mso-no-proof:yes;mso-ansi-language:${ms}`);
  });
  b.querySelectorAll('[class]').forEach((e) => e.removeAttribute('class'));
  return b.innerHTML.replace(/>\s+</g, (m, off: number, str: string) => (/<\/?(table|tbody|tr|td)\b/.test(str.slice(Math.max(0, off - 12), off + m.length + 6)) ? '><' : m));
}

/** Markdown + LaTeX → an Office HTML fragment (equations as MathML) */
export function toOfficeHTML(title: string, md: string): string {
  const { s, math } = stashMath(formatAiText(md));
  let html = renderToStaticMarkup(createElement(Markdown, { text: s }));
  html = html.replace(/%%MATH(\d+)%%/g, (_, i) => {
    const { tex, display } = math[+i];
    const m = texToMathML(tex, display);
    return m ? (display ? `<p>${m}</p>` : m) : tex;
  });
  return officeShape(`${title ? `<h1>${title.replace(/[<&]/g, (c) => (c === '<' ? '&lt;' : '&amp;'))}</h1>` : ''}${html}`);
}

/** Write HTML + text through a copy event: unlike navigator.clipboard.write, this keeps the HTML exactly as given
 *  (Chromium's async clipboard API sanitises HTML and removes MathML). Needs a user gesture, which a click is. */
function copyViaEvent(html: string, text: string): boolean {
  let done = false;
  const h = (e: ClipboardEvent) => { e.clipboardData?.setData('text/html', html); e.clipboardData?.setData('text/plain', text); e.preventDefault(); done = true; };
  document.addEventListener('copy', h, true);
  try { document.execCommand('copy'); } catch { /* */ } finally { document.removeEventListener('copy', h, true); }
  return done;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (desk()?.copyText) return !!(await desk()!.copyText!(text));
    await navigator.clipboard.writeText(text); return true;
  } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px'; document.body.append(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove(); return ok;
  }
}

async function copyPicture(title: string, md: string): Promise<boolean> {
  const { toPng } = await import('html-to-image');
  const box = document.createElement('div');
  box.className = 'ai-msg assistant onenote-pic';
  box.style.cssText = 'position:fixed;left:-10000px;top:0;width:720px;padding:20px 24px;background:#ffffff;color:#111111;font-size:16px;line-height:1.6';
  box.innerHTML = renderToStaticMarkup(createElement('div', null, title ? createElement('h2', { style: { marginTop: 0 } }, title) : null, createElement(Markdown, { text: formatAiText(md) })));
  document.body.append(box);
  try {
    await document.fonts?.ready;
    const png = await toPng(box, { backgroundColor: '#ffffff', pixelRatio: 2 });
    if (desk()?.copyImage) return !!(await desk()!.copyImage!(png));
    const bin = atob(png.split(',')[1] ?? ''); const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Blob([bytes], { type: 'image/png' }) })]);
    return true;
  } finally { box.remove(); }
}

/** copy in the chosen mode; true when something is on the clipboard */
export async function copyForOneNote(title: string, md: string, mode: OneNoteMode = getOneNoteMode()): Promise<boolean> {
  const plain = `${title ? `${title}\n\n` : ''}${formatAiText(md)}`;
  if (mode === 'latex') return copyText(plain);
  if (mode === 'picture') { try { return await copyPicture(title, md); } catch (e) { console.warn('picture copy failed', e); return copyText(plain); } }
  const html = toOfficeHTML(title, md);
  try {
    if (desk()?.copyRich) return !!(await desk()!.copyRich!(html, plain)); // Windows app: written by the main process
    if (copyViaEvent(html, plain)) return true; // phone / browser: copy event keeps the MathML
    await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([plain], { type: 'text/plain' }) })]);
    return true;
  } catch { return copyText(plain); }
}

/** kept for callers that only need the HTML */
export const noteHtml = toOfficeHTML;
