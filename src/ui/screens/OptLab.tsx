/**
 * Option Structures Lab: every strategy from Cohen (The Bible of Options Strategies) and Overby (The Options
 * Playbook), plus Passarelli (Trading Option Greeks) — learn the notes, see the exact payoff and greeks, and get
 * tested with generated numerical examples (solution, rationale and an AI tutor on demand). All numbers are
 * computed by the engine.
 */
import { useMemo, useState, type ReactNode } from 'react';
import { TrendingUp, Layers, Coins, ArrowUpDown, Rows3, Activity, MoveHorizontal, Feather, Wind, Zap, Repeat, CalendarClock, BookOpen, Shuffle, Sigma, Target, Search, Flame } from 'lucide-react';
import { L, useLang, useT } from '../../i18n';
import { Glossary } from './optlab/Glossary';
import { LabHero, ChapterCard, SectionHead, GameTile, LessonReader, useRead, readMinutes } from '../components/LabHero';
import { useAppState } from '../../core/store';
import type { ScreenProps } from '../routes';
import { STRUCTS, FAMILY_NAME, type Family, type StructDef } from '../../engines/optstruct/catalog';
import { makeInstance, pnlAt } from '../../engines/optstruct/analyze';
import { genOQ, GENERAL_QTYPES, QTYPE_NAME, STRUCT_QTYPES, TRADER_QTYPES, type QType } from '../../engines/optstruct/questions';
import { COHEN_CHAPTERS, COHEN_NOTES } from '../../data/books/options/cohen';
import { OVERBY_BACK, OVERBY_FRONT, OVERBY_NOTES } from '../../data/books/options/overby';
import { PASS_CHAPTERS } from '../../data/books/options/passarelli';
import type { BookExample } from '../../data/books/options/types';
import { Detail, instFromExample } from './optlab/Detail';
import { Runner } from './optlab/Runner';

type Tab = 'learn' | 'structs' | 'practice' | 'test' | 'book' | 'gloss';
interface Lesson { id: string; group: string; book: 'overby' | 'cohen' | 'pass'; title: string; md: string }

const ACCENT = '#f5a3c0';
const BOOK_COLOR = { overby: '#4fc3d9', cohen: '#f5a3c0', pass: '#a594ff' } as const;
const LESSONS: Lesson[] = [
  ...OVERBY_FRONT.map((x) => ({ id: x.id, group: 'Overby — the basics', book: 'overby' as const, title: x.title, md: x.md })),
  ...COHEN_CHAPTERS.filter((c) => c.intro).map((c) => ({ id: c.id, group: 'Cohen — chapter introductions', book: 'cohen' as const, title: c.title, md: c.intro })),
  ...OVERBY_BACK.map((x) => ({ id: x.id, group: 'Overby — managing trades & background', book: 'overby' as const, title: x.title, md: x.md })),
  ...PASS_CHAPTERS.map((x) => ({ id: x.id, group: 'Passarelli — Trading Option Greeks', book: 'pass' as const, title: x.title, md: x.md })),
];
const FAMILIES: Family[] = ['basic', 'stock', 'income', 'vertical', 'ladder', 'volatility', 'sideways', 'butterfly', 'condor', 'leveraged', 'synthetic', 'time'];
const FAM_ICON: Record<Family, ReactNode> = {
  basic: <TrendingUp size={16} />, stock: <Layers size={16} />, income: <Coins size={16} />, vertical: <ArrowUpDown size={16} />, ladder: <Rows3 size={16} />,
  volatility: <Activity size={16} />, sideways: <MoveHorizontal size={16} />, butterfly: <Feather size={16} />, condor: <Wind size={16} />, leveraged: <Zap size={16} />,
  synthetic: <Repeat size={16} />, time: <CalendarClock size={16} />,
};

/** Every book example: Cohen / Overby notes plus the examples in Passarelli's chapters. */
const BOOK_ITEMS: { id: string; ex: BookExample; src: string }[] = [
  ...STRUCTS.filter((s) => COHEN_NOTES[s.id]?.ex).map((s) => ({ id: s.id, ex: COHEN_NOTES[s.id].ex!, src: `Cohen ${s.cohen}` })),
  ...STRUCTS.filter((s) => !COHEN_NOTES[s.id]?.ex && OVERBY_NOTES[s.id]?.ex).map((s) => ({ id: s.id, ex: OVERBY_NOTES[s.id].ex!, src: `Overby #${s.overby}` })),
  ...PASS_CHAPTERS.flatMap((c) => (c.examples ?? []).map((e) => ({ id: e.struct, ex: e.ex, src: `Passarelli ch.${c.ch}` }))),
];

