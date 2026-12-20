import { useState } from 'react';
import { useAppState, type SessionRecord } from '../../core/store';
import { dayKey, histogram, median, quantile, slope } from '../../core/stats';
import { retrievability } from '../../core/fsrs';
import { ANY_GEN } from '../../engines/registry';
import { ERROR_LABELS } from '../../engines/math/check';
import { GAMES } from './MemoryGym';
import { L, UI, useT } from '../../i18n';
import { BarChart, LineChart } from '../components/charts';
import { fmtMs, fmtPct, Seg, Stat } from '../components/kit';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';

type Range = 7 | 30 | 90 | 3650;

export default function Analytics(_: ScreenProps) {
  const t = useT();
  const all = useAppState((s) => s.sessions);
  const cards = useAppState((s) => s.cards);
  const records = useAppState((s) => s.records);
  const [range, setRange] = useState<Range>(30);
  const [mod, setMod] = useState<'all' | SessionRecord['module']>('all');
  const since = Date.now() - range * 86400000;
  const sessions = all.filter((s) => s.startedAt >= since && (mod === 'all' || s.module === mod));
  const items = sessions.flatMap((s) => s.items.map((i) => ({ ...i, t: s.startedAt, module: s.module, game: s.game })));

  if (!all.length) return <div className="empty">{t(UI.noData)}</div>;

  // daily series
  const days = [...new Set(items.map((i) => dayKey(i.t)))].sort();
  const dayIdx = (k: string) => days.indexOf(k);
  const daily = days.map((k) => {
    const its = items.filter((i) => dayKey(i.t) === k);
    const timed = its.filter((i) => i.ms > 0);
    return { k, acc: its.filter((i) => i.correct).length / its.length, med: timed.length ? median(timed.map((i) => i.ms)) / 1000 : NaN, n: its.length, min: sessions.filter((s) => dayKey(s.startedAt) === k).reduce((a, s) => a + s.durationMs, 0) / 60000 };
  });
  const accTrend = slope(daily.map((_, i) => i), daily.map((d) => d.acc));
  const timed = items.filter((i) => i.ms > 0 && i.ms < 120_000);
  const hist = histogram(timed.map((i) => i.ms / 1000), 16, 0, Math.min(60, Math.max(5, quantile(timed.map((i) => i.ms / 1000), 0.97) || 10)));
  // by difficulty
  const byDiff = Array.from({ length: 10 }, (_, d) => {
    const its = items.filter((i) => i.difficulty === d + 1 && (i.module === 'math' || i.module === 'arena'));
    return { label: `L${d + 1}`, value: its.length ? its.filter((i) => i.correct).length / its.length : 0, n: its.length };
  }).filter((x) => x.n > 0);
  // topic weaknesses (generator-level)
  const byGen = new Map<string, { n: number; ok: number; ms: number[] }>();
  items.forEach((i) => {
    const k = i.gen ?? (i.module === 'memory' ? i.game : i.category);
    const g = byGen.get(k) ?? { n: 0, ok: 0, ms: [] };
    g.n++;
    if (i.correct) g.ok++;
    if (i.ms) g.ms.push(i.ms);
    byGen.set(k, g);
  });
  const topics = [...byGen.entries()].filter(([, g]) => g.n >= 3).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n);
  // error patterns
  const errs = new Map<string, number>();
  items.filter((i) => !i.correct && i.errorTag).forEach((i) => errs.set(i.errorTag!, (errs.get(i.errorTag!) ?? 0) + 1));
  // speed vs accuracy per generator
  // retention curve from SRS: bucket predicted R vs observed success
  const logs = cards.flatMap((c) => c.history).filter((h) => h.retrievability != null);
  const buckets = [0.5, 0.7, 0.8, 0.9, 0.95, 1.01];
  const calib = buckets.slice(0, -1).map((lo, i) => {
    const hs = logs.filter((h) => h.retrievability! >= lo && h.retrievability! < buckets[i + 1]);
    return { label: `${Math.round(lo * 100)}–${Math.min(100, Math.round(buckets[i + 1] * 100))}%`, value: hs.length ? hs.filter((h) => h.grade > 1).length / hs.length : 0, n: hs.length };
  }).filter((b) => b.n > 0);
  const formulaCards = cards.filter((c) => c.deck === 'formulas' && c.mem.last);
  const meanR = formulaCards.length ? formulaCards.reduce((s, c) => s + retrievability((Date.now() - c.mem.last!) / 86400000, c.mem.stability), 0) / formulaCards.length : NaN;
  // memory game span progression (max level-weighted score by session)
  const memSessions = sessions.filter((s) => s.module === 'memory');
  const memGames = [...new Set(memSessions.map((s) => s.game))];
  const colors = ['var(--cyan)', 'var(--amber)', 'var(--green)', 'var(--red)', '#9a8cff', '#d98cd9'];

  return (
    <div className="col fade-in">
      <ModuleHeader id="analytics" chips={[{ k: t(L('Sessions', 'Oturum')), v: all.length }]} />
      <div className="panel row between">
        <Seg value={range} onChange={setRange} options={[{ v: 7 as Range, label: '7d' }, { v: 30 as Range, label: '30d' }, { v: 90 as Range, label: '90d' }, { v: 3650 as Range, label: t(L('All', 'Tümü')) }]} />
        <Seg value={mod} onChange={setMod} options={[{ v: 'all' as const, label: t(L('All', 'Tümü')) }, { v: 'memory' as const, label: t(L('Memory', 'Hafıza')) }, { v: 'math' as const, label: t(L('Math', 'Matematik')) }, { v: 'arena' as const, label: t(L('Arena', 'Arena')) }, { v: 'formula' as const, label: t(L('Formulas', 'Formüller')) }, { v: 'advmath' as const, label: t(L('Adv. math', 'İleri mat.')) }, { v: 'lab' as const, label: 'Lab' }]} />
      </div>
      {items.length === 0 ? (
        <div className="empty">{t(L('No sessions in this range.', 'Bu aralıkta oturum yok.'))}</div>
      ) : (
        <>
          <div className="grid g4">
            <div className="panel"><Stat k={t(UI.accuracy)} v={fmtPct(items.filter((i) => i.correct).length / items.length)} d={`${items.length} ${t(L('items', 'öğe'))}`} /></div>
            <div className="panel"><Stat k={t(UI.median)} v={timed.length ? `${fmtMs(median(timed.map((i) => i.ms)))}${t(UI.seconds)}` : '—'} d={`p90 ${timed.length ? fmtMs(quantile(timed.map((i) => i.ms), 0.9)) : '—'}${t(UI.seconds)}`} /></div>
            <div className="panel"><Stat k={t(L('Training volume', 'Antrenman hacmi'))} v={`${(sessions.reduce((a, s) => a + s.durationMs, 0) / 60000).toFixed(0)} ${t(L('min', 'dk'))}`} d={`${sessions.length} ${t(L('sessions', 'oturum'))}`} /></div>
            <div className="panel"><Stat k={t(L('Accuracy trend', 'Doğruluk eğilimi'))} v={Number.isFinite(accTrend) ? `${accTrend >= 0 ? '+' : ''}${(accTrend * 100).toFixed(2)} pp/${t(L('day', 'gün'))}`: '—'} tone={accTrend > 0 ? 'green' : accTrend < 0 ? 'red' : undefined} d={t(L('OLS slope over active days', 'aktif günler üzerinde EKK eğimi'))} /></div>
          </div>
          <div className="grid g2">
            <div className="panel">
              <h3>{t(L('Daily accuracy & median time', 'Günlük doğruluk ve medyan süre'))}</h3>
              <LineChart series={[{ name: t(UI.accuracy) + ' %', color: 'var(--cyan)', points: daily.map((d) => ({ x: dayIdx(d.k), y: d.acc * 100 })) }]} xLabels={(x) => days[x]?.slice(5) ?? ''} yMin={0} yMax={100} />
              <LineChart series={[{ name: t(UI.median) + ' (s)', color: 'var(--amber)', points: daily.filter((d) => Number.isFinite(d.med)).map((d) => ({ x: dayIdx(d.k), y: d.med })) }]} xLabels={(x) => days[x]?.slice(5) ?? ''} height={160} />
            </div>
            <div className="panel">
              <h3>{t(L('Speed distribution (s)', 'Hız dağılımı (sn)'))}</h3>
              <BarChart bars={hist.map((h) => ({ label: h.x1 - h.x0 < 1 ? h.x0.toFixed(1) : h.x0.toFixed(0), value: h.n }))} />
              <h3 className="mt">{t(L('Accuracy by difficulty', 'Zorluğa göre doğruluk'))}</h3>
              {byDiff.length ? <BarChart bars={byDiff.map((d) => ({ label: d.label, value: d.value * 100 }))} height={160} yMax={100} yFmt={(v) => `${v.toFixed(0)}%`} /> : <div className="empty small">—</div>}
            </div>
          </div>
          <div className="grid g2">
            <div className="panel">
              <h3>{t(L('Topic weaknesses (≥3 attempts)', 'Konu zayıflıkları (≥3 deneme)'))}</h3>
              <table className="t mt">
                <thead><tr><th>{t(L('Topic', 'Konu'))}</th><th className="num">n</th><th className="num">{t(UI.accuracy)}</th><th className="num">{t(UI.median)}</th></tr></thead>
                <tbody>{topics.slice(0, 14).map(([k, g]) => <tr key={k}><td>{ANY_GEN[k] ? t(ANY_GEN[k].name) : GAMES.find((g) => g.id === k) ? t(GAMES.find((g) => g.id === k)!.name) : k}</td><td className="num">{g.n}</td><td className={`num ${g.ok / g.n < 0.7 ? 'red' : ''}`}>{fmtPct(g.ok / g.n)}</td><td className="num">{g.ms.length ? fmtMs(median(g.ms)) : '—'}</td></tr>)}</tbody>
              </table>
            </div>
            <div className="panel">
              <h3>{t(L('Error patterns', 'Hata örüntüleri'))}</h3>
              {errs.size ? <BarChart bars={[...errs.entries()].map(([k, n]) => ({ label: t(ERROR_LABELS[k as keyof typeof ERROR_LABELS] ?? ERROR_LABELS.calculation).split(' ')[0], value: n, color: 'var(--red)' }))} height={170} /> : <div className="empty small">{t(L('No classified errors.', 'Sınıflanmış hata yok.'))}</div>}
              <h3 className="mt">{t(L('Memory retention (SRS calibration)', 'Hafıza kalıcılığı (SRS kalibrasyonu)'))}</h3>
              {calib.length ? <><BarChart bars={calib.map((c) => ({ label: c.label, value: c.value * 100 }))} height={150} yMax={100} yFmt={(v) => `${v.toFixed(0)}%`} /><p className="small faint">{t(L('Observed recall rate per predicted-retrievability bucket. Well-calibrated FSRS → bars ≈ bucket values.', 'Tahmini geri çağrılabilirlik dilimine göre gözlenen hatırlama oranı. İyi kalibre FSRS → çubuklar ≈ dilim değerleri.'))}</p></> : <div className="empty small">{t(L('Needs reviewed SRS cards.', 'Tekrar edilmiş SRS kartları gerekir.'))}</div>}
              <div className="mt"><Stat k={t(L('Formula mastery (mean R)', 'Formül ustalığı (ort. R)'))} v={fmtPct(meanR)} d={`${formulaCards.length} ${t(L('reviewed formula cards', 'tekrar edilmiş formül kartı'))}`} /></div>
            </div>
          </div>
          {memGames.length > 0 && (
            <div className="panel">
              <h3>{t(L('Memory Gym progression (score per round)', 'Hafıza Salonu ilerlemesi (tur başına skor)'))}</h3>
              <LineChart series={memGames.slice(0, 6).map((g, i) => ({ name: g, color: colors[i], points: memSessions.filter((s) => s.game === g).map((s, j) => ({ x: j + 1, y: Number(s.extra?.level ?? 0) * 10 + s.score / 10 })) }))} />
              <p className="small faint">{t(L('Plotted value = level × 10 + accuracy/10, so higher levels dominate.', 'Çizilen değer = seviye × 10 + doğruluk/10; yüksek seviye baskındır.'))}</p>
            </div>
          )}
          <div className="panel">
            <h3>{t(L('Personal records', 'Kişisel rekorlar'))}</h3>
            <table className="t mt">
              <tbody>{Object.entries(records).sort().map(([k, v]) => <tr key={k}><td className="mono">{k}</td><td className="num">{v}</td></tr>)}</tbody>
            </table>
          </div>
        </>
      )}
      <p className="small faint">{t(L('All figures are computed from your own recorded sessions. No IQ scores or population percentiles are shown — none can be derived from this data.', 'Tüm rakamlar kendi kayıtlı oturumlarınızdan hesaplanır. IQ puanı veya nüfus yüzdeliği gösterilmez — bu verilerden türetilemez.'))}</p>
    </div>
  );
}
