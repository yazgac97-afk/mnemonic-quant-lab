/**
 * Gambling tests (final 20 and 20 per group). The question set (topic + seed + level) is fixed when the test starts and
 * saved in AppState.gexam.active, so leaving the screen, switching language or closing the app resumes the same test.
 * Back / forward, a "check later" flag, blank count before submitting; answers, solutions and the per-question AI open
 * only after submitting. Finished tests go to the history; wrong answers can be retried with the same numbers.
 */
import { useExamLock } from '../../../core/examLock';
import { useMemo, useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Flag, History, RotateCcw, Send } from 'lucide-react';
import { L, Lf, useLang, useT } from '../../../i18n';
import { recordSession, setState, useAppState, type ExamItem, type ExamRecord, type ExamState } from '../../../core/store';
import { noteAnswer } from '../../../core/daily';
import { Rng } from '../../../core/rng';
import { pickSeed, shapeOf } from '../../../engines/gamble/plan';
import { genGQ, checkGQ, gAnswerText, gDiagnose, TOPIC_BY_ID, type GQ, type GTopic } from '../../../engines/gamble/questions';
import { Markdown, MdInline } from '../../components/Markdown';
import { MathText } from '../../mathText';
import { AskAI } from '../../components/AskAI';
import { ResultsView } from '../../components/LabHero';
import { Runner } from '../optlab/Runner';
import { MicButton } from '../../components/Voice';
import { AddCardButton } from './AddCard';
import { Feedback } from './Feedback';
import './exam.css';

export const EXAM_LEN = 20;
const qOf = (it: ExamItem): GQ => genGQ(it.topic as GTopic, it.seed, it.level);
const tName = (x: string, lang: string) => { const d = TOPIC_BY_ID[x as GTopic]; return d ? (lang === 'tr' ? d.tr : d.en) : x; };

/** Fix the question set for a new test: topics spread evenly, fresh seeds. */
export function planExam(topics: GTopic[], seed = Date.now()): ExamItem[] {
  const tp = [...topics];
  for (let i = tp.length - 1; i > 0; i--) { const j = Math.floor((((seed >>> 0) + i * 2654435761) % 1e9) / 1e9 * (i + 1)); [tp[i], tp[j]] = [tp[j], tp[i]]; }
  // varied question types per topic and no repeated wording pattern within one test (V2 seeds; older tests keep theirs)
  const rng = new Rng(seed >>> 0), avoid = new Set<string>(), uses = new Map<string, number>();
  return Array.from({ length: EXAM_LEN }, (_, i) => {
    const topic = tp[i % tp.length], n = uses.get(topic) ?? 0; uses.set(topic, n + 1);
    const s = pickSeed(topic, n + rng.int(0, 50), rng, avoid, 3);
    avoid.add(shapeOf(genGQ(topic, s, 3)));
    return { topic, seed: s, level: 3 };
  });
}

export function startExam(kind: string, title: string, topics: GTopic[]) {
  const items = planExam(topics);
  setState((s) => { s.gexam = { history: s.gexam?.history ?? [], active: { id: `ex${Date.now()}`, title, kind, items, answers: items.map(() => null), flags: items.map(() => false), i: 0, startedAt: Date.now() } }; }, { durable: true });
}

