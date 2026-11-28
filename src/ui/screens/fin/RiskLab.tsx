import { useState } from 'react';
import { L, Lf, useT } from '../../../i18n';
import { covFromCorr, historicalVaR, kellyBinary, kellyPaths, kellySensitivity, minVarianceWeights, monteCarloVaR, parametricVaR, pca, performance, portfolioStats, type Freq } from '../../../engines/fin/quant';
import { bsm } from '../../../engines/fin/options';
import { bridges } from '../../../engines/fin/bridge';
import type { ScreenProps } from '../../routes';
import { ModuleHeader } from '../../components/visual';
import { BarChart, LineChart } from '../../components/charts';
import { BridgePanel, Choice, ConventionBar, ErrorNote, Fields, KV, NumField, Section, SourceBadge, useCalc, useFmt } from '../../components/fin';
import { parseNum } from '../../components/fin';

type Tab = 'portfolio' | 'var' | 'kelly' | 'perf' | 'stress';
const nums = (txt: string) => txt.split(/[\s;\t\n]+/).filter(Boolean).map((x) => parseNum(x)).filter((x): x is number => x != null);

export default function RiskLab({ sub }: ScreenProps) {
  const t = useT();
  const [tab, setTab] = useState<Tab>((['portfolio', 'var', 'kelly', 'perf', 'stress'].includes(sub ?? '') ? sub : 'portfolio') as Tab);
  return (
    <div className="col fade-in">
      <ModuleHeader id="risk" />
      <div className="seg" role="tablist">{([['portfolio', L('Portfolio', 'Portföy')], ['var', L('VaR & ES', 'RMD ve BK')], ['kelly', L('Kelly', 'Kelly')], ['perf', L('Performance', 'Performans')], ['stress', L('Stress test', 'Stres testi')]] as [Tab, L][]).map(([id, l]) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{t(l)}</button>)}</div>
      {tab === 'portfolio' && <Portfolio />}
      {tab === 'var' && <VaR />}
      {tab === 'kelly' && <Kelly />}
      {tab === 'perf' && <Perf />}
      {tab === 'stress' && <Stress />}
    </div>
  );
}

