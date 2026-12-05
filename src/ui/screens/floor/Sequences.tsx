/** Number sequences: adaptive practice and timed tests. Every answer is saved as it is given. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Rng } from '../../../core/rng';
import { activeNow } from '../../../core/clock';
import { appendItem, beginSession, endSession } from '../../../core/store';
import { L, Lf, UI, useT } from '../../../i18n';
import { isTouch, NumPad, Seg, Stat } from '../../components/kit';
import { useSettings } from '../../components/useSettings';
import { checkSeq, FAMILIES, mixedLevel, SEQ_TESTS, seqQuestion, seqText, type SeqQ, type SeqTest } from '../../../engines/floor/seq';
import { FLOOR_KEY, LevelPicker, useFloorLevel } from './common';

interface Entry { q: SeqQ; given: string; correct: boolean; skipped: boolean; ms: number }

export function SequencesGame({ onExit }: { onExit: () => void }) {
  const t = useT();
  const [level, setLevel] = useFloorLevel('seq', 10);
  const [mode, setMode] = useState<'practice' | SeqTest['id']>('practice');
  const [missing, setMissing] = useState(true);
  const [run, setRun] = useState<{ test: SeqTest | null; seed: number } | null>(null);

  if (run) return <Runner key={run.seed} test={run.test} seed={run.seed} level={level} missing={missing} onLevel={setLevel} onExit={() => setRun(null)} />;
  const test = SEQ_TESTS.find((x) => x.id === mode) ?? null;
  return (
    <div className="panel col">
      <div className="row between"><h2>{t(L('Number sequences', 'Sayı dizileri'))}</h2><button className="btn ghost sm" onClick={onExit}>{t(UI.back)}</button></div>
      <Seg value={mode} onChange={setMode} options={[{ v: 'practice', label: t(L('Adaptive practice', 'Uyarlamalı pratik')) }, ...SEQ_TESTS.map((x) => ({ v: x.id, label: t(x.name) }))]} />
      {mode === 'practice' ? (
        <>
          <LevelPicker level={level} max={10} notes={Array.from({ length: 10 }, (_, k) => Lf('{0} rule families', '{0} kural ailesi', FAMILIES.filter((f) => f.min <= k + 1).length))} onPick={setLevel} />
          <div className="small muted">{t(L('4 right in a row moves you up a level, 2 wrong in a row moves you down — automatically.', 'Art arda 4 doğru bir seviye yukarı, art arda 2 yanlış bir seviye aşağı — otomatik.'))}</div>
        </>
      ) : test && (
        <div className="small muted">{t(test.questions ? Lf('{0} questions, {1} minutes; difficulty ramps up through the test.', '{0} soru, {1} dakika; zorluk test boyunca artar.', test.questions, test.seconds / 60) : Lf('{0} minutes, as many as you can.', '{0} dakika, olabildiğince çok.', test.seconds / 60))} {test.source && <span className="faint">{t(test.source)}</span>}</div>
      )}
      <label className="row small"><input type="checkbox" checked={missing} onChange={() => setMissing(!missing)} />{t(L('Include missing-term questions', 'Eksik terim sorularını da kat'))}</label>
      <div className="row"><button className="btn primary" onClick={() => setRun({ test, seed: Rng.freshSeed() })}>{t(L('Start', 'Başla'))}</button></div>
    </div>
  );
}

function Runner({ test, seed, level, missing, onLevel, onExit }: { test: SeqTest | null; seed: number; level: number; missing: boolean; onLevel: (lv: number) => void; onExit: () => void }) {
  const t = useT();
  const settings = useSettings();
  const keypad = settings.keypad === 'always' || (settings.keypad === 'auto' && isTouch());
  const [i, setI] = useState(0);
  const [lv, setLv] = useState(level);
  const [input, setInput] = useState('');
  const [entries, setEntries] = useState<Entry[]>([]);
  const [fb, setFb] = useState<Entry | null>(null);
  const [now, setNow] = useState(activeNow());
  const sid = useRef<string | null>(null);
  const t0 = useRef(activeNow()), qStart = useRef(activeNow());
  const done = useRef(false);
  const n = test?.questions ?? null;

  const qLevel = test ? (n ? mixedLevel(i, n) : Math.min(10, 2 + Math.floor(i / 3))) : lv;
  const useMissing = missing && new Rng(seed + i * 17).bool(test ? test.missingShare : 0.25);
  const q = useMemo(() => seqQuestion(qLevel, (seed + i * 7919) >>> 0, useMissing), [qLevel, seed, i, useMissing]);
  const elapsed = now - t0.current;
  const left = test ? Math.max(0, test.seconds * 1000 - elapsed) : null;

  const finish = () => {
    if (done.current) return;
    done.current = true;
    if (sid.current) endSession(sid.current, { score: entries.filter((e) => e.correct).length, extra: { right: entries.filter((e) => e.correct).length, answered: entries.filter((e) => !e.skipped).length, level: lv } });
    setNow(activeNow());
  };

  useEffect(() => { const h = setInterval(() => setNow(activeNow()), 250); return () => clearInterval(h); }, []);
  useEffect(() => { if (left != null && left <= 0) finish(); });
  useEffect(() => () => { if (!done.current && sid.current) endSession(sid.current, { status: 'incomplete' }); }, []);

  const answer = (raw: string, skipped = false) => {
    if (done.current || fb) return;
    if (!skipped && !raw.trim()) return;
    if (!sid.current) sid.current = beginSession({ module: 'arena', game: FLOOR_KEY('seq'), mode: test?.id ?? 'practice', startedAt: Date.now(), levels: [lv] });
    const correct = !skipped && checkSeq(q, raw);
    const e: Entry = { q, given: raw, correct, skipped, ms: activeNow() - qStart.current };
    const all = [...entries, e];
    setEntries(all);
    appendItem(sid.current, { prompt: seqText(q), answer: q.answer.toString(), given: raw, correct, ms: Math.round(e.ms), category: q.family, difficulty: q.level, t: Date.now(), ...(skipped ? { errorTag: 'skipped' } : {}) }, all.length - 1, { score: all.filter((x) => x.correct).length });
    if (!test) {
      // adaptive: 4 right in a row up, 2 wrong in a row down
      const tail = all.slice(-4);
      if (tail.length === 4 && tail.every((x) => x.correct) && lv < 10 && all.slice(-4).every((x) => x.q.level === lv)) { setLv(lv + 1); onLevel(lv + 1); }
      const t2 = all.slice(-2);
      if (t2.length === 2 && t2.every((x) => !x.correct) && lv > 1 && t2.every((x) => x.q.level === lv)) { setLv(lv - 1); onLevel(lv - 1); }
      setFb(e);
    } else {
      next(all.length);
    }
    setInput('');
  };
  const next = (count = entries.length) => {
    setFb(null);
    qStart.current = activeNow();
    if (n && count >= n) { finish(); return; }
    setI((x) => x + 1);
  };

  const right = entries.filter((e) => e.correct).length;

  if (done.current) {
    const fams = Object.entries(entries.reduce<Record<string, { n: number; ok: number }>>((a, e) => { (a[e.q.family] ??= { n: 0, ok: 0 }).n++; if (e.correct) a[e.q.family].ok++; return a; }, {})).sort((x, y) => x[1].ok / x[1].n - y[1].ok / y[1].n);
    return (
      <div className="col fade-in">
        <div className="panel">
          <div className="row between mb"><h2>{test ? t(test.name) : t(L('Practice', 'Pratik'))} — {t(L('result', 'sonuç'))}</h2><button className="btn ghost" onClick={onExit}>{t(UI.back)}</button></div>
          <div className="grid g4">
            <Stat k={t(L('Correct', 'Doğru'))} v={n ? `${right}/${n}` : right} tone="green" />
            <Stat k={t(L('Accuracy', 'Doğruluk'))} v={`${Math.round((right / Math.max(1, entries.filter((e) => !e.skipped).length)) * 100)}%`} />
            <Stat k={t(L('Time per question', 'Soru başına süre'))} v={`${(entries.reduce((a, e) => a + e.ms, 0) / Math.max(1, entries.length) / 1000).toFixed(1)} s`} />
            {!test && <Stat k={t(L('Level now', 'Şu anki seviye'))} v={lv} />}
          </div>
        </div>
        <div className="panel small">
          <h3>{t(L('By rule family', 'Kural ailesine göre'))}</h3>
          <table className="t data"><thead><tr><th>{t(L('Family', 'Aile'))}</th><th>{t(L('Right', 'Doğru'))}</th></tr></thead>
            <tbody>{fams.map(([f, v]) => <tr key={f}><td>{t(FAMILIES.find((x) => x.id === f)!.name)}</td><td className="mono">{v.ok}/{v.n}</td></tr>)}</tbody></table>
          <h3 className="mt">{t(L('Review', 'İnceleme'))}</h3>
          <table className="t data"><thead><tr><th>{t(L('Sequence', 'Dizi'))}</th><th>{t(L('You', 'Siz'))}</th><th>{t(L('Answer', 'Cevap'))}</th><th>{t(L('Rule', 'Kural'))}</th></tr></thead>
            <tbody>{entries.filter((e) => !e.correct).map((e, k) => <tr key={k}><td className="mono">{seqText(e.q)}</td><td className="mono red">{e.skipped ? t(L('skipped', 'atlandı')) : e.given}</td><td className="mono">{e.q.answer.toString()}</td><td>{t(e.q.rule)}</td></tr>)}</tbody></table>
        </div>
      </div>
    );
  }

  return (
    <div className="col fade-in">
      <div className="row between">
        <strong>{test ? t(test.name) : t(Lf('Practice · level {0}', 'Pratik · seviye {0}', lv))}</strong>
        <button className="btn sm ghost" onClick={finish}>{t(L('End', 'Bitir'))}</button>
      </div>
      <div className="stage">
        <div className="hud-bar">
          {left != null && <Stat k={t(L('Time left', 'Kalan süre'))} v={<span className="mono">{Math.floor(left / 60000)}:{String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}</span>} />}
          <Stat k={t(L('Question', 'Soru'))} v={<span className="mono">{n ? `${i + 1}/${n}` : i + 1}</span>} />
          <Stat k={t(L('Correct', 'Doğru'))} v={<span className="mono">{right}</span>} />
        </div>
        <div className="stage-screen">
          <div className="small muted" style={{ textAlign: 'center' }}>{q.missingAt < q.terms.length - 1 ? t(L('Find the missing term', 'Eksik terimi bulun')) : t(L('Find the next term', 'Sonraki terimi bulun'))}</div>
          <div className={`prompt ${seqText(q).length > 34 ? 'text' : ''}`} style={{ margin: '0 auto' }}>{seqText(q)}</div>
        </div>
        {fb ? (
          <div className="col small" role="status" style={{ maxWidth: 560 }}>
            <div className={fb.correct ? 'green' : 'red'}><strong>{fb.correct ? t(L('Correct.', 'Doğru.')) : t(Lf('Answer: {0}', 'Cevap: {0}', fb.q.answer.toString()))}</strong></div>
            <div>{t(L('Rule', 'Kural'))}: {t(fb.q.rule)}</div>
            <button className="btn primary" autoFocus onClick={() => next()}>{t(L('Next', 'Sonraki'))} →</button>
          </div>
        ) : (
          <>
            <form style={{ width: '100%', maxWidth: 420 }} onSubmit={(e) => { e.preventDefault(); answer(input); }}>
              <input className="input big" value={input} autoFocus={!keypad} inputMode={keypad ? 'none' : 'text'} autoComplete="off" aria-label={t(L('Your answer', 'Cevabınız'))} onChange={(e) => setInput(e.target.value)} />
            </form>
            {keypad && <NumPad value={input} onChange={setInput} onEnter={() => answer(input)} extra={['-', '/']} />}
            <div className="row gap-s">
              <button className="btn sm ghost" onClick={() => answer('', true)}>{t(L('Skip', 'Atla'))}</button>
              <span className="tiny faint">{t(L('Integer or fraction (a/b). Enter submits.', 'Tam sayı veya kesir (a/b). Enter gönderir.'))}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
