import { useEffect, useMemo, useRef, useState } from 'react';
import { Rng } from '../../core/rng';
import { recordSession, setState, useAppState, type ItemResult } from '../../core/store';
import { DoneTag } from '../components/LabHero';
import { doneWhere } from '../../core/doneMarks';
import { tier, updateLevel } from '../../core/adaptive';
import { median } from '../../core/stats';
import {
  analyzeFreeRecall, analyzeSequence, bookQuestions, decodeMajor, DECK, DEFAULT_MAJOR, genBinary, genCards, genDigits, genGrid, genOrderBook, snapshotPair,
  genPeople, genSymbols, genWatchlist, genWords, SYMBOLS, type BookQuestion, type OrderBook, type Person, type Quote, type SeqAnalysis,
} from '../../engines/memory/memory';
import { FORMULAS, type FormulaEntry } from '../../data/formulas';
import { L, Lf, UI, useLang, useT, type Lang } from '../../i18n';
import { fmtMs, fmtPct, SimBanner, Stat, Tex, useCountdown } from '../components/kit';
import { DepthBook, ModuleHeader, PlayingCard, PortraitImg, Ring } from '../components/visual';
import { PORTRAITS } from '../../data/portraits';
import { Hash, Undo2, Binary, Volume2, ListChecks, ListOrdered, Clock3, Users, Grid3x3, Shapes, Spade, KeyRound, Type, Sigma, BookOpen, LineChart, Sun, CalendarDays, type LucideIcon } from 'lucide-react';
import { speakSequence, speechSupported } from '../../platform';
import type { ScreenProps } from '../App';

type GameId =
  | 'digit-span' | 'reverse-span' | 'binary' | 'audio-digits' | 'words-free' | 'words-ordered' | 'delayed-words' | 'names-faces'
  | 'grid' | 'symbols' | 'cards' | 'major-decode' | 'major-encode' | 'orderbook' | 'watchlist' | 'formula-recall';

interface GameDef {
  id: GameId;
  name: L;
  desc: L;
  group: 'numbers' | 'verbal' | 'visual' | 'systems' | 'trading';
  defaultExposure: (level: number) => number; // seconds (per item if perItem)
  perItem?: boolean;
}

export const GAMES: GameDef[] = [
  { id: 'digit-span', name: L('Digit Span', 'Rakam Dizisi'), desc: L('Memorise a digit string, recall in order.', 'Bir rakam dizisini ezberleyin, sırayla hatırlayın.'), group: 'numbers', defaultExposure: () => 1, perItem: true },
  { id: 'reverse-span', name: L('Reverse Digit Span', 'Ters Rakam Dizisi'), desc: L('Recall the digits backwards — taxes working memory.', 'Rakamları tersten hatırlayın — çalışma belleğini zorlar.'), group: 'numbers', defaultExposure: () => 1, perItem: true },
  { id: 'binary', name: L('Binary Number Memory', 'İkili Sayı Hafızası'), desc: L('Rows of 0s and 1s; chunk into triplets.', '0 ve 1 satırları; üçlü gruplayın.'), group: 'numbers', defaultExposure: (l) => (6 + 4 * l) * 0.6 },
  { id: 'audio-digits', name: L('Auditory Recall', 'İşitsel Hatırlama'), desc: L('Digits are spoken aloud, one per second.', 'Rakamlar saniyede bir sesli okunur.'), group: 'numbers', defaultExposure: () => 1, perItem: true },
  { id: 'words-free', name: L('Word List Recall', 'Kelime Listesi'), desc: L('Recall as many words as possible, any order.', 'Olabildiğince çok kelime, sıra önemsiz.'), group: 'verbal', defaultExposure: (l) => (4 + 2 * l) * 2 },
  { id: 'words-ordered', name: L('Ordered Word Recall', 'Sıralı Kelime'), desc: L('Recall the words in the exact order — use a palace.', 'Kelimeleri tam sırasıyla hatırlayın — saray kullanın.'), group: 'verbal', defaultExposure: (l) => (3 + 2 * l) * 2.5 },
  { id: 'delayed-words', name: L('Delayed Recall', 'Gecikmeli Hatırlama'), desc: L('Words, then a 30-second arithmetic distractor, then recall.', 'Kelimeler, ardından 30 saniyelik aritmetik çeldirici, sonra hatırlama.'), group: 'verbal', defaultExposure: (l) => (4 + l) * 2 },
  { id: 'names-faces', name: L('Names & Faces', 'İsimler ve Yüzler'), desc: L('Photorealistic portraits with names and roles.', 'İsim ve unvanlı gerçekçi portreler.'), group: 'verbal', defaultExposure: (l) => (2 + l) * 6 },
  { id: 'grid', name: L('Spatial Grid Memory', 'Mekânsal Izgara'), desc: L('Reproduce the lit cells.', 'Yanan hücreleri yeniden üretin.'), group: 'visual', defaultExposure: (l) => 2 + l * 0.3 },
  { id: 'symbols', name: L('Symbol Recall', 'Sembol Hatırlama'), desc: L('Sequence of abstract symbols.', 'Soyut sembol dizisi.'), group: 'visual', defaultExposure: (l) => (3 + l) * 0.9 },
  { id: 'cards', name: L('Card Sequence Memory', 'Kart Dizisi'), desc: L('Memorise the order of cards from a shuffled deck.', 'Karıştırılmış desteden kart sırasını ezberleyin.'), group: 'visual', defaultExposure: (l) => (2 + 2 * l) * 3 },
  { id: 'major-decode', name: L('Major System Decoding', 'Major Sistemi Çözme'), desc: L('Word → number, as fast as possible.', 'Kelime → sayı, olabildiğince hızlı.'), group: 'systems', defaultExposure: () => 0 },
  { id: 'major-encode', name: L('Major System Encoding', 'Major Sistemi Kodlama'), desc: L('Number → any valid word (checked phonetically).', 'Sayı → geçerli herhangi bir kelime (fonetik kontrol).'), group: 'systems', defaultExposure: () => 0 },
  { id: 'formula-recall', name: L('Formula Reconstruction', 'Formül Yeniden Kurma'), desc: L('Pick the correct formula structure from close distractors.', 'Yakın çeldiriciler arasından doğru formül yapısını seçin.'), group: 'systems', defaultExposure: () => 0 },
  { id: 'orderbook', name: L('Order Book Snapshot', 'Emir Defteri Anlık Görüntüsü'), desc: L('Memorise an L2 book, answer questions about it.', 'Bir L2 defteri ezberleyin, sorularını yanıtlayın.'), group: 'trading', defaultExposure: (l) => 14 - Math.min(8, l) },
  { id: 'watchlist', name: L('Financial Data Recall', 'Finansal Veri Hatırlama'), desc: L('Tickers, last prices and % changes.', 'Semboller, son fiyatlar ve % değişimler.'), group: 'trading', defaultExposure: (l) => (3 + Math.ceil(l / 2)) * 4 },
];

const GAME_ICONS: Record<GameId, LucideIcon> = {
  'digit-span': Hash, 'reverse-span': Undo2, binary: Binary, 'audio-digits': Volume2, 'words-free': ListChecks, 'words-ordered': ListOrdered,
  'delayed-words': Clock3, 'names-faces': Users, grid: Grid3x3, symbols: Shapes, cards: Spade, 'major-decode': KeyRound, 'major-encode': Type,
  'formula-recall': Sigma, orderbook: BookOpen, watchlist: LineChart,
};

const GROUPS: { id: GameDef['group']; name: L }[] = [
  { id: 'numbers', name: L('Numbers', 'Sayılar') },
  { id: 'verbal', name: L('Verbal & people', 'Sözel ve kişiler') },
  { id: 'visual', name: L('Visual & spatial', 'Görsel ve mekânsal') },
  { id: 'systems', name: L('Mnemonic systems', 'Hafıza sistemleri') },
  { id: 'trading', name: L('Trading data', 'İşlem verisi') },
];

