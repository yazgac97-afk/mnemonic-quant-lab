import { useState, type ReactNode } from 'react';
import { Rng } from '../../core/rng';
import * as fin from '../../engines/finance/finance';
import { L, Lf, UI, fmtNum, useLang, useT } from '../../i18n';
import { SimBanner, Stat } from '../components/kit';
import { QuestionRunner } from '../components/QuestionRunner';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';

type Tool = 'fx' | 'futures' | 'options' | 'bonds' | 'risk' | 'scenario' | 'calendar' | 'drill';
const TOOLS: { id: Tool; name: L }[] = [
  { id: 'fx', name: L('FX forwards, swaps & carry', 'Döviz forward, swap ve taşıma') },
  { id: 'futures', name: L('Futures basis & implied funding', 'Vadeli baz ve zımni fonlama') },
  { id: 'options', name: L('Options & Greeks', 'Opsiyonlar ve Greekler') },
  { id: 'bonds', name: L('Bonds, duration & DV01', 'Tahvil, durasyon ve DV01') },
  { id: 'risk', name: L('Sizing, leverage, costs & VaR', 'Büyüklük, kaldıraç, maliyet ve RMD') },
  { id: 'scenario', name: L('Scenario analysis', 'Senaryo analizi') },
  { id: 'calendar', name: L('Day counts & trading calendar', 'Gün sayımı ve işlem takvimi') },
  { id: 'drill', name: L('Lab drills', 'Lab alıştırmaları') },
];

function useNum(init: number) {
  const [s, set] = useState(String(init));
  const v = parseFloat(s.replace(',', '.'));
  return { s, set, v };
}
type NumField = ReturnType<typeof useNum>;
function Field({ label, f, hint, width = 120 }: { label: ReactNode; f: NumField; hint?: string; width?: number }) {
  return (
    <label className="field" title={hint}>
      {label}
      <input className="input mono" style={{ width, borderColor: Number.isFinite(f.v) ? undefined : 'var(--red)' }} value={f.s} onChange={(e) => f.set(e.target.value)} inputMode="decimal" />
    </label>
  );
}
const pct = (x: number, dp = 4) => (Number.isFinite(x) ? `${(x * 100).toFixed(dp)}%` : '—');

export default function Lab({ sub }: ScreenProps) {
  const t = useT();
  const [tool, setTool] = useState<Tool>((['fx', 'futures', 'options', 'bonds', 'risk', 'scenario', 'calendar', 'drill'] as Tool[]).includes(sub as Tool) ? (sub as Tool) : 'fx');
  return (
    <div className="col fade-in">
      <ModuleHeader id="lab" />
      <div className="panel">
        <div className="row">{TOOLS.map((x) => <button key={x.id} className={`btn sm ${tool === x.id ? 'primary' : ''}`} onClick={() => setTool(x.id)}>{t(x.name)}</button>)}</div>
        <p className="small faint mt">{t(L('Enter real market data yourself, or press “Simulated data” — simulated values are always labelled. No live prices are fetched or invented.', 'Gerçek piyasa verisini kendiniz girin veya “Simüle veri”ye basın — simüle değerler her zaman etiketlenir. Canlı fiyat çekilmez veya uydurulmaz.'))}</p>
      </div>
      {tool === 'fx' && <FxTool />}
      {tool === 'futures' && <FuturesTool />}
      {tool === 'options' && <OptionsTool />}
      {tool === 'bonds' && <BondTool />}
      {tool === 'risk' && <RiskTool />}
      {tool === 'scenario' && <ScenarioTool />}
      {tool === 'calendar' && <CalendarTool />}
      {tool === 'drill' && <QuestionRunner module="lab" game="lab-drill" mode="unlimited" gens={['futuresBasis', 'forwardPoints', 'fxConv', 'discountFactor', 'notional', 'positionSize', 'weightedAvg', 'bps', 'compoundInt', 'simpleYield']} onExit={() => setTool('fx')} title={L('Lab drills', 'Lab alıştırmaları')} />}
    </div>
  );
}

