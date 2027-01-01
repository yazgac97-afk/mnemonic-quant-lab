/**
 * Fraction table to memorise (1 Jan 2027), in Synapse (Quick Math) and Alea (Arithmetic module): every fraction with
 * its exact decimal (the repeating part overlined, found by long division), grouped by denominator; the properties
 * and tricks that make the table easy to hold; "Add to my cards" (spaced repetition in Today); and a drill button.
 */
import { useMemo, useState } from 'react';
import { Check, Divide, Layers, Play } from 'lucide-react';
import { setState, useAppState } from '../../core/store';
import { decTex, decTexShort, decText, FRACTION_FACTS } from '../../core/numfacts';
import { FRACTION_TRICKS } from '../../data/fractionTricks';
import { L, Lf, useLang, useT } from '../../i18n';
import { Markdown } from './Markdown';

export function fractionCards(lang: 'en' | 'tr') {
  return FRACTION_FACTS.map(({ n, d }) => ({
    id: `uc-frac-${n}-${d}-${lang}`,
    front: `$\\dfrac{${n}}{${d}} = \\;?$`,
    back: `$${decTex(n, d)}$ — ${decText(n, d)} (${lang === 'tr' ? '%' : ''}${+(100 * n / d).toFixed(2)}${lang === 'tr' ? '' : '%'})`,
    lesson: lang === 'tr' ? 'Kesir ezberi' : 'Fraction table',
  }));
}

export function FractionFacts({ onDrill }: { onDrill?: () => void }) {
  const t = useT();
  const lang = useLang();
  const [open, setOpen] = useState<'table' | 'tricks'>('table');
  const groups = useMemo(() => {
    const m = new Map<number, { n: number; d: number }[]>();
    for (const f of FRACTION_FACTS) { if (!m.has(f.d)) m.set(f.d, []); m.get(f.d)!.push(f); }
    return [...m.entries()];
  }, []);
  const cards = useMemo(() => fractionCards(lang), [lang]);
  const have = useAppState((s) => (s.userCards ?? []).filter((c) => c.id.startsWith('uc-frac-') && c.id.endsWith(`-${lang}`)).length);
  const all = have >= cards.length;
  const add = () => setState((s) => {
    const now = Date.now();
    const known = new Set((s.userCards ?? []).map((c) => c.id));
    s.userCards = [...(s.userCards ?? []), ...cards.filter((c) => !known.has(c.id)).map((c) => ({ ...c, createdAt: now, source: 'user' as const }))];
  }, { durable: true });
  return (
    <section className="panel frac-facts">
      <div className="ff-head">
        <h3><Divide size={16} /> {t(L('Fraction table — memorise the decimals', 'Kesir ezberi — ondalık karşılıkları'))}</h3>
        <div className="ff-acts">
          <button className={`chip${open === 'table' ? ' on' : ''}`} onClick={() => setOpen('table')}>{t(L('Table', 'Tablo'))}</button>
          <button className={`chip${open === 'tricks' ? ' on' : ''}`} onClick={() => setOpen('tricks')}>{t(L('Properties & tricks', 'Özellikler ve trickler'))}</button>
        </div>
      </div>
      {open === 'table' ? (
        <div className="ff-grid">
          {groups.map(([d, fs]) => (
            <div key={d} className="ff-col">
              <div className="ff-d">/{d}</div>
              {fs.map(({ n }) => <div key={n} className="ff-row"><span className="ff-f">{n}/{d}</span><Markdown className="ff-v" text={`$${decTexShort(n, d)}$`} /></div>)}
            </div>
          ))}
        </div>
      ) : (
        <ol className="ff-tricks">
          {FRACTION_TRICKS.map((x, i) => <li key={i}><b>{x.title[lang]}</b><Markdown text={x.body[lang]} /></li>)}
        </ol>
      )}
      <div className="ff-foot">
        {onDrill && <button className="btn primary sm" onClick={onDrill}><Play size={13} /> {t(Lf('Drill the table ({0} fractions)', 'Tabloyu çalış ({0} kesir)', FRACTION_FACTS.length))}</button>}
        <button className="btn sm" onClick={add} disabled={all}>{all ? <Check size={13} /> : <Layers size={13} />} {all ? t(Lf('{0} cards in My cards', 'Kartlarım’da {0} kart', cards.length)) : t(Lf('Add to my cards ({0})', 'Kartlarıma ekle ({0})', cards.length - have))}</button>
        <span className="small muted">{t(L('A line over digits means they repeat forever (1/6 = 0.1666…).', 'Rakamların üstündeki çizgi, o rakamların sonsuza kadar tekrar ettiğini gösterir (1/6 = 0.1666…).'))}</span>
      </div>
    </section>
  );
}
