import { useMemo, useState, type ReactNode } from 'react';
import { Rng } from '../../core/rng';
import { normCdf, normPdf } from '../../core/expr';
import { choose } from '../../engines/arena/generators';
import { L, Lf, UI, useT } from '../../i18n';
import { RichText, Stat, Tex } from '../components/kit';
import { LineChart, BarChart } from '../components/charts';
import { QuestionRunner } from '../components/QuestionRunner';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';

interface Topic {
  id: string;
  name: L;
  intuition: L;
  foundations: L;
  derivation: { title: L; tex: string[] };
  applications: L;
  memorise: L;
  nature: L; // exact vs approximation vs numerical
  viz: () => ReactNode;
  gens: string[];
  formulas: string[]; // vault ids
}

export const TOPICS: Topic[] = [
  {
    id: 'explog', name: L('Exponents & logarithms', 'Üsler ve logaritmalar'),
    intuition: L('Exponentials model repeated multiplication (growth); logarithms ask “how many multiplications?” and turn products into sums.', 'Üsteller tekrarlı çarpmayı (büyüme) modeller; logaritmalar “kaç çarpma?” diye sorar ve çarpımları toplamlara çevirir.'),
    foundations: L('$a^{m}a^{n}=a^{m+n}$, $(a^m)^n=a^{mn}$, $\\log(xy)=\\log x+\\log y$, $\\log_b x = \\ln x / \\ln b$, $e=\\lim_{n\\to\\infty}(1+1/n)^n$.', '$a^{m}a^{n}=a^{m+n}$, $(a^m)^n=a^{mn}$, $\\log(xy)=\\log x+\\log y$, $\\log_b x = \\ln x / \\ln b$, $e=\\lim_{n\\to\\infty}(1+1/n)^n$.'),
    derivation: { title: L('Why (eˣ)′ = eˣ', 'Neden (eˣ)′ = eˣ'), tex: ['e^x = \\sum_{k\\ge 0} \\frac{x^k}{k!}', '\\frac{d}{dx} e^x = \\sum_{k\\ge 1} \\frac{k x^{k-1}}{k!} = \\sum_{j\\ge 0}\\frac{x^j}{j!} = e^x', '\\ln(1+x) = x - \\tfrac{x^2}{2} + \\tfrac{x^3}{3} - \\cdots'] },
    applications: L('Continuous compounding, log returns, doubling times, decibels, order-of-magnitude estimation.', 'Sürekli bileşik, log getiriler, ikiye katlanma süreleri, desibel, büyüklük mertebesi tahmini.'),
    memorise: L('Anchor logs: log 2 ≈ .301, log 3 ≈ .477, log 7 ≈ .845; ln 2 ≈ .693, ln 10 ≈ 2.303.', 'Referans loglar: log 2 ≈ ,301, log 3 ≈ ,477, log 7 ≈ ,845; ln 2 ≈ ,693, ln 10 ≈ 2,303.'),
    nature: L('Powers of integers are exact; logs of non-powers and eˣ are approximations (Taylor series / known anchors).', 'Tam sayıların kuvvetleri kesindir; kuvvet olmayanların logaritması ve eˣ yaklaşıktır (Taylor serisi / referanslar).'),
    viz: () => <ExpViz />, gens: ['logs', 'expApprox', 'powers', 'sciNotation'], formulas: ['continuous', 'log-returns', 'rule-72'],
  },
  {
    id: 'comb', name: L('Combinatorics', 'Kombinatorik'),
    intuition: L('Count outcomes without listing them: multiply independent choices, divide out orderings that do not matter.', 'Sonuçları listelemeden sayın: bağımsız seçimleri çarpın, önemsiz sıralamaları bölün.'),
    foundations: L('Permutations $n!/(n-k)!$; combinations $\\binom{n}{k}$; multinomial $n!/\\prod k_i!$; Pascal: $\\binom{n}{k}=\\binom{n-1}{k-1}+\\binom{n-1}{k}$.', 'Permütasyon $n!/(n-k)!$; kombinasyon $\\binom{n}{k}$; multinom $n!/\\prod k_i!$; Pascal: $\\binom{n}{k}=\\binom{n-1}{k-1}+\\binom{n-1}{k}$.'),
    derivation: { title: L('Why C(n,k) = n!/(k!(n−k)!)', 'Neden C(n,k) = n!/(k!(n−k)!)'), tex: ['\\text{ordered selections} = \\frac{n!}{(n-k)!}', '\\text{each unordered set appears } k! \\text{ times}', '\\Rightarrow \\binom{n}{k} = \\frac{n!}{k!(n-k)!}'] },
    applications: L('Card and dice odds, portfolio selection counts, binomial trees.', 'Kart ve zar olasılıkları, portföy seçim sayıları, binom ağaçları.'),
    memorise: L('Row 5 of Pascal: 1 5 10 10 5 1; C(52,5) = 2,598,960.', 'Pascal 5. satır: 1 5 10 10 5 1; C(52,5) = 2.598.960.'),
    nature: L('Exact integer arithmetic (BigInt).', 'Kesin tam sayı aritmetiği (BigInt).'),
    viz: () => <PascalViz />, gens: ['combinatorics', 'coins', 'cards'], formulas: ['binomial'],
  },
  {
    id: 'bayes', name: L('Probability, conditional probability & Bayes', 'Olasılık, koşullu olasılık ve Bayes'),
    intuition: L('Conditioning shrinks the universe to the cases where the evidence is true; base rates decide how much a positive signal is worth.', 'Koşullama evreni kanıtın doğru olduğu durumlara daraltır; taban oranlar pozitif bir sinyalin değerini belirler.'),
    foundations: L('$P(A|B)=P(A\\cap B)/P(B)$; total probability $P(B)=\\sum_i P(B|A_i)P(A_i)$; independence $P(A\\cap B)=P(A)P(B)$.', '$P(A|B)=P(A\\cap B)/P(B)$; toplam olasılık $P(B)=\\sum_i P(B|A_i)P(A_i)$; bağımsızlık $P(A\\cap B)=P(A)P(B)$.'),
    derivation: { title: L('Bayes from the product rule', 'Çarpım kuralından Bayes'), tex: ['P(A\\cap B) = P(A|B)P(B) = P(B|A)P(A)', 'P(A|B) = \\frac{P(B|A)P(A)}{P(B)}'] },
    applications: L('Signal evaluation, updating fair value on order flow, model risk.', 'Sinyal değerlendirme, emir akışında adil değeri güncelleme, model riski.'),
    memorise: L('“True hits over all hits.”', '“Gerçek isabetler bölü tüm isabetler.”'),
    nature: L('Exact rational answers.', 'Kesin rasyonel cevaplar.'),
    viz: () => <BayesViz />, gens: ['bayes', 'urn', 'cards', 'dice'], formulas: ['bayes'],
  },
  {
    id: 'ev', name: L('Expected value, variance & covariance', 'Beklenen değer, varyans ve kovaryans'),
    intuition: L('Expectation is the long-run average; variance measures spread; covariance measures co-movement.', 'Beklenti uzun dönem ortalamasıdır; varyans yayılımı, kovaryans birlikte hareketi ölçer.'),
    foundations: L('$E[aX+bY]=aE[X]+bE[Y]$; $\\mathrm{Var}(X)=E[X^2]-E[X]^2$; $\\mathrm{Var}(X+Y)=\\mathrm{Var}X+\\mathrm{Var}Y+2\\mathrm{Cov}(X,Y)$; $\\rho=\\mathrm{Cov}/(\\sigma_X\\sigma_Y)$.', '$E[aX+bY]=aE[X]+bE[Y]$; $\\mathrm{Var}(X)=E[X^2]-E[X]^2$; $\\mathrm{Var}(X+Y)=\\mathrm{Var}X+\\mathrm{Var}Y+2\\mathrm{Kov}(X,Y)$; $\\rho=\\mathrm{Kov}/(\\sigma_X\\sigma_Y)$.'),
    derivation: { title: L('Sum of n dice', 'n zarın toplamı'), tex: ['E[X_i] = 3.5,\\quad \\mathrm{Var}(X_i) = \\tfrac{35}{12}', 'E\\left[\\sum X_i\\right] = 3.5n,\\quad \\mathrm{Var}\\left(\\sum X_i\\right) = \\tfrac{35n}{12}'] },
    applications: L('Pricing bets, market-making fair values, portfolio risk.', 'Bahis fiyatlama, piyasa yapıcılık adil değerleri, portföy riski.'),
    memorise: L('One die: mean 3.5, variance 35/12 ≈ 2.92, sd ≈ 1.71.', 'Bir zar: ortalama 3,5, varyans 35/12 ≈ 2,92, ss ≈ 1,71.'),
    nature: L('Exact for discrete distributions.', 'Ayrık dağılımlar için kesin.'),
    viz: () => <DiceSumViz />, gens: ['expectedValue', 'evGames', 'dice'], formulas: ['ev', 'portfolio-var', 'correlation'],
  },
  {
    id: 'normal', name: L('Statistics & the normal distribution', 'İstatistik ve normal dağılım'),
    intuition: L('Sums of many small independent effects look normal (CLT); one sigma ≈ 68%, two ≈ 95%.', 'Birçok küçük bağımsız etkinin toplamı normal görünür (MLT); bir sigma ≈ %68, iki ≈ %95.'),
    foundations: L('$\\varphi(z)=e^{-z^2/2}/\\sqrt{2\\pi}$, $\\Phi(z)=\\int_{-\\infty}^z\\varphi$, $Z=(X-\\mu)/\\sigma$.', '$\\varphi(z)=e^{-z^2/2}/\\sqrt{2\\pi}$, $\\Phi(z)=\\int_{-\\infty}^z\\varphi$, $Z=(X-\\mu)/\\sigma$.'),
    derivation: { title: L('Standardisation', 'Standartlaştırma'), tex: ['P(X<x) = P\\left(\\frac{X-\\mu}{\\sigma} < \\frac{x-\\mu}{\\sigma}\\right) = \\Phi\\left(\\frac{x-\\mu}{\\sigma}\\right)'] },
    applications: L('VaR, option pricing (N(d₁), N(d₂)), confidence intervals, z-tests.', 'RMD, opsiyon fiyatlama (N(d₁), N(d₂)), güven aralıkları, z-testleri.'),
    memorise: L('1.645 (95% one-sided), 1.96 (95% two-sided), 2.326 (99% one-sided).', '1,645 (%95 tek yönlü), 1,96 (%95 çift yönlü), 2,326 (%99 tek yönlü).'),
    nature: L('Φ has no elementary closed form — values here are numerical approximations; mental answers use anchors.', 'Φ’nin temel kapalı formu yoktur — buradaki değerler sayısal yaklaşımlardır; zihinsel cevaplar referans değerler kullanır.'),
    viz: () => <NormalViz />, gens: ['zscore'], formulas: ['var', 'bsm-call'],
  },
  {
    id: 'calc', name: L('Calculus', 'Kalkülüs'),
    intuition: L('The derivative is the instantaneous slope; the integral accumulates area. They are inverse operations (fundamental theorem).', 'Türev anlık eğimdir; integral alanı biriktirir. Birbirinin tersidir (temel teorem).'),
    foundations: L('$f\'(x)=\\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}$; $\\int_a^b f = F(b)-F(a)$; chain rule $(f\\circ g)\'=f\'(g)g\'$.', '$f\'(x)=\\lim_{h\\to 0}\\frac{f(x+h)-f(x)}{h}$; $\\int_a^b f = F(b)-F(a)$; zincir kuralı $(f\\circ g)\'=f\'(g)g\'$.'),
    derivation: { title: L('Power rule from the limit', 'Limitten kuvvet kuralı'), tex: ['\\frac{(x+h)^n - x^n}{h} = n x^{n-1} + \\binom{n}{2}x^{n-2}h + \\cdots', '\\xrightarrow{h\\to 0} n x^{n-1}'] },
    applications: L('Greeks are derivatives (Δ = ∂V/∂S, Γ = ∂²V/∂S²); duration is −(1/P)dP/dy; optimisation.', 'Greekler türevdir (Δ = ∂V/∂S, Γ = ∂²V/∂S²); durasyon −(1/P)dP/dy; optimizasyon.'),
    memorise: L('Taylor: f(x+h) ≈ f + f′h + ½f″h² — the template for delta–gamma and duration–convexity.', 'Taylor: f(x+h) ≈ f + f′h + ½f″h² — delta–gama ve durasyon–konvekslik şablonu.'),
    nature: L('Polynomial derivatives and integrals are exact; general integrals may need numerical methods.', 'Polinom türev ve integralleri kesindir; genel integraller sayısal yöntem gerektirebilir.'),
    viz: () => <TangentViz />, gens: ['derivative', 'integral'], formulas: ['convexity', 'gamma'],
  },
  {
    id: 'linalg', name: L('Linear algebra', 'Doğrusal cebir'),
    intuition: L('A matrix is a linear map; its determinant is the signed area/volume scale factor; eigenvectors are directions it only stretches.', 'Bir matris doğrusal bir dönüşümdür; determinantı işaretli alan/hacim ölçek çarpanıdır; özvektörler yalnızca gerdiği yönlerdir.'),
    foundations: L('$\\det\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}=ad-bc$; $A\\mathbf{v}=\\lambda\\mathbf{v}$; covariance matrices are symmetric positive semi-definite.', '$\\det\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}=ad-bc$; $A\\mathbf{v}=\\lambda\\mathbf{v}$; kovaryans matrisleri simetrik pozitif yarı tanımlıdır.'),
    derivation: { title: L('Portfolio variance in matrix form', 'Matris formunda portföy varyansı'), tex: ['\\sigma_p^2 = \\mathbf{w}^\\top \\Sigma\\, \\mathbf{w}', '\\Sigma = \\begin{pmatrix}\\sigma_1^2 & \\rho\\sigma_1\\sigma_2\\\\ \\rho\\sigma_1\\sigma_2 & \\sigma_2^2\\end{pmatrix}'] },
    applications: L('Portfolio risk, factor models, PCA of yield curves, regression.', 'Portföy riski, faktör modelleri, getiri eğrilerinin PCA’sı, regresyon.'),
    memorise: L('2×2 inverse: swap diagonal, negate off-diagonal, divide by det.', '2×2 ters: köşegeni değiştir, köşegen dışını negatifle, det’e böl.'),
    nature: L('Exact for integer matrices.', 'Tam sayı matrisleri için kesin.'),
    viz: () => <MatrixViz />, gens: ['det'], formulas: ['portfolio-var'],
  },
  {
    id: 'stoch', name: L('Stochastic processes & time scaling', 'Stokastik süreçler ve zaman ölçekleme'),
    intuition: L('Random walks spread like √t; geometric Brownian motion is the random walk of log prices — the basis of BSM.', 'Rastgele yürüyüşler √t gibi yayılır; geometrik Brown hareketi log fiyatların rastgele yürüyüşüdür — BSM’nin temeli.'),
    foundations: L('$dS = \\mu S\\,dt + \\sigma S\\,dW$; $\\ln S_T \\sim N(\\ln S_0 + (\\mu - \\sigma^2/2)T, \\sigma^2 T)$; $\\mathrm{Var}(W_t)=t$.', '$dS = \\mu S\\,dt + \\sigma S\\,dW$; $\\ln S_T \\sim N(\\ln S_0 + (\\mu - \\sigma^2/2)T, \\sigma^2 T)$; $\\mathrm{Var}(W_t)=t$.'),
    derivation: { title: L('Why the −σ²/2 drift (Itô)', 'Neden −σ²/2 sürüklenme (Itô)'), tex: ['d\\ln S = \\frac{dS}{S} - \\frac{1}{2}\\frac{(dS)^2}{S^2}', '= (\\mu - \\tfrac12\\sigma^2)\\,dt + \\sigma\\, dW'] },
    applications: L('Option pricing, VaR scaling, volatility conversion, simulation.', 'Opsiyon fiyatlama, RMD ölçekleme, volatilite dönüşümü, simülasyon.'),
    memorise: L('Daily vol ≈ annual/16.', 'Günlük vol ≈ yıllık/16.'),
    nature: L('Path simulation is Monte Carlo (numerical); √T scaling is exact under i.i.d. increments.', 'Yol simülasyonu Monte Carlo’dur (sayısal); √T ölçekleme bağımsız artışlar altında kesindir.'),
    viz: () => <GbmViz />, gens: ['volScale'], formulas: ['vol-scaling', 'straddle'],
  },
  {
    id: 'finmath', name: L('Financial mathematics', 'Finansal matematik'),
    intuition: L('Everything is discounted cash flow plus no-arbitrage; conventions (day count, compounding) change the numbers, never the economics.', 'Her şey iskontolanmış nakit akışı artı arbitrajsızlıktır; konvansiyonlar (gün sayımı, bileşiklik) rakamları değiştirir, ekonomiyi değil.'),
    foundations: L('$PV=\\sum CF_t\\,DF_t$; $F = S e^{(r-q)T}$; CIP; put–call parity.', '$PV=\\sum CF_t\\,DF_t$; $F = S e^{(r-q)T}$; KFP; alım–satım paritesi.'),
    derivation: { title: L('Cash-and-carry', 'Nakit-ve-taşı'), tex: ['\\text{Buy } S \\text{ funded at } r,\\ \\text{sell } F:\\quad \\Pi_T = F - S e^{(r-q)T}', '\\text{No arbitrage} \\Rightarrow F = S e^{(r-q)T}'] },
    applications: L('Futures basis, FX forwards, bond pricing, swaps — see the Trading & Derivatives Lab.', 'Vadeli baz, döviz forward, tahvil fiyatlama, swaplar — Trading ve Türev Lab’a bakın.'),
    memorise: L('Three annualisations: linear, compound, continuous — label every rate.', 'Üç yıllıklandırma: doğrusal, bileşik, sürekli — her oranı etiketleyin.'),
    nature: L('Mixed: exact rational for simple-interest problems; approximations for compounding mental math.', 'Karışık: basit faiz problemlerinde kesin rasyonel; bileşik zihinsel hesapta yaklaşık.'),
    viz: () => <AnnualisationViz />, gens: ['compoundInt', 'discountFactor', 'cagr', 'futuresBasis', 'forwardPoints'], formulas: ['annualise-linear', 'annualise-compound', 'annualise-continuous', 'futures-fair'],
  },
];

