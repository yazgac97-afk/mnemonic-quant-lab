/** Exhibits shown with a question: order books (one or more instruments) and small data tables. */
import type { ExhibitData } from '../../engines/math/types';
import { L, useLang, useT } from '../../i18n';

export function Exhibit({ ex }: { ex: ExhibitData }) {
  const t = useT();
  const lang = useLang();
  const f = (x: number, d: number) => x.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  if (ex.kind === 'table') {
    return (
      <div className="exhibit" style={{ overflowX: 'auto' }}>
        <table className="table small mono"><thead><tr>{ex.head.map((h, i) => <th key={i}>{t(h)}</th>)}</tr></thead>
          <tbody>{ex.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{typeof c === 'number' ? f(c, ex.decimals ?? 2) : t(c)}</td>)}</tr>)}</tbody></table>
      </div>
    );
  }
  return (
    <div className="exhibit books">
      {ex.books.map((b, k) => {
        const max = Math.max(1, ...b.bids.map((x) => x[1]), ...b.asks.map((x) => x[1]));
        const rows = Math.max(b.bids.length, b.asks.length);
        return (
          <div key={k} className="ob">
            {b.name && <div className="ob-name">{b.name}{b.note ? <span className="faint"> · {t(b.note)}</span> : null}</div>}
            <table className="ob-table mono">
              <thead><tr><th className="bid-txt">{t(L('Bid qty', 'Alış adet'))}</th><th className="bid-txt">{t(L('BID', 'ALIŞ'))}</th><th className="ask-txt">{t(L('ASK', 'SATIŞ'))}</th><th className="ask-txt">{t(L('Ask qty', 'Satış adet'))}</th></tr></thead>
              <tbody>{Array.from({ length: rows }, (_, i) => {
                const bd = b.bids[i], ak = b.asks[i];
                return (
                  <tr key={i}>
                    <td className="bid-qty" style={bd ? { ['--w' as string]: `${(bd[1] / max) * 100}%` } : undefined}>{bd ? bd[1].toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US') : ''}</td>
                    <td className="bid-px">{bd ? f(bd[0], b.decimals) : ''}</td>
                    <td className="ask-px">{ak ? f(ak[0], b.decimals) : ''}</td>
                    <td className="ask-qty" style={ak ? { ['--w' as string]: `${(ak[1] / max) * 100}%` } : undefined}>{ak ? ak[1].toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US') : ''}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        );
      })}
      {ex.note && <div className="small faint">{t(ex.note)}</div>}
    </div>
  );
}
