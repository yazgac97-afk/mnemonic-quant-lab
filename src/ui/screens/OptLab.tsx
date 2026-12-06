/**
 * Option Structures Lab: every strategy from Cohen (The Bible of Options Strategies) and Overby (The Options
 * Playbook) — learn the notes, see the exact payoff and greeks, and get tested with generated numerical
 * examples (solution, rationale and an AI tutor on demand). All numbers are computed by the engine.
 */
import { useMemo, useState } from 'react';
import { L, useLang, useT } from '../../i18n';
import { LabHero } from '../components/LabHero';
import { Markdown } from '../components/Markdown';
import { useAppState } from '../../core/store';
import type { ScreenProps } from '../routes';
import { STRUCTS, FAMILY_NAME, type Family } from '../../engines/optstruct/catalog';
import { genOQ, GENERAL_QTYPES, QTYPE_NAME, STRUCT_QTYPES, type QType } from '../../engines/optstruct/questions';
import { COHEN_CHAPTERS, COHEN_NOTES } from '../../data/books/options/cohen';
import { OVERBY_BACK, OVERBY_FRONT, OVERBY_NOTES } from '../../data/books/options/overby';
import { PASS_CHAPTERS } from '../../data/books/options/passarelli';
import { Detail, instFromExample } from './optlab/Detail';
import { Runner } from './optlab/Runner';

type Tab = 'learn' | 'structs' | 'practice' | 'test' | 'book';
interface Lesson { id: string; group: string; title: string; md: string }

const LESSONS: Lesson[] = [
  ...OVERBY_FRONT.map((x) => ({ id: x.id, group: 'Overby — the basics', title: x.title, md: x.md })),
  ...COHEN_CHAPTERS.filter((c) => c.intro).map((c) => ({ id: c.id, group: 'Cohen — chapters', title: c.title, md: c.intro })),
  ...OVERBY_BACK.map((x) => ({ id: x.id, group: 'Overby — managing trades & background', title: x.title, md: x.md })),
  ...PASS_CHAPTERS.map((x) => ({ id: x.id, group: 'Passarelli — Trading Option Greeks', title: x.title, md: x.md })),
];
const FAMILIES: Family[] = ['basic', 'stock', 'income', 'vertical', 'ladder', 'volatility', 'sideways', 'butterfly', 'condor', 'leveraged', 'synthetic', 'time'];
const BOOK_IDS = STRUCTS.filter((s) => (COHEN_NOTES[s.id]?.ex ?? OVERBY_NOTES[s.id]?.ex)).map((s) => s.id);

