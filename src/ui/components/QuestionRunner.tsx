/**
 * Shared engine-driven question runner. Powers all Quick Math game modes and is reused
 * by the Trading Interview Arena drills, the Derivatives Lab drills and the Advanced
 * Mathematics practice sets. Every answer is checked by the deterministic checker.
 */
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Rng } from '../../core/rng';
import { getState, recordSession, setState, useAppState, type ItemResult, type Module } from '../../core/store';
import { updateLevel, tier } from '../../core/adaptive';
import { median } from '../../core/stats';
import { buildQuestion } from '../../engines/registry';
import { checkAnswer, ERROR_LABELS, type CheckResult } from '../../engines/math/check';
import type { MathQuestion } from '../../engines/math/types';
import { L, Lf, UI, useLang, useT } from '../../i18n';
import { fmtMs, fmtPct, isTouch, NumPad, Stat, useCountdown, useHotkeys } from './kit';
import { Ring } from './visual';
import { Flame, Heart } from 'lucide-react';

export type RunMode = 'unlimited' | 'sprint60' | 'five' | 'accuracy' | 'speed' | 'survival' | 'progressive' | 'ladder' | 'mixed' | 'desk' | 'fixed';

export const MODE_INFO: Record<Exclude<RunMode, 'fixed'>, { name: L; desc: L }> = {
  unlimited: { name: L('Unlimited Practice', 'Sınırsız Pratik'), desc: L('Adaptive difficulty, full method after every question.', 'Uyarlanabilir zorluk, her sorudan sonra tam yöntem.') },
  sprint60: { name: L('60-Second Sprint', '60 Saniye Sprint'), desc: L('As many correct as possible in 60 s.', '60 saniyede olabildiğince çok doğru.') },
  five: { name: L('Five-Minute Challenge', 'Beş Dakika Mücadelesi'), desc: L('Sustained accuracy and pace for 5 minutes.', '5 dakika boyunca sürekli doğruluk ve tempo.') },
  accuracy: { name: L('Accuracy Challenge', 'Doğruluk Mücadelesi'), desc: L('20 questions, no clock — precision only.', '20 soru, süre yok — yalnızca kesinlik.') },
  speed: { name: L('Speed Challenge', 'Hız Mücadelesi'), desc: L('20 questions against the clock; errors add 5 s.', 'Saate karşı 20 soru; her hata 5 sn ekler.') },
  survival: { name: L('Survival Mode', 'Hayatta Kalma'), desc: L('3 lives; difficulty rises every 3 correct.', '3 can; her 3 doğruda zorluk artar.') },
  progressive: { name: L('Progressive Difficulty', 'Artan Zorluk'), desc: L('Starts at level 1; +1 level every 5 correct.', 'Seviye 1’den başlar; her 5 doğruda +1 seviye.') },
  ladder: { name: L('Mental Math Ladder', 'Zihinsel Matematik Merdiveni'), desc: L('Climb rungs 1→10: 3 in a row to climb, a miss drops a rung.', 'Basamak 1→10: çıkmak için art arda 3, hata bir basamak düşürür.') },
  mixed: { name: L('Mixed Mathematics', 'Karışık Matematik'), desc: L('Interleaves every category — trains method selection.', 'Tüm kategorileri harmanlar — yöntem seçimini eğitir.') },
  desk: { name: L('Trading Desk Simulation', 'İşlem Masası Simülasyonu'), desc: L('3-minute shift of client requests; P&L in bp for speed and accuracy.', 'Müşteri taleplerinden 3 dakikalık vardiya; hız ve doğruluk için bp cinsinden K/Z.') },
};

export interface RunnerProps {
  module: Module;
  game: string;
  mode: RunMode;
  gens: string[]; // pool of generator ids
  fixedLevel?: number;
  questionCount?: number; // for 'fixed'
  onExit: () => void;
  title?: L;
}

interface Live {
  q: MathQuestion;
  shownAt: number;
}

