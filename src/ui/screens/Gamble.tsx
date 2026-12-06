/**
 * Gambling Math Lab: Bollman, Mathematics of the Big Four Casino Table Games, and Dittmar, Practical Poker Math.
 * Lessons (paraphrased, English), generated practice and tests with worked solutions, rationale and an AI tutor,
 * and exact calculators. Every number in questions and tools is computed by the engine in engines/gamble.
 */
import { useMemo, useState } from 'react';
import { L, useLang, useT } from '../../i18n';
import { LabHero } from '../components/LabHero';
import { Markdown } from '../components/Markdown';
import { useAppState } from '../../core/store';
import type { ScreenProps } from '../routes';
import { BOLLMAN, type GLesson } from '../../data/books/gambling/bollman';
import { DITTMAR, DITTMAR_TABLES } from '../../data/books/gambling/dittmar';
import { TOPICS, TOPIC_BY_ID, GROUP_NAME, genGQ, checkGQ, gAnswerText, type GTopic, type GGroup, type GQ } from '../../engines/gamble/questions';
import { baccarat, bacEV, dealerDist, pHit, oddsAgainst, ways2d6, passWin, passWithOddsHA, pNatural } from '../../engines/gamble/math';
import { Runner } from './optlab/Runner';

type Tab = 'learn' | 'practice' | 'test' | 'tools';
const LESSONS: GLesson[] = [...BOLLMAN, ...DITTMAR];
const GROUPS: GGroup[] = ['prob', 'roulette', 'craps', 'baccarat', 'blackjack', 'holdem', 'omaha'];
const ALL = TOPICS.map((x) => x.id);
const pc = (x: number, d = 2) => `${(100 * x).toFixed(d)}%`;