import { memAt, MEM20, orderedTarget, type SeqOrder } from '../../engines/memory/levels20';
import { MEM_GUIDES, MEM_WHY, SCORING } from '../../engines/memory/guides';
import { MEM_OPTIONS, effectiveParams, hasCustom, levelDiff, nextMemLevel, type MemCustom, type OptValue } from '../../engines/memory/options';
import { MemoryTutorial } from '../components/Tutorial';
import { FocusChip, StrategyPanel } from '../components/StrategyPanel';
import { levelLabel } from '../../core/difficulty';

type Stim =
  | { kind: 'seq'; items: string[]; display: 'flash' | 'all' | 'audio'; reverse?: boolean; groupSize?: number; order?: SeqOrder; chunk?: number; distractSec?: number }
  | { kind: 'words'; items: string[]; ordered: boolean; delayed?: boolean; distractSec?: number }
  | { kind: 'people'; people: Person[] }
  | { kind: 'grid'; size: number; lit: number[]; sequential?: boolean; distractSec?: number }
  | { kind: 'cards'; cards: string[]; distractSec?: number }
  | { kind: 'major'; pairs: { prompt: string; answer: string }[]; encode: boolean }
  | { kind: 'formula'; qs: { f: FormulaEntry; options: string[] }[] }
  | { kind: 'book'; book: OrderBook; qs: BookQuestion[]; distractSec?: number; more?: OrderBook[]; snap?: OrderBook }
  | { kind: 'watch'; quotes: Quote[]; distractSec?: number };

function makeStim(game: GameId, rng: Rng, level: number, lang: Lang, majorDict: Record<string, string>, custom: MemCustom = {}): Stim {
  const p = effectiveParams(game, level, custom);
  switch (game) {
    case 'digit-span':
      return { kind: 'seq', items: genDigits(rng, p.n).map(String), display: 'flash', chunk: p.chunk, distractSec: p.distractSec };
    case 'reverse-span':
      return { kind: 'seq', items: genDigits(rng, p.n).map(String), display: 'flash', reverse: p.order === 'reverse', order: p.order, distractSec: p.distractSec };
    case 'audio-digits':
      return { kind: 'seq', items: genDigits(rng, p.n).map(String), display: 'audio', distractSec: p.distractSec };
    case 'binary':
      return { kind: 'seq', items: genBinary(rng, p.n).map(String), display: 'all', groupSize: p.groupSize, distractSec: p.distractSec };
    case 'symbols':
      return { kind: 'seq', items: genSymbols(rng, p.n, Math.min(SYMBOLS.length, p.pool ?? 8)), display: 'all' };
    case 'words-free':
      return { kind: 'words', items: genWords(rng, lang, p.n), ordered: false, distractSec: p.distractSec };
    case 'words-ordered':
      return { kind: 'words', items: genWords(rng, lang, p.n), ordered: true, distractSec: p.distractSec };
    case 'delayed-words':
      return { kind: 'words', items: genWords(rng, lang, p.n), ordered: false, delayed: true, distractSec: p.distractSec };
    case 'names-faces':
      return { kind: 'people', people: genPeople(rng, lang, p.n, PORTRAITS) };
    case 'grid':
      return { kind: 'grid', size: p.gridSize ?? 4, lit: genGrid(rng, p.gridSize ?? 4, p.n), sequential: p.sequential, distractSec: p.distractSec };
    case 'cards':
      return { kind: 'cards', cards: genCards(rng, p.n), distractSec: p.distractSec };
    case 'major-decode':
    case 'major-encode': {
      const dict = { ...DEFAULT_MAJOR[lang], ...majorDict };
      const keys = Object.keys(dict);
      const per = Math.max(1, Math.round((p.digitsPer ?? 2) / 2));
      const pairs = Array.from({ length: p.n }, () => {
        const k = Array.from({ length: per }, () => rng.pick(keys));
        return game === 'major-decode' ? { prompt: k.map((x) => dict[x]).join(' · '), answer: k.join('') } : { prompt: k.join(''), answer: k.join('') };
      });
      return { kind: 'major', pairs, encode: game === 'major-encode' };
    }
    case 'formula-recall': {
      const pool = rng.sample(FORMULAS, Math.min(FORMULAS.length, p.n));
      const qs = pool.map((f) => {
        const same = FORMULAS.filter((g) => g.id !== f.id && g.group === f.group);
        const other = FORMULAS.filter((g) => g.id !== f.id && g.group !== f.group);
        const src = p.similar ? (same.length >= 3 ? same : [...same, ...other]) : (other.length >= 3 ? other : [...other, ...same]);
        const distract = rng.sample(src, 3).map((g) => g.latex);
        return { f, options: rng.shuffle([f.latex, ...distract]) };
      });
      return { kind: 'formula', qs };
    }
    case 'orderbook': {
      const book = genOrderBook(rng, p.depth ?? 3, { tick: p.tick, irregular: p.irregular, qtyDigits: p.qtyDigits, priceDigits: p.priceDigits });
      const more = Array.from({ length: (p.instruments ?? 1) - 1 }, () => genOrderBook(rng, p.depth ?? 3, { tick: p.tick, irregular: p.irregular, qtyDigits: p.qtyDigits, priceDigits: p.priceDigits }));
      const books = [book, ...more];
      const per = Math.max(2, Math.round((p.qn ?? 4) / books.length));
      let qs = books.flatMap((b) => bookQuestions(rng, b, per, { computed: level >= 9 }).map((q) => (books.length > 1 ? { ...q, sym: b.symbol } : q)));
      let snap: OrderBook | undefined;
      if (p.snapshots) { const sp = snapshotPair(rng, book); snap = sp.snap; qs = [...sp.qs, ...qs].slice(0, Math.max(p.qn ?? 4, 4)); }
      return { kind: 'book', book, qs, distractSec: p.distractSec, more: more.length ? more : undefined, snap };
    }
    case 'watchlist':
      return { kind: 'watch', quotes: genWatchlist(rng, p.n, p.priceDigits), distractSec: p.distractSec };
  }
}

type Phase = 'setup' | 'memorise' | 'distract' | 'recall' | 'result';

export default function MemoryGym({ sub, go }: ScreenProps) {
  const skills = useAppState((s) => s.skills);
  const [game, setGame] = useState<GameId | null>((sub as GameId) ?? null);
  const def = GAMES.find((g) => g.id === game);

  const gamePrefs = useAppState((s) => s.gamePrefs);
  if (def) return <GameRunner key={def.id} def={def} onExit={() => { setGame(null); go('memory'); }} initialLevel={gamePrefs[`mem:${def.id}`]?.level ?? Math.max(1, 2 * tier(skills[`mem:${def.id}`]?.level ?? 2) - 1)} />;

  return <MemoryHome onPlay={setGame} />;
}