export default function AdvMath({ sub, go }: ScreenProps) {
  const t = useT();
  const topic = TOPICS.find((x) => x.id === sub);
  if (topic) return <TopicView tp={topic} onBack={() => go('advmath')} go={go} />;
  return (
    <div className="col fade-in">
      <ModuleHeader id="advmath" chips={[{ k: t(L('Topics', 'Konu')), v: TOPICS.length }]} />
      <div className="panel">
        <div className="panel-head"><h2>{t(L('Topics', 'Konular'))}</h2><span className="small faint">{t(L('Intuition → foundations → derivation → visualisation → practice', 'Sezgi → temeller → türetme → görselleştirme → pratik'))}</span></div>
        <div className="grid gauto">{TOPICS.map((tp) => <button key={tp.id} className="list-item" onClick={() => go('advmath', tp.id)}><strong>{t(tp.name)}</strong><div className="small muted">{t(tp.intuition).slice(0, 110)}…</div></button>)}</div>
      </div>
    </div>
  );
}

function TopicView({ tp, onBack, go }: { tp: Topic; onBack: () => void; go: ScreenProps['go'] }) {
  const t = useT();
  const [practice, setPractice] = useState<number | null>(null);
  if (practice === 0) return <QuestionRunner module="advmath" game={`adv:${tp.id}`} mode="progressive" gens={tp.gens} onExit={() => setPractice(null)} title={tp.name} />;
  if (practice != null) return <QuestionRunner module="advmath" game={`adv:${tp.id}`} mode="fixed" questionCount={8} fixedLevel={practice} gens={tp.gens} onExit={() => setPractice(null)} title={tp.name} />;
  return (
    <div className="col fade-in">
      <div className="panel"><div className="row"><button className="btn sm ghost" onClick={onBack}>← {t(UI.back)}</button><h2>{t(tp.name)}</h2></div></div>
      <div className="grid g2">
        <div className="panel"><div className="tiny cyan">{t(L('Intuition', 'Sezgi'))}</div><p>{t(tp.intuition)}</p></div>
        <div className="panel"><div className="tiny cyan">{t(L('Foundations', 'Temeller'))}</div><p><RichText text={t(tp.foundations)} /></p></div>
      </div>
      <div className="grid g2">
        <div className="panel"><div className="tiny cyan">{t(L('Derivation', 'Türetme'))} · {t(tp.derivation.title)}</div>{tp.derivation.tex.map((x, i) => <div key={i} className="mt" style={{ overflowX: 'auto' }}><Tex tex={x} block /></div>)}</div>
        <div className="panel"><div className="tiny cyan">{t(L('Interactive visualisation', 'Etkileşimli görselleştirme'))}</div>{tp.viz()}</div>
      </div>
      <div className="grid g3">
        <div className="panel"><div className="tiny cyan">{t(L('Applications', 'Uygulamalar'))}</div><p className="small">{t(tp.applications)}</p></div>
        <div className="panel"><div className="tiny cyan">{t(L('Memorisation', 'Ezberleme'))}</div><p className="small">{t(tp.memorise)}</p></div>
        <div className="panel"><div className="tiny amber">{t(L('Exact vs approximate', 'Kesin ve yaklaşık'))}</div><p className="small">{t(tp.nature)}</p></div>
      </div>
      <div className="panel">
        <div className="panel-head"><h3>{t(L('Practice (progressively harder)', 'Pratik (giderek zorlaşan)'))}</h3><div className="row">{tp.formulas.map((f) => <button key={f} className="btn sm" onClick={() => go('vault', f)}>∑ {f}</button>)}</div></div>
        <button className="btn primary mb" onClick={() => setPractice(0)}>{t(L('Automatic: start at level 1, +1 level every 5 correct answers', 'Otomatik: seviye 1’den başla, her 5 doğruda +1 seviye'))}</button>
        <div className="row wrap">{[2, 4, 6, 8, 10, 12, 14, 16, 18, 20].map((lv) => <button key={lv} className="btn" onClick={() => setPractice(lv)}>{t(UI.level)} {lv}</button>)}</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- visualisations
function Slider({ label, value, min, max, step, onChange }: { label: ReactNode; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return <label className="field">{label} <span className="mono">{value}</span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} /></label>;
}

function ExpViz() {
  const [r, setR] = useState(0.1);
  const xs = Array.from({ length: 41 }, (_, i) => i * 0.5);
  return (
    <div>
      <Slider label="r" value={r} min={0.01} max={0.3} step={0.01} onChange={setR} />
      <LineChart series={[{ name: 'e^{rt}', color: 'var(--cyan)', points: xs.map((x) => ({ x, y: Math.exp(r * x) })) }, { name: '(1+r)^t', color: 'var(--amber)', points: xs.map((x) => ({ x, y: (1 + r) ** x })) }, { name: '1+rt', color: 'var(--green)', points: xs.map((x) => ({ x, y: 1 + r * x })) }]} />
      <div className="small faint">ln 2 / r = {(Math.LN2 / r).toFixed(2)} · 72 / (100r) = {(72 / (100 * r)).toFixed(2)}</div>
    </div>
  );
}

function PascalViz() {
  const [n, setN] = useState(6);
  const [k, setK] = useState(2);
  return (
    <div>
      <div className="row"><Slider label="n" value={n} min={1} max={12} step={1} onChange={(v) => { setN(v); setK(Math.min(k, v)); }} /><Slider label="k" value={k} min={0} max={n} step={1} onChange={setK} /></div>
      <div className="mono small" style={{ textAlign: 'center', overflowX: 'auto' }}>
        {Array.from({ length: n + 1 }, (_, row) => (
          <div key={row}>{Array.from({ length: row + 1 }, (_, j) => <span key={j} style={{ display: 'inline-block', minWidth: 34, color: row === n && j === k ? 'var(--amber)' : row === n - 1 && (j === k || j === k - 1) ? 'var(--cyan)' : undefined }}>{choose(row, j).toString()}</span>)}</div>
        ))}
      </div>
      <div className="small mt">C({n},{k}) = <span className="amber mono">{choose(n, k).toString()}</span> = C({n - 1},{k - 1}) + C({n - 1},{k})</div>
    </div>
  );
}

function BayesViz() {
  const t = useT();
  const [prior, setPrior] = useState(0.05);
  const [sens, setSens] = useState(0.9);
  const [fpr, setFpr] = useState(0.1);
  const N = 400;
  const pos = Math.round(N * prior);
  const tp = Math.round(pos * sens);
  const fp = Math.round((N - pos) * fpr);
  return (
    <div>
      <div className="row"><Slider label="P(A)" value={prior} min={0.01} max={0.5} step={0.01} onChange={setPrior} /><Slider label="P(B|A)" value={sens} min={0.5} max={1} step={0.01} onChange={setSens} /><Slider label="P(B|¬A)" value={fpr} min={0} max={0.5} step={0.01} onChange={setFpr} /></div>
      <svg viewBox="0 0 400 100" style={{ width: '100%' }}>
        {Array.from({ length: N }, (_, i) => {
          const isA = i < pos;
          const flagged = isA ? i < tp : i - pos < fp;
          return <rect key={i} x={(i % 40) * 10 + 1} y={Math.floor(i / 40) * 10 + 1} width="8" height="8" rx="1.5" fill={flagged ? (isA ? 'var(--green)' : 'var(--red)') : isA ? 'var(--cyan)' : 'var(--panel-2)'} />;
        })}
      </svg>
      <div className="small mt"><span className="green">■</span> {t(L('true positives', 'doğru pozitif'))} {tp} · <span className="red">■</span> {t(L('false positives', 'yanlış pozitif'))} {fp} · P(A|B) ≈ <span className="mono cyan">{tp + fp ? (tp / (tp + fp)).toFixed(3) : '—'}</span> ({t(L('exact', 'kesin'))} {(prior * sens / (prior * sens + (1 - prior) * fpr)).toFixed(4)})</div>
    </div>
  );
}

function DiceSumViz() {
  const [n, setN] = useState(2);
  const dist = useMemo(() => {
    let d = [1];
    for (let i = 0; i < n; i++) {
      const nd = Array(d.length + 6).fill(0);
      d.forEach((p, s) => { for (let f = 1; f <= 6; f++) nd[s + f] += p / 6; });
      d = nd;
    }
    return d.map((p, s) => ({ s, p })).filter((x) => x.s >= n);
  }, [n]);
  return (
    <div>
      <Slider label="n" value={n} min={1} max={8} step={1} onChange={setN} />
      <BarChart bars={dist.map((x) => ({ label: String(x.s), value: x.p }))} height={160} yFmt={(v) => v.toFixed(3)} />
      <div className="row"><Stat k="E" v={(3.5 * n).toFixed(2)} /><Stat k="Var" v={`${35 * n}/12 = ${((35 * n) / 12).toFixed(3)}`} /><Stat k="σ" v={Math.sqrt((35 * n) / 12).toFixed(3)} /></div>
    </div>
  );
}

function NormalViz() {
  const [a, setA] = useState(-1);
  const [b, setB] = useState(1);
  const xs = Array.from({ length: 81 }, (_, i) => -4 + i * 0.1);
  return (
    <div>
      <div className="row"><Slider label="a" value={a} min={-4} max={4} step={0.05} onChange={setA} /><Slider label="b" value={b} min={-4} max={4} step={0.05} onChange={setB} /></div>
      <LineChart area series={[{ name: 'φ', color: 'var(--text-3)', points: xs.map((x) => ({ x: +x.toFixed(1), y: normPdf(x) })) }, { name: '[a,b]', color: 'var(--cyan)', points: xs.filter((x) => x >= Math.min(a, b) - 1e-9 && x <= Math.max(a, b) + 1e-9).map((x) => ({ x: +x.toFixed(1), y: normPdf(x) })) }]} yFmt={(v) => v.toFixed(2)} />
      <div className="small">P(a &lt; Z &lt; b) = Φ(b) − Φ(a) = <span className="mono cyan">{(normCdf(Math.max(a, b)) - normCdf(Math.min(a, b))).toFixed(5)}</span></div>
    </div>
  );
}

function TangentViz() {
  const [x0, setX0] = useState(1);
  const f = (x: number) => x ** 3 - 3 * x;
  const fp = (x: number) => 3 * x * x - 3;
  const xs = Array.from({ length: 61 }, (_, i) => -3 + i * 0.1);
  return (
    <div>
      <Slider label="x₀" value={x0} min={-2.5} max={2.5} step={0.1} onChange={setX0} />
      <LineChart series={[{ name: 'f(x) = x³ − 3x', color: 'var(--cyan)', points: xs.map((x) => ({ x: +x.toFixed(1), y: f(x) })) }, { name: 'tangent', color: 'var(--amber)', points: xs.map((x) => ({ x: +x.toFixed(1), y: f(x0) + fp(x0) * (x - x0) })) }]} yMin={-8} yMax={8} />
      <div className="small">f′({x0}) = 3x² − 3 = <span className="mono amber">{fp(x0).toFixed(2)}</span>{Math.abs(fp(x0)) < 0.05 ? ' · stationary point' : ''}</div>
    </div>
  );
}

function MatrixViz() {
  const [m, setM] = useState([1.5, 0.5, 0.3, 1]);
  const pts = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y]);
  const sc = 50;
  const det = m[0] * m[3] - m[1] * m[2];
  return (
    <div className="grid g2">
      <div className="grid g2">{m.map((v, i) => <Slider key={i} label={['a', 'b', 'c', 'd'][i]} value={v} min={-2} max={2} step={0.1} onChange={(x) => setM(m.map((y, j) => (j === i ? x : y)))} />)}</div>
      <div>
        <svg viewBox="-110 -110 220 220" style={{ width: '100%', maxWidth: 260 }}>
          <line x1="-110" x2="110" y1="0" y2="0" stroke="var(--line)" /><line y1="-110" y2="110" x1="0" x2="0" stroke="var(--line)" />
          <polygon points={[[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => `${x * sc},${-y * sc}`).join(' ')} fill="var(--panel-2)" stroke="var(--text-3)" />
          <polygon points={pts.map(([x, y]) => `${x * sc},${-y * sc}`).join(' ')} fill={det >= 0 ? 'var(--cyan-dim)' : 'var(--amber-dim)'} stroke={det >= 0 ? 'var(--cyan)' : 'var(--amber)'} />
        </svg>
        <div className="small">det = ad − bc = <span className="mono cyan">{det.toFixed(2)}</span> ({det < 0 ? 'orientation flipped' : 'area scale'})</div>
      </div>
    </div>
  );
}

function GbmViz() {
  const t = useT();
  const [sigma, setSigma] = useState(0.3);
  const [mu, setMu] = useState(0.05);
  const [seed, setSeed] = useState(1);
  const paths = useMemo(() => {
    const rng = new Rng(seed);
    const steps = 60;
    const dt = 1 / steps;
    return Array.from({ length: 6 }, () => {
      let s = 100;
      return Array.from({ length: steps + 1 }, (_, i) => {
        if (i > 0) s *= Math.exp((mu - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * rng.normal());
        return { x: i, y: s };
      });
    });
  }, [sigma, mu, seed]);
  const colors = ['var(--cyan)', 'var(--amber)', 'var(--green)', 'var(--red)', '#9a8cff', '#d98cd9'];
  return (
    <div>
      <div className="row"><Slider label="σ" value={sigma} min={0.05} max={0.8} step={0.05} onChange={setSigma} /><Slider label="μ" value={mu} min={-0.2} max={0.3} step={0.01} onChange={setMu} /><button className="btn sm" onClick={() => setSeed(seed + 1)}>{t(L('Resimulate', 'Yeniden simüle et'))}</button></div>
      <LineChart series={[...paths.map((p, i) => ({ name: `#${i + 1}`, color: colors[i], points: p })), { name: '±1σ√t', color: 'var(--text-3)', points: Array.from({ length: 61 }, (_, i) => ({ x: i, y: 100 * Math.exp(sigma * Math.sqrt(i / 60)) })) }]} />
      <div className="small faint">{t(Lf('Simulated GBM paths (Monte Carlo, 1 year, 60 steps). Envelope = 100·e^(σ√t).', 'Simüle GBM yolları (Monte Carlo, 1 yıl, 60 adım). Zarf = 100·e^(σ√t).'))}</div>
    </div>
  );
}

function AnnualisationViz() {
  const t = useT();
  const [d, setD] = useState(90);
  const [R, setR] = useState(0.08);
  const lin = (R * 365) / d;
  const cmp = (1 + R) ** (365 / d) - 1;
  const cont = (Math.log(1 + R) * 365) / d;
  return (
    <div>
      <div className="row"><Slider label={t(L('days', 'gün'))} value={d} min={7} max={365} step={1} onChange={setD} /><Slider label={t(L('period return', 'dönem getirisi'))} value={R} min={0.001} max={0.3} step={0.001} onChange={setR} /></div>
      <div className="grid g3 mt">
        <Stat k={t(L('Linear', 'Doğrusal'))} v={`${(lin * 100).toFixed(3)}%`} />
        <Stat k={t(L('Compound', 'Bileşik'))} v={`${(cmp * 100).toFixed(3)}%`} tone="amber" />
        <Stat k={t(L('Continuous', 'Sürekli'))} v={`${(cont * 100).toFixed(3)}%`} tone="cyan" />
      </div>
      <p className="small faint mt">{t(L('Same cash flows, three different annual numbers. ACT/365 basis.', 'Aynı nakit akışları, üç farklı yıllık sayı. ACT/365 bazı.'))}</p>
    </div>
  );
}
