import { useMemo, useRef, useState } from 'react';
import { addCard, dueCards, gradeCard } from '../../core/cards';
import { previewIntervals, retrievability, type Grade } from '../../core/fsrs';
import { setState, useAppState } from '../../core/store';
import { FORMULAS } from '../../data/formulas';
import { LESSONS } from '../../data/lessons';
import { GLOSSARY } from '../../data/glossary';
import { L, Lf, UI, useLang, useT } from '../../i18n';
import { RichText, Stat, useHotkeys } from '../components/kit';
import { BarChart } from '../components/charts';
import type { ScreenProps } from '../App';
import { ModuleHeader } from '../components/visual';

const isTex = (s: string) => /\\|\^|_\{|\\frac/.test(s) && !s.includes(' $');

export default function Srs({ sub }: ScreenProps) {
  const t = useT();
  const lang = useLang();
  const cards = useAppState((s) => s.cards);
  const target = useAppState((s) => s.settings.requestRetention);
  const [reviewing, setReviewing] = useState(sub === 'review' && dueCards().length > 0);
  const due = useMemo(() => dueCards(), [cards, reviewing]); // eslint-disable-line react-hooks/exhaustive-deps
  const decks = [...new Set(cards.map((c) => c.deck))];
  // forecast next 14 days
  const forecast = Array.from({ length: 14 }, (_, d) => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const a = start.getTime() + d * 86400000;
    const b = a + 86400000;
    return { label: d === 0 ? t(L('today', 'bugün')) : `+${d}`, value: cards.filter((c) => !c.suspended && (d === 0 ? c.mem.due < b : c.mem.due >= a && c.mem.due < b)).length };
  });
  const reviewed = cards.flatMap((c) => c.history);
  const retention = reviewed.filter((h) => h.retrievability != null);
  const actualRet = retention.length ? retention.filter((h) => h.grade > 1).length / retention.length : NaN;

  if (reviewing) return <ReviewSession onExit={() => setReviewing(false)} />;

  return (
    <div className="col fade-in">
      <ModuleHeader id="srs" />
      <div className="panel">
        <div className="grid g4">
          <Stat k={t(L('Due now', 'Şimdi vadesi gelen'))} v={due.length} tone={due.length ? 'amber' : 'green'} />
          <Stat k={t(L('Cards', 'Kartlar'))} v={cards.length} />
          <Stat k={t(L('Reviews logged', 'Kayıtlı tekrar'))} v={reviewed.length} />
          <Stat k={t(L('Measured retention', 'Ölçülen kalıcılık'))} v={Number.isFinite(actualRet) ? `${Math.round(actualRet * 100)}%` : '—'} d={t(L('reviews graded ≥ Hard', '≥ Zor notlanan tekrarlar'))} />
        </div>
        <div className="row mt">
          <button className="btn primary" disabled={!due.length} onClick={() => setReviewing(true)}>{t(L('Review due cards', 'Vadesi gelenleri tekrar et'))} ({due.length})</button>
          <span className="small faint">FSRS-4.5 · {t(L('target retention', 'hedef kalıcılık'))} {Math.round(target * 100)}%</span>
        </div>
      </div>
      <div className="panel">
        <h3>{t(L('Review forecast (14 days)', 'Tekrar tahmini (14 gün)'))}</h3>
        {cards.length ? <BarChart bars={forecast} height={160} /> : <div className="empty">{t(L('No cards yet. Seed decks below.', 'Henüz kart yok. Aşağıdan deste ekleyin.'))}</div>}
      </div>
      <div className="panel">
        <h3>{t(L('Seed decks', 'Deste ekle'))}</h3>
        <div className="row mt">
          <button className="btn" onClick={() => FORMULAS.forEach((f) => addCard('formulas', f.name, f.latex, `formula:${f.id}`))}>{t(L('Formulas', 'Formüller'))} ({FORMULAS.length})</button>
          <button className="btn" onClick={() => LESSONS.forEach((l) => l.cards.forEach((c, i) => addCard('mnemonics', c.front, c.back, `lesson:${l.id}:${i}`)))}>{t(L('Mnemonic systems', 'Hafıza sistemleri'))}</button>
          <button className="btn" onClick={() => GLOSSARY.forEach((g) => addCard('glossary', g.term, L(g.def.en, `${g.tr} — ${g.def.tr}`), `glossary:${g.term}`))}>{t(L('Trading glossary', 'Trading sözlüğü'))} ({GLOSSARY.length})</button>
          <button className="btn" onClick={() => { for (let n = 11; n <= 30; n++) addCard('numbers', `${n}²`, String(n * n), `sq:${n}`); for (let n = 2; n <= 12; n++) addCard('numbers', `${n}³`, String(n ** 3), `cube:${n}`); }}>{t(L('Squares & cubes', 'Kareler ve küpler'))}</button>
          <button className="btn" onClick={() => [2, 3, 6, 7, 8, 9, 11, 12, 16].forEach((d) => addCard('numbers', `1/${d}`, (1 / d).toFixed(4), `frac:${d}`))}>{t(L('Fraction ↔ decimal', 'Kesir ↔ ondalık'))}</button>
        </div>
        <CustomCard />
      </div>
      {decks.length > 0 && (
        <div className="panel">
          <h3>{t(L('Decks', 'Desteler'))}</h3>
          <table className="t mt">
            <thead><tr><th>{t(L('Deck', 'Deste'))}</th><th className="num">{t(L('Cards', 'Kart'))}</th><th className="num">{t(L('Due', 'Vadeli'))}</th><th className="num">{t(L('Mean R', 'Ort. R'))}</th></tr></thead>
            <tbody>
              {decks.map((d) => {
                const cs = cards.filter((c) => c.deck === d);
                const rs = cs.filter((c) => c.mem.last).map((c) => retrievability((Date.now() - c.mem.last!) / 86400000, c.mem.stability));
                return <tr key={d}><td>{d}</td><td className="num">{cs.length}</td><td className="num">{cs.filter((c) => c.mem.due <= Date.now()).length}</td><td className="num">{rs.length ? `${Math.round((rs.reduce((a, b) => a + b, 0) / rs.length) * 100)}%` : '—'}</td></tr>;
              })}
            </tbody>
          </table>
          <p className="small faint mt">{lang === 'tr' ? 'R = FSRS’e göre şu anki hatırlama olasılığı.' : 'R = current recall probability according to FSRS.'}</p>
        </div>
      )}
    </div>
  );
}

