import { useState } from 'react';
import { L, Lf, useT } from '../../../i18n';
import { bondFromYield, dfAt, forwardRate, shockCurve, shockTable, swapValue, yieldFromClean, zeroAt, type CurveInterp, type Shock, type ZeroCurve } from '../../../engines/fin/fixedincome';
import type { DayCount } from '../../../engines/fin/core';
import type { ScreenProps } from '../../routes';
import { ModuleHeader } from '../../components/visual';
import { LineChart } from '../../components/charts';
import { Choice, ConventionBar, DateField, DayCountSelect, ErrorNote, Fields, KV, NumField, Section, SourceBadge, useCalc, useFmt } from '../../components/fin';

type Tab = 'bond' | 'curve' | 'swap';
export default function FixedIncomeLab({ sub }: ScreenProps) {
  const t = useT();
  const [tab, setTab] = useState<Tab>((['bond', 'curve', 'swap'].includes(sub ?? '') ? sub : 'bond') as Tab);
  const [curveTxt, setCurveTxt] = useState('0.25 38\n0.5 37\n1 35\n2 32\n5 29\n10 27');
  const [comp, setComp] = useState<ZeroCurve['comp']>('annual');
  const [interp, setInterp] = useState<CurveInterp>('log-linear-df');
  const curve = useCalc((): ZeroCurve => {
    const rows = curveTxt.split(/\n+/).map((l) => l.trim().split(/[\s;\t]+/).map((x) => Number(x.replace(',', '.')))).filter((r) => r.length >= 2 && r.every(Number.isFinite));
    return { tenors: rows.map((r) => r[0]), zeros: rows.map((r) => r[1] / 100), comp, interp };
  }, [curveTxt, comp, interp]);
  return (
    <div className="col fade-in">
      <ModuleHeader id="fixed" />
      <div className="seg" role="tablist">{([['bond', L('Bond calculator', 'Tahvil hesaplayıcı')], ['curve', L('Yield curve', 'Getiri eğrisi')], ['swap', L('Interest-rate swap', 'Faiz swapı')]] as [Tab, L][]).map(([id, l]) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{t(l)}</button>)}</div>
      {tab === 'bond' && <Bond />}
      {tab !== 'bond' && (
        <Section title={L('Zero curve (manual input)', 'Sıfır eğrisi (manuel giriş)')} right={<SourceBadge kind="manual" />}>
          <div className="row wrap" style={{ alignItems: 'flex-start' }}>
            <label className="numfield" style={{ minWidth: 220 }}><span className="nf-label">{t(L('Tenor (years) and zero rate (%) per line', 'Satır başına vade (yıl) ve sıfır oranı (%)'))}</span><textarea className="input mono" rows={7} value={curveTxt} onChange={(e) => setCurveTxt(e.target.value)} /></label>
            <Fields>
              <Choice label={L('Rate compounding', 'Oran bileşikliği')} value={comp} onChange={setComp} options={[{ v: 'annual', label: L('Annual', 'Yıllık') }, { v: 'continuous', label: L('Continuous', 'Sürekli') }]} />
              <Choice label={L('Interpolation', 'İnterpolasyon')} value={interp} onChange={setInterp} options={[{ v: 'log-linear-df', label: L('Log-linear discount factors (piecewise-flat forwards)', 'Log-doğrusal iskonto faktörü (parçalı sabit forward)') }, { v: 'linear-zero', label: L('Linear in zero rates', 'Sıfır oranlarında doğrusal') }]} />
            </Fields>
          </div>
          <p className="small faint">{t(L('No observed market curve is bundled: enter or paste your own pillars. Outside the first/last pillar the curve is extrapolated flat.', 'Uygulamada hazır piyasa eğrisi yok: kendi noktalarınızı girin veya yapıştırın. İlk/son noktanın dışında eğri sabit uzatılır.'))}</p>
          <ErrorNote err={curve.err} />
        </Section>
      )}
      {tab === 'curve' && curve.v && <Curve c={curve.v} />}
      {tab === 'swap' && curve.v && <Swap c={curve.v} />}
    </div>
  );
}