// tiny expiry-payoff sparkline per structure (computed once, lazily)
const sparkCache = new Map<string, string>();
function sparkPath(s: StructDef, w = 56, h = 30): { d: string; zero: number } {
  const key = s.id;
  const inst = makeInstance(s.id, 4242, { S: 100, step: 5, iv: 0.3, days: 30, farDays: 90 });
  const T = Math.min(...inst.legs.filter((l) => l.kind !== 'stock').map((l) => l.days), 30);
  const ks = inst.strikes.length ? inst.strikes : [100];
  const lo = Math.min(...ks, 100) - 25, hi = Math.max(...ks, 100) + 25;
  const ys = Array.from({ length: 36 }, (_, i) => pnlAt(inst, lo + ((hi - lo) * i) / 35, T));
  const mn = Math.min(0, ...ys), mx = Math.max(0, ...ys), sp = mx - mn || 1;
  const Y = (y: number) => 3 + (1 - (y - mn) / sp) * (h - 6);
  if (!sparkCache.has(key)) sparkCache.set(key, ys.map((y, i) => `${i ? 'L' : 'M'}${(2 + (i / 35) * (w - 4)).toFixed(1)},${Y(y).toFixed(1)}`).join(''));
  return { d: sparkCache.get(key)!, zero: Y(0) };
}
function Spark({ s }: { s: StructDef }) {
  const { d, zero } = useMemo(() => sparkPath(s), [s]);
  return (
    <svg width={56} height={30} aria-hidden>
      <defs><clipPath id={`u-${s.id}`}><rect x={0} y={0} width={56} height={zero} /></clipPath><clipPath id={`d-${s.id}`}><rect x={0} y={zero} width={56} height={30} /></clipPath></defs>
      <line x1={2} x2={54} y1={zero} y2={zero} stroke="var(--text-3)" strokeWidth={0.6} opacity={0.6} />
      <path d={d} fill="none" stroke="var(--green)" strokeWidth={1.8} clipPath={`url(#u-${s.id})`} />
      <path d={d} fill="none" stroke="var(--red)" strokeWidth={1.8} clipPath={`url(#d-${s.id})`} />
    </svg>
  );
}

const SETS: { id: string; icon: ReactNode; color: string; name: [string, string]; sub: [string, string]; types: QType[] }[] = [
  { id: 'expiry', icon: <Target size={18} />, color: '#f5a3c0', name: ['Payoff at expiry', 'Vadede getiri'], sub: ['Max profit, max loss, breakevens, P&L', 'Maks. kâr/zarar, başabaş, K/Z'], types: ['max-profit', 'max-loss', 'breakeven', 'pnl-at'] },
  { id: 'cost', icon: <Coins size={18} />, color: '#e8c46a', name: ['Premium & cost', 'Prim ve maliyet'], sub: ['Net debit/credit, cost of the position', 'Net borç/alacak, pozisyon maliyeti'], types: ['net', 'contract-cost'] },
  { id: 'greeks', icon: <Activity size={18} />, color: '#a594ff', name: ['Greeks in action', 'Greekler iş başında'], sub: ['Signs, delta, Δ–Γ P&L, theta, vega', 'İşaretler, delta, Δ–Γ K/Z, theta, vega'], types: ['greek-sign', 'net-delta', 'delta-gamma', 'theta-day', 'vega-point'] },
  { id: 'identify', icon: <Search size={18} />, color: '#4fc3d9', name: ['Name that structure', 'Yapıyı bil'], sub: ['From the legs or from the payoff', 'Bacaklardan ya da getiriden'], types: ['identify-legs', 'identify-payoff'] },
  { id: 'single', icon: <Sigma size={18} />, color: '#5fbf8a', name: ['Single-option basics', 'Tek opsiyon temelleri'], sub: ['Intrinsic, BSM, parity, hedge, leverage', 'İçsel değer, BSM, parite, hedge, kaldıraç'], types: [...GENERAL_QTYPES] },
  { id: 'trader', icon: <Flame size={18} />, color: '#ff8a65', name: ['Trading volatility', 'Volatilite ticareti'], sub: ['Gamma scalping, expected move, vega, rho, dividends', 'Gamma scalping, beklenen hareket, vega, rho, temettü'], types: [...TRADER_QTYPES] },
];

