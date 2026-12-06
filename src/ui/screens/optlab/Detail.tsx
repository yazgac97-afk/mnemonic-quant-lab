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

/** Exact expiry analysis of a single-expiry instance, with symbolic formulas. */
export function ExpiryFacts({ inst }: { inst: Instance }) {
  const t = useT();
  if (isTimeSpread(inst.struct)) {
    const g = netGreeks(inst);
    return (
      <div className="small">
        <div>{t(L('Two expiries: the result at the first expiry depends on what the longer option is still worth, so breakevens and max profit need a pricing model (see the chart).', 'İki vade: ilk vadedeki sonuç uzun opsiyonun o anki değerine bağlıdır; başabaş ve maksimum kâr için fiyatlama modeli gerekir (grafiğe bakın).'))}</div>
        <div className="mono mt">{t(L('Net premium', 'Net prim'))} P = {inst.net.toFixed(2)} · Δ {g.delta.toFixed(3)} · Γ {g.gamma.toFixed(4)} · Θ/day {g.theta.toFixed(3)} · ν/pt {g.vega.toFixed(3)}</div>
      </div>
    );
  }
  const a = analyzeExpiry(inst);
  const g = netGreeks(inst);
  return (
    <div className="col gap-s small">
      <div>{t(L('Net premium per share (debit +, credit −)', 'Hisse başına net prim (borç +, alacak −)'))}: <b className="mono">P = {inst.net.toFixed(2)}</b></div>
      <div>{t(L('Maximum profit', 'Maksimum kâr'))}: <b className="mono">{f2(a.maxProfit.value)}</b> {a.maxProfit.expr && <Tex tex={`= ${linTex(a.maxProfit.expr)}`} />} <span className="muted">({a.maxProfit.at})</span></div>
      <div>{t(L('Maximum loss', 'Maksimum zarar'))}: <b className="mono">{f2(a.maxLoss.value)}</b> {a.maxLoss.expr && <Tex tex={`= ${linTex(a.maxLoss.expr)}`} />} <span className="muted">({a.maxLoss.at})</span></div>
      <div>{t(L('Breakeven(s)', 'Başabaş'))}: {a.breakevens.length ? a.breakevens.map((b, i) => <span key={i} className="mono">{i ? ' · ' : ''}{b.value.toFixed(2)} <Tex tex={`= ${linTex(b.expr)}`} /></span>) : <span className="muted">{t(L('none', 'yok'))}</span>}</div>
      <div>{t(L('Slopes of the expiry payoff, left → right', 'Vade getirisinin eğimleri, soldan sağa'))}: <span className="mono">{a.slopes.map((s) => (s > 0 ? `+${s}` : `${s}`)).join('  ')}</span></div>
      <div className="mono">{t(L('Now', 'Şimdi'))}: Δ {g.delta.toFixed(3)} · Γ {g.gamma.toFixed(4)} · Θ/{t(L('day', 'gün'))} {g.theta.toFixed(3)} · ν/{t(L('vol pt', 'vol puanı'))} {g.vega.toFixed(3)}</div>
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
      <div className="row between wrap">
        <button className="btn sm ghost" onClick={onBack}>← {t(L('All structures', 'Tüm yapılar'))}</button>
        <div className="row gap-s"><span className="tag">{t(L(...FAMILY_NAME[s.family]))}</span><span className="tag">{s.view}</span></div>
      </div>
      <div className="panel">
        <div className="panel-head"><h2>{s.name}</h2></div>
        {s.aka?.length ? <div className="small muted">aka {s.aka.join(', ')}</div> : null}
        {cohen && <div className="small mt">{cohen.profile}</div>}
        <ul className="small mt" style={{ margin: '6px 0 0 18px' }}>{legsText(s).map((x) => <li key={x}>{x}</li>)}</ul>
        <div className="row wrap gap-s mt">
          <button className="btn primary" onClick={() => setPractice('gen')}>{t(L('Practise this structure', 'Bu yapıyı çalış'))}</button>
          {bookInst && <button className="btn ghost" onClick={() => setPractice('book')}>{t(L('Drill the book example', 'Kitap örneğini çöz'))}</button>}
        </div>
      </div>
      <div className="row wrap gap-s">{tabs.map((x) => <button key={x.v} className={`btn sm ${tab === x.v ? 'primary' : 'ghost'}`} onClick={() => setTab(x.v)}>{x.label}</button>)}</div>

      {tab === 'overview' && (
        <div className="panel">
          <div className="row between wrap"><div className="small muted">{t(L('A random example (Black–Scholes premiums, rounded). Symbols: strikes A < B < C < D, stock S₀, net premium P (debit +).', 'Rastgele bir örnek (Black–Scholes primleri, yuvarlanmış). Semboller: kullanım A < B < C < D, hisse S₀, net prim P (borç +).'))}</div>
            <button className="btn sm ghost" onClick={() => setSeed(seed + 1)}>{t(L('New numbers', 'Yeni sayılar'))}</button></div>
          <div className="mono small mt">S₀ = {inst.S.toFixed(2)} · {inst.strikes.map((k, i) => `${STRIKE_LABELS[i]} = ${k}`).join(', ')}</div>
          <ul className="small mono" style={{ margin: '6px 0 6px 18px' }}>
            {inst.legs.map((l, i) => <li key={i}>{l.kind === 'stock' ? `${l.side > 0 ? 'long' : 'short'} stock @ ${inst.S.toFixed(2)}` : `${l.side > 0 ? '+' : '−'}${l.qty} ${l.kind} K=${l.K} (${l.days}d) @ ${l.premium.toFixed(2)}`}</li>)}
          </ul>
          <ExpiryFacts inst={inst} />
          <div className="mt"><PayoffChart inst={inst} controls={false} /></div>
        </div>
      )}
      {tab === 'charts' && (
        <div className="col">
          <div className="panel"><div className="panel-head"><h3>{t(L('P&L before and at expiry', 'Vade öncesi ve vadede K/Z'))}</h3><button className="btn sm ghost" onClick={() => setSeed(seed + 1)}>{t(L('New numbers', 'Yeni sayılar'))}</button></div><PayoffChart inst={inst} /></div>
          <div className="panel"><div className="panel-head"><h3>{t(L('How the Greeks act', 'Greekler nasıl davranır'))}</h3></div><GreekChart inst={inst} /></div>
        </div>
      )}
      {tab === 'cohen' && cohen && <div className="panel md-book"><Markdown text={cohen.md} /></div>}
      {tab === 'overby' && overby && <div className="panel md-book"><Markdown text={overby.md} /></div>}
      {tab === 'example' && ex && bookInst && (
        <div className="panel col">
          <div className="small">{ex.note}</div>
          <div className="small muted">{t(L('Every figure below is recomputed by the engine from the book’s inputs (per share; × 100 per contract).', 'Aşağıdaki her rakam motor tarafından kitabın girdilerinden yeniden hesaplanır (hisse başına; kontrat başına × 100).'))}</div>
          <ExpiryFacts inst={bookInst} />
          <PayoffChart inst={bookInst} />
        </div>
      )}
    </div>
  );
}
