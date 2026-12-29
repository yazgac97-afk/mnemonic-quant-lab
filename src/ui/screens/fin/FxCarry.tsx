import { useState } from 'react';
import { L, Lf, useT } from '../../../i18n';
import { useAppState } from '../../../core/store';
import { daysBetween } from '../../../engines/fin/core';
import { carryPnL, cipForward, cipForwardContinuous, crossChain, crossCommonQuote, forwardPoints, impliedQuoteFunding, impliedQuoteYield, invert, pipValue } from '../../../engines/fin/fx';
import { bridges } from '../../../engines/fin/bridge';
import { Rng } from '../../../core/rng';
import type { ScreenProps } from '../../routes';
import { ModuleHeader } from '../../components/visual';
import { BarChart } from '../../components/charts';
import { BridgePanel, Choice, ConventionBar, DateField, ErrorNote, Fields, KV, NumField, Section, SourceBadge, useCalc, useFmt } from '../../components/fin';

type Tab = 'cip' | 'implied' | 'carry' | 'cross';
const TABS: { id: Tab; label: L }[] = [
  { id: 'cip', label: L('Forward & CIP', 'Forward ve KFP') },
  { id: 'implied', label: L('USD/TRY implied funding', 'USD/TRY zımni fonlama') },
  { id: 'carry', label: L('Carry simulator', 'Taşıma simülatörü') },
  { id: 'cross', label: L('Crosses, inversion, pips', 'Çapraz, ters çevirme, pip') },
];

export default function FxCarry({ sub }: ScreenProps) {
  const t = useT();
  const [tab, setTab] = useState<Tab>((TABS.some((x) => x.id === sub) ? sub : 'cip') as Tab);
  return (
    <div className="col fade-in">
      <ModuleHeader id="fxcarry" />
      <div className="seg" role="tablist">{TABS.map((x) => <button key={x.id} role="tab" aria-selected={tab === x.id} className={tab === x.id ? 'on' : ''} onClick={() => setTab(x.id)}>{t(x.label)}</button>)}</div>
      {tab === 'cip' && <Cip />}
      {tab === 'implied' && <Implied />}
      {tab === 'carry' && <Carry />}
      {tab === 'cross' && <Cross />}
    </div>
  );
}

