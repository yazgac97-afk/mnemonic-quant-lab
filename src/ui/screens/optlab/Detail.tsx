/** One option structure: legs, exact expiry formulas, payoff & greek charts, both books' notes, book example, practice. */
import { useMemo, useState } from 'react';
import { L, useT } from '../../../i18n';
import { Markdown } from '../../components/Markdown';
import { Tex } from '../../components/kit';
import { STRUCT_BY_ID, FAMILY_NAME, isTimeSpread, type StructDef } from '../../../engines/optstruct/catalog';
import { analyzeExpiry, bookInstance, linTex, makeInstance, netGreeks, STRIKE_LABELS, type Instance } from '../../../engines/optstruct/analyze';
import { genOQ, STRUCT_QTYPES, type QType } from '../../../engines/optstruct/questions';
import { COHEN_NOTES } from '../../../data/books/options/cohen';
import { OVERBY_NOTES } from '../../../data/books/options/overby';
import type { BookExample } from '../../../data/books/options/types';
import { GreekChart, PayoffChart } from './charts';
import { Runner } from './Runner';

type Tab = 'overview' | 'charts' | 'cohen' | 'overby' | 'example';

export function legsText(s: StructDef) {
  return s.legs.map((l) => l.kind === 'stock'
    ? `${l.side > 0 ? 'Long' : 'Short'} ${l.qty * 100} shares`
    : `${l.side > 0 ? 'Buy' : 'Sell'} ${l.qty} ${l.far ? 'longer-dated ' : ''}${l.kind}${l.qty > 1 ? 's' : ''} at ${STRIKE_LABELS[l.k!]}`);
}

export function instFromExample(id: string, ex: BookExample): Instance {
  return bookInstance(id, ex.S, ex.K, ex.prem, { days: ex.days, farDays: ex.farDays });
}

const f2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : x > 0 ? '+∞' : '−∞');

/** Legs of an instance as a compact table (side chip, qty, type, strike, premium). */
export function LegsTable({ inst }: { inst: Instance }) {
  const t = useT();
  return (
    <table className="legs"><tbody>
      {inst.legs.map((l, i) => (
        <tr key={i}>
          <td><span className={`side ${l.side > 0 ? 'buy' : 'sell'}`}>{l.side > 0 ? t(L('BUY', 'AL')) : t(L('SELL', 'SAT'))}</span></td>
          <td>{l.kind === 'stock' ? t(L('stock', 'hisse')) : `${l.qty} × ${l.kind}`}</td>
          <td className="n">{l.kind === 'stock' ? '' : `K ${l.K}`}</td>
          <td className="n muted">{l.kind === 'stock' ? '' : `${l.days}${t(L('d', 'g'))}`}</td>
          <td className="n">@ {l.kind === 'stock' ? inst.S.toFixed(2) : l.premium.toFixed(2)}</td>
        </tr>
      ))}
    </tbody></table>
  );
}