function Portfolio() {
  const t = useT(); const f = useFmt();
  const [names, setNames] = useState('Equity Bonds FX Gold');
  const [w, setW] = useState('40 30 20 10');
  const [mu, setMu] = useState('9 5 3 4');
  const [vol, setVol] = useState('18 7 10 15');
  const [corr, setCorr] = useState('1 0.1 0.3 0.05\n0.1 1 -0.2 0.2\n0.3 -0.2 1 0.1\n0.05 0.2 0.1 1');
  const [rf, setRf] = useState(2);
  const res = useCalc(() => {
    const ws = nums(w).map((x) => x / 100), ms = nums(mu).map((x) => x / 100), vs = nums(vol).map((x) => x / 100);
    const C = corr.trim().split(/\n+/).map(nums);
    const cov = covFromCorr(vs, C);
    const st = portfolioStats(ws, ms, cov, rf / 100);
    return { st, mv: minVarianceWeights(cov), pc: pca(cov), sum: ws.reduce((a, b) => a + b, 0), labels: names.split(/\s+/) };
  }, [names, w, mu, vol, corr, rf]);
  return (
    <>
      <ConventionBar items={[L('annual, decimal returns', 'yıllık, ondalık getiriler'), L('weights as % of capital', 'ağırlıklar sermayenin %’si'), L('short sales allowed in min-variance', 'min-varyansta açığa satış serbest')]} />
      <div className="grid g2">
        <Section title={L('Inputs', 'Girdiler')} right={<SourceBadge kind="manual" />}>
          {([[L('Names', 'Adlar'), names, setNames], [L('Weights %', 'Ağırlık %'), w, setW], [L('Expected return %', 'Beklenen getiri %'), mu, setMu], [L('Volatility %', 'Volatilite %'), vol, setVol]] as [L, string, (v: string) => void][]).map(([l, v, s]) => <label key={l.en} className="numfield"><span className="nf-label">{t(l)}</span><input className="input mono" value={v} onChange={(e) => s(e.target.value)} /></label>)}
          <label className="numfield"><span className="nf-label">{t(L('Correlation matrix (rows)', 'Korelasyon matrisi (satırlar)'))}</span><textarea className="input mono" rows={5} value={corr} onChange={(e) => setCorr(e.target.value)} /></label>
          <NumField label={L('Risk-free rate', 'Risksiz oran')} value={rf} onChange={setRf} unit="%" />
          <ErrorNote err={res.err} />
        </Section>
        {res.v && (
          <Section title={L('Risk', 'Risk')}>
            {Math.abs(res.v.sum - 1) > 1e-9 && <div className="fin-warn small">{t(Lf('Weights sum to {0}: the rest is cash (or leverage if above 100%).', 'Ağırlıklar toplamı {0}: kalan nakittir (100%’ün üzerindeyse kaldıraç).', f.pct(res.v.sum, 2)))}</div>}
            <KV rows={[
              [t(L('Expected return', 'Beklenen getiri')), f.pct(res.v.st.ret, 2)],
              [t(L('Volatility', 'Volatilite')), f.pct(res.v.st.vol, 2)],
              ['Sharpe', res.v.st.sharpe != null ? f.num(res.v.st.sharpe, 3) : '—'],
              [t(L('Smallest eigenvalue of Σ', 'Σ’nın en küçük özdeğeri')), res.v.st.minEig.toExponential(3), t(L('≥ 0 required: correlations must be mutually consistent.', '≥ 0 olmalı: korelasyonlar birbiriyle tutarlı olmalı.'))],
            ]} />
            <BarChart bars={res.v.st.contribPct.map((c, i) => ({ label: res.v!.labels[i] ?? `#${i + 1}`, value: c * 100, color: c >= 0 ? 'var(--accent-primary)' : 'var(--status-positive)' }))} yFmt={(v) => `${v.toFixed(0)}%`} />
            <p className="small faint">{t(L('Risk contribution = weight × marginal contribution; they sum to 100% of portfolio volatility. A negative contribution means the asset hedges the rest.', 'Risk katkısı = ağırlık × marjinal katkı; toplamı portföy volatilitesinin %100’üdür. Negatif katkı varlığın geri kalanı hedge ettiğini gösterir.'))}</p>
            <table className="t data"><thead><tr><th></th><th className="num">{t(L('Min-variance w', 'Min-varyans w'))}</th><th className="num">PC1</th><th className="num">PC2</th></tr></thead>
              <tbody>{res.v.mv.w.map((x, i) => <tr key={i}><td>{res.v!.labels[i] ?? `#${i + 1}`}</td><td className="num mono">{f.pct(x, 1)}</td><td className="num mono">{f.num(res.v!.pc[0]?.loadings[i], 3)}</td><td className="num mono">{f.num(res.v!.pc[1]?.loadings[i], 3)}</td></tr>)}
                <tr><td className="faint">{t(L('Variance share', 'Varyans payı'))}</td><td /><td className="num mono">{f.pct(res.v.pc[0]?.share, 1)}</td><td className="num mono">{f.pct(res.v.pc[1]?.share, 1)}</td></tr></tbody></table>
            <p className="small faint">{t(Lf('Condition number of Σ: {0}. Large values make min-variance weights very sensitive to input errors.', 'Σ’nın koşul sayısı: {0}. Büyük değerler min-varyans ağırlıklarını girdi hatalarına çok duyarlı yapar.', res.v.mv.cond.toExponential(2)))}</p>
          </Section>
        )}
      </div>
    </>
  );
}

