/** Question runner for the option-structures module: answer → check → solution / rationale / Ask AI on demand. */
import { useExamLock } from '../../../core/examLock';
import { MathText } from '../../mathText';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { L, useLang, useT } from '../../../i18n';
import { setState, type SessionRecord } from '../../../core/store';
import { useLiveSession } from '../../../core/liveSession';
import { noteAnswer, seedFromId } from '../../../core/daily';
import { Markdown, MdInline } from '../../components/Markdown';
import { AskAI } from '../../components/AskAI';
import { checkOQ, answerText, QTYPE_NAME, type OQ } from '../../../engines/optstruct/questions';
import { PayoffChart } from './charts';
import { Flame } from 'lucide-react';
import { ResultsView } from '../../components/LabHero';
import { MicButton, SpeakButton, useReadAloud } from '../../components/Voice';
import { Feedback } from '../gamble/Feedback';
import { AddCardButton } from '../gamble/AddCard';
import type { GQ } from '../../../engines/gamble/questions';

/** Minimal question shape the runner needs (OQ from the options engine, GQ from the gambling engine, …). */
export interface RQ {
  id: string;
  topic: string;
  prompt: string;
  answer: { kind: 'num'; unit?: string } | { kind: 'choice'; choices: string[]; correct: number };
  solution: string[];
  rationale: string;
  inst?: OQ['inst'];
  level: number;
}

export interface RunnerProps<Q extends RQ = OQ> {
  title: string;
  /** question i (0-based) */
  make: (i: number) => Q;
  /** fixed length (test) or undefined = open-ended practice */
  count?: number;
  timed?: boolean;
  game: string; // session key suffix
  onExit: () => void;
  /** defaults: the options engine's checker / answer text / topic names */
  check?: (q: Q, given: string | number) => boolean;
  answerOf?: (q: Q) => string;
  topicName?: (topic: string) => [string, string];
  /** session key prefix (game = `${prefix}:${game}`) */
  prefix?: string;
  /** lab accent colour */
  accent?: string;
  /** how to reopen this run later (plain JSON, stored with the session) */
  resumeProps?: Record<string, unknown>;
  /** continue this unfinished session */
  resume?: SessionRecord;
  /** rebuild a saved question from (topic, seed, level) — needed to continue a session */
  rebuild?: (topic: string, seed: number, level: number) => Q | null;
  /** replaces the default results screen; gets the answers and the ready-made question-by-question review */
  renderResult?: (r: { items: { topic: string; ok: boolean; ms: number }[]; review: ReactNode }) => ReactNode;
}

interface Done { q: RQ; given: string; ok: boolean; ms: number }
interface Fns { ans: (q: RQ) => string; name: (topic: string) => [string, string] }

/** what a skipped question records as the given answer */
const SKIPPED = '—';