function SimButton({ onFill, sim }: { onFill: (r: Rng) => void; sim: boolean }) {
  const t = useT();
  return <div className="row">{sim && <SimBanner />}<button className="btn sm" onClick={() => onFill(new Rng())}>{t(L('Simulated data', 'Simüle veri'))}</button></div>;
}

function AnnualTable({ R, days, basis }: { R: number; days: number; basis: number }) {
  const t = useT();
  return (
    <table className="t mt">
      <tbody>
        <tr><td>{t(L('Period return', 'Dönem getirisi'))}</td><td className="num">{pct(R, 5)}</td></tr>
        <tr><td><strong>{t(L('Linear (simple)', 'Doğrusal (basit)'))}</strong> · ×{basis}/{days}</td><td className="num cyan">{pct(fin.annualiseLinear(R, days, basis))}</td></tr>
        <tr><td><strong>{t(L('Compound (annual)', 'Bileşik (yıllık)'))}</strong> · (1+R)^({basis}/{days}) − 1</td><td className="num amber">{pct(fin.annualiseCompound(R, days, basis))}</td></tr>
        <tr><td><strong>{t(L('Continuous', 'Sürekli'))}</strong> · ln(1+R)·{basis}/{days}</td><td className="num">{pct(fin.annualiseContinuous(R, days, basis))}</td></tr>
      </tbody>
    </table>
  );
}

function FxTool() {
  const t = useT();
  const [sim, setSim] = useState(false);
  const S = useNum(1.085), rq = useNum(0.035), rb = useNum(0.025), d = useNum(90), Bq = useNum(360), Bb = useNum(360), Fmkt = useNum(1.0875), notional = useNum(10_000_000);
  const Fcip = fin.fxForwardCIP(S.v, rq.v, rb.v, d.v, Bq.v, Bb.v);
  const implied = fin.impliedQuoteYield(S.v, Fmkt.v, rb.v, d.v, Bq.v, Bb.v);
  return (
    <div className="grid g2">
      <div className="panel">
        <div className="panel-head"><h3>{t(L('Inputs — pair BASE/QUOTE', 'Girdiler — parite BAZ/KOTE'))}</h3><SimButton sim={sim} onFill={(r) => { setSim(true); S.set(String(+(r.int(30000, 45000) / 1000).toFixed(4))); rq.set(String(r.int(25, 50) / 100)); rb.set(String(r.int(30, 55) / 1000)); d.set(String(r.pick([30, 91, 182, 365]))); Bq.set('365'); Bb.set('360'); Fmkt.set(String(+(fin.fxForwardCIP(+S.s || 35, 0.4, 0.045, 91, 365, 360) * (1 + r.normal(0, 0.002))).toFixed(4))); }} /></div>
        <div className="row">
          <Field label={t(L('Spot S', 'Spot S'))} f={S} />
          <Field label={t(L('Quote rate r_q', 'Kote faizi r_q'))} f={rq} />
          <Field label={t(L('Base rate r_b', 'Baz faizi r_b'))} f={rb} />
          <Field label={t(L('Days', 'Gün'))} f={d} width={80} />
          <Field label={t(L('Quote basis', 'Kote bazı'))} f={Bq} width={80} />
          <Field label={t(L('Base basis', 'Baz bazı'))} f={Bb} width={80} />
        </div>
        <button className="btn sm mt" onClick={() => { Bq.set('365'); Bb.set('360'); }}>{t(L('USD/TRY bases: TRY 365, USD 360 (assumed — confirm with your desk)', 'USD/TRY bazları: TL 365, USD 360 (varsayım — masanızla teyit edin)'))}</button>
        <hr className="sep" />
        <div className="grid g2">
          <Stat k={t(L('CIP forward', 'KFP forward'))} v={fmtNum(Fcip, 'en', 5)} tone="cyan" />
          <Stat k={t(L('Forward points (×10⁴)', 'Forward puanı (×10⁴)'))} v={fin.forwardPoints(S.v, Fcip).toFixed(2)} />
        </div>
      </div>
      <div className="panel">
        <h3>{t(L('Implied yield & carry from a traded forward', 'İşlem gören forwarddan zımni getiri ve taşıma'))}</h3>
        <div className="row"><Field label={t(L('Market forward F', 'Piyasa forward F'))} f={Fmkt} /><Field label={t(L('Notional (base)', 'Nominal (baz)'))} f={notional} width={140} /></div>
        <div className="grid g2 mt">
          <Stat k={t(L('Implied quote-ccy yield (simple)', 'Zımni kote para getirisi (basit)'))} v={pct(implied)} tone="amber" />
          <Stat k={t(L('Basis vs entered r_q', 'Girilen r_q’ya göre baz'))} v={`${((implied - rq.v) * 10000).toFixed(1)} bp`} />
          <Stat k={t(L('Forward points', 'Forward puanı'))} v={fin.forwardPoints(S.v, Fmkt.v).toFixed(2)} />
          <Stat k={t(L('Swap points value (quote ccy)', 'Swap puanı değeri (kote para)'))} v={fmtNum((Fmkt.v - S.v) * notional.v, 'en', 2)} />
        </div>
        <AnnualTable R={Fmkt.v / S.v - 1} days={d.v} basis={Bq.v} />
        <p className="small faint">{t(L('Period return here is the raw forward premium F/S − 1 (excludes the base-currency leg); the implied yield above includes it.', 'Buradaki dönem getirisi ham forward primidir F/S − 1 (baz para bacağını içermez); yukarıdaki zımni getiri içerir.'))}</p>
      </div>
    </div>
  );
}

