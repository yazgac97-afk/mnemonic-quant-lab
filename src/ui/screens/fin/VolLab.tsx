import { useState } from 'react';
import { L, Lf, useT } from '../../../i18n';
import type { ScreenProps } from '../../routes';
import { ModuleHeader } from '../../components/visual';
import { LineChart } from '../../components/charts';
import { Choice, ConventionBar, ErrorNote, Fields, KV, NumField, Section, SourceBadge, parseNum, useCalc, useFmt } from '../../components/fin';
import { fail, req } from '../../../engines/fin/core';

const nums = (txt: string) => txt.split(/[\s;\t\n]+/).filter(Boolean).map(parseNum).filter((x): x is number => x != null);
const pairs = (txt: string) => txt.trim().split(/\n+/).map((l) => nums(l)).filter((r) => r.length >= 2);

export default function VolLab(_: ScreenProps) {
  const t = useT(); const f = useFmt();
  const [prices, setPrices] = useState('100 101.2 100.4 102.1 101.7 103.0 102.2 104.5 103.9 105.2 104.1 106.0 105.4 107.3 106.2 105.8 107.9 108.4 107.1 109.0 110.2');
  const [ppy, setPpy] = useState(252); const [lambda, setLambda] = useState(0.94);
  const [term, setTerm] = useState('30 42\n60 40\n91 38.5\n182 36\n365 34');
  const [smile, setSmile] = useState('80 48\n90 42\n95 39.5\n100 38\n105 37\n110 36.8\n120 37.5');
  const [S, setS] = useState(100);

  const hv = useCalc(() => {
    const p = nums(prices);
    req(p.length >= 3, 'n', 'Need at least three prices.', 'En az üç fiyat gerekir.');
    p.forEach((x) => req(x > 0, 'pos', 'Prices must be positive.', 'Fiyatlar pozitif olmalı.'));
    const r = p.slice(1).map((x, i) => Math.log(x / p[i]));
    const m = r.reduce((a, b) => a + b, 0) / r.length;
    const sd = Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / (r.length - 1));
    const rv = Math.sqrt(r.reduce((a, b) => a + b * b, 0) / r.length); // zero-mean realised
    let ew = r[0] ** 2;
    const ewPath = [Math.sqrt(ew * ppy)];
    for (let k = 1; k < r.length; k++) { ew = lambda * ew + (1 - lambda) * r[k] ** 2; ewPath.push(Math.sqrt(ew * ppy)); }
    return { n: r.length, hist: sd * Math.sqrt(ppy), realised: rv * Math.sqrt(ppy), ewma: Math.sqrt(ew * ppy), ewPath, rolling: r };
  }, [prices, ppy, lambda]);

  const ts = useCalc(() => {
    const rows = pairs(term).map(([d, v]) => ({ d, v: v / 100 })).sort((a, b) => a.d - b.d);
    req(rows.length >= 2, 'n', 'Enter at least two (days, vol) pairs.', 'En az iki (gün, vol) çifti girin.');
    const fwd = rows.slice(1).map((r, k) => {
      const a = rows[k];
      const w1 = a.v ** 2 * (a.d / 365), w2 = r.v ** 2 * (r.d / 365);
      if (w2 < w1) fail('cal-arb', `Total variance falls between ${a.d}d and ${r.d}d: calendar arbitrage in the inputs.`, `${a.d}g ile ${r.d}g arasında toplam varyans düşüyor: girdilerde takvim arbitrajı var.`);
      return { from: a.d, to: r.d, fwdVol: Math.sqrt((w2 - w1) / ((r.d - a.d) / 365)) };
    });
    return { rows, fwd };
  }, [term]);

  const sm = useCalc(() => {
    const rows = pairs(smile).map(([K, v]) => ({ K, v: v / 100 })).sort((a, b) => a.K - b.K);
    req(rows.length >= 3, 'n', 'Enter at least three (strike, vol) pairs.', 'En az üç (kullanım, vol) çifti girin.');
    const atm = rows.reduce((b, r) => (Math.abs(r.K - S) < Math.abs(b.K - S) ? r : b));
    const lo = rows.find((r) => r.K >= 0.9 * S) ?? rows[0], hi = [...rows].reverse().find((r) => r.K <= 1.1 * S) ?? rows[rows.length - 1];
    return { rows, atm, skew: lo.v - hi.v, lo, hi };
  }, [smile, S]);

  return (
    <div className="col fade-in">
      <ModuleHeader id="vol" />
      <ConventionBar items={[Lf('annualised with √{0}', '√{0} ile yıllıklandırılmış', ppy), L('log returns', 'log getiriler'), L('variance additive in time, volatility is not', 'varyans zamanda toplanır, volatilite toplanmaz')]} />
      <div className="grid g2">
        <Section title={L('Historical and EWMA volatility', 'Tarihsel ve EWMA volatilite')} right={<SourceBadge kind="manual" />}>
          <label className="numfield"><span className="nf-label">{t(L('Prices (oldest first)', 'Fiyatlar (en eski önce)'))}</span><textarea className="input mono" rows={4} value={prices} onChange={(e) => setPrices(e.target.value)} /></label>
          <Fields>
            <Choice label={L('Periods per year', 'Yıldaki dönem')} value={ppy} onChange={setPpy} options={[{ v: 252, label: L('252 (daily trading days)', '252 (günlük işlem günü)') }, { v: 52, label: '52' }, { v: 12, label: '12' }]} />
            <NumField label={L('EWMA λ', 'EWMA λ')} value={lambda} onChange={setLambda} min={0.5} max={0.999} hint={L('RiskMetrics used 0.94 for daily data', 'RiskMetrics günlük veride 0,94 kullandı')} />
          </Fields>
          <ErrorNote err={hv.err} />
          {hv.v && (
            <>
              <KV rows={[[t(L('Sample (demeaned) volatility', 'Örneklem (ortalamadan arındırılmış) volatilite')), f.pct(hv.v.hist, 2)], [t(L('Realised (zero-mean) volatility', 'Gerçekleşen (sıfır ortalamalı) volatilite')), f.pct(hv.v.realised, 2)], [t(L('EWMA volatility (latest)', 'EWMA volatilite (son)')), f.pct(hv.v.ewma, 2)], [t(L('Returns used', 'Kullanılan getiri')), String(hv.v.n)]]} />
              <LineChart series={[{ name: 'EWMA', color: 'var(--accent-primary)', points: hv.v.ewPath.map((y, x) => ({ x, y: y * 100 })) }]} yFmt={(v) => `${v.toFixed(0)}%`} height={150} />
            </>
          )}
        </Section>
        <Section title={L('Term structure & forward variance', 'Vade yapısı ve forward varyans')} right={<SourceBadge kind="manual" />}>
          <label className="numfield"><span className="nf-label">{t(L('Days and implied vol (%) per line', 'Satır başına gün ve zımni vol (%)'))}</span><textarea className="input mono" rows={5} value={term} onChange={(e) => setTerm(e.target.value)} /></label>
          <ErrorNote err={ts.err} />
          {ts.v && (
            <>
              <LineChart series={[{ name: 'IV', color: 'var(--accent-primary)', points: ts.v.rows.map((r) => ({ x: r.d, y: r.v * 100 })) }]} xLabels={(x) => `${x}d`} yFmt={(v) => `${v.toFixed(1)}%`} height={150} />
              <table className="t data"><thead><tr><th>{t(L('Period', 'Dönem'))}</th><th className="num">{t(L('Forward vol', 'Forward vol'))}</th></tr></thead><tbody>{ts.v.fwd.map((r) => <tr key={r.from}><td className="mono">{r.from}d → {r.to}d</td><td className="num mono">{f.pct(r.fwdVol, 2)}</td></tr>)}</tbody></table>
              <p className="small faint">{t(L('Forward vol from total variance: σ²₁₂ = (σ²₂T₂ − σ²₁T₁)/(T₂ − T₁). Points are shown as entered — no interpolation or extrapolation between them.', 'Toplam varyanstan forward vol: σ²₁₂ = (σ²₂T₂ − σ²₁T₁)/(T₂ − T₁). Noktalar girildiği gibi gösterilir — aralarında interpolasyon veya ekstrapolasyon yapılmaz.'))}</p>
            </>
          )}
        </Section>
      </div>
      <Section title={L('Smile & skew (one expiry)', 'Gülümseme ve çarpıklık (tek vade)')} right={<SourceBadge kind="manual" />}>
        <div className="row wrap" style={{ alignItems: 'flex-start' }}>
          <label className="numfield" style={{ minWidth: 200 }}><span className="nf-label">{t(L('Strike and implied vol (%) per line', 'Satır başına kullanım fiyatı ve zımni vol (%)'))}</span><textarea className="input mono" rows={7} value={smile} onChange={(e) => setSmile(e.target.value)} /></label>
          <NumField label={L('Underlying', 'Dayanak')} value={S} onChange={setS} min={0} />
        </div>
        <ErrorNote err={sm.err} />
        {sm.v && (
          <div className="grid g2">
            <LineChart series={[{ name: 'IV', color: 'var(--accent-primary)', points: sm.v.rows.map((r) => ({ x: r.K, y: r.v * 100 })) }]} yFmt={(v) => `${v.toFixed(1)}%`} height={170} />
            <div>
              <table className="t data" aria-label={t(L('Smile data table', 'Gülümseme veri tablosu'))}><thead><tr><th>K</th><th className="num">K/S</th><th className="num">IV</th></tr></thead><tbody>{sm.v.rows.map((r) => <tr key={r.K}><td className="mono">{r.K}</td><td className="num mono">{f.num(r.K / S, 3)}</td><td className="num mono">{f.pct(r.v, 2)}</td></tr>)}</tbody></table>
              <KV rows={[[t(L('ATM vol (nearest strike)', 'ATM vol (en yakın kullanım)')), f.pct(sm.v.atm.v, 2)], [t(Lf('Skew: IV({0}) − IV({1})', 'Çarpıklık: IV({0}) − IV({1})', sm.v.lo.K, sm.v.hi.K)), f.pct(sm.v.skew, 2), t(L('Positive = downside strikes priced richer (typical for equity indices).', 'Pozitif = aşağı yönlü kullanım fiyatları daha pahalı (hisse endekslerinde tipik).'))]]} />
            </div>
          </div>
        )}
      </Section>
    </div>
  );
}
