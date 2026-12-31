/**
 * Courses ("Probability from scratch", "Combinatorics for gambling"): course map + a step-by-step lesson player. One idea per screen,
 * one question after each idea; a hint after the first wrong answer, the answer after the second.
 * Progress lives in AppState.course so it is exported, synced and survives updates.
 */
import { ModuleSummary } from '../components/ModuleSummary';
import { DiceGrid } from '../components/DiceGrid';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Brain, Check, ChevronRight, Lightbulb, RotateCcw } from 'lucide-react';
import { L, Lf } from '../../i18n/core';
import { useLang, useT } from '../../i18n';
import { setState, useAppState } from '../../core/store';
import { Markdown } from '../components/Markdown';
import { AIButton } from '../components/AIButton';
import { MathText } from '../mathText';
import { useLiveSession } from '../../core/liveSession';
import { explainStep } from '../../data/course/explain';
import { answerAsFraction, checkNum, type CLesson, type Step, type Widget } from '../../data/course/probability';
import { BOX_DAYS, CARDS, HOOKS, METHODS, type MemCard } from '../../data/course/memory';

/** Insert the lesson's "Remember it" card just before its summary. */
function withHooks(l: CLesson): Step[] {
  const hooks = HOOKS[l.id];
  if (!hooks?.length) return l.steps;
  const mem: Step = { k: 'mem', md: L('### 🧠 Remember it', '### 🧠 Aklında tut'), hooks };
  return [...l.steps.slice(0, -1), mem, l.steps[l.steps.length - 1]];
}
import { COURSES, courseById } from '../../data/course';
import { scheduleRecall } from '../../core/recall';
import { TOPIC_BY_ID, type GTopic } from '../../engines/gamble/questions';
import { CASINO_CARDS, ARITH_CARDS } from '../../data/course/gambleCards';
import { IS_GAMBLE_APP } from '../../appKind';
import type { ScreenProps } from '../routes';
import './basics.css';

type Prog = { step: number; done?: boolean; right: number; asked: number; t?: number };
const save = (id: string, p: Prog) => setState((s) => { s.course = { ...(s.course ?? {}), [id]: { ...p, t: Date.now() } }; });

export function nextLesson(course: Record<string, Prog> | undefined, COURSE: CLesson[]): { lesson: CLesson; index: number; prog?: Prog } | null {
  const i = COURSE.findIndex((l) => !course?.[l.id]?.done);
  return i < 0 ? null : { lesson: COURSE[i], index: i, prog: course?.[COURSE[i].id] };
}