function FuturesTool() {
  const t = useT();
  const lang = useLang();
  const [sim, setSim] = useState(false);
  const S = useNum(100), F = useNum(103.2), d = useNum(60), B = useNum(365), div = useNum(0), fund = useNum(0.4);
  const mult = useNum(NaN), n = useNum(10), tick = useNum(NaN), commBp = useNum(NaN);
  const r = fin.impliedFinancing(S.v, F.v, d.v, B.v, div.v);
  const notional = F.v * mult.v * n.v;
  const tickVal = tick.v * mult.v;
  const comm = (notional * commBp.v) / 10000;
  const carryPnl = (r.linear - fund.v) * (S.v - div.v) * (d.v / B.v) * mult.v * n.v;
  return (
    <div className="grid g2">
      <div className="panel">
        <div className="panel-head"><h3>{t(L('Basis & implied funding', 'Baz ve zımni fonlama'))}</h3><SimButton sim={sim} onFill={(g) => { setSim(true); const s = g.int(2000, 15000) / 1; S.set(String(s)); d.set(String(g.pick([14, 30, 45, 60, 90]))); F.set(String(+(s * (1 + g.int(20, 55) / 100 * (+d.s || 45) / 365)).toFixed(2))); }} /></div>
        <div className="row">
          <Field label={t(L('Spot / index S', 'Spot / endeks S'))} f={S} />
          <Field label={t(L('Futures F', 'Vadeli F'))} f={F} />
          <Field label={t(L('Days to expiry', 'Vadeye gün'))} f={d} width={80} />
          <Field label={t(L('Basis (365/360)', 'Baz (365/360)'))} f={B} width={80} />
          <Field label={t(L('PV of dividends', 'Temettü BD'))} f={div} width={100} />
        </div>
        <div className="grid g2 mt">
          <Stat k={t(L('Basis F − S', 'Baz F − S'))} v={fmtNum(F.v - S.v, lang, 4)} tone="cyan" />
          <Stat k={t(L('Basis % of spot', 'Baz, spot’un %’si'))} v={pct(r.periodReturn)} />
        </div>
        <AnnualTable R={r.periodReturn} days={d.v} basis={B.v} />
      </div>
      <div className="panel">
        <h3>{t(L('Contract economics', 'Kontrat ekonomisi'))}</h3>
        <p className="small amber">{t(L('Enter the contract multiplier, tick size and commission from the official exchange / broker specification (e.g. Borsa İstanbul VİOP spec for BIST30 index or single-stock futures). Nothing is pre-filled to avoid stale values.', 'Kontrat çarpanını, fiyat adımını ve komisyonu resmi borsa / aracı kurum spesifikasyonundan girin (örn. BIST30 endeks veya pay vadeli için Borsa İstanbul VİOP spesifikasyonu). Eski değer riskine karşı hiçbir şey önceden doldurulmaz.'))}</p>
        <div className="row">
          <Field label={t(L('Multiplier', 'Çarpan'))} f={mult} width={90} />
          <Field label={t(L('Contracts', 'Kontrat'))} f={n} width={80} />
          <Field label={t(L('Tick size', 'Fiyat adımı'))} f={tick} width={90} />
          <Field label={t(L('Commission (bp of notional)', 'Komisyon (nominalin bp’si)'))} f={commBp} width={100} />
          <Field label={t(L('Your funding rate', 'Fonlama oranınız'))} f={fund} width={90} />
        </div>
        <div className="grid g2 mt">
          <Stat k={t(L('Notional', 'Nominal'))} v={Number.isFinite(notional) ? fmtNum(notional, lang, 2) : '—'} />
          <Stat k={t(L('Tick value / contract', 'Kontrat başı adım değeri'))} v={Number.isFinite(tickVal) ? fmtNum(tickVal, lang, 4) : '—'} />
          <Stat k={t(L('Round-trip commission', 'Gidiş-dönüş komisyon'))} v={Number.isFinite(comm) ? fmtNum(2 * comm, lang, 2) : '—'} />
          <Stat k={t(L('Cash-and-carry P&L vs funding (linear)', 'Fonlamaya göre nakit-ve-taşı K/Z (doğrusal)'))} v={Number.isFinite(carryPnl) ? fmtNum(carryPnl - (Number.isFinite(comm) ? 2 * comm : 0), lang, 2) : '—'} tone={carryPnl > 0 ? 'green' : 'red'} />
        </div>
        <p className="small faint mt">{t(L('If implied funding (linear) > your funding rate: sell futures / buy spot locks the spread (before costs, margin and dividend risk).', 'Zımni fonlama (doğrusal) > fonlama oranınız ise: vadeli sat / spot al spread’i kilitler (maliyet, teminat ve temettü riski öncesi).'))}</p>
      </div>
    </div>
  );
}