function VaR() {
  const t = useT(); const f = useFmt();
  const [value, setValue] = useState(10_000_000); const [vol, setVol] = useState(1.2); const [conf, setConf] = useState(99); const [h, setH] = useState(10); const [sims, setSims] = useState(50000); const [seed, setSeed] = useState(5);
  const [hist, setHist] = useState('');
  const res = useCalc(() => {
    const sigma = (vol / 100) * Math.sqrt(h) * value;
    const p = parametricVaR(0, sigma, conf / 100);
    const mc = monteCarloVaR([value], [[(vol / 100) ** 2 * h]], conf / 100, sims, seed);
    const pnl = nums(hist);
    return { p, mc, hist: pnl.length ? historicalVaR(pnl, conf / 100) : null };
  }, [value, vol, conf, h, sims, seed, hist]);
  return (
    <>
      <ConventionBar items={[L('losses reported as positive numbers', 'zararlar pozitif sayı olarak'), Lf('√{0} time scaling (i.i.d. normal assumption)', '√{0} zaman ölçekleme (bağımsız normal varsayımı)', h), L('zero mean P&L', 'sıfır ortalamalı K/Z')]} />
      <div className="grid g2">
        <Section title={L('Position', 'Pozisyon')}>
          <Fields>
            <NumField label={L('Position value', 'Pozisyon değeri')} value={value} onChange={setValue} min={0} />
            <NumField label={L('Daily volatility', 'Günlük volatilite')} value={vol} onChange={setVol} unit="%" min={0} />
            <NumField label={L('Confidence', 'Güven')} value={conf} onChange={setConf} unit="%" min={50.1} max={99.99} />
            <NumField label={L('Horizon', 'Ufuk')} value={h} onChange={setH} unit="days" min={1} />
            <NumField label={L('MC simulations', 'MC simülasyon')} value={sims} onChange={setSims} min={1000} /><NumField label={L('Seed', 'Tohum')} value={seed} onChange={setSeed} />
          </Fields>
          <label className="numfield"><span className="nf-label">{t(L('Optional: your historical P&L observations (one per line, ≥ 20)', 'İsteğe bağlı: tarihsel K/Z gözlemleriniz (satır başına bir, ≥ 20)'))}</span><textarea className="input mono" rows={4} value={hist} onChange={(e) => setHist(e.target.value)} /></label>
          <ErrorNote err={res.err} />
        </Section>
        {res.v && (
          <Section title={L('Results', 'Sonuçlar')}>
            <table className="t data"><thead><tr><th>{t(L('Method', 'Yöntem'))}</th><th className="num">VaR</th><th className="num">ES</th></tr></thead><tbody>
              <tr><td>{t(L('Parametric normal', 'Parametrik normal'))} (z = {f.num(res.v.p.z, 4)})</td><td className="num mono">{f.num(res.v.p.var, 0)}</td><td className="num mono">{f.num(res.v.p.es, 0)}</td></tr>
              <tr><td>Monte Carlo ({f.num(res.v.mc.sims, 0)})</td><td className="num mono">{f.num(res.v.mc.var, 0)}<div className="small faint">[{f.num(res.v.mc.var95Band[0], 0)}, {f.num(res.v.mc.var95Band[1], 0)}]</div></td><td className="num mono">{f.num(res.v.mc.es, 0)}</td></tr>
              {res.v.hist && <tr><td>{t(L('Historical', 'Tarihsel'))} (n = {res.v.hist.n})</td><td className="num mono">{f.num(res.v.hist.var, 0)}</td><td className="num mono">{f.num(res.v.hist.es, 0)}</td></tr>}
            </tbody></table>
            <BridgePanel b={bridges.parametricVaR(value, vol / 100, res.v.p.z, h)} title={L('Parametric VaR — Excel & Python', 'Parametrik RMD — Excel ve Python')} />
            <p className="small faint">{t(L('VaR is a loss level exceeded with probability 1 − confidence under the model — not the maximum possible loss. Expected Shortfall is the average loss beyond VaR. √T scaling assumes independent, identically distributed returns.', 'RMD, model altında 1 − güven olasılığıyla aşılan bir zarar düzeyidir — mümkün olan en büyük zarar değildir. Beklenen Kayıp, RMD’nin ötesindeki ortalama zarardır. √T ölçekleme bağımsız ve özdeş dağılımlı getiri varsayar.'))}</p>
          </Section>
        )}
      </div>
    </>
  );
}

