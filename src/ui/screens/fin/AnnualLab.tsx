import { useState } from 'react';
import { L, useT } from '../../../i18n';
import { useAppState } from '../../../core/store';
import { annualize, ANNUALIZATIONS, periodReturn, type Annualization } from '../../../engines/fin/core';
import { bridges } from '../../../engines/fin/bridge';
import type { ScreenProps } from '../../routes';
import { ModuleHeader } from '../../components/visual';
import { LineChart } from '../../components/charts';
import { Tex } from '../../components/kit';
import { BridgePanel, Choice, ConventionBar, ErrorNote, Fields, NumField, Section, useCalc, useFmt } from '../../components/fin';

export default function AnnualLab(_: ScreenProps) {
  const t = useT();
  const f = useFmt();
  const fin = useAppState((s) => s.settings.fin);
  const [mode, setMode] = useState<'return' | 'prices'>('prices');
  const [R, setR] = useState(3.7228); // %
  const [p0, setP0] = useState(67.15);
  const [p1, setP1] = useState(69.65);
  const [days, setDays] = useState(43);
  const [B, setB] = useState<number>(fin.dayBasis);
  const [pref, setPref] = useState<Annualization>(fin.annualization === 'simple' ? 'simple' : fin.annualization);
  const [rate, setRate] = useState(40);
  const [rateConv, setRateConv] = useState<Annualization>('simple');

  const hp = mode === 'return' ? R / 100 : p1 / p0 - 1;
  const res = useCalc(() => Object.fromEntries(ANNUALIZATIONS.map((a) => [a.id, annualize(hp, days, a.id, B)])) as Record<Annualization, number>, [hp, days, B]);
  const conv = useCalc(() => {
    const per = periodReturn(rate / 100, days, rateConv, B);
    return { per, all: Object.fromEntries(ANNUALIZATIONS.map((a) => [a.id, annualize(per, days, a.id, B)])) as Record<Annualization, number> };
  }, [rate, rateConv, days, B]);

  const curve = useCalc(() => ANNUALIZATIONS.map((a, i) => ({
    name: t(a.label),
    color: ['var(--accent-primary)', 'var(--status-warning)', 'var(--status-positive)', 'var(--memory-accent)'][i],
    points: Array.from({ length: 36 }, (_, k) => { const d = 5 + k * 10; const per = Math.pow(1 + hp, d / days) - 1; return { x: d, y: annualize(per, d, a.id, B) * 100 }; }),
  })), [hp, days, B, t]);

  const br = { simple: bridges.annualSimple, effective: bridges.annualEffective, continuous: bridges.annualContinuous, daily: bridges.annualDaily }[pref](hp, days, B);

  return (
    <div className="col fade-in">
      <ModuleHeader id="annual" />
      <ConventionBar items={[`B = ${B}`, `d = ${days}`, L('Holding-period return R is compounded, never re-labelled', 'Dönem getirisi R bileşiklenir, yeniden etiketlenmez')]} />
      <div className="grid g2">
        <Section title={L('Holding-period return', 'Dönem getirisi')} right={<div className="seg sm"><button className={mode === 'prices' ? 'on' : ''} onClick={() => setMode('prices')}>{t(L('From prices', 'Fiyatlardan'))}</button><button className={mode === 'return' ? 'on' : ''} onClick={() => setMode('return')}>R</button></div>}>
          <Fields>
            {mode === 'prices' ? (
              <>
                <NumField label={L('Start price (spot)', 'Başlangıç fiyatı (spot)')} value={p0} onChange={setP0} min={0} />
                <NumField label={L('End price (futures / forward)', 'Bitiş fiyatı (vadeli / forward)')} value={p1} onChange={setP1} min={0} />
              </>
            ) : <NumField label={L('Return over the period', 'Dönem getirisi')} value={R} onChange={setR} unit="%" />}
            <NumField label={L('Days', 'Gün')} value={days} onChange={setDays} unit="days" min={1} />
            <Choice label={L('Day basis B', 'Gün bazı B')} value={B} onChange={setB} options={[{ v: 365, label: '365' }, { v: 360, label: '360' }, { v: 366, label: '366' }]} />
          </Fields>
          <div className="small muted">R = {f.pct(hp, 6)}{mode === 'prices' && <> = {f.num(p1, 4)} ÷ {f.num(p0, 4)} − 1</>}</div>
          <ErrorNote err={res.err} />
          {res.v && (
            <table className="t data">
              <thead><tr><th>{t(L('Convention', 'Konvansiyon'))}</th><th>{t(L('Formula', 'Formül'))}</th><th className="num">{t(L('Annual rate', 'Yıllık oran'))}</th></tr></thead>
              <tbody>
                {ANNUALIZATIONS.map((a) => (
                  <tr key={a.id} className={pref === a.id ? 'sel' : ''} onClick={() => setPref(a.id)} style={{ cursor: 'pointer' }}>
                    <td>{t(a.label)}<div className="small faint">{t(a.note)}</div></td>
                    <td><Tex tex={a.tex} /></td>
                    <td className="num mono">{f.pct(res.v![a.id], 4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="small faint">{t(L('The daily-compounded nominal rate is NOT the effective annual yield: it states a rate that, compounded daily, reproduces R. Differences between rows are conventions, not calculation errors.', 'Günlük bileşik nominal oran efektif yıllık getiri DEĞİLDİR: günlük bileşiklendiğinde R’yi veren oranı ifade eder. Satırlar arasındaki farklar hesap hatası değil, konvansiyon farkıdır.'))}</p>
        </Section>
        <Section title={L('Rate vs tenor for the same daily growth', 'Aynı günlük büyüme için oran–vade')}>
          {curve.v && <LineChart series={curve.v} yFmt={(v) => `${v.toFixed(1)}%`} xLabels={(x) => `${x}d`} />}
          <p className="small faint">{t(L('Each curve compounds the same daily growth to the tenor on the x-axis and annualises it. Simple and effective diverge as the tenor shrinks or rates rise.', 'Her eğri aynı günlük büyümeyi x eksenindeki vadeye bileşikler ve yıllıklandırır. Vade kısaldıkça veya oranlar yükseldikçe basit ve efektif ayrışır.'))}</p>
          <BridgePanel b={br} title={L('Selected convention — Excel & Python', 'Seçili konvansiyon — Excel ve Python')} />
          <Choice label={L('Preferred convention for this calculator', 'Bu hesaplayıcı için tercih edilen konvansiyon')} value={pref} onChange={setPref} options={ANNUALIZATIONS.map((a) => ({ v: a.id, label: a.label }))} />
        </Section>
        <Section title={L('Convert a quoted rate between conventions', 'Kote edilmiş bir oranı konvansiyonlar arasında çevir')}>
          <Fields>
            <NumField label={L('Quoted annual rate', 'Kote yıllık oran')} value={rate} onChange={setRate} unit="%" />
            <Choice label={L('Quoted as', 'Kote ediliş biçimi')} value={rateConv} onChange={setRateConv} options={ANNUALIZATIONS.map((a) => ({ v: a.id, label: a.label }))} />
          </Fields>
          <ErrorNote err={conv.err} />
          {conv.v && (
            <table className="t data"><tbody>
              <tr><td>{t(L('Return over', 'Dönem getirisi —'))} {days} {t(L('days', 'gün'))}</td><td className="num mono">{f.pct(conv.v.per, 6)}</td></tr>
              {ANNUALIZATIONS.map((a) => <tr key={a.id}><td>{t(a.label)}</td><td className="num mono">{f.pct(conv.v!.all[a.id], 4)}</td></tr>)}
            </tbody></table>
          )}
          <p className="small faint">{t(L('Conversion goes through the period return over the stated days, so it depends on the tenor — a 40% simple rate is a different effective rate at 30 days than at 365 days.', 'Dönüşüm belirtilen günlerdeki dönem getirisi üzerinden yapılır, bu yüzden vadeye bağlıdır — %40 basit oran 30 günde 365 güne göre farklı bir efektif orandır.'))}</p>
        </Section>
      </div>
    </div>
  );
}
