/**
 * Shared engine-driven question runner. Powers all Quick Math game modes and is reused
 * by the Trading Interview Arena drills, the Derivatives Lab drills and the Advanced
 * Mathematics practice sets. Every answer is checked by the deterministic checker.
 */
import { diagnoseMul, parseMul, similarPair, type MulDiagnosis } from '../../engines/math/diagnose';
import { MulDiagnosisPanel } from './MulDiagnosisPanel';
import { noteAnswer } from '../../core/daily';
import { MathText } from '../mathText';
import { MicButton, SpeakButton, useReadAloud } from './Voice';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Rng } from '../../core/rng';
import { appendItem, beginSession, endSession, getState, reopenSession, setResume, setState, useAppState, type ItemResult, type Module, type SessionRecord } from '../../core/store';
import { remainingMs } from '../../core/resume';
import { adaptiveStep, DEFAULT_POLICY, levelLabel, progressiveStep, type AdaptivePolicy, type Attempt, type GamePrefs } from '../../core/difficulty';
import { Exhibit } from './Exhibit';
import { updateLevel, tier20 } from '../../core/adaptive';
import { DRILL_MAX } from '../../engines/drill20';
import { median } from '../../core/stats';
import { buildQuestion } from '../../engines/registry';
import { remember, seenRecently } from '../../core/variety';
import { checkAnswer, ERROR_LABELS, type CheckResult } from '../../engines/math/check';
import type { MathQuestion } from '../../engines/math/types';
import { L, Lf, UI, useLang, useT } from '../../i18n';
import { fmtMs, fmtPct, isTouch, NumPad, Stat, useCountdown, useHotkeys } from './kit';
import { Ring } from './visual';
import { Flame, Heart, Pause, Play, BookmarkPlus, HelpCircle, X as XIcon } from 'lucide-react';
import { activeNow, pauseClock, resumeClock } from '../../core/clock';
import { addCard } from '../../core/cards';
import { FocusChip } from './StrategyPanel';
import { strategyKey } from '../../engines/strategies/keys';
import { useSettings } from './useSettings';

export type RunMode = 'unlimited' | 'sprint60' | 'five' | 'accuracy' | 'speed' | 'survival' | 'progressive' | 'ladder' | 'mixed' | 'desk' | 'fixed'
  | 'micro15' | 'sprint30' | 'sprint120' | 'accuracy5' | 'balance' | 'marathon' | 'learn' | 'estimate' | 'custom';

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
  micro15: { name: L('15-Second Micro Sprint', '15 Saniye Mikro Sprint'), desc: L('A burst: as many correct as possible in 15 s.', 'Patlama: 15 saniyede olabildiğince çok doğru.') },
  sprint30: { name: L('30-Second Sprint', '30 Saniye Sprint'), desc: L('Short sprint for warm-ups.', 'Isınma için kısa sprint.') },
  sprint120: { name: L('Two-Minute Sprint', 'İki Dakika Sprint'), desc: L('Longer sprint: pace you can sustain.', 'Daha uzun sprint: sürdürebileceğiniz tempo.') },
  accuracy5: { name: L('Five-Minute Accuracy', 'Beş Dakika Doğruluk'), desc: L('5 minutes, scored on accuracy only — no speed reward.', '5 dakika, yalnızca doğrulukla puanlanır — hız ödülü yok.') },
  balance: { name: L('Speed–Accuracy Balance', 'Hız–Doğruluk Dengesi'), desc: L('20 questions; a wrong answer scores 0 however fast it was.', '20 soru; yanlış cevap ne kadar hızlı olursa olsun 0 puan.') },
  marathon: { name: L('Weak-Point Marathon', 'Zayıf Nokta Maratonu'), desc: L('Only your lowest-level drills, until you stop.', 'Yalnızca en düşük seviyeli alıştırmalarınız, siz durana kadar.') },
  learn: { name: L('No-Timer Learning', 'Süresiz Öğrenme'), desc: L('No clock; the method is shown after every answer.', 'Süre yok; her cevaptan sonra yöntem gösterilir.') },
  estimate: { name: L('Estimation Challenge', 'Tahmin Mücadelesi'), desc: L('Approximation questions only, scored within stated tolerance.', 'Yalnızca yaklaşık sorular, belirtilen tolerans içinde puanlanır.') },
  custom: { name: L('Custom Session', 'Özel Oturum'), desc: L('Your own question count and time limit.', 'Kendi soru sayınız ve süre sınırınız.') },
};