export default function OptLab(_: ScreenProps) {
  const t = useT();
  const lang = useLang();
  const [tab, setTab] = useState<Tab>('structs');
  const [open, setOpen] = useState<string | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [q, setQ] = useState('');
  const [topics, setTopics] = useState<QType[]>([...STRUCT_QTYPES]);
  const [level, setLevel] = useState(3);
  const [run, setRun] = useState<null | { kind: 'practice' | 'test' | 'book'; types?: QType[]; title: string }>(null);
  const [read, markRead] = useRead();
  const sessions = useAppState((s) => s.sessions.filter((x) => x.game.startsWith('optlab:')));
  const answered = sessions.reduce((a, s) => a + s.items.length, 0);
  const correct = sessions.reduce((a, s) => a + s.items.filter((i) => i.correct).length, 0);
  const accOf = (types: QType[]) => { let n = 0, k = 0; for (const se of sessions) for (const it of se.items) if (types.includes(it.category as QType)) { n++; if (it.correct) k++; } return n ? k / n : null; };

  const make = useMemo(() => {
    const base = Date.now() % 1e7;
    if (run?.kind === 'book') return (i: number) => {
      const it = BOOK_ITEMS[(base + i * 13) % BOOK_ITEMS.length];
      const inst = instFromExample(it.id, it.ex);
      const tp: QType[] = inst.legs.some((l) => l.far) ? ['net', 'contract-cost'] : ['net', 'max-profit', 'max-loss', 'breakeven', 'pnl-at', 'contract-cost'];
      return genOQ(tp[(base + i) % tp.length], base + i * 31, 3, it.id, inst);
    };
    const tp = run?.types?.length ? run.types : run?.kind === 'test' ? [...STRUCT_QTYPES, ...GENERAL_QTYPES, ...TRADER_QTYPES] : topics.length ? topics : STRUCT_QTYPES;
    return (i: number) => genOQ(tp[(i * 7 + base) % tp.length], base + i * 7919, level);
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  if (open) return <Detail id={open} onBack={() => setOpen(null)} />;
  if (run) return <Runner title={run.title} make={make} count={run.kind === 'practice' ? undefined : 20} timed={run.kind === 'test'} game={run.kind === 'book' ? 'bookmix' : run.kind} accent={ACCENT} onExit={() => setRun(null)} />;
  if (lesson) {
    const j = LESSONS.findIndex((x) => x.id === lesson.id);
    const pv = LESSONS[j - 1], nx = LESSONS[j + 1];
    return (
      <div style={{ ['--lab-accent' as string]: BOOK_COLOR[lesson.book] }}>
        <LessonReader group={lesson.group} title={lesson.title} md={lesson.md} onBack={() => setLesson(null)} onRead={() => markRead(lesson.id)}
          prev={pv ? { title: pv.title, go: () => setLesson(pv) } : undefined} next={nx ? { title: nx.title, go: () => setLesson(nx) } : undefined} />
      </div>
    );
  }

  const ql = q.trim().toLowerCase();
  const tabs: { v: Tab; label: string }[] = [
    { v: 'structs', label: t(L('Structures', 'Yapılar')) },
    { v: 'learn', label: t(L('Learn', 'Öğren')) },
    { v: 'practice', label: t(L('Practice', 'Alıştırma')) },
    { v: 'test', label: t(L('Test', 'Test')) },
    { v: 'book', label: t(L('Book examples', 'Kitap örnekleri')) },
    { v: 'gloss', label: t(L('Glossary', 'Sözlük')) },
  ];
  return (
    <div className="col fade-in" style={{ ['--lab-accent' as string]: ACCENT }}>
      <LabHero id="optlab" sub="Cohen · Overby · Passarelli" accuracy={answered ? correct / answered : null} stats={[
        { k: t(L('Structures', 'Yapı')), v: STRUCTS.length },
        { k: t(L('Read', 'Okunan')), v: `${LESSONS.filter((l) => read.has(l.id)).length}/${LESSONS.length}` },
        { k: t(L('Answered', 'Cevap')), v: answered },
      ]} about={t(L('Built from Cohen, The Bible of Options Strategies (2005), Overby, The Options Playbook (2nd ed., 2009) and Passarelli, Trading Option Greeks (2nd ed., 2012). Book notes are paraphrased in English (the books’ language); every number — premiums, payoffs, breakevens, greeks — is computed by the engine, never typed in.', 'Cohen, The Bible of Options Strategies (2005), Overby, The Options Playbook (2. baskı, 2009) ve Passarelli, Trading Option Greeks (2. baskı, 2012) kitaplarından. Kitap notları İngilizce (kitapların dili) olarak özetlenmiştir; primler, getiriler, başabaş noktaları, greekler gibi tüm sayılar motor tarafından hesaplanır.'))} />
      <div className="tabbar sticky">{tabs.map((x) => <button key={x.v} className={tab === x.v ? 'on' : ''} onClick={() => setTab(x.v)}>{x.label}</button>)}</div>

      {tab === 'structs' && (
        <>
          <input className="input" placeholder={t(L('Search: e.g. condor, ratio, collar…', 'Ara: örn. condor, ratio, collar…'))} value={q} onChange={(e) => setQ(e.target.value)} />
          {FAMILIES.map((f) => {
            const xs = STRUCTS.filter((s) => s.family === f && (!ql || `${s.name} ${(s.aka ?? []).join(' ')} ${s.id}`.toLowerCase().includes(ql)));
            if (!xs.length) return null;
            return (
              <div key={f} className="col" style={{ gap: 7 }}>
                <SectionHead icon={FAM_ICON[f]} color={ACCENT} title={t(L(...FAMILY_NAME[f]))} right={<span className="small muted">{xs.length}</span>} />
                <div className="lrows">
                  {xs.map((s) => (
                    <button key={s.id} className="srow" onClick={() => setOpen(s.id)}>
                      <Spark s={s} />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="t">{s.name}</div>
                        <div className="s">{[s.cohen ? `Cohen ${s.cohen}` : '', s.overby ? `Overby #${s.overby}` : '', (COHEN_NOTES[s.id]?.ex ?? OVERBY_NOTES[s.id]?.ex) ? t(L('book example', 'kitap örneği')) : ''].filter(Boolean).join(' · ')}</div>
                      </div>
                      <span className={`pill ${/bull/.test(s.view) ? 'bull' : /bear/.test(s.view) ? 'bear' : ''}`}>{s.view}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </>
      )}

      {tab === 'gloss' && <Glossary onOpen={(id) => setOpen(id)} />}

      {tab === 'learn' && [...new Set(LESSONS.map((l) => l.group))].map((g) => {
        const ls = LESSONS.filter((l) => l.group === g);
        const color = BOOK_COLOR[ls[0].book];
        return (
          <div key={g} className="col" style={{ gap: 7, ['--lab-accent' as string]: color }}>
            <SectionHead icon={<BookOpen size={16} />} color={color} title={g} right={<span className="small muted">{ls.filter((l) => read.has(l.id)).length}/{ls.length}</span>} />
            <div className="chaps">
              {ls.map((l, j) => { const m = /^(\d+) · (.*)$/.exec(l.title); return <ChapterCard key={l.id} n={m ? m[1] : j + 1} title={m ? m[2] : l.title} meta={`${readMinutes(l.md)} ${t(L("min", "dk"))}`} done={read.has(l.id)} onClick={() => setLesson(l)} />; })}
            </div>
          </div>
        );
      })}

      {tab === 'practice' && (
        <div className="col" style={{ gap: 10 }}>
          <div className="tiles">
            {SETS.map((x) => <GameTile key={x.id} icon={x.icon} color={x.color} name={x.name[lang === 'tr' ? 1 : 0]} sub={x.sub[lang === 'tr' ? 1 : 0]} acc={accOf(x.types)} n={x.types.length} onClick={() => setRun({ kind: 'practice', types: x.types, title: x.name[lang === 'tr' ? 1 : 0] })} />)}
            <GameTile icon={<Shuffle size={18} />} color={ACCENT} name={t(L('Everything', 'Hepsi'))} sub={t(L('Random mix, all structures', 'Karışık, tüm yapılar'))} acc={answered ? correct / answered : null} n={STRUCT_QTYPES.length + GENERAL_QTYPES.length + TRADER_QTYPES.length} onClick={() => setRun({ kind: 'practice', types: [...STRUCT_QTYPES, ...GENERAL_QTYPES, ...TRADER_QTYPES], title: t(L('Practice — everything', 'Alıştırma — hepsi')) })} />
          </div>
          <div className="panel tight col" style={{ gap: 6 }}>
            <div className="row between"><strong className="small">{t(L('Difficulty', 'Zorluk'))}</strong><span className="small muted">{['', t(L('gentle', 'kolay')), t(L('easy', 'rahat')), t(L('standard', 'standart')), t(L('hard', 'zor')), t(L('brutal', 'acımasız'))][level]}</span></div>
            <div className="tabbar">{[1, 2, 3, 4, 5].map((n) => <button key={n} className={level === n ? 'on' : ''} style={{ flex: 1, textAlign: 'center' }} onClick={() => setLevel(n)}>{n}</button>)}</div>
          </div>
          <details className="panel tight custom-mix">
            <summary><strong>{t(L('Custom mix', 'Özel karışım'))}</strong> <span className="small muted">· {topics.length} {t(L('question types', 'soru türü'))}</span></summary>
            <div className="col" style={{ gap: 10, marginTop: 10 }}>
              <div className="reveal" style={{ marginTop: 0 }}>
                {[...STRUCT_QTYPES, ...GENERAL_QTYPES, ...TRADER_QTYPES].map((x) => { const on = topics.includes(x); return <button key={x} className={on ? 'on' : ''} onClick={() => setTopics(on ? topics.filter((y) => y !== x) : [...topics, x])}>{QTYPE_NAME[x][lang === 'tr' ? 1 : 0]}</button>; })}
              </div>
              <button className="btn primary next-btn" disabled={!topics.length} onClick={() => setRun({ kind: 'practice', types: topics, title: t(L('Practice — custom mix', 'Alıştırma — özel karışım')) })}>{t(L('Start custom mix', 'Özel karışımı başlat'))} →</button>
            </div>
          </details>
          <div className="small muted">{t(L('Endless, generated numbers. After each answer you can open the worked solution, the rationale, the payoff chart and the AI tutor.', 'Sonsuz, üretilmiş sayılar. Her cevaptan sonra çözümü, gerekçeyi, getiri grafiğini ve YZ eğitmenini açabilirsiniz.'))}</div>
        </div>
      )}

      {tab === 'test' && (
        <div className="col" style={{ gap: 10 }}>
          <div className="small muted" style={{ padding: '0 2px' }}>{t(L('20 questions at the chosen difficulty, scored and saved. Review every solution at the end.', 'Seçilen zorlukta 20 soru, puanlanır ve kaydedilir. Sonda tüm çözümleri inceleyin.'))}</div>
          <div className="tiles">
            <GameTile icon={<Shuffle size={18} />} color={ACCENT} name={t(L('Final exam', 'Final sınavı'))} sub={t(L('Every question type', 'Tüm soru türleri'))} acc={answered ? correct / answered : null} n={20} onClick={() => setRun({ kind: 'test', title: t(L('Test — everything', 'Test — hepsi')) })} />
            {SETS.map((x) => <GameTile key={x.id} icon={x.icon} color={x.color} name={x.name[lang === 'tr' ? 1 : 0]} sub={t(L('20-question test', '20 soruluk test'))} acc={accOf(x.types)} n={20} onClick={() => setRun({ kind: 'test', types: x.types, title: `${t(L('Test', 'Test'))} — ${x.name[lang === 'tr' ? 1 : 0]}` })} />)}
          </div>
          <div className="panel tight col" style={{ gap: 6 }}>
            <div className="row between"><strong className="small">{t(L('Difficulty', 'Zorluk'))}</strong><span className="small muted mono">{level}/5</span></div>
            <div className="tabbar">{[1, 2, 3, 4, 5].map((n) => <button key={n} className={level === n ? 'on' : ''} style={{ flex: 1, textAlign: 'center' }} onClick={() => setLevel(n)}>{n}</button>)}</div>
          </div>
        </div>
      )}

      {tab === 'book' && (
        <div className="col" style={{ gap: 10 }}>
          <div className="tiles">
            <GameTile icon={<BookOpen size={18} />} color={ACCENT} name={t(L('Book example drill', 'Kitap örneği alıştırması'))} sub={t(L('The books’ real trades, 20 questions', 'Kitapların gerçek işlemleri, 20 soru'))} acc={null} n={BOOK_ITEMS.length} onClick={() => setRun({ kind: 'book', title: t(L('Book examples', 'Kitap örnekleri')) })} />
          </div>
          <div className="small muted" style={{ padding: '0 2px' }}>{t(L('Questions use the exact prices, strikes and premiums from Cohen, Overby and Passarelli; the engine computes the answers (spots where a printed formula is wrong are flagged in the notes).', 'Sorular Cohen, Overby ve Passarelli’deki fiyatları, kullanım fiyatlarını ve primleri birebir kullanır; cevapları motor hesaplar (basılı formülün yanlış olduğu yerler notlarda işaretlidir).'))}</div>
          <div className="lrows">
            {BOOK_ITEMS.map((it, j) => { const s = STRUCTS.find((x) => x.id === it.id)!; return (
              <button key={j} className="srow" onClick={() => setOpen(it.id)}>
                <Spark s={s} />
                <div style={{ minWidth: 0, flex: 1 }}><div className="t">{s.name}</div><div className="s">{it.src} · S {it.ex.S} · K {it.ex.K.join('/')}</div></div>
              </button>
            ); })}
          </div>
        </div>
      )}
    </div>
  );
}