function Kelly() {
  const t = useT(); const f = useFmt();
  const [p, setP] = useState(55); const [b, setB] = useState(1); const [dp, setDp] = useState(5); const [frac, setFrac] = useState(50); const [bets, setBets] = useState(200); const [seed, setSeed] = useState(9);
  const res = useCalc(() => {
    const k = kellyBinary(p / 100, b);
    const sens = kellySensitivity(p / 100, b, dp / 100);
    const full = kellyPaths(p / 100, b, Math.max(0, k.f), bets, 40, seed);
    const part = kellyPaths(p / 100, b, Math.max(0, k.f) * frac / 100, bets, 40, seed);
    const med = (xs: number[]) => [...xs].sort((x, y) => x - y)[Math.floor(xs.length / 2)];
    return { k, sens, full: { mdd: med(full.map((x) => x.maxDD)), fin: med(full.map((x) => x.final)) }, part: { mdd: med(part.map((x) => x.maxDD)), fin: med(part.map((x) => x.final)) }, curve: full[0].curve };
  }, [p, b, dp, frac, bets, seed]);
  return (
    <div className="grid g2">
      <Section title={L('Binary bet', 'İkili bahis')}>
        <Fields>
          <NumField label={L('Win probability p', 'Kazanma olasılığı p')} value={p} onChange={setP} unit="%" min={0} max={100} />
          <NumField label={L('Net odds b (win per 1 staked)', 'Net oran b (1 birim başına kazanç)')} value={b} onChange={setB} min={0} />
          <NumField label={L('Uncertainty in p (±)', 'p’deki belirsizlik (±)')} value={dp} onChange={setDp} unit="pp" min={0} />
          <NumField label={L('Fractional Kelly', 'Kesirli Kelly')} value={frac} onChange={setFrac} unit="%" min={0} max={100} />
          <NumField label={L('Bets simulated', 'Simüle bahis')} value={bets} onChange={setBets} min={10} max={5000} /><NumField label={L('Seed', 'Tohum')} value={seed} onChange={setSeed} />
        </Fields>
        <ErrorNote err={res.err} />
        {res.v && <BridgePanel b={bridges.kelly(p / 100, b)} />}
      </Section>
      {res.v && (
        <Section title={L('Sizing and model risk', 'Büyüklük ve model riski')}>
          <KV rows={[
            [t(L('Full Kelly fraction', 'Tam Kelly oranı')), f.pct(res.v.k.f, 2), res.v.k.f <= 0 ? t(L('No positive edge: Kelly says do not bet.', 'Pozitif avantaj yok: Kelly bahis yapmayın der.')) : undefined],
            [t(L('Expected log-growth per bet', 'Bahis başına beklenen log büyüme')), f.num(res.v.k.growth, 5)],
            [t(L('Median max drawdown — full / fractional', 'Medyan maks. düşüş — tam / kesirli')), `${f.pct(res.v.full.mdd, 1)} / ${f.pct(res.v.part.mdd, 1)}`],
            [t(L('Median final wealth — full / fractional', 'Medyan son servet — tam / kesirli')), `${f.num(res.v.full.fin, 2)}× / ${f.num(res.v.part.fin, 2)}×`],
          ]} />
          <table className="t data"><thead><tr><th>p</th><th className="num">Kelly f</th><th className="num">{t(L('Δ vs estimate', 'Tahmine göre Δ'))}</th></tr></thead><tbody>
            {res.v.sens.map((s) => <tr key={s.p}><td className="mono">{f.pct(s.p, 1)}</td><td className="num mono">{f.pct(s.f, 2)}</td><td className="num mono">{f.pct(s.changeVsBase, 2)}</td></tr>)}
          </tbody></table>
          <LineChart series={[{ name: 'equity', color: 'var(--accent-primary)', points: res.v.curve.map((y, x) => ({ x, y })) }]} yFmt={(v) => `${v.toFixed(1)}×`} />
          <p className="small faint">{t(L('A small error in p moves the optimal fraction a lot; over-betting beyond 2× Kelly gives negative growth. This is an educational model, not a trading recommendation.', 'p’deki küçük bir hata optimal oranı çok değiştirir; 2× Kelly’nin ötesinde bahis negatif büyüme verir. Bu bir eğitim modelidir, alım-satım tavsiyesi değildir.'))}</p>
        </Section>
      )}
    </div>
  );
}

