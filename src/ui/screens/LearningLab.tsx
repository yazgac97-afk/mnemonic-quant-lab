/**
 * Learning Science Lab (phase 2). Five two-arm experiments measured on the learner's own answers, a confidence rating
 * before every answer, calibration across all runs, and flags for illusions of competence. Small samples are labelled.
 */
import { useMemo, useState } from 'react';
import { Rng } from '../../core/rng';
import { recordSession, setState, uid, useAppState } from '../../core/store';
import { L, Lf, useLang, useT } from '../../i18n';
import { WORDS } from '../../engines/memory/memory';
import { armStats, calibration, illusions, makePairs, recognitionOptions, sameWord, shuffle, spacingSchedule, type Conf, type ExpKind, type Illusion, type Pair, type Rated } from '../../engines/lsl';
import { BOOKS } from '../../data/books';
import { buildQuestion } from '../../engines/registry';
import { checkAnswer } from '../../engines/math/check';
import { RichText } from '../components/kit';
import { ModuleHeader } from '../components/visual';
import type { ScreenProps } from '../routes';

const EXP: { id: ExpKind; name: L; a: L; b: L; what: L; source: L }[] = [
  { id: 'reread', name: L('Rereading vs active recall', 'Tekrar okuma ve aktif hatırlama'), a: L('Reread 3×', '3× tekrar oku'), b: L('Read once + 2 recall rounds', 'Bir kez oku + 2 hatırlama turu'), what: L('10 word pairs. Half you reread three times; half you read once, then try to recall twice. After a short distraction, a test on all ten.', '10 kelime çifti. Yarısını üç kez okursun; yarısını bir kez okuyup iki kez hatırlamaya çalışırsın. Kısa bir oyalanmadan sonra onunun hepsinden test.'), source: L('Make It Stick, ch. 1–2 (retrieval practice vs rereading).', 'Make It Stick, böl. 1–2 (geri getirme pratiği ve tekrar okuma).') },
  { id: 'spacing', name: L('Massed vs spaced', 'Yığılmış ve aralıklı'), a: L('Massed (3 in a row)', 'Yığılmış (art arda 3)'), b: L('Spaced (3 spread out)', 'Aralıklı (3, dağınık)'), what: L('10 pairs, each shown three times. Half appear three times in a row; half are spread across the session. Then a test.', '10 çift, her biri üç kez gösterilir. Yarısı art arda üç kez, yarısı oturuma yayılmış gelir. Sonra test.'), source: L('Make It Stick, ch. 3; A Mind for Numbers, ch. 4 (spacing).', 'Make It Stick, böl. 3; A Mind for Numbers, böl. 4 (aralıklama).') },
  { id: 'interleave', name: L('Blocked vs interleaved', 'Bloklu ve karışık'), a: L('Blocked practice', 'Bloklu pratik'), b: L('Interleaved practice', 'Karışık pratik'), what: L('Four kinds of mental-maths problem. Two you practise in blocks (all of one kind, then the other); two you practise mixed. Then a mixed test of all four.', 'Dört tür zihinsel matematik sorusu. İkisini bloklar halinde (önce hep biri, sonra diğeri), ikisini karışık çalışırsın. Sonra dördünden karışık test.'), source: L('Make It Stick, ch. 3 (interleaving); A Mind for Numbers, ch. 6.', 'Make It Stick, böl. 3 (karıştırma); A Mind for Numbers, böl. 6.') },
  { id: 'recognition', name: L('Recognition vs recall', 'Tanıma ve hatırlama'), a: L('Recognise (pick from 4)', 'Tanı (4\'ten seç)'), b: L('Recall (type it)', 'Hatırla (yaz)'), what: L('12 pairs, studied once. Half are tested by picking the answer from four; half by typing it from the cue alone.', '12 çift, bir kez çalışılır. Yarısı dört seçenekten seçerek, yarısı yalnız ipucundan yazarak test edilir.'), source: L('Make It Stick, ch. 1 (fluency and recognition feel like knowing).', 'Make It Stick, böl. 1 (akıcılık ve tanıma bilmek gibi hissettirir).') },
  { id: 'familiarity', name: L('Familiarity vs understanding', 'Aşinalık ve anlama'), a: L('Your rating, then the question', 'Önce puanın, sonra soru'), b: L('—', '—'), what: L('Six chapters from your book academies. For each, first rate how well you know it, then answer its question.', 'Kitap akademilerinden altı bölüm. Her biri için önce ne kadar bildiğini puanla, sonra sorusunu cevapla.'), source: L('A Mind for Numbers, ch. 6 and 15 (illusions of competence).', 'A Mind for Numbers, böl. 6 ve 15 (yeterlik yanılsamaları).') },
];
const CONF: { c: Conf; n: L }[] = [{ c: 'sure', n: L('Sure', 'Eminim') }, { c: 'maybe', n: L('Maybe', 'Belki') }, { c: 'guess', n: L('Guess', 'Tahmin') }];
const ILL: Record<Illusion, L> = {
  overconfident: L('Your “sure” answers are right less than 80% of the time — confidence runs ahead of accuracy.', '“Eminim” cevaplarının doğruluğu %80\'in altında — güven doğruluğun önüne geçiyor.'),
  'reread-felt-better': L('Rereading felt surer but you recalled less than with recall practice — the classic illusion of fluency.', 'Tekrar okuma daha emin hissettirdi ama hatırlama pratiğinden daha az hatırladın — klasik akıcılık yanılsaması.'),
  'recognition-gap': L('You recognise far more than you can recall — recognition overstates what you know.', 'Hatırlayabildiğinden çok daha fazlasını tanıyorsun — tanıma bildiğini abartıyor.'),
  'familiar-not-known': L('Chapters you rated “I know this” were often answered wrong — familiarity is not understanding.', '“Bunu biliyorum” dediğin bölümler sıkça yanlış cevaplandı — aşinalık anlama değildir.'),
};
const MATH_TYPES = ['pctOf', 'fracToDec', 'squareNear', 'reciprocal'];