function Bond() {
  const t = useT(); const f = useFmt();
  const [settle, setSettle] = useState('2026-11-30'); const [mat, setMat] = useState('2031-08-15');
  const [cpn, setCpn] = useState(6.5); const [freq, setFreq] = useState<1 | 2 | 4 | 12>(2); const [face, setFace] = useState(100); const [dc, setDc] = useState<DayCount>('ACT/ACT-ISDA');
  const [y, setY] = useState(7.2); const [px, setPx] = useState(97.5); const [mode, setMode] = useState<'yield' | 'price'>('yield');
  const spec = { settlement: settle, maturity: mat, couponRate: cpn / 100, freq, face, dayCount: dc };
  const ytm = useCalc(() => (mode === 'price' ? yieldFromClean(spec, px) : y / 100), [mode, px, y, settle, mat, cpn, freq, face, dc]);
  const res = useCalc(() => ({ b: bondFromYield(spec, ytm.v!), sh: shockTable(spec, ytm.v!, [-200, -100, -25, 25, 100, 200]) }), [ytm.v, settle, mat, cpn, freq, face, dc]);
  return (
    <>
      <ConventionBar items={[dc, Lf('yield compounded {0}×/year', 'getiri yılda {0}× bileşik', freq), L('street convention (fractional first period)', 'piyasa konvansiyonu (kesirli ilk dönem)'), L('redemption at face', 'itfa nominalden')]} />
      <div className="grid g2">
        <Section title={L('Bond', 'Tahvil')} right={<SourceBadge kind="manual" />}>
          <Fields>
            <DateField label={L('Settlement', 'Takas')} value={settle} onChange={setSettle} /><DateField label={L('Maturity', 'Vade')} value={mat} onChange={setMat} />
            <NumField label={L('Coupon', 'Kupon')} value={cpn} onChange={setCpn} unit="%" min={0} />
            <Choice label={L('Frequency', 'Sıklık')} value={freq} onChange={setFreq} options={[{ v: 1, label: L('Annual', 'Yıllık') }, { v: 2, label: L('Semi-annual', '6 aylık') }, { v: 4, label: L('Quarterly', '3 aylık') }, { v: 12, label: L('Monthly', 'Aylık') }]} />
            <NumField label={L('Face', 'Nominal')} value={face} onChange={setFace} min={0} />
            <DayCountSelect value={dc} onChange={setDc} label={L('Accrual day count', 'Tahakkuk gün sayımı')} />
          </Fields>
          <div className="seg"><button className={mode === 'yield' ? 'on' : ''} onClick={() => setMode('yield')}>{t(L('Yield → price', 'Getiri → fiyat'))}</button><button className={mode === 'price' ? 'on' : ''} onClick={() => setMode('price')}>{t(L('Clean price → yield', 'Temiz fiyat → getiri'))}</button></div>
          {mode === 'yield' ? <NumField label={L('Yield to maturity', 'Vadeye kadar getiri')} value={y} onChange={setY} unit="%" /> : <NumField label={L('Clean price', 'Temiz fiyat')} value={px} onChange={setPx} min={0} />}
          <ErrorNote err={ytm.err ?? res.err} />
        </Section>
        {res.v && (
          <Section title={L('Results', 'Sonuçlar')}>
            <KV rows={[
              [t(L('Yield', 'Getiri')), f.pct(ytm.v, 4)],
              [t(L('Dirty price', 'Kirli fiyat')), f.num(res.v.b.dirty, 6)],
              [t(L('Accrued interest', 'İşlemiş faiz')), f.num(res.v.b.accrued, 6), t(Lf('{0} of the period since {1}', '{1} tarihinden beri dönemin {0}’i', f.pct(res.v.b.accrualFraction, 2), res.v.b.prevCoupon))],
              [t(L('Clean price', 'Temiz fiyat')), f.num(res.v.b.clean, 6)],
              [t(L('Macaulay duration', 'Macaulay durasyon')), f.num(res.v.b.macaulay, 4) + ' y'],
              [t(L('Modified duration', 'Modifiye durasyon')), f.num(res.v.b.modified, 4)],
              [t(L('Convexity', 'Konvekslik')), f.num(res.v.b.convexity, 4)],
              ['DV01', f.num(res.v.b.dv01, 6), t(L('price change per 1 bp, per the face above', 'yukarıdaki nominal için 1 bp başına fiyat değişimi'))],
            ]} />
          </Section>
        )}
      </div>
      {res.v && (
        <div className="grid g2">
          <Section title={L('Cash-flow schedule', 'Nakit akış planı')}>
            <div className="table-scroll" style={{ maxHeight: 320 }}><table className="t data"><thead><tr><th>{t(L('Date', 'Tarih'))}</th><th className="num">{t(L('Cash flow', 'Nakit akışı'))}</th><th className="num">{t(L('Periods', 'Dönem'))}</th><th className="num">DF</th><th className="num">PV</th></tr></thead>
              <tbody>{res.v.b.rows.map((r) => <tr key={r.date}><td className="mono">{r.date}</td><td className="num mono">{f.num(r.amount, 4)}</td><td className="num mono">{f.num(r.periods, 4)}</td><td className="num mono">{f.num(r.df, 6)}</td><td className="num mono">{f.num(r.pv, 4)}</td></tr>)}</tbody></table></div>
          </Section>
          <Section title={L('Yield shocks: full repricing vs approximations', 'Getiri şokları: tam yeniden fiyatlama vs yaklaşımlar')}>
            <table className="t data"><thead><tr><th>bp</th><th className="num">{t(L('Exact', 'Kesin'))}</th><th className="num">{t(L('Duration', 'Durasyon'))}</th><th className="num">{t(L('Dur + conv', 'Dur + konv'))}</th></tr></thead>
              <tbody>{res.v.sh.map((r) => <tr key={r.bp}><td className="mono">{r.bp > 0 ? '+' : ''}{r.bp}</td><td className="num mono">{f.num(r.exact, 4)}</td><td className="num mono">{f.num(r.durOnly, 4)} <span className="small faint">({f.num(r.errDur, 4)})</span></td><td className="num mono">{f.num(r.durConv, 4)} <span className="small faint">({f.num(r.errDurConv, 4)})</span></td></tr>)}</tbody></table>
            <p className="small faint">{t(L('Duration is a first-order (tangent) approximation; convexity adds the second-order term. Both are local: errors grow with the size of the move.', 'Durasyon birinci derece (teğet) yaklaşımdır; konvekslik ikinci derece terimi ekler. İkisi de yereldir: hareket büyüdükçe hata büyür.'))}</p>
          </Section>
        </div>
      )}
    </>
  );
}

