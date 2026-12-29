import { useMemo, useState } from 'react';
import { ModuleSummary } from '../components/ModuleSummary';
import { setState, useAppState } from '../../core/store';
import { addCard } from '../../core/cards';
import { retrievability } from '../../core/fsrs';
import { WORDS } from '../../engines/memory/memory';
import { Rng } from '../../core/rng';
import { LESSONS, TRANSFER_NOTE, TRANSFER_SOURCES, type Lesson } from '../../data/lessons';
import { GLOSSARY } from '../../data/glossary';
import { L, Lf, UI, useLang, useT } from '../../i18n';
import { LineChart } from '../components/charts';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';
import { MajorStudio, PaoStudio, PalaceStudio } from './memory/MemorySystems';

const GAME_NAMES: Record<string, L> = {
  'words-ordered': L('Ordered Word Recall', 'Sıralı Kelime'), 'words-free': L('Word List Recall', 'Kelime Listesi'), 'digit-span': L('Digit Span', 'Rakam Dizisi'),
  'major-decode': L('Major System Decoding', 'Major Sistemi Çözme'), 'delayed-words': L('Delayed Recall', 'Gecikmeli Hatırlama'), 'names-faces': L('Names & Faces', 'İsimler ve Yüzler'),
  cards: L('Card Sequence Memory', 'Kart Dizisi'), 'formula-recall': L('Formula Reconstruction', 'Formül Yeniden Kurma'),
};

function useMastered(l: Lesson): boolean {
  return useAppState((s) => s.sessions.some((x) => x.module === 'memory' && x.game === l.mastery.game && Number(x.extra?.level ?? 0) >= l.mastery.level && Number(x.extra?.accuracy ?? 0) >= l.mastery.threshold));
}

export default function Academy({ sub, go }: ScreenProps) {
  const t = useT();
  const done = useAppState((s) => s.lessonsDone);
  const [glossary, setGlossary] = useState(false);
  const lesson = LESSONS.find((l) => l.id === sub);
  if (lesson) return <LessonView l={lesson} onBack={() => go('academy')} go={go} />;
  if (glossary) return <Glossary onBack={() => setGlossary(false)} />;
  return (
    <div className="col fade-in">
      <ModuleHeader id="academy" chips={[{ k: t(L('Techniques', 'Teknik')), v: LESSONS.length }, { k: t(L('Studied', 'Çalışılan')), v: done.length }]} />
      <div className="panel">
        <div className="panel-head"><h2>{t(L('Curriculum', 'Müfredat'))}</h2><span className="small faint">{t(L('UNDERSTAND → VISUALISE → MEMORISE → PRACTISE → ACCELERATE → APPLY → RETAIN → MASTER', 'ANLA → CANLANDIR → EZBERLE → ÇALIŞ → HIZLAN → UYGULA → KORU → USTALAŞ'))}</span></div>
        <div className="grid gauto">
          {LESSONS.map((l, i) => <LessonCard key={l.id} l={l} i={i} done={done.includes(l.id)} onOpen={() => go('academy', l.id)} />)}
        </div>
      </div>
      <div className="grid g2">
        <div className="panel">
          <h3>{t(L('Your memory tools', 'Hafıza araçlarınız'))}</h3>
          <div className="row mt">
            <button className="btn" onClick={() => go('academy', 'loci')}>{t(L('Memory palaces', 'Hafıza sarayları'))}</button>
            <button className="btn" onClick={() => go('academy', 'major')}>{t(L('Major dictionary', 'Major sözlüğü'))}</button>
            <button className="btn" onClick={() => go('academy', 'pao')}>{t(L('PAO library', 'PAO kütüphanesi'))}</button>
            <button className="btn" onClick={() => setGlossary(true)}>{t(L('Bilingual glossary', 'İki dilli sözlük'))}</button>
          </div>
        </div>
        <div className="panel">
          <h3>{t(L('What training can and cannot do', 'Antrenman neyi yapar, neyi yapmaz'))}</h3>
          <p className="small muted">{t(TRANSFER_NOTE)}</p>
          <details><summary className="small">{t(L('Sources', 'Kaynaklar'))}</summary><ul className="small faint">{TRANSFER_SOURCES.map((s) => <li key={s}>{s}</li>)}</ul></details>
        </div>
      </div>
    </div>
  );
}

function LessonCard({ l, i, done, onOpen }: { l: Lesson; i: number; done: boolean; onOpen: () => void }) {
  const t = useT();
  const mastered = useMastered(l);
  return (
    <button className="list-item" onClick={onOpen}>
      <div className="row between"><span className="mono faint small">{String(i + 1).padStart(2, '0')}</span>{mastered ? <span className="tag green">{t(L('MASTERED', 'USTALAŞILDI'))}</span> : done ? <span className="tag cyan">{t(L('STUDIED', 'ÇALIŞILDI'))}</span> : null}</div>
      <strong>{t(l.title)}</strong>
      <div className="small muted">{t(l.tagline)}</div>
    </button>
  );
}

