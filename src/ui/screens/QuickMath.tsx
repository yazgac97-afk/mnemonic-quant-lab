import { PRESETS, presetLabel, type PresetPlan } from '../../engines/math/presets';
import { FractionFacts } from '../components/FractionFacts';
import { TradeRecall } from '../components/TradeRecall';
import { useState } from 'react';
import { useAppState } from '../../core/store';
import { CATEGORIES, MATH_GENERATORS as GENERATORS } from '../../engines/math/all';
import type { CategoryId } from '../../engines/math/types';
import { tier20 } from '../../core/adaptive';
import { Rng } from '../../core/rng';
import { L, UI, useT } from '../../i18n';
import { MODE_INFO, QuestionRunner, type RunMode } from '../components/QuestionRunner';
import { Games20Strip } from '../components/Games20Strip';
import { GameExplainer } from '../components/GameExplainer';
import { INFO_QUICKMATH } from '../gameInfos';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';
import { fmtPct } from '../components/kit';
import { StrategyPanel } from '../components/StrategyPanel';
import { STRATEGY_GAME_NAME } from '../../engines/strategies/names';
import { Infinity as InfIcon, Timer, Hourglass, Crosshair, Zap, HeartPulse, TrendingUp, BarChart3, Shuffle, Briefcase, Plus, Scissors, Percent, Divide, Superscript, Landmark, Gauge, Rabbit, Clock, Scale, Target, BookOpen, Ruler, SlidersHorizontal, type LucideIcon } from 'lucide-react';

const MODE_ICONS: Record<string, LucideIcon> = { unlimited: InfIcon, sprint60: Timer, five: Hourglass, accuracy: Crosshair, speed: Zap, survival: HeartPulse, progressive: TrendingUp, ladder: BarChart3, mixed: Shuffle, desk: Briefcase, micro15: Rabbit, sprint30: Gauge, sprint120: Clock, accuracy5: Crosshair, balance: Scale, marathon: Target, learn: BookOpen, estimate: Ruler, custom: SlidersHorizontal };
const CAT_ICONS: Record<string, LucideIcon> = { arithmetic: Plus, shortcuts: Scissors, percent: Percent, fractions: Divide, advanced: Superscript, financial: Landmark };

const FIN_GENS = GENERATORS.filter((g) => g.category === 'financial' || g.category === 'percent').map((g) => g.id);
/** Generators whose questions are approximations (sampled once, deterministic seeds). */
const APPROX_GENS = GENERATORS.filter((g) => [3, 6, 9].some((lv) => g.make(new Rng(lv * 977), Math.max(lv, g.minLevel)).nature === 'approximation')).map((g) => g.id);
const GLOBAL_MODES: RunMode[] = ['mixed', 'desk', 'marathon', 'estimate'];

