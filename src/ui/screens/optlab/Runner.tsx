/** Question runner for the option-structures module: answer → check → solution / rationale / Ask AI on demand. */
import { useMemo, useRef, useState } from 'react';
import { L, useLang, useT } from '../../../i18n';
import { recordSession } from '../../../core/store';
import { Markdown } from '../../components/Markdown';
import { AskAI } from '../../components/AskAI';
import { checkOQ, answerText, QTYPE_NAME, type OQ } from '../../../engines/optstruct/questions';
import { PayoffChart } from './charts';

export interface RunnerProps {
  title: string;
  /** question i (0-based) */
  make: (i: number) => OQ;
  /** fixed length (test) or undefined = open-ended practice */
  count?: number;
  timed?: boolean;
  game: string; // session key suffix
  onExit: () => void;
}

interface Done { q: OQ; given: string; ok: boolean; ms: number }

export function Runner({ title, make, count, timed, game, onExit }: RunnerProps) {
  const t = useT();
  const lang = useLang();
  const [i, setI] = useState(0);
  const q = useMemo(() => make(i), [make, i]);
  const [raw, setRaw] = useState('');
  const [choice, setChoice] = useState<number | null>(null);
  const [res, setRes] = useState<Done | null>(null);
  const [show, setShow] = useState<{ sol: boolean; why: boolean; ai: boolean; chart: boolean }>({ sol: false, why: false, ai: false, chart: false });
  const [log, setLog] = useState<Done[]>([]);
  const [finished, setFinished] = useState(false);
  const t0 = useRef(Date.now());
  const tq = useRef(Date.now());
  const topRef = useRef<HTMLDivElement>(null);

  const submit = (given?: string | number) => {
    if (res) return;
    const g = given ?? (q.answer.kind === 'choice' ? choice : raw);
    if (g === null || g === '') return;
    const ok = checkOQ(q, g as string | number);
    const d: Done = { q, given: q.answer.kind === 'choice' ? q.answer.choices[g as number] : String(g), ok, ms: Date.now() - tq.current };
    setRes(d);
    setLog((x) => [...x, d]);
    if (!timed) setShow((s) => ({ ...s, sol: !ok }));
  };
  const next = () => {
    if (count && i + 1 >= count) return finish([...log]);
    setI(i + 1); setRaw(''); setChoice(null); setRes(null); setShow({ sol: false, why: false, ai: false, chart: false });
    tq.current = Date.now();
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: 'start' }));
  };
  const finish = (items: Done[]) => {
    if (items.length) {
      recordSession({
        module: 'lab', game: `optlab:${game}`, mode: timed ? 'test' : 'practice', status: 'completed', startedAt: t0.current, durationMs: Date.now() - t0.current,
        items: items.map((d) => ({ prompt: d.q.prompt.slice(0, 400), answer: answerText(d.q), given: d.given, correct: d.ok, ms: d.ms, category: d.q.topic, difficulty: d.q.level, gen: `optstruct:${d.q.topic}`, t: Date.now() })),
        score: Math.round((items.filter((d) => d.ok).length / items.length) * 100),
      });
    }
    setFinished(true);
  };

  if (finished) {
    const n = log.length, k = log.filter((d) => d.ok).length;
    return (
      <div className="col fade-in">
        <div className="panel">
          <div className="panel-head"><h2>{title}</h2></div>
          <div className="big mono">{k} / {n} {n ? `(${Math.round((100 * k) / n)}%)` : ''}</div>
          <div className="small muted">{t(L('Review every question below — open the worked solution for any you missed.', 'Aşağıda her soruyu inceleyin — kaçırdıklarınızın çözümünü açın.'))}</div>
        </div>
        {log.map((d, j) => <ReviewItem key={j} n={j + 1} d={d} />)}
        <button className="btn primary" onClick={onExit}>{t(L('Done', 'Bitti'))}</button>
      </div>
    );
  }

  const ctx = `Question:\n${q.prompt}\n\nCorrect answer: ${answerText(q)}\n\nWorked solution:\n${q.solution.map((s, j) => `${j + 1}. ${s}`).join('\n')}\n\nRationale: ${q.rationale}`;
  return (
    <div className="col fade-in" ref={topRef} style={{ scrollMarginTop: 60 }}>
      <div className="row between wrap">
        <button className="btn sm ghost" onClick={() => (log.length ? finish(log) : onExit())}>← {t(log.length ? L('Finish', 'Bitir') : L('Back', 'Geri'))}</button>
        <div className="row gap-s">
          <span className="tag">{QTYPE_NAME[q.topic][lang === 'tr' ? 1 : 0]}</span>
          <span className="tag">{t(L('level', 'seviye'))} {q.level}</span>
          <span className="tag mono">{count ? `${i + 1}/${count}` : `#${i + 1}`} · ✓ {log.filter((d) => d.ok).length}</span>
        </div>
      </div>
      <div className="panel">
        <div className="small muted">{title}</div>
        <div className="md-q"><Markdown text={q.prompt} /></div>
        {q.answer.kind === 'choice' ? (
          <div className="col gap-s mt">
            {q.answer.choices.map((c, j) => {
              const cls = res ? (j === (q.answer as { correct: number }).correct ? 'btn good' : res.given === c ? 'btn bad' : 'btn ghost') : 'btn ghost';
              return <button key={j} className={cls} style={{ textAlign: 'left', justifyContent: 'flex-start' }} disabled={!!res} onClick={() => { setChoice(j); submit(j); }}>{c}</button>;
            })}
          </div>
        ) : (
          <div className="row wrap gap-s mt">
            <input className="input mono" inputMode="decimal" style={{ width: 160 }} value={raw} disabled={!!res} placeholder={q.answer.unit ?? ''} onChange={(e) => setRaw(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') (res ? next() : submit()); }} autoFocus />
            <button className="btn ghost sm" disabled={!!res} onClick={() => submit('unlimited')}>∞ {t(L('unlimited', 'sınırsız'))}</button>
            {!res && <button className="btn primary" onClick={() => submit()}>{t(L('Check', 'Kontrol'))}</button>}
          </div>
        )}
        {res && (
          <div className="mt col gap-s">
            <div className={res.ok ? 'good-text' : 'bad-text'} style={{ fontWeight: 600, color: res.ok ? 'var(--green)' : 'var(--red)' }}>
              {res.ok ? t(L('Correct', 'Doğru')) : t(L('Not quite', 'Olmadı'))} — {t(L('answer', 'cevap'))}: <span className="mono">{answerText(q)}</span>{!res.ok && <> · {t(L('yours', 'sizin'))}: <span className="mono">{res.given}</span></>}
            </div>
            <div className="row wrap gap-s">
              <button className="btn sm ghost" onClick={() => setShow((s) => ({ ...s, sol: !s.sol }))}>{t(L('Solution', 'Çözüm'))}</button>
              <button className="btn sm ghost" onClick={() => setShow((s) => ({ ...s, why: !s.why }))}>{t(L('Why (rationale)', 'Neden (gerekçe)'))}</button>
              {q.inst && <button className="btn sm ghost" onClick={() => setShow((s) => ({ ...s, chart: !s.chart }))}>{t(L('Payoff chart', 'Getiri grafiği'))}</button>}
              <button className="btn sm ghost" onClick={() => setShow((s) => ({ ...s, ai: !s.ai }))}>{t(L('Ask AI', 'YZ’ye sor'))}</button>
              <button className="btn primary" onClick={next}>{count && i + 1 >= count ? t(L('Results', 'Sonuçlar')) : t(L('Next', 'Sonraki'))} →</button>
            </div>
          </div>
        )}
      </div>
      {res && show.sol && <Solution q={q} />}
      {res && show.why && <div className="panel tight"><div className="panel-head"><h3>{t(L('Why it works', 'Neden böyle'))}</h3></div><Markdown text={q.rationale} /></div>}
      {res && show.chart && q.inst && <div className="panel tight"><PayoffChart inst={q.inst} /></div>}
      {res && show.ai && <AskAI context={ctx} suggestions={[t(L('Explain the intuition in plain words', 'Sezgiyi sade dille anlat')), t(L('Why is my answer wrong?', 'Cevabım neden yanlış?')), t(L('Give me a similar example with different numbers', 'Farklı sayılarla benzer bir örnek ver'))]} />}
    </div>
  );
}

function Solution({ q }: { q: OQ }) {
  const t = useT();
  return (
    <div className="panel tight">
      <div className="panel-head"><h3>{t(L('Worked solution', 'Çözüm adımları'))}</h3></div>
      <ol className="col gap-s" style={{ paddingLeft: 18, margin: 0 }}>
        {q.solution.map((s, j) => <li key={j}><Markdown text={s} /></li>)}
      </ol>
    </div>
  );
}

function ReviewItem({ n, d }: { n: number; d: Done }) {
  const t = useT();
  const [open, setOpen] = useState(!d.ok);
  return (
    <div className="panel tight">
      <button className="row between" style={{ width: '100%', background: 'none', border: 0, color: 'inherit', cursor: 'pointer', padding: 0 }} onClick={() => setOpen(!open)}>
        <span>{n}. {QTYPE_NAME[d.q.topic][0]}</span>
        <span style={{ color: d.ok ? 'var(--green)' : 'var(--red)' }}>{d.ok ? '✓' : '✗'} <span className="mono">{d.given}</span>{!d.ok && <> → <span className="mono">{answerText(d.q)}</span></>}</span>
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