function Perf() {
  const t = useT(); const f = useFmt();
  const [txt, setTxt] = useState('1.2 -0.8 2.1 0.4 -1.5 0.9 1.1 -0.3 0.6 -2.2 1.8 0.7');
  const [freq, setFreq] = useState<Freq>('monthly'); const [rf, setRf] = useState(0);
  const res = useCalc(() => performance(nums(txt).map((x) => x / 100), freq, rf / 100), [txt, freq, rf]);
  return (
    <div className="grid g2">
      <Section title={L('Period returns (%)', 'Dönem getirileri (%)')} right={<SourceBadge kind="manual" />}>
        <textarea className="input mono" rows={6} value={txt} onChange={(e) => setTxt(e.target.value)} />
        <Fields><Choice label={L('Sampling frequency', 'Örnekleme sıklığı')} value={freq} onChange={setFreq} options={[{ v: 'daily', label: L('Daily (252)', 'Günlük (252)') }, { v: 'weekly', label: L('Weekly (52)', 'Haftalık (52)') }, { v: 'monthly', label: L('Monthly (12)', 'Aylık (12)') }, { v: 'annual', label: L('Annual', 'Yıllık') }]} /><NumField label={L('Risk-free (annual)', 'Risksiz (yıllık)')} value={rf} onChange={setRf} unit="%" /></Fields>
        <ErrorNote err={res.err} />
      </Section>
      {res.v && (
        <Section title={L('Statistics', 'İstatistikler')}>
          <KV rows={[
            [t(L('Arithmetic / geometric mean per period', 'Dönem başına aritmetik / geometrik ortalama')), `${f.pct(res.v.arithmeticMean, 3)} / ${f.pct(res.v.geometricMean, 3)}`],
            [t(L('Mean log return per period', 'Dönem başına ortalama log getiri')), f.pct(res.v.meanLog, 3)],
            [t(L('Total return / CAGR', 'Toplam getiri / YBBO')), `${f.pct(res.v.totalReturn, 2)} / ${f.pct(res.v.cagr, 2)}`],
            [t(L('Annualised volatility', 'Yıllık volatilite')), f.pct(res.v.volAnnual, 2)],
            ['Sharpe / Sortino', `${res.v.sharpe != null ? f.num(res.v.sharpe, 2) : '—'} / ${res.v.sortino != null ? f.num(res.v.sortino, 2) : '—'}`],
            [t(L('Max drawdown / Calmar', 'Maks. düşüş / Calmar')), `${f.pct(res.v.maxDrawdown, 2)} / ${res.v.calmar != null ? f.num(res.v.calmar, 2) : '—'}`],
            [t(L('Hit rate · avg win · avg loss', 'İsabet · ort. kazanç · ort. kayıp')), `${f.pct(res.v.hitRate, 1)} · ${f.pct(res.v.avgWin, 2)} · ${f.pct(res.v.avgLoss, 2)}`],
            [t(L('Profit factor · expectancy', 'Kâr faktörü · beklenti')), `${res.v.profitFactor != null ? f.num(res.v.profitFactor, 2) : '—'} · ${f.pct(res.v.expectancy, 3)}`],
          ]} />
          <p className="small faint">{t(Lf('{0} observations. Annualisation uses √{1} for volatility and the stated frequency for CAGR; with few observations every statistic is noisy.', '{0} gözlem. Yıllıklandırma volatilite için √{1} ve YBBO için belirtilen sıklığı kullanır; az gözlemle her istatistik gürültülüdür.', res.v.n, { daily: 252, weekly: 52, monthly: 12, annual: 1 }[freq]))}</p>
        </Section>
      )}
    </div>
  );
}

