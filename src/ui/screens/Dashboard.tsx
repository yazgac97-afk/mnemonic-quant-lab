import { useAppState } from '../../core/store';
import { dayKey, median } from '../../core/stats';
import { tier } from '../../core/adaptive';
import { ANY_GEN } from '../../engines/registry';
import { L, Lf, UI, useLang, useT } from '../../i18n';
import { fmtMs, fmtPct } from '../components/kit';
import { HeatStrip, Sparkline } from '../components/charts';
import { Radar, Ring } from '../components/visual';
import { TRANSFER_NOTE } from '../../data/lessons';
import { MODULES } from '../modules';
import { GAMES } from './MemoryGym';
import { Flame, Clock, ChevronRight } from 'lucide-react';
import type { Route, ScreenProps } from '../App';

const BLOCKS: Record<string, { label: L; route: Route; modules: string[] }> = {
  memory: { label: L('Memory Gym', 'Hafıza Spor Salonu'), route: 'memory', modules: ['memory'] },
  math: { label: L('Quick Math Gym', 'Hızlı Matematik'), route: 'math', modules: ['math'] },
  formula: { label: L('Formula Recall', 'Formül Hatırlama'), route: 'srs', modules: ['formula', 'srs'] },
  arena: { label: L('Trading Interview', 'Trading Mülakatı'), route: 'arena', modules: ['arena'] },
  advmath: { label: L('Advanced Mathematics', 'İleri Matematik'), route: 'advmath', modules: ['advmath', 'lab'] },
};
const TILE_ROUTES: Route[] = ['academy', 'memory', 'math', 'advmath', 'vault', 'arena', 'lab', 'srs'];