type Item = { kind: 'cue'; pair: number } | { kind: 'rec'; pair: number; opts: string[] } | { kind: 'math'; gen: string; seed: number; arm: 'A' | 'B' } | { kind: 'book'; ch: string };
interface Run { kind: ExpKind; seed: number; pairs: Pair[]; phase: 'study' | 'filler' | 'test' | 'done'; step: number; studyOrder: (number | { gen: string; seed: number })[]; test: Item[]; answers: Rated[]; reads: number; fb: string | null; started: number }

function newRun(kind: ExpKind, lang: 'en' | 'tr'): Run {
  const seed = Rng.freshSeed() % 1e9; const r = new Rng(seed);
  const base: Run = { kind, seed, pairs: [], phase: 'study', step: 0, studyOrder: [], test: [], answers: [], reads: 0, fb: null, started: Date.now() };
  if (kind === 'reread') { const pairs = makePairs(WORDS[lang], 10, seed); const B = pairs.map((p, i) => (p.arm === 'B' ? i : -1)).filter((i) => i >= 0); return { ...base, pairs, studyOrder: [...B, ...B], test: shuffle(pairs.map((_, i) => ({ kind: 'cue', pair: i }) as Item), r) }; }
  if (kind === 'spacing') { const pairs = makePairs(WORDS[lang], 10, seed); return { ...base, pairs, studyOrder: spacingSchedule(pairs, 3, seed), test: shuffle(pairs.map((_, i) => ({ kind: 'cue', pair: i }) as Item), r) }; }
  if (kind === 'recognition') { const pairs = makePairs(WORDS[lang], 12, seed); return { ...base, pairs, test: shuffle(pairs.map((p, i) => (p.arm === 'A' ? { kind: 'rec', pair: i, opts: recognitionOptions(pairs, i, seed) } : { kind: 'cue', pair: i }) as Item), r) }; }
  if (kind === 'interleave') {
    const ty = shuffle(MATH_TYPES, r); const [a1, a2, b1, b2] = ty;
    const q = (gen: string, k: number) => ({ gen, seed: seed + k * 7919 });
    const blocked = [...[0, 1, 2, 3].map((k) => q(a1, k)), ...[4, 5, 6, 7].map((k) => q(a2, k))];
    const mixed = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => q(k % 2 ? b2 : b1, 100 + k));
    const test = shuffle([a1, a2, b1, b2].flatMap((g, gi) => [0, 1, 2].map((k) => ({ kind: 'math', gen: g, seed: seed + 5000 + gi * 100 + k, arm: gi < 2 ? 'A' : 'B' }) as Item)), r);
    return { ...base, studyOrder: r.bool() ? [...blocked, ...mixed] : [...mixed, ...blocked], test };
  }
  const chs = shuffle(BOOKS.flatMap((b) => b.chapters), r).slice(0, 6);
  return { ...base, phase: 'test', test: chs.map((c) => ({ kind: 'book', ch: c.id }) as Item) };
}