function Curve({ c }: { c: ZeroCurve }) {
  const t = useT(); const f = useFmt();
  const [shock, setShock] = useState<'none' | 'parallel' | 'steepen' | 'flatten' | 'key'>('none');
  const [bp, setBp] = useState(100); const [keyT, setKeyT] = useState(c.tenors[Math.min(2, c.tenors.length - 1)] ?? 1);
  const res = useCalc(() => {
    const pivot = c.tenors[Math.floor(c.tenors.length / 2)];
    const s: Shock | null = shock === 'parallel' ? { kind: 'parallel', bp } : shock === 'steepen' ? { kind: 'twist', pivot, bpPerYear: bp / 10 } : shock === 'flatten' ? { kind: 'twist', pivot, bpPerYear: -bp / 10 } : shock === 'key' ? { kind: 'key', tenor: keyT, bp } : null;
    const cs = s ? shockCurve(c, s) : null;
    const tmax = c.tenors[c.tenors.length - 1];
    const grid = Array.from({ length: 60 }, (_, k) => ((k + 1) / 60) * tmax);
    const fwd = grid.slice(1).map((x, k) => ({ x, y: forwardRate(c, grid[k], x).continuous * 100 }));
    return {
      series: [
        { name: t(L('Zero (cont.)', 'Sıfır (sürekli)')), color: 'var(--accent-primary)', points: grid.map((x) => ({ x, y: zeroAt(c, x).r * 100 })) },
        { name: t(L('Forward (cont.)', 'Forward (sürekli)')), color: 'var(--status-warning)', points: fwd },
        ...(cs ? [{ name: t(L('Shocked zero', 'Şoklu sıfır')), color: 'var(--status-negative)', points: grid.map((x) => ({ x, y: zeroAt(cs, x).r * 100 })) }] : []),
      ],
      table: c.tenors.map((x, k) => ({ t: x, z: c.zeros[k], df: dfAt(c, x), dfS: cs ? dfAt(cs, x) : null, fwd: k ? forwardRate(c, c.tenors[k - 1], x).simple : null })),
    };
  }, [c, shock, bp, keyT, t]);
  return (
    <div className="grid g2">
      <Section title={L('Curve', 'Eğri')}>
        <ErrorNote err={res.err} />
        {res.v && <LineChart series={res.v.series} xLabels={(x) => `${x.toFixed(1)}y`} yFmt={(v) => `${v.toFixed(1)}%`} />}
        <Fields>
          <Choice label={L('Shock', 'Şok')} value={shock} onChange={setShock} options={[{ v: 'none', label: L('None', 'Yok') }, { v: 'parallel', label: L('Parallel', 'Paralel') }, { v: 'steepen', label: L('Steepener (twist about the middle pillar)', 'Dikleşme (orta nokta etrafında)') }, { v: 'flatten', label: L('Flattener', 'Yataylaşma') }, { v: 'key', label: L('Key-rate (one pillar)', 'Anahtar vade (tek nokta)') }]} />
          <NumField label={L('Size', 'Büyüklük')} value={bp} onChange={setBp} unit="bp" />
          {shock === 'key' && <Choice label={L('Key tenor', 'Anahtar vade')} value={keyT} onChange={setKeyT} options={c.tenors.map((x) => ({ v: x, label: `${x}y` }))} />}
        </Fields>
      </Section>
      {res.v && (
        <Section title={L('Pillars', 'Noktalar')}>
          <table className="t data"><thead><tr><th>{t(L('Tenor', 'Vade'))}</th><th className="num">{t(L('Zero', 'Sıfır'))}</th><th className="num">DF</th><th className="num">{t(L('Shocked DF', 'Şoklu DF'))}</th><th className="num">{t(L('Fwd (simple, prev→this)', 'Fwd (basit, önceki→bu)'))}</th></tr></thead>
            <tbody>{res.v.table.map((r) => <tr key={r.t}><td className="mono">{r.t}y</td><td className="num mono">{f.pct(r.z, 3)}</td><td className="num mono">{f.num(r.df, 6)}</td><td className="num mono">{r.dfS != null ? f.num(r.dfS, 6) : '—'}</td><td className="num mono">{r.fwd != null ? f.pct(r.fwd, 3) : '—'}</td></tr>)}</tbody></table>
        </Section>
      )}
    </div>
  );
}