export default function Gamble(_: ScreenProps) {
  const t = useT();
  const lang = useLang();
  const [tab, setTab] = useState<Tab>('learn');
  const [lesson, setLesson] = useState<GLesson | null>(null);
  const [topics, setTopics] = useState<GTopic[]>([...ALL]);
  const [run, setRun] = useState<null | { kind: 'practice' | 'test'; topics: GTopic[]; title: string }>(null);
  const sessions = useAppState((s) => s.sessions.filter((x) => x.game.startsWith('gamble:')));
  const answered = sessions.reduce((a, s) => a + s.items.length, 0);
  const correct = sessions.reduce((a, s) => a + s.items.filter((i) => i.correct).length, 0);

  const make = useMemo(() => {
    if (!run) return (_i: number) => genGQ('dice-sum', 1);
    const base = Date.now() % 1e7, tp = run.topics.length ? run.topics : ALL;
    const order = run.kind === 'test' ? [...tp].sort(() => Math.sin(base) - 0.5) : tp;
    return (i: number) => genGQ(order[(i * 7 + base) % order.length], base + i * 7919, 3);
  }, [run]);
  const name = (x: string): [string, string] => { const d = TOPIC_BY_ID[x as GTopic]; return d ? [d.en, d.tr] : [x, x]; };

  if (run) return <Runner<GQ> title={run.title} make={make} count={run.kind === 'test' ? 20 : undefined} timed={run.kind === 'test'} game={run.kind} prefix="gamble" check={checkGQ} answerOf={gAnswerText} topicName={name} onExit={() => setRun(null)} />;
  if (lesson) return (
    <div className="col fade-in">
      <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setLesson(null)}>← {t(L('Lessons', 'Dersler'))}</button>
      <div className="panel md-book">
        <div className="small muted">{lesson.group}</div>
        <h2 style={{ marginTop: 4 }}>{lesson.title}</h2>
        <Markdown text={lesson.md} />
      </div>
      {lesson.practice?.length ? <button className="btn primary next-btn" onClick={() => setRun({ kind: 'practice', topics: lesson.practice as GTopic[], title: lesson.title })}>{t(L('Practise this lesson', 'Bu dersi çalış'))} →</button> : null}
      <button className="btn ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setLesson(null)}>← {t(L('Lessons', 'Dersler'))}</button>
    </div>
  );

  const tabs: { v: Tab; label: string }[] = [
    { v: 'learn', label: t(L('Learn', 'Öğren')) }, { v: 'practice', label: t(L('Practice', 'Alıştırma')) },
    { v: 'test', label: t(L('Test', 'Test')) }, { v: 'tools', label: t(L('Calculators', 'Hesaplayıcılar')) },
  ];
  return (
    <div className="col fade-in">
      <LabHero id="gamble" sub="Bollman · Dittmar" stats={[
        { k: t(L('Lessons', 'Ders')), v: LESSONS.length },
        { k: t(L('Answered', 'Cevap')), v: answered },
        { k: t(L('Accuracy', 'İsabet')), v: answered ? `${Math.round((100 * correct) / answered)}%` : '—' },
      ]} about={t(L('Built from Bollman, Mathematics of the Big Four Casino Table Games (2021) and Dittmar, Practical Poker Math (2008). Lessons are paraphrased in English (the books’ language). Every answer, solution step and calculator value is computed by exact engines (dice and card enumeration, an 8-deck baccarat enumeration, a recursive dealer model); Dittmar’s table drill uses the book’s printed odds.', 'Bollman, Mathematics of the Big Four Casino Table Games (2021) ve Dittmar, Practical Poker Math (2008) kitaplarından. Dersler İngilizce (kitapların dili) özetlenmiştir. Her cevap, çözüm adımı ve hesaplayıcı değeri kesin motorlarla hesaplanır; Dittmar tablo alıştırması kitabın basılı oranlarını kullanır.'))} />
      <div className="tabbar sticky">{tabs.map((x) => <button key={x.v} className={tab === x.v ? 'on' : ''} onClick={() => setTab(x.v)}>{x.label}</button>)}</div>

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
        <div className="col" style={{ gap: 10 }}>
          {GROUPS.map((g) => {
            const xs = TOPICS.filter((x) => x.group === g);
            const allOn = xs.every((x) => topics.includes(x.id));
            return (
              <div key={g} className="panel tight col" style={{ gap: 8 }}>
                <div className="row between"><strong>{GROUP_NAME[g][lang === 'tr' ? 1 : 0]}</strong>
                  <div className="row gap-s">
                    <button className="btn sm ghost" onClick={() => setRun({ kind: 'practice', topics: xs.map((x) => x.id), title: GROUP_NAME[g][lang === 'tr' ? 1 : 0] })}>▶ {t(L('Practise', 'Çalış'))}</button>
                    <button className="btn sm ghost" onClick={() => setTopics(allOn ? topics.filter((y) => !xs.some((x) => x.id === y)) : [...new Set([...topics, ...xs.map((x) => x.id)])])}>{allOn ? '−' : '+'}</button>
                  </div>
                </div>
                <div className="reveal" style={{ marginTop: 0 }}>
                  {xs.map((x) => { const on = topics.includes(x.id); return <button key={x.id} className={on ? 'on' : ''} onClick={() => setTopics(on ? topics.filter((y) => y !== x.id) : [...topics, x.id])}>{lang === 'tr' ? x.tr : x.en}</button>; })}
                </div>
              </div>
            );
          })}
          <button className="btn primary next-btn" disabled={!topics.length} onClick={() => setRun({ kind: 'practice', topics, title: t(L('Practice — selected topics', 'Alıştırma — seçili konular')) })}>{t(L('Practise selected topics', 'Seçili konuları çalış'))} ({topics.length}) →</button>
          <div className="small muted">{t(L('Endless generated questions. After each answer open the worked solution, the rationale, or ask the AI tutor about that exact question.', 'Sonsuz üretilmiş soru. Her cevaptan sonra çözümü, gerekçeyi açın ya da YZ eğitmene o soruyu sorun.'))}</div>
        </div>
      )}

      {tab === 'test' && (
        <div className="col" style={{ gap: 8 }}>
          <div className="panel tight small muted">{t(L('20 questions, timed, scored and saved to your history. Solutions appear at the end.', '20 soru, süreli, puanlanır ve geçmişinize kaydedilir. Çözümler sonda görünür.'))}</div>
          <button className="lrow" onClick={() => setRun({ kind: 'test', topics: ALL, title: t(L('Test — everything', 'Test — hepsi')) })}><span className="t">{t(L('Everything (all games)', 'Hepsi (tüm oyunlar)'))}</span><span className="go">›</span></button>
          {GROUPS.map((g) => <button key={g} className="lrow" onClick={() => setRun({ kind: 'test', topics: TOPICS.filter((x) => x.group === g).map((x) => x.id), title: `${t(L('Test', 'Test'))} — ${GROUP_NAME[g][lang === 'tr' ? 1 : 0]}` })}><span className="t">{GROUP_NAME[g][lang === 'tr' ? 1 : 0]}</span><span className="go">›</span></button>)}
        </div>
      )}

      {tab === 'tools' && <Tools />}
    </div>
  );
}

