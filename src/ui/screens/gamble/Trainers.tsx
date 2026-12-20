/**
 * Gambling trainers: blackjack basic strategy (Bollman's table as the key, exact infinite-deck EVs shown),
 * Hold'em outs & pot odds (outs counted by trying every unseen card), and a bankroll / Kelly / risk-of-ruin
 * simulator (Monte Carlo, labelled as simulation, next to the closed-form values).
 */
import { AIButton } from '../../components/AIButton';
import { useMemo, useRef, useState } from 'react';
import { L, Lf, useLang, useT } from '../../../i18n';
import { Rng } from '../../../core/rng';
import { type ItemResult } from '../../../core/store';
import { useLiveSession } from '../../../core/liveSession';
import { BS_HARD, BS_SOFT, BS_PAIRS, baccarat, passWin, type BJAction } from '../../../engines/gamble/math';
import { dealBJ, cardLabel, type BJHand, type BJMode, dealPoker, pcard, pByRiver, pNext, potOddsNeed, type PokerSpot, simulateBankroll, betEV, betSD, kellyBinary, ruinEvenMoney, type BetSpec, type SimResult } from '../../../engines/gamble/trainers';
import { LineChart } from '../../components/charts';
import { SimBanner } from '../../components/kit';
import { Flame, Play, Table2 } from 'lucide-react';
import './trainers.css';

const pc = (x: number, d = 1) => `${(100 * x).toFixed(d)}%`;
const ACTIONS: { a: BJAction; key: string; en: string; tr: string }[] = [
  { a: 'Hit', key: 'H', en: 'Hit', tr: 'Kart çek' },
  { a: 'Stand', key: 'S', en: 'Stand', tr: 'Dur' },
  { a: 'Double', key: 'D', en: 'Double', tr: 'İkiye katla' },
  { a: 'Split', key: 'P', en: 'Split', tr: 'Böl' },
];

function Card({ v, suit, hidden }: { v: string; suit?: string; hidden?: boolean }) {
  const red = suit === '♥' || suit === '♦';
  return <span className={`pc-card ${hidden ? 'back' : ''} ${red ? 'red' : ''}`}>{hidden ? '' : <>{v}{suit && <small>{suit}</small>}</>}</span>;
}