function LessonView({ l, onBack, go }: { l: Lesson; onBack: () => void; go: ScreenProps['go'] }) {
  const t = useT();
  const done = useAppState((s) => s.lessonsDone.includes(l.id));
  const mastered = useMastered(l);
  const [step, setStep] = useState(0);
  const markDone = () => {
    setState((s) => void (s.lessonsDone.includes(l.id) || s.lessonsDone.push(l.id)));
    l.cards.forEach((c, i) => addCard('mnemonics', c.front, c.back, `lesson:${l.id}:${i}`));
  };
  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row between">
          <div className="row"><button className="btn sm ghost" onClick={onBack}>← {t(UI.back)}</button><h2>{t(l.title)}</h2></div>
          {mastered ? <span className="tag green">{t(L('MASTERED', 'USTALAŞILDI'))}</span> : done && <span className="tag cyan">{t(L('STUDIED', 'ÇALIŞILDI'))}</span>}
        </div>
        <p className="muted mt">{t(l.tagline)}</p>
        <ModuleSummary moduleKey={`academy:${l.id}`} title={t(l.title)} scope="lesson" />
      </div>
      <div className="grid g2">
        <div className="panel"><div className="tiny cyan">1 · {t(L('The science', 'Bilimsel temel'))}</div><p>{t(l.science)}</p><details><summary className="small">{t(L('Sources', 'Kaynaklar'))}</summary><ul className="small faint">{l.sources.map((s) => <li key={s}>{s}</li>)}</ul></details></div>
        <div className="panel"><div className="tiny cyan">2 · {t(L('Intuition', 'Sezgi'))}</div><p>{t(l.intuition)}</p></div>
      </div>
      {l.demo !== 'none' && <div className="panel"><div className="tiny cyan mb">3 · {t(L('Visual demonstration', 'Görsel gösterim'))}</div><Demo kind={l.demo} /></div>}
      <div className="panel"><div className="tiny cyan">4 · {t(L('Examples', 'Örnekler'))}</div><ul>{l.examples.map((e, i) => <li key={i}>{t(e)}</li>)}</ul></div>
      <div className="panel">
        <div className="tiny cyan">5 · {t(L('Guided practice', 'Rehberli pratik'))}</div>
        <ol>{l.guided.map((g, i) => <li key={i} style={{ opacity: i <= step ? 1 : 0.35 }}>{t(g)}</li>)}</ol>
        {step < l.guided.length - 1 ? <button className="btn sm" onClick={() => setStep(step + 1)}>{t(UI.next)} →</button> : !done && <button className="btn sm primary" onClick={markDone}>{t(L('Mark studied & add review cards', 'Çalışıldı olarak işaretle ve tekrar kartlarını ekle'))}</button>}
      </div>
      <div className="grid g3">
        <div className="panel"><div className="tiny cyan">6–7 · {t(L('Independent exercise (adaptive)', 'Bağımsız alıştırma (uyarlanabilir)'))}</div><p className="small muted">{t(GAME_NAMES[l.exercise.game] ?? L(l.exercise.game, l.exercise.game))} · {t(L('difficulty rises automatically at ≥85%', '≥%85’te zorluk otomatik artar'))}</p><button className="btn" onClick={() => go('memory', l.exercise.game)}>{t(UI.start)}</button></div>
        <div className="panel"><div className="tiny cyan">8 · {t(L('Mastery test', 'Ustalık testi'))}</div><p className="small muted">{t(Lf('{0} at level ≥ {1} with ≥ {2}% accuracy.', '{0}, seviye ≥ {1}, doğruluk ≥ %{2}.', GAME_NAMES[l.mastery.game] ?? L(l.mastery.game, l.mastery.game), l.mastery.level, Math.round(l.mastery.threshold * 100)))}</p><button className="btn" onClick={() => go('memory', l.mastery.game)}>{mastered ? '✓ ' : ''}{t(L('Take test', 'Teste gir'))}</button></div>
        <div className="panel"><div className="tiny cyan">9 · {t(L('Long-term retention', 'Uzun süreli kalıcılık'))}</div><p className="small muted">{t(Lf('{0} cards scheduled by FSRS.', '{0} kart FSRS ile planlanır.', l.cards.length))}</p><button className="btn" onClick={() => { markDone(); go('srs'); }}>{t(L('Open review queue', 'Tekrar kuyruğunu aç'))}</button></div>
      </div>
    </div>
  );
}

function Demo({ kind }: { kind: Lesson['demo'] }) {
  switch (kind) {
    case 'palace': return <PalaceStudio />;
    case 'major': return <MajorStudio />;
    case 'chunking': return <ChunkDemo />;
    case 'pao': return <PaoStudio />;
    case 'peg': return <PegDemo />;
    case 'story': return <StoryDemo />;
    case 'spacing': return <SpacingDemo />;
    default: return null;
  }
}

