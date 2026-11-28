import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { L, Lf, useT } from '../../../i18n';
import { adjustDivisor, basketTwoWay, divisorForLevel, equalWeightUnits, indexLevel, replicate, type Constituent, type IndexMethod, type Rounding } from '../../../engines/fin/index';
import { executableCarry } from '../../../engines/fin/futures';
import type { ScreenProps } from '../../routes';
import { ModuleHeader } from '../../components/visual';
import { BarChart } from '../../components/charts';
import { Choice, ConventionBar, ErrorNote, Fields, KV, NumField, Section, SourceBadge, useCalc, useFmt } from '../../components/fin';

const SAMPLE: (Constituent & { lot: number; spreadBp: number })[] = [
  { ticker: 'AAA', price: 312.5, shares: 2.0e9, freeFloat: 0.45, capFactor: 1, fx: 1, lot: 1, spreadBp: 6 },
  { ticker: 'BBB', price: 74.3, shares: 6.5e9, freeFloat: 0.3, capFactor: 1, fx: 1, lot: 1, spreadBp: 8 },
  { ticker: 'CCC', price: 41.9, shares: 4.0e9, freeFloat: 0.6, capFactor: 1, fx: 1, lot: 1, spreadBp: 10 },
  { ticker: 'DDD', price: 128.0, shares: 1.2e9, freeFloat: 0.5, capFactor: 1, fx: 1, lot: 1, spreadBp: 12 },
  { ticker: 'EEE', price: 9.86, shares: 2.2e10, freeFloat: 0.25, capFactor: 1, fx: 1, lot: 1, spreadBp: 15 },
];

