/**
 * Turns an AI answer into clean Markdown + LaTeX before it is rendered (Dec 2026).
 *  - [[calc: …]] tags become the engine's number. Inside a formula the bare number goes in;
 *    in running text it is shown as math ($0.5$) so it never appears as a raw tag.
 *  - \( … \) and \[ … \] become $ … $ and $$ … $$ (the renderer only knows dollars).
 *  - Fractions inside inline formulas are drawn at full size (\dfrac), so 1/6 in a sentence is readable.
 *  - A formula left open at the end (while streaming) is held back.
 */
import { processCalcTags } from './client';

const nice = (v: number) => {
  if (Number.isInteger(v)) return String(v);
  const a = Math.abs(v);
  if (a >= 1) return String(+v.toFixed(4));       // 32.53414 → 32.5341
  if (a >= 1e-4) return String(+v.toPrecision(4)); // 0.166667 → 0.1667
  return v.toExponential(3);
};

/** Positions inside $…$ / $$…$$ (escaped \$ ignored). */
function mathMask(t: string): Uint8Array {
  const m = new Uint8Array(t.length + 1);
  let i = 0, open: '' | '$' | '$$' = '';
  while (i < t.length) {
    if (t[i] === '\\' && t[i + 1] === '$') { if (open) m[i] = m[i + 1] = 1; i += 2; continue; }
    if (t[i] === '$') {
      const dd = t[i + 1] === '$';
      if (!open) { open = dd ? '$$' : '$'; m[i] = 1; if (dd) m[i + 1] = 1; i += dd ? 2 : 1; continue; }
      if ((open === '$$' && dd) || (open === '$' && !dd)) { m[i] = 1; if (dd) m[i + 1] = 1; i += dd ? 2 : 1; open = ''; continue; }
    }
    if (open) m[i] = 1;
    if (open === '$' && t[i] === '\n' && t[i + 1] === '\n') open = ''; // stray $ never swallows a paragraph
    i++;
  }
  return m;
}

export function formatAiText(raw: string): string {
  if (!raw) return '';
  // 1. LaTeX delimiters the renderer does not know
  let t = raw
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, x) => `\n$$${x.trim()}$$\n`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, x) => `$${x.trim()}$`);
  // 2. calc tags → numbers (bare inside math, as math outside)
  if (t.includes('[[calc:')) {
    const segs = processCalcTags(t);
    let pos = 0, out = '';
    const mask = mathMask(t.replace(/\[\[calc:[^\]]*\]\]/g, (s) => 'x'.repeat(s.length)));
    for (const s of segs) {
      const len = s.kind === 'text' ? s.text.length : t.indexOf(']]', pos) + 2 - pos;
      if (s.kind === 'text') out += s.text;
      else {
        const inMath = mask[pos] === 1;
        const val = s.error || s.value === undefined ? null : nice(s.value);
        if (val === null) out += inMath ? `\\text{${(s.expr ?? '').replace(/[{}\\$]/g, '')}}` : `\`${s.expr}\``;
        else out += inMath ? val : `$${val}$`;
        if (s.mismatch) out += inMath ? '\\,{\\scriptsize ⚠}' : ' ⚠';
      }
      pos += len;
    }
    t = out;
  }
  // 3. display math in the middle of a line (e.g. inside a list item) is drawn at display size
  t = t.split('\n').map((ln) => (/^\s*\$\$[\s\S]*\$\$\s*$/.test(ln) && (ln.match(/\$\$/g) ?? []).length === 2 ? ln : ln.replace(/\$\$([^$\n]+?)\$\$/g, (_, x: string) => `$\\displaystyle ${x.trim()}$`))).join('\n');
  // 4. readable fractions in running text: \frac → \dfrac inside single-$ formulas
  t = t.replace(/(?<!\$)\$(?!\$)([^$\n]+?)\$(?!\$)/g, (whole, body: string) => (body.includes('\\frac') ? `$${body.replace(/\\frac(?=\s*\{)/g, '\\dfrac')}$` : whole));
  return t;
}