function Cip() {
  const t = useT(); const f = useFmt();
  const [S, setS] = useState(34.2);
  const [rq, setRq] = useState(42);
  const [rb, setRb] = useState(4.5);
  const [d, setD] = useState(92);
  const [Bq, setBq] = useState(365);
  const [Bb, setBb] = useState(360);
  const [pip, setPip] = useState(10000);
  const [mkt, setMkt] = useState(37.6);
  const r = useCalc(() => {
    const F = cipForward({ spot: S, rQuote: rq / 100, rBase: rb / 100, days: d, basisQuote: Bq, basisBase: Bb });
    const rqc = Math.log1p((rq / 100) * (d / Bq)) / (d / 365), rbc = Math.log1p((rb / 100) * (d / Bb)) / (d / 365);
    return { F, pts: forwardPoints(S, F, pip), Fc: cipForwardContinuous(S, rqc, rbc, d / 365), impl: impliedQuoteYield(S, mkt, rb / 100, d, Bq, Bb) };
  }, [S, rq, rb, d, Bq, Bb, pip, mkt]);
  return (
    <>
      <ConventionBar items={[L('BASE/QUOTE = QUOTE per 1 BASE', 'BASE/QUOTE = 1 BASE başına QUOTE'), `QUOTE ACT/${Bq}`, `BASE ACT/${Bb}`, L('simple money-market rates', 'basit para piyasası oranları')]} />
      <div className="grid g2">
        <Section title={L('Covered interest parity', 'Korunmalı faiz paritesi')} right={<SourceBadge kind="manual" />}>
          <Fields>
            <NumField label={L('Spot (QUOTE per BASE)', 'Spot (BASE başına QUOTE)')} value={S} onChange={setS} min={0} />
            <NumField label={L('Quote-currency rate', 'Kote para faizi')} value={rq} onChange={setRq} unit="%" />
            <NumField label={L('Base-currency rate', 'Baz para faizi')} value={rb} onChange={setRb} unit="%" />
            <NumField label={L('Days (settlement → maturity)', 'Gün (takas → vade)')} value={d} onChange={setD} unit="days" min={1} />
            <Choice label={L('Quote day basis', 'Kote gün bazı')} value={Bq} onChange={setBq} options={[{ v: 365, label: 'ACT/365' }, { v: 360, label: 'ACT/360' }]} />
            <Choice label={L('Base day basis', 'Baz gün bazı')} value={Bb} onChange={setBb} options={[{ v: 360, label: 'ACT/360' }, { v: 365, label: 'ACT/365' }]} />
            <NumField label={L('Points multiplier', 'Puan çarpanı')} value={pip} onChange={setPip} min={1} hint={L('10 000 for 4-decimal pairs', '4 haneli pariteler için 10 000')} />
          </Fields>
          <ErrorNote err={r.err} />
          {r.v && <KV rows={[
            [t(L('Outright forward (simple rates)', 'Outright forward (basit oranlar)')), f.num(r.v.F, 4)],
            [t(L('Forward points', 'Forward puanları')), f.num(r.v.pts, 1)],
            [t(L('Same tenor with continuous rates', 'Aynı vade, sürekli oranlarla')), f.num(r.v.Fc, 4), t(L('Rates converted to continuous first: same forward, different rate numbers.', 'Oranlar önce sürekliye çevrildi: aynı forward, farklı oran sayıları.'))],
          ]} />}
          <BridgePanel b={bridges.cipForward(S, rq / 100, rb / 100, d, Bq, Bb)} />
        </Section>
        <Section title={L('Implied quote-currency yield from a forward', 'Forward’dan zımni kote para getirisi')}>
          <NumField label={L('Market forward (mid)', 'Piyasa forward’ı (orta)')} value={mkt} onChange={setMkt} min={0} />
          {r.v && <KV rows={[[t(L('Implied simple yield', 'Zımni basit getiri')), f.pct(r.v.impl, 4), t(L('Mid-to-mid diagnostic: not an executable rate — see the implied-funding tab for bid/ask.', 'Ortadan ortaya teşhis: işlem yapılabilir oran değildir — alış/satış için zımni fonlama sekmesine bakın.'))]]} />}
          <BridgePanel b={bridges.impliedQuoteYield(S, mkt, rb / 100, d, Bq, Bb)} />
        </Section>
      </div>
    </>
  );
}

