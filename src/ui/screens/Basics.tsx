/**
 * Courses ("Probability from scratch", "Combinatorics for gambling"): course map + a step-by-step lesson player. One idea per screen,
 * one question after each idea; a hint after the first wrong answer, the answer after the second.
 * Progress lives in AppState.course so it is exported, synced and survives updates.
 */
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Lightbulb, RotateCcw } from 'lucide-react';
import { L, Lf } from '../../i18n/core';
import { useLang, useT } from '../../i18n';
import { setState, useAppState } from '../../core/store';
import { Markdown } from '../components/Markdown';
import { checkNum, type CLesson, type Step, type Widget } from '../../data/course/probability';
import { COURSES, courseById } from '../../data/course';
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
  const COURSE = def.lessons;
  const [open, setOpen] = useState<number | null>(null);
  const done = COURSE.filter((l) => course?.[l.id]?.done).length;
  const next = nextLesson(course, COURSE);

  if (open !== null) return <Player key={COURSE[open].id} lessons={COURSE} index={open} onExit={() => setOpen(null)} onNext={() => setOpen(open + 1 < COURSE.length ? open + 1 : null)} />;

  return (
    <div className="col fade-in basics">
      <div className="seg" role="tablist">
        {COURSES.map((c) => (
          <button key={c.id} role="tab" aria-selected={c.id === def.id} className={c.id === def.id ? 'on' : ''} onClick={() => go('basics', c.id === 'prob' ? undefined : c.id)}>{t(c.title)}</button>
        ))}
      </div>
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
                <span className="bx-g">{t(l.goal)}</span>
              </span>
              <span className="bx-meta mono">{p?.done ? `${p.right}/${p.asked}` : p?.step ? `${Math.min(p.step, n)}/${n}` : ''}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Player({ lessons: COURSE, index, onExit, onNext }: { lessons: CLesson[]; index: number; onExit: () => void; onNext: () => void }) {
  const t = useT();
  const lesson = COURSE[index];
  const saved = useAppState((s) => s.course?.[lesson.id]);
  const [i, setI] = useState(() => (saved && !saved.done ? Math.min(saved.step, lesson.steps.length - 1) : 0));
  const [score, setScore] = useState(() => (saved && !saved.done ? { right: saved.right, asked: saved.asked } : { right: 0, asked: 0 }));
  const [finished, setFinished] = useState(false);
  const step = lesson.steps[i];
  const total = lesson.steps.length;

  useEffect(() => { window.scrollTo({ top: 0 }); }, [i, finished]);

  const advance = (s = score) => {
    if (i + 1 >= total) { save(lesson.id, { step: total, done: true, right: s.right, asked: s.asked }); setFinished(true); }
    else { save(lesson.id, { step: i + 1, right: s.right, asked: s.asked }); setI(i + 1); }
  };

  return (
    <div className="col fade-in basics bx-player">
      <div className="bx-top">
        <button className="btn sm ghost" onClick={onExit} aria-label={t(L('Back to lessons', 'Derslere dön'))}><ArrowLeft size={16} /></button>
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
        </div>
      ) : (
        <StepView key={`${lesson.id}-${i}`} step={step}
          onDone={(firstTry) => {
            if (step.k === 'ask' || step.k === 'num') { const s = { right: score.right + (firstTry ? 1 : 0), asked: score.asked + 1 }; setScore(s); advance(s); } else advance();
          }}
          onBack={i > 0 ? () => setI(i - 1) : undefined} />
      )}
    </div>
  );
}

function StepView({ step, onDone, onBack }: { step: Step; onDone: (firstTry: boolean) => void; onBack?: () => void }) {
  const t = useT();
  const [tries, setTries] = useState(0);
  const [solved, setSolved] = useState<null | boolean>(null); // true = right, false = revealed
  const [picked, setPicked] = useState<number | null>(null);
  const [typed, setTyped] = useState('');
  const isQ = step.k === 'ask' || step.k === 'num';

  const submit = (ok: boolean) => {
    if (ok) setSolved(true);
    else if (tries >= 1) setSolved(false);
    setTries((n) => n + 1);
  };

  return (
    <>
      <div className="panel bx-card">
        <Markdown text={t(step.md)} />
        {step.k === 'try' && <WidgetView w={step.w} />}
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
            <input className="input" inputMode="decimal" value={typed} disabled={solved !== null} placeholder={t(L('e.g. 1/4, 0.25 or 25%', 'örn. 1/4, 0,25 veya %25'))} onChange={(e) => setTyped(e.target.value)} autoFocus />
            <button className="btn primary" disabled={!typed.trim() || solved !== null}>{t(L('Check', 'Kontrol et'))}</button>
          </form>
        )}
      </div>

      {isQ && tries > 0 && solved === null && (
        <div className="panel bx-fb hint"><Lightbulb size={16} /><div><strong>{t(L('Not quite — a hint:', 'Tam değil, bir ipucu:'))}</strong> <Markdown text={t(step.hint)} /></div></div>
      )}
      {isQ && solved !== null && (
        <div className={`panel bx-fb ${solved ? 'ok' : 'bad'}`}>
          <div><strong>{solved ? t(L('Correct!', 'Doğru!')) : t(L('Here is the answer:', 'Cevap şu:'))}</strong> <Markdown text={t(step.why)} /></div>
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