/** Exact expiry analysis of a single-expiry instance, with symbolic formulas, as fact cards. */
export function ExpiryFacts({ inst }: { inst: Instance }) {
  const t = useT();
  const g = netGreeks(inst);
  const greeks = (
    <div className="greeks">
      <div><div className="k">Δ</div><div className="v">{g.delta.toFixed(3)}</div></div>
      <div><div className="k">Γ</div><div className="v">{g.gamma.toFixed(4)}</div></div>
      <div><div className="k">Θ/{t(L('day', 'gün'))}</div><div className="v">{g.theta.toFixed(3)}</div></div>
      <div><div className="k">ν/pt</div><div className="v">{g.vega.toFixed(3)}</div></div>
    </div>
  );
  if (isTimeSpread(inst.struct)) {
    return (
      <div className="col gap-s">
        <div className="facts"><div className="fact"><div className="k">{t(L('Net premium P', 'Net prim P'))}</div><div className="v">{inst.net.toFixed(2)}</div><div className="f">{inst.net > 0 ? t(L('debit', 'borç')) : t(L('credit', 'alacak'))}</div></div></div>
        <div className="small muted">{t(L('Two expiries: the result at the first expiry depends on what the longer option is still worth, so breakevens and max profit need a pricing model (see the chart).', 'İki vade: ilk vadedeki sonuç uzun opsiyonun o anki değerine bağlıdır; başabaş ve maksimum kâr için fiyatlama modeli gerekir (grafiğe bakın).'))}</div>
        {greeks}
      </div>
    );
  }
  const a = analyzeExpiry(inst);
  return (
    <div className="col gap-s">
      <div className="facts">
        <div className="fact"><div className="k">{t(L('Net premium P', 'Net prim P'))}</div><div className="v">{inst.net.toFixed(2)}</div><div className="f">{inst.net > 0 ? t(L('debit (you pay)', 'borç (ödersiniz)')) : t(L('credit (you receive)', 'alacak (alırsınız)'))}</div></div>
        <div className="fact good"><div className="k">{t(L('Max profit', 'Maks. kâr'))}</div><div className="v">{f2(a.maxProfit.value)}</div><div className="f">{a.maxProfit.expr && <Tex tex={linTex(a.maxProfit.expr)} />} <span className="muted">{a.maxProfit.at}</span></div></div>
        <div className="fact bad"><div className="k">{t(L('Max loss', 'Maks. zarar'))}</div><div className="v">{f2(a.maxLoss.value)}</div><div className="f">{a.maxLoss.expr && <Tex tex={linTex(a.maxLoss.expr)} />} <span className="muted">{a.maxLoss.at}</span></div></div>
        <div className="fact"><div className="k">{t(L('Breakeven(s)', 'Başabaş'))}</div><div className="v">{a.breakevens.length ? a.breakevens.map((b) => b.value.toFixed(2)).join(' · ') : '—'}</div><div className="f">{a.breakevens.map((b, i) => <span key={i}>{i ? ' · ' : ''}<Tex tex={linTex(b.expr)} /></span>)}</div></div>
      </div>
      {greeks}
      <div className="small muted">{t(L('Payoff slopes, left → right', 'Getiri eğimleri, soldan sağa'))}: <span className="mono">{a.slopes.map((x) => (x > 0 ? `+${x}` : `${x}`)).join('  ')}</span></div>
    </div>
  );
}