export default function IndexLab(_: ScreenProps) {
  const t = useT(); const f = useFmt();
  const [cs, setCs] = useState(SAMPLE);
  const [method, setMethod] = useState<IndexMethod>('float-cap');
  const [base, setBase] = useState(10000);
  const [notional, setNotional] = useState(1_000_000);
  const [preset, setPreset] = useState<number | 'custom'>(1_000_000);
  const [rounding, setRounding] = useState<Rounding>('largest-remainder');
  const [actTicker, setActTicker] = useState('AAA'); const [newShares, setNewShares] = useState(2.2e9);
  const [fb, setFb] = useState(10400); const [fa, setFa] = useState(10410); const [days, setDays] = useState(45); const [fund, setFund] = useState(38); const [mult, setMult] = useState(10);
  const upd = (i: number, k: keyof (typeof cs)[0], v: string) => setCs(cs.map((c, j) => (j === i ? { ...c, [k]: k === 'ticker' ? v : Number(v.replace(',', '.')) } : c)));

  const idx = useCalc(() => {
    const units = method === 'equal' ? equalWeightUnits(cs, base, 1) : undefined;
    const mv = indexLevel(cs, method === 'equal' ? 'price' : method, 1, undefined).marketValue;
    const D = method === 'equal' ? 1 : divisorForLevel(mv, base);
    const lvl = indexLevel(cs, method, D, units);
    const after = cs.map((c) => (c.ticker === actTicker ? { ...c, shares: newShares } : c));
    const lvlNaive = indexLevel(after, method, D, units);
    const D2 = adjustDivisor(D, lvl.marketValue, indexLevel(after, method, 1, units).marketValue);
    return { D, lvl, lvlNaive, D2, lvlAdj: indexLevel(after, method, D2, units), units };
  }, [cs, method, base, actTicker, newShares]);
  const rep = useCalc(() => replicate(cs.map((c, i) => ({ ticker: c.ticker, weight: idx.v!.lvl.weights[i], price: c.price, lot: c.lot })), notional, rounding), [cs, idx.v, notional, rounding]);
  const arb = useCalc(() => {
    const units = idx.v!.units ?? cs.map((c) => (method === 'price' ? 1 : c.shares * (method === 'float-cap' ? c.freeFloat * c.capFactor : 1)));
    const two = basketTwoWay(cs.map((c, i) => ({ units: units[i], bid: c.price * (1 - c.spreadBp / 2e4), ask: c.price * (1 + c.spreadBp / 2e4), fx: c.fx })), idx.v!.D);
    const inp = { spot: two, fut: { bid: fb, ask: fa }, days, basis: 365, fundRate: fund / 100, lendRate: fund / 100, dividends: [], costs: { spotCommissionBp: 3, futCommissionBp: 1, exchangeFeePerContract: 0, borrowFeeRate: 0.02 }, multiplier: mult };
    return { two, cc: executableCarry(inp, 'cash-and-carry'), rv: executableCarry(inp, 'reverse') };
  }, [idx.v, cs, method, fb, fa, days, fund, mult]);

  return (
    <div className="col fade-in">
      <ModuleHeader id="indexlab" />
      <ConventionBar items={[L('synthetic constituents (edit freely)', 'sentetik bileşenler (serbestçe düzenleyin)'), Lf('method: {0}', 'yöntem: {0}', method), L('prices in index currency × FX', 'fiyatlar endeks parası × kur')]} />
      <Section title={L('Constituents', 'Bileşenler')} right={<><SourceBadge kind="simulated" /> <button className="btn sm" onClick={() => setCs([...cs, { ticker: `N${cs.length + 1}`, price: 10, shares: 1e9, freeFloat: 0.5, capFactor: 1, fx: 1, lot: 1, spreadBp: 10 }])}><Plus size={14} /></button></>}>
        <div className="table-scroll"><table className="t data">
          <thead><tr><th>{t(L('Ticker', 'Kod'))}</th><th>{t(L('Price', 'Fiyat'))}</th><th>{t(L('Shares', 'Pay adedi'))}</th><th>{t(L('Free float', 'Halka açıklık'))}</th><th>{t(L('Cap factor', 'Sınır faktörü'))}</th><th>FX</th><th>{t(L('Lot', 'Lot'))}</th><th>{t(L('Spread bp', 'Spread bp'))}</th><th className="num">{t(L('Weight', 'Ağırlık'))}</th><th /></tr></thead>
          <tbody>{cs.map((c, i) => (
            <tr key={i}>
              {(['ticker', 'price', 'shares', 'freeFloat', 'capFactor', 'fx', 'lot', 'spreadBp'] as const).map((k) => <td key={k}><input className="input mono" style={{ width: k === 'shares' ? 110 : 72 }} value={c[k] as string | number} onChange={(e) => upd(i, k, e.target.value)} /></td>)}
              <td className="num mono">{f.pct(idx.v?.lvl.weights[i], 2)}</td>
              <td><button className="btn sm ghost" aria-label="remove" onClick={() => setCs(cs.filter((_, j) => j !== i))}><Trash2 size={13} /></button></td>
            </tr>
          ))}</tbody>
        </table></div>
        <Fields>
          <Choice label={L('Methodology', 'Metodoloji')} value={method} onChange={setMethod} options={[{ v: 'price', label: L('Price-weighted', 'Fiyat ağırlıklı') }, { v: 'cap', label: L('Market-cap weighted', 'Piyasa değeri ağırlıklı') }, { v: 'float-cap', label: L('Free-float cap weighted (capped)', 'Halka açık piyasa değeri ağırlıklı (sınırlı)') }, { v: 'equal', label: L('Equal weight (units fixed at rebalance)', 'Eşit ağırlık (birimler yeniden dengelemede sabit)') }]} />
          <NumField label={L('Base level', 'Baz seviye')} value={base} onChange={setBase} min={0} />
        </Fields>
        <ErrorNote err={idx.err} />
      </Section>
      {idx.v && (
        <div className="grid g2">
          <Section title={L('Level, divisor and a corporate action', 'Seviye, bölen ve bir kurumsal işlem')}>
            <KV rows={[[t(L('Index level', 'Endeks seviyesi')), f.num(idx.v.lvl.level, 2)], [t(L('Divisor', 'Bölen')), f.num(idx.v.D, 6)]]} />
            <Fields>
              <Choice label={L('Constituent', 'Bileşen')} value={actTicker} onChange={setActTicker} options={cs.map((c) => ({ v: c.ticker, label: c.ticker }))} />
              <NumField label={L('New share count (e.g. capital increase)', 'Yeni pay adedi (örn. sermaye artırımı)')} value={newShares} onChange={setNewShares} min={0} />
            </Fields>
            <KV rows={[
              [t(L('Level without divisor change', 'Bölen değişmeden seviye')), f.num(idx.v.lvlNaive.level, 2), t(L('An artificial jump — not a market move.', 'Yapay bir sıçrama — piyasa hareketi değil.'))],
              [t(L('Adjusted divisor D′ = D·MV_after/MV_before', 'Düzeltilmiş bölen D′ = D·MV_sonra/MV_önce')), f.num(idx.v.D2, 6)],
              [t(L('Level with adjusted divisor', 'Düzeltilmiş bölenle seviye')), f.num(idx.v.lvlAdj.level, 2)],
            ]} />
            <p className="small faint">{t(L('Weights on one date are not enough to reproduce future index changes: corporate actions, free-float and capping reviews, rebalancing and divisor changes all alter them.', 'Tek bir tarihteki ağırlıklar gelecekteki endeks değişimlerini yeniden üretmeye yetmez: kurumsal işlemler, halka açıklık ve sınır revizyonları, yeniden dengeleme ve bölen değişiklikleri hepsini değiştirir.'))}</p>
          </Section>
          <Section title={L('Basket replication', 'Sepet replikasyonu')}>
            <Fields>
              <Choice label={L('Target notional', 'Hedef nominal')} value={preset} onChange={(v) => { setPreset(v); if (v !== 'custom') setNotional(v as number); }} options={[{ v: 100000, label: '100 000' }, { v: 1000000, label: '1 000 000' }, { v: 10000000, label: '10 000 000' }, { v: 'custom', label: L('Custom', 'Özel') }]} />
              {preset === 'custom' && <NumField label={L('Notional', 'Nominal')} value={notional} onChange={setNotional} min={0} />}
              <Choice label={L('Lot rounding', 'Lot yuvarlama')} value={rounding} onChange={setRounding} options={[{ v: 'floor', label: L('Round down', 'Aşağı yuvarla') }, { v: 'nearest', label: L('Nearest (may exceed budget)', 'En yakın (bütçeyi aşabilir)') }, { v: 'largest-remainder', label: L('Floor + spend residual on most under-weight', 'Aşağı + kalanı en düşük ağırlıklılara harca') }]} />
            </Fields>
            <ErrorNote err={rep.err} />
            {rep.v && (
              <>
                <div className="table-scroll"><table className="t data"><thead><tr><th></th><th className="num">{t(L('Target', 'Hedef'))}</th><th className="num">{t(L('Shares', 'Adet'))}</th><th className="num">{t(L('Notional', 'Tutar'))}</th><th className="num">{t(L('Weight dev.', 'Ağırlık sapması'))}</th></tr></thead>
                  <tbody>{rep.v.rows.map((r) => <tr key={r.ticker}><td>{r.ticker}</td><td className="num mono">{f.num(r.targetShares, 2)}</td><td className="num mono">{f.num(r.shares, 0)}</td><td className="num mono">{f.num(r.notional, 2)}</td><td className="num mono">{f.bp(r.deviation, 1)}</td></tr>)}</tbody></table></div>
                <KV rows={[[t(L('Invested / residual cash', 'Yatırılan / kalan nakit')), `${f.num(rep.v.invested, 2)} / ${f.num(rep.v.residualCash, 2)}`], [t(L('Active share (initial mismatch)', 'Aktif pay (başlangıç uyumsuzluğu)')), f.pct(rep.v.activeShare, 3), t(L('Measures today’s weight mismatch only; future tracking error also depends on volatilities, correlations and index changes.', 'Yalnızca bugünkü ağırlık uyumsuzluğunu ölçer; gelecekteki takip hatası volatilite, korelasyon ve endeks değişikliklerine de bağlıdır.'))]]} />
                <BarChart bars={rep.v.rows.map((r) => ({ label: r.ticker, value: r.deviation * 1e4, color: r.deviation >= 0 ? 'var(--accent-primary)' : 'var(--status-warning)' }))} yFmt={(v) => `${v.toFixed(1)}bp`} height={150} />
              </>
            )}
          </Section>
        </div>
      )}
      <Section title={L('Index futures vs basket (simulated arbitrage exercise)', 'Endeks vadeli vs sepet (simüle arbitraj alıştırması)')} right={<SourceBadge kind="simulated" />}>
        <Fields>
          <NumField label={L('Futures bid', 'Vadeli alış')} value={fb} onChange={setFb} min={0} /><NumField label={L('Futures ask', 'Vadeli satış')} value={fa} onChange={setFa} min={0} />
          <NumField label={L('Days to expiry', 'Vadeye gün')} value={days} onChange={setDays} unit="days" min={1} /><NumField label={L('Funding rate', 'Fonlama oranı')} value={fund} onChange={setFund} unit="%" />
          <NumField label={L('Index multiplier', 'Endeks çarpanı')} value={mult} onChange={setMult} min={1} />
        </Fields>
        <ErrorNote err={arb.err} />
        {arb.v && <KV rows={[
          [t(L('Basket bid / ask in index points', 'Endeks puanında sepet alış / satış')), `${f.num(arb.v.two.bid, 2)} / ${f.num(arb.v.two.ask, 2)}`, t(L('From constituent spreads: buying the basket pays every ask.', 'Bileşen spread’lerinden: sepeti almak her satış fiyatını öder.'))],
          [t(L('Buy basket, sell futures — net per index point', 'Sepet al, vadeli sat — endeks puanı başına net')), f.num(arb.v.cc.netPerShare, 3), t(Lf('implied {0} vs funding {1}', 'zımni {0} — fonlama {1}', f.pct(arb.v.cc.impliedRate.simple, 2), f.pct(fund / 100, 2)))],
          [t(L('Sell basket, buy futures — net per index point', 'Sepet sat, vadeli al — endeks puanı başına net')), f.num(arb.v.rv.netPerShare, 3)],
        ]} />}
        <p className="small faint">{t(L('Not modelled: dividend forecast error, trading-hours mismatch, execution slippage on the basket, partial replication risk, margin financing, and rebalancing during the holding period. A positive theoretical difference is not guaranteed profit.', 'Modellenmeyenler: temettü tahmin hatası, işlem saatleri uyumsuzluğu, sepette uygulama kayması, kısmi replikasyon riski, teminat fonlaması ve elde tutma süresince yeniden dengeleme. Pozitif teorik fark garantili kâr değildir.'))}</p>
      </Section>
    </div>
  );
}
