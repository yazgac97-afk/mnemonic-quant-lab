import { useState } from 'react';
import { useAppState } from '../../core/store';
import { CATEGORIES, GENERATORS } from '../../engines/math/generators';
import type { CategoryId } from '../../engines/math/types';
import { tier } from '../../core/adaptive';
import { L, UI, useT } from '../../i18n';
import { MODE_INFO, QuestionRunner, type RunMode } from '../components/QuestionRunner';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';
import { fmtPct } from '../components/kit';
import { Infinity as InfIcon, Timer, Hourglass, Crosshair, Zap, HeartPulse, TrendingUp, BarChart3, Shuffle, Briefcase, Plus, Scissors, Percent, Divide, Superscript, Landmark, type LucideIcon } from 'lucide-react';

const MODE_ICONS: Record<string, LucideIcon> = { unlimited: InfIcon, sprint60: Timer, five: Hourglass, accuracy: Crosshair, speed: Zap, survival: HeartPulse, progressive: TrendingUp, ladder: BarChart3, mixed: Shuffle, desk: Briefcase };
const CAT_ICONS: Record<string, LucideIcon> = { arithmetic: Plus, shortcuts: Scissors, percent: Percent, fractions: Divide, advanced: Superscript, financial: Landmark };

const FIN_GENS = GENERATORS.filter((g) => g.category === 'financial' || g.category === 'percent').map((g) => g.id);

export default function QuickMath(_: ScreenProps) {
  const t = useT();
  const skills = useAppState((s) => s.skills);
  const records = useAppState((s) => s.records);
  const mathItems = useAppState((s) => s.sessions.filter((x) => x.module === 'math').flatMap((x) => x.items));
  const sprintBest = Math.max(0, ...Object.entries(records).filter(([k]) => k.endsWith(':sprint60')).map(([, v]) => v));
  const [cats, setCats] = useState<CategoryId[]>(['arithmetic', 'shortcuts']);
  const [only, setOnly] = useState<string | null>(null);
  const [mode, setMode] = useState<RunMode>('unlimited');
  const [running, setRunning] = useState(false);

  const pool = only ? [only] : mode === 'mixed' ? GENERATORS.map((g) => g.id) : mode === 'desk' ? FIN_GENS : GENERATORS.filter((g) => cats.includes(g.category)).map((g) => g.id);

  if (running) return <QuestionRunner module="math" game={only ?? (mode === 'mixed' ? 'mixed' : mode === 'desk' ? 'desk' : cats.join('+'))} mode={mode} gens={pool} onExit={() => setRunning(false)} />;

  return (
    <div className="col fade-in">
      <ModuleHeader id="math" chips={[
        { k: t(L('Answered', 'Cevaplanan')), v: mathItems.length },
        { k: t(L('Accuracy', 'Doğruluk')), v: fmtPct(mathItems.length ? mathItems.filter((i) => i.correct).length / mathItems.length : NaN) },
        { k: t(L('Sprint best', 'Sprint rekoru')), v: sprintBest || '—' },
      ]} />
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

      {mode !== 'mixed' && mode !== 'desk' && (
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
                        <span className="mono faint">L{tier(skills[`math:${g.id}`]?.level ?? 2)}</span>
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
          {pool.length} {t(L('drill types in pool', 'alıştırma türü havuzda'))} · {t(L('Enter submits, Esc ends', 'Enter gönderir, Esc bitirir'))}
        </span>
      </div>
    </div>
  );
}
