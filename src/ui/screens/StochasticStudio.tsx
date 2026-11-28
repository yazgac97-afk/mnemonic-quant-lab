/** Stochastic Studio: simulated paths vs theory, Itô identities by Monte Carlo, and MC pricing error. */
import { useState } from 'react';
import { L, Lf, useT } from '../../i18n';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';
import { LineChart } from '../components/charts';
import { Choice, ErrorNote, Fields, KV, NumField, Section, SourceBadge, useCalc, useFmt } from '../components/fin';
import { Tex } from '../components/kit';
import { simulatePaths } from '../../engines/fin/quant';
import { itoChecks, mcCall } from '../../engines/stoch';
import { Shuffle } from 'lucide-react';

type Tab = 'paths' | 'ito' | 'mc';
const PALETTE = ['#4fc3d9', '#a594ff', '#7fd38a', '#f2b36b', '#ef8a73', '#9fb7ff', '#c79bff', '#e7c26b'];

export default function StochasticStudio(_: ScreenProps) {
  const t = useT();
  const [tab, setTab] = useState<Tab>('paths');
  return (
    <div className="col fade-in">
      <ModuleHeader id="stoch" chips={[]} />
      <div className="row between wrap gap-s">
        <div className="seg">
          <button className={tab === 'paths' ? 'on' : ''} onClick={() => setTab('paths')}>{t(L('Paths', 'Yollar'))}</button>
          <button className={tab === 'ito' ? 'on' : ''} onClick={() => setTab('ito')}>{t(L('Itô checks', 'Itô kontrolleri'))}</button>
          <button className={tab === 'mc' ? 'on' : ''} onClick={() => setTab('mc')}>{t(L('Monte Carlo error', 'Monte Carlo hatası'))}</button>
        </div>
        <SourceBadge kind="simulated" />
      </div>
      {tab === 'paths' ? <Paths /> : tab === 'ito' ? <Ito /> : <Mc />}
    </div>
  );
}