function Tools() {
  const t = useT();
  const [outs, setOuts] = useState(9);
  const [pot, setPot] = useState(100);
  const [bet, setBet] = useState(50);
  const [decks, setDecks] = useState(8);
  const [h17, setH17] = useState(false);
  const bac = baccarat(decks), ev = bacEV(decks);
  const turn = outs / 47, both = pHit(outs, 47, 2), river = outs / 46;
  const need = bet / (pot + 2 * bet);
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="panel col" style={{ gap: 8 }}>
        <strong>{t(L('Hold’em outs & pot odds', 'Hold’em out ve pot oranı'))}</strong>
        <div className="sliders">
          <label><span>{t(L('Outs', 'Out'))} <b className="mono">{outs}</b></span><input type="range" min={1} max={20} value={outs} onChange={(e) => setOuts(+e.target.value)} /></label>
          <label><span>{t(L('Pot before bet', 'Bahis öncesi pot'))} <b className="mono">{pot}</b></span><input type="range" min={10} max={500} step={10} value={pot} onChange={(e) => setPot(+e.target.value)} /></label>
          <label><span>{t(L('Bet to call', 'Call tutarı'))} <b className="mono">{bet}</b></span><input type="range" min={5} max={300} step={5} value={bet} onChange={(e) => setBet(+e.target.value)} /></label>
        </div>
        <div className="facts">
          <div className="fact"><div className="k">{t(L('Turn (47 unseen)', 'Turn (47 görünmeyen)'))}</div><div className="v">{pc(turn, 1)}</div><div className="f">{oddsAgainst(turn).toFixed(2)} : 1</div></div>
          <div className="fact"><div className="k">{t(L('Turn or river', 'Turn ya da river'))}</div><div className="v">{pc(both, 1)}</div><div className="f">{oddsAgainst(both).toFixed(2)} : 1 · {t(L('rule of 4', '4 kuralı'))} {Math.min(100, 4 * outs)}%</div></div>
          <div className="fact"><div className="k">{t(L('River (46 unseen)', 'River (46 görünmeyen)'))}</div><div className="v">{pc(river, 1)}</div><div className="f">{oddsAgainst(river).toFixed(2)} : 1</div></div>
          <div className={`fact ${river >= need ? 'good' : 'bad'}`}><div className="k">{t(L('Needed to call (river)', 'Call için gereken (river)'))}</div><div className="v">{pc(need, 1)}</div><div className="f">{t(L('pot odds', 'pot oranı'))} {((pot + bet) / bet).toFixed(2)} : 1 → {river >= need ? t(L('call', 'call')) : t(L('fold', 'fold'))}</div></div>
        </div>
      </div>

      <div className="panel col" style={{ gap: 8 }}>
        <div className="row between"><strong>{t(L('Baccarat (exact enumeration)', 'Bakara (kesin sayım)'))}</strong>
          <div className="tabbar">{[1, 6, 8].map((d) => <button key={d} className={decks === d ? 'on' : ''} onClick={() => setDecks(d)}>{d} {t(L('deck', 'deste'))}</button>)}</div></div>
        <div className="facts">
          <div className="fact"><div className="k">P(Banker)</div><div className="v">{bac.banker.toFixed(4)}</div><div className="f">HA {pc(-ev.banker)}</div></div>
          <div className="fact"><div className="k">P(Player)</div><div className="v">{bac.player.toFixed(4)}</div><div className="f">HA {pc(-ev.player)}</div></div>
          <div className="fact"><div className="k">P(Tie)</div><div className="v">{bac.tie.toFixed(4)}</div><div className="f">8–1 HA {pc(-ev.tie)}</div></div>
          <div className="fact"><div className="k">EZ / Dragon 7</div><div className="v">{pc(-ev.ezBanker)}</div><div className="f">Dragon 7 HA {pc(-ev.dragon7)}</div></div>
        </div>
      </div>

      <div className="panel col" style={{ gap: 8 }}>
        <div className="row between"><strong>{t(L('Blackjack dealer outcomes (infinite deck)', 'Blackjack krupiye sonuçları (sonsuz deste)'))}</strong>
          <div className="tabbar"><button className={!h17 ? 'on' : ''} onClick={() => setH17(false)}>S17</button><button className={h17 ? 'on' : ''} onClick={() => setH17(true)}>H17</button></div></div>
        <div style={{ overflowX: 'auto' }}>
          <table className="legs mono" style={{ fontSize: '0.8em' }}>
            <thead><tr><td>{t(L('Up', 'Açık'))}</td><td className="n">17</td><td className="n">18</td><td className="n">19</td><td className="n">20</td><td className="n">21</td><td className="n">BJ</td><td className="n">{t(L('Bust', 'Patlama'))}</td></tr></thead>
            <tbody>{[2, 3, 4, 5, 6, 7, 8, 9, 10, 1].map((u) => { const d = dealerDist(u, h17); return <tr key={u}><td>{u === 1 ? 'A' : u}</td>{([17, 18, 19, 20, 21] as const).map((k) => <td key={k} className="n">{pc(d[k], 1)}</td>)}<td className="n">{pc(d.bj, 1)}</td><td className="n" style={{ color: d.bust > 0.35 ? 'var(--green)' : undefined }}>{pc(d.bust, 1)}</td></tr>; })}</tbody>
          </table>
        </div>
        <div className="small muted">{t(L('P(natural) from the top of 1 / 6 / 8 decks:', 'İlk kartlardan P(natural), 1 / 6 / 8 deste:'))} <span className="mono">{[1, 6, 8].map((n) => pNatural(n).toFixed(4)).join(' / ')}</span></div>
      </div>

      <div className="panel col" style={{ gap: 8 }}>
        <strong>{t(L('Craps at a glance', 'Bir bakışta craps'))}</strong>
        <div style={{ overflowX: 'auto' }}>
          <table className="legs mono" style={{ fontSize: '0.8em' }}>
            <thead><tr><td>{t(L('Total', 'Toplam'))}</td>{Array.from({ length: 11 }, (_, i) => <td key={i} className="n">{i + 2}</td>)}</tr></thead>
            <tbody><tr><td>{t(L('Ways', 'Yol'))}</td>{Array.from({ length: 11 }, (_, i) => <td key={i} className="n">{ways2d6(i + 2)}</td>)}</tr></tbody>
          </table>
        </div>
        <div className="facts">
          <div className="fact"><div className="k">P(Pass wins)</div><div className="v">{passWin().toFixed(4)}</div><div className="f">244/495 · HA 1.41%</div></div>
          {[1, 3, 5, 10].map((m) => <div key={m} className="fact"><div className="k">Pass + {m}× odds</div><div className="v">{pc(passWithOddsHA(m), 3)}</div><div className="f">{t(L('per total wagered', 'toplam bahis başına'))}</div></div>)}
        </div>
      </div>

      <div className="panel col" style={{ gap: 6 }}>
        <strong>{t(L('Dittmar’s reference odds (book tables)', 'Dittmar’ın referans oranları (kitap tabloları)'))}</strong>
        <div style={{ overflowX: 'auto', maxHeight: 360 }}>
          <table className="legs" style={{ fontSize: '0.8em' }}>
            <tbody>{DITTMAR_TABLES.map((r, i) => <tr key={i}><td className="muted">{r.game === 'omaha' ? 'O8' : 'NLH'} · {r.round}</td><td>{r.hand}</td><td>{r.target}</td><td className="n">{r.odds}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
