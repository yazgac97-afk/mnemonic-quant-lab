/**
 * Quick check (31 Dec 2026): a few questions right inside a lesson, with instant feedback and the worked solution.
 * Book lessons draw fresh engine-generated questions from their own drill topics (new numbers every day); course
 * lessons re-ask their own questions. The result is saved as a session (so the module counts it) and schedules the
 * lesson's recall (1, 3, 7, 21, 60 days — core/recall.ts). Enter checks; Enter on an empty box shows the answer.
 */
import { useMemo, useRef, useState } from 'react';
import { Check, X, RotateCcw, Sparkles, CalendarClock } from 'lucide-react';
import { L, Lf, useT, useLang } from '../../i18n';
import { Markdown } from './Markdown';
import { genGQ, checkGQ, gAnswerText, V3_SEED, type GQ, type GTopic } from '../../engines/gamble/questions';
import { COURSES } from '../../data/course';
import type { Step } from '../../data/course/probability';
import { recordSession } from '../../core/store';
import { scheduleRecall, daysUntil } from '../../core/recall';
import { celebrate } from './celebrate';
import { askAssistant } from './aiBus';
import { aiConfigured } from '../../ai/client';

export interface CheckItem { prompt: string; choices?: string[]; check: (raw: string | number) => boolean; answer: string; solution: string[]; why: string; topic: string }

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const today = () => Math.floor(Date.now() / 86_400_000);

/** fresh engine questions for a book lesson: topics in turn, numbers change every day (and on "try again") */
export function libItems(key: string, topics: string[], n = 3, round = 0): CheckItem[] {
  const ts = topics.length ? topics : ['ev'];
  return Array.from({ length: n }, (_, i) => {
    const topic = ts[(i + round) % ts.length] as GTopic;
    const seed = V3_SEED + ((hash(`${key}|${today()}|${round}|${i}`) % 700_000_000));
    const q: GQ = genGQ(topic, seed, 3);
    return {
      prompt: q.prompt, topic,
      choices: q.answer.kind === 'choice' ? q.answer.choices : undefined,
      check: (raw) => checkGQ(q, raw), answer: gAnswerText(q), solution: q.solution, why: q.rationale,
    };
  });
}

/** a course lesson's own questions (a different few each day) */
export function courseItems(lessonId: string, lang: 'en' | 'tr', n = 3, round = 0): CheckItem[] {
  const lesson = COURSES.flatMap((c) => c.lessons).find((l) => l.id === lessonId);
  if (!lesson) return [];
  const qs = lesson.steps.filter((s): s is Extract<Step, { k: 'ask' | 'num' }> => s.k === 'ask' || s.k === 'num');
  if (!qs.length) return [];
  const start = hash(`${lessonId}|${today()}|${round}`) % qs.length;
  const pick = Array.from({ length: Math.min(n, qs.length) }, (_, i) => qs[(start + i) % qs.length]);
  return pick.map((s) => s.k === 'ask'
    ? { prompt: s.md[lang], topic: lessonId, choices: s.choices.map((c) => (typeof c === 'string' ? c : c[lang])), check: (raw) => raw === s.correct, answer: typeof s.choices[s.correct] === 'string' ? (s.choices[s.correct] as string) : (s.choices[s.correct] as L)[lang], solution: [], why: s.why[lang] }
    : { prompt: s.md[lang], topic: lessonId, check: (raw) => { const v = Number(String(raw).replace(',', '.').replace('%', '')); const x = String(raw).includes('%') ? v / 100 : v; return Number.isFinite(x) && Math.abs(x - s.value) <= (s.tol ?? 0.006); }, answer: String(+s.value.toPrecision(6)), solution: [], why: s.why[lang] });
}