function Implied() {
  const t = useT(); const f = useFmt();
  const [val, setVal] = useState(() => new Date().toISOString().slice(0, 10));
  const [settle, setSettle] = useState(() => new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10));
  const [mat, setMat] = useState(() => new Date(Date.now() + 94 * 864e5).toISOString().slice(0, 10));
  const [sb, setSb] = useState(34.2); const [sa, setSa] = useState(34.22);
  const [fb, setFb] = useState(37.55); const [fa, setFa] = useState(37.65);
  const [ub, setUb] = useState(4.3); const [ua, setUa] = useState(4.7);
  const [Bq, setBq] = useState(365); const [Bb, setBb] = useState(360);
  const days = useCalc(() => daysBetween(settle, mat), [settle, mat]);
  const r = useCalc(() => impliedQuoteFunding({ spot: { bid: sb, ask: sa }, fwd: { bid: fb, ask: fa }, rBaseBid: ub / 100, rBaseAsk: ua / 100, days: days.v ?? 0, basisQuote: Bq, basisBase: Bb }), [sb, sa, fb, fa, ub, ua, days.v, Bq, Bb]);
  const row = (label: L, x: NonNullable<typeof r.v>['lend'], kind: string) => (
    <tr className={kind}>
      <td>{t(label)}</td>
      <td className="small">{t(x.legs.spot === 'buy' ? L('buy USD spot', 'USD spot al') : L('sell USD spot', 'USD spot sat'))} @ <span className="mono">{f.num(x.legs.spotPx, 4)}</span><br />{t(x.legs.fwd === 'buy' ? L('buy USD fwd', 'USD forward al') : L('sell USD fwd', 'USD forward sat'))} @ <span className="mono">{f.num(x.legs.fwdPx, 4)}</span><br />USD {f.pct(x.legs.baseRate, 2)}</td>
      <td className="num mono">{f.pct(x.holdingReturn, 4)}</td>
      <td className="num mono">{f.pct(x.rates.simple, 3)}</td>
      <td className="num mono">{f.pct(x.rates.effective, 3)}</td>
      <td className="num mono">{f.pct(x.rates.continuous, 3)}</td>
    </tr>
  );
  return (
    <>
      <ConventionBar items={['USD/TRY = TRY per 1 USD', `TRY ACT/${Bq}`, `USD ACT/${Bb}`, Lf('{0} days settlement → maturity', '{0} gün takas → vade', days.v ?? '—')]} />
      <Section title={L('Inputs', 'Girdiler')} right={<SourceBadge kind="manual" />}>
        <Fields>
          <DateField label={L('Valuation', 'Değerleme')} value={val} onChange={setVal} />
          <DateField label={L('Spot settlement', 'Spot takas')} value={settle} onChange={setSettle} />
          <DateField label={L('Maturity', 'Vade')} value={mat} onChange={setMat} />
          <NumField label={L('Spot bid', 'Spot alış')} value={sb} onChange={setSb} min={0} />
          <NumField label={L('Spot ask', 'Spot satış')} value={sa} onChange={setSa} min={0} />
          <NumField label={L('Forward bid (outright)', 'Forward alış (outright)')} value={fb} onChange={setFb} min={0} />
          <NumField label={L('Forward ask (outright)', 'Forward satış (outright)')} value={fa} onChange={setFa} min={0} />
          <NumField label={L('USD deposit rate (you earn)', 'USD mevduat oranı (alırsınız)')} value={ub} onChange={setUb} unit="%" />
          <NumField label={L('USD borrowing rate (you pay)', 'USD borçlanma oranı (ödersiniz)')} value={ua} onChange={setUa} unit="%" />
          <Choice label={L('TRY day basis', 'TRY gün bazı')} value={Bq} onChange={setBq} options={[{ v: 365, label: 'ACT/365' }, { v: 360, label: 'ACT/360' }]} />
          <Choice label={L('USD day basis', 'USD gün bazı')} value={Bb} onChange={setBb} options={[{ v: 360, label: 'ACT/360' }, { v: 365, label: 'ACT/365' }]} />
        </Fields>
        <ErrorNote err={days.err ?? r.err} />
      </Section>
      {r.v && (
        <Section title={L('Implied TRY rates', 'Zımni TRY oranları')}>
          <table className="t data">
            <thead><tr><th></th><th>{t(L('Legs', 'Bacaklar'))}</th><th className="num">R</th><th className="num">{t(L('Simple', 'Basit'))}</th><th className="num">{t(L('Effective', 'Efektif'))}</th><th className="num">{t(L('Continuous', 'Sürekli'))}</th></tr></thead>
            <tbody>
              {row(L('Executable: LEND TRY (receive the rate)', 'İşlem yapılabilir: TRY BORÇ VER (oranı alırsınız)'), r.v.lend, 'exec')}
              {row(L('Executable: BORROW TRY (pay the rate)', 'İşlem yapılabilir: TRY BORÇLAN (oranı ödersiniz)'), r.v.borrow, 'exec')}
              {row(L('Mid (estimate)', 'Orta (tahmin)'), r.v.mid, '')}
              {row(L('Same-side bid/bid (diagnostic only)', 'Aynı taraf alış/alış (yalnız teşhis)'), r.v.sameSideBid, 'diag')}
              {row(L('Same-side ask/ask (diagnostic only)', 'Aynı taraf satış/satış (yalnız teşhis)'), r.v.sameSideAsk, 'diag')}
            </tbody>
          </table>
          <KV rows={[
            [t(L('Forward points bid / ask', 'Forward puanı alış / satış')), `${f.num(r.v.pointsBid, 4)} / ${f.num(r.v.pointsAsk, 4)}`],
            [t(L('Forward premium (mid)', 'Forward primi (orta)')), f.pct(r.v.premium, 4)],
            [t(L('Two-way implied TRY (simple)', 'Çift yönlü zımni TRY (basit)')), `${f.pct(r.v.lend.rates.simple, 3)} / ${f.pct(r.v.borrow.rates.simple, 3)}`, t(L('Lend side / borrow side through the FX swap.', 'FX swap üzerinden borç verme / borçlanma tarafı.'))],
          ]} />
          <p className="small faint">{t(L('Executable rows cross the spread on both legs and use the USD rate on the side you actually transact. Same-side rows are useful for comparing quotes but are not achievable funding rates.', 'İşlem yapılabilir satırlar iki bacakta da spread’i geçer ve fiilen işlem yaptığınız taraftaki USD oranını kullanır. Aynı taraf satırları kotasyon karşılaştırmak için yararlıdır ama ulaşılabilir fonlama oranı değildir.'))}</p>
        </Section>
      )}
    </>
  );
}

