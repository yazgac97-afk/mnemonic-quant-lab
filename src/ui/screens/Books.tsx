/**
 * Book academies (route `books`): one academy per book the user supplied — Smile, Horsley, Oakley, Make It Stick.
 * Sub-routes: `books` library · `books/compare` · `books/<id>` chapters · `books/<id>/techniques|cards|coverage|route`.
 * Chapter lessons use the course player (progress in AppState.course); cards share AppState.memCards (ids "bk-…").
 */
import { useLiveSession } from '../../core/liveSession';
import { useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Eye, RotateCcw, Shuffle } from 'lucide-react';
import { L, Lf, useT } from '../../i18n';
import { useAppState } from '../../core/store';
import { ModuleHeader } from '../components/visual';
import { Markdown } from '../components/Markdown';
import type { ScreenProps } from '../routes';
import { BOOKS, bookById, bookLessons, chapterTitle, coverage, ALL_BOOK_CARDS, type BookDef } from '../../data/books';
import { COMPARE, type Relation } from '../../data/books/compare';
import { DICKENS, SHAKESPEARE, SHAKESPEARE_ROUTE, type RouteStop } from '../../data/books/smile';
import { routeQuestion } from '../../data/books/route';
import { ClaimChip, MemoryCards, Player, dueCount } from './Basics';
import './basics.css';
import './books.css';

type Tab = 'chapters' | 'techniques' | 'cards' | 'coverage' | 'route';

export default function Books({ go, sub }: ScreenProps) {
  const [id, tabRaw] = (sub ?? '').split('/');
  if (id === 'compare') return <Compare go={go} />;
  const book = bookById(id);
  if (!book) return <Library go={go} />;
  const tab = (['techniques', 'cards', 'coverage', 'route'].includes(tabRaw) ? tabRaw : 'chapters') as Tab;
  return <Academy key={book.id} book={book} tab={tab} go={go} />;
}

function Legend() {
  const t = useT();
  return (
    <div className="bk-legend small">
      <span><ClaimChip k="a" /> {t(L('the author’s claim or method', 'yazarın iddiası ya da yöntemi'))}</span>
      <span><ClaimChip k="r" /> {t(L('research the book cites', 'kitabın aktardığı araştırma'))}</span>
      <span><ClaimChip k="n" /> {t(L('our note, caveat or cross-book view', 'bizim notumuz, uyarı ya da diğer kitapların görüşü'))}</span>
    </div>
  );
}