// ───────────────────────── Blackjack ─────────────────────────
/** rounds: stop after this many hands and call onDone (daily session); open-ended otherwise. */
export function BlackjackTrainer({ rounds, onDone }: { rounds?: number; onDone?: () => void }) {
  const t = useT();
  const lang = useLang();
  const rng = useRef(new Rng());
  const [mode, setMode] = useState<BJMode>('all');
  const [hand, setHand] = useState<BJHand>(() => dealBJ(rng.current, 'all'));
  const [pick, setPick] = useState<BJAction | null>(null);
  const [log, setLog] = useState<ItemResult[]>([]);
  const [chart, setChart] = useState(false);
  const t0 = useRef(Date.now()), tq = useRef(Date.now());
  // a ten-count card is shown as 10, J, Q or K (value is the same)
  const faces = useMemo(() => [hand.up, hand.c1, hand.c2].map((v) => (v === 10 ? rng.current.pick(['10', 'J', 'Q', 'K']) : cardLabel(v))), [hand]);
  // suits dealt without repeating a card already on the table (no two identical cards, e.g. two 7♠)
  const suits = useMemo(() => {
    const out: string[] = [];
    faces.forEach((f, i) => { const free = ['♠', '♥', '♦', '♣'].filter((x) => !faces.slice(0, i).some((g, j) => g === f && out[j] === x)); out.push(rng.current.pick(free)); });
    return out;
  }, [faces]);
  const evBest = (Object.entries(hand.evs) as [BJAction, number][]).sort((a, b) => b[1] - a[1])[0][0];
  const marginal = evBest !== hand.key;
  const ok = pick != null && (pick === hand.key || (marginal && pick === evBest));
  const done = rounds != null && log.length >= rounds;
  const right = log.filter((x) => x.correct).length;
  let streak = 0; for (let j = log.length - 1; j >= 0 && log[j].correct; j--) streak++;

  // each hand is saved as soon as it is answered (save-as-you-play)
  const live = useLiveSession(() => ({ module: 'lab', game: 'gamble:bj-trainer', mode: 'practice' }));
  const save = (items: ItemResult[]) => {
    if (items.length) live.close({ status: 'completed' });
  };
  const choose = (a: BJAction) => {
    if (pick) return;
    setPick(a);
    const good = a === hand.key || (marginal && a === evBest);
    const item: ItemResult = { prompt: `${cardLabel(hand.c1)},${cardLabel(hand.c2)} v ${cardLabel(hand.up)}`, answer: hand.key, given: a, correct: good, ms: Date.now() - tq.current, category: `trainer:bj-${hand.kind}`, difficulty: 1, t: Date.now() };
    setLog((x) => [...x, item]);
    live.add(item);
  };
  const next = () => {
    if (rounds != null && log.length >= rounds) { save(log); onDone?.(); return; }
    setHand(dealBJ(rng.current, mode)); setPick(null); tq.current = Date.now();
  };
  const total = hand.c1 + hand.c2;
  const label = hand.kind === 'pair' ? t(Lf('Pair of {0}', '{0} çifti', cardLabel(hand.c1))) : hand.kind === 'soft' ? t(Lf('Soft {0}', 'Yumuşak {0}', total + 10)) : t(Lf('Hard {0}', 'Sert {0}', total));
  const name = (a: BJAction) => { const x = ACTIONS.find((y) => y.a === a)!; return lang === 'tr' ? x.tr : x.en; };

  return (
    <div className="col trn" style={{ gap: 10 }}>
      <div className="row wrap gap-s small bj-rules" aria-label={t(L('Table rules', 'Masa kuralları'))}>
        <span className="tag">{t(L('6 decks', '6 deste'))}</span><span className="tag">{t(L('Dealer stands on soft 17', 'Krupiye yumuşak 17’de durur'))}</span>
        <span className="tag">{t(L('No double after split', 'Bölmeden sonra double yok'))}</span><span className="tag">{t(L('No surrender', 'Teslim yok'))}</span>
      </div>
      <div className="panel col" style={{ gap: 10 }}>
        <div className="row between wrap gap-s">
          <strong>{t(L('Blackjack basic strategy', 'Blackjack temel strateji'))}</strong>
          <span className="row gap-s">
            {streak >= 2 && <span className="streak"><Flame size={14} />{streak}</span>}
            <span className="pill mono">{rounds ? `${Math.min(log.length + (pick ? 0 : 1), rounds)}/${rounds}` : `#${log.length + (pick ? 0 : 1)}`} · ✓{right}</span>
          </span>
        </div>
        {!rounds && (
          <div className="tabbar">
            {(['all', 'hard', 'soft', 'pairs'] as BJMode[]).map((m) => <button key={m} className={mode === m ? 'on' : ''} onClick={() => { setMode(m); setHand(dealBJ(rng.current, m)); setPick(null); }}>{t(m === 'all' ? L('All hands', 'Tüm eller') : m === 'hard' ? L('Hard', 'Sert') : m === 'soft' ? L('Soft', 'Yumuşak') : L('Pairs', 'Çiftler'))}</button>)}
          </div>
        )}
        <div className="bj-table">
          <div className="bj-side"><span className="small muted">{t(L('Dealer', 'Krupiye'))}</span><div className="row gap-s"><Card v={faces[0]} suit={suits[0]} /><Card v="" hidden /></div></div>
          <div className="bj-side"><span className="small muted">{t(L('You', 'Sen'))} · {label}</span><div className="row gap-s"><Card v={faces[1]} suit={suits[1]} /><Card v={faces[2]} suit={suits[2]} /></div></div>
        </div>
        <div className="bj-actions">
          {ACTIONS.filter((x) => x.a !== 'Split' || hand.c1 === hand.c2).map((x) => {
            const cls = pick ? (x.a === hand.key ? 'choice ok' : x.a === pick ? 'choice no' : 'choice') : 'choice';
            return <button key={x.a} className={cls} disabled={!!pick} onClick={() => choose(x.a)}>{lang === 'tr' ? x.tr : x.en}</button>;
          })}
        </div>
        {pick && (
          <>
            <div className={`verdict ${ok ? 'ok' : 'no'}`}>
              {ok ? '✓ ' + t(L('Correct', 'Doğru')) : '✗ ' + t(L('Not quite', 'Olmadı'))} — {t(L('basic strategy', 'temel strateji'))}: <b>{name(hand.key)}</b>
            </div>
            <div className="facts">
              {(Object.entries(hand.evs) as [BJAction, number][]).map(([a, v]) => (
                <div key={a} className={`fact ${a === evBest ? 'good' : ''}`}><div className="k">{name(a)}</div><div className="v mono">{v >= 0 ? '+' : ''}{pc(v)}</div><div className="f">{t(L('EV per bet', 'bahis başına BD'))}</div></div>
              ))}
            </div>
            {!ok && <div className="small">{t(Lf('Choosing {0} instead of {1} costs about {2} of your bet on this hand.', '{1} yerine {0} seçmek bu elde bahsinin yaklaşık {2} kadarına mal oluyor.', name(pick), name(evBest), pc((hand.evs[evBest] ?? 0) - (hand.evs[pick] ?? 0))))}</div>}
            {marginal && <div className="small muted">{t(Lf('Borderline hand: Bollman’s 6-deck table says {0}; the infinite-deck calculation slightly prefers {1}. Both count as correct.', 'Sınırda el: Bollman’ın 6 desteli tablosu {0} diyor; sonsuz deste hesabı az farkla {1}’i tercih ediyor. İkisi de doğru sayılır.', name(hand.key), name(evBest)))}</div>}
            <button className="btn primary next-btn" onClick={next} autoFocus>{done ? t(L('Finish', 'Bitir')) : t(L('Next hand', 'Sonraki el'))} →</button>
          </>
        )}
        <div className="small muted">{t(L('Key: Bollman’s basic-strategy table (6 decks, dealer stands on soft 17, no double after split, no surrender). EVs: exact infinite-deck calculation with the dealer’s hole card already checked for blackjack.', 'Cevap anahtarı: Bollman’ın temel strateji tablosu (6 deste, krupiye yumuşak 17’de durur, bölmeden sonra ikiye katlama yok, teslim yok). BD: krupiyenin blackjack’i olmadığı kontrol edilmiş, sonsuz deste için kesin hesap.'))}</div>
      </div>
      {!rounds && (
        <div className="panel col" style={{ gap: 8 }}>
          <button className="btn ghost" onClick={() => setChart(!chart)} aria-expanded={chart}><Table2 size={15} />{chart ? t(L('Hide the table', 'Tabloyu gizle')) : t(L('Show the full table', 'Tüm tabloyu göster'))}</button>
          {chart && <StrategyChart />}
        </div>
      )}
      {!rounds && log.length > 0 && <button className="btn ghost" onClick={() => { save(log); setLog([]); t0.current = Date.now(); }}>{t(L('Finish this session', 'Bu oturumu bitir'))} ({log.length})</button>}
    </div>
  );
}