function Carry() {
  const t = useT(); const f = useFmt();
  const ccy = useAppState((s) => s.settings.fin.currency);
  const [A, setA] = useState(1_000_000);
  const [S0, setS0] = useState(34.2); const [ST, setST] = useState(36.5);
  const [ri, setRi] = useState(42); const [rf, setRf] = useState(5);
  const [d, setD] = useState(92);
  const [h0on, setH0on] = useState(false); const [h0, setH0] = useState(100); const [F0, setF0] = useState(37.66);
  const [h1on, setH1on] = useState(false); const [h1, setH1] = useState(50); const [F1, setF1] = useState(36.8); const [day1, setDay1] = useState(30);
  const [cost, setCost] = useState(3);
  const [simulated, setSimulated] = useState(false);
  const r = useCalc(() => carryPnL({ amount: A, spot0: S0, spotT: ST, rInvest: ri / 100, rFund: rf / 100, days: d, basisInvest: 365, basisFund: 360, hedge0: h0on ? { ratio: h0 / 100, fwd: F0 } : null, hedge1: h1on ? { ratio: h1 / 100, fwd: F1, atDay: day1 } : null, costBp: cost }), [A, S0, ST, ri, rf, d, h0on, h0, F0, h1on, h1, F1, day1, cost]);
  const names: Record<string, L> = { fx: L('FX movement', 'Kur hareketi'), interest: L('TRY interest earned', 'TRY faiz geliri'), financing: L('USD financing cost', 'USD fonlama maliyeti'), hedge0: L('Hedge opened at inception', 'Başlangıçta açılan hedge'), hedge1: L('Hedge change later', 'Sonraki hedge değişikliği'), costs: L('Transaction costs', 'İşlem maliyetleri') };
  const sim = () => { const g = new Rng(); setST(+(S0 * Math.exp(0.25 * Math.sqrt(d / 365) * g.normal() + 0.12 * (d / 365))).toFixed(4)); setSimulated(true); };
  return (
    <>
      <ConventionBar items={['USD/TRY', 'TRY ACT/365 simple', 'USD ACT/360 simple', L('P&L in USD (funding currency)', 'K/Z USD cinsinden (fonlama para birimi)')]} />
      <div className="grid g2">
        <Section title={L('Long TRY carry funded in USD', 'USD ile fonlanan uzun TRY taşıma')} right={<SourceBadge kind={simulated ? 'mixed' : 'manual'} />}>
          <Fields>
            <NumField label={L('USD amount', 'USD tutarı')} value={A} onChange={setA} unit="USD" min={0} />
            <NumField label={L('Spot at inception', 'Başlangıç spotu')} value={S0} onChange={setS0} min={0} />
            <NumField label={L('Spot at maturity (scenario)', 'Vadedeki spot (senaryo)')} value={ST} onChange={(v) => { setST(v); setSimulated(false); }} min={0} />
            <NumField label={L('TRY deposit rate', 'TRY mevduat faizi')} value={ri} onChange={setRi} unit="%" />
            <NumField label={L('USD funding rate', 'USD fonlama faizi')} value={rf} onChange={setRf} unit="%" />
            <NumField label={L('Days', 'Gün')} value={d} onChange={setD} unit="days" min={1} />
            <NumField label={L('Conversion cost per leg', 'Bacak başına çevrim maliyeti')} value={cost} onChange={setCost} unit="bp" min={0} />
          </Fields>
          <button className="btn sm" onClick={sim}>{t(L('Draw a simulated maturity spot', 'Simüle vade spotu çek'))}</button>
          <label className="row"><input type="checkbox" checked={h0on} onChange={(e) => setH0on(e.target.checked)} />{t(L('Hedge opened at inception (sell TRY / buy USD forward)', 'Başlangıçta hedge (TRY sat / USD forward al)'))}</label>
          {h0on && <Fields><NumField label={L('Hedge ratio', 'Hedge oranı')} value={h0} onChange={setH0} unit="%" min={0} max={100} /><NumField label={L('Forward at inception', 'Başlangıç forward’ı')} value={F0} onChange={setF0} min={0} /></Fields>}
          <label className="row"><input type="checkbox" checked={h1on} onChange={(e) => setH1on(e.target.checked)} />{t(L('Change the hedge later (e.g. after TRY appreciated)', 'Hedge’i sonradan değiştir (örn. TRY değerlendikten sonra)'))}</label>
          {h1on && <Fields><NumField label={L('New TOTAL hedge ratio', 'Yeni TOPLAM hedge oranı')} value={h1} onChange={setH1} unit="%" min={0} max={100} /><NumField label={L('Forward at that date (remaining tenor)', 'O tarihteki forward (kalan vade)')} value={F1} onChange={setF1} min={0} /><NumField label={L('On day', 'Gün')} value={day1} onChange={setDay1} unit="days" min={1} /></Fields>}
          <p className="small faint">{t(L('Opening a hedge and modifying an existing one are booked separately: the original forward is never rewritten; a later change adds or unwinds the difference at the later forward.', 'Hedge açmak ile mevcut hedge’i değiştirmek ayrı kaydedilir: ilk forward asla yeniden yazılmaz; sonraki değişiklik farkı sonraki forward’dan ekler veya kapatır.'))}</p>
        </Section>
        <Section title={L('P&L attribution', 'K/Z ayrıştırması')}>
          <ErrorNote err={r.err} />
          {r.v && (
            <>
              <BarChart bars={r.v.components.filter((c) => c.value !== 0 || c.label === 'fx').map((c) => ({ label: t(names[c.label]), value: c.value, color: c.value >= 0 ? 'var(--status-positive)' : 'var(--status-negative)' }))} yFmt={(v) => f.num(v, 0)} />
              <KV rows={[
                ...r.v.components.map((c) => [t(names[c.label]), f.money(c.value, 'USD')] as [string, string]),
                [<b key="p">{t(L('Final P&L', 'Nihai K/Z'))}</b>, <b key="v">{f.money(r.v.pnl, 'USD')}</b>],
                [t(L('TRY due at maturity', 'Vadede alınacak TRY')), f.money(r.v.quoteAtMaturity, 'TRY')],
                [t(L('Break-even maturity spot', 'Başabaş vade spotu')), r.v.breakevenSpot != null ? f.num(r.v.breakevenSpot, 4) : '—', t(L('USD/TRY above this loses money on the unhedged part.', 'Bu seviyenin üstündeki USD/TRY, hedge’siz kısımda zarar ettirir.'))],
              ]} />
              <p className="small faint">{t(L('A hedge at the CIP forward turns the trade into a USD deposit at the base rate — the carry is paid away in the forward points.', 'KFP forward’ından hedge, işlemi baz oranlı bir USD mevduatına çevirir — taşıma getirisi forward puanlarında ödenir.'))} {ccy !== 'USD' && ''}</p>
            </>
          )}
        </Section>
      </div>
    </>
  );
}