function ChunkDemo() {
  const t = useT();
  const [n, setN] = useState(3);
  const digits = '198920081929';
  const chunks = digits.match(new RegExp(`.{1,${n}}`, 'g'))!;
  return (
    <div className="col" style={{ alignItems: 'center' }}>
      <div className="stimulus">{chunks.join('  ')}</div>
      <div className="row"><span className="small">{t(L('Chunk size', 'Grup boyu'))}</span>{[1, 2, 3, 4].map((k) => <button key={k} className={`btn sm ${k === n ? 'primary' : ''}`} onClick={() => setN(k)}>{k}</button>)}</div>
      <div className="small muted">{t(Lf('{0} units to hold instead of 12', '12 yerine tutulacak {0} birim', chunks.length))}</div>
    </div>
  );
}

const SHAPE_PEGS: L[] = [L('candle', 'mum'), L('swan', 'kuğu'), L('handcuffs', 'kelepçe'), L('sailboat', 'yelkenli'), L('hook', 'kanca'), L('cherry', 'kiraz'), L('cliff', 'uçurum'), L('hourglass', 'kum saati'), L('balloon on a string', 'iple balon'), L('bat and ball', 'sopa ve top')];
function PegDemo() {
  const t = useT();
  const lang = useLang();
  const [seed, setSeed] = useState(3);
  const items = useMemo(() => new Rng(seed).sample(WORDS[lang], 10), [seed, lang]);
  return (
    <div className="col">
      <div className="grid g2">{SHAPE_PEGS.map((p, i) => <div key={i} className="row"><span className="mono cyan" style={{ width: 24 }}>{i + 1}</span><span className="muted">{t(p)}</span> → <strong>{items[i]}</strong></div>)}</div>
      <button className="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => setSeed(seed + 1)}>{t(L('New list', 'Yeni liste'))}</button>
    </div>
  );
}

function StoryDemo() {
  const t = useT();
  const lang = useLang();
  const [seed, setSeed] = useState(5);
  const ws = useMemo(() => new Rng(seed).sample(WORDS[lang], 6), [seed, lang]);
  return (
    <div className="col">
      <div className="row">{ws.map((w, i) => <span key={i} className="row gap-s"><strong>{w}</strong>{i < ws.length - 1 && <span className="cyan">→</span>}</span>)}</div>
      <p className="small muted">{t(L('Write one sentence per arrow where the first item physically causes something to the next. Then cover the list and replay the film.', 'Her ok için ilk öğenin bir sonrakine fiziksel olarak bir şey yaptığı bir cümle yazın. Sonra listeyi kapatın ve filmi tekrar oynatın.'))}</p>
      <button className="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => setSeed(seed + 1)}>{t(L('New chain', 'Yeni zincir'))}</button>
    </div>
  );
}

function SpacingDemo() {
  const t = useT();
  const stabilities = [1, 3.7, 10, 28];
  const pts = (S: number, t0: number) => Array.from({ length: 31 }, (_, d) => ({ x: d, y: d < t0 ? NaN : retrievability(d - t0, S) * 100 })).filter((p) => Number.isFinite(p.y));
  return (
    <div>
      <LineChart series={stabilities.map((S, i) => ({ name: `S=${S}d`, color: ['var(--red)', 'var(--amber)', 'var(--cyan)', 'var(--green)'][i], points: pts(S, [0, 1, 4, 12][i]) }))} yMin={50} yMax={100} yFmt={(v) => `${v.toFixed(0)}%`} />
      <p className="small muted">{t(L('FSRS forgetting curves R(t) = (1 + 19t/81S)^−0.5. Each successful review at ~90% raises stability S, flattening the next curve.', 'FSRS unutma eğrileri R(t) = (1 + 19t/81S)^−0.5. ~%90’da yapılan her başarılı tekrar S kararlılığını artırır ve sonraki eğriyi düzleştirir.'))}</p>
    </div>
  );
}

function Glossary({ onBack }: { onBack: () => void }) {
  const t = useT();
  const [q, setQ] = useState('');
  const list = GLOSSARY.filter((g) => !q || (g.term + g.tr + g.def.en + g.def.tr).toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')));
  return (
    <div className="panel fade-in">
      <div className="row between"><div className="row"><button className="btn sm ghost" onClick={onBack}>← {t(UI.back)}</button><h2>{t(L('Bilingual glossary', 'İki dilli sözlük'))}</h2></div><input className="input" placeholder={t(UI.search)} value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <table className="t mt">
        <thead><tr><th>English</th><th>Türkçe</th><th>{t(L('Definition', 'Tanım'))}</th></tr></thead>
        <tbody>{list.map((g) => <tr key={g.term}><td><strong>{g.term}</strong></td><td>{g.tr}</td><td className="small">{t(g.def)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
