import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { L, Lf, useT } from '../../../i18n';
import { analyseStrategy, black76, bsm, crr, deltaHedgeSim, impliedVol, monteCarloEuropean, strategyTemplate, type Leg, type OptType, type StrategyId } from '../../../engines/fin/options';
import { bridges } from '../../../engines/fin/bridge';
import type { ScreenProps } from '../../routes';
import { ModuleHeader } from '../../components/visual';
import { LineChart } from '../../components/charts';
import { BridgePanel, Choice, ConventionBar, ErrorNote, Fields, KV, NumField, Section, SourceBadge, useCalc, useFmt } from '../../components/fin';

type Tab = 'strategy' | 'models' | 'hedge';
const STRATS: { id: StrategyId; label: L }[] = [
  ['long-call', 'Long call', 'Uzun alım'], ['short-call', 'Short call', 'Kısa alım'], ['long-put', 'Long put', 'Uzun satım'], ['short-put', 'Short put', 'Kısa satım'],
  ['covered-call', 'Covered call', 'Örtülü alım'], ['protective-put', 'Protective put', 'Koruyucu satım'], ['bull-call', 'Bull call spread', 'Boğa alım spread'], ['bear-call', 'Bear call spread', 'Ayı alım spread'],
  ['bull-put', 'Bull put spread', 'Boğa satım spread'], ['bear-put', 'Bear put spread', 'Ayı satım spread'], ['straddle', 'Straddle', 'Straddle'], ['strangle', 'Strangle', 'Strangle'],
  ['butterfly', 'Butterfly', 'Kelebek'], ['condor', 'Condor', 'Kondor'], ['iron-condor', 'Iron condor', 'Demir kondor'], ['calendar', 'Calendar spread', 'Takvim spread'],
  ['diagonal', 'Diagonal spread', 'Çapraz spread'], ['ratio', 'Ratio spread', 'Oran spread'], ['collar', 'Collar', 'Yaka (collar)'], ['risk-reversal', 'Risk reversal', 'Risk reversal'],
].map(([id, en, tr]) => ({ id: id as StrategyId, label: L(en, tr) }));

export default function OptionsLab({ sub }: ScreenProps) {
  const t = useT();
  const [tab, setTab] = useState<Tab>((['strategy', 'models', 'hedge'].includes(sub ?? '') ? sub : 'strategy') as Tab);
  return (
    <div className="col fade-in">
      <ModuleHeader id="options" />
      <div className="seg" role="tablist">{([['strategy', L('Strategy builder', 'Strateji kurucu')], ['models', L('Pricing models & Greeks', 'Fiyatlama modelleri ve Greekler')], ['hedge', L('Delta-hedging simulator', 'Delta hedge simülatörü')]] as [Tab, L][]).map(([id, l]) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{t(l)}</button>)}</div>
      {tab === 'strategy' && <Strategy />}
      {tab === 'models' && <Models />}
      {tab === 'hedge' && <Hedge />}
    </div>
  );
}