export function ExamRunner({ onExit }: { onExit: () => void }) {
  const t = useT();
  const lang = useLang();
  const ex = useAppState((s) => s.gexam?.active);
  const [confirm, setConfirm] = useState(false);
  const [record, setRecord] = useState<ExamRecord | null>(null);
  const qs = useMemo(() => (ex ? ex.items.map(qOf) : []), [ex?.id, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  // the test was submitted or replaced elsewhere (another tab, a sync) and there is no result to show here
  useEffect(() => { if (!ex && !record) onExit(); }, [ex, record, onExit]);
  useExamLock(!!ex && !record);
  if (record) return <ExamReview rec={record} onExit={onExit} />;
  if (!ex) return null;
  const i = ex.i;
  const q = qs[i];
  const put = (fn: (a: ExamState) => void) => setState((s) => { if (s.gexam?.active) fn(s.gexam.active); });
  const blanks = ex.answers.filter((a) => a === null || a === '').length;
  const flagged = ex.flags.filter(Boolean).length;

  const submit = () => {
    const correct = ex.items.map((_, j) => { const a = ex.answers[j]; if (a === null || a === '') return false; return checkGQ(qs[j], qs[j].answer.kind === 'choice' ? Number(a) : a); });
    const rec: ExamRecord = { id: ex.id, title: ex.title, kind: ex.kind, items: ex.items, answers: ex.answers, correct, startedAt: ex.startedAt, endedAt: Date.now() };
    const now = Date.now();
    setState((s) => {
      s.gexam = { history: [rec, ...(s.gexam?.history ?? [])].slice(0, 200), active: undefined };
      ex.items.forEach((it, j) => {
        const gq = qs[j]; const a = ex.answers[j];
        const given = a === null || a === '' ? '—' : gq.answer.kind === 'choice' ? gq.answer.choices[Number(a)] : a;
        noteAnswer(s.mistakes, { module: 'gamble', gen: `gamble:${it.topic}`, seed: it.seed, level: it.level, prompt: gq.prompt, given, answer: gAnswerText(gq), ok: correct[j], ms: 0, now });
      });
    }, { durable: true });
    recordSession({
      module: 'lab', game: `gamble:test`, mode: 'test', status: 'completed', startedAt: ex.startedAt, durationMs: now - ex.startedAt,
      items: ex.items.map((it, j) => ({ prompt: qs[j].prompt.slice(0, 400), answer: gAnswerText(qs[j]), given: ex.answers[j] ?? '', correct: correct[j], ms: 0, category: it.topic, difficulty: it.level, gen: `gamble:${it.topic}`, t: now })),
      score: Math.round((100 * correct.filter(Boolean).length) / correct.length),
    });
    setRecord(rec);
  };

  return (
    <div className="col fade-in ex">
      <div className="q-top">
        <button className="btn sm ghost" data-back onClick={onExit}><ArrowLeft size={15} />{t(L('Leave (saved)', 'Çık (kaydedildi)'))}</button>
        <span className="grow" />
        <span className="pill">{ex.title}</span>
        <span className="pill mono">{i + 1}/{ex.items.length}</span>
      </div>
      <div className="ex-grid" role="list" aria-label={t(L('Questions', 'Sorular'))}>
        {ex.items.map((_, j) => {
          const a = ex.answers[j];
          return (
            <button key={j} role="listitem" className={`ex-cell ${j === i ? 'cur' : ''} ${a !== null && a !== '' ? 'ans' : ''} ${ex.flags[j] ? 'flag' : ''}`}
              aria-label={`${j + 1}${a !== null && a !== '' ? ' ✓' : ''}${ex.flags[j] ? ' ⚑' : ''}`} onClick={() => put((e) => { e.i = j; })}>{j + 1}</button>
          );
        })}
      </div>
      <div className="panel q-card">
        <div className="small muted">{tName(q.topic, lang)}</div>
        <div className="md-q"><Markdown text={q.prompt} /></div>
        {q.answer.kind === 'choice' ? (
          <div className="choices">
            {q.answer.choices.map((c, j) => (
              <button key={j} className={`choice ${ex.answers[i] === String(j) ? 'picked' : ''}`} aria-pressed={ex.answers[i] === String(j)} onClick={() => put((e) => { e.answers[e.i] = String(j); })}>
                {c.includes('**') ? <MdInline text={c} /> : <MathText text={c} />}
              </button>
            ))}
          </div>
        ) : (
          <ExamInput key={`${ex.id}-${i}`} q={q} value={ex.answers[i] ?? ''} onChange={(v) => put((e) => { e.answers[e.i] = v; })} onEnter={() => put((e) => { if (e.i + 1 < e.items.length) e.i++; })} />
        )}
      </div>
      <div className="ex-nav">
        <button className="btn" disabled={i === 0} onClick={() => put((e) => { e.i--; })}><ArrowLeft size={15} />{t(L('Previous', 'Önceki'))}</button>
        <button className={`btn ${ex.flags[i] ? 'on' : ''}`} aria-pressed={ex.flags[i]} onClick={() => put((e) => { e.flags[e.i] = !e.flags[e.i]; })}><Flag size={15} />{ex.flags[i] ? t(L('Flagged', 'İşaretli')) : t(L('Check later', 'Sonra bak'))}</button>
        {i + 1 < ex.items.length
          ? <button className="btn primary" onClick={() => put((e) => { e.i++; })}>{t(L('Next', 'Sonraki'))}<ArrowRight size={15} /></button>
          : <button className="btn primary" onClick={() => setConfirm(true)}><Send size={15} />{t(L('Submit test', 'Testi teslim et'))}</button>}
      </div>
      {i + 1 < ex.items.length && <button className="btn ghost ex-submit" onClick={() => setConfirm(true)}><Send size={15} />{t(L('Submit test', 'Testi teslim et'))}</button>}
      {confirm && (
        <div className="ex-confirm panel" role="dialog" aria-modal="true" aria-label={t(L('Submit the test?', 'Test teslim edilsin mi?'))}>
          <h3>{t(L('Submit the test?', 'Test teslim edilsin mi?'))}</h3>
          <p>{t(Lf('{0} of {1} answered · {2} blank · {3} flagged.', '{1} sorudan {0} cevaplandı · {2} boş · {3} işaretli.', ex.items.length - blanks, ex.items.length, blanks, flagged))}</p>
          <p className="small muted">{t(L('Answers, solutions and the AI open after you submit. Blank answers count as wrong.', 'Cevaplar, çözümler ve YZ teslimden sonra açılır. Boş cevaplar yanlış sayılır.'))}</p>
          <div className="bx-actions">
            <button className="btn" autoFocus onClick={() => setConfirm(false)}>{t(L('Keep working', 'Devam et'))}</button>
            <button className="btn primary" onClick={submit}><Send size={15} />{t(L('Submit', 'Teslim et'))}</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ExamInput({ q, value, onChange, onEnter }: { q: GQ; value: string; onChange: (v: string) => void; onEnter: () => void }) {
  const t = useT();
  const fmt = value.trim() ? gDiagnose(q, value) : null;
  const unit = q.answer.kind === 'num' ? q.answer.unit : undefined;
  return (
    <>
      <div className="answer-row">
        <input className="input mono" inputMode="text" value={value} placeholder={unit === 'p' ? t(L('0.375, 37.5% or 3/8', '0.375, %37.5 ya da 3/8')) : unit === '%' ? t(L('percent, e.g. 5.26', 'yüzde, örn. 5.26')) : t(L('your answer', 'cevabın'))}
          onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') onEnter(); }} aria-describedby="ex-fmt" autoFocus />
        <MicButton onText={onChange} />
      </div>
      {fmt === 'format' && <div id="ex-fmt" className="small ex-fmt">{t(L('Not a number the checker can read. Use 0.375, 37.5%, 3/8 or x : 1.', 'Denetleyicinin okuyabileceği bir sayı değil. 0.375, %37.5, 3/8 ya da x : 1 kullan.'))}</div>}
      {fmt === 'zero' && <div id="ex-fmt" className="small ex-fmt">{t(L('Division by zero.', 'Sıfıra bölme.'))}</div>}
    </>
  );
}

export function ExamReview({ rec, onExit }: { rec: ExamRecord; onExit: () => void }) {
  const t = useT();
  const lang = useLang();
  const qs = useMemo(() => rec.items.map(qOf), [rec]);
  const [retry, setRetry] = useState(false);
  const wrong = rec.items.map((_, j) => j).filter((j) => !rec.correct[j]);
  if (retry && wrong.length) {
    return <Runner<GQ> title={t(L('Retry — same numbers', 'Tekrar — aynı sayılar'))} make={(k) => qs[wrong[k % wrong.length]]} count={wrong.length} game="retry" prefix="gamble" check={checkGQ} answerOf={gAnswerText}
      topicName={(x) => { const d = TOPIC_BY_ID[x as GTopic]; return d ? [d.en, d.tr] : [x, x]; }} onExit={() => setRetry(false)} />;
  }
  return (
    <ResultsView title={rec.title} items={rec.items.map((it, j) => ({ topic: it.topic, ok: rec.correct[j] }))} topicName={(x) => tName(x, lang)} onDone={onExit}>
      <div className="small muted">{new Date(rec.endedAt).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB')} · {t(Lf('{0} blank', '{0} boş', rec.answers.filter((a) => a === null || a === '').length))}</div>
      {wrong.length > 0 && <button className="btn" onClick={() => setRetry(true)}><RotateCcw size={15} />{t(Lf('Retry the {0} wrong ones with the same numbers', '{0} yanlışı aynı sayılarla tekrar dene', wrong.length))}</button>}
      {rec.items.map((it, j) => <ReviewRow key={j} n={j + 1} q={qs[j]} given={rec.answers[j]} ok={rec.correct[j]} topic={tName(it.topic, lang)} />)}
    </ResultsView>
  );
}

function ReviewRow({ n, q, given, ok, topic }: { n: number; q: GQ; given: string | null; ok: boolean; topic: string }) {
  const t = useT();
  const [open, setOpen] = useState(!ok);
  const [ai, setAi] = useState(false);
  const g = given === null || given === '' ? '—' : q.answer.kind === 'choice' ? q.answer.choices[Number(given)] : given;
  const ctx = `Question:\n${q.prompt}\n\nStudent answer: ${g}\nCorrect answer: ${gAnswerText(q)}\n\nWorked solution:\n${q.solution.map((s, j) => `${j + 1}. ${s}`).join('\n')}\n\nRationale: ${q.rationale}`;
  return (
    <div className={`panel tight ex-rev ${ok ? 'ok' : 'no'}`}>
      <button className="ex-rev-h" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>{n}. {topic}</span>
        <span className="mono">{ok ? '✓' : '✗'} {g}{!ok && <> → <MathText text={gAnswerText(q)} /></>}</span>
      </button>
      {open && (
        <div className="col" style={{ gap: 8, marginTop: 8 }}>
          <Markdown text={q.prompt} />
          <Feedback q={q} given={g} ok={ok} />
          <div className="row wrap gap-s">
            <button className="btn sm bk-ai" onClick={() => setAi(!ai)}>✦ {t(L('Explain the wrong step', 'Hatalı adımı açıkla'))}</button>
            {!ok && <AddCardButton q={q} given={g} />}
          </div>
          {ai && <AskAI context={ctx} suggestions={[t(L('Where did my method go wrong?', 'Yöntemim nerede yanlış gitti?')), t(L('Give me a similar example with different numbers', 'Farklı sayılarla benzer bir örnek ver'))]} />}
        </div>
      )}
    </div>
  );
}

export function ExamHistory({ onOpen }: { onOpen: (r: ExamRecord) => void }) {
  const t = useT();
  const lang = useLang();
  const hist = useAppState((s) => s.gexam?.history ?? []);
  if (!hist.length) return <div className="empty small muted">{t(L('No finished tests yet.', 'Henüz bitmiş test yok.'))}</div>;
  return (
    <div className="bx-list">
      {hist.map((r) => {
        const k = r.correct.filter(Boolean).length;
        return (
          <button key={r.id} className="bx-row" onClick={() => onOpen(r)}>
            <span className="bx-n"><History size={14} /></span>
            <span className="bx-body"><span className="bx-t">{r.title}</span><span className="bx-g">{new Date(r.endedAt).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-GB')}</span></span>
            <span className="bx-meta mono">{k}/{r.correct.length} · {Math.round((100 * k) / r.correct.length)}%</span>
          </button>
        );
      })}
    </div>
  );
}