function Cross() {
  const t = useT(); const f = useFmt();
  const [ab, setAb] = useState(1.08); const [aa, setAa] = useState(1.0802);
  const [bb, setBb] = useState(34.2); const [ba, setBa] = useState(34.25);
  const [amt, setAmt] = useState(1_000_000); const [pipSz, setPipSz] = useState(0.0001); const [spot, setSpot] = useState(1.08);
  const r = useCalc(() => {
    const ac = crossChain({ bid: ab, ask: aa }, { bid: bb, ask: ba });
    return { ac, inv: invert({ bid: ab, ask: aa }), back: crossCommonQuote(ac, { bid: bb, ask: ba }), pip: pipValue(amt, pipSz, spot) };
  }, [ab, aa, bb, ba, amt, pipSz, spot]);
  return (
    <div className="grid g2">
      <Section title={L('Cross rate from two two-way quotes', 'İki çift yönlü kotasyondan çapraz kur')}>
        <Fields>
          <NumField label="EUR/USD bid" value={ab} onChange={setAb} min={0} /><NumField label="EUR/USD ask" value={aa} onChange={setAa} min={0} />
          <NumField label="USD/TRY bid" value={bb} onChange={setBb} min={0} /><NumField label="USD/TRY ask" value={ba} onChange={setBa} min={0} />
        </Fields>
        <ErrorNote err={r.err} />
        {r.v && <KV rows={[
          ['EUR/TRY', `${f.num(r.v.ac.bid, 4)} / ${f.num(r.v.ac.ask, 4)}`, t(L('Chain: bid × bid, ask × ask — you sell EUR for USD at the EUR/USD bid, then USD for TRY at the USD/TRY bid.', 'Zincir: alış × alış, satış × satış — EUR’yu EUR/USD alışından USD’ye, sonra USD’yi USD/TRY alışından TRY’ye satarsınız.'))],
          ['USD/EUR (inverted)', `${f.num(r.v.inv.bid, 6)} / ${f.num(r.v.inv.ask, 6)}`, t(L('Inversion swaps sides: new bid = 1/ask.', 'Ters çevirme tarafları değiştirir: yeni alış = 1/satış.'))],
          [t(L('EUR/USD rebuilt from EUR/TRY ÷ USD/TRY', 'EUR/TRY ÷ USD/TRY ile yeniden EUR/USD')), `${f.num(r.v.back.bid, 6)} / ${f.num(r.v.back.ask, 6)}`, t(L('Wider than the original: every conversion crosses a spread.', 'Orijinalden daha geniş: her çevrim bir spread geçer.'))],
        ]} />}
      </Section>
      <Section title={L('Pip value', 'Pip değeri')}>
        <Fields>
          <NumField label={L('Position (BASE units)', 'Pozisyon (BASE birimi)')} value={amt} onChange={setAmt} />
          <NumField label={L('Pip size', 'Pip büyüklüğü')} value={pipSz} onChange={setPipSz} min={0} />
          <NumField label={L('Spot', 'Spot')} value={spot} onChange={setSpot} min={0} />
        </Fields>
        {r.v && <KV rows={[[t(L('Pip value in QUOTE currency', 'KOTE para biriminde pip değeri')), f.num(r.v.pip.inQuote, 2)], [t(L('Pip value in BASE currency', 'BAZ para biriminde pip değeri')), f.num(r.v.pip.inBase, 2)]]} />}
      </Section>
    </div>
  );
}