function Stress() {
  const t = useT(); const f = useFmt();
  const [S, setS] = useState(100); const [K, setK] = useState(100); const [days, setDays] = useState(60); const [vol, setVol] = useState(25); const [r, setR] = useState(3); const [n, setN] = useState(-1000);
  const [dS, setDS] = useState(-10); const [dV, setDV] = useState(10); const [dR, setDR] = useState(100);
  const res = useCalc(() => {
    const T = days / 365;
    const g = bsm({ S, K, T, r: r / 100, q: 0, sigma: vol / 100, type: 'call' });
    const dSabs = (S * dS) / 100;
    const first = n * (g.delta * dSabs + g.vegaPerPoint * dV + g.rhoPerPoint * (dR / 100));
    const second = first + n * 0.5 * g.gamma * dSabs * dSabs;
    const full = n * (bsm({ S: S + dSabs, K, T, r: (r + dR / 100) / 100, q: 0, sigma: (vol + dV) / 100, type: 'call' }).price - g.price);
    return { first, second, full };
  }, [S, K, days, vol, r, n, dS, dV, dR]);
  return (
    <div className="grid g2">
      <Section title={L('Option position and multi-factor shock', 'Opsiyon pozisyonu ve çok faktörlü şok')}>
        <Fields>
          <NumField label="S" value={S} onChange={setS} min={0} /><NumField label="K" value={K} onChange={setK} min={0} /><NumField label={L('Days', 'Gün')} value={days} onChange={setDays} unit="days" min={1} />
          <NumField label="σ" value={vol} onChange={setVol} unit="%" min={0} /><NumField label="r" value={r} onChange={setR} unit="%" />
          <NumField label={L('Calls held (negative = short)', 'Elde tutulan alım (negatif = kısa)')} value={n} onChange={setN} />
          <NumField label={L('Spot shock', 'Spot şoku')} value={dS} onChange={setDS} unit="%" /><NumField label={L('Vol shock', 'Vol şoku')} value={dV} onChange={setDV} unit="vol pts" /><NumField label={L('Rate shock', 'Faiz şoku')} value={dR} onChange={setDR} unit="bp" />
        </Fields>
      </Section>
      <Section title={L('Approximation vs full repricing', 'Yaklaşım vs tam yeniden fiyatlama')}>
        <ErrorNote err={res.err} />
        {res.v && <KV rows={[
          [t(L('First order (Δ, vega, ρ)', 'Birinci derece (Δ, vega, ρ)')), f.num(res.v.first, 2), f.num(res.v.first - res.v.full, 2) + ' ' + t(L('vs full', 'tama göre'))],
          [t(L('Second order (+ ½Γ dS²)', 'İkinci derece (+ ½Γ dS²)')), f.num(res.v.second, 2), f.num(res.v.second - res.v.full, 2) + ' ' + t(L('vs full', 'tama göre'))],
          [<b key="f">{t(L('Full BSM repricing', 'Tam BSM yeniden fiyatlama'))}</b>, <b key="v">{f.num(res.v.full, 2)}</b>],
        ]} />}
        <p className="small faint">{t(L('Omitted here: vanna/volga (cross and second-order vol terms), time decay during the shock, skew dynamics, correlation and liquidity. Large shocks make Taylor approximations unreliable.', 'Burada dahil edilmeyenler: vanna/volga (çapraz ve ikinci derece vol terimleri), şok sırasında zaman erimesi, skew dinamiği, korelasyon ve likidite. Büyük şoklarda Taylor yaklaşımları güvenilmez olur.'))}</p>
      </Section>
    </div>
  );
}