export default function Basics({ go, sub }: ScreenProps) {
  const t = useT();
  const course = useAppState((s) => s.course);
  const def = courseById(sub);
  const memDue = useAppState((s) => s.memCards);
  const userCards = useAppState((s) => s.userCards);
  const COURSE = def.lessons;
  const [open, setOpen] = useState<number | null>(null);
  const done = COURSE.filter((l) => course?.[l.id]?.done).length;
  const next = nextLesson(course, COURSE);

  if (sub === 'cards' || sub?.startsWith('cards/')) return (
    <div className="col fade-in basics">
      <CourseTabs go={go} active="cards" dueCount={dueCount(memDue, [...CARDS, ...(IS_GAMBLE_APP ? [...CASINO_CARDS, ...ARITH_CARDS] : []), ...userDeck(userCards)])} />
      <CardsHub go={go} view={sub.split('/')[1] ?? 'today'} />
    </div>
  );

  if (open !== null) return <Player key={COURSE[open].id} lessons={COURSE} index={open} onExit={() => setOpen(null)} onNext={() => setOpen(open + 1 < COURSE.length ? open + 1 : null)} />;

  return (
    <div className="col fade-in basics">
      <CourseTabs go={go} active={def.id} dueCount={dueCount(memDue)} />
      <header className="bx-head">
        <h1>{t(def.title)}</h1>
        <p className="muted">{t(def.blurb)}</p>
        <div className="progress"><div style={{ width: `${(100 * done) / COURSE.length}%` }} /></div>
        <div className="small muted mono">{done} / {COURSE.length}</div>
      </header>
      {next && (
        <button className="btn primary bx-continue" onClick={() => setOpen(next.index)}>
          <span>{next.prog?.step ? t(L('Continue', 'Devam et')) : next.index === 0 ? t(L('Start', 'Başla')) : t(L('Next lesson', 'Sonraki ders'))}</span>
          <span className="bx-continue-sub">{next.index + 1}. {t(next.lesson.title)}</span>
          <ChevronRight size={20} />
        </button>
      )}
      <div className="bx-list">
        {COURSE.map((l, i) => {
          const p = course?.[l.id];
          const n = l.steps.length;
          return (
            <button key={l.id} className={`bx-row ${p?.done ? 'done' : ''} ${next?.index === i ? 'next' : ''}`} onClick={() => setOpen(i)}>
              <span className="bx-n">{p?.done ? <Check size={15} strokeWidth={3} /> : i + 1}</span>
              <span className="bx-body">
                <span className="bx-t">{t(l.title)}</span>
                <span className="bx-g"><MathText text={t(l.goal)} /></span>
              </span>
              <span className="bx-meta mono">{p?.done ? `${p.right}/${p.asked}` : p?.step ? `${Math.min(p.step, n)}/${n}` : ''}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Player({ lessons: COURSE, index, onExit, onNext }: { lessons: CLesson[]; index: number; onExit: () => void; onNext: () => void }) {
  const t = useT();
  const lesson = COURSE[index];
  const saved = useAppState((s) => s.course?.[lesson.id]);
  const [i, setI] = useState(() => (saved && !saved.done ? Math.min(saved.step, withHooks(lesson).length - 1) : 0));
  const [score, setScore] = useState(() => (saved && !saved.done ? { right: saved.right, asked: saved.asked } : { right: 0, asked: 0 }));
  const [finished, setFinished] = useState(false);
  const steps = useMemo(() => withHooks(lesson), [lesson]);
  const step = steps[i];
  const total = steps.length;

  useEffect(() => { window.scrollTo({ top: 0 }); }, [i, finished]);
  // every answered question is saved at once to Results (course progress itself is saved by save() below)
  const live = useLiveSession(() => ({ module: 'lab', game: `course:${lesson.id}`, mode: 'course' }));

  const advance = (s = score) => {
    if (i + 1 >= total) {
      save(lesson.id, { step: total, done: true, right: s.right, asked: s.asked }); live.close({ score: s.asked ? Math.round((100 * s.right) / s.asked) : 100, status: 'completed' }); setFinished(true);
      // 31 Dec 2026: the lesson comes back for a short recall (1, 3, 7, 21, 60 days) — its own questions
      const course = COURSES.find((c) => c.lessons.some((l) => l.id === lesson.id));
      if (lesson.steps.some((x) => x.k === 'ask' || x.k === 'num')) scheduleRecall(`course:${lesson.id}`, { kind: 'course', ref: lesson.id, en: lesson.title.en, tr: lesson.title.tr, route: 'basics', sub: course?.id }, s.asked ? s.right : 1, s.asked || 1);
    }
    else { save(lesson.id, { step: i + 1, right: s.right, asked: s.asked }); setI(i + 1); }
  };

  return (
    <div className="col fade-in basics bx-player">
      <div className="bx-top">
        <button className="btn sm ghost" data-back onClick={onExit} aria-label={t(L('Back to lessons', 'Derslere dön'))}><ArrowLeft size={16} /></button>
        <div className="bx-bar" aria-label={`${i + 1} / ${total}`}><div style={{ width: `${(100 * (finished ? total : i)) / total}%` }} /></div>
        <span className="small mono muted">{finished ? total : i + 1}/{total}</span>
      </div>
      <div className="bx-lesson small muted">{index + 1}. {t(lesson.title)}</div>

      {finished ? (
        <div className="panel bx-card bx-end">
          <Check size={36} strokeWidth={3} className="bx-ok-icon" />
          <h2>{t(L('Lesson complete', 'Ders bitti'))}</h2>
          <p>{t(Lf('First-try answers: {0} of {1}.', 'İlk denemede doğru: {1} sorudan {0}.', score.right, score.asked))}</p>
          <div className="bx-actions">
            <button className="btn ghost" onClick={() => { setScore({ right: 0, asked: 0 }); setI(0); setFinished(false); }}><RotateCcw size={15} />{t(L('Repeat', 'Tekrarla'))}</button>
            {index + 1 < COURSE.length
              ? <button className="btn primary" onClick={onNext}>{t(L('Next lesson', 'Sonraki ders'))}<ChevronRight size={16} /></button>
              : <button className="btn primary" onClick={onExit}>{t(L('Finish', 'Bitir'))}</button>}
          </div>
          <div className="tiny muted">{t(L('Saved as finished — you can find it later under Finished.', 'Bitti olarak kaydedildi — sonra Bitirdiklerim’de bulabilirsin.'))}</div>
          <ModuleSummary moduleKey={`course:${lesson.id}`} title={t(lesson.title)} scope="lesson" />
        </div>
      ) : (
        <StepView key={`${lesson.id}-${i}`} step={step}
          onDone={(firstTry) => {
            if (step.k === 'ask' || step.k === 'num' || step.k === 'recall') {
              const s = { right: score.right + (firstTry ? 1 : 0), asked: score.asked + 1 }; setScore(s);
              const ans = step.k === 'num' ? String(step.value) : step.k === 'ask' ? (typeof step.choices[step.correct] === 'string' ? String(step.choices[step.correct]) : (step.choices[step.correct] as { en: string }).en) : '';
              live.add({ prompt: ('md' in step ? (step.md as { en: string }).en : lesson.title.en).slice(0, 400), answer: ans, given: firstTry ? ans : '', correct: !!firstTry, ms: 0, category: `course:${lesson.id}`, difficulty: 1, t: Date.now() });
              advance(s);
            } else advance();
          }}
          onBack={i > 0 ? () => setI(i - 1) : undefined} />
      )}
      {!finished && (
        <div className="bx-skip">
          {/* 28 Dec 2026: "I know this — skip": moves on without counting an answer */}
          <button className="btn sm ghost" onClick={() => advance()} title={t(L('Moves to the next step without answering; nothing is counted.', 'Cevaplamadan sonraki adıma geçer; hiçbir şey sayılmaz.'))}>{t(L('I know this — skip', 'Bunu biliyorum, geç'))} ›</button>
        </div>
      )}
    </div>
  );
}

const CLAIM_LABEL = { a: L('Author', 'Yazar'), r: L('Research', 'Araştırma'), n: L('Note', 'Not') } as const;
const CLAIM_HELP = {
  a: L('The author’s claim, method or experience', 'Yazarın iddiası, yöntemi ya da deneyimi'),
  r: L('Presented by the book as research, with a citation', 'Kitabın kaynak göstererek araştırma olarak sunduğu'),
  n: L('Our note: a caveat, correction or another book’s view', 'Bizim notumuz: uyarı, düzeltme ya da başka bir kitabın görüşü'),
} as const;
export function ClaimChip({ k }: { k: 'a' | 'r' | 'n' }) {
  const t = useT();
  return <span className={`bx-claim-k k-${k}`} title={t(CLAIM_HELP[k])}>{t(CLAIM_LABEL[k])}</span>;
}

/** Free recall: write first, then compare against the key points and mark what you had. */
function RecallStep({ step, onDone, onBack }: { step: Extract<Step, { k: 'recall' }>; onDone: (firstTry: boolean) => void; onBack?: () => void }) {
  const t = useT();
  const [text, setText] = useState('');
  const [shown, setShown] = useState(false);
  const [had, setHad] = useState<boolean[]>(() => step.keys.map(() => false));
  const n = had.filter(Boolean).length;
  return (
    <>
      <div className="panel bx-card">
        <Markdown text={t(step.md)} />
        <textarea className="input bx-recall" rows={5} value={text} disabled={shown} onChange={(e) => setText(e.target.value)} placeholder={t(L('Key ideas, examples, numbers…', 'Ana fikirler, örnekler, sayılar…'))} aria-label={t(L('Your free recall', 'Serbest hatırlaman'))} />
        {shown && (
          <div className="bx-recall-keys">
            <div className="small muted">{t(L('Tick each point you had (in any words):', 'Hatırladığın her noktayı işaretle (kendi kelimelerinle de olur):'))}</div>
            {step.keys.map((k, j) => (
              <label key={j} className="bx-recall-key">
                <input type="checkbox" checked={had[j]} onChange={() => setHad((h) => h.map((x, i) => (i === j ? !x : x)))} />
                <span>{t(k)}</span>
              </label>
            ))}
            <div className="small mono">{n} / {step.keys.length}</div>
          </div>
        )}
      </div>
      <div className="bx-nav">
        {onBack ? <button className="btn ghost" onClick={onBack}><ArrowLeft size={16} />{t(L('Back', 'Geri'))}</button> : <span />}
        {!shown
          ? <button className="btn primary bx-next" onClick={() => setShown(true)}>{t(L('Compare', 'Karşılaştır'))}<ChevronRight size={16} /></button>
          : <button className="btn primary bx-next" onClick={() => onDone(n * 2 >= step.keys.length)}>{t(L('Continue', 'Devam'))}<ChevronRight size={16} /></button>}
      </div>
    </>
  );
}

function StepView({ step, onDone, onBack }: { step: Step; onDone: (firstTry: boolean) => void; onBack?: () => void }) {
  if (step.k === 'recall') return <RecallStep step={step} onDone={onDone} onBack={onBack} />;
  return <StepViewInner step={step} onDone={onDone} onBack={onBack} />;
}

function StepViewInner({ step, onDone, onBack }: { step: Step; onDone: (firstTry: boolean) => void; onBack?: () => void }) {
  // a two-dice total question ("Total of **8**?"): a wrong answer opens the 6 × 6 table
  const diceTotal = step.k === 'num' && Math.abs(step.value * 36 - Math.round(step.value * 36)) < 1e-9 ? (() => { const m = /Total of \*\*(\d+)\*\*/.exec(step.md.en); return m && +m[1] >= 2 && +m[1] <= 12 ? +m[1] : null; })() : null;
  const t = useT();
  const [tries, setTries] = useState(0);
  const [solved, setSolved] = useState<null | boolean>(null); // true = right, false = revealed
  const [picked, setPicked] = useState<number | null>(null);
  const [typed, setTyped] = useState('');
  const isQ = step.k === 'ask' || step.k === 'num';
  const ex = explainStep(step);

  const submit = (ok: boolean) => {
    if (ok) setSolved(true);
    else if (tries >= 1) setSolved(false);
    setTries((n) => n + 1);
  };

  return (
    <>
      <div className={`panel bx-card ${step.k === 'try' ? 'bx-two' : ''}`}>
        <div className="bx-text"><Markdown text={t(step.md)} /></div>
        {step.k === 'try' && <div className="bx-play"><WidgetView w={step.w} /></div>}
        {step.k === 'claims' && (
          <ul className="bx-claims">
            {step.claims.map((c, j) => <li key={j}><ClaimChip k={c.k} /><div><Markdown text={t(c.md)} /></div></li>)}
          </ul>
        )}
        {step.k === 'mem' && (
          <div className="bx-mem">
            {step.hooks.map((h, j) => (
              <div key={j} className="bx-hook">
                <div className="bx-hook-m"><Brain size={14} /> {t(METHODS[h.m].name)}<span className="muted"> — {t(METHODS[h.m].how)}</span></div>
                <Markdown text={t(h.md)} />
              </div>
            ))}
            <p className="small muted">{t(L('These ideas are also in your memory cards (Course → Memory cards), which come back just before you would forget them.', 'Bu fikirler hafıza kartlarında da var (Kurs → Hafıza kartları); tam unutmak üzereyken tekrar karşına çıkarlar.'))}</p>
          </div>
        )}
        {step.k === 'ask' && (
          <div className="bx-choices">
            {step.choices.map((c, j) => {
              const cls = solved !== null && j === step.correct ? 'right' : picked === j && solved === null ? 'wrong' : picked === j && solved === false ? 'wrong' : '';
              return (
                <button key={j} className={`bx-choice ${cls}`} disabled={solved !== null} onClick={() => { setPicked(j); submit(j === step.correct); }}>
                  <Markdown text={typeof c === 'string' ? c : t(c)} />
                </button>
              );
            })}
          </div>
        )}
        {step.k === 'num' && (
          <form className="bx-num" onSubmit={(e) => { e.preventDefault(); if (typed.trim() && solved === null) submit(checkNum(step, typed)); }}>
            <input className="input" inputMode="decimal" value={typed} disabled={solved !== null} placeholder={t(L('e.g. 1/4, 0.25 or 25%', 'örn. 1/4, 0.25 veya %25'))} onChange={(e) => setTyped(e.target.value)} autoFocus />
            <button className="btn primary" disabled={!typed.trim() || solved !== null}>{t(L('Check', 'Kontrol et'))}</button>
          </form>
        )}
      </div>

      {(step.k === 'say' || step.k === 'mem' || step.k === 'claims') && (
        <div className="row wrap gap-s">
          <AIButton label={L('Explain the intuition', 'Sezgiyi açıkla')} context={`Lesson step:\n${t(step.md)}${step.k === 'claims' ? '\n' + step.claims.map((c) => '- ' + t(c.md)).join('\n') : ''}`} suggestions={[t(L('Explain this in plain words with an everyday example', 'Bunu günlük bir örnekle sade dille anlat'))]} />
          <AIButton label={L('Find a memory hook', 'Hafıza tekniği bul')} context={`Lesson step:\n${t(step.md)}${step.k === 'claims' ? '\n' + step.claims.map((c) => '- ' + t(c.md)).join('\n') : ''}`} suggestions={[t(L('Give me one vivid image, story or rhyme to remember this', 'Bunu hatırlamak için tek bir canlı imge, hikâye ya da kafiye ver'))]} />
        </div>
      )}
      {isQ && tries > 0 && solved === null && (
        <div className="panel bx-fb hint"><Lightbulb size={16} /><div><strong>{t(L('Not quite — a hint:', 'Tam değil, bir ipucu:'))}</strong> <Markdown text={t(ex?.hint ?? step.hint)} />{step.k === 'num' && <YourFraction step={step} typed={typed} />}{diceTotal != null && <DiceGrid id={`course:${diceTotal}`} total={diceTotal} given={typed.trim()} />}</div></div>
      )}
      {isQ && solved !== null && (
        <div className={`panel bx-fb ${solved ? 'ok' : 'bad'}`}>
          <div><strong>{solved ? t(L('Correct!', 'Doğru!')) : t(L('Here is the answer:', 'Cevap şu:'))}</strong> <Markdown text={t(step.why)} />{!solved && step.k === 'num' && <YourFraction step={step} typed={typed} reveal />}{!solved && diceTotal != null && <DiceGrid id={`course:${diceTotal}`} total={diceTotal} given={typed.trim()} />}</div>
        </div>
      )}
      {isQ && solved !== null && ex && (
        <div className="panel bx-ex">
          <div className="bx-ex-h">{t(L('Step by step', 'Adım adım'))}</div>
          <Markdown text={t(ex.steps)} />
          {ex.trap && <div className="bx-ex-trap"><strong>{t(L('Common mistake:', 'Sık yapılan hata:'))}</strong> <Markdown text={t(ex.trap)} /></div>}
        </div>
      )}

      <div className="bx-nav">
        {onBack ? <button className="btn ghost" onClick={onBack}><ArrowLeft size={16} />{t(L('Back', 'Geri'))}</button> : <span />}
        {(!isQ || solved !== null) && (
          <button className="btn primary bx-next" onClick={() => onDone(tries === 1 && solved === true)} autoFocus={isQ}>
            {t(L('Continue', 'Devam'))}<ChevronRight size={16} />
          </button>
        )}
      </div>
    </>
  );
}

/** Wrong numeric answer, shown over the question's own denominator: "You typed 0.1667 ≈ 6/36". */
function YourFraction({ step, typed, reveal }: { step: Extract<Step, { k: 'num' }>; typed: string; reveal?: boolean }) {
  const t = useT();
  const f = answerAsFraction(step, typed);
  if (!f) return null;
  const want = Math.round(step.value * f.d);
  return <div className="small mt">{reveal
    ? t(Lf('You typed {0} ≈ {1}/{2}; the answer is {3}/{2}.', 'Yazdığın {0} ≈ {1}/{2}; doğru cevap {3}/{2}.', typed.trim(), f.k, f.d, want))
    : t(Lf('You typed {0} ≈ {1}/{2} — out of {2}, count again.', 'Yazdığın {0} ≈ {1}/{2}; {2} içinden tekrar say.', typed.trim(), f.k, f.d))}</div>;
}

// ------------------------------------------------------------------ hands-on widgets (simulated randomness)
const rnd = (n: number) => Math.floor(Math.random() * n);
const DIE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

function WidgetView({ w }: { w: Widget }) {
  switch (w) {
    case 'coin': return <Coin />;
    case 'die': return <Die />;
    case 'twodice': return <TwoDice />;
    case 'deck': return <Deck />;
    case 'urn': return <Urn />;
    case 'lln': return <Lln />;
  }
}

function Coin() {
  const t = useT();
  const [last, setLast] = useState<null | 0 | 1>(null);
  const [n, setN] = useState([0, 0]);
  const flip = (k: number) => { let h = 0; let r: 0 | 1 = 0; for (let j = 0; j < k; j++) { r = rnd(2) as 0 | 1; h += r; } setLast(r); setN(([a, b]) => [a + h, b + k - h]); };
  const tot = n[0] + n[1];
  return (
    <div className="bx-w">
      <div className={`bx-coin ${last === null ? '' : last ? 'h' : 't'}`}>{last === null ? '?' : last ? t(L('HEADS', 'TURA')) : t(L('TAILS', 'YAZI'))}</div>
      <div className="bx-row-btns"><button className="btn" onClick={() => flip(1)}>{t(L('Flip', 'At'))}</button><button className="btn ghost" onClick={() => flip(10)}>×10</button><button className="btn ghost" onClick={() => { setN([0, 0]); setLast(null); }}><RotateCcw size={14} /></button></div>
      {tot > 0 && <div className="small mono">{t(L('Heads', 'Tura'))} {n[0]} · {t(L('Tails', 'Yazı'))} {n[1]} · {t(L('heads share', 'tura oranı'))} {((100 * n[0]) / tot).toFixed(0)}%</div>}
    </div>
  );
}

function Die() {
  const t = useT();
  const [last, setLast] = useState<number | null>(null);
  const [c, setC] = useState([0, 0, 0, 0, 0, 0]);
  const roll = (k: number) => { const nc = [...c]; let r = 0; for (let j = 0; j < k; j++) { r = rnd(6); nc[r]++; } setLast(r); setC(nc); };
  const tot = c.reduce((a, b) => a + b, 0);
  const mx = Math.max(1, ...c);
  return (
    <div className="bx-w">
      <div className="bx-die">{last === null ? '🎲' : DIE[last]}</div>
      <div className="bx-row-btns"><button className="btn" onClick={() => roll(1)}>{t(L('Roll', 'At'))}</button><button className="btn ghost" onClick={() => roll(60)}>×60</button><button className="btn ghost" onClick={() => { setC([0, 0, 0, 0, 0, 0]); setLast(null); }}><RotateCcw size={14} /></button></div>
      {tot > 0 && <div className="bx-bars">{c.map((v, j) => <div key={j} className="bx-barc"><div className="bx-barv" style={{ height: `${(100 * v) / mx}%` }} /><span>{j + 1}</span><span className="mono">{v}</span></div>)}</div>}
    </div>
  );
}

function TwoDice() {
  const t = useT();
  const [sum, setSum] = useState(7);
  const [hit, setHit] = useState<[number, number] | null>(null);
  const ways = useMemo(() => 6 - Math.abs(sum - 7), [sum]);
  return (
    <div className="bx-w">
      <div className="bx-sums">{Array.from({ length: 11 }, (_, j) => j + 2).map((s) => <button key={s} className={s === sum ? 'on' : ''} onClick={() => setSum(s)}>{s}</button>)}</div>
      <div className="bx-grid" role="grid">
        <span />{[1, 2, 3, 4, 5, 6].map((b) => <span key={b} className="bx-gh">{b}</span>)}
        {[1, 2, 3, 4, 5, 6].map((a) => [<span key={`h${a}`} className="bx-gh">{a}</span>, ...[1, 2, 3, 4, 5, 6].map((b) => <span key={`${a}${b}`} className={`bx-cell ${a + b === sum ? 'on' : ''} ${hit && hit[0] === a && hit[1] === b ? 'hit' : ''}`}>{a + b}</span>)])}
      </div>
      <div className="small"><strong>{t(Lf('Total {0}: {1} of 36 squares = {1}/36', 'Toplam {0}: 36 karenin {1} tanesi = {1}/36', sum, ways))}</strong></div>
      <div className="bx-row-btns"><button className="btn" onClick={() => setHit([rnd(6) + 1, rnd(6) + 1])}>{t(L('Roll two dice', 'İki zar at'))}</button>
        {hit && <span className="mono">{DIE[hit[0] - 1]} {DIE[hit[1] - 1]} = {hit[0] + hit[1]} {hit[0] + hit[1] === sum ? '✓' : ''}</span>}</div>
    </div>
  );
}

function Deck() {
  const t = useT();
  const [card, setCard] = useState<number | null>(null);
  const [k, setK] = useState({ n: 0, ace: 0, heart: 0 });
  const draw = () => { const c = rnd(52); setCard(c); setK((p) => ({ n: p.n + 1, ace: p.ace + (c % 13 === 0 ? 1 : 0), heart: p.heart + (Math.floor(c / 13) === 1 ? 1 : 0) })); };
  const suit = card === null ? 0 : Math.floor(card / 13);
  return (
    <div className="bx-w">
      <div className={`bx-card-face ${suit === 1 || suit === 2 ? 'red' : ''}`}>{card === null ? '🂠' : `${RANKS[card % 13]}${SUITS[suit]}`}</div>
      <div className="bx-row-btns"><button className="btn" onClick={draw}>{t(L('Draw a card', 'Kart çek'))}</button></div>
      {k.n > 0 && <div className="small mono">{t(Lf('{0} draws · aces {1} · hearts {2}', '{0} çekiliş · as {1} · kupa {2}', k.n, k.ace, k.heart))}</div>}
    </div>
  );
}

function Urn() {
  const t = useT();
  const [bag, setBag] = useState(['r', 'r', 'r', 'b', 'b']);
  const [out, setOut] = useState<string[]>([]);
  const draw = () => { if (!bag.length) return; const j = rnd(bag.length); setOut([...out, bag[j]]); setBag(bag.filter((_, x) => x !== j)); };
  const ball = (c: string, key: string | number) => <span key={key} className={`bx-ball ${c}`} />;
  const reds = bag.filter((c) => c === 'r').length;
  return (
    <div className="bx-w">
      <div className="small muted">{t(L('In the bag', 'Torbada'))}</div>
      <div className="bx-balls">{bag.map(ball)}</div>
      {bag.length > 0 && <div className="small mono">{t(Lf('P(next is red) = {0}/{1}', 'P(sıradaki kırmızı) = {0}/{1}', reds, bag.length))}</div>}
      {out.length > 0 && <><div className="small muted">{t(L('Drawn', 'Çekilenler'))}</div><div className="bx-balls">{out.map(ball)}</div></>}
      <div className="bx-row-btns"><button className="btn" disabled={!bag.length} onClick={draw}>{t(L('Draw a ball', 'Top çek'))}</button><button className="btn ghost" onClick={() => { setBag(['r', 'r', 'r', 'b', 'b']); setOut([]); }}><RotateCcw size={14} /></button></div>
    </div>
  );
}

function Lln() {
  const t = useT();
  const lang = useLang();
  const [pts, setPts] = useState<number[]>([]); // running share of heads after each flip
  const [h, setH] = useState(0);
  const add = (k: number) => { let hh = h; const np = [...pts]; for (let j = 0; j < k; j++) { hh += rnd(2); np.push(hh / (np.length + 1)); } setH(hh); setPts(np); };
  const W = 300, Hh = 120, n = pts.length;
  const step = Math.max(1, Math.floor(n / 300));
  const path = pts.filter((_, j) => j % step === 0 || j === n - 1).map((p, j, arr) => `${j ? 'L' : 'M'}${((j / Math.max(1, arr.length - 1)) * W).toFixed(1)},${((1 - p) * Hh).toFixed(1)}`).join('');
  return (
    <div className="bx-w">
      <svg viewBox={`0 0 ${W} ${Hh}`} className="bx-lln" preserveAspectRatio="none">
        <line x1={0} x2={W} y1={Hh / 2} y2={Hh / 2} className="mid" />
        {n > 1 && <path d={path} />}
      </svg>
      <div className="small mono">{n ? `${n.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')} ${t(L('flips', 'atış'))} · ${t(L('heads', 'tura'))} ${((100 * h) / n).toFixed(1)}%` : t(L('The dashed line is 50%.', 'Kesikli çizgi %50.'))}</div>
      <div className="bx-row-btns"><button className="btn" onClick={() => add(10)}>+10</button><button className="btn" onClick={() => add(100)}>+100</button><button className="btn" onClick={() => add(1000)}>+1000</button><button className="btn ghost" onClick={() => { setPts([]); setH(0); }}><RotateCcw size={14} /></button></div>
    </div>
  );
}

// ------------------------------------------------------------------ course tabs + memory cards (spaced repetition)
type MemState = Record<string, { box: number; due: number; reps: number; first?: number }>;
const DAY = 86400000;
export const dueCount = (m: MemState | undefined, deck: MemCard[] = CARDS) => { const now = Date.now(); return deck.filter((c) => m?.[c.id] && m[c.id].due <= now).length; };

function CourseTabs({ go, active, dueCount: n }: { go: ScreenProps['go']; active: string; dueCount: number }) {
  const t = useT();
  return (
    <div className="seg bx-tabs" role="tablist">
      {COURSES.map((c) => (
        <button key={c.id} role="tab" aria-selected={c.id === active} className={c.id === active ? 'on' : ''} onClick={() => go('basics', c.id === 'prob' ? undefined : c.id)}>{t(c.title)}</button>
      ))}
      <button role="tab" aria-selected={active === 'cards'} className={active === 'cards' ? 'on' : ''} onClick={() => go('basics', 'cards')}>
        <Brain size={14} /> {t(L('Memory cards', 'Hafıza kartları'))}{n > 0 && <span className="bx-badge">{n}</span>}
      </button>
    </div>
  );
}

const lessonTitle = (id: string) => { for (const c of COURSES) { const l = c.lessons.find((x) => x.id === id); if (l) return l.title; } return L('', ''); };

export function buildQueue(m: MemState | undefined, course: Record<string, Prog> | undefined, cram: boolean, deck: MemCard[] = CARDS): MemCard[] {
  const CARDS = deck;
  if (cram) return [...CARDS];
  const now = Date.now();
  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
  const due = CARDS.filter((c) => m?.[c.id] && m[c.id].due <= now).sort((a, b) => m![a.id].due - m![b.id].due);
  const newToday = CARDS.filter((c) => (m?.[c.id]?.first ?? 0) >= startOfDay.getTime()).length;
  // new cards: lessons you have finished first, then the rest in course order; 10 new a day
  const fresh = CARDS.filter((c) => !m?.[c.id]).sort((a, b) => Number(!course?.[a.lesson]?.done) - Number(!course?.[b.lesson]?.done));
  return [...due, ...fresh.slice(0, Math.max(0, 10 - newToday))];
}

export function MemoryCards({ onDone, limit, deck = CARDS, titleOf = lessonTitle, title }: { onDone?: () => void; limit?: number; deck?: MemCard[]; titleOf?: (lessonId: string) => L; title?: L } = {}) {
  const CARDS = deck;
  const t = useT();
  const lang = useLang();
  const mem = useAppState((s) => s.memCards);
  const course = useAppState((s) => s.course);
  const [cram, setCram] = useState(false);
  const [queue, setQueue] = useState<MemCard[]>(() => { const q = buildQueue(mem, course, false, deck); return limit ? q.slice(0, limit) : q; });
  const [flipped, setFlipped] = useState(false);
  const [doneN, setDoneN] = useState(0);
  const card = queue[0];
  const learned = CARDS.filter((c) => (mem?.[c.id]?.box ?? 0) >= 3).length;
  const seen = CARDS.filter((c) => mem?.[c.id]).length;

  /** the schedule a grade would give this card — the same rule `rate` saves, so the buttons show the real next due */
  const plan = (grade: 0 | 1 | 2 | 3, now = Date.now()) => {
    const cur = card ? mem?.[card.id] : undefined;
    const box = grade === 0 ? 0 : grade === 1 ? Math.max(1, cur?.box ?? 1) : Math.min(5, (cur?.box ?? 0) + grade - 1);
    const days = grade === 0 ? 0 : Math.max(1, grade === 1 ? Math.ceil(BOX_DAYS[box] / 2) : BOX_DAYS[box]);
    return { box, days, due: grade === 0 ? now + 60000 : now + days * DAY };
  };
  const rated = useRef<string | null>(null);
  const rate = (grade: 0 | 1 | 2 | 3) => {
    if (!card) return;
    // one grade per showing: a double tap must not write two reviews
    const key = `${card.id}:${doneN}`;
    if (rated.current === key) return;
    rated.current = key;
    const now = Date.now();
    const cur = mem?.[card.id];
    const { box, due } = plan(grade, now);
    setState((s) => { s.memCards = { ...(s.memCards ?? {}), [card.id]: { box, due, reps: (cur?.reps ?? 0) + 1, first: cur?.first ?? now } }; });
    setFlipped(false);
    setDoneN((n) => n + 1);
    setQueue((q) => (grade === 0 ? [...q.slice(1), q[0]] : q.slice(1)));
  };

  const inDays = (d: number) => (lang === 'tr' ? `${d} gün sonra` : d === 1 ? 'in 1 day' : `in ${d} days`);
  const nextDue = CARDS.map((c) => mem?.[c.id]?.due ?? 0).filter((d) => d > Date.now()).sort((a, b) => a - b)[0];
  const hook = card ? HOOKS[card.lesson]?.[0] : undefined;

  return (
    <>
      <header className="bx-head">
        <h1>{t(title ?? L('Memory cards', 'Hafıza kartları'))}</h1>
        <p className="muted">{t(L('Active recall with spaced repetition: try to answer from memory, then grade yourself. Cards you know come back after longer and longer gaps (1, 3, 7, 16, 35 days); the ones you miss come back today.', 'Aralıklı tekrarla aktif hatırlama: önce cevabı hafızandan bulmaya çalış, sonra kendine not ver. Bildiğin kartlar giderek uzayan aralıklarla geri gelir (1, 3, 7, 16, 35 gün); bilemediklerin bugün tekrar gelir.'))}</p>
        <div className="small muted mono">{t(Lf('{0} cards · seen {1} · well learned {2}', '{0} kart · görülen {1} · iyi öğrenilen {2}', CARDS.length, seen, learned))}</div>
      </header>
      {card ? (
        <>
          <div className="small muted">{t(Lf('Card {0} / {1}', 'Kart {0} / {1}', doneN + 1, doneN + queue.length))} · {queue.length} {t(L('left in this session', 'kart kaldı'))}{cram ? ` · ${t(L('review all', 'hepsini çalış'))}` : ''}</div>
          <div className="panel bx-card bx-flash">
            <div className="bx-flash-tag small muted">{t(titleOf(card.lesson))}</div>
            <div className="bx-flash-q"><Markdown text={t(card.front)} /></div>
            {flipped ? (
              <>
                <div className="bx-flash-a"><Markdown text={t(card.back)} /></div>
                <AIButton label={L('Make it easier to remember', 'Hatırlamayı kolaylaştır')} context={`Flash card.\nFront: ${t(card.front)}\nBack: ${t(card.back)}${hook ? `\nCurrent memory hook: ${t(hook.md)}` : ''}`} suggestions={[t(L('Give me a better memory hook for this card', 'Bu kart için daha iyi bir hafıza kancası ver'))]} />
                {hook && (
                  <div className="bx-hook">
                    <div className="bx-hook-m"><Brain size={14} /> {t(METHODS[hook.m].name)}</div>
                    <Markdown text={t(hook.md)} />
                  </div>
                )}
              </>
            ) : (
              <button className="btn primary bx-next" onClick={() => setFlipped(true)}>{t(L('Show answer', 'Cevabı göster'))}</button>
            )}
          </div>
          {flipped && (
            <div className="bx-grades">
              <button className="btn" onClick={() => rate(0)}><span>{t(L('Again', 'Tekrar'))}</span><small>{t(L('today', 'bugün'))}</small></button>
              <button className="btn" onClick={() => rate(1)}><span>{t(L('Hard', 'Zor'))}</span><small>{inDays(plan(1).days)}</small></button>
              <button className="btn" onClick={() => rate(2)}><span>{t(L('Good', 'İyi'))}</span><small>{inDays(plan(2).days)}</small></button>
              <button className="btn" onClick={() => rate(3)}><span>{t(L('Easy', 'Kolay'))}</span><small>{inDays(plan(3).days)}</small></button>
            </div>
          )}
        </>
      ) : (
        <div className="panel bx-card bx-end">
          <Check size={34} strokeWidth={3} className="bx-ok-icon" />
          <h2>{doneN ? t(L('Done for today', 'Bugünlük bitti')) : t(L('Nothing due right now', 'Şu an tekrar edilecek kart yok'))}</h2>
          <p className="small muted">{nextDue ? t(Lf('Next card due: {0}', 'Sıradaki kart: {0}', new Date(nextDue).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))) : ''}</p>
          <div className="bx-actions">
            {onDone && <button className="btn primary" onClick={onDone}>{t(L('Next step', 'Sonraki adım'))} →</button>}
            <button className="btn" onClick={() => { setCram(true); setQueue(buildQueue(mem, course, true, deck)); setDoneN(0); }}><RotateCcw size={15} />{t(L('Review all cards anyway', 'Yine de tüm kartları çalış'))}</button>
          </div>
        </div>
      )}
    </>
  );
}


// ------------------------------------------------------------------ card hub: Today · Decks · My cards · History
type UC = NonNullable<ReturnType<typeof getUserCards>>[number];
function getUserCards(s: { userCards?: { id: string; front: string; back: string; lesson: string; createdAt: number; mistakeId?: string; source?: 'user' | 'ai' }[] }) { return s.userCards; }
/** user cards as a deck (same schedule store as the built-in cards) */
export const userDeck = (u: UC[] | undefined): MemCard[] => (u ?? []).map((c) => ({ id: c.id, lesson: c.lesson, front: L(c.front, c.front), back: L(c.back, c.back) }));
const userTitle = (lesson: string): L => {
  if (lesson.startsWith('gamble:')) { const d = TOPIC_BY_ID[lesson.slice(7) as GTopic]; return d ? L(d.en, d.tr) : L(lesson, lesson); }
  return lessonTitle(lesson);
};
const titleAny = (lesson: string): L => (lesson.startsWith('gamble:') ? userTitle(lesson) : lessonTitle(lesson).en ? lessonTitle(lesson) : L(lesson, lesson));

function CardsHub({ go, view }: { go: ScreenProps['go']; view: string }) {
  const t = useT();
  const lang = useLang();
  const mem = useAppState((s) => s.memCards);
  const users = useAppState((s) => s.userCards);
  const [deck, setDeck] = useState<null | 'course' | 'mine' | 'casino' | 'arith'>(null);
  const [edit, setEdit] = useState<null | { id: string; front: string; back: string }>(null);
  const mine = userDeck(users);
  // Gambling Math Lab also has a casino-numbers deck and an arithmetic-methods deck (26 Dec 2026)
  const extra: [('casino' | 'arith'), L, MemCard[]][] = IS_GAMBLE_APP ? [['casino', L('Casino numbers', 'Casino sayıları'), CASINO_CARDS], ['arith', L('Arithmetic methods', 'Aritmetik yöntemleri'), ARITH_CARDS]] : [];
  const all = [...CARDS, ...extra.flatMap((x) => x[2]), ...mine];
  const deckOf = (k: string): MemCard[] => (k === 'course' ? CARDS : k === 'mine' ? mine : extra.find((x) => x[0] === k)?.[2] ?? []);
  const deckName = (k: string): L => (k === 'course' ? L('Course deck', 'Kurs destesi') : k === 'mine' ? L('My cards', 'Kartlarım') : extra.find((x) => x[0] === k)?.[1] ?? L(k, k));
  const tabs: [string, L][] = [['today', L('Today', 'Bugün')], ['decks', L('Decks', 'Desteler')], ['mine', L('My cards', 'Kartlarım')], ['history', L('History', 'Geçmiş')]];
  const when = (d?: number) => (d ? new Date(d).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short' }) : '—');
  return (
    <>
      <div className="seg" role="tablist">
        {tabs.map(([k, lb]) => <button key={k} role="tab" aria-selected={view === k} className={view === k ? 'on' : ''} onClick={() => { setDeck(null); go('basics', k === 'today' ? 'cards' : `cards/${k}`); }}>{t(lb)}</button>)}
      </div>
      {view === 'today' && <MemoryCards key="all" deck={all} titleOf={titleAny} />}
      {view === 'decks' && (deck ? (
        <>
          <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setDeck(null)}><ArrowLeft size={15} />{t(L('All decks', 'Tüm desteler'))}</button>
          <MemoryCards key={deck} deck={deckOf(deck)} titleOf={titleAny} title={deckName(deck)} />
        </>
      ) : (
        <div className="bx-list">
          {([['course', L('Course deck', 'Kurs destesi'), CARDS], ...extra, ['mine', L('My cards', 'Kartlarım'), mine]] as [string, L, MemCard[]][]).map(([k, lb, d]) => (
            <button key={k} className="bx-row" disabled={!d.length} onClick={() => setDeck(k as 'course' | 'mine' | 'casino' | 'arith')}>
              <span className="bx-n"><Brain size={14} /></span>
              <span className="bx-body"><span className="bx-t">{t(lb)}</span><span className="bx-g">{d.length} {t(L('cards', 'kart'))}</span></span>
              <span className="bx-meta mono">{dueCount(mem, d as MemCard[])} {t(L('due', 'vadeli'))}</span>
            </button>
          ))}
        </div>
      ))}
      {view === 'mine' && (
        !users?.length ? <div className="empty small muted">{t(L('No cards of your own yet. Use “Add to cards” under a wrong answer.', 'Henüz kendi kartın yok. Yanlış bir cevabın altındaki “Karta ekle”yi kullan.'))}</div> : (
          <div className="col" style={{ gap: 8 }}>
            {users.map((c) => (
              <div key={c.id} className="panel tight col" style={{ gap: 6 }}>
                <div className="small muted">{t(userTitle(c.lesson))} · {when(c.createdAt)} · {t(L('next', 'sıradaki'))}: {when(mem?.[c.id]?.due)}</div>
                {edit?.id === c.id ? (
                  <>
                    <textarea className="input" rows={2} value={edit.front} onChange={(e) => setEdit({ ...edit, front: e.target.value })} aria-label={t(L('Front', 'Ön yüz'))} />
                    <textarea className="input" rows={3} value={edit.back} onChange={(e) => setEdit({ ...edit, back: e.target.value })} aria-label={t(L('Back', 'Arka yüz'))} />
                    <div className="row gap-s">
                      <button className="btn sm" onClick={() => setEdit(null)}>{t(L('Cancel', 'Vazgeç'))}</button>
                      <button className="btn sm primary" disabled={!edit.front.trim() || !edit.back.trim()} onClick={() => { setState((s) => { const x = s.userCards?.find((u) => u.id === edit.id); if (x) { x.front = edit.front.trim(); x.back = edit.back.trim(); } }, { durable: true }); setEdit(null); }}>{t(L('Save', 'Kaydet'))}</button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="md-q"><Markdown text={c.front} /></div>
                    <div className="small"><Markdown text={c.back} /></div>
                    <div className="row gap-s wrap">
                      <button className="btn sm" onClick={() => setEdit({ id: c.id, front: c.front, back: c.back })}>{t(L('Edit', 'Düzenle'))}</button>
                      {c.mistakeId && <button className="btn sm ghost" onClick={() => go('mistakes')}>{t(L('Open the mistake', 'Hatayı aç'))}</button>}
                      <button className="btn sm ghost" onClick={() => { if (confirm(t(L('Delete this card and its schedule?', 'Bu kart ve tekrar takvimi silinsin mi?')))) setState((s) => { s.userCards = (s.userCards ?? []).filter((u) => u.id !== c.id); if (s.memCards) delete s.memCards[c.id]; }, { durable: true }); }}>{t(L('Delete', 'Sil'))}</button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        ))}
      {view === 'history' && (
        <div className="bk-table-wrap">
          <table className="t" style={{ width: '100%' }}>
            <thead><tr><th>{t(L('Card', 'Kart'))}</th><th style={{ textAlign: 'right' }}>{t(L('Reviews', 'Tekrar'))}</th><th style={{ textAlign: 'right' }}>{t(L('Step', 'Basamak'))}</th><th>{t(L('First seen', 'İlk görülme'))}</th><th>{t(L('Next due', 'Sıradaki vade'))}</th></tr></thead>
            <tbody>
              {all.filter((c) => mem?.[c.id]).sort((a, b) => (mem![a.id].due) - (mem![b.id].due)).map((c) => (
                <tr key={c.id}><td><MathText text={t(c.front)} /></td><td style={{ textAlign: 'right' }}>{mem![c.id].reps}</td><td style={{ textAlign: 'right' }}>{mem![c.id].box}</td><td>{when(mem![c.id].first)}</td><td>{when(mem![c.id].due)}</td></tr>
              ))}
            </tbody>
          </table>
          {!all.some((c) => mem?.[c.id]) && <div className="empty small muted">{t(L('No reviews yet.', 'Henüz tekrar yok.'))}</div>}
        </div>
      )}
    </>
  );
}
