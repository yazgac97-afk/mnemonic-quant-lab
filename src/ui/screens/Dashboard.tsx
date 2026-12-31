import { ContinueCard } from '../components/ContinueCard';
import { RecallCard } from '../components/RecallCard';
import { ResumeCard } from '../components/ModuleStrip';
import { useState } from 'react';
import { setState, useAppState } from '../../core/store';
import { planToday, PROFILES, type ProfileId } from '../../core/planner';
import { dayKey, median } from '../../core/stats';
import { skillFrac, tier, tier20 } from '../../core/adaptive';
import { ANY_GEN } from '../../engines/registry';
import { registerSessionNames, sessionName } from '../../core/sessionNames';
import { MODE_INFO } from '../components/QuestionRunner';
registerSessionNames((g) => ANY_GEN[g]?.name ?? ANY_GEN[g.replace(/^[a-z0-9]+:/, '')]?.name);
import { L, Lf, UI, useLang, useT } from '../../i18n';
import { fmtMs, fmtPct } from '../components/kit';
import { HeatStrip, Sparkline } from '../components/charts';
import { Radar } from '../components/visual';
import { TRANSFER_NOTE } from '../../data/lessons';
import { MODULES } from '../modules';
import { GAMES } from './MemoryGym';
import { Flame, Clock, ChevronRight, Play, SlidersHorizontal, NotebookPen, Repeat2, Eye, EyeOff, Sun } from 'lucide-react';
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
  const settings = useAppState((s) => s.settings);
  const mistakes = useAppState((s) => s.mistakes);
  const [editing, setEditing] = useState(false);
  // 29 Dec 2026: the block routine (minutes per area) and the module tiles are hidden until shown (Edit layout) —
  // the daily goal is one number and the menu already lists the modules
  const OPT_IN = new Set(['routine', 'tiles']);
  const shown = new Set(settings.dashShown ?? []);
  const hidden = new Set([...(settings.dashHidden ?? []), ...[...OPT_IN].filter((id) => !shown.has(id))]);
  const toggle = (id: string) => setState((st) => {
    if (OPT_IN.has(id)) { const x = new Set(st.settings.dashShown ?? []); if (x.has(id)) x.delete(id); else x.add(id); st.settings.dashShown = [...x]; return; }
    const h = new Set(st.settings.dashHidden ?? []); if (h.has(id)) h.delete(id); else h.add(id); st.settings.dashHidden = [...h];
  });
  const today = dayKey(Date.now());
  const todays = sessions.filter((s) => dayKey(s.startedAt) === today);
  const minutesBy = (mods: string[]) => todays.filter((s) => mods.includes(s.module)).reduce((a, s) => a + s.durationMs, 0) / 60000;
  const srsMsToday = cards.flatMap((c) => c.history).filter((h) => dayKey(h.t) === today).reduce((a, h) => a + h.ms, 0) / 60000;
  const due = cards.filter((c) => !c.suspended && c.mem.due <= Date.now()).length;
  const openMistakes = mistakes.filter((m) => !m.resolved).length;
  const skillName = (k: string): L => {
    const id = k.split(':')[1];
    if (k.startsWith('mem:')) { const g = GAMES.find((x) => x.id === id); return g ? g.name : L(id, id); }
    return ANY_GEN[id]?.name ?? L(id, id);
  };
  const todayPlan = planToday({ profile: settings.trainingProfile, minutes: settings.sessionMinutes, now: Date.now(), dueCards: due, openMistakes, skills, sessions, skillName });
  const last = sessions.length ? sessions.reduce((a, b) => (b.startedAt > a.startedAt ? b : a)) : null;
  const lastRoute: Route | null = last ? (last.module === 'formula' ? 'vault' : (last.module as Route)) : null;
  const ago = (ms: number) => { const m = Math.round((Date.now() - ms) / 60000); return m < 60 ? t(Lf('{0} min ago', '{0} dk önce', m)) : m < 1440 ? t(Lf('{0} h ago', '{0} sa önce', Math.round(m / 60))) : t(Lf('{0} days ago', '{0} gün önce', Math.round(m / 1440))); };
  const blocks = plan.map((b) => {
    const info = BLOCKS[b.key];
    const done = b.key === 'formula' ? Math.max(minutesBy(info.modules), srsMsToday) : minutesBy(info.modules);
    return { ...b, info, done, pct: Math.min(1, done / Math.max(1, b.minutes)) };
  });
  // one daily goal (29 Dec 2026): the session length of the training profile; minutes come from every session today
  const planTotal = Math.max(1, settings.sessionMinutes);
  const planDone = Math.max(todays.reduce((a, s) => a + s.durationMs, 0) / 60000, srsMsToday);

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
  Object.entries(skills).forEach(([k, v]) => { const c = cat(k); if (catNames[c]) byCat.set(c, [...(byCat.get(c) ?? []), skillFrac(k, v.level)]); });
  const radar = Object.keys(catNames).filter((c) => byCat.has(c)).map((c) => ({ label: t(catNames[c]), value: byCat.get(c)!.reduce((a, b) => a + b, 0) / byCat.get(c)!.length }));
  const weak = Object.entries(skills).filter(([, v]) => v.n >= 5).sort((a, b) => skillFrac(a[0], a[1].level) - skillFrac(b[0], b[1].level)).slice(0, 5);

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
      <header className="dash-head">
        <div className="dash-top">
          <div>
            <div className="dash-date">{dateStr}</div>
            <h1>{t(greet)}</h1>
          </div>
          <button className="btn sm ghost" onClick={() => setEditing((e) => !e)} aria-pressed={editing} aria-label={t(L('Edit layout', 'Düzeni değiştir'))}>
            <SlidersHorizontal size={16} />{editing ? t(L('Done', 'Bitti')) : null}
          </button>
        </div>
        <div className="dash-progress" role="progressbar" aria-valuemin={0} aria-valuemax={planTotal} aria-valuenow={Math.round(planDone)}>
          <div className="dash-progress-row">
            <span>{t(L('Daily goal', 'Günlük hedef'))}</span>
            <span className="mono">{planDone.toFixed(0)} / {planTotal} {t(L('min', 'dk'))} · {Math.round((100 * planDone) / Math.max(1, planTotal))}%</span>
          </div>
          <div className="progress"><div style={{ width: `${Math.min(100, (100 * planDone) / Math.max(1, planTotal))}%` }} /></div>
        </div>
        <div className="dash-stats">
          <div><span className="k">{t(L('Streak', 'Seri'))}</span><span className="v mono"><Flame size={15} color={streak ? 'var(--amber)' : 'var(--text-3)'} />{streak}</span></div>
          <button onClick={() => go('srs')}><span className="k">{t(L('Reviews due', 'Vadeli tekrar'))}</span><span className="v mono" style={{ color: due ? 'var(--amber)' : undefined }}>{due}</span></button>
          <button onClick={() => go('mistakes')}><span className="k">{t(L('Open mistakes', 'Açık hata'))}</span><span className="v mono">{openMistakes}</span></button>
        </div>
      </header>
      {/* 29 Dec 2026: one primary action (Next step) and one secondary (Today's training); other suggestions are folded */}
      <ResumeCard go={go} />
      <RecallCard go={go} />
      <ContinueCard />
      <button className="bx-home" onClick={() => go('today')}>
        <Sun size={26} color="var(--accent-primary)" />
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
          <span className="bx-home-t">{t(L('Today’s training', 'Bugünün antrenmanı'))}</span>
          <span className="bx-home-s">{t(L('One tap: due cards → mistakes to retry → weakest topics → one game', 'Tek dokunuş: vadesi gelen kartlar → tekrar edilecek hatalar → zayıf konular → bir oyun'))}</span>
        </span>
        <span className="bx-home-cta">{t(L('Start', 'Başla'))}<ChevronRight size={16} /></span>
      </button>

      {editing && <div className="panel tight small muted">{t(L('Choose which widgets the Command Center shows. Hidden widgets keep their data; nothing is deleted.', 'Komuta Merkezi’nin hangi bileşenleri göstereceğini seçin. Gizlenen bileşenlerin verisi korunur; hiçbir şey silinmez.'))}</div>}

      <details className="dash-more" open={editing || undefined}>
      <summary>{t(L('More suggestions: today’s plan, last session, queue', 'Diğer öneriler: bugünün planı, son oturum, kuyruk'))}</summary>
      <div className="grid g2">
        <W id="plan" label={WIDGETS.plan} editing={editing} hidden={hidden.has('plan')} onToggle={toggle}>
          <div className="panel">
            <div className="panel-head">
              <h2>{t(L('Today’s plan', 'Bugünün planı'))}</h2>
              <button className="btn sm ghost" onClick={() => go('settings', 'routine')}>{t(PROFILES[(settings.trainingProfile in PROFILES ? settings.trainingProfile : 'balanced') as ProfileId].name)} · {settings.sessionMinutes} {t(L("min", "dk"))}</button>
            </div>
            <div className="col gap-s">
              {todayPlan.map((b, i) => {
                const m = MODULES[b.route];
                const Ic = m.icon;
                return (
                  <button key={b.key + i} className="list-item" onClick={() => go(b.route, b.sub)}>
                    <div className="tile" style={{ alignItems: 'center' }}>
                      <span className="tile-ico"><Ic size={17} /></span>
                      <div className="body">
                        <div className="row between"><strong>{i + 1}. {b.key === 'weak' ? t(L('Weak point', 'Zayıf nokta')) : t(m.label)}</strong><span className="mono small"><Clock size={12} style={{ verticalAlign: -1 }} /> {b.minutes} {t(L("min", "dk"))}</span></div>
                        <div className="small muted">{t(b.reason)}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="small faint mt">{t(L('Built from your due cards, open mistakes, adaptive levels and when you last trained each area.', 'Vadesi gelen kartlarınız, açık hatalarınız, uyarlanabilir seviyeleriniz ve her alanı en son ne zaman çalıştığınızdan oluşturulur.'))}</p>
          </div>
        </W>
        <div className="col">
          <W id="continue" label={WIDGETS.continue} editing={editing} hidden={hidden.has('continue')} onToggle={toggle}>
            <div className="panel">
              <h2 className="mb">{t(L('Continue', 'Devam et'))}</h2>
              {last && lastRoute && MODULES[lastRoute] ? (
                <button className="list-item" style={{ width: "100%" }} onClick={() => go(lastRoute)}>
                  <div className="tile" style={{ alignItems: 'center' }}>
                    <span className="tile-ico"><Play size={17} /></span>
                    <div className="body">
                      <div className="row between"><strong>{t(MODULES[lastRoute].label)}</strong><span className="small faint">{ago(last.startedAt)}</span></div>
                      <div className="small muted">{t(sessionName(last))}{last.mode && (MODE_INFO as Record<string, { name: L }>)[last.mode] ? ` · ${t((MODE_INFO as Record<string, { name: L }>)[last.mode].name)}` : ''} · {last.items.length ? `${last.items.filter((i) => i.correct).length}/${last.items.length}` : `${t(L('score', 'skor'))} ${last.score}`}</div>
                    </div>
                  </div>
                </button>
              ) : <div className="empty">{t(L('Your last session will appear here.', 'Son oturumunuz burada görünecek.'))}</div>}
            </div>
          </W>
          <W id="queue" label={WIDGETS.queue} editing={editing} hidden={hidden.has('queue')} onToggle={toggle}>
            <div className="panel">
              <h2 className="mb">{t(L('Queue', 'Kuyruk'))}</h2>
              <div className="grid g2">
                <button className="list-item" onClick={() => go('srs', 'review')}>
                  <div className="row gap-s"><Repeat2 size={16} /><strong>{due}</strong></div>
                  <div className="small muted">{t(L('cards due', 'vadeli kart'))}</div>
                </button>
                <button className="list-item" onClick={() => go('mistakes')}>
                  <div className="row gap-s"><NotebookPen size={16} /><strong>{openMistakes}</strong></div>
                  <div className="small muted">{t(L('open mistakes', 'açık hata'))}</div>
                </button>
              </div>
            </div>
"          </W>
        </div>
      </div>
      </details>

      <W id="kpis" label={WIDGETS.kpis} editing={editing} hidden={hidden.has('kpis')} onToggle={toggle}>
      <div className="grid g4">
        <Kpi k={t(L('7-day accuracy', '7 günlük doğruluk'))} v={fmtPct(acc7)} d={`${last7.length} ${t(L('items', 'öğe'))}`} spark={series.map((d) => d.acc).filter(Number.isFinite)} />
        <Kpi k={t(L('7-day median time', '7 günlük medyan süre'))} v={Number.isFinite(med7) ? `${fmtMs(med7)}${t(UI.seconds)}` : '—'} spark={series.map((d) => d.med).filter(Number.isFinite)} color="var(--accent-primary)" />
        <Kpi k={t(L('Minutes, last 7 days', 'Dakika, son 7 gün'))} v={min7.toFixed(0)} spark={series.map((d) => d.min)} color="var(--accent-primary)" />
        <Kpi k={t(L('Items answered', 'Cevaplanan öğe'))} v={sessions.reduce((a, s) => a + s.items.length, 0)} spark={series.map((d) => d.n)} color="var(--accent-primary)" />
      </div>
      </W>

      <W id="tiles" label={WIDGETS.tiles} editing={editing} hidden={hidden.has('tiles')} onToggle={toggle}>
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
      </W>

      <div className="grid g2">
        <W id="routine" label={WIDGETS.routine} editing={editing} hidden={hidden.has('routine')} onToggle={toggle}>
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
                      <div className="row between"><strong>{t(b.info.label)}</strong><span className="mono small"><Clock size={12} style={{ verticalAlign: -1 }} /> {b.done.toFixed(1)} / {b.minutes} {t(L("min", "dk"))}</span></div>
                      <div className="lvl-bar" style={{ height: 5 }}><div style={{ width: `${b.pct * 100}%`, background: b.pct >= 1 ? 'var(--green)' : undefined }} /></div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        </W>
        <W id="skills" label={WIDGETS.skills} editing={editing} hidden={hidden.has('skills')} onToggle={toggle}>
        <div className="panel">
          <h2 className="mb">{t(L('Skill profile', 'Beceri profili'))}</h2>
          {radar.length >= 3 ? (
            <div style={{ display: 'grid', placeItems: 'center' }}><Radar axes={radar} size={300} /></div>
          ) : (
            <div className="empty">{t(L('Your skill profile appears after you have trained in at least three areas.', 'Beceri profiliniz en az üç alanda antrenman yaptıktan sonra görünür.'))}</div>
          )}
          <p className="small faint">{t(L('Axis = mean adaptive level in each area as a share of its scale (drills 1–20, memory 1–10), from your own sessions.', 'Eksen = her alandaki ortalama uyarlanabilir seviyenin kendi ölçeğine oranı (alıştırmalar 1–20, hafıza 1–10), kendi oturumlarınızdan.'))}</p>
        </div>
        </W>
      </div>

      <div className="grid g2">
        <W id="consistency" label={WIDGETS.consistency} editing={editing} hidden={hidden.has('consistency')} onToggle={toggle}>
        <div className="panel">
          <h2 className="mb">{t(L('Training consistency (12 weeks)', 'Antrenman sürekliliği (12 hafta)'))}</h2>
          <HeatStrip days={heat} />
        </div>
        </W>
        <W id="focus" label={WIDGETS.focus} editing={editing} hidden={hidden.has('focus')} onToggle={toggle}>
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
                    <div className="row between"><span>{isMem ? (GAMES.find((g) => g.id === id) ? t(GAMES.find((g) => g.id === id)!.name) : id) : ANY_GEN[id] ? t(ANY_GEN[id].name) : id}</span><span className="lvl">L{isMem ? tier(v.level) : tier20(v.level)} · {v.n}</span></div>
                    <div className="lvl-bar"><div style={{ width: `${skillFrac(k, v.level) * 100}%`, background: 'var(--amber)' }} /></div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        </W>
      </div>
      <p className="small faint">{t(TRANSFER_NOTE)}</p>
    </div>
  );
}

const WIDGETS = {
  plan: L('Today’s plan', 'Bugünün planı'),
  continue: L('Continue', 'Devam et'),
  queue: L('Queue', 'Kuyruk'),
  kpis: L('Key figures', 'Temel göstergeler'),
  tiles: L('Module tiles', 'Modül kutucukları'),
  routine: L('Daily routine', 'Günlük rutin'),
  skills: L('Skill profile', 'Beceri profili'),
  consistency: L('Consistency', 'Süreklilik'),
  focus: L('Focus next', 'Sıradaki odak'),
};

function W({ id, label, editing, hidden, onToggle, children }: { id: string; label: L; editing: boolean; hidden: boolean; onToggle: (id: string) => void; children: React.ReactNode }) {
  const t = useT();
  if (!editing) return hidden ? null : <>{children}</>;
  return (
    <div className="col gap-s" style={{ minWidth: 0, outline: '1px dashed var(--line-2)', outlineOffset: 4, borderRadius: 12, opacity: hidden ? 0.45 : 1 }}>
      <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => onToggle(id)} aria-pressed={!hidden}>
        {hidden ? <EyeOff size={14} /> : <Eye size={14} />} {t(label)} · {hidden ? t(L('hidden', 'gizli')) : t(L('shown', 'görünür'))}
      </button>
      {children}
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