function Library({ go }: Pick<ScreenProps, 'go'>) {
  const t = useT();
  const course = useAppState((s) => s.course);
  const mem = useAppState((s) => s.memCards);
  const doneAll = BOOKS.reduce((a, b) => a + b.chapters.filter((c) => course?.[c.id]?.done).length, 0);
  const totalAll = BOOKS.reduce((a, b) => a + b.chapters.length, 0);
  return (
    <div className="col fade-in bk">
      <ModuleHeader id="books" chips={[
        { k: t(L('Lessons done', 'Biten ders')), v: `${doneAll}/${totalAll}` },
        { k: t(L('Cards due', 'Vadesi gelen kart')), v: dueCount(mem, ALL_BOOK_CARDS) },
      ]} />
      <p className="muted bk-intro">{t(L('Each book was read in full from its own text. Every chapter is a lesson (key points, one question, then free recall), every technique has a how-to card, and a spaced-repetition deck keeps what matters. Each point is labelled by who stands behind it:', 'Her kitap kendi metninden baştan sona okundu. Her bölüm bir ders (ana noktalar, bir soru, sonra serbest hatırlama), her tekniğin bir uygulama kartı var ve aralıklı tekrar destesi önemli olanı tutuyor. Her nokta arkasında kimin durduğuna göre etiketli:'))}</p>
      <Legend />
      <div className="bk-books">
        {BOOKS.map((b) => {
          const done = b.chapters.filter((c) => course?.[c.id]?.done).length;
          const due = dueCount(mem, b.cards);
          return (
            <button key={b.id} className="panel bk-book" onClick={() => go('books', b.id)}>
              <span className="bk-book-t">{b.title}</span>
              <span className="small muted">{b.author} · {b.year}</span>
              <span className="bk-book-b small">{t(b.blurb)}</span>
              <span className="progress"><span style={{ width: `${(100 * done) / b.chapters.length}%` }} /></span>
              <span className="bk-book-m small mono">
                <span>{done}/{b.chapters.length} {t(L('lessons', 'ders'))}</span>
                <span>{b.techniques.length} {t(L('techniques', 'teknik'))}</span>
                <span>{b.cards.length} {t(L('cards', 'kart'))}{due > 0 ? ` · ${due} ${t(L('due', 'vadeli'))}` : ''}</span>
              </span>
            </button>
          );
        })}
      </div>
      <button className="btn primary bk-compare-btn" onClick={() => go('books', 'compare')}>
        <span>{t(L('Compare the four books', 'Dört kitabı karşılaştır'))}</span>
        <span className="small">{t(Lf('{0} topics: where they agree, differ or conflict', '{0} konu: nerede hemfikir, farklı ya da çelişkili', COMPARE.length))}</span>
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

function Academy({ book, tab, go }: { book: BookDef; tab: Tab; go: ScreenProps['go'] }) {
  const t = useT();
  const course = useAppState((s) => s.course);
  const mem = useAppState((s) => s.memCards);
  const lessons = useMemo(() => bookLessons(book), [book]);
  const [open, setOpen] = useState<number | null>(null);
  const done = book.chapters.filter((c) => course?.[c.id]?.done).length;
  const nextI = book.chapters.findIndex((c) => !course?.[c.id]?.done);

  if (open !== null) return <Player key={lessons[open].id} lessons={lessons} index={open} onExit={() => setOpen(null)} onNext={() => setOpen(open + 1 < lessons.length ? open + 1 : null)} />;

  const tabs: { id: Tab; label: L }[] = [
    { id: 'chapters', label: L('Chapters', 'Bölümler') },
    { id: 'techniques', label: L('Techniques', 'Teknikler') },
    { id: 'cards', label: L('Cards', 'Kartlar') },
    ...(book.id === 'smile' ? [{ id: 'route' as Tab, label: L('Route trainer', 'Güzergâh antrenörü') }] : []),
    { id: 'coverage', label: L('Coverage', 'Kapsam') },
  ];
  const due = dueCount(mem, book.cards);

  return (
    <div className="col fade-in bk basics">
      <button className="btn sm ghost bk-back" data-back onClick={() => go('books')}><ArrowLeft size={15} />{t(L('All books', 'Tüm kitaplar'))}</button>
      <header className="bx-head">
        <h1>{book.title}</h1>
        <div className="small muted">{book.author} · {book.year}</div>
        <p className="muted">{t(book.blurb)}</p>
        <div className="progress"><div style={{ width: `${(100 * done) / book.chapters.length}%` }} /></div>
        <div className="small muted mono">{done} / {book.chapters.length}</div>
      </header>
      <div className="seg bx-tabs" role="tablist">
        {tabs.map((x) => (
          <button key={x.id} role="tab" aria-selected={tab === x.id} className={tab === x.id ? 'on' : ''} onClick={() => go('books', x.id === 'chapters' ? book.id : `${book.id}/${x.id}`)}>
            {t(x.label)}{x.id === 'cards' && due > 0 && <span className="bx-badge">{due}</span>}
          </button>
        ))}
      </div>

      {tab === 'chapters' && (
        <>
          {nextI >= 0 && (
            <button className="btn primary bx-continue" onClick={() => setOpen(nextI)}>
              <span>{course?.[book.chapters[nextI].id]?.step ? t(L('Continue', 'Devam et')) : nextI === 0 ? t(L('Start', 'Başla')) : t(L('Next lesson', 'Sonraki ders'))}</span>
              <span className="bx-continue-sub">{t(book.chapters[nextI].ref)} · {t(book.chapters[nextI].title)}</span>
              <ChevronRight size={20} />
            </button>
          )}
          <Legend />
          <div className="bx-list">
            {book.chapters.map((c, i) => {
              const p = course?.[c.id];
              return (
                <button key={c.id} className={`bx-row ${p?.done ? 'done' : ''} ${nextI === i ? 'next' : ''}`} onClick={() => setOpen(i)}>
                  <span className="bx-n">{p?.done ? <Check size={15} strokeWidth={3} /> : i + 1}</span>
                  <span className="bx-body">
                    <span className="bx-t">{t(c.title)}</span>
                    <span className="bx-g">{t(c.ref)} · {t(c.gist)}</span>
                  </span>
                  <span className="bx-meta mono">{p?.done ? `${p.right}/${p.asked}` : p?.step ? `${p.step}/4` : ''}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {tab === 'techniques' && (
        <div className="bk-techs">
          {book.techniques.map((x) => {
            const ch = book.chapters.find((c) => c.id === x.ch);
            return (
              <section key={x.id} className="panel bk-tech">
                <h3>{t(x.name)}</h3>
                <div className="small muted bk-tech-src"><ClaimChip k={x.kind} /> {ch ? `${t(ch.ref)} · ${t(ch.title)}` : ''}</div>
                <ol>{x.steps.map((s, j) => <li key={j}><Markdown text={t(s)} /></li>)}</ol>
                {x.example && <div className="bk-tech-ex small"><b>{t(L('Example', 'Örnek'))}:</b> {t(x.example)}</div>}
              </section>
            );
          })}
        </div>
      )}

      {tab === 'cards' && <MemoryCards key={book.id} deck={book.cards} titleOf={chapterTitle} title={Lf('{0} — cards', '{0} — kartlar', book.title)} />}

      {tab === 'route' && book.id === 'smile' && <RouteTrainer />}

      {tab === 'coverage' && <Coverage book={book} />}
    </div>
  );
}

function Coverage({ book }: { book: BookDef }) {
  const t = useT();
  const course = useAppState((s) => s.course);
  const cov = coverage(book, course);
  return (
    <div className="col bk-cov">
      <p className="small muted">{t(Lf('Read in full from the book’s own text on {0}. EPUBs have no fixed page numbers, so references are the book’s chapter and section titles. {1} of {2} parts became lessons; omissions and partial coverage are listed below with the reason.', 'Kitabın kendi metninden {0} tarihinde baştan sona okundu. EPUB’ların sabit sayfa numarası yok; bu yüzden referanslar kitabın bölüm ve kısım başlıkları. {2} parçanın {1}’i ders oldu; çıkarılanlar ve kısmi kapsananlar nedeniyle birlikte aşağıda.', book.readOn, cov.covered, cov.total))}</p>
      <div className="bk-table-wrap">
        <table className="t bk-table">
          <thead><tr><th>{t(L('Part', 'Kısım'))}</th><th>{t(L('Lesson', 'Ders'))}</th><th className="num">{t(L('Cards', 'Kart'))}</th><th className="num">{t(L('Techniques', 'Teknik'))}</th><th>{t(L('Status', 'Durum'))}</th></tr></thead>
          <tbody>
            {cov.rows.map((r) => (
              <tr key={r.ch.id}>
                <td><div>{t(r.ch.ref)}</div><div className="small muted">{t(r.ch.title)}</div></td>
                <td>{t(L('Yes', 'Var'))} · {r.ch.claims.length} {t(L('points', 'nokta'))}</td>
                <td className="num">{r.cards}</td>
                <td className="num">{r.techniques}</td>
                <td>{r.done ? <span className="tag ok">{t(L('Done', 'Bitti'))}</span> : <span className="tag">{t(L('Not yet', 'Henüz değil'))}</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {book.gaps.length > 0 && (
        <section className="panel">
          <h3>{t(L('Not turned into app content, or only partly', 'Uygulama içeriğine dönüşmeyen ya da kısmen dönüşenler'))}</h3>
          <ul className="bk-gaps">
            {book.gaps.map((g, i) => (
              <li key={i}><span className={`tag ${g.status === 'omitted' ? 'warn' : ''}`}>{g.status === 'omitted' ? t(L('Omitted', 'Çıkarıldı')) : t(L('Partial', 'Kısmi'))}</span> <b>{t(g.ref)}</b> — {t(g.why)}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

const REL: Record<Relation, L> = { agree: L('Agree', 'Hemfikir'), differ: L('Differ', 'Farklı'), conflict: L('Conflict', 'Çelişki') };

function Compare({ go }: Pick<ScreenProps, 'go'>) {
  const t = useT();
  const [f, setF] = useState<'all' | Relation>('all');
  const list = COMPARE.filter((c) => f === 'all' || c.relation === f);
  return (
    <div className="col fade-in bk">
      <button className="btn sm ghost bk-back" data-back onClick={() => go('books')}><ArrowLeft size={15} />{t(L('All books', 'Tüm kitaplar'))}</button>
      <header className="bx-head">
        <h1>{t(L('The four books compared', 'Dört kitabın karşılaştırması'))}</h1>
        <p className="muted">{t(L('What each book says on the same question, with the chapter. The verdict and the last line are ours.', 'Her kitabın aynı soruda ne dediği, bölümüyle. Hüküm ve son satır bizim.'))}</p>
      </header>
      <div className="seg" role="tablist">
        {(['all', 'conflict', 'differ', 'agree'] as const).map((x) => (
          <button key={x} role="tab" aria-selected={f === x} className={f === x ? 'on' : ''} onClick={() => setF(x)}>
            {x === 'all' ? t(L('All', 'Tümü')) : t(REL[x])} <span className="small muted">{x === 'all' ? COMPARE.length : COMPARE.filter((c) => c.relation === x).length}</span>
          </button>
        ))}
      </div>
      {list.map((c) => (
        <section key={c.id} className="panel bk-cmp">
          <h3><span className={`bk-rel r-${c.relation}`}>{t(REL[c.relation])}</span> {t(c.topic)}</h3>
          <div className="bk-cmp-rows">
            {c.positions.map((p) => {
              const b = bookById(p.book)!;
              const ch = b.chapters.find((x) => x.id === p.ch);
              return (
                <button key={p.book + p.ch} className="bk-cmp-row" onClick={() => go('books', b.id)}>
                  <span className="bk-cmp-b">{b.title}<span className="small muted">{ch ? t(ch.ref) : ''}</span></span>
                  <span>{t(p.md)}</span>
                </button>
              );
            })}
          </div>
          <div className="bk-cmp-note small"><ClaimChip k="n" /> {t(c.note)}</div>
        </section>
      ))}
    </div>
  );
}

function RouteTrainer() {
  const t = useT();
  const [which, setWhich] = useState<'shakespeare' | 'dickens'>('shakespeare');
  const [mode, setMode] = useState<'walk' | 'test'>('walk');
  const list: RouteStop[] = which === 'shakespeare' ? SHAKESPEARE : DICKENS;
  return (
    <div className="col bk-route">
      <div className="row wrap gap-s">
        <div className="seg" role="tablist">
          <button role="tab" aria-selected={which === 'shakespeare'} className={which === 'shakespeare' ? 'on' : ''} onClick={() => setWhich('shakespeare')}>{t(L('Shakespeare · 37', 'Shakespeare · 37'))}</button>
          <button role="tab" aria-selected={which === 'dickens'} className={which === 'dickens' ? 'on' : ''} onClick={() => setWhich('dickens')}>{t(L('Dickens · 20', 'Dickens · 20'))}</button>
        </div>
        <div className="seg" role="tablist">
          <button role="tab" aria-selected={mode === 'walk'} className={mode === 'walk' ? 'on' : ''} onClick={() => setMode('walk')}>{t(L('Walk the route', 'Güzergâhı yürü'))}</button>
          <button role="tab" aria-selected={mode === 'test'} className={mode === 'test' ? 'on' : ''} onClick={() => setMode('test')}>{t(L('Test yourself', 'Kendini sına'))}</button>
        </div>
      </div>
      <p className="small muted">{which === 'shakespeare'
        ? t(Lf('The book’s route runs: {0}. Picture each cue at its place, in order.', 'Kitabın güzergâhı: {0}. Her ipucunu sırayla yerinde canlandır.', SHAKESPEARE_ROUTE.map((p) => t(p)).join(' → ')))
        : t(L('The book asks you to choose your own 20-stop route. Fix it first, then walk it here.', 'Kitap 20 duraklı güzergâhı senin seçmeni istiyor. Önce güzergâhını belirle, sonra burada yürü.'))}</p>
      {mode === 'walk' ? <RouteWalk key={which} list={list} /> : <RouteTest key={which} list={list} />}
    </div>
  );
}

function RouteWalk({ list }: { list: RouteStop[] }) {
  const t = useT();
  const [i, setI] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [shown, setShown] = useState(false);
  const step = (d: number) => { setI((x) => Math.min(list.length - 1, Math.max(0, x + d))); setShown(false); };
  const s = list[i];
  return (
    <div className="panel bx-card bk-walk">
      <div className="small muted mono">{i + 1} / {list.length} · {dir === 1 ? t(L('forwards', 'ileri')) : t(L('backwards', 'geri'))}</div>
      <div className="bk-walk-cue">{t(s.cue)}</div>
      {shown ? <div className="bk-walk-item">{s.item}</div> : <button className="btn" onClick={() => setShown(true)}><Eye size={15} />{t(L('Say it, then reveal', 'Söyle, sonra göster'))}</button>}
      <div className="bx-actions">
        <button className="btn ghost" onClick={() => step(-dir)} disabled={dir === 1 ? i === 0 : i === list.length - 1}><ArrowLeft size={15} />{t(L('Previous stop', 'Önceki durak'))}</button>
        <button className="btn" onClick={() => { const nd = dir === 1 ? -1 : 1; setDir(nd); setI(nd === 1 ? 0 : list.length - 1); setShown(false); }}><RotateCcw size={15} />{dir === 1 ? t(L('Walk backwards', 'Geriye yürü')) : t(L('Walk forwards', 'İleri yürü'))}</button>
        <button className="btn primary" onClick={() => step(dir)} disabled={dir === 1 ? i === list.length - 1 : i === 0}>{t(L('Next stop', 'Sonraki durak'))}<ChevronRight size={15} /></button>
      </div>
    </div>
  );
}

function RouteTest({ list }: { list: RouteStop[] }) {
  const t = useT();
  const [seed, setSeed] = useState(() => Date.now() % 100000);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, asked: 0 });
  const q = useMemo(() => routeQuestion(list, seed), [list, seed]);
  const live = useLiveSession(() => ({ module: 'memory', game: 'books:route-test' }));
  const pick = (j: number) => {
    if (picked !== null) return;
    setPicked(j); setScore((s) => ({ right: s.right + (j === q.answer ? 1 : 0), asked: s.asked + 1 }));
    live.add({ prompt: q.prompt.en, answer: String(q.choices[q.answer]), given: String(q.choices[j]), correct: j === q.answer, ms: 0, category: 'books:route', difficulty: 1, seed, t: Date.now() });
  };
  return (
    <div className="panel bx-card">
      <div className="small muted mono">{t(Lf('Score {0} / {1}', 'Puan {0} / {1}', score.right, score.asked))}</div>
      <p><b>{t(q.prompt)}</b></p>
      <div className="bx-choices">
        {q.choices.map((c, j) => (
          <button key={j} className={`bx-choice ${picked !== null && j === q.answer ? 'right' : picked === j ? 'wrong' : ''}`} disabled={picked !== null} onClick={() => pick(j)}>{c}</button>
        ))}
      </div>
      {picked !== null && (
        <div className="bx-actions">
          <span className="small muted">{picked === q.answer ? t(L('Correct.', 'Doğru.')) : t(Lf('Answer: {0}. Walk to it and look at the image again.', 'Cevap: {0}. Oraya yürü ve imgeye tekrar bak.', q.choices[q.answer]))}</span>
          <button className="btn primary" onClick={() => { setSeed((s) => s + 1); setPicked(null); }}><Shuffle size={15} />{t(L('Next question', 'Sonraki soru'))}</button>
        </div>
      )}
    </div>
  );
}