function Paths() {
  const t = useT(); const f = useFmt();
  const [model, setModel] = useState<'gbm' | 'abm' | 'ou'>('gbm');
  const [x0, setX0] = useState(100); const [mu, setMu] = useState(0.08); const [sigma, setSigma] = useState(0.3);
  const [T, setT] = useState(1); const [steps, setSteps] = useState(250); const [n, setN] = useState(2000);
  const [kappa, setKappa] = useState(3); const [theta, setTheta] = useState(90); const [seed, setSeed] = useState(7);
  const r = useCalc(() => simulatePaths({ model, x0, mu, sigma, T, steps, paths: n, seed, kappa, theta }), [model, x0, mu, sigma, T, steps, n, seed, kappa, theta]);
  const v = r.v;
  const stride = v ? Math.max(1, Math.floor(v.meanPath.length / 120)) : 1;
  const pts = (row: number[]) => row.filter((_, i) => i % stride === 0 || i === row.length - 1).map((y, i, a) => ({ x: (i === a.length - 1 ? 1 : (i * stride) / (row.length - 1)) * T, y }));
  const theoryMean = (tt: number) => (model === 'gbm' ? x0 * Math.exp(mu * tt) : model === 'abm' ? x0 + mu * tt : theta + (x0 - theta) * Math.exp(-kappa * tt));
  const series = v ? [
    ...v.paths.slice(0, 24).map((row, i) => ({ name: `#${i + 1}`, color: `color-mix(in srgb, ${PALETTE[i % PALETTE.length]} 45%, transparent)`, points: pts(row), quiet: true })),
    { name: t(L('sample mean', 'örneklem ortalaması')), color: 'var(--text)', points: pts(v.meanPath) },
    { name: t(L('theoretical mean', 'teorik ortalama')), color: 'var(--amber)', points: pts(v.meanPath).map((p) => ({ x: p.x, y: theoryMean(p.x) })) },
  ] : [];
  const sdeTex = model === 'gbm' ? 'dS_t = \\mu S_t\\,dt + \\sigma S_t\\,dW_t' : model === 'abm' ? 'dX_t = \\mu\\,dt + \\sigma\\,dW_t' : 'dX_t = \\kappa(\\theta - X_t)\\,dt + \\sigma\\,dW_t';
  return (
    <>
      <Section title={L('Model', 'Model')} right={<button className="btn sm" onClick={() => setSeed((s) => s + 1)}><Shuffle size={14} /> {t(L('New seed', 'Yeni tohum'))}</button>}>
        <Tex tex={sdeTex} block />
        <Fields>
          <Choice label={L('Process', 'Süreç')} value={model} onChange={setModel} options={[{ v: 'gbm', label: L('Geometric Brownian motion', 'Geometrik Brown hareketi') }, { v: 'abm', label: L('Arithmetic Brownian motion', 'Aritmetik Brown hareketi') }, { v: 'ou', label: L('Ornstein–Uhlenbeck', 'Ornstein–Uhlenbeck') }]} />
          <NumField label="X₀" value={x0} onChange={setX0} />
          {model !== 'ou' && <NumField label="μ" value={mu} onChange={setMu} hint={L('per year', 'yıllık')} />}
          {model === 'ou' && <NumField label="κ" value={kappa} onChange={setKappa} min={0.0001} />}
          {model === 'ou' && <NumField label="θ" value={theta} onChange={setTheta} />}
          <NumField label="σ" value={sigma} onChange={setSigma} min={0} />
          <NumField label="T" value={T} onChange={setT} unit="years" min={0} />
          <NumField label={L('Steps', 'Adım')} value={steps} onChange={setSteps} min={1} max={2000} />
          <NumField label={L('Paths', 'Yol')} value={n} onChange={setN} min={1} max={20000} />
        </Fields>
        <div className="small faint">{t(model === 'ou' ? L('Exact OU transition is used, so there is no discretisation bias.', 'Kesin OU geçişi kullanılır; ayrıklaştırma yanlılığı yoktur.') : model === 'gbm' ? L('Log-exact GBM step, so there is no discretisation bias.', 'Log-kesin GBM adımı; ayrıklaştırma yanlılığı yoktur.') : L('ABM increments are exact.', 'ABM artışları kesindir.'))}</div>
      </Section>
      <ErrorNote err={r.err} />
      {v && (
        <div className="grid g2">
          <Section title={Lf('{0} of {1} paths, mean and theory', '{1} yolun {0}’i, ortalama ve teori', Math.min(24, v.paths.length), n)}>
            <LineChart series={series} />
          </Section>
          <Section title={L('Terminal distribution: sample vs theory', 'Uç dağılım: örneklem ve teori')}>
            <KV rows={[
              [t(L('Mean', 'Ortalama')), `${f.num(v.sample.mean, 4)} ± ${f.num(1.96 * v.sample.se, 4)}`, `${t(L('theory', 'teori'))} ${f.num(v.theory.mean, 4)}`],
              [t(L('Variance', 'Varyans')), f.num(v.sample.variance, 4), `${t(L('theory', 'teori'))} ${f.num(v.theory.variance, 4)}`],
              ['q05 / q50 / q95', `${f.num(v.quantiles.q05, 2)} / ${f.num(v.quantiles.q50, 2)} / ${f.num(v.quantiles.q95, 2)}`],
            ]} />
            {model === 'gbm' && <p className="small muted">{t(Lf('Median {0} is below the mean {1}: under GBM the median is X₀e^((μ−σ²/2)T) = {2}.', 'Medyan {0} ortalama {1}’in altında: GBM’de medyan X₀e^((μ−σ²/2)T) = {2}.', f.num(v.quantiles.q50, 2), f.num(v.sample.mean, 2), f.num(x0 * Math.exp((mu - sigma * sigma / 2) * T), 2)))}</p>}
            <p className="small faint">{t(L('“±” is a 95% Monte Carlo band (1.96 standard errors). A different seed gives a different sample.', '“±” %95 Monte Carlo bandıdır (1,96 standart hata). Farklı tohum farklı örneklem verir.'))}</p>
          </Section>
        </div>
      )}
    </>
  );
}

function Ito() {
  const t = useT(); const f = useFmt();
  const [T, setT] = useState(1); const [sigma, setSigma] = useState(0.5); const [n, setN] = useState(5000); const [steps, setSteps] = useState(100); const [seed, setSeed] = useState(3);
  const r = useCalc(() => {
    if (!(T > 0) || !(n >= 10) || !(steps >= 1)) throw new Error('bad');
    return itoChecks(T, sigma, Math.min(50000, Math.round(n)), Math.min(2000, Math.round(steps)), seed);
  }, [T, sigma, n, steps, seed]);
  return (
    <>
      <Section title={L('Settings', 'Ayarlar')} right={<button className="btn sm" onClick={() => setSeed((s) => s + 1)}><Shuffle size={14} /> {t(L('New seed', 'Yeni tohum'))}</button>}>
        <Fields>
          <NumField label="T" value={T} onChange={setT} unit="years" min={0} />
          <NumField label="σ" value={sigma} onChange={setSigma} min={0} />
          <NumField label={L('Paths', 'Yol')} value={n} onChange={setN} min={10} max={50000} />
          <NumField label={L('Steps per path', 'Yol başına adım')} value={steps} onChange={setSteps} min={1} max={2000} />
        </Fields>
      </Section>
      {r.v ? (
        <Section title={L('Identity, theory, estimate', 'Özdeşlik, teori, tahmin')}>
          <table className="table small">
            <thead><tr><th>{t(L('Identity', 'Özdeşlik'))}</th><th>{t(L('Theory', 'Teori'))}</th><th>{t(L('Estimate ± 1.96 SE', 'Tahmin ± 1,96 SH'))}</th><th>z</th></tr></thead>
            <tbody>{r.v.map((x) => (
              <tr key={x.id}>
                <td><div>{t(x.name)}</div><Tex tex={x.tex} /></td>
                <td className="mono">{f.num(x.theory, 4)}</td>
                <td className="mono">{f.num(x.estimate, 4)} ± {f.num(1.96 * x.se, 4)}</td>
                <td className="mono" style={{ color: Math.abs(x.z) > 3 ? 'var(--red)' : undefined }}>{Number.isFinite(x.z) ? x.z.toFixed(2) : '—'}</td>
              </tr>
            ))}</tbody>
          </table>
          <p className="small muted">{t(L('The Itô sum evaluates W at the left end of each step; the midpoint (Stratonovich) sum telescopes to W_T²/2 exactly. Their difference, −T/2 on average, is the Itô correction. With fewer steps the quadratic variation is noisier around T.', 'Itô toplamı W’yi her adımın sol ucunda değerlendirir; orta nokta (Stratonovich) toplamı tam olarak W_T²/2’ye iner. Aradaki fark, ortalamada −T/2, Itô düzeltmesidir. Daha az adımla kuadratik varyasyon T etrafında daha gürültülüdür.'))}</p>
        </Section>
      ) : <div className="fin-err">{t(L('Need T > 0, at least 10 paths and 1 step.', 'T > 0, en az 10 yol ve 1 adım gerekir.'))}</div>}
    </>
  );
}