function ConfButtons({ onPick, disabled }: { onPick: (c: Conf) => void; disabled?: boolean }) {
  const t = useT();
  return <div className="row wrap gap-s"><span className="small muted">{t(L('How sure are you?', 'Ne kadar eminsin?'))}</span>{CONF.map((x) => <button key={x.c} type="button" className="btn sm" disabled={disabled} onClick={() => onPick(x.c)}>{t(x.n)}</button>)}</div>;
}

function Runner({ run, setRun, onExit }: { run: Run; setRun: (r: Run) => void; onExit: () => void }) {
  const t = useT();
  const [val, setVal] = useState('');
  const [conf, setConf] = useState<Conf | null>(null);
  const [filler, setFiller] = useState('');
  const fillStart = useMemo(() => 300 + new Rng(run.seed).int(0, 600), [run.seed]);
  const exp = EXP.find((e) => e.id === run.kind)!;
  const pairs = run.pairs;
  const stepOn = (extra: Partial<Run> = {}) => setRun(run.step + 1 >= run.studyOrder.length ? { ...run, ...extra, phase: 'filler', step: 0 } : { ...run, ...extra, step: run.step + 1 });
  const finish = (answers: Rated[]) => {
    const rec = { id: uid(), kind: run.kind, t: Date.now(), items: answers };
    setState((s) => { s.lsl = { runs: [...(s.lsl?.runs ?? []), rec] }; }, { durable: true });
    recordSession({ module: 'memory', game: `lsl:${run.kind}`, startedAt: run.started, durationMs: Date.now() - run.started, items: answers.map((a, i) => ({ prompt: `${run.kind}#${i}`, answer: a.arm, given: a.conf, correct: a.ok, ms: 0, category: `lsl:${a.arm}`, difficulty: 1 })), score: answers.filter((a) => a.ok).length });
    setRun({ ...run, answers, phase: 'done' });
  };
  // ------------------------------------------------ study
  if (run.phase === 'study') {
    if (run.kind === 'reread') {
      const A = pairs.filter((p) => p.arm === 'A');
      if (run.reads < 3) return (
        <div className="col">
          <div className="small muted">{t(Lf('Read these pairs carefully. Reading {0} of 3.', 'Bu çiftleri dikkatle oku. Okuma {0} / 3.', run.reads + 1))}</div>
          <div className="panel col gap-s">{A.map((p, i) => <div key={i} className="mono">{p.cue} — <b>{p.target}</b></div>)}</div>
          <button className="btn primary" onClick={() => setRun({ ...run, reads: run.reads + 1 })}>{run.reads < 2 ? t(L('Read again', 'Tekrar oku')) : t(L('Done reading', 'Okuma bitti'))}</button>
        </div>
      );
      if (run.step === 0 && run.reads === 3) return (
        <div className="col">
          <div className="small muted">{t(L('Now read these pairs once. Then you will try to recall them twice.', 'Şimdi bu çiftleri bir kez oku. Sonra iki kez hatırlamaya çalışacaksın.'))}</div>
          <div className="panel col gap-s">{pairs.filter((p) => p.arm === 'B').map((p, i) => <div key={i} className="mono">{p.cue} — <b>{p.target}</b></div>)}</div>
          <button className="btn primary" onClick={() => setRun({ ...run, reads: 4 })}>{t(L('Start recalling', 'Hatırlamaya başla'))}</button>
        </div>
      );
      const idx = run.studyOrder[run.step] as number;
      const p = pairs[idx];
      return (
        <div className="col">
          <div className="small muted">{t(Lf('Recall round {0} of 2 · {1}/{2}', 'Hatırlama turu {0} / 2 · {1}/{2}', run.step < run.studyOrder.length / 2 ? 1 : 2, (run.step % (run.studyOrder.length / 2)) + 1, run.studyOrder.length / 2))}</div>
          <div className="panel mono">{p.cue} — ?</div>
          {run.fb == null ? (
            <form className="row gap-s" onSubmit={(e) => { e.preventDefault(); setRun({ ...run, fb: sameWord(val, p.target) ? '✓' : `✗ ${p.target}` }); }}>
              <input className="input" autoFocus value={val} onChange={(e) => setVal(e.target.value)} style={{ flex: 1 }} /><button className="btn primary">{t(L('Check', 'Kontrol'))}</button>
            </form>
          ) : (
            <div className="col"><div className={`feedback ${run.fb === '✓' ? 'ok' : 'bad'}`}>{run.fb}</div><button className="btn primary" autoFocus onClick={() => { setVal(''); stepOn({ fb: null }); }}>{t(L('Next', 'Sonraki'))}</button></div>
          )}
        </div>
      );
    }
    if (run.kind === 'spacing') {
      const idx = run.studyOrder[run.step] as number;
      const p = pairs[idx];
      return (
        <div className="col">
          <div className="small muted">{t(Lf('Study {0} / {1}. Read the pair, then go on.', 'Çalışma {0} / {1}. Çifti oku, sonra devam et.', run.step + 1, run.studyOrder.length))}</div>
          <div className="panel mono" style={{ fontSize: '1.2em' }}>{p.cue} — <b>{p.target}</b></div>
          <button className="btn primary" autoFocus onClick={() => stepOn()}>{t(L('Next', 'Sonraki'))}</button>
        </div>
      );
    }
    if (run.kind === 'recognition') return (
      <div className="col">
        <div className="small muted">{t(L('Study these 12 pairs once, at your own pace.', 'Bu 12 çifti kendi hızında bir kez çalış.'))}</div>
        <div className="panel col gap-s">{pairs.map((p, i) => <div key={i} className="mono">{p.cue} — <b>{p.target}</b></div>)}</div>
        <button className="btn primary" onClick={() => setRun({ ...run, phase: 'filler' })}>{t(L('Done', 'Bitti'))}</button>
      </div>
    );
    if (run.kind === 'interleave') {
      const it = run.studyOrder[run.step] as { gen: string; seed: number };
      const q = buildQuestion(it.gen, it.seed, 4);
      return (
        <div className="col">
          <div className="small muted">{t(Lf('Practice {0} / {1}', 'Pratik {0} / {1}', run.step + 1, run.studyOrder.length))}</div>
          <div className="panel"><RichText text={t(q.prompt)} /></div>
          {run.fb == null ? (
            <form className="row gap-s" onSubmit={(e) => { e.preventDefault(); const ok = checkAnswer(q, val).ok; setRun({ ...run, fb: ok ? '✓' : `✗ ${t(q.answerText)}` }); }}>
              <input className="input mono" autoFocus inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} style={{ flex: 1 }} /><button className="btn primary">{t(L('Check', 'Kontrol'))}</button>
            </form>
          ) : (
            <div className="col"><div className={`feedback ${run.fb === '✓' ? 'ok' : 'bad'}`}>{run.fb}</div><button className="btn primary" autoFocus onClick={() => { setVal(''); stepOn({ fb: null }); }}>{t(L('Next', 'Sonraki'))}</button></div>
          )}
        </div>
      );
    }
  }
  // ------------------------------------------------ filler
  if (run.phase === 'filler') return (
    <div className="col">
      <div className="small muted">{t(Lf('Short distraction: count backwards from {0} in steps of 3. Type as many as you like, then go on (not scored).', 'Kısa oyalanma: {0}\'dan 3\'er 3\'er geriye say. İstediğin kadar yaz, sonra devam et (puanlanmaz).', fillStart))}</div>
      <textarea rows={3} className="mono" value={filler} onChange={(e) => setFiller(e.target.value)} />
      <button className="btn primary" onClick={() => setRun({ ...run, phase: 'test', step: 0 })}>{t(L('Start the test', 'Teste başla'))}</button>
    </div>
  );
  // ------------------------------------------------ test
  if (run.phase === 'test') {
    const it = run.test[run.step];
    const record = (ok: boolean, arm: 'A' | 'B', c: Conf, fb: string) => setRun({ ...run, answers: [...run.answers, { arm, ok, conf: c }], fb });
    const nextBtn = <button className="btn primary" autoFocus onClick={() => { setVal(''); setConf(null); if (run.step + 1 >= run.test.length) finish(run.answers); else setRun({ ...run, fb: null, step: run.step + 1 }); }}>{t(L('Next', 'Sonraki'))}</button>;
    const head = <div className="small muted">{t(exp.name)} · {run.step + 1} / {run.test.length}</div>;
    if (it.kind === 'cue') {
      const p = pairs[it.pair];
      return (
        <div className="col">{head}
          <div className="panel mono">{p.cue} — ?</div>
          {run.fb == null ? (<><input className="input" autoFocus value={val} onChange={(e) => setVal(e.target.value)} placeholder={t(L('type the word, then rate your confidence to submit', 'kelimeyi yaz, sonra göndermek için güvenini puanla'))} /><ConfButtons onPick={(c) => record(sameWord(val, p.target), p.arm, c, sameWord(val, p.target) ? '✓' : `✗ ${p.target}`)} /></>)
            : (<><div className={`feedback ${run.fb === '✓' ? 'ok' : 'bad'}`}>{run.fb}</div>{nextBtn}</>)}
        </div>
      );
    }
    if (it.kind === 'rec') {
      const p = pairs[it.pair];
      return (
        <div className="col">{head}
          <div className="panel mono">{p.cue} — ?</div>
          {run.fb == null ? (<>
            <div className="row wrap gap-s">{it.opts.map((o) => <button key={o} className={`btn ${val === o ? 'primary' : ''}`} onClick={() => setVal(o)}>{o}</button>)}</div>
            <ConfButtons disabled={!val} onPick={(c) => record(val === p.target, 'A', c, val === p.target ? '✓' : `✗ ${p.target}`)} />
          </>) : (<><div className={`feedback ${run.fb === '✓' ? 'ok' : 'bad'}`}>{run.fb}</div>{nextBtn}</>)}
        </div>
      );
    }
    if (it.kind === 'math') {
      const q = buildQuestion(it.gen, it.seed, 4);
      return (
        <div className="col">{head}
          <div className="panel"><RichText text={t(q.prompt)} /></div>
          {run.fb == null ? (<><input className="input mono" autoFocus inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} /><ConfButtons onPick={(c) => { const ok = checkAnswer(q, val).ok; record(ok, it.arm, c, ok ? '✓' : `✗ ${t(q.answerText)}`); }} /></>)
            : (<><div className={`feedback ${run.fb === '✓' ? 'ok' : 'bad'}`}>{run.fb}</div>{nextBtn}</>)}
        </div>
      );
    }
    const ch = BOOKS.flatMap((b) => b.chapters).find((c) => c.id === it.ch)!;
    return (
      <div className="col">{head}
        <div className="panel"><b>{t(ch.title)}</b><div className="small muted">{t(ch.ref)}</div></div>
        {conf == null ? (
          <div className="row wrap gap-s"><span className="small muted">{t(L('How well do you know this chapter?', 'Bu bölümü ne kadar biliyorsun?'))}</span>
            {[{ c: 'sure' as Conf, n: L('I know it', 'Biliyorum') }, { c: 'maybe' as Conf, n: L('Partly', 'Kısmen') }, { c: 'guess' as Conf, n: L('Not really', 'Pek değil') }].map((x) => <button key={x.c} className="btn sm" onClick={() => setConf(x.c)}>{t(x.n)}</button>)}
          </div>
        ) : run.fb == null ? (
          <div className="col"><RichText text={t(ch.q.md)} />
            <div className="col gap-s">{ch.q.choices.map((c, i) => <button key={i} className="btn" style={{ justifyContent: 'flex-start' }} onClick={() => record(i === ch.q.correct, 'A', conf, i === ch.q.correct ? '✓' : `✗ ${typeof ch.q.choices[ch.q.correct] === 'string' ? ch.q.choices[ch.q.correct] : t(ch.q.choices[ch.q.correct] as L)}`)}><RichText text={typeof c === 'string' ? c : t(c)} /></button>)}</div>
          </div>
        ) : (<><div className={`feedback ${run.fb === '✓' ? 'ok' : 'bad'}`}>{run.fb}</div><RichText text={t(ch.q.why)} />{nextBtn}</>)}
      </div>
    );
  }
  // ------------------------------------------------ result
  const a = armStats(run.answers, 'A'), b = armStats(run.answers, 'B');
  return (
    <div className="col">
      <h3>{t(exp.name)}</h3>
      <ArmTable a={a} b={b} exp={exp} />
      <div className="small faint">{t(Lf('One run is a small sample ({0} answers). Repeat it a few times before drawing conclusions; the Results tab pools every run.', 'Tek bir deneme küçük bir örnektir ({0} cevap). Sonuç çıkarmadan önce birkaç kez tekrarla; Sonuçlar sekmesi tüm denemeleri birleştirir.', run.answers.length))}</div>
      <button className="btn primary" onClick={onExit}>{t(L('Done', 'Bitti'))}</button>
    </div>
  );
}

