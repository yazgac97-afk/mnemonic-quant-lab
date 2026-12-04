/** Multi-stage challenge runner: stage-by-stage answers, carried-forward recognition, per-stage results saved as you go. */
import { useMemo, useRef, useState } from 'react';
import { Rng } from '../../core/rng';
import { appendItem, beginSession, endSession } from '../../core/store';
import { CHALLENGES, grade, type ChallengeKind, type StageVerdict } from '../../engines/games20/stages';
import { parseNum } from '../components/fin';
import { Exhibit } from '../components/Exhibit';
import { L, Lf, useLang, useT } from '../../i18n';
import { levelLabel } from '../../core/difficulty';
import { AutoNext, GameExplainer } from '../components/GameExplainer';
import { FocusChip, StrategyPanel } from '../components/StrategyPanel';
import { STRATEGY_GAME_NAME } from '../../engines/strategies/names';
import { INFO_STAGES, INFO_STAGES_AUTO } from '../gameInfos';

const TITLES: Record<ChallengeKind, L> = { futures: L('Multi-stage challenge — futures transaction', 'Çok aşamalı görev — vadeli işlem'), dice: L('Interview with follow-ups — dice game', 'Takip sorulu mülakat — zar oyunu'), fx: L('Interview with follow-ups — FX forward', 'Takip sorulu mülakat — döviz vadeli') };
export function MultiStage({ level: startLevel, onExit, kind = 'futures' }: { level: number; onExit: () => void; kind?: ChallengeKind }) {
  const t = useT();
  const [level, setLevel] = useState(startLevel);
  const [note, setNote] = useState<L | null>(null);
  const lang = useLang();
  const [seed, setSeed] = useState(() => Rng.freshSeed());
  const ch = useMemo(() => CHALLENGES[kind](new Rng(seed), level), [seed, level, kind]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [input, setInput] = useState('');
  const sid = useRef<string | null>(null);
  const shown = useRef(Date.now());
  const i = answers.length, done = i >= ch.stages.length;
  const g = done ? grade(ch.stages, answers) : null;
  const VERD: Record<StageVerdict, L> = { correct: L('correct', 'doğru'), carried: L('correct method, carried an earlier error', 'yöntem doğru, önceki hata taşındı'), wrong: L('wrong', 'yanlış') };

  const submit = () => {
    const v = parseNum(input);
    if (v == null) return;
    const next = [...answers, v];
    const part = grade(ch.stages.slice(0, next.length), next);
    const verdict = part.verdicts[next.length - 1];
    if (!sid.current) sid.current = beginSession({ module: kind === 'futures' ? 'math' : 'arena', game: ch.id, mode: 'stages', startedAt: Date.now(), levels: [level], gameVersion: '1' });
    appendItem(sid.current, { prompt: ch.stages[i].prompt[lang], answer: String(+part.truth[i].toFixed(6)), given: input, correct: verdict === 'correct', ms: Date.now() - shown.current, category: 'stages', difficulty: level, seed, errorTag: verdict === 'carried' ? 'carried' : undefined, t: Date.now() }, i);
    if (next.length === ch.stages.length) endSession(sid.current, { score: part.verdicts.filter((x) => x !== 'wrong').length, extra: { exact: part.verdicts.filter((x) => x === 'correct').length, carried: part.verdicts.filter((x) => x === 'carried').length } });
    setAnswers(next); setInput(''); shown.current = Date.now();
  };
  const again = () => {
    // slow automatic progression between challenges
    if (g) {
      const exact = g.verdicts.filter((x) => x === 'correct').length, wrong = g.verdicts.filter((x) => x === 'wrong').length;
      const nl = exact === g.verdicts.length ? Math.min(20, level + 1) : wrong * 2 >= g.verdicts.length ? Math.max(1, level - 1) : level;
      setNote(nl > level ? Lf('Level {0} → {1}: every stage was exact.', 'Seviye {0} → {1}: tüm aşamalar tam doğruydu.', level, nl) : nl < level ? Lf('Level {0} → {1}: half or more stages were wrong — one step back.', 'Seviye {0} → {1}: aşamaların yarısı veya fazlası yanlıştı — bir adım geri.', level, nl) : null);
      setLevel(nl);
    }
    sid.current = null; setAnswers([]); setSeed(Rng.freshSeed());
  };

  return (
    <div className="panel fade-in cat-fin cat-accent">
      <div className="row between wrap gap-s"><strong>{t(TITLES[kind])}</strong><span className="tag">{t(levelLabel(level))}</span><button className="btn sm ghost" onClick={onExit}>{t(L('Back', 'Geri'))}</button></div>
      <GameExplainer info={{ ...INFO_STAGES, levels: [INFO_STAGES_AUTO] }} open={i === 0 && !note} />
      <StrategyPanel gameKey={ch.id} gameName={STRATEGY_GAME_NAME[ch.id] ?? L('Multi-stage challenge', 'Çok aşamalı görev')} open={i === 0 && !note} />
      <FocusChip gameKey={ch.id} />
      {note && <div className="level-note small mt" role="status">{t(note)}</div>}
      <p className="small mt">{t(ch.scenario)}</p>
      <Exhibit ex={ch.exhibit} />
      <ol className="col gap-s mt" style={{ paddingLeft: 18 }}>
        {ch.stages.map((s, k) => (
          <li key={k} style={{ opacity: k > i ? 0.45 : 1 }}>
            <div>{t(s.prompt)} {s.unit === 'pct' ? <span className="unit-req">{t(L('percent', 'yüzde'))}</span> : null} <span className="tiny faint">±{s.tol}</span></div>
            {k < i && <div className="small mono">{t(L('You', 'Siz'))}: {answers[k]}{g && <> · <span className={g.verdicts[k] === 'wrong' ? 'pnl-neg' : 'pnl-pos'}>{t(VERD[g.verdicts[k]])}</span> · {t(L('expected', 'beklenen'))} {+g.truth[k].toFixed(4)} — {s.how.map((h) => t(h)).join(' ')}</>}</div>}
            {k === i && !done && (
              <form className="row gap-s mt" onSubmit={(e) => { e.preventDefault(); submit(); }}>
                <input className="input mono" autoFocus value={input} onChange={(e) => setInput(e.target.value)} inputMode="decimal" aria-label={t(s.prompt)} />
                <button className="btn primary" disabled={parseNum(input) == null}>{t(L('Submit stage', 'Aşamayı gönder'))}</button>
              </form>
            )}
          </li>
        ))}
      </ol>
      {done && g && (
        <div className="mt small">
          {t(Lf('{0} of {1} stages exactly right; {2} more used the right method on your earlier numbers.', '{1} aşamanın {0}’i tam doğru; {2} aşama daha önceki sayılarınızla doğru yöntemi kullandı.', g.verdicts.filter((x) => x === 'correct').length, ch.stages.length, g.verdicts.filter((x) => x === 'carried').length))}
          <div className="row gap-s mt"><AutoNext key={seed} seconds={15} label={L('Next challenge', 'Sonraki görev')} onGo={again} /></div>
        </div>
      )}
    </div>
  );
}