function CustomCard() {
  const t = useT();
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [deck, setDeck] = useState('custom:my');
  return (
    <form className="row mt" onSubmit={(e) => { e.preventDefault(); if (front && back) { addCard(deck, front, back); setFront(''); setBack(''); } }}>
      <input className="input" placeholder={t(L('Front', 'Ön yüz'))} value={front} onChange={(e) => setFront(e.target.value)} />
      <input className="input" placeholder={t(L('Back', 'Arka yüz'))} value={back} onChange={(e) => setBack(e.target.value)} />
      <input className="input" style={{ width: 140 }} value={deck} onChange={(e) => setDeck(e.target.value)} aria-label="deck" />
      <button className="btn">{t(UI.add)}</button>
    </form>
  );
}

function CardFace({ text }: { text: string }) {
  return !text.includes('$') && isTex(text) ? <RichText text={`$${text}$`} /> : <span style={{ whiteSpace: 'pre-line', textAlign: 'left', display: 'inline-block' }}><RichText text={text} /></span>;
}

function ReviewSession({ onExit }: { onExit: () => void }) {
  const t = useT();
  const lang = useLang();
  const [queue] = useState(() => dueCards().map((c) => c.id));
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const shownAt = useRef(performance.now());
  const cards = useAppState((s) => s.cards);
  const card = cards.find((c) => c.id === queue[i]);
  const grade = (g: Grade) => {
    if (!card || !shown) return;
    gradeCard(card.id, g, performance.now() - shownAt.current);
    setShown(false);
    shownAt.current = performance.now();
    setI(i + 1);
  };
  useHotkeys({ ' ': () => setShown(true), '1': () => grade(1), '2': () => grade(2), '3': () => grade(3), '4': () => grade(4), escape: onExit }, [card, shown]);
  if (!card)
    return (
      <div className="panel"><h2>{t(L('Queue cleared', 'Kuyruk bitti'))} ✓</h2><p className="muted">{t(Lf('{0} cards reviewed.', '{0} kart tekrar edildi.', queue.length))}</p><button className="btn primary mt" onClick={onExit}>{t(UI.back)}</button></div>
    );
  const prev = previewIntervals(card.mem);
  const fmtI = (d: number) => (d < 1 ? `${Math.round(d * 1440)}m` : d < 30 ? `${Math.round(d)}d` : `${(d / 30).toFixed(1)}mo`);
  const front = lang === 'tr' ? card.frontTr ?? card.front : card.front;
  const back = lang === 'tr' ? card.backTr ?? card.back : card.back;
  return (
    <div className="panel fade-in">
      <div className="row between"><span className="faint mono">{i + 1}/{queue.length} · {card.deck}</span><button className="btn sm ghost" onClick={onExit}>{t(UI.close)} <span className="kbd">Esc</span></button></div>
      <div className="stage">
        <div className="prompt text"><CardFace text={front} /></div>
        {shown ? (
          <div className="formula-display" style={{ minWidth: 280 }}><CardFace text={back} /></div>
        ) : (
          <button className="btn primary" onClick={() => setShown(true)}>{t(L('Show answer', 'Cevabı göster'))} <span className="kbd">Space</span></button>
        )}
        {shown && (
          <div className="row">
            {([1, 2, 3, 4] as Grade[]).map((g) => (
              <button key={g} className={`btn ${g === 1 ? 'danger' : g === 3 ? 'primary' : ''}`} onClick={() => grade(g)}>
                {t([UI.again, UI.hard, UI.good, UI.easy][g - 1])} <span className="mono small">{fmtI(prev[g])}</span> <span className="kbd">{g}</span>
              </button>
            ))}
          </div>
        )}
        <button className="btn sm ghost" onClick={() => { setState((s) => { const c = s.cards.find((x) => x.id === card.id); if (c) c.suspended = true; }); setShown(false); setI(i + 1); }}>{t(L('Suspend card', 'Kartı askıya al'))}</button>
      </div>
    </div>
  );
}