export function Detail({ id, onBack }: { id: string; onBack: () => void }) {
  const t = useT();
  const s = STRUCT_BY_ID[id];
  const cohen = COHEN_NOTES[id];
  const overby = OVERBY_NOTES[id];
  const [tab, setTab] = useState<Tab>('overview');
  const [seed, setSeed] = useState(() => (Date.now() % 1e6) + 7);
  const [practice, setPractice] = useState<null | 'gen' | 'book'>(null);
  const inst = useMemo(() => makeInstance(id, seed, { round: 0.05 }), [id, seed]);
  const ex = cohen?.ex ?? overby?.ex;
  const bookInst = useMemo(() => (ex ? instFromExample(id, ex) : null), [id, ex]);

  const types: QType[] = isTimeSpread(s) ? ['net', 'contract-cost', 'greek-sign', 'net-delta', 'delta-gamma', 'theta-day', 'vega-point', 'identify-legs'] : STRUCT_QTYPES;
  const bookTypes: QType[] = isTimeSpread(s) ? ['net', 'contract-cost'] : ['net', 'contract-cost', 'max-profit', 'max-loss', 'breakeven', 'pnl-at'];
  const makeGen = useMemo(() => { const base = Date.now() % 1e7; return (i: number) => genOQ(types[(i + base) % types.length], base + i * 7919, 1 + (i % 5), id); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const makeBook = useMemo(() => { const base = Date.now() % 1e7; return (i: number) => genOQ(bookTypes[i % bookTypes.length], base + i * 104729, 3, id, bookInst ?? undefined); }, [id, bookInst]); // eslint-disable-line react-hooks/exhaustive-deps

  if (practice === 'gen') return <Runner title={`${s.name} — ${t(L('practice', 'alıştırma'))}`} make={makeGen} game={`struct:${id}`} onExit={() => setPractice(null)} />;
  if (practice === 'book' && bookInst) return <Runner title={`${s.name} — ${t(L('book example drill', 'kitap örneği alıştırması'))}`} make={makeBook} count={bookTypes.length} game={`book:${id}`} onExit={() => setPractice(null)} />;

  const tabs: { v: Tab; label: string }[] = [
    { v: 'overview', label: t(L('Overview', 'Genel')) },
    { v: 'charts', label: t(L('Payoff & Greeks', 'Getiri ve Greekler')) },
    ...(cohen ? [{ v: 'cohen' as Tab, label: `Cohen ${s.cohen}` }] : []),
    ...(overby ? [{ v: 'overby' as Tab, label: `Overby #${s.overby}` }] : []),
    ...(ex ? [{ v: 'example' as Tab, label: t(L('Book example', 'Kitap örneği')) }] : []),
  ];
  return (
    <div className="col fade-in">
      <div className="q-top">
        <button className="btn sm ghost" onClick={onBack}>← {t(L('Structures', 'Yapılar'))}</button>
        <span className="grow" />
        <span className="pill">{t(L(...FAMILY_NAME[s.family]))}</span>
        <span className={`pill ${/bull/.test(s.view) ? 'bull' : /bear/.test(s.view) ? 'bear' : ''}`}>{s.view}</span>
      </div>
      <div className="panel tight col" style={{ gap: 6 }}>
        <h2 style={{ margin: 0 }}>{s.name}</h2>
        {s.aka?.length ? <div className="small muted">aka {s.aka.join(', ')}</div> : null}
        {cohen && <div className="small muted">{cohen.profile}</div>}
        <div className="small">{legsText(s).join(' · ')}</div>
        <div className="row gap-s" style={{ marginTop: 4 }}>
          <button className="btn primary" style={{ flex: 1 }} onClick={() => setPractice('gen')}>{t(L('Practise', 'Çalış'))}</button>
          {bookInst && <button className="btn ghost" style={{ flex: 1 }} onClick={() => setPractice('book')}>{t(L('Book example drill', 'Kitap örneği'))}</button>}
        </div>
      </div>
      <div className="tabbar sticky">{tabs.map((x) => <button key={x.v} className={tab === x.v ? 'on' : ''} onClick={() => setTab(x.v)}>{x.label}</button>)}</div>

      {tab === 'overview' && (
        <div className="panel col" style={{ gap: 10 }}>
          <div className="row between" style={{ gap: 8 }}>
            <div className="small"><span className="muted">{t(L('Example', 'Örnek'))}:</span> <span className="mono">S₀ {inst.S.toFixed(2)} · {inst.strikes.map((k, i) => `${STRIKE_LABELS[i]} ${k}`).join(' · ')}</span></div>
            <button className="btn sm ghost" onClick={() => setSeed(seed + 1)}>↻ {t(L('New', 'Yeni'))}</button>
          </div>
          <LegsTable inst={inst} />
          <ExpiryFacts inst={inst} />
          <PayoffChart inst={inst} controls={false} />
          <div className="small muted">{t(L('Premiums are Black–Scholes values, rounded. P = net premium per share (debit +, credit −); A < B < C < D are the strikes.', 'Primler Black–Scholes değerleridir, yuvarlanmıştır. P = hisse başına net prim (borç +, alacak −); A < B < C < D kullanım fiyatlarıdır.'))}</div>
        </div>
      )}
      {tab === 'charts' && (
        <div className="col">
          <div className="panel col" style={{ gap: 8 }}><div className="row between"><strong>{t(L('P&L before and at expiry', 'Vade öncesi ve vadede K/Z'))}</strong><button className="btn sm ghost" onClick={() => setSeed(seed + 1)}>↻ {t(L('New', 'Yeni'))}</button></div><PayoffChart inst={inst} /></div>
          <div className="panel col" style={{ gap: 8 }}><strong>{t(L('How the Greeks act', 'Greekler nasıl davranır'))}</strong><GreekChart inst={inst} /></div>
        </div>
      )}
      {tab === 'cohen' && cohen && <div className="panel md-book"><Markdown text={cohen.md} /></div>}
      {tab === 'overby' && overby && <div className="panel md-book"><Markdown text={overby.md} /></div>}
      {tab === 'example' && ex && bookInst && (
        <div className="panel col" style={{ gap: 10 }}>
          <div className="small">{ex.note}</div>
          <LegsTable inst={bookInst} />
          <ExpiryFacts inst={bookInst} />
          <div className="small muted">{t(L('Every figure is recomputed by the engine from the book’s inputs (per share; × 100 per contract).', 'Her rakam motor tarafından kitabın girdilerinden yeniden hesaplanır (hisse başına; kontrat başına × 100).'))}</div>
          <PayoffChart inst={bookInst} />
        </div>
      )}
    </div>
  );
}