export default function Dashboard({ go }: ScreenProps) {
  const t = useT();
  const lang = useLang();
  const sessions = useAppState((s) => s.sessions);
  const plan = useAppState((s) => s.settings.dailyPlan);
  const cards = useAppState((s) => s.cards);
  const skills = useAppState((s) => s.skills);
  const lessonsDone = useAppState((s) => s.lessonsDone);
  const today = dayKey(Date.now());
  const todays = sessions.filter((s) => dayKey(s.startedAt) === today);
  const minutesBy = (mods: string[]) => todays.filter((s) => mods.includes(s.module)).reduce((a, s) => a + s.durationMs, 0) / 60000;
  const srsMsToday = cards.flatMap((c) => c.history).filter((h) => dayKey(h.t) === today).reduce((a, h) => a + h.ms, 0) / 60000;
  const due = cards.filter((c) => !c.suspended && c.mem.due <= Date.now()).length;
  const blocks = plan.map((b) => {
    const info = BLOCKS[b.key];
    const done = b.key === 'formula' ? Math.max(minutesBy(info.modules), srsMsToday) : minutesBy(info.modules);
    return { ...b, info, done, pct: Math.min(1, done / Math.max(1, b.minutes)) };
  });
  const planTotal = blocks.reduce((a, b) => a + b.minutes, 0);
  const planDone = blocks.reduce((a, b) => a + Math.min(b.done, b.minutes), 0);

  const days = new Set(sessions.map((s) => dayKey(s.startedAt)));
  let streak = 0;
  for (let d = new Date(); days.has(dayKey(d)); d.setDate(d.getDate() - 1)) streak++;

  // 14-day series for KPI sparklines (only days with data contribute to ratios)
  const series = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const ss = sessions.filter((s) => dayKey(s.startedAt) === dayKey(d));
    const its = ss.flatMap((s) => s.items);
    const timed = its.filter((x) => x.ms > 0);
    return { acc: its.length ? its.filter((x) => x.correct).length / its.length : NaN, med: timed.length ? median(timed.map((x) => x.ms)) / 1000 : NaN, min: ss.reduce((a, s) => a + s.durationMs, 0) / 60000, n: its.length };
  });
  const last7 = sessions.filter((s) => s.startedAt > Date.now() - 7 * 86400000).flatMap((s) => s.items);
  const acc7 = last7.length ? last7.filter((i) => i.correct).length / last7.length : NaN;
  const med7 = median(last7.filter((i) => i.ms > 0).map((i) => i.ms));
  const min7 = series.slice(7).reduce((a, d) => a + d.min, 0);
  const heat = Array.from({ length: 84 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (83 - i));
    const k = dayKey(d);
    return { key: k, value: sessions.filter((s) => dayKey(s.startedAt) === k).reduce((a, s) => a + s.durationMs, 0) / 60000 };
  });

  // skill radar: mean adaptive level per category (only categories with data)
  const cat = (k: string) => (k.startsWith('mem:') ? 'memory' : ANY_GEN[k.split(':')[1]]?.category ?? 'other');
  const catNames: Record<string, L> = { arithmetic: L('Arithmetic', 'Aritmetik'), shortcuts: L('Shortcuts', 'Kısayollar'), percent: L('Percent', 'Yüzde'), fractions: L('Fractions', 'Kesirler'), advanced: L('Advanced', 'İleri'), financial: L('Financial', 'Finansal'), probability: L('Probability', 'Olasılık'), sequences: L('Sequences', 'Diziler'), memory: L('Memory', 'Hafıza') };
  const byCat = new Map<string, number[]>();
  Object.entries(skills).forEach(([k, v]) => { const c = cat(k); if (catNames[c]) byCat.set(c, [...(byCat.get(c) ?? []), v.level]); });
  const radar = Object.keys(catNames).filter((c) => byCat.has(c)).map((c) => ({ label: t(catNames[c]), value: byCat.get(c)!.reduce((a, b) => a + b, 0) / byCat.get(c)!.length / 10 }));
  const weak = Object.entries(skills).filter(([, v]) => v.n >= 5).sort((a, b) => a[1].level - b[1].level).slice(0, 5);

  const hour = new Date().getHours();
  const greet = hour < 12 ? L('Good morning', 'Günaydın') : hour < 18 ? L('Good afternoon', 'İyi günler') : L('Good evening', 'İyi akşamlar');
  const dateStr = new Date().toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  const tileMetric = (r: Route): string => {
    const mod = r === 'vault' ? 'formula' : r;
    const ss = sessions.filter((s) => s.module === mod);
    if (r === 'srs') return due ? t(Lf('{0} due', '{0} vadeli', due)) : t(L('Up to date', 'Güncel'));
    if (r === 'academy') return t(Lf('{0} lessons studied', '{0} ders çalışıldı', lessonsDone.length));
    if (r === 'vault') return t(Lf('{0} cards', '{0} kart', cards.filter((c) => c.deck === 'formulas').length));
    if (!ss.length) return t(L('Not started', 'Başlanmadı'));
    const its = ss.flatMap((s) => s.items);
    return `${its.length} · ${fmtPct(its.filter((i) => i.correct).length / Math.max(1, its.length))}`;
  };

  return (
    <div className="col fade-in">
      <header className="mod-head">
        <div className="inner">
          <Ring value={planDone / Math.max(1, planTotal)} size={92} stroke={8}>
            <div style={{ textAlign: 'center', lineHeight: 1.1 }}>
              <div style={{ fontSize: 18 }}>{Math.round((100 * planDone) / Math.max(1, planTotal))}%</div>
              <div style={{ fontSize: 9, color: 'var(--text-3)', fontFamily: 'var(--sans)' }}>{t(L('TODAY', 'BUGÜN'))}</div>
            </div>
          </Ring>
          <div>
            <h1>{t(greet)}</h1>
            <div className="tagline">{dateStr} · {planDone.toFixed(0)}/{planTotal} min</div>
          </div>
          <div className="chips">
            <div className="chip"><div className="k">{t(L('Streak', 'Seri'))}</div><div className="v row gap-s"><Flame size={16} color="var(--amber)" />{streak}</div></div>
            <button className="chip" style={{ cursor: 'pointer', textAlign: 'left' }} onClick={() => go('srs')}><div className="k">{t(L('Reviews due', 'Vadeli tekrar'))}</div><div className="v" style={{ color: due ? 'var(--amber)' : 'var(--green)' }}>{due}</div></button>
          </div>
        </div>
      </header>

      <div className="grid g4">
        <Kpi k={t(L('7-day accuracy', '7 günlük doğruluk'))} v={fmtPct(acc7)} d={`${last7.length} ${t(L('items', 'öğe'))}`} spark={series.map((d) => d.acc).filter(Number.isFinite)} />
        <Kpi k={t(L('7-day median time', '7 günlük medyan süre'))} v={Number.isFinite(med7) ? `${fmtMs(med7)}${t(UI.seconds)}` : '—'} spark={series.map((d) => d.med).filter(Number.isFinite)} color="var(--amber)" />
        <Kpi k={t(L('Minutes, last 7 days', 'Dakika, son 7 gün'))} v={min7.toFixed(0)} spark={series.map((d) => d.min)} color="var(--green)" />
        <Kpi k={t(L('Items answered', 'Cevaplanan öğe'))} v={sessions.reduce((a, s) => a + s.items.length, 0)} spark={series.map((d) => d.n)} color="#a594ff" />
      </div>

      <div className="grid g4">
        {TILE_ROUTES.map((r) => {
          const m = MODULES[r];
          const Ic = m.icon;
          return (
            <button key={r} className="list-item mod-tile" style={{ ['--accent' as string]: m.accent, ['--accent-dim' as string]: `color-mix(in srgb, ${m.accent} 14%, transparent)`, ['--accent-line' as string]: `color-mix(in srgb, ${m.accent} 45%, transparent)` }} onClick={() => go(r)}>
              <div className="top"><span className="tile-ico"><Ic size={18} /></span><ChevronRight size={16} color="var(--text-3)" /></div>
              <strong>{t(m.label)}</strong>
              <span className="small muted mono">{tileMetric(r)}</span>
            </button>
          );
        })}
      </div>

      <div className="grid g2">
        <div className="panel">
          <div className="panel-head"><h2>{t(L('Today’s routine', 'Bugünkü rutin'))}</h2><button className="btn sm ghost" onClick={() => go('settings')}>{t(L('edit schedule', 'programı düzenle'))}</button></div>
          <div className="col">
            {blocks.map((b) => {
              const Ic = MODULES[b.info.route].icon;
              return (
                <button key={b.key} className="list-item" onClick={() => go(b.info.route)} style={{ ['--accent' as string]: MODULES[b.info.route].accent, ['--accent-dim' as string]: `color-mix(in srgb, ${MODULES[b.info.route].accent} 14%, transparent)`, ['--accent-line' as string]: `color-mix(in srgb, ${MODULES[b.info.route].accent} 45%, transparent)` }}>
                  <div className="tile" style={{ alignItems: 'center' }}>
                    <span className="tile-ico"><Ic size={17} /></span>
                    <div className="body">
                      <div className="row between"><strong>{t(b.info.label)}</strong><span className="mono small"><Clock size={12} style={{ verticalAlign: -1 }} /> {b.done.toFixed(1)} / {b.minutes} min</span></div>
                      <div className="lvl-bar" style={{ height: 5 }}><div style={{ width: `${b.pct * 100}%`, background: b.pct >= 1 ? 'var(--green)' : undefined }} /></div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="panel">
          <h2 className="mb">{t(L('Skill profile', 'Beceri profili'))}</h2>
          {radar.length >= 3 ? (
            <div style={{ display: 'grid', placeItems: 'center' }}><Radar axes={radar} size={300} /></div>
          ) : (
            <div className="empty">{t(L('Your skill profile appears after you have trained in at least three areas.', 'Beceri profiliniz en az üç alanda antrenman yaptıktan sonra görünür.'))}</div>
          )}
          <p className="small faint">{t(L('Axis = mean adaptive level (1–10) in each area, from your own sessions.', 'Eksen = her alandaki ortalama uyarlanabilir seviye (1–10), kendi oturumlarınızdan.'))}</p>
        </div>
      </div>

      <div className="grid g2">
        <div className="panel">
          <h2 className="mb">{t(L('Training consistency (12 weeks)', 'Antrenman sürekliliği (12 hafta)'))}</h2>
          <HeatStrip days={heat} />
        </div>
        <div className="panel">
          <h2 className="mb">{t(L('Focus next', 'Sıradaki odak'))}</h2>
          {weak.length === 0 ? (
            <div className="empty">{t(L('Weak areas appear after ~5 attempts per drill.', 'Zayıf alanlar alıştırma başına ~5 denemeden sonra görünür.'))}</div>
          ) : (
            <div className="col gap-s">
              {weak.map(([k, v]) => {
                const id = k.split(':')[1];
                const isMem = k.startsWith('mem:');
                return (
                  <button key={k} className="list-item" onClick={() => go(isMem ? 'memory' : 'math', isMem ? id : undefined)}>
                    <div className="row between"><span>{isMem ? (GAMES.find((g) => g.id === id) ? t(GAMES.find((g) => g.id === id)!.name) : id) : ANY_GEN[id] ? t(ANY_GEN[id].name) : id}</span><span className="lvl">L{tier(v.level)} · {v.n}</span></div>
                    <div className="lvl-bar"><div style={{ width: `${v.level * 10}%`, background: 'var(--amber)' }} /></div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <p className="small faint">{t(TRANSFER_NOTE)}</p>
    </div>
  );
}

function Kpi({ k, v, d, spark, color = 'var(--accent)' }: { k: string; v: React.ReactNode; d?: string; spark: number[]; color?: string }) {
  return (
    <div className="panel">
      <div className="stat"><span className="k">{k}</span></div>
      <div className="kpi">
        <span className="mono" style={{ fontSize: '1.7em', fontWeight: 600 }}>{v}</span>
        <Sparkline values={spark} width={96} height={34} color={color} />
      </div>
      {d && <div className="small faint">{d}</div>}
    </div>
  );
}