export function Runner<Q extends RQ = OQ>({ title, make: make0, count, timed, game, onExit, check, answerOf, topicName, prefix = 'optlab', accent, resumeProps, resume, rebuild, renderResult }: RunnerProps<Q>) {
  const chk = (check ?? (checkOQ as unknown as (q: Q, g: string | number) => boolean)) as (q: RQ, g: string | number) => boolean;
  const fns: Fns = { ans: (answerOf ?? (answerText as unknown as (q: Q) => string)) as (q: RQ) => string, name: topicName ?? ((x: string) => QTYPE_NAME[x as keyof typeof QTYPE_NAME] ?? [x, x]) };
  const answerText_ = fns.ans;
  const t = useT();
  const lang = useLang();
  // continuing: earlier answers come back from (topic, seed, level); the question that was showing comes back first
  const restored = useMemo(() => {
    if (!resume || !rebuild) return null;
    const ds: Done[] = [];
    for (const it of resume.items) {
      const seed = it.seed, topic = it.category;
      const rq = seed != null && topic ? rebuild(topic, seed, it.difficulty) : null;
      if (rq) ds.push({ q: rq, given: it.given, ok: it.correct, ms: it.ms });
    }
    const pd = resume.resume?.pending;
    return { ds, pending: pd ? rebuild(pd.gen.replace(/^[^:]+:/, ''), pd.seed, pd.level) : null };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const base = restored?.ds.length ?? 0;
  const make = useMemo(() => (restored ? (k: number) => (k === base && restored.pending ? restored.pending : make0(k - base)) : make0), [make0, restored, base]);
  const [i, setI] = useState(base);
  const q = useMemo(() => make(i), [make, i, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const [raw, setRaw] = useState('');
  const [choice, setChoice] = useState<number | null>(null);
  const [res, setRes] = useState<Done | null>(null);
  const [show, setShow] = useState<{ sol: boolean; why: boolean; ai: boolean; chart: boolean }>({ sol: false, why: false, ai: false, chart: false });
  const [log, setLog] = useState<Done[]>(() => restored?.ds ?? []);
  const [hint, setHint] = useState(false);
  const [finished, setFinished] = useState(false);
  const tq = useRef(Date.now());
  const topRef = useRef<HTMLDivElement>(null);
  // every answer is saved the moment it is checked (leaving early keeps it as an incomplete session)
  const live = useLiveSession(() => ({ module: 'lab', game: `${prefix}:${game}`, mode: timed ? 'test' : 'practice', resume: resumeProps ? { kind: 'gamble', props: resumeProps, count: count ?? null } : undefined }), resume);
  const seedOf = (x: RQ) => seedFromId(x.id);
  useEffect(() => { const sd = seedOf(q); if (resumeProps && sd != null) live.pending({ gen: `${prefix}:${q.topic}`, seed: sd, level: q.level }); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  const answered = useRef(-1);
  useExamLock(!!timed && !finished);

  const submit = (given?: string | number, skipped = false) => {
    if (res || answered.current === i) return; // one record per question (double tap, held Enter)
    const g = given ?? (q.answer.kind === 'choice' ? choice : raw);
    if (!skipped && (g === null || g === '')) return;
    answered.current = i;
    const ok = skipped ? false : chk(q, g as string | number);
    const d: Done = { q, given: skipped ? SKIPPED : q.answer.kind === 'choice' ? q.answer.choices[g as number] : String(g), ok, ms: Date.now() - tq.current };
    setRes(d);
    setLog((x) => [...x, d]);
    live.add({ prompt: q.prompt.slice(0, 400), answer: answerText_(q), given: d.given, correct: ok, ms: d.ms, category: q.topic, difficulty: q.level, gen: `${prefix === 'optlab' ? 'optstruct' : prefix}:${q.topic}`, seed: seedFromId(q.id) ?? undefined, t: Date.now() });
    // gambling questions can be rebuilt from topic + seed + level: misses go to the Mistake Notebook, retries are logged there
    const seed = prefix === 'gamble' ? seedFromId(q.id) : null;
    if (seed != null) setState((s) => noteAnswer(s.mistakes, { module: 'gamble', gen: `gamble:${q.topic}`, seed, level: q.level, prompt: q.prompt, given: d.given, answer: answerText_(q), ok, ms: d.ms, now: Date.now() }));
    // practice: the worked solution opens below every gambling/arithmetic answer (right or wrong)
    if (!timed) setShow((s) => ({ ...s, sol: prefix === 'gamble' ? true : !ok }));
    return d;
  };
  /** Enter on an empty answer (or the Skip button): the question counts as missed, its solution waits in the
   *  end-of-session review and the Mistake Notebook, and the next question comes straight away. */
  const skip = () => {
    if (res || answered.current === i) return;
    const d = submit(undefined, true);
    if (!d) return;
    if (count && i + 1 >= count) return finish([...log, d]);
    setI(i + 1); setRaw(''); setChoice(null); setRes(null); setHint(false); setShow({ sol: false, why: false, ai: false, chart: false });
    tq.current = Date.now();
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: 'start' }));
  };
  // Enter anywhere on the page (not only in the answer box): next question after an answer, skip before one
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyRef.current = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || e.isComposing || finished) return;
    const el = e.target as HTMLElement | null;
    if (el && (el.closest('.cp-panel, .ai-panel, textarea, [contenteditable="true"], .modal, dialog') || (el.tagName === 'INPUT' && !el.classList.contains('rn-answer')) || el.tagName === 'SELECT')) return;
    if (el && el.tagName === 'BUTTON' && !el.closest('.choices')) return; // Enter on a focused button presses that button
    e.preventDefault();
    if (res) next();
    else if (q.answer.kind === 'choice' ? choice != null : raw.trim() !== '') submit();
    else skip();
  };
  useEffect(() => { const f = (e: KeyboardEvent) => keyRef.current(e); window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, []);
  const next = () => {
    if (count && i + 1 >= count) return finish([...log]);
    setI(i + 1); setRaw(''); setChoice(null); setRes(null); setHint(false); setShow({ sol: false, why: false, ai: false, chart: false });
    tq.current = Date.now();
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: 'start' }));
  };
  const finish = (items: Done[]) => {
    if (items.length) live.close({ score: Math.round((items.filter((d) => d.ok).length / items.length) * 100), status: 'completed' });
    setFinished(true);
  };

  useReadAloud(q.prompt, q.id, !finished);
  if (finished && renderResult) {
    return <div style={accent ? { ['--lab-accent' as string]: accent } : undefined}>{renderResult({ items: log.map((d) => ({ topic: d.q.topic, ok: d.ok, ms: d.ms })), review: <div className="col" style={{ gap: 10 }}>{log.map((d, j) => <ReviewItem key={j} n={j + 1} d={d} fns={fns} />)}</div> })}</div>;
  }
  if (finished) {
    return (
      <div style={accent ? { ['--lab-accent' as string]: accent } : undefined}>
        <ResultsView title={title} items={log.map((d) => ({ topic: d.q.topic, ok: d.ok }))} topicName={(x) => fns.name(x)[lang === 'tr' ? 1 : 0]} onDone={onExit}>
          <div className="small muted" style={{ padding: '0 2px' }}>{t(L('Review every question below — open the worked solution for any you missed.', 'Aşağıda her soruyu inceleyin — kaçırdıklarınızın çözümünü açın.'))}</div>
          {log.map((d, j) => <ReviewItem key={j} n={j + 1} d={d} fns={fns} />)}
        </ResultsView>
      </div>
    );
  }

  const ctx = `Question:\n${q.prompt}\n\nCorrect answer: ${answerText_(q)}\n\nWorked solution:\n${q.solution.map((s, j) => `${j + 1}. ${s}`).join('\n')}\n\nRationale: ${q.rationale}`;
  const okCount = log.filter((d) => d.ok).length;
  let streak = 0; for (let j = log.length - 1; j >= 0 && log[j].ok; j--) streak++;
  const toggle = (k: keyof typeof show) => setShow((s) => ({ ...s, [k]: !s[k] }));
  return (
    <div className={`col fade-in rn ${res && (show.sol || show.why || show.chart || show.ai) ? 'has-side' : ''}`} ref={topRef} style={{ scrollMarginTop: 60, gap: 10, ...(accent ? { ['--lab-accent' as string]: accent } : {}) }}>
      <div className="q-top">
        <button className="btn sm ghost" onClick={() => (log.length ? finish(log) : onExit())}>← {t(log.length ? L('Finish', 'Bitir') : L('Back', 'Geri'))}</button>
        <span className="grow" />
        <SpeakButton text={q.prompt} />
        <span className="pill">{fns.name(q.topic)[lang === 'tr' ? 1 : 0]}</span>
        {streak >= 2 && <span className="streak"><Flame size={14} />{streak}</span>}
        <span className="pill mono">{count ? `${i + 1}/${count}` : `#${i + 1}`} · ✓{okCount}</span>
      </div>
      {count ? <div className="dots">{Array.from({ length: count }, (_, j) => <i key={j} className={j < log.length ? (log[j].ok ? 'ok' : 'no') : j === i ? 'cur' : ''} />)}</div> : null}
      <div key={q.id} className={`panel q-card ${res ? (res.ok ? 'ok-anim' : 'no-anim') : ''}`}>
        <div className="small muted" style={{ marginBottom: 4 }}>{title} · {t(L('level', 'seviye'))} {q.level}</div>
        <div className="md-q"><Markdown text={q.prompt} /></div>
        {q.answer.kind === 'choice' ? (
          <div className="choices">
            {q.answer.choices.map((c, j) => {
              const correct = j === (q.answer as { correct: number }).correct;
              const cls = res ? (correct ? 'choice ok' : res.given === c ? 'choice no' : 'choice') : 'choice';
              return <button key={j} className={cls} disabled={!!res} onClick={() => { setChoice(j); submit(j); }}>{c.includes('**') ? <MdInline text={c} /> : <MathText text={c} />}</button>;
            })}
          </div>
        ) : (
          <div className="answer-row">
            <input className="input mono rn-answer" inputMode={q.answer.unit === 'p' ? 'text' : 'decimal'} value={raw} disabled={!!res} placeholder={q.answer.unit === 'p' ? t(L('0.1234, 12.3% or a/b', '0.1234, %12.3 ya da a/b')) : q.answer.unit === '%' ? t(L('percent, e.g. 5.26', 'yüzde, örn. 5.26')) : t(L('your answer', 'cevabınız'))} onChange={(e) => setRaw(e.target.value)} autoFocus />
            <MicButton disabled={!!res} onText={setRaw} />
            {prefix === 'optlab' && !res && <button className="btn ghost sm" onClick={() => submit('unlimited')}>∞</button>}
            {!res && <button className="btn primary" onClick={() => submit()}>{t(L('Check', 'Kontrol'))}</button>}
          </div>
        )}
        {!res && <button className="btn sm ghost rn-skip" onClick={skip} title={t(L('Enter on an empty answer also skips', 'Boş cevapta Enter da atlar'))}>{t(L('Skip', 'Atla'))} <kbd>Enter</kbd></button>}
        {!res && !timed && prefix === 'gamble' && q.solution.length > 1 && (
          hint ? <div className="ex-fb-note warn small"><b>{t(L('Hint', 'İpucu'))}:</b> <Markdown text={q.solution[0]} /></div>
            : <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setHint(true)}>{t(L('Get a hint', 'İpucu al'))}</button>
        )}
        {res && (
          <>
            <div className={`verdict ${res.ok ? 'ok' : 'no'}`}>
              {res.ok ? '✓ ' + t(L('Correct', 'Doğru')) : res.given === SKIPPED ? '↷ ' + t(L('Skipped', 'Atlandı')) : '✗ ' + t(L('Not quite', 'Olmadı'))} — {t(L('answer', 'cevap'))}: <span className="mono"><MathText text={answerText_(q)} /></span>{!res.ok && q.answer.kind !== 'choice' && <> · {t(L('yours', 'sizin'))}: <span className="mono">{res.given}</span></>}
            </div>
            {prefix === 'gamble' && !res.ok && (
              <div className="col" style={{ gap: 8, margin: '8px 0' }}>
                <Feedback q={q as unknown as GQ} given={res.given} ok={res.ok} steps={false} />
                <AddCardButton q={q as unknown as GQ} />
              </div>
            )}
            <div className="reveal">
              <button className={show.sol ? 'on' : ''} onClick={() => toggle('sol')}>{t(L('Solution', 'Çözüm'))}</button>
              <button className={show.why ? 'on' : ''} onClick={() => toggle('why')}>{t(L('Why', 'Neden'))}</button>
              {q.inst && <button className={show.chart ? 'on' : ''} onClick={() => toggle('chart')}>{t(L('Payoff chart', 'Getiri grafiği'))}</button>}
              <button className={show.ai ? 'on' : ''} onClick={() => toggle('ai')}>{t(L('Ask AI', 'YZ’ye sor'))}</button>
            </div>
          </>
        )}
      </div>
      {res && (show.sol || show.why || show.chart || show.ai) && <div className="rn-side col" style={{ gap: 10 }}>
      {res && show.sol && <Solution q={q} />}
      {res && show.why && <div className="panel tight"><div className="small muted" style={{ marginBottom: 4 }}>{t(L('Why it works', 'Neden böyle'))}</div><Markdown text={q.rationale} /></div>}
      {res && show.chart && q.inst && <div className="panel tight"><PayoffChart inst={q.inst} /></div>}
      {res && show.ai && <AskAI context={ctx} suggestions={[t(L('Explain the intuition in plain words', 'Sezgiyi sade dille anlat')), t(L('Why is my answer wrong?', 'Cevabım neden yanlış?')), t(L('Give me a similar example with different numbers', 'Farklı sayılarla benzer bir örnek ver'))]} />}
      </div>}
      {res && <button className="btn primary next-btn" onClick={next}>{count && i + 1 >= count ? t(L('See results', 'Sonuçları gör')) : t(L('Next question', 'Sonraki soru'))} →</button>}
    </div>
  );
}