function Strategy() {
  const t = useT(); const f = useFmt();
  const [S, setS] = useState(100); const [iv, setIv] = useState(25); const [r, setR] = useState(3); const [q, setQ] = useState(0); const [days, setDays] = useState(30); const [mult, setMult] = useState(100);
  const [id, setId] = useState<StrategyId>('bull-call');
  const [legs, setLegs] = useState<Leg[]>(() => strategyTemplate('bull-call', 100, 0.25, 0.03, 0, 30));
  const load = (x: StrategyId) => { setId(x); setLegs(strategyTemplate(x, S, iv / 100, r / 100, q / 100, days)); };
  const res = useCalc(() => analyseStrategy({ legs, S, r: r / 100, q: q / 100, multiplier: mult }), [legs, S, r, q, mult]);
  const upd = (i: number, patch: Partial<Leg>) => setLegs(legs.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  return (
    <>
      <ConventionBar items={[L('premiums per unit; P&L × multiplier', 'primler birim başına; K/Z × çarpan'), L('rates continuous', 'oranlar sürekli'), L('days ÷ 365', 'gün ÷ 365'), L('vega per 1 vol point, theta per day', 'vega 1 vol puanı başına, teta günlük')]} />
      <div className="grid g2">
        <Section title={L('Market & template', 'Piyasa ve şablon')} right={<SourceBadge kind="manual" />}>
          <Fields>
            <NumField label={L('Underlying', 'Dayanak')} value={S} onChange={setS} min={0} />
            <NumField label={L('Implied vol (template)', 'Zımni vol (şablon)')} value={iv} onChange={setIv} unit="%" min={0} />
            <NumField label={L('Rate r', 'Faiz r')} value={r} onChange={setR} unit="%" /><NumField label={L('Dividend yield q', 'Temettü verimi q')} value={q} onChange={setQ} unit="%" />
            <NumField label={L('Days (template)', 'Gün (şablon)')} value={days} onChange={setDays} unit="days" min={1} />
            <NumField label={L('Contract multiplier', 'Kontrat çarpanı')} value={mult} onChange={setMult} min={1} />
            <Choice label={L('Strategy', 'Strateji')} value={id} onChange={load} options={STRATS.map((s) => ({ v: s.id, label: s.label }))} />
          </Fields>
          <p className="small faint">{t(L('Templates price premiums with BSM at the template volatility; overwrite any premium with your own quote.', 'Şablonlar primleri şablon volatilitesinde BSM ile fiyatlar; herhangi bir primin üstüne kendi kotasyonunuzu yazabilirsiniz.'))}</p>
        </Section>
        <Section title={L('Legs', 'Bacaklar')} right={<button className="btn sm" onClick={() => setLegs([...legs, { kind: 'call', side: 1, K: S, premium: 1, qty: 1, days, iv: iv / 100 }])}><Plus size={14} /> {t(L('Leg', 'Bacak'))}</button>}>
          <div className="table-scroll"><table className="t data legs">
            <thead><tr><th>{t(L('Type', 'Tür'))}</th><th>{t(L('Side', 'Yön'))}</th><th>K</th><th>{t(L('Premium', 'Prim'))}</th><th>{t(L('Qty', 'Adet'))}</th><th>{t(L('Days', 'Gün'))}</th><th>IV %</th><th /></tr></thead>
            <tbody>{legs.map((l, i) => (
              <tr key={i}>
                <td><select className="input" value={l.kind} onChange={(e) => upd(i, { kind: e.target.value as Leg['kind'] })}><option value="call">Call</option><option value="put">Put</option><option value="stock">{t(L('Stock', 'Hisse'))}</option></select></td>
                <td><select className="input" value={l.side} onChange={(e) => upd(i, { side: +e.target.value as 1 | -1 })}><option value={1}>{t(L('Long', 'Uzun'))}</option><option value={-1}>{t(L('Short', 'Kısa'))}</option></select></td>
                <td><input className="input mono" value={l.kind === 'stock' ? '—' : l.K} disabled={l.kind === 'stock'} onChange={(e) => upd(i, { K: +e.target.value.replace(',', '.') || 0 })} /></td>
                <td><input className="input mono" value={+l.premium.toFixed(4)} onChange={(e) => upd(i, { premium: +e.target.value.replace(',', '.') || 0 })} /></td>
                <td><input className="input mono" value={l.qty} onChange={(e) => upd(i, { qty: +e.target.value || 0 })} /></td>
                <td><input className="input mono" value={l.days} disabled={l.kind === 'stock'} onChange={(e) => upd(i, { days: +e.target.value || 0 })} /></td>
                <td><input className="input mono" value={+(l.iv * 100).toFixed(2)} disabled={l.kind === 'stock'} onChange={(e) => upd(i, { iv: (+e.target.value.replace(',', '.') || 0) / 100 })} /></td>
                <td><button className="btn sm ghost" aria-label="remove leg" onClick={() => setLegs(legs.filter((_, j) => j !== i))}><Trash2 size={13} /></button></td>
              </tr>
            ))}</tbody>
          </table></div>
        </Section>
      </div>
      <ErrorNote err={res.err} />
      {res.v && (
        <div className="grid g2">
          <Section title={res.v.singleExpiry ? L('P&L at expiry', 'Vadede K/Z') : L('P&L at the first expiry (later legs valued with BSM)', 'İlk vadede K/Z (sonraki bacaklar BSM ile)')}>
            {!res.v.singleExpiry && <div className="fin-warn small">{t(L('Legs have different expiries: this is not a single payoff diagram. Longer-dated legs are marked with BSM at their own IV on the first expiry date, so the curve depends on that volatility assumption.', 'Bacakların vadeleri farklı: bu tek bir getiri diyagramı değildir. Uzun vadeli bacaklar ilk vade tarihinde kendi IV’leriyle BSM üzerinden değerlenir; eğri bu volatilite varsayımına bağlıdır.'))}</div>}
            <LineChart series={[{ name: 'P&L', color: 'var(--accent-primary)', points: res.v.curve.map((p) => ({ x: p.S, y: p.pnl })) }, { name: '0', color: 'var(--border-default)', points: [{ x: res.v.curve[0].S, y: 0 }, { x: res.v.curve[res.v.curve.length - 1].S, y: 0 }] }]} xLabels={(x) => f.num(x, 0)} yFmt={(v) => f.num(v, 0)} />
            <KV rows={[
              [t(L('Net premium', 'Net prim')), `${f.num(Math.abs(res.v.netPremium), 2)} ${res.v.netPremium >= 0 ? t(L('credit (received)', 'alacak (alınan)')) : t(L('debit (paid)', 'borç (ödenen)'))}`],
              [t(L('Breakevens', 'Başabaş noktaları')), res.v.breakevens.length ? res.v.breakevens.map((x) => f.num(x, 2)).join(' · ') : '—'],
              [t(L('Maximum profit', 'Maksimum kâr')), Number.isFinite(res.v.maxProfit) ? f.num(res.v.maxProfit, 2) : t(L('unbounded', 'sınırsız'))],
              [t(L('Maximum loss', 'Maksimum zarar')), Number.isFinite(res.v.maxLoss) ? f.num(res.v.maxLoss, 2) : t(L('unbounded', 'sınırsız'))],
            ]} />
          </Section>
          <Section title={L('Position Greeks (today)', 'Pozisyon Greekleri (bugün)')}>
            <KV rows={[
              [t(L('Value (model)', 'Değer (model)')), f.num(res.v.greeks.value, 2)],
              ['Delta', f.num(res.v.greeks.delta, 2), t(L('underlying units (shares) equivalent', 'dayanak birimi (hisse) eşdeğeri'))],
              ['Gamma', f.num(res.v.greeks.gamma, 4), t(L('change in delta per 1.00 move in the underlying', 'dayanakta 1.00 hareket başına delta değişimi'))],
              ['Vega', f.num(res.v.greeks.vegaPerPoint, 2), t(L('per +1 volatility point', '+1 volatilite puanı başına'))],
              ['Theta', f.num(res.v.greeks.thetaPerDay, 2), t(L('per calendar day', 'takvim günü başına'))],
              ['Rho', f.num(res.v.greeks.rhoPerPoint, 2), t(L('per +1 percentage point in r', 'r’de +1 yüzde puan başına'))],
            ]} />
            <p className="small faint">{t(L('A negative delta is not an error: short calls, long puts and hedges are meant to have it.', 'Negatif delta hata değildir: kısa alımlar, uzun satımlar ve hedge’ler için amaçlanan durumdur.'))}</p>
          </Section>
        </div>
      )}
    </>
  );
}

function Models() {
  const t = useT(); const f = useFmt();
  const [S, setS] = useState(42); const [K, setK] = useState(40); const [days, setDays] = useState(182.5); const [r, setR] = useState(10); const [q, setQ] = useState(0); const [sig, setSig] = useState(20);
  const [type, setType] = useState<OptType>('call'); const [steps, setSteps] = useState(500); const [paths, setPaths] = useState(100000); const [seed, setSeed] = useState(42); const [mkt, setMkt] = useState(4.76);
  const T = days / 365;
  const res = useCalc(() => {
    const g = bsm({ S, K, T, r: r / 100, q: q / 100, sigma: sig / 100, type });
    const F = S * Math.exp(((r - q) / 100) * T);
    const t0 = performance.now();
    const mc = monteCarloEuropean({ S, K, T, r: r / 100, q: q / 100, sigma: sig / 100, type, paths, seed, antithetic: true });
    const mcMs = performance.now() - t0;
    return { g, b76: black76(F, K, T, r / 100, sig / 100, type), eu: crr({ S, K, T, r: r / 100, q: q / 100, sigma: sig / 100, type, steps, american: false }), am: crr({ S, K, T, r: r / 100, q: q / 100, sigma: sig / 100, type, steps, american: true }), mc, mcMs, F };
  }, [S, K, T, r, q, sig, type, steps, paths, seed]);
  const ivr = useCalc(() => impliedVol(mkt, { S, K, T, r: r / 100, q: q / 100, type }), [mkt, S, K, T, r, q, type]);
  return (
    <>
      <ConventionBar items={[L('continuous r and q', 'sürekli r ve q'), Lf('T = {0}/365', 'T = {0}/365', days), L('European unless stated', 'aksi belirtilmedikçe Avrupa tipi')]} />
      <div className="grid g2">
        <Section title={L('Inputs', 'Girdiler')} right={<SourceBadge kind="manual" />}>
          <Fields>
            <NumField label="S" value={S} onChange={setS} min={0} /><NumField label="K" value={K} onChange={setK} min={0} />
            <NumField label={L('Days', 'Gün')} value={days} onChange={setDays} unit="days" min={0} />
            <NumField label="r" value={r} onChange={setR} unit="%" /><NumField label="q" value={q} onChange={setQ} unit="%" /><NumField label="σ" value={sig} onChange={setSig} unit="%" min={0} />
            <Choice label={L('Type', 'Tür')} value={type} onChange={setType} options={[{ v: 'call', label: 'Call' }, { v: 'put', label: 'Put' }]} />
            <NumField label={L('Tree steps', 'Ağaç adımı')} value={steps} onChange={setSteps} min={1} max={5000} />
            <NumField label={L('MC paths', 'MC yolu')} value={paths} onChange={setPaths} min={100} max={2000000} /><NumField label={L('Seed', 'Tohum')} value={seed} onChange={setSeed} />
          </Fields>
          <ErrorNote err={res.err} />
          {res.v && <BridgePanel b={bridges.bsmCall(S, K, T, r / 100, q / 100, sig / 100)} title={L('BSM call — Excel & Python', 'BSM alım — Excel ve Python')} />}
        </Section>
        {res.v && (
          <Section title={L('Model comparison', 'Model karşılaştırması')}>
            <table className="t data"><tbody>
              <tr><td>BSM ({t(L('European', 'Avrupa'))})</td><td className="num mono">{f.num(res.v.g.price, 6)}</td></tr>
              <tr><td>Black-76 {t(L('on F = Se^{(r−q)T}', 'F = Se^{(r−q)T} üzerinde'))} = {f.num(res.v.F, 4)}</td><td className="num mono">{f.num(res.v.b76.price, 6)}</td></tr>
              <tr><td>CRR {t(L('European', 'Avrupa'))} ({steps})</td><td className="num mono">{f.num(res.v.eu.price, 6)}</td></tr>
              <tr><td>CRR {t(L('American', 'Amerikan'))} ({steps})</td><td className="num mono">{f.num(res.v.am.price, 6)} <span className="small faint">(+{f.num(res.v.am.earlyExercisePremium, 6)})</span></td></tr>
              <tr><td>Monte Carlo ({f.num(res.v.mc.samples, 0)}, {t(L('antithetic', 'antitetik'))})</td><td className="num mono">{f.num(res.v.mc.price, 6)} ± {f.num(res.v.mc.stdError, 6)}</td></tr>
            </tbody></table>
            <p className="small faint">{t(Lf('MC 95% CI [{0}, {1}] — runtime {2} ms. Precision is limited by the sample size: halve the SE with 4× paths.', 'MC %95 GA [{0}, {1}] — süre {2} ms. Kesinlik örneklem büyüklüğüyle sınırlı: SE’yi yarıya indirmek için 4× yol.', f.num(res.v.mc.ci95[0], 5), f.num(res.v.mc.ci95[1], 5), res.v.mcMs.toFixed(0)))}</p>
            <p className="small faint">{t(L('For American exercise use the CRR American row: BSM and Black-76 are European formulas and are never substituted for an American problem.', 'Amerikan kullanım için CRR Amerikan satırını kullanın: BSM ve Black-76 Avrupa formülleridir ve Amerikan bir problemin yerine konmaz.'))}</p>
            <KV rows={[
              ['Δ', f.num(res.v.g.delta, 5)], ['Γ', f.num(res.v.g.gamma, 5)],
              ['Vega', f.num(res.v.g.vegaPerPoint, 5), t(L('per vol point', 'vol puanı başına'))],
              ['Θ', `${f.num(res.v.g.thetaPerDay, 5)} / ${f.num(res.v.g.thetaPerYear, 4)}`, t(L('per day / per year', 'günlük / yıllık'))],
              ['ρ', f.num(res.v.g.rhoPerPoint, 5), t(L('per 1 pp of r', 'r’nin 1 yp’si başına'))],
              ['d₁ / d₂', res.v.g.d1 != null ? `${f.num(res.v.g.d1, 4)} / ${f.num(res.v.g.d2, 4)}` : '—'],
            ]} />
          </Section>
        )}
        <Section title={L('Implied volatility from a market price', 'Piyasa fiyatından zımni volatilite')}>
          <NumField label={L('Option price', 'Opsiyon fiyatı')} value={mkt} onChange={setMkt} min={0} />
          <ErrorNote err={ivr.err} />
          {ivr.v && <KV rows={[[t(L('Implied σ (BSM)', 'Zımni σ (BSM)')), f.pct(ivr.v.sigma, 3), t(Lf('{0} iterations (Newton + bisection)', '{0} iterasyon (Newton + ikiye bölme)', ivr.v.iterations))]]} />}
        </Section>
      </div>
    </>
  );
}

function Hedge() {
  const t = useT(); const f = useFmt();
  const [sigI, setSigI] = useState(20); const [sigR, setSigR] = useState(25); const [every, setEvery] = useState(1); const [cost, setCost] = useState(2); const [seed, setSeed] = useState(1); const [pos, setPos] = useState<1 | -1>(-1);
  const res = useCalc(() => deltaHedgeSim({ S0: 100, K: 100, T: 0.25, r: 0.03, q: 0, sigmaImplied: sigI / 100, sigmaRealized: sigR / 100, mu: 0.05, steps: 63, rehedgeEvery: every, costBpPerTrade: cost, position: pos, type: 'call', seed, contracts: 100 }), [sigI, sigR, every, cost, seed, pos]);
  return (
    <div className="grid g2">
      <Section title={L('Setup (100 ATM calls, 3 months, daily path)', 'Kurulum (100 ATM alım, 3 ay, günlük yol)')} right={<SourceBadge kind="simulated" />}>
        <Fields>
          <Choice label={L('Option position', 'Opsiyon pozisyonu')} value={pos} onChange={setPos} options={[{ v: -1, label: L('Short (sold at implied)', 'Kısa (zımni vol’dan satılmış)') }, { v: 1, label: L('Long (bought at implied)', 'Uzun (zımni vol’dan alınmış)') }]} />
          <NumField label={L('Implied vol (priced & hedged at)', 'Zımni vol (fiyat ve hedge)')} value={sigI} onChange={setSigI} unit="%" min={1} />
          <NumField label={L('Realised vol of the simulated path', 'Simüle yolun gerçekleşen vol’ü')} value={sigR} onChange={setSigR} unit="%" min={1} />
          <NumField label={L('Rehedge every N days', 'Her N günde hedge')} value={every} onChange={setEvery} min={1} max={63} />
          <NumField label={L('Cost per hedge trade', 'Hedge işlemi başına maliyet')} value={cost} onChange={setCost} unit="bp" min={0} />
          <NumField label={L('Path seed', 'Yol tohumu')} value={seed} onChange={setSeed} />
        </Fields>
        <p className="small faint">{t(L('Delta hedging removes first-order price risk only. With discrete rehedging, a gap between realised and implied volatility, and costs, the hedged book still has P&L — a short option loses when realised vol exceeds implied.', 'Delta hedge yalnızca birinci derece fiyat riskini kaldırır. Kesikli yeniden hedge, gerçekleşen ve zımni volatilite farkı ve maliyetlerle hedge’li defterin yine K/Z’si olur — kısa opsiyon, gerçekleşen vol zımniyi aşınca zarar eder.'))}</p>
      </Section>
      <Section title={L('Result', 'Sonuç')}>
        <ErrorNote err={res.err} />
        {res.v && (
          <>
            <LineChart series={[{ name: 'S', color: 'var(--accent-primary)', points: res.v.path.map((p, i) => ({ x: i, y: p.S })) }]} yFmt={(v) => f.num(v, 1)} />
            <KV rows={[
              [t(L('Final spot', 'Son spot')), f.num(res.v.ST, 2)],
              [t(L('Option P&L', 'Opsiyon K/Z')), f.num(res.v.optionPnL, 2)],
              [t(L('Hedge P&L', 'Hedge K/Z')), f.num(res.v.hedgePnL, 2)],
              [t(L('Financing', 'Fonlama')), f.num(res.v.financing, 2)],
              [t(L('Transaction costs', 'İşlem maliyetleri')), f.num(-res.v.costs, 2)],
              [<b key="t">{t(L('Total', 'Toplam'))}</b>, <b key="v">{f.num(res.v.total, 2)}</b>],
              [t(L('Hedge trades', 'Hedge işlemi')), String(res.v.hedgeTrades)],
            ]} />
          </>
        )}
      </Section>
    </div>
  );
}