function StrategyChart() {
  const t = useT();
  const ups = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'A'];
  const block = (title: string, rows: [string, string][]) => (
    <div style={{ overflowX: 'auto' }}>
      <table className="legs mono bs-table"><thead><tr><td>{title}</td>{ups.map((u) => <td key={u} className="n">{u}</td>)}</tr></thead>
        <tbody>{rows.map(([k, s]) => <tr key={k}><td>{k}</td>{s.split('').map((ch, i) => <td key={i} className={`bs bs-${ch}`}>{ch === 'd' ? 'Ds' : ch}</td>)}</tr>)}</tbody></table>
    </div>
  );
  return (
    <div className="col" style={{ gap: 8 }}>
      <div className="small muted">{t(L('H hit · S stand · D double (else hit) · Ds double (else stand) · P split. Columns: dealer’s upcard.', 'H çek · S dur · D ikiye katla (olmazsa çek) · Ds ikiye katla (olmazsa dur) · P böl. Sütunlar: krupiyenin açık kartı.'))}</div>
      {block(t(L('Hard', 'Sert')), [['≤ 8', 'HHHHHHHHHH'], ...Object.entries(BS_HARD).filter(([k]) => +k > 8).map(([k, s]) => [k === '17' ? '17+' : k, s] as [string, string])])}
      {block(t(L('Soft', 'Yumuşak')), Object.entries(BS_SOFT).map(([k, s]) => [`A,${+k - 11}`, s] as [string, string]))}
      {block(t(L('Pairs', 'Çiftler')), Object.entries(BS_PAIRS).map(([k, s]) => [`${k === '1' ? 'A' : k},${k === '1' ? 'A' : k}`, s] as [string, string]))}
    </div>
  );
}