export default function OptLab(_: ScreenProps) {
  const t = useT();
  const lang = useLang();
  const [tab, setTab] = useState<Tab>('structs');
  const [open, setOpen] = useState<string | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [q, setQ] = useState('');
  const [topics, setTopics] = useState<QType[]>([...STRUCT_QTYPES]);
  const [level, setLevel] = useState(3);
  const [run, setRun] = useState<null | 'practice' | 'test' | 'book'>(null);
  const sessions = useAppState((s) => s.sessions.filter((x) => x.game.startsWith('optlab:')));
  const answered = sessions.reduce((a, s) => a + s.items.length, 0);
  const correct = sessions.reduce((a, s) => a + s.items.filter((i) => i.correct).length, 0);

  const makePractice = useMemo(() => { const base = Date.now() % 1e7; const tp = topics.length ? topics : STRUCT_QTYPES; return (i: number) => genOQ(tp[(i * 7 + base) % tp.length], base + i * 7919, level); }, [topics, level, run]); // eslint-disable-line react-hooks/exhaustive-deps
  const makeTest = useMemo(() => { const base = Date.now() % 1e7; const all = [...STRUCT_QTYPES, ...GENERAL_QTYPES]; return (i: number) => genOQ(all[(i * 5 + base) % all.length], base + i * 15485863, level); }, [level, run]); // eslint-disable-line react-hooks/exhaustive-deps
  const makeBook = useMemo(() => {
    const base = Date.now() % 1e7;
    return (i: number) => {
      const id = BOOK_IDS[(base + i * 13) % BOOK_IDS.length];
      const ex = (COHEN_NOTES[id]?.ex ?? OVERBY_NOTES[id]?.ex)!;
      const inst = instFromExample(id, ex);
      const tp: QType[] = inst.legs.some((l) => l.far) ? ['net', 'contract-cost'] : ['net', 'max-profit', 'max-loss', 'breakeven', 'pnl-at', 'contract-cost'];
      return genOQ(tp[(base + i) % tp.length], base + i * 31, 3, id, inst);
    };
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  if (open) return <Detail id={open} onBack={() => setOpen(null)} />;
  if (run === 'practice') return <Runner title={t(L('Practice', 'Alıştırma'))} make={makePractice} game="practice" onExit={() => setRun(null)} />;
  if (run === 'test') return <Runner title={t(L('Test — 20 questions', 'Test — 20 soru'))} make={makeTest} count={20} timed game="test" onExit={() => setRun(null)} />;
  if (run === 'book') return <Runner title={t(L('Book examples (Cohen’s real trades)', 'Kitap örnekleri (Cohen’in gerçek işlemleri)'))} make={makeBook} game="bookmix" onExit={() => setRun(null)} />;
  if (lesson) return <LessonView lesson={lesson} onBack={() => setLesson(null)} />;

  const ql = q.trim().toLowerCase();
  const tabs: { v: Tab; label: string }[] = [
    { v: 'structs', label: t(L('Structures', 'Yapılar')) },
    { v: 'learn', label: t(L('Learn', 'Öğren')) },
    { v: 'practice', label: t(L('Practice', 'Alıştırma')) },
    { v: 'test', label: t(L('Test', 'Test')) },
    { v: 'book', label: t(L('Book examples', 'Kitap örnekleri')) },
  ];
  return (
    <div className="col fade-in">
      <LabHero id="optlab" sub="Cohen · Overby · Passarelli" stats={[
        { k: t(L('Structures', 'Yapı')), v: STRUCTS.length },
        { k: t(L('Answered', 'Cevap')), v: answered },
        { k: t(L('Accuracy', 'İsabet')), v: answered ? `${Math.round((100 * correct) / answered)}%` : '—' },
      ]} about={t(L('Built from Cohen, The Bible of Options Strategies (2005) and Overby, The Options Playbook (2nd ed., 2009). Book notes are paraphrased in English (the books’ language); every number — premiums, payoffs, breakevens, greeks — is computed by the engine, never typed in.', 'Cohen, The Bible of Options Strategies (2005) ve Overby, The Options Playbook (2. baskı, 2009) kitaplarından. Kitap notları İngilizce (kitapların dili) olarak özetlenmiştir; primler, getiriler, başabaş noktaları, greekler gibi tüm sayılar motor tarafından hesaplanır.'))} />
      <div className="tabbar sticky">{tabs.map((x) => <button key={x.v} className={tab === x.v ? 'on' : ''} onClick={() => setTab(x.v)}>{x.label}</button>)}</div>

      {tab === 'structs' && (
        <>
          <input className="input" placeholder={t(L('Search: e.g. condor, ratio, collar…', 'Ara: örn. condor, ratio, collar…'))} value={q} onChange={(e) => setQ(e.target.value)} />
          {FAMILIES.map((f) => {
            const xs = STRUCTS.filter((s) => s.family === f && (!ql || `${s.name} ${(s.aka ?? []).join(' ')} ${s.id}`.toLowerCase().includes(ql)));
            if (!xs.length) return null;
            return (
              <div key={f} className="col" style={{ gap: 6 }}>
                <div className="row between" style={{ padding: '4px 2px 0' }}><strong>{t(L(...FAMILY_NAME[f]))}</strong><span className="small muted">{xs.length}</span></div>
                <div className="lrows">
                  {xs.map((s) => (
                    <button key={s.id} className="lrow" onClick={() => setOpen(s.id)}>
                      <div style={{ minWidth: 0 }}>
                        <div className="t">{s.name}</div>
                        <div className="s">{[s.cohen ? `Cohen ${s.cohen}` : '', s.overby ? `Overby #${s.overby}` : '', (COHEN_NOTES[s.id]?.ex ?? OVERBY_NOTES[s.id]?.ex) ? t(L('book example', 'kitap örneği')) : ''].filter(Boolean).join(' · ')}</div>
                      </div>
                      <span className={`pill go ${/bull/.test(s.view) ? 'bull' : /bear/.test(s.view) ? 'bear' : ''}`}>{s.view}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </>
      )}

      {tab === 'learn' && [...new Set(LESSONS.map((l) => l.group))].map((g) => (
        <div key={g} className="col" style={{ gap: 6 }}>
          <strong style={{ padding: '4px 2px 0' }}>{g}</strong>
          <div className="lrows">
            {LESSONS.filter((l) => l.group === g).map((l) => (
              <button key={l.id} className="lrow" onClick={() => setLesson(l)}><span className="t">{l.title}</span><span className="go">›</span></button>
            ))}
          </div>
        </div>
      ))}

      {tab === 'practice' && (
        <div className="panel col">
          <div className="panel-head"><h2>{t(L('Choose what to practise', 'Ne çalışacağınızı seçin'))}</h2></div>
          <div className="row wrap gap-s">
            {[...STRUCT_QTYPES, ...GENERAL_QTYPES].map((x) => {
              const on = topics.includes(x);
              return <button key={x} className={`btn sm ${on ? 'primary' : 'ghost'}`} onClick={() => setTopics(on ? topics.filter((y) => y !== x) : [...topics, x])}>{QTYPE_NAME[x][lang === 'tr' ? 1 : 0]}</button>;
            })}
          </div>
          <div className="row wrap gap-s">
            <button className="btn sm ghost" onClick={() => setTopics([...STRUCT_QTYPES])}>{t(L('All structure questions', 'Tüm yapı soruları'))}</button>
            <button className="btn sm ghost" onClick={() => setTopics([...GENERAL_QTYPES])}>{t(L('Single-option basics', 'Tek opsiyon temelleri'))}</button>
          </div>
          <LevelRow level={level} setLevel={setLevel} />
          <button className="btn primary" disabled={!topics.length} onClick={() => setRun('practice')}>{t(L('Start practice', 'Alıştırmayı başlat'))}</button>
          <div className="small muted">{t(L('Endless, generated numbers. After each answer you can open the worked solution, the rationale, the payoff chart and the AI tutor.', 'Sonsuz, üretilmiş sayılar. Her cevaptan sonra çözümü, gerekçeyi, getiri grafiğini ve YZ eğitmenini açabilirsiniz.'))}</div>
        </div>
      )}

      {tab === 'test' && (
        <div className="panel col">
          <div className="panel-head"><h2>{t(L('20-question test', '20 soruluk test'))}</h2></div>
          <div className="small muted">{t(L('A mix of every question type. Solutions are shown at the end; the score is saved to your performance history.', 'Tüm soru türlerinin karışımı. Çözümler sonunda gösterilir; puan performans geçmişinize kaydedilir.'))}</div>
          <LevelRow level={level} setLevel={setLevel} />
          <button className="btn primary" onClick={() => setRun('test')}>{t(L('Start test', 'Testi başlat'))}</button>
        </div>
      )}

      {tab === 'book' && (
        <div className="panel col">
          <div className="panel-head"><h2>{t(L('The books’ own numerical examples', 'Kitapların kendi sayısal örnekleri'))}</h2><span className="tag">{BOOK_IDS.length}</span></div>
          <div className="small muted">{t(L('Questions use the exact stock prices, strikes and premiums from the book examples; the engine computes the answers (which agree with the books’ printed results except where a printed formula is wrong — those spots are flagged in the notes).', 'Sorular kitap örneklerindeki hisse fiyatlarını, kullanım fiyatlarını ve primleri birebir kullanır; cevapları motor hesaplar (kitapta basılı bir formülün yanlış olduğu yerler notlarda işaretlidir).'))}</div>
          <button className="btn primary" onClick={() => setRun('book')}>{t(L('Start', 'Başla'))}</button>
          <div className="grid gauto">
            {BOOK_IDS.map((id) => <button key={id} className="list-item small" onClick={() => setOpen(id)}>{STRUCTS.find((s) => s.id === id)!.name}</button>)}
          </div>
        </div>
      )}
    </div>
  );
}

function LevelRow({ level, setLevel }: { level: number; setLevel: (n: number) => void }) {
  const t = useT();
  return (
    <div className="row wrap gap-s">
      <span className="small muted">{t(L('Level', 'Seviye'))}</span>
      {[1, 2, 3, 4, 5].map((n) => <button key={n} className={`btn sm ${level === n ? 'primary' : 'ghost'}`} onClick={() => setLevel(n)}>{n}</button>)}
    </div>
  );
}

function LessonView({ lesson, onBack }: { lesson: Lesson; onBack: () => void }) {
  const t = useT();
  return (
    <div className="col fade-in">
      <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={onBack}>← {t(L('Lessons', 'Dersler'))}</button>
      <div className="panel md-book">
        <div className="small muted">{lesson.group}</div>
        <h2 style={{ marginTop: 4 }}>{lesson.title}</h2>
        <Markdown text={lesson.md} />
      </div>
      <button className="btn ghost" style={{ alignSelf: 'flex-start' }} onClick={onBack}>← {t(L('Lessons', 'Dersler'))}</button>
    </div>
  );
}