function Solution({ q }: { q: RQ }) {
  const t = useT();
  return (
    <div className="panel tight sol">
      <div className="small muted" style={{ marginBottom: 6 }}>{t(L('Worked solution', 'Çözüm adımları'))}</div>
      <ol>
        {q.solution.map((s, j) => <li key={j}><Markdown text={s} /></li>)}
      </ol>
    </div>
  );
}

function ReviewItem({ n, d, fns }: { n: number; d: Done; fns: Fns }) {
  const t = useT();
  const lang = useLang();
  const [open, setOpen] = useState(!d.ok);
  return (
    <div className="panel tight">
      <button className="row between" style={{ width: '100%', background: 'none', border: 0, color: 'inherit', cursor: 'pointer', padding: 0 }} onClick={() => setOpen(!open)}>
        <span>{n}. {fns.name(d.q.topic)[lang === 'tr' ? 1 : 0]}</span>
        <span style={{ color: d.ok ? 'var(--green)' : 'var(--red)' }}>{d.ok ? '✓' : '✗'} <span className="mono">{d.given}</span>{!d.ok && <> → <span className="mono">{fns.ans(d.q)}</span></>}</span>
      </button>
      {open && (
        <div className="mt">
          <Markdown text={d.q.prompt} />
          <Solution q={d.q} />
          <div className="small muted mt">{t(L('Why:', 'Neden:'))} </div><Markdown text={d.q.rationale} />
        </div>
      )}
    </div>
  );
}