export default function QuickMath({ sub, go }: ScreenProps) {
  const t = useT();
  const skills = useAppState((s) => s.skills);
  const records = useAppState((s) => s.records);
  const mathItems = useAppState((s) => s.sessions.filter((x) => x.module === 'math').flatMap((x) => x.items));
  const sprintBest = Math.max(0, ...Object.entries(records).filter(([k]) => k.endsWith(':sprint60')).map(([, v]) => v));
  const [cats, setCats] = useState<CategoryId[]>(['arithmetic', 'shortcuts']);
  const [only, setOnly] = useState<string | null>(() => (sub && GENERATORS.some((g) => g.id === sub) ? sub : null));
  const [mode, setMode] = useState<RunMode>('unlimited');
  const [running, setRunning] = useState(false);
  const [customN, setCustomN] = useState(20);
  const [customMin, setCustomMin] = useState(0);
  const [customLv, setCustomLv] = useState(0);
  const [preset, setPreset] = useState<null | { id: string; plan: PresetPlan[] }>(null);
  const [tradeRecall, setTradeRecall] = useState(false);

  // Weak-point marathon: the 8 drills with the lowest adaptive level that you have actually practised
  // (unpractised drills sit at the default level and would otherwise swamp the list).
  const practised = GENERATORS.filter((g) => skills[`math:${g.id}`]?.n);
  const weakest = [...(practised.length >= 4 ? practised : GENERATORS)]
    .sort((a, b) => (skills[`math:${a.id}`]?.level ?? 2) - (skills[`math:${b.id}`]?.level ?? 2))
    .slice(0, 8).map((g) => g.id);
  const catPool = GENERATORS.filter((g) => cats.includes(g.category)).map((g) => g.id);
  const pool = only ? [only]
    : mode === 'mixed' ? GENERATORS.map((g) => g.id)
    : mode === 'desk' ? FIN_GENS
    : mode === 'marathon' ? weakest
    : mode === 'estimate' ? APPROX_GENS
    : catPool;
  const gameId = only ?? (GLOBAL_MODES.includes(mode) ? mode : cats.join('+'));

  if (tradeRecall) return <TradeRecall onExit={() => setTradeRecall(false)} />;
  if (preset) {
    const pr = PRESETS.find((x) => x.id === preset.id)!;
    return <QuestionRunner module="math" game={`preset:${pr.id}`} mode="custom" gens={[...new Set(preset.plan.map((x) => x.gen))]} replay={preset.plan} questionCount={pr.count}
      timeLimitMs={pr.minutes ? pr.minutes * 60_000 : undefined} title={pr.name} autoAccept onExit={() => setPreset(null)} />;
  }
  if (running) return <QuestionRunner module="math" game={gameId} mode={mode} gens={pool} questionCount={mode === 'custom' ? (customN > 0 ? customN : undefined) : undefined} timeLimitMs={mode === 'custom' && customMin > 0 ? customMin * 60_000 : undefined} fixedLevel={mode === 'custom' && customLv > 0 ? customLv : undefined} onExit={() => setRunning(false)} />;

  return (
    <div className="col fade-in">
      <ModuleHeader id="math" chips={[
        { k: t(L('Answered', 'Cevaplanan')), v: mathItems.length },
        { k: t(L('Accuracy', 'Doğruluk')), v: fmtPct(mathItems.length ? mathItems.filter((i) => i.correct).length / mathItems.length : NaN) },
        { k: t(L('Sprint best', 'Sprint rekoru')), v: sprintBest || '—' },
      ]} />
      <section className="qm-presets" aria-label={t(L('Quick start', 'Hızlı başlangıç'))}>
        <div className="small muted">{t(L('Quick start — one tap, fixed format; right whole numbers are accepted as you type', 'Hızlı başlangıç — tek dokunuş, sabit format; doğru tam sayı yazıldığı anda kabul edilir'))}</div>
        <div className="qm-preset-row">
          {PRESETS.map((p) => (
            <button key={p.id} className="btn qm-preset" onClick={() => setPreset({ id: p.id, plan: p.plan(Date.now() % 2147483646) })}>
              <b>{t(p.name)}</b><span className="small muted">{t(presetLabel(p))}</span>
            </button>
          ))}
          <button className="btn qm-preset" onClick={() => setTradeRecall(true)}><b>{t(L('Trade and memory', 'İşlem ve hafıza'))}</b><span className="small muted">{t(L('5 rounds · calculation + recall', '5 tur · hesap + hatırlama'))}</span></button>
        </div>
      </section>
      <FractionFacts onDrill={() => { const p = PRESETS.find((x) => x.id === 'fracmemo')!; setPreset({ id: p.id, plan: p.plan(Date.now() % 2147483646) }); }} />
      <GameExplainer info={INFO_QUICKMATH} />
      <StrategyPanel gameKey="quickmath" gameName={STRATEGY_GAME_NAME.quickmath} />
      <button className="list-item" onClick={() => go('tmtests')}>
        <div className="tile">
          <div className="tile-ico"><Timer size={18} /></div>
          <div className="body">
            <strong>{t(L('Trading math tests — firm formats, sprints, 2×2 / 3×3 digit formats', 'Trading matematik testleri — firma formatları, sprintler, 2×2 / 3×3 basamak formatları'))}</strong>
            <div className="small muted">{t(L('Optiver 80 in 8, Flow Traders 60 in 6, Akuna, All Options, Maven, PEAK6, Da Vinci, SIG, BlackEdge, Eclipse (reported formats)', 'Optiver 80’de 8, Flow Traders 60’ta 6, Akuna, All Options, Maven, PEAK6, Da Vinci, SIG, BlackEdge, Eclipse (bildirilen formatlar)'))}</div>
          </div>
        </div>
      </button>
      <Games20Strip go={go as never} ids={['g20:mm', 'g20:mul', 'g20:pct', 'g20:est', 'g20:fin']} />
      <div className="panel">
        <div className="panel-head">
          <h2>{t(L('1 · Choose a game mode', '1 · Oyun modu seçin'))}</h2>
          <span className="small faint">{t(L('Teaches the method, not just the answer.', 'Sadece cevabı değil, yöntemi öğretir.'))}</span>
        </div>
        <div className="grid gauto">
          {(Object.keys(MODE_INFO) as (keyof typeof MODE_INFO)[]).map((m) => {
            const best = Object.entries(records).filter(([k]) => k.startsWith('math:') && k.endsWith(':' + m));
            const Ic = MODE_ICONS[m];
            return (
              <button key={m} className="list-item" style={mode === m ? { borderColor: 'var(--accent)', background: 'var(--accent-dim)' } : {}} onClick={() => setMode(m)}>
                <div className="tile">
                  <div className="tile-ico"><Ic size={18} /></div>
                  <div className="body">
                    <div className="row between">
                      <strong>{t(MODE_INFO[m].name)}</strong>
                      {best.length > 0 && <span className="tag amber">PB {Math.max(...best.map(([, v]) => v))}</span>}
                    </div>
                    <div className="small muted">{t(MODE_INFO[m].desc)}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'custom' && (
        <div className="panel">
          <div className="panel-head"><h2>{t(L('Custom session', 'Özel oturum'))}</h2></div>
          <div className="row wrap">
            <label className="col gap-s small">{t(L('Questions (0 = unlimited)', 'Soru sayısı (0 = sınırsız)'))}
              <input className="input mono" type="number" min={0} max={500} value={customN} onChange={(e) => setCustomN(Math.max(0, Math.min(500, Math.round(+e.target.value || 0))))} />
            </label>
            <label className="col gap-s small">{t(L('Time limit in minutes (0 = none)', 'Süre sınırı, dakika (0 = yok)'))}
              <input className="input mono" type="number" min={0} max={120} value={customMin} onChange={(e) => setCustomMin(Math.max(0, Math.min(120, Math.round(+e.target.value || 0))))} />
            </label>
            <label className="col gap-s small">{t(L('Level (0 = adaptive per drill)', 'Seviye (0 = alıştırma başına uyarlanabilir)'))}
              <input className="input mono" type="number" min={0} max={20} value={customLv} onChange={(e) => setCustomLv(Math.max(0, Math.min(20, Math.round(+e.target.value || 0))))} />
            </label>
            <span className="small faint">{t(L('The session ends at whichever limit comes first.', 'Oturum hangi sınır önce gelirse orada biter.'))}</span>
            {customLv > 10 && <span className="tiny faint">{t(L('Levels 11–20: harder numbers where the method allows, target time × 0.955…0.55, prompt hides from level 14.', 'Seviye 11–20: yöntem izin verdiğinde daha zor sayılar, hedef süre × 0.955…0.55, 14’ten itibaren soru gizlenir.'))}</span>}
          </div>
        </div>
      )}

      {(mode === 'marathon' || mode === 'estimate') && (
        <div className="panel tight">
          <div className="small muted">{mode === 'marathon'
            ? t(L('Pool = your 8 lowest-level drills:', 'Havuz = en düşük seviyeli 8 alıştırmanız:'))
            : t(L('Pool = every drill that asks for an approximation within a stated tolerance:', 'Havuz = belirtilen tolerans içinde yaklaşık cevap isteyen tüm alıştırmalar:'))}</div>
          <div className="row wrap gap-s mt">{pool.map((id) => <span key={id} className="tag">{t(GENERATORS.find((g) => g.id === id)!.name)}</span>)}</div>
        </div>
      )}

      {!GLOBAL_MODES.includes(mode) && (
        <div className="panel">
          <div className="panel-head">
            <h2>{t(L('2 · Choose categories (or one drill)', '2 · Kategori (veya tek alıştırma) seçin'))}</h2>
            <span className="small faint">{t(L('Level shown = your adaptive level per drill', 'Gösterilen seviye = alıştırma başına uyarlanabilir seviyeniz'))}</span>
          </div>
          <div className="grid g3">
            {CATEGORIES.map((c) => {
              const on = cats.includes(c.id);
              const gens = GENERATORS.filter((g) => g.category === c.id);
              return (
                <div key={c.id} className="panel tight" style={{ borderColor: on ? 'var(--accent)' : undefined }}>
                  <label className="row" style={{ cursor: 'pointer' }}>
                    <input type="checkbox" checked={on} onChange={() => { setOnly(null); setCats(on ? cats.filter((x) => x !== c.id) : [...cats, c.id]); }} />
                    {(() => { const Ic = CAT_ICONS[c.id]; return <span className="tile-ico" style={{ width: 28, height: 28 }}><Ic size={15} /></span>; })()}
                    <strong>{t(c.name)}</strong>
                  </label>
                  <div className="col gap-s mt">
                    {gens.map((g) => (
                      <button key={g.id} className="btn sm ghost" style={{ justifyContent: 'space-between', borderColor: only === g.id ? 'var(--amber)' : undefined }} onClick={() => setOnly(only === g.id ? null : g.id)}>
                        <span>{t(g.name)}</span>
                        <span className="mono faint">L{tier20(skills[`math:${g.id}`]?.level ?? 2)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="row">
        <button className="btn primary" disabled={pool.length === 0} onClick={() => setRunning(true)}>
          {t(UI.start)} — {t(MODE_INFO[mode as keyof typeof MODE_INFO].name)}
          {only && ` · ${t(GENERATORS.find((g) => g.id === only)!.name)}`}
        </button>
        <span className="small faint">
          {pool.length} {t(L('drill types in pool', 'alıştırma türü havuzda'))} · {t(L('Enter submits, Esc pauses', 'Enter gönderir, Esc duraklatır'))}
        </span>
      </div>
    </div>
  );
}