function ArmTable({ a, b, exp }: { a: ReturnType<typeof armStats>; b: ReturnType<typeof armStats>; exp: (typeof EXP)[number] }) {
  const t = useT();
  const pc = (x: number | null) => (x == null ? '—' : `${Math.round(x * 100)}%`);
  return (
    <table className="t small"><thead><tr><th></th><th>{t(L('Correct', 'Doğru'))}</th><th>{t(L('Rated “sure”', '“Eminim” dedin'))}</th></tr></thead><tbody>
      <tr><td>{t(exp.a)}</td><td className="mono">{a.k}/{a.n} · {pc(a.acc)}</td><td className="mono">{pc(a.n ? a.sure : null)}</td></tr>
      {b.n > 0 && <tr><td>{t(exp.b)}</td><td className="mono">{b.k}/{b.n} · {pc(b.acc)}</td><td className="mono">{pc(b.n ? b.sure : null)}</td></tr>}
    </tbody></table>
  );
}

function Results() {
  const t = useT();
  const runs = useAppState((s) => s.lsl?.runs ?? []);
  const cal = calibration(runs);
  const ill = illusions(runs);
  if (!runs.length) return <div className="empty">{t(L('No experiment yet. Run one from the Experiments tab.', 'Henüz deney yok. Deneyler sekmesinden birini çalıştır.'))}</div>;
  return (
    <div className="col">
      <div className="panel col"><strong>{t(L('Confidence vs accuracy (all runs)', 'Güven ve doğruluk (tüm denemeler)'))}</strong>
        <table className="t small"><tbody>{CONF.map((x) => <tr key={x.c}><td>{t(x.n)}</td><td className="mono">{cal[x.c].n}</td><td className="mono">{cal[x.c].acc == null ? '—' : `${Math.round(cal[x.c].acc! * 100)}%`}</td></tr>)}</tbody></table>
        <div className="small faint">{t(L('Well calibrated: “sure” is right nearly always, “guess” much less often.', 'İyi kalibre: “eminim” neredeyse her zaman doğru, “tahmin” çok daha az.'))}</div>
      </div>
      {ill.length > 0 ? <div className="panel col"><strong>{t(L('Illusions of competence found in your data', 'Verinde bulunan yeterlik yanılsamaları'))}</strong>{ill.map((x) => <div key={x} className="small">⚠ {t(ILL[x])}</div>)}</div>
        : <div className="small faint">{t(L('No illusion flagged yet (each flag needs at least 6 answers in the groups it compares).', 'Henüz işaretlenen yanılsama yok (her işaret karşılaştırdığı gruplarda en az 6 cevap ister).'))}</div>}
      {EXP.map((e) => { const items = runs.filter((r) => r.kind === e.id).flatMap((r) => r.items); if (!items.length) return null; return <div key={e.id} className="panel col"><strong>{t(e.name)} · {runs.filter((r) => r.kind === e.id).length}×</strong><ArmTable a={armStats(items, 'A')} b={armStats(items, 'B')} exp={e} /></div>; })}
    </div>
  );
}