// ───────────────────────── Poker outs & odds ─────────────────────────
type PStage = 'outs' | 'river' | 'call';
const kindName = (k: PokerSpot['kind']) => ({ flush: L('flush draw', 'floş çekişi'), oesd: L('open-ended straight draw', 'iki uçlu kent çekişi'), gutshot: L('gutshot (inside straight draw)', 'içten kent çekişi (gutshot)'), combo: L('combo draw (flush + straight)', 'kombo çekiş (floş + kent)'), other: L('draw', 'çekiş') })[k];

export function PokerTrainer({ rounds, onDone }: { rounds?: number; onDone?: () => void }) {
  const t = useT();
  const rng = useRef(new Rng());
  const [spot, setSpot] = useState<PokerSpot>(() => dealPoker(rng.current));
  const [stage, setStage] = useState<PStage>('outs');
  const [raw, setRaw] = useState('');
  const [res, setRes] = useState<null | { ok: boolean; given: string }>(null);
  const [log, setLog] = useState<ItemResult[]>([]);
  const [spots, setSpots] = useState(1);
  const t0 = useRef(Date.now()), tq = useRef(Date.now());
  const o = spot.outs.length;
  const pRiver = pByRiver(o), pTurn = pNext(o, 47), need = potOddsNeed(spot.pot, spot.bet);
  const shouldCall = pTurn >= need;
  const lastSpot = rounds != null && spots >= rounds && stage === 'call' && !!res;

  const live = useLiveSession(() => ({ module: 'lab', game: 'gamble:poker-trainer', mode: 'practice' }));
  const record = (ok: boolean, given: string, answer: string, cat: string) => {
    setRes({ ok, given });
    const item: ItemResult = { prompt: `${spot.hole.map(pcard).join(' ')} | ${spot.board.map(pcard).join(' ')} · ${stage}`, answer, given, correct: ok, ms: Date.now() - tq.current, category: cat, difficulty: 1, t: Date.now() };
    setLog((x) => [...x, item]);
    live.add(item);
  };
  const submitNum = () => {
    if (res) return;
    const v = Number(raw.replace(',', '.').replace('%', '').trim());
    if (!Number.isFinite(v) || raw.trim() === '') return;
    if (stage === 'outs') record(v === o, String(v), String(o), 'trainer:poker-outs');
    else { const pct = v <= 1 && !raw.includes('%') && v > 0 ? v * 100 : v; record(Math.abs(pct - 100 * pRiver) <= 1.5, `${pct}%`, pc(pRiver), 'trainer:poker-river'); }
  };
  const save = (items: ItemResult[]) => {
    if (items.length) live.close({ status: 'completed' });
  };
  const next = () => {
    setRes(null); setRaw(''); tq.current = Date.now();
    if (stage === 'outs') return setStage('river');
    if (stage === 'river') return setStage('call');
    if (lastSpot) { save(log); onDone?.(); return; }
    setSpot(dealPoker(rng.current)); setStage('outs'); setSpots((n) => n + 1);
  };
  const suit = (c: number) => pcard(c).slice(-1);
  const rank = (c: number) => pcard(c).slice(0, -1).replace('T', '10');
  const right = log.filter((x) => x.correct).length;

  return (
    <div className="col trn" style={{ gap: 10 }}>
      <div className="panel col" style={{ gap: 10 }}>
        <div className="row between wrap gap-s">
          <strong>{t(L('Hold’em outs & pot odds', 'Hold’em out ve pot oranı'))}</strong>
          <span className="pill mono">{rounds ? `${spots}/${rounds}` : `#${spots}`} · ✓{right}/{log.length}</span>
        </div>
        <div className="bj-table">
          <div className="bj-side"><span className="small muted">{t(L('Board (flop)', 'Masa (flop)'))}</span><div className="row gap-s">{spot.board.map((c) => <Card key={c} v={rank(c)} suit={suit(c)} />)}</div></div>
          <div className="bj-side"><span className="small muted">{t(L('Your hand', 'Elin'))}</span><div className="row gap-s">{spot.hole.map((c) => <Card key={c} v={rank(c)} suit={suit(c)} />)}</div></div>
        </div>
        <div className="q-step">
          {stage === 'outs' && <div>{t(L('How many outs do you have? (cards that give you a straight or a flush, or better)', 'Kaç out’un var? (sana kent ya da floş, veya daha iyisini veren kartlar)'))}</div>}
          {stage === 'river' && <div>{t(Lf('With {0} outs and two cards to come, what is the chance of hitting by the river? (in %)', '{0} out ve gelecek iki kartla river’a kadar tutturma olasılığın yüzde kaç?', o))}</div>}
          {stage === 'call' && <div>{t(Lf('The pot is {0}. Your opponent bets {1}. You only pay to see the next card. Call or fold?', 'Pot {0}. Rakibin {1} bahis yaptı. Yalnızca bir sonraki kartı görmek için ödüyorsun. Call mı, fold mu?', spot.pot, spot.bet))}</div>}
          {stage !== 'call' ? (
            <div className="answer-row">
              <input className="input mono" inputMode="decimal" value={raw} disabled={!!res} placeholder={stage === 'outs' ? t(L('number of outs', 'out sayısı')) : t(L('percent, e.g. 35', 'yüzde, örn. 35'))} onChange={(e) => setRaw(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') (res ? next() : submitNum()); }} autoFocus />
              {!res && <button className="btn primary" onClick={submitNum}>{t(L('Check', 'Kontrol'))}</button>}
            </div>
          ) : (
            <div className="bj-actions">
              {(['call', 'fold'] as const).map((c) => {
                const correct = (c === 'call') === shouldCall;
                return <button key={c} className={res ? (correct ? 'choice ok' : res.given === c ? 'choice no' : 'choice') : 'choice'} disabled={!!res} onClick={() => record(correct, c, shouldCall ? 'call' : 'fold', 'trainer:poker-call')}>{c === 'call' ? 'Call' : 'Fold'}</button>;
              })}
            </div>
          )}
        </div>
        {res && (
          <>
            <div className={`verdict ${res.ok ? 'ok' : 'no'}`}>{res.ok ? '✓ ' + t(L('Correct', 'Doğru')) : '✗ ' + t(L('Not quite', 'Olmadı'))}</div>
            <div className="panel tight small col" style={{ gap: 4 }}>
              {stage === 'outs' && <>
                <div>{t(Lf('You have a {0}: {1} outs.', 'Elinde {0} var: {1} out.', t(kindName(spot.kind)), o))}</div>
                <div className="row wrap gap-s">{spot.outs.map((c) => <Card key={c} v={rank(c)} suit={suit(c)} />)}</div>
                <div className="muted">{t(L('Reference counts: flush draw 9, open-ended straight draw 8, gutshot 4; a combo draw is the sum minus the cards counted twice.', 'Referans sayılar: floş çekişi 9, iki uçlu kent 8, gutshot 4; kombo çekişte toplamdan iki kez sayılan kartlar çıkarılır.'))}</div>
              </>}
              {stage === 'river' && <>
                <div className="mono">P = 1 − C({47 - o},2) / C(47,2) = {pc(pRiver)}</div>
                <div>{t(Lf('Rule of 4 (quick estimate): {0} × 4 = {1}% — close for few outs, too high for many.', '4 kuralı (hızlı tahmin): {0} × 4 = %{1} — az out’ta yakın, çok out’ta fazla yüksek.', o, 4 * o))}</div>
                <div className="muted">{t(L('Accepted within ±1.5 percentage points.', '±1.5 yüzde puan içinde kabul edilir.'))}</div>
              </>}
              {stage === 'call' && <>
                <div>{t(Lf('Next card hits: {0}/47 = {1}. Rule of 2: {2}%.', 'Bir sonraki kartın tutma olasılığı: {0}/47 = {1}. 2 kuralı: %{2}.', o, pc(pTurn), 2 * o))}</div>
                <div className="mono">{t(L('Needed', 'Gereken'))} = {spot.bet} / ({spot.pot} + {spot.bet} + {spot.bet}) = {pc(need)}</div>
                <div>{shouldCall ? t(L('Your chance is at least what the price requires → call.', 'Şansın fiyatın istediğinden az değil → call.')) : t(L('Your chance is below what the price requires → fold (before implied odds).', 'Şansın fiyatın istediğinden düşük → fold (ima edilen oranlar hariç).'))}</div>
              </>}
            </div>
            <button className="btn primary next-btn" onClick={next} autoFocus>{lastSpot ? t(L('Finish', 'Bitir')) : stage === 'call' ? t(L('Next hand', 'Sonraki el')) : t(L('Next question', 'Sonraki soru'))} →</button>
          </>
        )}
      </div>
      {!rounds && log.length > 0 && <button className="btn ghost" onClick={() => { save(log); setLog([]); t0.current = Date.now(); }}>{t(L('Finish this session', 'Bu oturumu bitir'))} ({log.length})</button>}
    </div>
  );
}

// ───────────────────────── Bankroll ─────────────────────────
type PresetId = 'eu-red' | 'eu-single' | 'us-red' | 'pass' | 'banker' | 'player' | 'custom';
export function BankrollSim() {
  const t = useT();
  const bac = useMemo(() => baccarat(8), []);
  const presets: Record<PresetId, { name: L; bet: BetSpec; binary?: { p: number; b: number } }> = useMemo(() => ({
    'eu-red': { name: L('Roulette, single zero — red', 'Rulet, tek sıfır — kırmızı'), bet: { outcomes: [{ p: 18 / 37, x: 1 }, { p: 19 / 37, x: -1 }] }, binary: { p: 18 / 37, b: 1 } },
    'eu-single': { name: L('Roulette, single zero — one number', 'Rulet, tek sıfır — tek sayı'), bet: { outcomes: [{ p: 1 / 37, x: 35 }, { p: 36 / 37, x: -1 }] }, binary: { p: 1 / 37, b: 35 } },
    'us-red': { name: L('Roulette, double zero — red', 'Rulet, çift sıfır — kırmızı'), bet: { outcomes: [{ p: 18 / 38, x: 1 }, { p: 20 / 38, x: -1 }] }, binary: { p: 18 / 38, b: 1 } },
    pass: { name: L('Craps — pass line', 'Craps — pass line'), bet: { outcomes: [{ p: passWin(), x: 1 }, { p: 1 - passWin(), x: -1 }] }, binary: { p: passWin(), b: 1 } },
    banker: { name: L('Baccarat (8 decks) — banker', 'Bakara (8 deste) — banker'), bet: { outcomes: [{ p: bac.banker, x: 0.95 }, { p: bac.player, x: -1 }, { p: bac.tie, x: 0 }] } },
    player: { name: L('Baccarat (8 decks) — player', 'Bakara (8 deste) — player'), bet: { outcomes: [{ p: bac.player, x: 1 }, { p: bac.banker, x: -1 }, { p: bac.tie, x: 0 }] } },
    custom: { name: L('Custom bet', 'Özel bahis'), bet: { outcomes: [] } },
  }), [bac]);
  const [pid, setPid] = useState<PresetId>('eu-red');
  const [cp, setCp] = useState(0.53);
  const [cb, setCb] = useState(1);
  const [bankroll, setBankroll] = useState(100);
  const [sizing, setSizing] = useState<'flat' | 'fraction'>('flat');
  const [stake, setStake] = useState(5);
  const [frac, setFrac] = useState(0.05);
  const [rounds, setRounds] = useState(500);
  const [res, setRes] = useState<SimResult | null>(null);
  const [seed, setSeed] = useState(1);

  const pr = presets[pid];
  const bet: BetSpec = pid === 'custom' ? { outcomes: [{ p: cp, x: cb }, { p: 1 - cp, x: -1 }] } : pr.bet;
  const binary = pid === 'custom' ? { p: cp, b: cb } : pr.binary;
  const ev = betEV(bet), sd = betSD(bet);
  const kelly = binary ? kellyBinary(binary.p, binary.b) : ev > 0 ? ev / (sd * sd) : -1;
  const stakeNow = sizing === 'flat' ? stake : frac;
  const run = () => { setSeed((s) => s + 1); setRes(simulateBankroll({ bet, bankroll, rounds, paths: 2000, sizing, stake: stakeNow, seed: seed * 7919 + 13 })); };
  const expLoss = sizing === 'flat' ? rounds * stake * ev : null;

  return (
    <div className="col trn" style={{ gap: 10 }}>
      <div className="panel col" style={{ gap: 10 }}>
        <div className="row between wrap gap-s"><strong>{t(L('Bankroll, Kelly & risk of ruin', 'Kasa, Kelly ve iflas riski'))}</strong><SimBanner /></div>
        <label className="col" style={{ gap: 4 }}><span className="small muted">{t(L('Bet', 'Bahis'))}</span>
          <select value={pid} onChange={(e) => setPid(e.target.value as PresetId)}>{(Object.keys(presets) as PresetId[]).map((k) => <option key={k} value={k}>{t(presets[k].name)}</option>)}</select>
        </label>
        {pid === 'custom' && (
          <div className="sliders">
            <label><span>{t(L('Win probability', 'Kazanma olasılığı'))} <NumIn value={cp} min={0.01} max={0.99} step={0.005} onChange={setCp} label={t(L('Win probability', 'Kazanma olasılığı'))} /></span><input type="range" min={0.01} max={0.99} step={0.005} value={cp} onChange={(e) => setCp(+e.target.value)} /></label>
            <label><span>{t(L('Pays (to 1)', 'Ödeme (1’e)'))} <NumIn value={cb} min={0.5} max={35} step={0.5} onChange={setCb} label={t(L('Pays (to 1)', 'Ödeme (1’e)'))} /></span><input type="range" min={0.5} max={35} step={0.5} value={cb} onChange={(e) => setCb(+e.target.value)} /></label>
          </div>
        )}
        <div className="facts">
          <div className={`fact ${ev >= 0 ? 'good' : 'bad'}`}><div className="k">{t(L('EV per unit bet', 'Birim bahis başına BD'))}</div><div className="v mono">{ev >= 0 ? '+' : ''}{pc(ev, 2)}</div><div className="f">σ = {sd.toFixed(3)}</div></div>
          <div className="fact"><div className="k">Kelly f*</div><div className="v mono">{kelly > 0 ? pc(kelly, 2) : '0'}</div><div className="f">{kelly > 0 ? (binary ? '(bp − q) / b' : 'μ / σ² ' + t(L('(approx.)', '(yaklaşık)'))) : t(L('negative EV → do not bet', 'negatif BD → bahis yapma'))}</div></div>
          {binary && binary.b === 1 && sizing === 'flat' && <div className="fact"><div className="k">{t(L('Ruin, unlimited play', 'İflas, sınırsız oyun'))}</div><div className="v mono">{pc(ruinEvenMoney(binary.p, Math.floor(bankroll / stake)), 2)}</div><div className="f">(q/p)<sup>n</sup>, n = {Math.floor(bankroll / stake)}</div></div>}
          {expLoss != null && <div className="fact"><div className="k">{t(L('Expected result', 'Beklenen sonuç'))}</div><div className="v mono">{expLoss >= 0 ? '+' : ''}{expLoss.toFixed(1)}</div><div className="f">{rounds} × {stake} × BD</div></div>}
        </div>
        <div className="sliders">
          <label><span>{t(L('Bankroll (units)', 'Kasa (birim)'))} <NumIn value={bankroll} min={10} max={1000} step={1} onChange={setBankroll} label={t(L('Bankroll (units)', 'Kasa (birim)'))} /></span><input type="range" min={10} max={1000} step={10} value={bankroll} onChange={(e) => setBankroll(+e.target.value)} /></label>
          <label><span>{t(L('Number of bets', 'Bahis sayısı'))} <NumIn value={rounds} min={1} max={5000} step={1} onChange={setRounds} label={t(L('Number of bets', 'Bahis sayısı'))} /></span><input type="range" min={50} max={5000} step={50} value={rounds} onChange={(e) => setRounds(+e.target.value)} /></label>
        </div>
        <div className="tabbar"><button className={sizing === 'flat' ? 'on' : ''} onClick={() => setSizing('flat')}>{t(L('Flat bet', 'Sabit bahis'))}</button><button className={sizing === 'fraction' ? 'on' : ''} onClick={() => setSizing('fraction')}>{t(L('% of bankroll', 'Kasanın %’si'))}</button></div>
        <div className="sliders">
          {sizing === 'flat'
            ? <label><span>{t(L('Stake per bet (units)', 'Bahis başına (birim)'))} <NumIn value={stake} min={1} max={Math.max(1, Math.floor(bankroll / 2))} step={1} onChange={setStake} label={t(L('Stake per bet (units)', 'Bahis başına (birim)'))} /></span><input type="range" min={1} max={Math.max(1, Math.floor(bankroll / 2))} step={1} value={Math.min(stake, Math.max(1, Math.floor(bankroll / 2)))} onChange={(e) => setStake(+e.target.value)} /></label>
            : <label><span>{t(L('Fraction of current bankroll', 'Mevcut kasanın oranı'))} <NumIn value={frac} min={0.005} max={0.5} step={0.005} onChange={setFrac} label={t(L('Fraction of current bankroll', 'Mevcut kasanın oranı'))} /> <span className="faint">({pc(frac, 1)})</span></span><input type="range" min={0.005} max={0.5} step={0.005} value={frac} onChange={(e) => setFrac(+e.target.value)} /></label>}
        </div>
        {sizing === 'fraction' && kelly > 0 && (
          <div className="row wrap gap-s">{[0.5, 1, 2].map((k) => <button key={k} className="btn sm ghost" onClick={() => setFrac(Math.min(0.5, +(k * kelly).toFixed(4)))}>{k === 1 ? 'Kelly' : `${k}× Kelly`} ({pc(k * kelly, 1)})</button>)}</div>
        )}
        <div className="row wrap gap-s"><button className="btn primary" onClick={run}><Play size={15} />{t(L('Run 2,000 simulated paths', '2,000 simüle yol çalıştır'))}</button><button className="btn ghost" onClick={() => { setCp(0.53); setCb(1); setBankroll(100); setSizing('flat'); setStake(5); setFrac(0.05); setRounds(500); setRes(null); }}>{t(L('Reset', 'Sıfırla'))}</button></div>
      </div>
      {res && (
        <div className="panel col" style={{ gap: 8 }}>
          <div className="facts">
            <div className="fact bad"><div className="k">{t(L('Ruined', 'İflas'))}</div><div className="v mono">{pc(res.pRuin)}</div><div className="f">± {pc(1.96 * res.ruinSE)} (95%)</div></div>
            <div className="fact"><div className="k">{t(L('Ended ahead', 'Kârda bitti'))}</div><div className="v mono">{pc(res.pAhead)}</div></div>
            <div className="fact"><div className="k">{t(L('Median final', 'Medyan son kasa'))}</div><div className="v mono">{res.medianFinal.toFixed(1)}</div></div>
            <div className="fact"><div className="k">{t(L('Mean final', 'Ortalama son kasa'))}</div><div className="v mono">{res.meanFinal.toFixed(1)}</div></div>
          </div>
          <LineChart height={220} series={[
            ...res.samples.map((s, i) => ({ name: `#${i + 1}`, color: 'var(--text-3)', quiet: true, points: s.map((y, j) => ({ x: res.bands[j].step, y })) })),
            { name: t(L('90th percentile', '90. yüzdelik')), color: 'var(--green)', points: res.bands.map((b) => ({ x: b.step, y: b.p90 })) },
            { name: t(L('Median', 'Medyan')), color: 'var(--accent)', points: res.bands.map((b) => ({ x: b.step, y: b.p50 })) },
            { name: t(L('10th percentile', '10. yüzdelik')), color: 'var(--red)', points: res.bands.map((b) => ({ x: b.step, y: b.p10 })) },
          ]} yMin={0} />
          <AIButton label={L('Explain the chart', 'Grafiği açıkla')} context={`Bankroll simulation (2,000 seeded paths; simulation, not an analytic result). Ruined: ${pc(res.pRuin)} ± ${pc(1.96 * res.ruinSE)} (95%). Ended ahead: ${pc(res.pAhead)}. Median final bankroll ${res.medianFinal.toFixed(1)}, mean ${res.meanFinal.toFixed(1)}. Ruin = cannot cover the minimum bet of 1 unit within the horizon.`} suggestions={[t(L('Why is the mean above the median?', 'Ortalama neden medyanın üstünde?')), t(L('What does the 10th percentile line tell me?', '10. yüzdelik çizgisi bana ne söylüyor?'))]} />
          <div className="small muted">{t(L('Simulation: 2,000 random paths from the stated probabilities (grey lines are six of them). A path is ruined when it cannot cover the minimum bet of 1 unit. The ± band is the Monte Carlo error.', 'Simülasyon: verilen olasılıklardan 2.000 rastgele yol (gri çizgiler bunlardan altısı). Bir yol, en küçük bahis olan 1 birimi karşılayamadığında iflas etmiş sayılır. ± aralığı Monte Carlo hatasıdır.'))}</div>
        </div>
      )}
    </div>
  );
}

/** Number box next to a slider: type an exact value (clamped to the slider's range). */
function NumIn({ value, min, max, step, onChange, label }: { value: number; min: number; max: number; step: number; onChange: (v: number) => void; label: string }) {
  return <input className="input mono num-in" type="number" inputMode="decimal" aria-label={label} value={value} min={min} max={max} step={step}
    onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v) && e.target.value !== '') onChange(Math.min(max, Math.max(min, v))); }} />;
}
