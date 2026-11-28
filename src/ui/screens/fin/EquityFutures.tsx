import { useMemo, useState } from 'react';
import { Plus, Trash2, ArrowLeftRight } from 'lucide-react';
import { L, Lf, useT } from '../../../i18n';
import { useAppState } from '../../../core/store';
import { daysBetween, parseHolidays } from '../../../engines/fin/core';
import { contractEconomics, dividendSchedule, executableCarry, fairFuture, maturities, sameSideBasis, type Dividend, type ExpiryRule } from '../../../engines/fin/futures';
import { bridges } from '../../../engines/fin/bridge';
import type { ScreenProps } from '../../routes';
import { ModuleHeader } from '../../components/visual';
import { BridgePanel, Choice, ConventionBar, DateField, ErrorNote, Fields, KV, NumField, Section, SourceBadge, useCalc, useFmt } from '../../components/fin';

const today = () => new Date().toISOString().slice(0, 10);

export default function EquityFutures(_: ScreenProps) {
  const t = useT(); const f = useFmt();
  const finDef = useAppState((s) => s.settings.fin);
  const [val, setVal] = useState(today);
  const [rule, setRule] = useState<ExpiryRule>('last-business-day');
  const [holTxt, setHolTxt] = useState('');
  const [halfTxt, setHalfTxt] = useState('');
  // Default to the first listed maturity at least 15 days away, so sample quotes don't annualise over 1–2 days.
  const [sel, setSel] = useState<'M1' | 'M2' | 'M3' | 'custom'>(() => {
    try { return (maturities(today(), 'last-business-day', 3, new Set()).find((m) => m.days >= 15)?.label ?? 'M1') as 'M1'; } catch { return 'M1'; }
  });
  const [custom, setCustom] = useState(() => new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10));
  const [sb, setSb] = useState(67.1); const [sa, setSa] = useState(67.15);
  const [fb, setFb] = useState(69.6); const [fa, setFa] = useState(69.7);
  const [fund, setFund] = useState(38); const [lend, setLend] = useState(36); const [fee, setFee] = useState(1.5);
  const [B, setB] = useState<number>(finDef.dayBasis);
  const [mult, setMult] = useState(finDef.multiplier); const [tick, setTick] = useState(0.01); const [contracts, setContracts] = useState(10);
  const [cSpot, setCSpot] = useState(4); const [cFut, setCFut] = useState(1.5); const [exFee, setExFee] = useState(0);
  const [divs, setDivs] = useState<Dividend[]>([]);
  const [dir, setDir] = useState<'cash-and-carry' | 'reverse'>('cash-and-carry');

  const hol = useMemo(() => parseHolidays(holTxt), [holTxt]);
  const half = useMemo(() => parseHolidays(halfTxt), [halfTxt]);
  const mats = useCalc(() => maturities(val, rule === 'custom' ? 'last-business-day' : rule, 3, hol, half), [val, rule, hol, half]);
  const expiry = sel === 'custom' || rule === 'custom' ? custom : mats.v?.find((m) => m.label === sel)?.expiry ?? custom;
  const days = useCalc(() => daysBetween(val, expiry), [val, expiry]);
  const dsched = useCalc(() => dividendSchedule(divs, val, expiry, fund / 100, B), [divs, val, expiry, fund, B]);
  const res = useCalc(() => {
    const d = days.v!;
    const pv = (dsched.v ?? []).reduce((a, x) => a + x.pv, 0);
    const mid = (sa + sb) / 2;
    const fair = fairFuture({ spot: mid, rate: fund / 100, days: d, basis: B, pvDividends: pv });
    const inp = { spot: { bid: sb, ask: sa }, fut: { bid: fb, ask: fa }, days: d, basis: B, fundRate: fund / 100, lendRate: lend / 100, dividends: dsched.v ?? [], costs: { spotCommissionBp: cSpot, futCommissionBp: cFut, exchangeFeePerContract: exFee, borrowFeeRate: fee / 100 }, multiplier: mult };
    return { fair, pv, ss: sameSideBasis(inp.spot, inp.fut), cc: executableCarry(inp, 'cash-and-carry'), rv: executableCarry(inp, 'reverse'), econ: contractEconomics((fb + fa) / 2, { multiplier: mult, tickSize: tick, contracts }) };
  }, [days.v, dsched.v, sa, sb, fa, fb, fund, lend, fee, B, cSpot, cFut, exFee, mult, tick, contracts]);
  const cur = res.v ? (dir === 'cash-and-carry' ? res.v.cc : res.v.rv) : null;

  return (
    <div className="col fade-in">
      <ModuleHeader id="futures" />
      <ConventionBar items={[`ACT/${B}`, L('simple funding', 'basit fonlama'), Lf('expiry {0} ({1} days)', 'vade {0} ({1} gün)', expiry, days.v ?? '—'), Lf('multiplier {0}', 'çarpan {0}', mult)]} />
      <div className="grid g2">
        <Section title={L('Maturity', 'Vade')} right={<SourceBadge kind="manual" />}>
          <Fields>
            <DateField label={L('Valuation date', 'Değerleme tarihi')} value={val} onChange={setVal} />
            <Choice label={L('Expiry rule', 'Vade kuralı')} value={rule} onChange={setRule} options={[{ v: 'last-business-day', label: L('Last business day (VİOP equity)', 'Son iş günü (VİOP pay)') }, { v: 'third-friday', label: L('Third Friday', 'Üçüncü cuma') }, { v: 'custom', label: L('Custom date', 'Özel tarih') }]} />
          </Fields>
          <label className="numfield"><span className="nf-label">{t(L('Exchange holidays (YYYY-MM-DD, any separator) — paste from the official exchange calendar', 'Borsa tatilleri (YYYY-AA-GG, herhangi ayırıcı) — resmi borsa takviminden yapıştırın'))}</span><textarea className="input mono" rows={2} value={holTxt} onChange={(e) => setHolTxt(e.target.value)} placeholder="2026-05-26 2026-05-27" /></label>
          <label className="numfield"><span className="nf-label">{t(L('Half-days (expiry moves to the previous business day)', 'Yarım günler (vade bir önceki iş gününe kayar)'))}</span><textarea className="input mono" rows={1} value={halfTxt} onChange={(e) => setHalfTxt(e.target.value)} /></label>
          <p className="small faint">{t(L('Rule source: Borsa İstanbul VİOP booklets — single-stock futures expire on the last business day of the contract month. The app never invents holidays: with an empty list only weekends are skipped.', 'Kural kaynağı: Borsa İstanbul VİOP kitapçıkları — pay vadeli işlem sözleşmeleri vade ayının son iş günü sona erer. Uygulama tatil uydurmaz: liste boşsa yalnızca hafta sonları atlanır.'))}</p>
          <ErrorNote err={mats.err} />
          {mats.v && rule !== 'custom' && (
            <div className="seg" role="radiogroup">
              {mats.v.map((m) => <button key={m.label} className={sel === m.label ? 'on' : ''} onClick={() => setSel(m.label as 'M1')}>{m.label} · {m.expiry} · {m.days}{t(L('d', 'g'))}</button>)}
              <button className={sel === 'custom' ? 'on' : ''} onClick={() => setSel('custom')}>{t(L('Custom', 'Özel'))}</button>
            </div>
          )}
          {(sel === 'custom' || rule === 'custom') && <DateField label={L('Custom expiry', 'Özel vade')} value={custom} onChange={setCustom} />}
        </Section>
        <Section title={L('Quotes, funding and costs', 'Kotasyonlar, fonlama ve maliyetler')}>
          <Fields>
            <NumField label={L('Spot bid', 'Spot alış')} value={sb} onChange={setSb} min={0} /><NumField label={L('Spot ask', 'Spot satış')} value={sa} onChange={setSa} min={0} />
            <NumField label={L('Futures bid', 'Vadeli alış')} value={fb} onChange={setFb} min={0} /><NumField label={L('Futures ask', 'Vadeli satış')} value={fa} onChange={setFa} min={0} />
            <NumField label={L('Funding rate (you pay)', 'Fonlama oranı (ödersiniz)')} value={fund} onChange={setFund} unit="%" />
            <NumField label={L('Lending rate (you earn)', 'Borç verme oranı (alırsınız)')} value={lend} onChange={setLend} unit="%" />
            <NumField label={L('Stock-loan fee', 'Hisse ödünç ücreti')} value={fee} onChange={setFee} unit="%" min={0} />
            <Choice label={L('Day basis', 'Gün bazı')} value={B} onChange={setB} options={[{ v: 365, label: 'ACT/365' }, { v: 360, label: 'ACT/360' }]} />
            <NumField label={L('Contract multiplier', 'Kontrat çarpanı')} value={mult} onChange={setMult} min={1} /><NumField label={L('Tick size', 'Fiyat adımı')} value={tick} onChange={setTick} min={0} />
            <NumField label={L('Contracts', 'Kontrat')} value={contracts} onChange={setContracts} min={0} />
            <NumField label={L('Spot commission', 'Spot komisyon')} value={cSpot} onChange={setCSpot} unit="bp" min={0} /><NumField label={L('Futures commission', 'Vadeli komisyon')} value={cFut} onChange={setCFut} unit="bp" min={0} />
            <NumField label={L('Exchange fee / contract', 'Borsa ücreti / kontrat')} value={exFee} onChange={setExFee} min={0} />
          </Fields>
        </Section>
      </div>
      <Section title={L('Dividends', 'Temettüler')} right={<button className="btn sm" onClick={() => setDivs([...divs, { amount: 1, exDate: expiry, payDate: expiry }])}><Plus size={14} /> {t(L('Add', 'Ekle'))}</button>}>
        {divs.length === 0 ? <p className="small faint">{t(L('No dividends assumed. Add each expected dividend with its ex-date and payment date; only ex-dates before expiry belong to the cash holder.', 'Temettü varsayılmadı. Beklenen her temettüyü hak kullanım ve ödeme tarihiyle ekleyin; yalnızca vadeden önceki hak kullanım tarihleri nakit sahibine aittir.'))}</p> : (
          <table className="t data"><thead><tr><th>{t(L('Amount', 'Tutar'))}</th><th>{t(L('Ex-date', 'Hak kullanım'))}</th><th>{t(L('Pay date', 'Ödeme'))}</th><th className="num">PV</th><th>{t(L('Included', 'Dahil'))}</th><th /></tr></thead><tbody>
            {divs.map((d, i) => (
              <tr key={i}>
                <td><input className="input mono" style={{ width: 90 }} value={d.amount} onChange={(e) => setDivs(divs.map((x, j) => (j === i ? { ...x, amount: +e.target.value.replace(',', '.') || 0 } : x)))} /></td>
                <td><input type="date" className="input" value={d.exDate} onChange={(e) => setDivs(divs.map((x, j) => (j === i ? { ...x, exDate: e.target.value } : x)))} /></td>
                <td><input type="date" className="input" value={d.payDate} onChange={(e) => setDivs(divs.map((x, j) => (j === i ? { ...x, payDate: e.target.value } : x)))} /></td>
                <td className="num mono">{f.num(dsched.v?.[i]?.pv, 4)}</td>
                <td>{dsched.v?.[i]?.included ? '✓' : '—'}</td>
                <td><button className="btn sm ghost" aria-label="remove" onClick={() => setDivs(divs.filter((_, j) => j !== i))}><Trash2 size={13} /></button></td>
              </tr>
            ))}
          </tbody></table>
        )}
        <ErrorNote err={dsched.err} />
      </Section>
      <ErrorNote err={days.err ?? res.err} />
      {res.v && cur && (
        <div className="grid g2">
          <Section title={L('Basis and fair value', 'Baz ve adil değer')}>
            <KV rows={[
              [t(L('Fair futures (mid spot, funding rate)', 'Adil vadeli (orta spot, fonlama oranı)')), f.num(res.v.fair.fair, 4), t(Lf('PV dividends {0}; adjusted spot {1}', 'Temettü BD {0}; düzeltilmiş spot {1}', f.num(res.v.pv, 4), f.num(res.v.fair.adjustedSpot, 4)))],
              [t(L('Same-side basis bid/bid', 'Aynı taraf baz alış/alış')), `${f.num(res.v.ss.bidBid, 4)} (${f.pct(res.v.ss.bidBidPct, 3)})`, t(L('Indicator only — not executable.', 'Yalnız gösterge — işlem yapılabilir değil.'))],
              [t(L('Same-side basis ask/ask', 'Aynı taraf baz satış/satış')), `${f.num(res.v.ss.askAsk, 4)} (${f.pct(res.v.ss.askAskPct, 3)})`],
              [t(L('Notional', 'Nominal')), f.num(res.v.econ.notional, 2)],
              [t(L('Tick value / position tick value', 'Adım değeri / pozisyon adım değeri')), `${f.num(res.v.econ.tickValue, 2)} / ${f.num(res.v.econ.tickValuePosition, 2)}`],
            ]} />
            <BridgePanel b={bridges.basisYieldEffective((sa + sb) / 2, (fa + fb) / 2, days.v ?? 1, B)} title={L('Mid basis yield (effective) — Excel & Python', 'Orta baz getirisi (efektif) — Excel ve Python')} />
          </Section>
          <Section title={L('Executable trade', 'İşlem yapılabilir işlem')} right={<button className="btn sm" onClick={() => setDir(dir === 'cash-and-carry' ? 'reverse' : 'cash-and-carry')}><ArrowLeftRight size={14} /> {t(L('Reverse direction', 'Yönü çevir'))}</button>}>
            <div className="seg"><button className={dir === 'cash-and-carry' ? 'on' : ''} onClick={() => setDir('cash-and-carry')}>{t(L('Cash-and-carry (long basis)', 'Nakit-ve-taşı (uzun baz)'))}</button><button className={dir === 'reverse' ? 'on' : ''} onClick={() => setDir('reverse')}>{t(L('Reverse (short basis)', 'Ters (kısa baz)'))}</button></div>
            <table className="t data">
              <thead><tr><th>{t(L('Leg', 'Bacak'))}</th><th className="num">{t(L('Price', 'Fiyat'))}</th><th className="num">{t(L('Cash today', 'Bugün nakit'))}</th><th className="num">{t(L('Cash at expiry', 'Vadede nakit'))}</th></tr></thead>
              <tbody>{cur.legs.map((l, i) => <tr key={i}><td>{t(L(l.action.en, l.action.tr))}</td><td className="num mono">{l.price != null ? f.num(l.price, 4) : ''}</td><td className="num mono">{f.num(l.cashNow, 4)}</td><td className="num mono">{f.num(l.cashAtExpiry, 4)}</td></tr>)}</tbody>
            </table>
            <div className="fund-dir">{t(L(cur.funding.en, cur.funding.tr))}</div>
            <KV rows={[
              [t(L('Gross P&L per share', 'Hisse başına brüt K/Z')), f.num(cur.grossPerShare, 4)],
              [t(L('Costs per share', 'Hisse başına maliyet')), f.num(-cur.costsPerShare, 4)],
              [<b key="n">{t(L('Net P&L per share / per contract', 'Hisse / kontrat başına net K/Z'))}</b>, <b key="v">{f.num(cur.netPerShare, 4)} / {f.num(cur.netPerContract, 2)}</b>],
              [t(L('Net P&L for the position', 'Pozisyon net K/Z')), f.num(cur.netPerContract * contracts, 2)],
              [t(L('Implied rate (simple / effective / continuous)', 'Zımni oran (basit / efektif / sürekli)')), `${f.pct(cur.impliedRate.simple, 3)} / ${f.pct(cur.impliedRate.effective, 3)} / ${f.pct(cur.impliedRate.continuous, 3)}`],
              [t(dir === 'cash-and-carry' ? L('Break-even funding rate', 'Başabaş fonlama oranı') : L('Break-even lending rate', 'Başabaş borç verme oranı')), f.pct(cur.breakevenFundingRate, 3)],
            ]} />
            <p className="small faint">{t(L('Assumes positions held to expiry and settled at the final settlement price, dividends as entered, no margin financing or early recall of borrowed stock. A positive theoretical difference is not a guaranteed profit.', 'Pozisyonların vadeye kadar tutulduğu ve vade sonu uzlaşma fiyatıyla kapandığı, temettülerin girildiği gibi olduğu, teminat fonlaması veya ödünç hissenin erken geri çağrılmadığı varsayılır. Pozitif teorik fark garantili kâr değildir.'))}</p>
          </Section>
        </div>
      )}
    </div>
  );
}