export default function LearningLab(_: ScreenProps) {
  const t = useT();
  const lang = useLang();
  const [tab, setTab] = useState<'exp' | 'res'>('exp');
  const [run, setRun] = useState<Run | null>(null);
  const n = useAppState((s) => s.lsl?.runs.length ?? 0);
  if (run) return <div className="col fade-in"><div className="row between"><strong>{t(EXP.find((e) => e.id === run.kind)!.name)}</strong><button className="btn sm ghost" onClick={() => setRun(null)}>{t(L('Quit', 'Çık'))}</button></div><Runner run={run} setRun={setRun} onExit={() => { setRun(null); setTab('res'); }} /></div>;
  return (
    <div className="col fade-in">
      <ModuleHeader id="lsl" chips={[{ k: t(L('Runs', 'Deneme')), v: n }]} />
      <div className="tabbar sticky">{([['exp', L('Experiments', 'Deneyler')], ['res', L('Results', 'Sonuçlar')]] as const).map(([k, nm]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t(nm)}</button>)}</div>
      {tab === 'res' ? <Results /> : (
        <div className="col">
          <div className="small muted">{t(L('Each experiment compares two ways of studying on you. You rate your confidence before every answer, so the lab can also show whether your feeling of knowing matches your results.', 'Her deney iki çalışma yolunu senin üzerinde karşılaştırır. Her cevaptan önce güvenini puanlarsın; böylece laboratuvar bilme hissinin sonuçlarınla uyuşup uyuşmadığını da gösterir.'))}</div>
          {EXP.map((e) => (
            <div key={e.id} className="panel col" style={{ gap: 6 }}>
              <strong>{t(e.name)}</strong>
              <div className="small">{t(e.what)}</div>
              <div className="small faint">{t(L('From', 'Kaynak'))}: {t(e.source)}</div>
              <button className="btn primary" onClick={() => setRun(newRun(e.id, lang === 'tr' ? 'tr' : 'en'))}>{t(L('Run it', 'Çalıştır'))}</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