export function QuickCheck({ recallKey, kind, title, route, sub, topics, courseLesson, n = 3, compact }: {
  recallKey: string; kind: 'lib' | 'course'; title: L; route: string; sub?: string; topics?: string[]; courseLesson?: string; n?: number; compact?: boolean;
}) {
  const t = useT();
  const lang = useLang();
  const [round, setRound] = useState(0);
  const items = useMemo(() => (kind === 'lib' ? libItems(recallKey, topics ?? [], n, round) : courseItems(courseLesson ?? '', lang, n, round)), [kind, recallKey, topics, n, round, courseLesson, lang]);
  const [i, setI] = useState(0);
  const [draft, setDraft] = useState('');
  const [res, setRes] = useState<{ ok: boolean; given: string }[]>([]);
  const [done, setDone] = useState<{ ok: number; due: number } | null>(null);
  const started = useRef(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);
  if (!items.length) return null;
  const q = items[i];
  const shown = res[i];
  const submit = (raw: string | number) => {
    if (shown) return;
    const ok = (typeof raw === 'string' && !raw.trim()) ? false : q.check(raw);
    const r = [...res]; r[i] = { ok, given: String(raw) }; setRes(r);
  };
  const next = () => {
    if (i + 1 < items.length) { setI(i + 1); setDraft(''); setTimeout(() => inputRef.current?.focus(), 30); return; }
    const ok = res.filter((x) => x?.ok).length;
    recordSession({
      module: 'lab', game: `check:${recallKey}`, mode: 'check', startedAt: started.current, durationMs: Date.now() - started.current, score: Math.round((100 * ok) / items.length), status: 'completed',
      items: items.map((x, k) => ({ prompt: x.prompt.slice(0, 300), answer: x.answer, given: res[k]?.given ?? '', correct: !!res[k]?.ok, ms: 0, category: x.topic, difficulty: 3 })),
    });
    const r = scheduleRecall(recallKey, { kind, ref: kind === 'lib' ? recallKey.replace(/^lib:/, '') : courseLesson ?? '', en: title.en, tr: title.tr, route, sub, topics }, ok, items.length);
    setDone({ ok, due: r.due });
    if (ok === items.length) celebrate();
  };
  const again = () => { setRound((x) => x + 1); setI(0); setRes([]); setDraft(''); setDone(null); started.current = Date.now(); };

  if (done) {
    const d = daysUntil(done.due);
    return (
      <section className={`panel qc ${compact ? 'qc-compact' : ''}`}>
        <h3 className="qc-h"><Sparkles size={16} />{t(L('Quick check', 'Hızlı kontrol'))} — {done.ok}/{items.length}</h3>
        <p className="small">{done.ok === items.length ? t(L('All right. ', 'Hepsi doğru. ')) : done.ok * 3 >= items.length * 2 ? t(L('Good. ', 'İyi. ')) : t(L('Worth another look. ', 'Bir daha bakmaya değer. '))}
          <CalendarClock size={13} style={{ verticalAlign: '-2px' }} /> {d <= 1 ? t(L('It comes back tomorrow for a short recall.', 'Kısa bir tekrar için yarın geri gelecek.')) : t(Lf('It comes back in {0} days for a short recall.', 'Kısa bir tekrar için {0} gün sonra geri gelecek.', d))}</p>
        <button className="btn sm" onClick={again}><RotateCcw size={13} />{t(L('Try again with new numbers', 'Yeni sayılarla tekrar dene'))}</button>
      </section>
    );
  }

  return (
    <section className={`panel qc ${compact ? 'qc-compact' : ''}`} aria-label={t(L('Quick check', 'Hızlı kontrol'))}>
      <h3 className="qc-h"><Sparkles size={16} />{t(L('Quick check', 'Hızlı kontrol'))} <span className="mono tiny muted">{i + 1}/{items.length}</span>
        <span className="qc-dots">{items.map((_, k) => <i key={k} className={res[k] ? (res[k].ok ? 'ok' : 'no') : k === i ? 'on' : ''} />)}</span></h3>
      <div className="qc-q"><Markdown text={q.prompt} /></div>
      {q.choices ? (
        <div className="qc-choices">{q.choices.map((c, k) => {
          const cls = shown ? (q.check(k) ? 'ok' : shown.given === String(k) ? 'no' : '') : '';
          return <button key={k} className={`btn qc-ch ${cls}`} disabled={!!shown} onClick={() => submit(k)}><Markdown text={c} /></button>;
        })}</div>
      ) : (
        <form className="row gap-s" onSubmit={(e) => { e.preventDefault(); if (shown) next(); else submit(draft); }}>
          <input ref={inputRef} className="input mono" style={{ flex: 1 }} value={draft} disabled={!!shown} onChange={(e) => setDraft(e.target.value)} placeholder={t(L('Your answer (0.25, 25%, 1/4 …) — Enter on empty shows the answer', 'Cevabın (0.25, %25, 1/4 …) — boşken Enter cevabı gösterir'))} aria-label={t(L('Your answer', 'Cevabın'))} />
          {!shown && <button className="btn primary">{t(L('Check', 'Kontrol'))}</button>}
        </form>
      )}
      {shown && (
        <div className={`qc-fb ${shown.ok ? 'ok' : 'no'}`}>
          <b>{shown.ok ? <><Check size={15} /> {t(L('Right', 'Doğru'))}</> : <><X size={15} /> {t(L('Answer', 'Cevap'))}: <span className="mono">{q.answer}</span></>}</b>
          {q.solution.length > 0 && <div className="qc-sol"><Markdown text={q.solution.map((x) => `- ${x}`).join('\n')} /></div>}
          {q.why && <div className="small muted"><Markdown text={q.why} /></div>}
          <div className="row gap-s wrap">
            <button className="btn sm primary" onClick={next} autoFocus>{i + 1 < items.length ? t(L('Next question', 'Sonraki soru')) : t(L('Finish', 'Bitir'))} →</button>
            {!shown.ok && aiConfigured() && <button className="btn sm ghost" onClick={() => askAssistant({ prompt: t(L('Why is this the answer? Explain step by step.', 'Cevap neden bu? Adım adım anlat.')), context: `Question: ${q.prompt}\nStudent answer: ${shown.given}\nCorrect answer: ${q.answer}\nWorked solution:\n${q.solution.join('\n')}\nRationale: ${q.why}`, contextLabel: t(L('this question', 'bu soru')), send: true })}>✦ {t(L('Ask the AI why', 'YZ’ye nedenini sor'))}</button>}
          </div>
        </div>
      )}
    </section>
  );
}

/** the recall check for a scheduled item (Recall page, Today's training) */
export function RecallCheck({ k, item }: { k: string; item: { kind: 'lib' | 'course'; ref: string; en: string; tr: string; route: string; sub?: string; topics?: string[] } }) {
  return <QuickCheck recallKey={k} kind={item.kind} title={L(item.en, item.tr)} route={item.route} sub={item.sub} topics={item.topics} courseLesson={item.kind === 'course' ? item.ref : undefined} compact />;
}

