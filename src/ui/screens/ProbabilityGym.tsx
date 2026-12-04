/** Probability Gym: interview-style probability with exact answers, drawn from the Arena and v2 families. */
import { useState } from 'react';
import { useAppState } from '../../core/store';
import { tier20 } from '../../core/adaptive';
import { ARENA_GENERATORS } from '../../engines/arena/generators';
import { PROB_GENERATORS } from '../../engines/arena/probability2';
import { L, Lf, UI, useT } from '../../i18n';
import { Games20Strip } from '../components/Games20Strip';
import { GameExplainer } from '../components/GameExplainer';
import { INFO_PROB } from '../gameInfos';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';
import { MODE_INFO, QuestionRunner, type RunMode } from '../components/QuestionRunner';
import { StrategyPanel } from '../components/StrategyPanel';
import { STRATEGY_GAME_NAME } from '../../engines/strategies/names';
import { fmtPct } from '../components/kit';

const GENS = [...ARENA_GENERATORS.filter((g) => g.category === 'probability'), ...PROB_GENERATORS];
const MODES: RunMode[] = ['learn', 'unlimited', 'accuracy', 'sprint120', 'survival', 'progressive'];

export default function ProbabilityGym({ sub, go }: ScreenProps) {
  const t = useT();
  const skills = useAppState((s) => s.skills);
  const items = useAppState((s) => s.sessions.filter((x) => x.game === 'probgym').flatMap((x) => x.items));
  const [sel, setSel] = useState<string[]>(() => (sub && GENS.some((g) => g.id === sub) ? [sub] : GENS.map((g) => g.id)));
  const [mode, setMode] = useState<RunMode>('learn');
  const [running, setRunning] = useState(false);

  if (running) return <QuestionRunner module="arena" game="probgym" mode={mode} gens={sel} title={L('Probability Gym', 'Olasılık Spor Salonu')} onExit={() => setRunning(false)} />;
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div className="col fade-in">
      <ModuleHeader id="probgym" chips={[
        { k: t(L('Answered', 'Cevaplanan')), v: items.length },
        { k: t(L('Accuracy', 'Doğruluk')), v: fmtPct(items.length ? items.filter((i) => i.correct).length / items.length : NaN) },
        { k: t(L('Families', 'Aileler')), v: GENS.length },
      ]} />
      <GameExplainer info={INFO_PROB} />
      <StrategyPanel gameKey="prob" gameName={STRATEGY_GAME_NAME.prob} />
      <Games20Strip go={go as never} ids={['g20:prob', 'g20:bidask']} />
      <div className="panel">
        <div className="panel-head"><h2>{t(L('Mode', 'Mod'))}</h2><span className="small faint">{t(L('Answers are exact fractions; a decimal within ±0.0005 is also accepted.', 'Cevaplar kesin kesirlerdir; ±0,0005 içindeki ondalık da kabul edilir.'))}</span></div>
        <div className="seg">{MODES.map((m) => <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{t(MODE_INFO[m as keyof typeof MODE_INFO].name)}</button>)}</div>
        <div className="small muted mt">{t(MODE_INFO[mode as keyof typeof MODE_INFO].desc)}</div>
      </div>
      <div className="panel">
        <div className="panel-head">
          <h2>{t(L('Topics', 'Konular'))}</h2>
          <span className="row gap-s">
            <button className="btn sm ghost" onClick={() => setSel(GENS.map((g) => g.id))}>{t(L('All', 'Tümü'))}</button>
            <button className="btn sm ghost" onClick={() => setSel([])}>{t(L('None', 'Hiçbiri'))}</button>
          </span>
        </div>
        <div className="grid gauto">
          {GENS.map((g) => {
            const on = sel.includes(g.id);
            const sk = skills[`math:${g.id}`];
            return (
              <label key={g.id} className="list-item row between" style={{ cursor: 'pointer', borderColor: on ? 'var(--accent)' : undefined }}>
                <span className="row gap-s"><input type="checkbox" checked={on} onChange={() => toggle(g.id)} /> {t(g.name)}</span>
                <span className="mono faint small">{sk ? `L${tier20(sk.level)} · ${sk.n}` : t(L('new', 'yeni'))}</span>
              </label>
            );
          })}
        </div>
      </div>
      <div className="row">
        <button className="btn primary" disabled={!sel.length} onClick={() => setRunning(true)}>{t(UI.start)} — {t(Lf('{0} topics', '{0} konu', sel.length))}</button>
      </div>
    </div>
  );
}