function OptionsTool() {
  const t = useT();
  const lang = useLang();
  const [model, setModel] = useState<'bsm' | 'b76'>('bsm');
  const S = useNum(100), K = useNum(100), T = useNum(0.25), r = useNum(0.05), q = useNum(0), sig = useNum(0.25);
  const mktPx = useNum(5), n = useNum(10), mo = useNum(100), mh = useNum(1);
  const c = fin.bsm({ S: S.v, K: K.v, T: T.v, r: r.v, q: q.v, sigma: sig.v, type: 'call' });
  const p = fin.bsm({ S: S.v, K: K.v, T: T.v, r: r.v, q: q.v, sigma: sig.v, type: 'put' });
  const b = { c: fin.black76(S.v, K.v, T.v, r.v, sig.v, 'call'), p: fin.black76(S.v, K.v, T.v, r.v, sig.v, 'put') };
  const iv = fin.impliedVol(mktPx.v, { S: S.v, K: K.v, T: T.v, r: r.v, q: q.v, type: 'call' });
  const hedge = -c.delta * n.v * mo.v / mh.v;
  return (
    <div className="grid g2">
      <div className="panel">
        <div className="panel-head"><h3>{t(L('Pricing', 'Fiyatlama'))}</h3><div className="seg"><button className={model === 'bsm' ? 'on' : ''} onClick={() => setModel('bsm')}>BSM</button><button className={model === 'b76' ? 'on' : ''} onClick={() => setModel('b76')}>Black-76</button></div></div>
        <div className="row">
          <Field label={model === 'bsm' ? 'S' : 'F'} f={S} width={90} />
          <Field label="K" f={K} width={90} />
          <Field label="T (y)" f={T} width={80} />
          <Field label="r (cont.)" f={r} width={80} />
          {model === 'bsm' && <Field label="q" f={q} width={80} />}
          <Field label="σ" f={sig} width={80} />
        </div>
        {model === 'bsm' ? (
          <table className="t mt">
            <thead><tr><th></th><th className="num">Call</th><th className="num">Put</th></tr></thead>
            <tbody>
              {(['price', 'delta', 'gamma', 'vega', 'theta', 'rho'] as const).map((k) => <tr key={k}><td>{k}{k === 'vega' ? ' (per 1.00 σ)' : k === 'theta' ? ' (per year)' : ''}</td><td className="num">{c[k].toFixed(5)}</td><td className="num">{p[k].toFixed(5)}</td></tr>)}
              <tr><td>d₁ / d₂</td><td className="num" colSpan={2}>{c.d1.toFixed(4)} / {c.d2.toFixed(4)}</td></tr>
            </tbody>
          </table>
        ) : (
          <table className="t mt"><tbody><tr><td>price</td><td className="num">{b.c.price.toFixed(5)}</td><td className="num">{b.p.price.toFixed(5)}</td></tr><tr><td>delta</td><td className="num">{b.c.delta.toFixed(5)}</td><td className="num">{b.p.delta.toFixed(5)}</td></tr></tbody></table>
        )}
        <p className="small faint mt">{t(L('Put–call parity residual', 'Alım–satım paritesi kalıntısı'))}: <span className="mono">{fin.parityResidual(c.price, p.price, S.v, K.v, r.v, q.v, T.v).toExponential(2)}</span> · {t(L('ATM straddle ≈ 0.8·S·σ·√T', 'ATM straddle ≈ 0,8·S·σ·√T'))} = {fin.atmStraddleApprox(S.v, sig.v, T.v).toFixed(3)} ({t(L('exact', 'kesin'))} {(c.price + p.price).toFixed(3)})</p>
      </div>
      <div className="panel">
        <h3>{t(L('Implied vol & delta hedge', 'Zımni vol ve delta hedge'))}</h3>
        <div className="row"><Field label={t(L('Market call price', 'Piyasa alım fiyatı'))} f={mktPx} /></div>
        <Stat k={t(L('Implied vol (bisection)', 'Zımni vol (ikiye bölme)'))} v={pct(iv, 2)} tone="cyan" />
        <hr className="sep" />
        <div className="row"><Field label={t(L('Option contracts (long calls)', 'Opsiyon kontratı (uzun alım)'))} f={n} width={90} /><Field label={t(L('Option multiplier', 'Opsiyon çarpanı'))} f={mo} width={90} /><Field label={t(L('Hedge-instrument multiplier', 'Hedge aracı çarpanı'))} f={mh} width={90} /></div>
        <div className="grid g2 mt">
          <Stat k={t(L('Hedge units', 'Hedge birimi'))} v={hedge.toFixed(2)} d={hedge < 0 ? t(L('sell', 'sat')) : t(L('buy', 'al'))} />
          <Stat k={t(L('Delta notional', 'Delta nominal'))} v={fmtNum(fin.deltaNotional(c.delta, n.v, mo.v, S.v), lang, 2)} />
          <Stat k={t(L('Gamma P&L for 1% move', '%1 hareket için gama K/Z'))} v={fmtNum(0.5 * c.gamma * (0.01 * S.v) ** 2 * n.v * mo.v, lang, 2)} />
          <Stat k={t(L('Vega per vol point', 'Vol puanı başına vega'))} v={fmtNum((c.vega / 100) * n.v * mo.v, lang, 2)} />
        </div>
      </div>
    </div>
  );
}