function Swap({ c }: { c: ZeroCurve }) {
  const t = useT(); const f = useFmt();
  const [N, setN] = useState(10_000_000); const [K, setK] = useState(30); const [yrs, setYrs] = useState(5); const [freq, setFreq] = useState<1 | 2 | 4>(1); const [side, setSide] = useState<'payer' | 'receiver'>('payer');
  const res = useCalc(() => swapValue({ notional: N, fixedRate: K / 100, years: yrs, freq, curve: c, side }), [N, K, yrs, freq, side, c]);
  return (
    <div className="grid g2">
      <Section title={L('Swap', 'Swap')}>
        <Fields>
          <NumField label={L('Notional', 'Nominal')} value={N} onChange={setN} min={0} />
          <NumField label={L('Fixed rate', 'Sabit oran')} value={K} onChange={setK} unit="%" />
          <NumField label={L('Maturity', 'Vade')} value={yrs} onChange={setYrs} unit="years" min={0} />
          <Choice label={L('Payments per year', 'Yıllık ödeme')} value={freq} onChange={setFreq} options={[{ v: 1, label: '1' }, { v: 2, label: '2' }, { v: 4, label: '4' }]} />
          <Choice label={L('You are', 'Siz')} value={side} onChange={setSide} options={[{ v: 'payer', label: L('Fixed payer (receive floating)', 'Sabit ödeyen (değişken alan)') }, { v: 'receiver', label: L('Fixed receiver (pay floating)', 'Sabit alan (değişken ödeyen)') }]} />
        </Fields>
        <div className="fin-warn small">{t(L('Single-curve educational valuation: the same curve discounts and projects. Real multi-curve markets discount on an OIS curve and project on the floating index curve.', 'Tek eğrili eğitim amaçlı değerleme: aynı eğri hem iskonto eder hem projekte eder. Gerçek çok eğrili piyasalar OIS eğrisiyle iskonto eder, değişken endeks eğrisiyle projekte eder.'))}</div>
      </Section>
      <Section title={L('Valuation', 'Değerleme')}>
        <ErrorNote err={res.err} />
        {res.v && <KV rows={[
          [t(L('Par swap rate', 'Par swap oranı')), f.pct(res.v.par, 4)],
          [t(L('Floating leg PV', 'Değişken bacak BD')), f.num(res.v.floatPV, 2)],
          [t(L('Fixed leg PV', 'Sabit bacak BD')), f.num(res.v.fixedPV, 2)],
          [<b key="pv">{t(L('Swap PV to you', 'Swap’ın size değeri'))}</b>, <b key="v">{f.num(res.v.pv, 2)}</b>],
          ['DV01', f.num(res.v.dv01, 2), t(L('PV change for +1 bp parallel shift of the curve', 'Eğride +1 bp paralel kaymada BD değişimi'))],
          [t(L('Annuity (Σ τ·DF)', 'Anüite (Σ τ·DF)')), f.num(res.v.annuity, 6)],
        ]} />}
      </Section>
    </div>
  );
}