function MemoryHome({ onPlay }: { onPlay: (g: GameId) => void }) {
  const t = useT();
  const skills = useAppState((s) => s.skills);
  const mem = useAppState((s) => s.sessions.filter((x) => x.module === 'memory'));
  const week = mem.filter((x) => x.startedAt > Date.now() - 7 * 86400000);
  const acc = week.length ? week.reduce((a, x) => a + Number(x.extra?.accuracy ?? 0), 0) / week.length : NaN;
  const top = Math.max(0, ...Object.entries(skills).filter(([k]) => k.startsWith('mem:')).map(([, v]) => tier(v.level)));
  return (
    <div className="col">
      <ModuleHeader id="memory" chips={[
        { k: t(L('Rounds', 'Tur')), v: mem.length },
        { k: t(L('7-day accuracy', '7 gün doğruluk')), v: fmtPct(acc) },
        { k: t(L('Top level', 'En yüksek seviye')), v: top ? `${t(L('Lv', 'Sv'))} ${top}` : '—' },
      ]} />
      <DailyChallenges onPlay={onPlay} />
      {GROUPS.map((gr) => (
        <div key={gr.id} className="panel">
          <h2 className="mb">{t(gr.name)}</h2>
          <div className="grid gauto">
            {GAMES.filter((g) => g.group === gr.id).map((g) => {
              const Ic = GAME_ICONS[g.id];
              const lv = skills[`mem:${g.id}`]?.level ?? 2;
              return (
                <button key={g.id} className="list-item" onClick={() => onPlay(g.id)}>
                  <div className="tile">
                    <div className="tile-ico"><Ic size={18} /></div>
                    <div className="body">
                      <div className="row between"><strong>{t(g.name)}</strong><span className="lvl" title={t(L('Your adaptive level in this exercise (1–10); it rises as you answer well', 'Bu egzersizdeki uyarlanabilir seviyen (1–10); iyi cevapladıkça yükselir'))}>{t(L('Lv', 'Sv'))} {tier(lv)}</span></div>
                      <DoneTag info={doneWhere(mem, (x) => x.game === g.id)} />
                      <div className="small muted">{t(g.desc)}</div>
                      <div className="lvl-bar"><div style={{ width: `${(lv / 10) * 100}%` }} /></div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function DailyChallenges({ onPlay }: { onPlay: (g: GameId) => void }) {
  const t = useT();
  const today = new Date();
  const dailyGame = GAMES[Rng.dailySeed(today) % GAMES.length].id;
  const week = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 1).getTime()) / (7 * 86400000));
  const weeklyGame = (['words-ordered', 'cards', 'digit-span', 'names-faces', 'orderbook'] as GameId[])[week % 5];
  return (
    <div className="panel">
      <div className="panel-head">
        <h2>{t(L('Daily & weekly challenges', 'Günlük ve haftalık görevler'))}</h2>
        <span className="small faint">{t(L('Same challenge on every device (date-seeded)', 'Her cihazda aynı görev (tarih tohumlu)'))}</span>
      </div>
      <div className="row">
        <button className="btn amber" onClick={() => onPlay(dailyGame)}>
          <Sun size={15} /> {t(L('Daily', 'Günlük'))}: {t(GAMES.find((g) => g.id === dailyGame)!.name)}
        </button>
        <button className="btn" onClick={() => onPlay(weeklyGame)}>
          <CalendarDays size={15} /> {t(L('Weekly', 'Haftalık'))}: {t(GAMES.find((g) => g.id === weeklyGame)!.name)}
        </button>
      </div>
    </div>
  );
}

function GameRunner({ def, onExit, initialLevel }: { def: GameDef; onExit: () => void; initialLevel: number }) {
  const t = useT();
  const lang = useLang();
  const majorDict = useAppState((s) => s.majorDict);
  const [level, setLevelRaw] = useState(initialLevel);
  const setLevel = (l: number) => { setLevelRaw(l); setState((s) => { const k = `mem:${def.id}`; s.gamePrefs[k] = { ...(s.gamePrefs[k] ?? { mode: 'adaptive', range: [1, 20], timed: false, feedback: 'immediate', intro: 'changes' }), level: l, levelSince: Date.now() } as never; }, { durable: true }); };
  const [levelNote, setLevelNote] = useState<L | null>(null);
  const prefKey = `mem:${def.id}`;
  const stored = useAppState((s) => s.gamePrefs[prefKey]);
  const custom = (stored?.custom ?? {}) as MemCustom;
  const autoNext = stored?.auto !== false;
  const savePref = (patch: Record<string, unknown>) => setState((s) => { s.gamePrefs[prefKey] = { ...(s.gamePrefs[prefKey] ?? { mode: 'adaptive', range: [1, 20], timed: false, feedback: 'immediate', intro: 'changes', level }), ...patch } as never; }, { durable: true });
  const runScores = useRef<{ level: number; score: number }[]>([]);
  const [exposure, setExposure] = useState(() => effectiveParams(def.id, initialLevel, custom).exposure);
  const [timedRecall, setTimedRecall] = useState(false);
  const [phase, setPhase] = useState<Phase>('setup');
  const [round, setRound] = useState(0);
  const [seed, setSeed] = useState(() => Rng.freshSeed());
  const stim = useMemo(() => makeStim(def.id, new Rng(seed), level, lang, majorDict, custom), [def.id, seed, level, lang, majorDict, JSON.stringify(custom)]);
  const recallStart = useRef(0);
  const roundStart = useRef(0);
  const [result, setResult] = useState<RoundResult | null>(null);
  const [lastStim, setLastStim] = useState<Stim | null>(null);

  useEffect(() => setExposure(effectiveParams(def.id, level, custom).exposure), [level, def, JSON.stringify(custom)]);

  const begin = () => {
    setSeed(Rng.freshSeed());
    setResult(null);
    const noMemorise = stim.kind === 'major' || stim.kind === 'formula';
    setPhase(noMemorise ? 'recall' : 'memorise');
    recallStart.current = performance.now();
    roundStart.current = performance.now();
  };
  const distractSec = 'distractSec' in stim ? stim.distractSec ?? 0 : 0;
  const toRecall = () => {
    if (distractSec > 0) setPhase('distract');
    else {
      setPhase('recall');
      recallStart.current = performance.now();
    }
  };
  const complete = (r: RoundResult) => {
    const ms = performance.now() - recallStart.current;
    const full = { ...r, ms };
    setLastStim(stim);
    setResult(full);
    setPhase('result');
    setRound((x) => x + 1);
    recordSession({
      module: 'memory',
      game: def.id,
      startedAt: Date.now() - (performance.now() - roundStart.current),
      durationMs: performance.now() - roundStart.current,
      mode: timedRecall ? 'timed' : 'untimed',
      items: r.items,
      score: Math.round(r.score * 100),
      extra: { level, exposure, accuracy: r.score, ...(hasCustom(custom) ? { custom: JSON.stringify(custom) } : {}) },
      levels: [level],
      status: 'completed',
    });
    setState((s) => {
      s.skills[`mem:${def.id}`] = updateLevel(s.skills[`mem:${def.id}`], r.score >= 0.85, ms, 60_000);
    });
    // slow automatic progression decided right away (no question asked)
    runScores.current.push({ level, score: r.score });
    if (autoNext) {
      const step = nextMemLevel(level, runScores.current.filter((x) => x.level === level).map((x) => x.score));
      if (step.dir !== 'stay') {
        const news = levelDiff(def.id, level, step.level);
        setLevelNote(step.dir === 'up'
          ? Lf('Level {0} → {1} (2 rounds in a row ≥ 85%). New: {2}', 'Seviye {0} → {1} (art arda 2 tur ≥ %85). Yeni: {2}', level, step.level, news.map((x) => t(x)).join(' · ') || t(L('slightly harder settings', 'biraz daha zor ayarlar')))
          : Lf('Level {0} → {1} (2 rounds in a row below 50%) — one step back to consolidate.', 'Seviye {0} → {1} (art arda 2 tur %50 altı) — pekiştirmek için bir adım geri.', level, step.level));
        setLevel(step.level);
      } else setLevelNote(null);
    }
  };
  const nextRound = () => begin();

  const recallLimit = timedRecall ? Math.max(20_000, (stim.kind === 'seq' ? stim.items.length : 10) * 3000) : null;

  return (
    <div className="col fade-in">
      <div className="panel">
        <div className="row between">
          <div className="row">
            <button className="btn sm ghost" onClick={onExit}>
              ← {t(UI.back)}
            </button>
            <h2>{t(def.name)}</h2>
            <span className="tag cyan">
              {t(levelLabel(level))}
            </span>
            {round > 0 && <span className="tag">#{round}</span>}
          </div>
          {(def.group === 'trading') && <SimBanner />}
        </div>
      </div>

      {levelNote && phase !== 'result' && <div className="level-note small" role="status">{t(levelNote)}</div>}
      {phase !== 'setup' && phase !== 'result' && <FocusChip gameKey={def.id} />}
      {phase === 'setup' && (
        <div className="panel">
          <MemGuide id={def.id} level={level} />
          <StrategyPanel gameKey={def.id} gameName={def.name} />
          <div className="row mt" style={{ gap: 22 }}>
            <label className="field">
              {t(UI.difficulty)} ({t(UI.level)} 1–20)
              <input type="range" min={1} max={20} value={level} onChange={(e) => setLevel(+e.target.value)} />
              <span className="mono">{level}</span>
            </label>
            {memAt(def.id, level).p.exposure > 0 && def.id !== 'audio-digits' && (
              <label className="field">
                {t(UI.exposure)} ({def.perItem ? t(L('s per item', 'sn / öğe')) : t(L('s total', 'sn toplam'))})
                <input type="range" min={def.perItem ? 0.3 : 1} max={def.perItem ? 3 : Math.max(4, memAt(def.id, level).p.exposure * 2)} step={0.1} value={exposure} onChange={(e) => setExposure(+e.target.value)} />
                <span className="mono">{exposure.toFixed(1)}s</span>
              </label>
            )}
            <label className="field">
              {t(L('Recall', 'Hatırlama'))}
              <div className="seg">
                <button className={!timedRecall ? 'on' : ''} onClick={() => setTimedRecall(false)}>{t(UI.untimed)}</button>
                <button className={timedRecall ? 'on' : ''} onClick={() => setTimedRecall(true)}>{t(UI.timed)}</button>
              </div>
            </label>
          </div>
          <label className="row small mt" style={{ gap: 8 }}><input type="checkbox" checked={autoNext} onChange={(e) => savePref({ auto: e.target.checked })} />{t(L('Automatic progression: the next round starts by itself and the level rises slowly (+1 after 2 rounds ≥ 85%)', 'Otomatik ilerleme: sonraki tur kendiliğinden başlar ve seviye yavaşça artar (art arda 2 tur ≥ %85 → +1)'))}</label>
          <MemOptions game={def.id} level={level} custom={custom} onChange={(c) => savePref({ custom: c })} />
          {def.id === 'audio-digits' && !speechSupported() && <p className="amber small">{t(L('Speech synthesis is not available on this device; digits will be shown instead.', 'Bu cihazda konuşma sentezi yok; rakamlar gösterilecek.'))}</p>}
          <button className="btn primary mt" onClick={begin}>
            {t(UI.start)}
          </button>
        </div>
      )}

      {phase === 'memorise' && <Memorise stim={stim} exposureS={def.perItem && stim.kind === 'seq' ? exposure * stim.items.length : exposure} lang={lang} onDone={toRecall} />}
      {phase === 'distract' && <Distractor seconds={distractSec || 30} onDone={() => { setPhase('recall'); recallStart.current = performance.now(); }} />}
      {phase === 'recall' && <Recall stim={stim} lang={lang} limitMs={recallLimit} onDone={complete} />}
      {phase === 'result' && result && lastStim && (
        <ResultView
          r={result}
          stim={lastStim}
          auto={autoNext}
          note={levelNote}
          nextLevel={level}
          onNext={nextRound}
          onSettings={() => { setSeed(Rng.freshSeed()); setPhase('setup'); }}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- memorise phase
function Memorise({ stim, exposureS, lang, onDone }: { stim: Stim; exposureS: number; lang: Lang; onDone: () => void }) {
  const t = useT();
  const [idx, setIdx] = useState(0);
  const isFlash = stim.kind === 'seq' && stim.display === 'flash';
  const isAudio = stim.kind === 'seq' && stim.display === 'audio';
  const chunkN = stim.kind === 'seq' && stim.chunk && stim.chunk > 1 ? stim.chunk : 1;
  const flashes = stim.kind === 'seq' ? Math.ceil(stim.items.length / chunkN) : stim.kind === 'grid' && stim.sequential ? stim.lit.length : 1;
  const n = flashes;
  const perItem = (exposureS * 1000) / n;
  const total = isAudio ? n * 1000 + 600 : exposureS * 1000;
  const left = useCountdown(total, onDone, stim);

  useEffect(() => {
    if (!isFlash && !(stim.kind === 'grid' && stim.sequential)) return;
    setIdx(0);
    const id = setInterval(() => setIdx((i) => i + 1), perItem);
    return () => clearInterval(id);
  }, [isFlash, perItem, stim]);
  const flashText = stim.kind === 'seq' ? stim.items.slice(Math.min(idx, n - 1) * chunkN, Math.min(idx, n - 1) * chunkN + chunkN).join('') : '';
  useEffect(() => {
    if (!isAudio || stim.kind !== 'seq') return;
    if (!speechSupported()) return;
    const s = speakSequence(stim.items, lang, 1000, setIdx);
    return () => s.cancel();
  }, [isAudio, stim, lang]);

  return (
    <div className="panel">
      <div className="row between">
        <span className="tiny" style={{ color: 'var(--accent)' }}>{t(L('Memorise', 'Ezberle'))}</span>
        <Ring value={left / total} size={54} stroke={5}><span style={{ fontSize: 13 }}>{Math.ceil(left / 1000)}</span></Ring>
      </div>
      <div className="stage">
        {stim.kind === 'seq' && isFlash && (
          <div className="stage-screen">
            <div className="stimulus fade-in" key={idx} style={{ fontSize: chunkN > 2 ? 'clamp(2.4em, 10vw, 4.6em)' : 'clamp(3em, 12vw, 6em)' }}>{flashText}</div>
            <div className="row wrap" style={{ justifyContent: 'center', gap: 6, marginTop: 14 }}>{Array.from({ length: n }, (_, i) => <span key={i} style={{ width: 8, height: 8, borderRadius: 4, background: i <= idx ? 'var(--mem-study)' : 'var(--line-2)' }} />)}</div>
          </div>
        )}
        {stim.kind === 'seq' && isAudio && <div className="stage-screen">{speechSupported() ? <div className="stimulus"><Volume2 size={48} /> <div className="mono">{Math.min(idx + 1, n)}/{n}</div></div> : <div className="stimulus">{stim.items.join('')}</div>}</div>}
        {stim.kind === 'seq' && stim.display === 'all' && (
          <div className="stage-screen">
            <div className="stimulus" style={{ fontSize: stim.items.length > 30 ? '1.4em' : undefined }}>
              {stim.groupSize ? chunk(stim.items, stim.groupSize).map((g, i) => <div key={i}>{g.join(' ')}</div>) : stim.items.join(' ')}
            </div>
          </div>
        )}
        {stim.kind === 'words' && (
          <div className="grid g4" style={{ width: '100%', maxWidth: 820 }}>
            {stim.items.map((w, i) => (
              <div key={i} className="person-card" style={{ justifyContent: 'center' }}>
                <span className="mono small" style={{ color: 'var(--accent)' }}>{String(i + 1).padStart(2, '0')}</span>
                <strong style={{ fontSize: '1.08em' }}>{w}</strong>
              </div>
            ))}
          </div>
        )}
        {stim.kind === 'people' && (
          <div className="grid gauto" style={{ width: '100%' }}>
            {stim.people.map((p, i) => (
              <div key={i} className="person-card">
                <PortraitImg portraitId={p.portraitId} seed={p.faceSeed} w={104} />
                <div>
                  <div className="nm" style={{ fontSize: '1.08em' }}>{p.first} {p.last}</div>
                  <div className="small muted">{p.profession}</div>
                </div>
              </div>
            ))}
          </div>
        )}
        {stim.kind === 'grid' && <GridBoard size={stim.size} lit={new Set(stim.sequential ? [stim.lit[Math.min(idx, stim.lit.length - 1)]] : stim.lit)} />}
        {stim.kind === 'cards' && (
          <div className="card-row" style={{ maxWidth: 820 }}>
            {stim.cards.map((c, i) => <PlayingCard key={i} card={c} w={68} />)}
          </div>
        )}
        {stim.kind === 'book' && (
          <div className="row wrap gap-s" style={{ justifyContent: 'center', alignItems: 'flex-start' }}>
            {stim.snap && left < total / 2 ? <DepthBook book={stim.snap} label={<span className="tag amber">{t(L('Snapshot 2', 'Görüntü 2'))}</span>} /> : <DepthBook book={stim.book} label={stim.snap ? <span className="tag">{t(L('Snapshot 1', 'Görüntü 1'))}</span> : undefined} />}
            {stim.more?.map((b, i) => <DepthBook key={i} book={b} />)}
          </div>
        )}
        {stim.kind === 'watch' && (
          <table className="t" style={{ width: '100%', maxWidth: 520 }}>
            <thead><tr><th>{t(L('Symbol', 'Sembol'))}</th><th className="num">{t(L('Last', 'Son'))}</th><th className="num">%</th></tr></thead>
            <tbody>
              {stim.quotes.map((q) => (
                <tr key={q.symbol}><td className="mono">{q.symbol}</td><td className="num">{q.last.toFixed(2)}</td><td className="num">{q.changePct >= 0 ? '+' : ''}{q.changePct.toFixed(2)}</td></tr>
              ))}
            </tbody>
          </table>
        )}
        <button className="btn sm ghost" onClick={onDone}>{t(L('I’m ready — recall now', 'Hazırım — şimdi hatırla'))}</button>
      </div>
    </div>
  );
}

function chunk<T>(a: T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n));
  return out;
}

function GridBoard({ size, lit, sel, onToggle, miss }: { size: number; lit?: Set<number>; sel?: Set<number>; onToggle?: (i: number) => void; miss?: Set<number> }) {
  return (
    <div className="grid-board" style={{ gridTemplateColumns: `repeat(${size}, minmax(28px, 54px))` }}>
      {Array.from({ length: size * size }, (_, i) => (
        <button key={i} aria-label={`cell ${i + 1}`} className={`${lit?.has(i) ? 'lit' : ''} ${sel?.has(i) ? 'sel' : ''} ${miss?.has(i) ? 'miss' : ''}`} onClick={() => onToggle?.(i)} tabIndex={onToggle ? 0 : -1} />
      ))}
    </div>
  );
}

function BookView({ book }: { book: OrderBook }) {
  return <DepthBook book={book} />;
}

function Distractor({ onDone, seconds = 30 }: { onDone: () => void; seconds?: number }) {
  const t = useT();
  const rng = useMemo(() => new Rng(), []);
  const [q, setQ] = useState(() => [rng.int(12, 99), rng.int(12, 99)]);
  const [v, setV] = useState('');
  const [n, setN] = useState(0);
  const left = useCountdown(seconds * 1000, onDone, 'd');
  return (
    <div className="panel">
      <div className="timerbar"><div style={{ width: `${(left / 30000) * 100}%`, background: 'var(--amber)' }} /></div>
      <div className="stage">
        <div className="tiny amber">{t(L('Distractor task — keep the words in mind', 'Çeldirici görev — kelimeleri aklınızda tutun'))}</div>
        <div className="prompt">{q[0]} + {q[1]}</div>
        <form onSubmit={(e) => { e.preventDefault(); if (+v === q[0] + q[1]) setN(n + 1); setV(''); setQ([rng.int(12, 99), rng.int(12, 99)]); }}>
          <input className="input big" value={v} onChange={(e) => setV(e.target.value)} autoFocus inputMode="numeric" style={{ maxWidth: 240 }} />
        </form>
        <div className="mono faint">✓ {n}</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- recall phase
interface RoundResult {
  score: number;
  items: ItemResult[];
  seq?: { target: string[]; given: string[]; a: SeqAnalysis };
  free?: ReturnType<typeof analyzeFreeRecall> & { target: string[] };
  detail?: { label: string; given: string; answer: string; ok: boolean }[];
  ms?: number;
}

function Recall({ stim, lang, limitMs, onDone }: { stim: Stim; lang: Lang; limitMs: number | null; onDone: (r: RoundResult) => void }) {
  const t = useT();
  const submitRef = useRef<() => void>(() => {});
  const left = useCountdown(limitMs, () => submitRef.current(), stim);
  return (
    <div className="panel">
      {limitMs && <div className="timerbar"><div style={{ width: `${(left / limitMs) * 100}%` }} /></div>}
      <div className="stage" style={{ alignItems: 'stretch' }}>
        {stim.kind === 'seq' && <SeqRecall stim={stim} submitRef={submitRef} onDone={onDone} />}
        {stim.kind === 'words' && <WordsRecall stim={stim} submitRef={submitRef} onDone={onDone} />}
        {stim.kind === 'people' && <PeopleRecall people={stim.people} submitRef={submitRef} onDone={onDone} />}
        {stim.kind === 'grid' && <GridRecall stim={stim} submitRef={submitRef} onDone={onDone} />}
        {stim.kind === 'cards' && <CardsRecall target={stim.cards} submitRef={submitRef} onDone={onDone} />}
        {stim.kind === 'major' && <MajorRecall stim={stim} lang={lang} onDone={onDone} />}
        {stim.kind === 'formula' && <FormulaRecall qs={stim.qs} onDone={onDone} />}
        {stim.kind === 'book' && <QARecall labels={stim.qs.map((q) => bookLabel(q, t))} answers={stim.qs.map((q) => q.answer)} submitRef={submitRef} onDone={onDone} />}
        {stim.kind === 'watch' && <QARecall labels={stim.quotes.map((q) => `${q.symbol} — ${t(L('last price', 'son fiyat'))}`)} answers={stim.quotes.map((q) => q.last)} submitRef={submitRef} onDone={onDone} />}
      </div>
    </div>
  );
}

function bookLabel(q: BookQuestion, t: (l: L) => string): string {
  return q.sym ? `${q.sym}: ${bookLabel1(q, t)}` : bookLabel1(q, t);
}
function bookLabel1(q: BookQuestion, t: (l: L) => string): string {
  switch (q.key) {
    case 'bestBid': return t(L('Best bid price?', 'En iyi alış fiyatı?'));
    case 'bestAsk': return t(L('Best ask price?', 'En iyi satış fiyatı?'));
    case 'changedLevel': return t(L('Between snapshot 1 and 2, which BID level (1 = best) changed size?', '1. ve 2. görüntü arasında hangi ALIŞ kademesinin (1 = en iyi) miktarı değişti?'));
    case 'changedSize': return t(L('What is that bid level’s size in snapshot 2?', 'O alış kademesinin 2. görüntüdeki miktarı nedir?'));
    case 'spread': return t(L('Bid–ask spread?', 'Alış–satış farkı?'));
    case 'topBidDepth': return t(L('Total bid size across the top 3 levels?', 'İlk 3 seviyedeki toplam alış miktarı?'));
    case 'topAskDepth': return t(L('Total ask size across the top 3 levels?', 'İlk 3 seviyedeki toplam satış miktarı?'));
    case 'mid': return t(L('Mid-price?', 'Orta fiyat?'));
    case 'bidPrice': return t(Lf('Bid price at level {0}?', '{0}. seviyedeki alış fiyatı?', q.level!));
    case 'askPrice': return t(Lf('Ask price at level {0}?', '{0}. seviyedeki satış fiyatı?', q.level!));
    case 'bidSize': return t(Lf('Bid size at level {0}?', '{0}. seviyedeki alış miktarı?', q.level!));
    case 'askSize': return t(Lf('Ask size at level {0}?', '{0}. seviyedeki satış miktarı?', q.level!));
  }
}

type SubmitRef = React.MutableRefObject<() => void>;

function SeqRecall({ stim, submitRef, onDone }: { stim: Extract<Stim, { kind: 'seq' }>; submitRef: SubmitRef; onDone: (r: RoundResult) => void }) {
  const t = useT();
  const [v, setV] = useState('');
  const isSym = stim.items.some((x) => SYMBOLS.includes(x));
  const [syms, setSyms] = useState<string[]>([]);
  const target = orderedTarget(stim.items, stim.order ?? (stim.reverse ? 'reverse' : 'forward'));
  const submit = () => {
    const given = isSym ? syms : v.replace(/[^0-9]/g, '').split('');
    const a = analyzeSequence(target, given);
    onDone({ score: a.score, seq: { target, given, a }, items: [{ prompt: stim.items.join(''), answer: target.join(''), given: given.join(''), correct: a.score === 1, ms: 0, category: 'sequence', difficulty: target.length }] });
  };
  submitRef.current = submit;
  return (
    <div className="col" style={{ alignItems: 'center' }}>
      <div className="muted">{stim.order === 'group-reverse' ? t(L('Type the groups of 3 in REVERSE group order (digits inside each group forward)', '3’lü grupları TERS grup sırasıyla yazın (grup içindeki rakamlar düz)')) : stim.order === 'alternate' ? t(L('Groups of 3: first forward, second reversed, third forward…', '3’lü gruplar: ilki düz, ikincisi ters, üçüncüsü düz…')) : stim.reverse ? t(L('Type the digits in REVERSE order', 'Rakamları TERS sırayla yazın')) : isSym ? t(L('Tap the symbols in order', 'Sembollere sırayla dokunun')) : t(L('Type the sequence', 'Diziyi yazın'))}</div>
      {isSym ? (
        <>
          <div className="stimulus" style={{ minHeight: 50 }}>{syms.join(' ') || '·'}</div>
          <div className="row" style={{ justifyContent: 'center' }}>
            {[...new Set(SYMBOLS.slice(0, Math.max(...stim.items.map((x) => SYMBOLS.indexOf(x))) + 1))].map((s) => (
              <button key={s} className="btn" style={{ fontSize: '1.4em', width: 52 }} onClick={() => setSyms([...syms, s])}>{s}</button>
            ))}
            <button className="btn" onClick={() => setSyms(syms.slice(0, -1))}>⌫</button>
          </div>
        </>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); submit(); }} style={{ width: '100%', maxWidth: 560 }}>
          <input className="input big" value={v} onChange={(e) => setV(e.target.value)} autoFocus inputMode="numeric" autoComplete="off" aria-label={t(UI.yourAnswer)} />
        </form>
      )}
      <button className="btn primary" onClick={submit}>{t(UI.submit)}</button>
    </div>
  );
}

function WordsRecall({ stim, submitRef, onDone }: { stim: Extract<Stim, { kind: 'words' }>; submitRef: SubmitRef; onDone: (r: RoundResult) => void }) {
  const t = useT();
  const [v, setV] = useState('');
  const submit = () => {
    const given = v.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
    if (stim.ordered) {
      const norm = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
      const a = analyzeSequence(stim.items.map(norm), given.map(norm));
      onDone({ score: a.score, seq: { target: stim.items, given, a }, items: stim.items.map((w, i) => ({ prompt: `#${i + 1}`, answer: w, given: given[i] ?? '', correct: a.positions[i] === 'ok', ms: 0, category: 'word-ordered', difficulty: stim.items.length })) });
    } else {
      const f = analyzeFreeRecall(stim.items, given);
      onDone({ score: f.score, free: { ...f, target: stim.items }, items: stim.items.map((w, i) => ({ prompt: `#${i + 1}`, answer: w, given: f.recalledPositions[i] ? w : '', correct: f.recalledPositions[i], ms: 0, category: 'word-free', difficulty: stim.items.length })) });
    }
  };
  submitRef.current = submit;
  return (
    <div className="col">
      <div className="muted">{stim.ordered ? t(L('One word per line, in order.', 'Her satıra bir kelime, sırayla.')) : t(L('One word per line, any order.', 'Her satıra bir kelime, sıra önemsiz.'))}</div>
      <textarea rows={Math.min(14, stim.items.length + 1)} value={v} onChange={(e) => setV(e.target.value)} autoFocus />
      <button className="btn primary" onClick={submit} style={{ alignSelf: 'flex-start' }}>{t(UI.submit)}</button>
    </div>
  );
}

function PeopleRecall({ people, submitRef, onDone }: { people: Person[]; submitRef: SubmitRef; onDone: (r: RoundResult) => void }) {
  const t = useT();
  const order = useMemo(() => new Rng(people[0].faceSeed).shuffle(people.map((_, i) => i)), [people]);
  const [vals, setVals] = useState<string[]>(people.map(() => ''));
  const norm = (s: string) => s.trim().toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
  const submit = () => {
    const detail = order.map((pi, k) => {
      const p = people[pi];
      const g = norm(vals[k]).split(/\s+/);
      const first = g.includes(norm(p.first));
      const last = g.includes(norm(p.last));
      return { label: `${k + 1}`, given: vals[k], answer: `${p.first} ${p.last}`, ok: first && last, half: first !== last };
    });
    const score = detail.reduce((s, d) => s + (d.ok ? 1 : d.half ? 0.5 : 0), 0) / detail.length;
    onDone({ score, detail, items: detail.map((d) => ({ prompt: d.label, answer: d.answer, given: d.given, correct: d.ok, ms: 0, category: 'names', difficulty: people.length })) });
  };
  submitRef.current = submit;
  return (
    <div className="col">
      <div className="muted">{t(L('Type each person’s full name (first and last). Half credit for one of the two.', 'Her kişinin tam adını yazın (ad ve soyad). İkisinden biri için yarım puan.'))}</div>
      <div className="grid gauto">
        {order.map((pi, k) => (
          <div key={pi} className="person-card">
            <PortraitImg portraitId={people[pi].portraitId} seed={people[pi].faceSeed} w={84} />
            <input className="input" style={{ flex: 1 }} value={vals[k]} onChange={(e) => setVals(vals.map((x, j) => (j === k ? e.target.value : x)))} autoFocus={k === 0} />
          </div>
        ))}
      </div>
      <button className="btn primary" onClick={submit} style={{ alignSelf: 'flex-start' }}>{t(UI.submit)}</button>
    </div>
  );
}

function GridRecall({ stim, submitRef, onDone }: { stim: Extract<Stim, { kind: 'grid' }>; submitRef: SubmitRef; onDone: (r: RoundResult) => void }) {
  const t = useT();
  const [sel, setSel] = useState<Set<number>>(new Set());
  const submit = () => {
    const lit = new Set(stim.lit);
    const hits = [...sel].filter((i) => lit.has(i)).length;
    const fa = sel.size - hits;
    const score = Math.max(0, (hits - fa) / lit.size);
    onDone({ score, detail: [{ label: t(L('Hits / false alarms', 'İsabet / yanlış alarm')), given: `${hits} / ${fa}`, answer: `${lit.size} / 0`, ok: score === 1 }], items: [{ prompt: `grid ${stim.size}`, answer: stim.lit.join(','), given: [...sel].join(','), correct: score === 1, ms: 0, category: 'grid', difficulty: stim.lit.length }] });
  };
  submitRef.current = submit;
  return (
    <div className="col" style={{ alignItems: 'center' }}>
      <div className="muted">{t(Lf('Select the {0} lit cells', '{0} yanan hücreyi seçin', stim.lit.length))}</div>
      <GridBoard size={stim.size} sel={sel} onToggle={(i) => { const n = new Set(sel); n.has(i) ? n.delete(i) : n.add(i); setSel(n); }} />
      <button className="btn primary" onClick={submit}>{t(UI.submit)}</button>
    </div>
  );
}

function CardsRecall({ target, submitRef, onDone }: { target: string[]; submitRef: SubmitRef; onDone: (r: RoundResult) => void }) {
  const t = useT();
  const [picked, setPicked] = useState<string[]>([]);
  const submit = () => {
    const a = analyzeSequence(target, picked);
    onDone({ score: a.score, seq: { target, given: picked, a }, items: [{ prompt: 'cards', answer: target.join(' '), given: picked.join(' '), correct: a.score === 1, ms: 0, category: 'cards', difficulty: target.length }] });
  };
  submitRef.current = submit;
  return (
    <div className="col">
      <div className="muted">{t(Lf('Pick the {0} cards in order', '{0} kartı sırayla seçin', target.length))} · {picked.length}/{target.length}</div>
      <div className="card-row" style={{ minHeight: 92, justifyContent: 'flex-start' }}>
        {target.map((_, i) => (picked[i] ? <PlayingCard key={i} card={picked[i]} w={52} /> : <div key={i} style={{ width: 52, height: 73, borderRadius: 6, border: '1.5px dashed var(--line-2)' }} />))}
      </div>
      <div className="deck-grid">
        {DECK.map((c) => (
          <button key={c} className="pcard-btn" disabled={picked.includes(c)} onClick={() => setPicked([...picked, c])} aria-label={c}>
            <PlayingCard card={c} w={50} />
          </button>
        ))}
      </div>
      <div className="row">
        <button className="btn" onClick={() => setPicked(picked.slice(0, -1))}>⌫</button>
        <button className="btn primary" onClick={submit}>{t(UI.submit)}</button>
      </div>
    </div>
  );
}

function MajorRecall({ stim, lang, onDone }: { stim: Extract<Stim, { kind: 'major' }>; lang: Lang; onDone: (r: RoundResult) => void }) {
  const t = useT();
  const [i, setI] = useState(0);
  const [v, setV] = useState('');
  const [log, setLog] = useState<ItemResult[]>([]);
  const shown = useRef(performance.now());
  const p = stim.pairs[i];
  const submit = () => {
    const ms = performance.now() - shown.current;
    const ok = stim.encode ? decodeMajor(v, lang) === p.answer && v.trim().length > 0 : v.replace(/\D/g, '') === p.answer;
    const rec: ItemResult = { prompt: p.prompt, answer: stim.encode ? `${p.answer} (${t(L('decodes to', 'çözümü'))} ${decodeMajor(v, lang) || '∅'})` : p.answer, given: v, correct: ok, ms, category: stim.encode ? 'major-encode' : 'major-decode', difficulty: p.answer.length };
    const next = [...log, rec];
    setLog(next);
    setV('');
    shown.current = performance.now();
    if (i + 1 >= stim.pairs.length) onDone({ score: next.filter((x) => x.correct).length / next.length, items: next, detail: next.map((x) => ({ label: x.prompt, given: x.given, answer: x.answer, ok: x.correct })) });
    else setI(i + 1);
  };
  const last = log[log.length - 1];
  return (
    <div className="col" style={{ alignItems: 'center' }}>
      <div className="faint mono">{i + 1}/{stim.pairs.length}</div>
      <div className="prompt">{p.prompt}</div>
      <div className="muted small">{stim.encode ? t(L('Type a word whose consonants encode this number', 'Ünsüzleri bu sayıyı kodlayan bir kelime yazın')) : t(L('Type the number', 'Sayıyı yazın'))}</div>
      <form onSubmit={(e) => { e.preventDefault(); submit(); }} style={{ width: '100%', maxWidth: 380 }}>
        <input className="input big" value={v} onChange={(e) => setV(e.target.value)} autoFocus autoComplete="off" inputMode={stim.encode ? 'text' : 'numeric'} />
      </form>
      {stim.encode && v && <div className="mono small faint">→ {decodeMajor(v, lang) || '∅'}</div>}
      {last && <div className={`small ${last.correct ? 'green' : 'red'}`}>{last.correct ? '✓' : '✗'} {last.prompt} → {last.answer} · {fmtMs(last.ms)}s</div>}
    </div>
  );
}

function FormulaRecall({ qs, onDone }: { qs: { f: FormulaEntry; options: string[] }[]; onDone: (r: RoundResult) => void }) {
  const t = useT();
  const [i, setI] = useState(0);
  const [log, setLog] = useState<ItemResult[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const shown = useRef(performance.now());
  const q = qs[i];
  const pick = (k: number) => {
    if (chosen != null) return;
    setChosen(k);
    const ok = q.options[k] === q.f.latex;
    const rec: ItemResult = { prompt: q.f.name.en, answer: q.f.latex, given: q.options[k], correct: ok, ms: performance.now() - shown.current, category: 'formula', difficulty: 1 };
    const next = [...log, rec];
    setLog(next);
    setTimeout(() => {
      setChosen(null);
      shown.current = performance.now();
      if (i + 1 >= qs.length) onDone({ score: next.filter((x) => x.correct).length / next.length, items: next });
      else setI(i + 1);
    }, ok ? 500 : 1600);
  };
  return (
    <div className="col">
      <div className="row between"><span className="faint mono">{i + 1}/{qs.length}</span></div>
      <h3>{t(q.f.name)}</h3>
      <div className="grid g2">
        {q.options.map((o, k) => (
          <button key={k} className="list-item" onClick={() => pick(k)} style={chosen != null ? { borderColor: o === q.f.latex ? 'var(--green)' : k === chosen ? 'var(--red)' : undefined } : {}}>
            <div style={{ overflowX: 'auto' }}><Tex tex={o} block /></div>
          </button>
        ))}
      </div>
    </div>
  );
}

function QARecall({ labels, answers, submitRef, onDone }: { labels: string[]; answers: number[]; submitRef: SubmitRef; onDone: (r: RoundResult) => void }) {
  const t = useT();
  const [vals, setVals] = useState(labels.map(() => ''));
  const submit = () => {
    const detail = labels.map((l, i) => {
      const g = parseFloat(vals[i].replace(',', '.'));
      return { label: l, given: vals[i], answer: String(answers[i]), ok: Number.isFinite(g) && Math.abs(g - answers[i]) < 1e-6 };
    });
    onDone({ score: detail.filter((d) => d.ok).length / detail.length, detail, items: detail.map((d) => ({ prompt: d.label, answer: d.answer, given: d.given, correct: d.ok, ms: 0, category: 'data', difficulty: labels.length })) });
  };
  submitRef.current = submit;
  return (
    <div className="col" style={{ maxWidth: 560 }}>
      {labels.map((l, i) => (
        <label key={i} className="field">
          {l}
          <input className="input mono" value={vals[i]} onChange={(e) => setVals(vals.map((x, j) => (j === i ? e.target.value : x)))} inputMode="decimal" autoFocus={i === 0} />
        </label>
      ))}
      <button className="btn primary" onClick={submit} style={{ alignSelf: 'flex-start' }}>{t(UI.submit)}</button>
    </div>
  );
}

// ---------------------------------------------------------------- results
function ResultView({ r, stim, auto, note, nextLevel, onNext, onSettings }: { r: RoundResult; stim: Stim; auto: boolean; note: L | null; nextLevel: number; onNext: () => void; onSettings: () => void }) {
  const t = useT();
  const records = useAppState((s) => s.records);
  // automatic continuation: longer pause when the level changed, so the note can be read
  const waitMs = note ? 9000 : 5000;
  const [held, setHeld] = useState(!auto);
  const [left, setLeft] = useState(waitMs);
  useEffect(() => {
    if (held) return;
    const t0 = Date.now();
    const id = setInterval(() => { const l = waitMs - (Date.now() - t0); setLeft(l); if (l <= 0) { clearInterval(id); onNext(); } }, 200);
    return () => clearInterval(id);
  }, [held]);
  return (
    <div className="panel fade-in">
      <div className="row between mb wrap">
        <h2>{t(UI.results)}</h2>
        <div className="row gap-s wrap">
          <button className="btn primary" onClick={onNext} autoFocus>{held ? t(Lf('Next round (level {0})', 'Sonraki tur (seviye {0})', nextLevel)) : t(Lf('Next round in {0} s — start now', 'Sonraki tur {0} sn içinde — şimdi başlat', Math.max(0, Math.ceil(left / 1000))))} →</button>
          {!held && <button className="btn" onClick={() => setHeld(true)}>{t(L('Pause here', 'Burada dur'))}</button>}
          <button className="btn ghost" onClick={onSettings}>{t(L('Settings', 'Ayarlar'))}</button>
        </div>
      </div>
      {note && <div className="level-note small mb" role="status">{t(note)}</div>}
      <div className="grid g4">
        <Stat k={t(UI.accuracy)} v={fmtPct(r.score)} tone={r.score >= 0.85 ? 'green' : r.score >= 0.5 ? 'amber' : 'red'} />
        <Stat k={t(L('Recall time', 'Hatırlama süresi'))} v={`${fmtMs(r.ms ?? 0)}${t(UI.seconds)}`} />
        {r.seq && <Stat k={t(L('Correct prefix', 'Doğru ön ek'))} v={`${r.seq.a.longestCorrectPrefix}/${r.seq.target.length}`} />}
        {r.seq && <Stat k={t(L('Edit distance', 'Düzenleme mesafesi'))} v={r.seq.a.editDistance} />}
        {r.free && <Stat k={t(L('Recalled', 'Hatırlanan'))} v={`${r.free.hits}/${r.free.target.length}`} />}
        {r.free && <Stat k={t(L('Intrusions', 'Araya girenler'))} v={r.free.intrusions.length} tone={r.free.intrusions.length ? 'amber' : undefined} />}
        {r.items.some((i) => i.ms > 0) && <Stat k={t(UI.median)} v={`${fmtMs(median(r.items.map((i) => i.ms)))}${t(UI.seconds)}`} />}
      </div>
      <div className="small muted mt">
        {r.score >= 0.85 ? t(L('≥ 85% — two such rounds in a row move you up one level.', '≥ %85 — art arda iki böyle tur bir seviye yükseltir.')) : r.score < 0.5 ? t(L('< 50% — two such rounds in a row move you down one level.', '< %50 — art arda iki böyle tur bir seviye düşürür.')) : t(L('Level held — aim for 85%.', 'Seviye korundu — %85 hedefleyin.'))}
        {Object.keys(records).length > 0 && ''}
      </div>
      {r.seq && (
        <div className="mt">
          <h3>{t(L('Position analysis', 'Pozisyon analizi'))}</h3>
          <div className="mt">{r.seq.target.map((x, i) => <span key={i} className={`seq-cell ${r.seq!.a.positions[i]}`} title={r.seq!.given[i] ?? '∅'}>{x}</span>)}</div>
          <div className="mt">{r.seq.given.map((x, i) => <span key={i} className="seq-cell">{x}</span>)}</div>
          <div className="row small mt">
            <span className="tag amber">{t(L('Transpositions', 'Yer değiştirme'))} {r.seq.a.transpositions}</span>
            <span className="tag red">{t(L('Substitutions', 'Yanlış öğe'))} {r.seq.a.substitutions}</span>
            <span className="tag">{t(L('Omissions', 'Eksik'))} {r.seq.a.omissions}</span>
            {r.seq.a.misplaced != null && <span className="tag amber">{t(L('Right item, wrong place', 'Doğru öğe, yanlış yer'))} {r.seq.a.misplaced}</span>}
            {r.seq.a.absent != null && <span className="tag red">{t(L('Not recalled at all', 'Hiç hatırlanmayan'))} {r.seq.a.absent}</span>}
          </div>
        </div>
      )}
      {r.free && (
        <div className="mt">
          <h3>{t(L('Serial-position curve', 'Seri pozisyon eğrisi'))}</h3>
          <div className="row mt gap-s">{r.free.target.map((w, i) => <span key={i} className={`seq-cell ${r.free!.recalledPositions[i] ? 'ok' : 'missing'}`}>{w}</span>)}</div>
          <p className="small faint">{t(L('Primacy and recency effects: early and late items are usually recalled best — strengthen the middle with loci.', 'İlklik ve sonluk etkileri: ilk ve son öğeler genelde en iyi hatırlanır — ortayı loci ile güçlendirin.'))}</p>
          {r.free.intrusions.length > 0 && <p className="small amber">{t(L('Intrusions', 'Araya girenler'))}: {r.free.intrusions.join(', ')}</p>}
        </div>
      )}
      {r.detail && (
        <table className="t mt">
          <thead><tr><th></th><th>{t(L('Item', 'Öğe'))}</th><th>{t(UI.yourAnswer)}</th><th>{t(UI.answer)}</th></tr></thead>
          <tbody>{r.detail.map((d, i) => <tr key={i}><td className={d.ok ? 'green' : 'red'}>{d.ok ? '✓' : '✗'}</td><td>{d.label}</td><td className="mono">{d.given}</td><td className="mono">{d.answer}</td></tr>)}</tbody>
        </table>
      )}
      {stim.kind === 'grid' && <div className="mt"><GridBoard size={stim.size} lit={new Set(stim.lit)} /></div>}
      {stim.kind === 'book' && <div className="mt row wrap gap-s"><BookView book={stim.book} />{stim.snap && <BookView book={stim.snap} />}{stim.more?.map((b, i) => <BookView key={i} book={b} />)}</div>}
    </div>
  );
}

function MemGuide({ id, level }: { id: string; level: number }) {
  const t = useT();
  const g = MEM_GUIDES[id];
  const [tut, setTut] = useState(false);
  if (!g) return null;
  return (
    <div className="game-explainer">
      <h3>{t(L('What is this game?', 'Bu oyun nedir?'))}</h3>
      {MEM_WHY[id] && <p>{t(MEM_WHY[id])}</p>}
      <div className="grid g2 mt">
        <div>
          <h4>{t(L('Goal', 'Amaç'))}</h4>
          <p className="small">{t(g.objective)}</p>
          <h4>{t(L('How a round works', 'Bir tur nasıl geçer'))}</h4>
          <ol className="small" style={{ margin: 0, paddingLeft: 18 }}>{g.steps.map((x, i) => <li key={i}>{t(x)}</li>)}</ol>
        </div>
        <div>
          <h4>{t(levelLabel(level))}</h4>
          <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{memAt(id, level).changes.map((c, i) => <li key={i}>{t(c)}</li>)}</ul>
          <p className="small faint">{t(L('What the levels change', 'Seviyeler neyi değiştirir'))}: {(MEM20[id]?.dims ?? []).map((d) => t(d)).join(' · ')}</p>
          <h4>{t(L('Scoring and progression', 'Puan ve ilerleme'))}</h4>
          <p className="small">{t(SCORING)}</p>
        </div>
      </div>
      <h4>{t(L('Technique', 'Teknik'))}</h4>
      <p className="small">{t(g.technique)}</p>
      <h4>{t(L('Common mistake', 'Yaygın hata'))}</h4>
      <p className="small">{g.mistakes.map((m) => t(m)).join(' ')}</p>
      {tut ? <div className="mt"><MemoryTutorial id={id} guide={g} scoring={SCORING} onClose={() => setTut(false)} /></div> : <button className="btn sm mt" onClick={() => setTut(true)}>{t(L('Interactive tutorial', 'Etkileşimli öğretici'))}</button>}
    </div>
  );
}

function MemOptions({ game, level, custom, onChange }: { game: string; level: number; custom: MemCustom; onChange: (c: MemCustom) => void }) {
  const t = useT();
  const opts = MEM_OPTIONS[game] ?? [];
  if (!opts.length) return null;
  const auto = memAt(game, level).p as unknown as Record<string, OptValue | undefined>;
  const show = (v: OptValue | undefined) => (v === undefined ? '—' : typeof v === 'boolean' ? (v ? '✓' : '✗') : String(v));
  return (
    <details className="mt game-options" open={hasCustom(custom)}>
      <summary><strong>{t(L('Game settings (optional)', 'Oyun ayarları (isteğe bağlı)'))}</strong> <span className="small faint">{hasCustom(custom) ? t(L('some values are fixed', 'bazı değerler sabitlendi')) : t(L('all automatic — follow the level', 'hepsi otomatik — seviyeyi izler'))}</span></summary>
      <p className="small faint">{t(L('“Auto” follows the level table. A fixed value stays the same while the level changes the other settings.', '“Otomatik” seviye tablosunu izler. Sabitlediğiniz değer, seviye diğer ayarları değiştirirken aynı kalır.'))}</p>
      <div className="opt-grid">
        {opts.map((o) => {
          const cur = custom[o.key];
          const idx = cur === undefined ? -1 : o.choices.findIndex((c) => c.v === cur);
          return (
            <label key={String(o.key)} className="field">
              <span>{t(o.label)}</span>
              <select value={idx} onChange={(e) => { const i = +e.target.value; const next = { ...custom }; if (i < 0) delete next[o.key]; else next[o.key] = o.choices[i].v; onChange(next); }}>
                <option value={-1}>{t(Lf('Auto (level {0}: {1})', 'Otomatik (seviye {0}: {1})', level, show(auto[o.key as string])))}</option>
                {o.choices.map((c, i) => <option key={i} value={i}>{t(c.label)}</option>)}
              </select>
              {o.hint && <span className="tiny faint">{t(o.hint)}</span>}
            </label>
          );
        })}
      </div>
      {hasCustom(custom) && <button className="btn sm mt" onClick={() => onChange({})}>{t(L('Reset all to automatic', 'Hepsini otomatiğe al'))}</button>}
    </details>
  );
}