function BondTool() {
  const t = useT();
  const lang = useLang();
  const face = useNum(100), cpn = useNum(0.05), yrs = useNum(5), freq = useNum(2), y = useNum(0.06), dy = useNum(0.01), hold = useNum(10_000_000);
  const a = fin.bondAnalytics({ face: face.v, couponRate: cpn.v, years: yrs.v, freq: Math.max(1, Math.round(freq.v)) }, y.v);
  const exactNew = fin.bondAnalytics({ face: face.v, couponRate: cpn.v, years: yrs.v, freq: Math.max(1, Math.round(freq.v)) }, y.v + dy.v).price;
  const approx = a.price + fin.priceChangeApprox(a.price, a.modified, a.convexity, dy.v);
  return (
    <div className="panel">
      <div className="row">
        <Field label={t(L('Face', 'Nominal'))} f={face} width={80} />
        <Field label={t(L('Coupon rate', 'Kupon oranı'))} f={cpn} width={80} />
        <Field label={t(L('Years', 'Yıl'))} f={yrs} width={70} />
        <Field label={t(L('Payments/yr', 'Yıllık ödeme'))} f={freq} width={70} />
        <Field label={t(L('Yield', 'Getiri'))} f={y} width={80} />
        <Field label={t(L('Yield shock Δy', 'Getiri şoku Δy'))} f={dy} width={90} />
        <Field label={t(L('Position face', 'Pozisyon nominali'))} f={hold} width={130} />
      </div>
      <div className="grid g4 mt">
        <Stat k={t(L('Price', 'Fiyat'))} v={a.price.toFixed(4)} tone="cyan" />
        <Stat k={t(L('Macaulay duration', 'Macaulay durasyon'))} v={a.macaulay.toFixed(4)} />
        <Stat k={t(L('Modified duration', 'Modifiye durasyon'))} v={a.modified.toFixed(4)} />
        <Stat k={t(L('Convexity', 'Konvekslik'))} v={a.convexity.toFixed(3)} />
        <Stat k="DV01 / 100" v={a.dv01.toFixed(5)} />
        <Stat k={t(L('Position DV01', 'Pozisyon DV01'))} v={fmtNum((a.dv01 / face.v) * hold.v, lang, 2)} tone="amber" />
        <Stat k={t(L('New price (exact)', 'Yeni fiyat (kesin)'))} v={exactNew.toFixed(4)} />
        <Stat k={t(L('Duration + convexity approx', 'Durasyon + konvekslik yaklaşımı'))} v={approx.toFixed(4)} d={`${t(L('error', 'hata'))} ${(approx - exactNew).toFixed(5)}`} />
      </div>
    </div>
  );
}

