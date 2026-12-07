/** Searchable options glossary (Cohen + Overby appendices), A–Z, with links into the structure catalog. */
import { useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { GLOSSARY } from '../../../data/books/options/glossary';
import { L, useT } from '../../../i18n';

const SRC = { C: 'Cohen', O: 'Overby', CO: 'Cohen · Overby' } as const;

export function Glossary({ onOpen }: { onOpen: (id: string) => void }) {
  const t = useT();
  const [q, setQ] = useState('');
  const sorted = useMemo(() => [...GLOSSARY].sort((a, b) => a.t.localeCompare(b.t, 'en', { sensitivity: 'base' })), []);
  const ql = q.trim().toLowerCase();
  const xs = ql ? sorted.filter((g) => `${g.t} ${(g.aka ?? []).join(' ')} ${g.d}`.toLowerCase().includes(ql)) : sorted;
  const letters = [...new Set(xs.map((g) => g.t[0].toUpperCase()))];
  return (
    <div className="col" style={{ gap: 10 }}>
      <input className="input" placeholder={t(L(`Search ${GLOSSARY.length} terms…`, `${GLOSSARY.length} terimde ara…`))} value={q} onChange={(e) => setQ(e.target.value)} />
      <p className="small faint" style={{ margin: 0 }}>{t(L('Every term from the glossaries of Cohen (Appendix B) and Overby (Appendix B), defined in our own words. Notes flag places where a glossary disagrees with its own chapters.', 'Cohen (Ek B) ve Overby (Ek B) sözlüklerindeki tüm terimler, kendi cümlelerimizle. Notlar, sözlüğün kitabın kendi bölümleriyle çeliştiği yerleri gösterir.'))}</p>
      {letters.map((ch) => (
        <section key={ch} className="col" style={{ gap: 0 }}>
          <div className="sec-head"><h3>{ch}</h3></div>
          <div className="gl-list">
            {xs.filter((g) => g.t[0].toUpperCase() === ch).map((g) => (
              <div key={g.t} className="gl-item">
                <div className="gl-t">{g.t}{g.aka?.length ? <span className="faint small"> · {g.aka.join(', ')}</span> : null}</div>
                <div className="gl-d">{g.d}</div>
                {g.note && <div className="gl-note small">{t(L('Book note', 'Kitap notu'))}: {g.note}</div>}
                <div className="gl-meta">
                  <span className="faint small">{SRC[g.src]}</span>
                  {g.see && <button className="btn sm ghost" onClick={() => onOpen(g.see!)}>{t(L('Open structure', 'Yapıyı aç'))} <ChevronRight size={14} /></button>}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
      {!xs.length && <div className="empty">{t(L('No term matches.', 'Eşleşen terim yok.'))}</div>}
    </div>
  );
}
