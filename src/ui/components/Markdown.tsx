/**
 * Minimal, safe Markdown renderer (no raw HTML): headings, paragraphs, bullet and numbered lists,
 * tables, block quotes, **bold**, *italic*, `code`, inline $LaTeX$ and $$display LaTeX$$.
 */
import { Fragment, type ReactNode } from 'react';
import { Tex } from './kit';

function inline(text: string, key = ''): ReactNode[] {
  const out: ReactNode[] = [];
  // tokens: $$…$$, $…$, **…**, *…*, `…`
  const re = /(\$\$[^$]+\$\$|\$[^$\n]+\$|\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(<Fragment key={`${key}t${i++}`}>{text.slice(last, m.index)}</Fragment>);
    const t = m[0];
    if (t.startsWith('$$')) out.push(<Tex key={`${key}m${i++}`} tex={t.slice(2, -2)} />);
    else if (t.startsWith('$')) out.push(<Tex key={`${key}m${i++}`} tex={t.slice(1, -1)} />);
    else if (t.startsWith('**')) out.push(<strong key={`${key}b${i++}`}>{inline(t.slice(2, -2), `${key}b${i}`)}</strong>);
    else if (t.startsWith('`')) out.push(<code key={`${key}c${i++}`}>{t.slice(1, -1)}</code>);
    else out.push(<em key={`${key}e${i++}`}>{inline(t.slice(1, -1), `${key}e${i}`)}</em>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(<Fragment key={`${key}t${i++}`}>{text.slice(last)}</Fragment>);
  return out;
}

export function Markdown({ text, className }: { text: string; className?: string }) {
  const lines = text.replace(/\r/g, '').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0, k = 0;
  while (i < lines.length) {
    const ln = lines[i];
    if (!ln.trim()) { i++; continue; }
    // display math block
    if (ln.trim().startsWith('$$') && !ln.trim().slice(2).includes('$$')) {
      const buf: string[] = []; i++;
      while (i < lines.length && !lines[i].trim().startsWith('$$')) buf.push(lines[i++]);
      i++;
      blocks.push(<div key={k++} className="md-math"><Tex tex={buf.join('\n')} /></div>);
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(ln);
    if (h) { const lvl = h[1].length; const Tag = (['h2', 'h3', 'h4', 'h5'] as const)[lvl - 1]; blocks.push(<Tag key={k++}>{inline(h[2], `h${k}`)}</Tag>); i++; continue; }
    if (/^\s*\|.*\|\s*$/.test(ln)) {
      const rows: string[][] = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) { rows.push(lines[i].trim().slice(1, -1).split('|').map((c) => c.trim())); i++; }
      const head = rows[0], body = rows.slice(rows[1] && rows[1].every((c) => /^:?-+:?$/.test(c)) ? 2 : 1);
      blocks.push(
        <div key={k++} className="md-table-wrap"><table className="t data">
          <thead><tr>{head.map((c, j) => <th key={j}>{inline(c, `th${k}${j}`)}</th>)}</tr></thead>
          <tbody>{body.map((r, ri) => <tr key={ri}>{r.map((c, j) => <td key={j}>{inline(c, `td${k}${ri}${j}`)}</td>)}</tr>)}</tbody>
        </table></div>,
      );
      continue;
    }
    if (/^\s*[-•*]\s+/.test(ln)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-•*]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-•*]\s+/, '')); i++; }
      blocks.push(<ul key={k++}>{items.map((t, j) => <li key={j}>{inline(t, `li${k}${j}`)}</li>)}</ul>);
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(ln)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+[.)]\s+/, '')); i++; }
      blocks.push(<ol key={k++}>{items.map((t, j) => <li key={j}>{inline(t, `ol${k}${j}`)}</li>)}</ol>);
      continue;
    }
    if (/^>\s?/.test(ln)) {
      const buf: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      blocks.push(<blockquote key={k++} className="md-quote">{inline(buf.join(' '), `q${k}`)}</blockquote>);
      continue;
    }
    const buf: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\s*[-•*]\s+|\s*\d+[.)]\s+|\s*\||>)/.test(lines[i]) && !lines[i].trim().startsWith('$$')) buf.push(lines[i++]);
    blocks.push(<p key={k++}>{inline(buf.join(' '), `p${k}`)}</p>);
  }
  return <div className={`md ${className ?? ''}`}>{blocks}</div>;
}