export function QuestionRunner({ module, game, mode, gens, fixedLevel, questionCount, onExit, title }: RunnerProps) {
  const t = useT();
  const lang = useLang();
  const skills = useAppState((s) => s.skills);
  const sessionRng = useMemo(() => new Rng(), []);
  const startedAt = useRef(Date.now());
  const [items, setItems] = useState<(ItemResult & { q: MathQuestion; res: CheckResult })[]>([]);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{ q: MathQuestion; res: CheckResult; ms: number } | null>(null);
  const [lives, setLives] = useState(3);
  const [modeLevel, setModeLevel] = useState(mode === 'progressive' || mode === 'ladder' ? 1 : mode === 'survival' ? 2 : fixedLevel ?? 3);
  const [streak, setStreak] = useState(0);
  const [penaltyMs, setPenaltyMs] = useState(0);
  const [deskPnl, setDeskPnl] = useState(0);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const touch = isTouch();

  const timeLimit = mode === 'sprint60' ? 60_000 : mode === 'five' ? 300_000 : mode === 'desk' ? 180_000 : mode === 'ladder' ? 300_000 : null;
  const countLimit = mode === 'accuracy' || mode === 'speed' ? 20 : mode === 'fixed' ? questionCount ?? 10 : null;
  const timed = timeLimit != null;

  const levelFor = (gen: string) => {
    if (mode === 'progressive' || mode === 'ladder' || mode === 'survival') return modeLevel;
    if (fixedLevel != null) return fixedLevel;
    return tier(skills[`math:${gen}`]?.level ?? 2);
  };

  const nextQuestion = (): Live => {
    const gen = sessionRng.pick(gens);
    const seed = sessionRng.int(1, 2 ** 31 - 1);
    return { q: buildQuestion(gen, seed, levelFor(gen)), shownAt: performance.now() };
  };
  const [live, setLive] = useState<Live>(() => nextQuestion());

  const finish = () => {
    if (done) return;
    setDone(true);
  };
  const left = useCountdown(timeLimit, finish, 'run');

  useEffect(() => {
    if (!feedback) inputRef.current?.focus();
  }, [live, feedback]);

  // Persist session when finished
  useEffect(() => {
    if (!done || items.length === 0) return;
    const correct = items.filter((i) => i.correct).length;
    const totalMs = items.reduce((s, i) => s + i.ms, 0) + penaltyMs;
    const score =
      mode === 'speed' ? Math.round(1_000_000 / Math.max(1, totalMs)) : mode === 'ladder' ? modeLevel : mode === 'desk' ? Math.round(deskPnl) : mode === 'accuracy' ? correct : correct;
    recordSession({
      module,
      game,
      mode,
      startedAt: startedAt.current,
      durationMs: Date.now() - startedAt.current,
      items: items.map(({ q: _q, res: _r, ...rest }) => rest),
      score,
      extra: { accuracy: correct / items.length, medianMs: median(items.map((i) => i.ms)) },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const advance = () => {
    setFeedback(null);
    setInput('');
    if (countLimit != null && items.length >= countLimit) return finish();
    if (mode === 'survival' && lives <= 0) return finish();
    setLive(nextQuestion());
  };

  const submit = () => {
    if (done || feedback || !input.trim()) return;
    const ms = performance.now() - live.shownAt;
    const res = checkAnswer(live.q, input);
    const q = live.q;
    const rec = {
      prompt: q.prompt[lang],
      answer: q.answerText[lang],
      given: input,
      correct: res.ok,
      ms,
      category: q.category,
      difficulty: q.level,
      seed: q.seed,
      gen: q.gen,
      errorTag: res.errorTag,
      q,
      res,
    };
    const nextItems = [...items, rec];
    setItems(nextItems);
    // adaptive skill update (all modes feed the per-generator level)
    setState((s) => {
      s.skills[`math:${q.gen}`] = updateLevel(s.skills[`math:${q.gen}`], res.ok, ms, q.targetMs);
    });
    // mode dynamics
    if (res.ok) {
      const st = streak + 1;
      setStreak(st);
      if (mode === 'progressive' && st % 5 === 0) setModeLevel((l) => Math.min(10, l + 1));
      if (mode === 'survival' && st % 3 === 0) setModeLevel((l) => Math.min(10, l + 1));
      if (mode === 'ladder' && st >= 3) {
        setStreak(0);
        if (modeLevel >= 10) {
          setModeLevel(10);
          setTimeout(finish, 600);
        } else setModeLevel((l) => l + 1);
      }
      if (mode === 'desk') setDeskPnl((p) => p + Math.max(1, Math.round(10 * (q.targetMs / Math.max(ms, 300)))));
    } else {
      setStreak(0);
      if (mode === 'survival') setLives((l) => l - 1);
      if (mode === 'ladder') setModeLevel((l) => Math.max(1, l - 1));
      if (mode === 'speed') setPenaltyMs((p) => p + 5000);
      if (mode === 'desk') setDeskPnl((p) => p - 25);
    }
    if (timed && mode !== 'ladder') {
      // keep momentum in timed modes: brief feedback, full review at the end
      setFeedback({ q, res, ms });
      setTimeout(() => {
        setFeedback(null);
        setInput('');
        setLive(nextQuestion());
      }, res.ok ? 250 : 1400);
      return;
    }
    setFeedback({ q, res, ms });
    if (mode === 'survival' && !res.ok && lives - 1 <= 0) setTimeout(finish, 1500);
  };

  useHotkeys({ enter: () => (feedback && !timed ? advance() : undefined), escape: () => finish() }, [feedback, timed, items]);

  if (done) return <Results items={items} onExit={onExit} mode={mode} deskPnl={deskPnl} ladder={modeLevel} penaltyMs={penaltyMs} />;

  const correct = items.filter((i) => i.correct).length;
  const q = live.q;
  return (
    <div className="panel fade-in">
      <div className="row between">
        <div className="row">
          {title && <strong>{t(title)}</strong>}
          {mode !== 'fixed' && <span className="tag cyan">{t(MODE_INFO[mode].name)}</span>}
          <span className={`tag ${q.nature === 'exact' ? 'green' : 'amber'}`}>{q.nature === 'exact' ? t(L('EXACT', 'TAM')) : t(L('APPROXIMATION', 'YAKLAŞIK'))}</span>
          <span className="tag">
            {t(UI.level)} {q.level}
          </span>
        </div>
        <button className="btn sm ghost" onClick={finish}>
          {t(L('End session', 'Oturumu bitir'))} <span className="kbd">Esc</span>
        </button>
      </div>
      <div className="stage">
        <div className="hud-bar">
          {timeLimit && (
            <Ring value={left / timeLimit} size={74} stroke={6} color={left < 10_000 ? 'var(--amber)' : 'var(--accent)'}>
              <span style={{ fontSize: 17 }}>{Math.ceil(left / 1000)}</span>
            </Ring>
          )}
          <Stat k={t(UI.score)} v={mode === 'desk' ? `${deskPnl >= 0 ? '+' : ''}${deskPnl}bp` : `${correct}/${items.length}`} />
          {items.length > 0 && <Stat k={t(UI.accuracy)} v={fmtPct(correct / items.length)} />}
          {streak >= 2 && <span className="streak row gap-s"><Flame size={18} />{streak}</span>}
          {countLimit && (
            <Ring value={items.length / countLimit} size={58} stroke={5}>
              <span style={{ fontSize: 12 }}>{Math.min(items.length + 1, countLimit)}/{countLimit}</span>
            </Ring>
          )}
          {mode === 'survival' && <span className="row gap-s" aria-label="lives">{[0, 1, 2].map((i) => <Heart key={i} size={20} fill={i < lives ? 'var(--red)' : 'none'} color={i < lives ? 'var(--red)' : 'var(--line-2)'} />)}</span>}
          {mode === 'ladder' && (
            <div className="col gap-s" style={{ alignItems: 'center' }}>
              <div className="row" style={{ gap: 3 }}>{Array.from({ length: 10 }, (_, i) => <span key={i} style={{ width: 14, height: 6 + i * 2.4, borderRadius: 2, alignSelf: 'flex-end', background: i < modeLevel ? 'var(--accent)' : 'var(--line-2)' }} />)}</div>
              <span className="tiny faint">{t(L('Rung', 'Basamak'))} {modeLevel} · {streak}/3</span>
            </div>
          )}
          {(mode === 'progressive' || mode === 'survival') && <Stat k={t(UI.level)} v={modeLevel} />}
        </div>
        <div className="stage-screen">
          {mode === 'desk' && <div className="tiny amber" style={{ marginBottom: 8 }}>{t(L('Client request', 'Müşteri talebi'))}</div>}
          <div className={`prompt ${q.prompt.en.length > 40 ? 'text' : ''}`} style={{ margin: '0 auto' }}>{t(q.prompt)}</div>
          {q.inputHint && <div className="small faint" style={{ marginTop: 8 }}>{t(q.inputHint)}</div>}
          {q.unit === 'pct' && <div className="small faint" style={{ marginTop: 4 }}>{t(L('Answer in percent', 'Cevap yüzde olarak'))}</div>}
        </div>
        {!feedback || timed ? (
          <form
            style={{ width: '100%', maxWidth: 420 }}
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <input
              ref={inputRef}
              className="input big"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              inputMode={touch ? 'none' : 'decimal'}
              autoComplete="off"
              aria-label={t(UI.yourAnswer)}
              disabled={!!feedback}
            />
          </form>
        ) : null}
        {touch && !feedback && <NumPad value={input} onChange={setInput} onEnter={submit} />}
        {feedback && timed && (
          <div className={feedback.res.ok ? 'green' : 'red'}>
            {feedback.res.ok ? '✓' : `✗ ${t(feedback.q.answerText)}`}
          </div>
        )}
        {feedback && !timed && <FeedbackPanel q={feedback.q} res={feedback.res} ms={feedback.ms} onNext={advance} />}
      </div>
    </div>
  );
}

export function FeedbackPanel({ q, res, ms, onNext }: { q: MathQuestion; res: CheckResult; ms?: number; onNext?: () => void }) {
  const t = useT();
  const best = useAppState((s) => {
    const all = s.sessions.flatMap((x) => x.items).filter((i) => i.gen === q.gen && i.correct);
    return all.length ? Math.min(...all.map((i) => i.ms)) : null;
  });
  return (
    <div className={`feedback ${res.ok ? 'ok' : 'bad'} fade-in`}>
      <div className="row between">
        <strong className={res.ok ? 'green' : 'red'}>
          {res.ok ? t(UI.correct) : t(UI.wrong)}
          {!res.ok && res.errorTag && <span className="muted"> · {t(ERROR_LABELS[res.errorTag])}</span>}
        </strong>
        <span className="mono small muted">
          {ms != null && `${fmtMs(ms)}${t(UI.seconds)} · `}
          {t(L('target', 'hedef'))} {fmtMs(q.targetMs, 0)}
          {t(UI.seconds)}
          {best != null && ` · ${t(UI.personalBest)} ${fmtMs(best)}${t(UI.seconds)}`}
        </span>
      </div>
      <div className="mt small">
        {t(UI.answer)}: <span className="mono cyan">{t(q.answerText)}</span>
        {q.tolerance.kind !== 'exact' && <span className="faint"> ({t(q.tolerance.kind === 'abs' ? Lf('±{0}', '±{0}', q.tolerance.value) : Lf('±{0}%', '±%{0}', q.tolerance.value * 100))})</span>}
      </div>
      <div className="method">
        <div className="tiny cyan">{t(UI.fastest)}</div>
        <strong className="small">{t(q.fastest.title)}</strong>
        <ol>
          {q.fastest.steps.map((s, i) => (
            <li key={i}>{t(s)}</li>
          ))}
        </ol>
      </div>
      {q.alternatives.map((m, i) => (
        <div className="method" key={i}>
          <div className="tiny amber">{t(UI.alternative)}</div>
          <strong className="small">{t(m.title)}</strong>
          <ol>
            {m.steps.map((s, j) => (
              <li key={j}>{t(s)}</li>
            ))}
          </ol>
        </div>
      ))}
      {onNext && (
        <div className="row mt">
          <button className="btn primary" onClick={onNext} autoFocus>
            {t(UI.next)} <span className="kbd">Enter</span>
          </button>
        </div>
      )}
    </div>
  );
}

function Results({ items, onExit, mode, deskPnl, ladder, penaltyMs }: { items: (ItemResult & { q: MathQuestion; res: CheckResult })[]; onExit: () => void; mode: RunMode; deskPnl: number; ladder: number; penaltyMs: number }) {
  const t = useT();
  const [open, setOpen] = useState<number | null>(null);
  const correct = items.filter((i) => i.correct);
  const med = median(items.map((i) => i.ms));
  const errs = items.filter((i) => !i.correct);
  const byTag = new Map<string, number>();
  errs.forEach((e) => byTag.set(e.errorTag ?? 'calculation', (byTag.get(e.errorTag ?? 'calculation') ?? 0) + 1));
  const records = getState().records;
  if (!items.length)
    return (
      <div className="panel">
        <div className="empty">{t(L('No questions answered.', 'Hiç soru cevaplanmadı.'))}</div>
        <button className="btn mt" onClick={onExit}>
          {t(UI.back)}
        </button>
      </div>
    );
  return (
    <div className="panel fade-in">
      <div className="row between mb">
        <h2>{t(UI.results)}</h2>
        <button className="btn primary" onClick={onExit}>
          {t(UI.playAgain)}
        </button>
      </div>
      <div className="grid g4">
        <Stat k={t(UI.score)} v={mode === 'desk' ? `${deskPnl}bp` : mode === 'ladder' ? `${t(L('Rung', 'Basamak'))} ${ladder}` : `${correct.length}/${items.length}`} />
        <Stat k={t(UI.accuracy)} v={fmtPct(correct.length / items.length)} tone={correct.length / items.length >= 0.8 ? 'green' : 'amber'} />
        <Stat k={t(UI.median)} v={`${fmtMs(med)}${t(UI.seconds)}`} />
        {mode === 'speed' ? <Stat k={t(L('Total incl. penalties', 'Cezalar dahil toplam'))} v={`${fmtMs(items.reduce((s, i) => s + i.ms, 0) + penaltyMs)}${t(UI.seconds)}`} /> : <Stat k={t(UI.personalBest)} v={Object.keys(records).length ? '✓' : '—'} d={t(L('stored per mode', 'mod başına kaydedilir'))} />}
      </div>
      {errs.length > 0 && (
        <div className="mt">
          <h3>{t(L('Error analysis', 'Hata analizi'))}</h3>
          <div className="row mt">
            {[...byTag.entries()].map(([k, n]) => (
              <span key={k} className="tag red">
                {t(ERROR_LABELS[k as keyof typeof ERROR_LABELS] ?? ERROR_LABELS.calculation)} × {n}
              </span>
            ))}
          </div>
        </div>
      )}
      <h3 className="mt">{t(L('Question review', 'Soru incelemesi'))}</h3>
      <table className="t mt">
        <thead>
          <tr>
            <th>#</th>
            <th>{t(L('Question', 'Soru'))}</th>
            <th className="num">{t(UI.yourAnswer)}</th>
            <th className="num">{t(UI.answer)}</th>
            <th className="num">{t(UI.time)}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it, i) => (
            <Fragment key={i}>
              <tr className="click" onClick={() => setOpen(open === i ? null : i)}>
                <td className={it.correct ? 'green' : 'red'}>{it.correct ? '✓' : '✗'}</td>
                <td>{t(it.q.prompt)}</td>
                <td className="num">{it.given}</td>
                <td className="num">{t(it.q.answerText)}</td>
                <td className="num">{fmtMs(it.ms)}</td>
              </tr>
              {open === i && (
                <tr>
                  <td colSpan={5}>
                    <FeedbackPanel q={it.q} res={it.res} ms={it.ms} />
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
