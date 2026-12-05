/** Interactive lesson runner (intuition → explanation → small exercises) and the glossary. */
import { useMemo, useRef, useState } from 'react';
import { recordSession, useAppState } from '../../../core/store';
import { L, Lf, useLang, useT } from '../../../i18n';
import { RichText } from '../../components/kit';
import { checkNum, GLOSSARY, INTUITION, type Lesson, type Step } from '../../../engines/floor/lessons';

type RunStep = Step | { kind: 'idea'; title: Step['title']; body: Step['body'] };

export function useLessonDone(id: string): boolean {
  return useAppState((s) => s.sessions.some((x) => x.game === `lesson:${id}` && x.status === 'completed'));
}

export function LessonRunner({ lesson, onDone, onPlay }: { lesson: Lesson; onDone: () => void; onPlay?: () => void }) {
  const t = useT();
  const dec = useLang() === 'tr' ? ',' : '.';
  const steps: RunStep[] = useMemo(() => [...(INTUITION[lesson.id] ?? []).map((x) => ({ kind: 'idea' as const, ...x })), ...lesson.steps], [lesson]);
  const [i, setI] = useState(0);
  const [input, setInput] = useState('');
  const [choice, setChoice] = useState<number | null>(null);
  const [result, setResult] = useState<null | boolean>(null);
  const [hint, setHint] = useState(false);
  const [right, setRight] = useState(0);
  const t0 = useRef(Date.now());
  const saved = useRef(false);
  const done = i >= steps.length;

  const next = () => { setI(i + 1); setInput(''); setChoice(null); setResult(null); setHint(false); };

  if (done) {
    const asks = steps.filter((s) => s.kind === 'num' || s.kind === 'choice').length;
    if (!saved.current) {
      saved.current = true;
      recordSession({ module: 'arena', game: `lesson:${lesson.id}`, mode: 'lesson', levels: [1], status: 'completed', startedAt: t0.current, durationMs: Date.now() - t0.current, items: [], score: right, extra: { questions: asks } });
    }
    return (
      <div className="panel col fade-in">
        <h2>{t(L('Lesson complete', 'Ders tamamlandı'))} — {t(lesson.title)}</h2>
        <div className="small">{t(Lf('{0} of {1} exercises right on the first try.', '{1} alıştırmanın {0} tanesi ilk denemede doğru.', right, asks))}</div>
        <div className="row wrap">
          {onPlay && <button className="btn primary" onClick={onPlay}>{t(L('Now play level 1', 'Şimdi seviye 1’i oyna'))} →</button>}
          <button className="btn ghost" onClick={onDone}>{t(L('Back', 'Geri'))}</button>
          <button className="btn ghost" onClick={() => { setI(0); setRight(0); saved.current = false; t0.current = Date.now(); }}>{t(L('Repeat the lesson', 'Dersi tekrarla'))}</button>
        </div>
      </div>
    );
  }

  const s = steps[i];
  const isIdea = s.kind === 'idea';
  const check = () => {
    if (result != null) return;
    let ok = false;
    if (s.kind === 'num') ok = checkNum(s, input);
    if (s.kind === 'choice') ok = choice === s.correct;
    setResult(ok);
    if (ok && !hint) setRight(right + 1);
  };
  const retry = () => { setResult(null); setInput(''); setChoice(null); };

  return (
    <div className="panel col fade-in" style={isIdea ? { borderColor: 'var(--accent)' } : undefined}>
      <div className="row between">
        <span className="tiny faint">{t(lesson.title)} · {i + 1}/{steps.length}</span>
        <button className="btn ghost sm" onClick={onDone}>{t(L('Close', 'Kapat'))}</button>
      </div>
      <div className="timerbar" style={{ maxWidth: '100%' }}><div style={{ width: `${(i / steps.length) * 100}%` }} /></div>
      {isIdea && <span className="tag" style={{ alignSelf: 'flex-start' }}>💡 {t(L('Intuition', 'Sezgi'))}</span>}
      <h3 style={{ margin: 0 }}>{t(s.title)}</h3>
      <div style={{ fontSize: '1.05em', lineHeight: 1.55 }}><RichText text={t(s.body)} /></div>

      {(s.kind === 'read' || s.kind === 'idea') && <div className="row"><button className="btn primary" autoFocus onClick={next}>{t(L('Continue', 'Devam'))} →</button></div>}

      {s.kind === 'num' && (
        <form className="row wrap" onSubmit={(e) => { e.preventDefault(); result == null ? check() : result ? next() : retry(); }}>
          <input className="input mono" style={{ width: 160 }} inputMode="decimal" value={input} disabled={result != null} autoFocus onChange={(e) => setInput(e.target.value)} aria-label={t(L('Your answer', 'Cevabınız'))} />
          {result == null && <button className="btn primary" type="submit" disabled={!input.trim()}>{t(L('Check', 'Kontrol et'))}</button>}
        </form>
      )}
      {s.kind === 'choice' && (
        <div className="col gap-s">
          {s.choices.map((c, k) => (
            <button key={k} className={`list-item ${choice === k ? 'active' : ''}`} disabled={result != null} onClick={() => setChoice(k)}>
              <RichText text={t(c)} />
            </button>
          ))}
          {result == null && <div className="row"><button className="btn primary" disabled={choice == null} onClick={check}>{t(L('Check', 'Kontrol et'))}</button></div>}
        </div>
      )}

      {(s.kind === 'num' || s.kind === 'choice') && (
        <>
          {result == null && !hint && <button className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={() => setHint(true)}>{t(L('Hint', 'İpucu'))}</button>}
          {hint && result == null && <div className="small muted"><RichText text={`💬 ${t(s.hint)}`} /></div>}
          {result != null && (
            <div className="col gap-s" role="status">
              <div className={result ? 'green' : 'red'}><strong>{result ? t(L('Right.', 'Doğru.')) : t(L('Not quite.', 'Tam değil.'))}</strong> {!result && s.kind === 'num' && <span className="mono">{t(L('Answer', 'Cevap'))}: {String(s.answer).replace('.', dec)}</span>}</div>
              <div className="small"><RichText text={t(s.explain)} /></div>
              <div className="row">
                <button className="btn primary" autoFocus onClick={next}>{t(L('Continue', 'Devam'))} →</button>
                {!result && <button className="btn ghost" onClick={retry}>{t(L('Try again', 'Tekrar dene'))}</button>}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}


export function Glossary({ onClose }: { onClose: () => void }) {
  const t = useT();
  return (
    <div className="panel col fade-in">
      <div className="row between"><h2>{t(L('Glossary', 'Terimler sözlüğü'))}</h2><button className="btn ghost sm" onClick={onClose}>{t(L('Close', 'Kapat'))}</button></div>
      <table className="t data">
        <thead><tr><th>{t(L('Term', 'Terim'))}</th><th>{t(L('Turkish', 'Türkçe'))}</th><th>{t(L('Meaning', 'Anlamı'))}</th></tr></thead>
        <tbody>{GLOSSARY.map((g) => <tr key={g.term}><td><strong>{g.term}</strong></td><td>{g.tr}</td><td><RichText text={t(g.def)} /></td></tr>)}</tbody>
      </table>
    </div>
  );
}