function RiskTool() {
  const t = useT();
  const lang = useLang();
  const val = useNum(1_000_000), vol = useNum(0.02), conf = useNum(0.99), h = useNum(1);
  const p = useNum(0.55), odds = useNum(1);
  const risk = useNum(20000), stop = useNum(25), mult = useNum(10);
  const px = useNum(100), slipBp = useNum(5), feeBp = useNum(3), qty = useNum(1000), blockDisc = useNum(0.03);
  const equity = useNum(1_000_000), exposure = useNum(4_000_000), marginRate = useNum(0.15);
  const v = fin.parametricVaR(val.v, vol.v, conf.v, h.v);
  const kelly = fin.kellyBinary(p.v, odds.v);
  const cost = px.v * qty.v * ((slipBp.v + feeBp.v) / 10000);
  return (
    <div className="grid g2">
      <div className="panel">
        <h3>{t(L('Parametric VaR & ES (normal)', 'Parametrik RMD ve BK (normal)'))}</h3>
        <div className="row"><Field label={t(L('Position value', 'Pozisyon değeri'))} f={val} width={130} /><Field label={t(L('Daily vol', 'Günlük vol'))} f={vol} width={80} /><Field label={t(L('Confidence', 'Güven'))} f={conf} width={80} /><Field label={t(L('Horizon days', 'Ufuk gün'))} f={h} width={70} /></div>
        <div className="grid g3 mt"><Stat k="z" v={Number.isFinite(v.z) ? v.z.toFixed(4) : '—'} /><Stat k="VaR" v={fmtNum(v.var, lang, 0)} tone="red" /><Stat k="ES" v={fmtNum(v.es, lang, 0)} tone="red" /></div>
      </div>
      <div className="panel">
        <h3>Kelly</h3>
        <div className="row"><Field label="p" f={p} width={80} /><Field label={t(L('net odds b', 'net oran b'))} f={odds} width={80} /></div>
        <div className="grid g2 mt"><Stat k="f*" v={pct(kelly, 2)} tone={kelly > 0 ? 'green' : 'red'} /><Stat k={t(L('Half-Kelly', 'Yarım-Kelly'))} v={pct(kelly / 2, 2)} /></div>
      </div>
      <div className="panel">
        <h3>{t(L('Position sizing', 'Pozisyon büyüklüğü'))}</h3>
        <div className="row"><Field label={t(L('Risk budget', 'Risk bütçesi'))} f={risk} /><Field label={t(L('Stop (points)', 'Stop (puan)'))} f={stop} width={90} /><Field label={t(L('Multiplier', 'Çarpan'))} f={mult} width={90} /></div>
        <Stat k={t(L('Max contracts (floored)', 'Maks. kontrat (aşağı yuvarlı)'))} v={Number.isFinite(risk.v / (stop.v * mult.v)) ? Math.floor(risk.v / (stop.v * mult.v)) : '—'} tone="cyan" />
      </div>
      <div className="panel">
        <h3>{t(L('Slippage, costs & block discount', 'Kayma, maliyet ve blok iskonto'))}</h3>
        <div className="row"><Field label={t(L('Price', 'Fiyat'))} f={px} width={90} /><Field label={t(L('Quantity', 'Miktar'))} f={qty} width={90} /><Field label={t(L('Slippage bp', 'Kayma bp'))} f={slipBp} width={80} /><Field label={t(L('Fees bp', 'Ücret bp'))} f={feeBp} width={80} /><Field label={t(L('Block discount', 'Blok iskonto'))} f={blockDisc} width={90} /></div>
        <div className="grid g3 mt"><Stat k={t(L('Cost', 'Maliyet'))} v={fmtNum(cost, lang, 2)} /><Stat k={t(L('Block price', 'Blok fiyat'))} v={(px.v * (1 - blockDisc.v)).toFixed(4)} /><Stat k={t(L('Discount value', 'İskonto değeri'))} v={fmtNum(px.v * qty.v * blockDisc.v, lang, 2)} /></div>
      </div>
      <div className="panel">
        <h3>{t(L('Leverage & margin', 'Kaldıraç ve teminat'))}</h3>
        <div className="row"><Field label={t(L('Equity', 'Özsermaye'))} f={equity} width={130} /><Field label={t(L('Gross exposure', 'Brüt maruziyet'))} f={exposure} width={130} /><Field label={t(L('Initial margin rate', 'Başlangıç teminat oranı'))} f={marginRate} width={90} /></div>
        <div className="grid g3 mt"><Stat k={t(L('Leverage', 'Kaldıraç'))} v={`${(exposure.v / equity.v).toFixed(2)}×`} /><Stat k={t(L('Margin required', 'Gereken teminat'))} v={fmtNum(exposure.v * marginRate.v, lang, 0)} /><Stat k={t(L('Excess equity', 'Fazla özsermaye'))} v={fmtNum(equity.v - exposure.v * marginRate.v, lang, 0)} tone={equity.v >= exposure.v * marginRate.v ? 'green' : 'red'} /></div>
        <p className="small faint">{t(L('Enter the margin rate from your clearing house / broker.', 'Teminat oranını takas kurumunuzdan / aracınızdan girin.'))}</p>
      </div>
    </div>
  );
}