export interface RunnerProps {
  module: Module;
  game: string;
  mode: RunMode;
  gens: string[]; // pool of generator ids
  fixedLevel?: number;
  questionCount?: number; // for 'fixed' and 'custom'
  timeLimitMs?: number; // for 'custom'
  /** Replay these exact questions in order (mistake retries). Overrides gens and the count limit. */
  replay?: { gen: string; seed: number; level: number }[];
  onExit: () => void;
  title?: L;
  /** 20-level game: the level comes from the game's difficulty mode instead of per-drill skill levels. */
  game20?: { id: string; prefs: GamePrefs; version: string; policy?: AdaptivePolicy };
  /** "How to play" content shown over a paused game without losing its state. */
  help?: React.ReactNode;
  /** Guided practice: nothing is recorded (no session, records, levels, mistakes or cards). */
  tutorial?: boolean;
  /** Continue this unfinished session: its answers, the question that was showing and the time left. */
  resume?: SessionRecord;
  /** Speed mode: a whole-number answer is accepted the moment it is right (a prefix such as 12 for 125 just waits). */
  autoAccept?: boolean;
}

interface Live {
  q: MathQuestion;
  shownAt: number;
}

export function QuestionRunner({ module, game, mode, gens, fixedLevel, questionCount, timeLimitMs, replay, onExit, title, game20, help, tutorial, resume, autoAccept }: RunnerProps) {
  const settings = useSettings();
  const [paused, setPaused] = useState(false);
  useEffect(() => () => { if (paused) resumeClock(); }, [paused]);
  const t = useT();
  const lang = useLang();
  const skills = useAppState((s) => s.skills);
  const sessionRng = useMemo(() => new Rng(), []);
  const genQueue = useRef<string[]>([]);
  const lastGen = useRef<string | null>(null);
  const startedAt = useRef(resume?.startedAt ?? Date.now());
  // continuing a session: rebuild its answered questions from (generator, seed, level) — the record itself is not changed
  const [items, setItems] = useState<(ItemResult & { q: MathQuestion; res: CheckResult })[]>(() => (resume?.items ?? []).flatMap((it) => {
    if (!it.gen || it.seed == null) return [];
    try { const q = buildQuestion(it.gen, it.seed, it.difficulty); return [{ ...it, q, res: { ...checkAnswer(q, it.given), ok: it.correct } }]; } catch { return []; }
  }));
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

  const fullTimeLimit = ({ sprint60: 60_000, five: 300_000, desk: 180_000, ladder: 300_000, micro15: 15_000, sprint30: 30_000, sprint120: 120_000, accuracy5: 300_000 } as Partial<Record<RunMode, number>>)[mode] ?? (mode === 'custom' ? timeLimitMs ?? null : null);
  const timeLimit = resume && fullTimeLimit != null ? Math.max(1000, remainingMs(resume) ?? fullTimeLimit) : fullTimeLimit;
  // continuing a planned run: the next planned question follows the saved answers (and the one that was showing)
  const replayIdx = useRef(resume ? resume.items.length + (resume.resume?.pending ? 1 : 0) : 0);
  // "Solve a similar one": the next question is this one (built by the real generator)
  const forcedNext = useRef<MathQuestion | null>(null);
  const countLimit = replay?.length ? replay.length : mode === 'accuracy' || mode === 'speed' || mode === 'balance' ? 20 : mode === 'estimate' ? 15 : mode === 'custom' ? questionCount ?? null : mode === 'fixed' ? questionCount ?? 10 : null;
  const timed = timeLimit != null;

  // ---- 20-level games: level controller
  const g20Ref = useRef(game20?.prefs.level ?? 1);
  const [g20Level, setG20Level] = useState(g20Ref.current);
  const levelHist = useRef<number[]>(game20 ? [g20Ref.current] : []);
  const [levelNote, setLevelNote] = useState<L | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const sid = useRef<string | null>(resume?.id ?? null);
  useEffect(() => { if (resume) reopenSession(resume.id); }, [resume]);
  // one record per shown question: a second Enter, a double tap or auto-accept racing Enter is ignored
  const answeredFor = useRef(-1);
  const doneRef = useRef(false);
  const fbMode = game20?.prefs.feedback ?? 'immediate';
  const perQTimed = !!game20?.prefs.timed;

  const levelFor = (gen: string) => {
    if (game20) {
      const [lo, hi] = game20.prefs.range;
      return game20.prefs.mode === 'mixed' ? sessionRng.int(Math.min(lo, hi), Math.max(lo, hi)) : g20Ref.current;
    }
    if (mode === 'progressive' || mode === 'ladder' || mode === 'survival') return modeLevel;
    if (fixedLevel != null) return fixedLevel;
    return tier20(skills[`math:${gen}`]?.level ?? 2);
  };

  const nextQuestion = (): Live => {
    if (forcedNext.current) { const fq = forcedNext.current; forcedNext.current = null; return { q: fq, shownAt: activeNow() }; }
    if (replay?.length) {
      const r = replay[replayIdx.current++ % replay.length];
      return { q: buildQuestion(r.gen, r.seed, r.level), shownAt: activeNow() };
    }
    // variety: every drill once per shuffled round (no immediate repeat), and skip a question seen recently on this device
    if (!genQueue.current.length) {
      let round = sessionRng.shuffle(gens);
      if (round.length > 1 && round[0] === lastGen.current) round = [...round.slice(1), round[0]];
      genQueue.current = round;
    }
    const gen = genQueue.current.shift()!;
    lastGen.current = gen;
    let q = buildQuestion(gen, sessionRng.int(1, 2 ** 31 - 1), levelFor(gen));
    for (let k = 0; k < 6 && seenRecently(`${gen}|${q.prompt.en}`); k++) q = buildQuestion(gen, sessionRng.int(1, 2 ** 31 - 1), levelFor(gen));
    remember(`${gen}|${q.prompt.en}`);
    return { q, shownAt: activeNow() };
  };
  const [again, setAgain] = useState<{ gen: string; seed: number; level: number }[] | null>(null);
  const [live, setLive] = useState<Live>(() => {
    const pd = resume?.resume?.pending;
    if (pd) { try { return { q: buildQuestion(pd.gen, pd.seed, pd.level), shownAt: activeNow() }; } catch { /* fall through */ } }
    return nextQuestion();
  });
  // remember the question on screen so a closed app reopens on the same one
  useEffect(() => { if (sid.current && !tutorial) setResume(sid.current, { pending: { gen: live.q.gen, seed: live.q.seed, level: live.q.level } }); }, [live, tutorial]);

  const finish = () => {
    if (done) return;
    doneRef.current = true;
    setDone(true);
  };
  const left = useCountdown(timeLimit, finish, 'run');

  useEffect(() => {
    if (!feedback) inputRef.current?.focus();
  }, [live, feedback]);

  // Close the session record when finished (answers were already saved one by one).
  useEffect(() => {
    if (!done || items.length === 0 || tutorial || !sid.current) return;
    const correct = items.filter((i) => i.correct).length;
    const totalMs = items.reduce((s, i) => s + i.ms, 0) + penaltyMs;
    const score =
      mode === 'speed' ? Math.round(1_000_000 / Math.max(1, totalMs)) : mode === 'ladder' ? modeLevel : mode === 'desk' ? Math.round(deskPnl) : mode === 'balance' ? Math.round(items.reduce((a, i) => a + (i.correct ? 100 * Math.min(1, i.q.targetMs / Math.max(300, i.ms)) : 0), 0)) : mode === 'accuracy5' ? Math.round((100 * correct) / items.length) : correct;
    endSession(sid.current, { score, levels: game20 ? levelHist.current : undefined, extra: { accuracy: correct / items.length, medianMs: median(items.map((i) => i.ms)) } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
  // Leaving mid-session keeps every saved answer; a limited session left early is marked incomplete.
  useEffect(() => () => {
    if (sid.current && !doneRef.current) endSession(sid.current, { status: countLimit != null || timeLimit != null ? 'incomplete' : 'completed', levels: game20 ? levelHist.current : undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const advanceSimilar = () => { setFeedback(null); setInput(''); setLive(nextQuestion()); };
  const advance = () => {
    setFeedback(null);
    setInput('');
    if (countLimit != null && items.length >= countLimit) return finish();
    if (mode === 'survival' && lives <= 0) return finish();
    setLive(nextQuestion());
  };

  const submit = (timedOut = false, value?: string, skipped = false) => {
    const input_ = skipped ? '' : value ?? input;
    if (done || feedback || paused || helpOpen) return;
    if (!timedOut && !skipped && !input_.trim()) return;
    if (answeredFor.current === live.shownAt) return;
    answeredFor.current = live.shownAt;
    const ms = activeNow() - live.shownAt;
    const q = live.q;
    const res: CheckResult = skipped ? { ...checkAnswer(q, '0'), ok: false, errorTag: 'skipped' } : timedOut && !input_.trim() ? { ...checkAnswer(q, '0'), ok: false, errorTag: 'timeout' } : checkAnswer(q, input_);
    const rec = {
      prompt: q.prompt[lang],
      answer: q.answerText[lang],
      given: input_,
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
    if (tutorial) { setFeedback({ q, res, ms }); return; }
    // Save this answer now — an interrupted session keeps everything answered so far.
    const { q: _q, res: _r, ...plain } = rec;
    if (!sid.current) sid.current = beginSession({ resume: { kind: 'qr', props: { module, game, mode, gens, fixedLevel, questionCount, timeLimitMs, title, game20, autoAccept, replay: replay && replay.length <= 200 ? replay : undefined }, pending: { gen: q.gen, seed: q.seed, level: q.level }, count: countLimit, timeLimitMs: fullTimeLimit }, module, game, mode: game20 ? `${mode}:${game20.prefs.mode}` : mode, startedAt: startedAt.current, gameVersion: game20?.version, levels: game20 ? [...levelHist.current] : undefined });
    appendItem(sid.current, { ...plain, t: Date.now() }, items.length, { score: nextItems.filter((i) => i.correct).length, levels: game20 ? [...levelHist.current] : undefined });
    // 20-level games: adaptive / progressive level decisions from comparable attempts
    if (game20 && (game20.prefs.mode === 'adaptive' || game20.prefs.mode === 'progressive')) {
      const lvl = g20Ref.current;
      const cur: Attempt[] = nextItems.map((i) => ({ correct: i.correct, ms: i.ms, level: i.difficulty, targetMs: i.q.targetMs }));
      let step;
      if (game20.prefs.mode === 'adaptive') {
        const since = getState().gamePrefs[game20.id]?.levelSince ?? 0;
        const past: Attempt[] = getState().sessions.filter((x) => x.game === game && x.id !== sid.current).flatMap((x) => x.items.filter((i) => (i.t ?? x.startedAt) >= since).map((i) => ({ correct: i.correct, ms: i.ms, level: i.difficulty })));
        step = adaptiveStep([...past, ...cur], lvl, game20.policy ?? DEFAULT_POLICY);
      } else step = progressiveStep(cur, lvl);
      if (step.next !== lvl) {
        g20Ref.current = step.next;
        setG20Level(step.next);
        levelHist.current.push(step.next);
        setLevelNote(step.reason);
        const id = game20.id, nl = step.next;
        setState((s) => { s.gamePrefs[id] = { ...(s.gamePrefs[id] ?? game20.prefs), level: game20.prefs.mode === 'adaptive' ? nl : (s.gamePrefs[id]?.level ?? game20.prefs.level), levelSince: Date.now() }; }, { durable: true });
      }
    }
    // adaptive skill update (per-drill levels) + error notebook
    setState((s) => {
      if (!game20) s.skills[`math:${q.gen}`] = updateLevel(s.skills[`math:${q.gen}`], res.ok, ms, q.targetMs, DRILL_MAX);
      noteAnswer(s.mistakes, { module, gen: q.gen, seed: q.seed, level: q.level, prompt: q.prompt[lang], given: input_, answer: q.answerText[lang], unit: q.unit, ms, ok: res.ok, now: Date.now(), tags: res.errorTag ? [res.errorTag] : [], kind: skipped ? 'skipped' : timedOut && !input_.trim() ? 'timeout' : 'wrong' });
    });
    // mode dynamics
    if (res.ok) {
      const st = streak + 1;
      setStreak(st);
      if (mode === 'progressive' && st % 5 === 0) setModeLevel((l) => Math.min(DRILL_MAX, l + 1));
      if (mode === 'survival' && st % 3 === 0) setModeLevel((l) => Math.min(DRILL_MAX, l + 1));
      if (mode === 'ladder' && st >= 3) {
        setStreak(0);
        if (modeLevel >= DRILL_MAX) {
          setModeLevel(DRILL_MAX);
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
    if (fbMode === 'after' || fbMode === 'brief') {
      setFeedback({ q, res, ms });
      setTimeout(() => { setFeedback(null); setInput(''); if (countLimit != null && nextItems.length >= countLimit) finish(); else setLive(nextQuestion()); }, fbMode === 'after' ? 120 : res.ok ? 700 : 1600);
      return;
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
    // speed mode (autoAccept) keeps the pace: a right answer moves on by itself
    if (res.ok && (autoAccept || (!settings.showMethodAfterCorrect && mode !== 'learn'))) { const at = live.shownAt; setTimeout(() => { if (liveRef.current.shownAt === at) advanceRef.current(); }, autoAccept ? 250 : 450); } // not twice if Enter already moved on
    if (mode === 'survival' && !res.ok && lives - 1 <= 0) setTimeout(finish, 1500);
  };

  // Drill levels 14–20: the prompt is hidden after a short exposure (answer from memory).
  const [held, setHeld] = useState(false);
  useEffect(() => {
    setHeld(false);
    const hm = live.q.holdMs;
    if (!hm || feedback || paused || helpOpen) return;
    const el = live.shownAt + hm - activeNow();
    if (el <= 0) { setHeld(true); return; }
    const h = setTimeout(() => setHeld(true), el);
    return () => clearTimeout(h);
  }, [live, feedback, paused, helpOpen]);

  // Optional per-question time pressure (20-level games): twice the question's target time.
  const qLimit = perQTimed ? Math.max(4000, live.q.targetMs * 2) : null;
  // typing: in speed mode a right whole-number answer is accepted at once; a prefix (12 of 125) simply waits
  const onType = (v: string) => {
    setInput(v);
    if (!autoAccept || feedback || done || paused) return;
    const want = live.q.exact && live.q.exact.toNumber();
    if (typeof want === 'number' && Number.isInteger(want) && live.q.unit === 'plain' && v.trim() === String(want)) submit(false, v);
  };
  const submitRef = useRef(submit);
  submitRef.current = submit;
  useEffect(() => {
    if (!qLimit || feedback || paused || helpOpen) return;
    const el = live.shownAt + qLimit - activeNow();
    const h = setTimeout(() => submitRef.current(true), Math.max(0, el));
    return () => clearTimeout(h);
  }, [live, qLimit, feedback, paused, helpOpen]);
  const openHelp = () => { if (!paused) pauseClock(); setHelpOpen(true); };
  const closeHelp = () => { if (!paused) resumeClock(); setHelpOpen(false); };

  const liveRef = useRef(live);
  liveRef.current = live;
  const advanceRef = useRef(advance);
  advanceRef.current = advance;
  const togglePause = () => { if (paused) { resumeClock(); setPaused(false); } else { pauseClock(); setPaused(true); } };
  // Esc never ends a session by accident: it closes the help panel, otherwise pauses (ending is a separate button in the pause view)
  useHotkeys({ enter: () => (feedback && !timed ? advance() : undefined), escape: () => { if (helpOpen) closeHelp(); else togglePause(); } }, [feedback, timed, items, paused, helpOpen]);

  useReadAloud(t(live.q.prompt), live.shownAt, !done && !paused && !helpOpen && !live.q.holdMs);
  if (done && again) return <QuestionRunner module={module} game={`${game}:review`} mode="learn" gens={[...new Set(again.map((x) => x.gen))]} replay={again} questionCount={again.length} title={L('Wrong and skipped', 'Yanlış ve atlananlar')} onExit={onExit} />;
  if (done) return <Results items={items} onExit={onExit} mode={mode} deskPnl={deskPnl} ladder={modeLevel} penaltyMs={penaltyMs} planned={countLimit} onPractice={tutorial ? undefined : setAgain} />;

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
            {game20 ? t(levelLabel(q.level)) : `${t(UI.level)} ${q.level}`}
          </span>
          {tutorial && <span className="tag amber">{t(L('PRACTICE — not recorded', 'ALIŞTIRMA — kaydedilmez'))}</span>}
        </div>
        <span className="row gap-s">
          {!q.holdMs && <SpeakButton text={t(q.prompt)} />}
          {help && <button className="btn sm ghost" onClick={openHelp}><HelpCircle size={14} /> {t(L('How to Play?', 'Nasıl Oynanır?'))}</button>}
          <button className="btn sm ghost" onClick={togglePause} aria-pressed={paused}>{paused ? <Play size={14} /> : <Pause size={14} />} {t(paused ? L('Resume', 'Devam') : L('Pause', 'Duraklat'))} <span className="kbd">Esc</span></button>
          <button className="btn sm ghost" onClick={() => { if (paused) resumeClock(); finish(); }}>
            {t(L('End session', 'Oturumu bitir'))}
          </button>
        </span>
      </div>
      {levelNote && <div className="level-note small" role="status">{t(levelNote)} <button className="btn sm ghost" onClick={() => setLevelNote(null)} aria-label="close"><XIcon size={12} /></button></div>}
      {helpOpen && (
        <div className="help-overlay" role="dialog" aria-label={t(L('How to Play?', 'Nasıl Oynanır?'))}>
          <div className="row between"><strong>{t(L('How to Play?', 'Nasıl Oynanır?'))}</strong><button className="btn sm primary" onClick={closeHelp}>{t(L('Back to the game', 'Oyuna dön'))}</button></div>
          <div className="small faint">{t(L('The clock is paused and the question is hidden while this is open; your answer, score and round are kept.', 'Bu açıkken saat durur ve soru gizlenir; cevabınız, skorunuz ve turunuz korunur.'))}</div>
          <div className="mt">{help}</div>
        </div>
      )}
      <div className={`stage ${feedback && !timed && fbMode !== 'brief' && fbMode !== 'after' ? 'has-fb' : ''}`}>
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
              <div className="row" style={{ gap: 3 }}>{Array.from({ length: DRILL_MAX }, (_, i) => <span key={i} style={{ width: 7, height: 6 + i * 1.2, borderRadius: 2, alignSelf: 'flex-end', background: i < modeLevel ? 'var(--accent)' : 'var(--line-2)' }} />)}</div>
              <span className="tiny faint">{t(L('Rung', 'Basamak'))} {modeLevel} · {streak}/3</span>
            </div>
          )}
          {(mode === 'progressive' || mode === 'survival') && !game20 && <Stat k={t(UI.level)} v={modeLevel} />}
          {game20 && game20.prefs.mode !== 'mixed' && <Stat k={t(UI.level)} v={`${g20Level}/20`} />}
        </div>
        <FocusChip gameKey={strategyKey(module, game)} />
        <div className="stage-screen">
          {mode === 'desk' && <div className="tiny amber" style={{ marginBottom: 8 }}>{t(L('Client request', 'Müşteri talebi'))}</div>}
          {qLimit && !feedback && !paused && !helpOpen && <div className="qtimer" key={live.shownAt}><span style={{ animationDuration: `${qLimit}ms` }} /></div>}
          {paused || helpOpen ? <div className="prompt text faint" style={{ margin: '0 auto' }}>{t(L('Paused — the clock is stopped and the question is hidden.', 'Duraklatıldı — saat durdu ve soru gizlendi.'))}</div> : held && !feedback ? <div className="prompt text faint" style={{ margin: '0 auto' }} role="status">{t(L('Prompt hidden — answer from memory.', 'Soru gizlendi — aklınızda tuttuğunuzla cevaplayın.'))}</div> : <div className={`prompt ${q.prompt.en.length > 40 ? 'text' : ''}`} style={{ margin: '0 auto' }}><MathText big text={t(q.prompt)} /></div>}
          {q.holdMs && !held && !feedback && !paused && !helpOpen && <div className="tiny faint" style={{ textAlign: 'center' }}>{t(Lf('Memorise: the prompt hides after {0} s.', 'Ezberleyin: soru {0} sn sonra gizlenir.', +(q.holdMs / 1000).toFixed(1)))}</div>}
          {q.exhibit && !paused && !helpOpen && <Exhibit ex={q.exhibit} />}
          {q.inputHint && <div className="small faint" style={{ marginTop: 8 }}>{t(q.inputHint)}</div>}
          {q.unit !== 'plain' && <div className="unit-req" style={{ marginTop: 6 }}>{t(q.unit === 'pct' ? L('Answer unit: percent — type 7.5 for 7.5%', 'Cevap birimi: yüzde — %7.5 için 7.5 yazın') : L('Answer unit: basis points — type 25 for 25 bp', 'Cevap birimi: baz puan — 25 bp için 25 yazın'))}</div>}
        </div>
        {!feedback || timed ? (
          <form
            className="answer-voice"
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
              onChange={(e) => onType(e.target.value)}
              inputMode={touch ? 'none' : 'decimal'}
              autoComplete="off"
              aria-label={t(UI.yourAnswer)}
              disabled={!!feedback || paused}
            />
            <MicButton disabled={!!feedback || paused} onText={(v) => { setInput(v); inputRef.current?.focus(); }} />
            {(autoAccept || countLimit != null) && !tutorial && <button type="button" className="btn ghost" disabled={!!feedback || paused} onClick={() => submit(false, undefined, true)}>{t(L('Skip', 'Atla'))}</button>}
          </form>
        ) : null}
        {(settings.keypad === 'always' || (settings.keypad === 'auto' && touch)) && !feedback && !paused && <NumPad value={input} onChange={onType} onEnter={() => submit()} extra={keypadKeys(q, lang)} />}
        {feedback && timed && (
          <div className={feedback.res.ok ? 'green' : 'red'}>
            {feedback.res.ok ? '✓' : <>✗ <MathText text={t(feedback.q.answerText)} /></>}
          </div>
        )}
        {feedback && fbMode === 'brief' && <div className={feedback.res.ok ? 'green' : 'red'}>{feedback.res.ok ? '✓' : <>✗ <MathText text={t(feedback.q.answerText)} /></>}</div>}
        {feedback && !timed && fbMode !== 'brief' && fbMode !== 'after' && <FeedbackPanel q={feedback.q} res={feedback.res} ms={feedback.ms} onNext={advance} onSimilar={tutorial ? undefined : (sq) => { forcedNext.current = sq; advanceSimilar(); }} given={input} openMethod={fbMode === 'full' || mode === 'learn'} />}
      </div>
    </div>
  );
}

/** Keys adapted to the question: decimal mark by language, minus only when sign matters, fraction bar for fraction answers. */
export function keypadKeys(q: MathQuestion, _lang: 'en' | 'tr'): string[] {
  const dec = '.'; // decimals always with a point
  const neg = q.value < 0 || /[−-]\s*\d/.test(q.prompt.en) || q.category === 'arithmetic';
  const frac = !!q.requireLowestTerms || (q.category === 'fractions' && q.tolerance.kind === 'exact');
  return [dec, neg ? '-' : '', frac ? '/' : ''];
}

export function FeedbackPanel({ q, res, ms, onNext, given, openMethod, onSimilar }: { q: MathQuestion; res: CheckResult; ms?: number; onNext?: () => void; given?: string; openMethod?: boolean; onSimilar?: (q: MathQuestion) => void }) {
  void openMethod;
  const t = useT();
  const best = useAppState((s) => {
    const all = s.sessions.flatMap((x) => x.items).filter((i) => i.gen === q.gen && i.correct);
    return all.length ? Math.min(...all.map((i) => i.ms)) : null;
  });
  // symmetric multiplication missed (47 × 53): the dedicated "understand the mistake" panel
  const dx = useMemo(() => {
    const pair = !res.ok ? parseMul(q.prompt.en) : null;
    return pair ? diagnoseMul(pair[0], pair[1], res.parsed ?? (given != null && /^-?\d+$/.test(given.trim()) ? Number(given.trim()) : null)) : null;
  }, [q, res, given]);
  const sim = useMemo(() => (dx && onSimilar ? similarQuestion(dx, q.level) : null), [dx, q.level, !!onSimilar]); // eslint-disable-line react-hooks/exhaustive-deps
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
        {res.parsed == null && !res.ok && given != null && <>{t(L('You', 'Siz'))}: <span className="mono">{given || '∅'}</span> · </>}
        {res.parsed != null && !res.ok && <>{t(L('You', 'Siz'))}: <span className="mono">{res.parsed}</span> · {t(L('difference', 'fark'))} <span className="mono">{+(res.parsed - q.value).toPrecision(6)}</span> · </>}
        {t(UI.answer)}: <span className="mono cyan"><MathText text={t(q.answerText)} /></span>
        {q.tolerance.kind !== 'exact' && <span className="faint"> ({t(q.tolerance.kind === 'abs' ? Lf('±{0}', '±{0}', q.tolerance.value) : Lf('±{0}%', '±%{0}', q.tolerance.value * 100))})</span>}
      </div>
      <div className="method">
        <div className="tiny cyan">{t(L('How to calculate mentally', 'Zihinden nasıl hesaplanır'))} · {t(UI.fastest)}</div>
        <strong className="small">{t(q.fastest.title)}</strong>
        <ol>
          {q.fastest.steps.map((s, i) => (
            <li key={i}><MathText text={t(s)} /></li>
          ))}
        </ol>
      </div>
      {q.alternatives.map((m, i) => (
        <div className="method" key={i}>
          <div className="tiny amber">{t(UI.alternative)}</div>
          <strong className="small">{t(m.title)}</strong>
          <ol>
            {m.steps.map((s, j) => (
              <li key={j}><MathText text={t(s)} /></li>
            ))}
          </ol>
        </div>
      ))}
      {dx && <MulDiagnosisPanel dx={dx} onSimilar={sim ? () => onSimilar!(sim) : undefined} />}
      <CardProposal q={q} />
      {onNext && (
        <div className="row mt">
          <button className={`btn ${sim ? '' : 'primary'}`} onClick={onNext} autoFocus={!sim}>
            {t(UI.next)} <span className="kbd">Enter</span>
          </button>
        </div>
      )}
    </div>
  );
}

function Results({ items, onExit, mode, deskPnl, ladder, penaltyMs, planned, onPractice }: { planned?: number | null; onPractice?: (r: { gen: string; seed: number; level: number }[]) => void; items: (ItemResult & { q: MathQuestion; res: CheckResult })[]; onExit: () => void; mode: RunMode; deskPnl: number; ladder: number; penaltyMs: number }) {
  const t = useT();
  const [open, setOpen] = useState<number | null>(null);
  const correct = items.filter((i) => i.correct);
  const med = median(items.map((i) => i.ms));
  const errs = items.filter((i) => !i.correct);
  const byTag = new Map<string, number>();
  errs.forEach((e) => byTag.set(e.errorTag ?? 'calculation', (byTag.get(e.errorTag ?? 'calculation') ?? 0) + 1));
  const records = getState().records;
  // answer states, each counted separately: right · wrong · skipped · time ran out · never shown
  const nSkip = items.filter((i) => i.errorTag === 'skipped').length, nTime = items.filter((i) => i.errorTag === 'timeout').length;
  const nWrong = errs.length - nSkip - nTime, nUnseen = planned != null ? Math.max(0, planned - items.length) : 0;
  const toPractice = errs.filter((i) => i.gen && i.seed != null).map((i) => ({ gen: i.gen!, seed: i.seed!, level: i.difficulty }));
  if (!items.length)
    return (
      <div className="panel">
        <div className="empty">{t(L('No questions answered.', 'Hiç soru cevaplanmadı.'))}</div>
        <button className="btn mt" data-back onClick={onExit}>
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
      <div className="row wrap gap-s small res-states">
        <span className="tag green">{t(L('Right', 'Doğru'))} {correct.length}</span>
        <span className="tag red">{t(L('Wrong', 'Yanlış'))} {nWrong}</span>
        {nSkip > 0 && <span className="tag amber">{t(L('Skipped', 'Atlandı'))} {nSkip}</span>}
        {nTime > 0 && <span className="tag amber">{t(L('Time ran out', 'Süre doldu'))} {nTime}</span>}
        {nUnseen > 0 && <span className="tag">{t(L('Not reached', 'Görülmedi'))} {nUnseen}</span>}
        {onPractice && toPractice.length > 0 && <button className="btn sm primary" onClick={() => onPractice(toPractice)}>{t(L('Practise the wrong and skipped', 'Yanlış ve atlananları çalış'))} ({toPractice.length}) →</button>}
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
                <td><MathText text={t(it.q.prompt)} /></td>
                <td className="num">{it.given}</td>
                <td className="num"><MathText text={t(it.q.answerText)} /></td>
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

/** Proposes a flashcard from the question; nothing is added until the user confirms the preview. */
function CardProposal({ q }: { q: MathQuestion }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<null | boolean>(null);
  const front = q.prompt;
  const back = L(`${q.answerText.en} — ${q.fastest.title.en}: ${q.fastest.steps.map((x) => x.en).join(' → ')}`, `${q.answerText.tr} — ${q.fastest.title.tr}: ${q.fastest.steps.map((x) => x.tr).join(' → ')}`);
  if (done != null) return <div className="small faint mt">{t(done ? L('Added to your “Mistakes” deck.', '“Hatalar” destesine eklendi.') : L('Already in your deck.', 'Zaten destenizde.'))}</div>;
  return (
    <div className="mt">
      {!open ? <button className="btn sm ghost" onClick={() => setOpen(true)}><BookmarkPlus size={14} /> {t(L('Make a flashcard…', 'Kart yap…'))}</button> : (
        <div className="card-proposal">
          <div className="tiny faint">{t(L('Preview', 'Önizleme'))}</div>
          <div className="small"><b>{t(front)}</b></div>
          <div className="small muted">{t(back)}</div>
          <div className="row mt"><button className="btn sm primary" onClick={() => setDone(addCard('custom:mistakes', front, back, `q:${q.gen}:${q.seed}:${q.level}`))}>{t(L('Add card', 'Kartı ekle'))}</button><button className="btn sm ghost" onClick={() => setOpen(false)}>{t(L('Cancel', 'İptal'))}</button></div>
        </div>
      )}
    </div>
  );
}

/** The similar question for a diagnosed multiplication, built by the real difference-of-squares generator
 *  (so it is stored, checked and reviewed like any other question). Searches the generator's seeds for the pair. */
export function similarQuestion(dx: MulDiagnosis, level: number): MathQuestion | null {
  const [a, b] = similarPair(dx.m, dx.d);
  void level; // content levels without the hidden-prompt ladder (14+)
  for (const lv of [5, 10, 13]) {
    for (let seed = 1; seed < 6000; seed++) {
      let q: MathQuestion;
      try { q = buildQuestion('diffSquares', seed, lv); } catch { return null; }
      const p = parseMul(q.prompt.en);
      if (p && p[0] === a && p[1] === b) return q;
    }
  }
  return null;
}