function Mc() {
  const t = useT(); const f = useFmt();
  const [S, setS] = useState(100); const [K, setK] = useState(105); const [T, setT] = useState(0.5); const [r, setR] = useState(0.3); const [sigma, setSigma] = useState(0.35); const [n, setN] = useState(20000); const [seed, setSeed] = useState(1);
  const res = useCalc(() => mcCall(S, K, T, r, sigma, Math.min(500000, n), seed), [S, K, T, r, sigma, n, seed]);
  const v = res.v;
  return (
    <>
      <Section title={L('European call under GBM', 'GBM altında Avrupa tipi alım')} right={<button className="btn sm" onClick={() => setSeed((s) => s + 1)}><Shuffle size={14} /> {t(L('New seed', 'Yeni tohum'))}</button>}>
        <Fields>
          <NumField label="S" value={S} onChange={setS} min={0} />
          <NumField label="K" value={K} onChange={setK} min={0} />
          <NumField label="T" value={T} onChange={setT} unit="years" min={0} />
          <NumField label="r" value={r} onChange={setR} hint={L('continuous, decimal (0.30 = 30%)', 'sürekli, ondalık (0,30 = %30)')} />
          <NumField label="σ" value={sigma} onChange={setSigma} min={0} hint={L('decimal', 'ondalık')} />
          <NumField label={L('Simulations', 'Simülasyon')} value={n} onChange={setN} min={10} max={500000} />
        </Fields>
      </Section>
      <ErrorNote err={res.err} />
      {v && (
        <div className="grid g2">
          <Section title={L('Estimate vs Black–Scholes', 'Tahmin ve Black–Scholes')}>
            <KV rows={[
              [t(L('Monte Carlo', 'Monte Carlo')), f.num(v.mean, 4), `SE ${f.num(v.se, 4)}`],
              [t(L('95% interval', '%95 aralık')), `[${f.num(v.ci95[0], 4)}, ${f.num(v.ci95[1], 4)}]`, v.exact >= v.ci95[0] && v.exact <= v.ci95[1] ? t(L('contains BSM', 'BSM’yi içeriyor')) : t(L('misses BSM (happens ~5% of seeds)', 'BSM’yi kaçırıyor (tohumların ~%5’inde olur)'))],
              ['Black–Scholes', f.num(v.exact, 4)],
              [t(L('Error / SE', 'Hata / SH')), f.num((v.mean - v.exact) / v.se, 2)],
            ]} />
            <p className="small faint">{t(L('Quadrupling the number of simulations halves the standard error.', 'Simülasyon sayısını dört katına çıkarmak standart hatayı yarıya indirir.'))}</p>
          </Section>
          <Section title={L('Convergence (log₂ n)', 'Yakınsama (log₂ n)')}>
            <LineChart series={[
              { name: 'MC', color: 'var(--cyan)', points: v.trace.filter((p) => p.n >= 16).map((p) => ({ x: Math.log2(p.n), y: p.est })) },
              { name: '+2SE', color: 'color-mix(in srgb, var(--cyan) 40%, transparent)', points: v.trace.filter((p) => p.n >= 16).map((p) => ({ x: Math.log2(p.n), y: p.est + 2 * p.se })) },
              { name: '−2SE', color: 'color-mix(in srgb, var(--cyan) 40%, transparent)', points: v.trace.filter((p) => p.n >= 16).map((p) => ({ x: Math.log2(p.n), y: p.est - 2 * p.se })) },
              { name: 'BSM', color: 'var(--amber)', points: v.trace.filter((p) => p.n >= 16).map((p) => ({ x: Math.log2(p.n), y: v.exact })) },
            ]} xLabels={(x) => `2^${Math.round(x)}`} />
          </Section>
        </div>
      )}
    </>
  );
}