interface Pos { name: string; delta: number; gamma: number; dv01: number; }
function ScenarioTool() {
  const t = useT();
  const lang = useLang();
  const [pos, setPos] = useState<Pos[]>([{ name: 'Equity index (Δ notional)', delta: 5_000_000, gamma: -200_000, dv01: 0 }, { name: 'Bond (DV01)', delta: 0, gamma: 0, dv01: 4200 }]);
  const shocksS = [-0.1, -0.05, -0.02, 0, 0.02, 0.05, 0.1];
  const shocksY = [-100, -50, 0, 50, 100];
  const pnl = (dS: number, dYbp: number) => pos.reduce((s, p) => s + p.delta * dS + 0.5 * p.gamma * dS * dS * 100 - p.dv01 * dYbp, 0);
  return (
    <div className="panel">
      <p className="small muted">{t(L('Positions as risk sensitivities: delta notional (P&L per 100% move), gamma notional (P&L per (1%)² ×100 convexity) and DV01 (P&L per bp, long bonds lose when yields rise).', 'Pozisyonlar risk duyarlılıkları olarak: delta nominal (%100 hareket başına K/Z), gama nominal ((%1)² ×100 konvekslik) ve DV01 (bp başına K/Z; getiriler yükselince uzun tahvil kaybeder).'))}</p>
      <table className="t mt">
        <thead><tr><th>{t(L('Position', 'Pozisyon'))}</th><th className="num">Δ notional</th><th className="num">Γ</th><th className="num">DV01</th><th></th></tr></thead>
        <tbody>
          {pos.map((p, i) => (
            <tr key={i}>
              <td><input className="input" value={p.name} onChange={(e) => setPos(pos.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} /></td>
              {(['delta', 'gamma', 'dv01'] as const).map((k) => <td key={k} className="num"><input className="input mono" style={{ width: 120 }} value={p[k]} onChange={(e) => setPos(pos.map((x, j) => (j === i ? { ...x, [k]: parseFloat(e.target.value) || 0 } : x)))} /></td>)}
              <td><button className="btn sm danger" onClick={() => setPos(pos.filter((_, j) => j !== i))}>×</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <button className="btn sm mt" onClick={() => setPos([...pos, { name: 'New', delta: 0, gamma: 0, dv01: 0 }])}>{t(UI.add)}</button>
      <h3 className="mt">{t(L('P&L grid: spot shock × yield shock (bp)', 'K/Z tablosu: spot şoku × getiri şoku (bp)'))}</h3>
      <table className="t mt">
        <thead><tr><th>ΔS \ Δy</th>{shocksY.map((y) => <th key={y} className="num">{y > 0 ? '+' : ''}{y}</th>)}</tr></thead>
        <tbody>{shocksS.map((s) => <tr key={s}><td className="mono">{s > 0 ? '+' : ''}{(s * 100).toFixed(0)}%</td>{shocksY.map((y) => { const v = pnl(s, y); return <td key={y} className={`num ${v >= 0 ? 'green' : 'red'}`}>{fmtNum(v, lang, 0)}</td>; })}</tr>)}</tbody>
      </table>
    </div>
  );
}

function CalendarTool() {
  const t = useT();
  const [a, setA] = useState(() => new Date().toISOString().slice(0, 10));
  const [b, setB] = useState(() => new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10));
  const [hol, setHol] = useState('');
  const holidays = new Set(hol.split(/[\s,;]+/).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x)));
  const d0 = new Date(a + 'T00:00:00Z');
  const d1 = new Date(b + 'T00:00:00Z');
  const cal = Math.round((d1.getTime() - d0.getTime()) / 86400000);
  let biz = 0;
  for (let d = new Date(d0); d < d1; d.setUTCDate(d.getUTCDate() + 1)) {
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6 && !holidays.has(d.toISOString().slice(0, 10))) biz++;
  }
  // 30/360 (US/NASD simplified)
  const D1 = Math.min(30, d0.getUTCDate());
  const D2 = d1.getUTCDate() === 31 && D1 === 30 ? 30 : d1.getUTCDate();
  const d30360 = 360 * (d1.getUTCFullYear() - d0.getUTCFullYear()) + 30 * (d1.getUTCMonth() - d0.getUTCMonth()) + (D2 - D1);
  return (
    <div className="panel">
      <div className="row"><label className="field">{t(L('Start', 'Başlangıç'))}<input className="input" type="date" value={a} onChange={(e) => setA(e.target.value)} /></label><label className="field">{t(L('End', 'Bitiş'))}<input className="input" type="date" value={b} onChange={(e) => setB(e.target.value)} /></label></div>
      <label className="field mt">{t(L('Exchange holidays (YYYY-MM-DD, comma-separated) — paste from the official exchange calendar', 'Borsa tatilleri (YYYY-AA-GG, virgülle) — resmi borsa takviminden yapıştırın'))}<textarea rows={2} value={hol} onChange={(e) => setHol(e.target.value)} /></label>
      <div className="grid g4 mt">
        <Stat k={t(L('Calendar days', 'Takvim günü'))} v={cal} tone="cyan" />
        <Stat k={t(L('Business days', 'İş günü'))} v={biz} d={Lf('{0} holidays applied', '{0} tatil uygulandı', holidays.size)[useLang()]} />
        <Stat k="ACT/365" v={(cal / 365).toFixed(6)} />
        <Stat k="ACT/360" v={(cal / 360).toFixed(6)} />
        <Stat k="30/360" v={(d30360 / 360).toFixed(6)} />
        <Stat k={t(L('Business/252', 'İş günü/252'))} v={(biz / 252).toFixed(6)} />
      </div>
    </div>
  );
}
