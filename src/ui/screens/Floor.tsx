/** Trading Floor: deeper interview games (original designs) — markets, betting, arbitrage, sequences. */
import { DoneTag } from '../components/LabHero';
import { doneWhere } from '../../core/doneMarks';
import { useState, type ReactNode } from 'react';
import { L, useT, type L as LT } from '../../i18n';
import { ModuleHeader } from '../components/visual';
import { GameExplainer } from '../components/GameExplainer';
import { StrategyPanel } from '../components/StrategyPanel';
import { STRATEGY_GAME_NAME } from '../../engines/strategies/names';
import { useAppState } from '../../core/store';
import type { ScreenProps } from '../routes';
import { RevealMarket } from './floor/RevealMarket';
import { CardTable } from './floor/CardTable';
import { KellyGame, NextCardGame } from './floor/Betting';
import { EtfGame, RankGame } from './floor/Quizzes';
import { LiveTotal } from './floor/LiveTotal';
import { SequencesGame } from './floor/Sequences';
import { LiveProduct } from './floor/LiveProduct';
import { Glossary, LessonRunner, useLessonDone } from './floor/Lesson';
import { LESSONS, lessonFor } from '../../engines/floor/lessons';
import { Seg } from '../components/kit';
import { FLOOR_INFO } from './floor/infos';
import { fmt } from './floor/common';

type GameId = 'reveal' | 'table' | 'kelly' | 'nextcard' | 'etf' | 'live' | 'match' | 'rank3' | 'seq';
const GAMES: { id: GameId; name: LT; blurb: LT; group: LT; scoreLabel: LT }[] = [
  { id: 'reveal', group: L('Market making', 'Piyasa yapıcılık'), name: L('Hidden-information market', 'Gizli bilgi piyasası'), blurb: L('Card sums, dice products, dice + cards; maker, taker or both; informed flow', 'Kart toplamı, zar çarpımı, zar + kart; yapıcı, alıcı veya ikisi; bilgili akış'), scoreLabel: L('best P&L', 'en iyi K/Z') },
  { id: 'table', group: L('Market making', 'Piyasa yapıcılık'), name: L('Card table vs bots', 'Botlara karşı kart masası'), blurb: L('Group market on the sum of everyone’s cards — read the bots’ cards from their quotes', 'Herkesin kartlarının toplamına grup piyasası — botların kartlarını kotalarından okuyun'), scoreLabel: L('best P&L', 'en iyi K/Z') },
  { id: 'live', group: L('Market making', 'Piyasa yapıcılık'), name: L('Live total market', 'Canlı toplam piyasası'), blurb: L('Quote the final score of a simulated game quarter by quarter; learn unknown scoring rates', 'Simüle maçın final skoruna çeyrek çeyrek kote; bilinmeyen skor oranlarını öğrenin'), scoreLabel: L('best P&L', 'en iyi K/Z') },
  { id: 'match', group: L('Market making', 'Piyasa yapıcılık'), name: L('Live product match', 'Canlı çarpım maçı'), blurb: L('Quote Reds goals × Blues goals period by period, plus one-shot side bets', 'Kırmızı gol × Mavi gol çarpımına dönem dönem kote, artı tek seferlik yan bahisler'), scoreLabel: L('best P&L', 'en iyi K/Z') },
  { id: 'kelly', group: L('Betting and sizing', 'Bahis ve boyutlandırma'), name: L('Kelly betting', 'Kelly bahisleri'), blurb: L('Exact probabilities, quoted odds, choose side and stake against a full-Kelly shadow', 'Kesin olasılıklar, verilen oranlar; tam-Kelly gölgesine karşı taraf ve miktar seçin'), scoreLabel: L('best bankroll', 'en iyi kasa') },
  { id: 'nextcard', group: L('Betting and sizing', 'Bahis ve boyutlandırma'), name: L('Next card: higher or lower', 'Sonraki kart: büyük mü küçük mü'), blurb: L('The house does not count cards — you do', 'Kasa kart saymaz — siz sayarsınız'), scoreLabel: L('best bankroll', 'en iyi kasa') },
  { id: 'etf', group: L('Arbitrage', 'Arbitraj'), name: L('ETF creation / redemption', 'ETF yaratma / itfa'), blurb: L('Basket vs ETF quotes, cash, fees, USD legs — direction and exact profit', 'Sepet ve ETF kotaları, nakit, ücret, USD bacakları — yön ve kesin kâr'), scoreLabel: L('best score', 'en iyi puan') },
  { id: 'rank3', group: L('Probability and patterns', 'Olasılık ve örüntü'), name: L('Rank three outcomes', 'Üç sonucu sırala'), blurb: L('Order three events by likelihood, 15 questions, timed', 'Üç olayı olasılığa göre sıralayın, 15 soru, süreli'), scoreLabel: L('best score', 'en iyi puan') },
  { id: 'seq', group: L('Probability and patterns', 'Olasılık ve örüntü'), name: L('Number sequences', 'Sayı dizileri'), blurb: L('24 rule families, adaptive practice, 24-in-18 and 26-in-25 tests', '24 kural ailesi, uyarlamalı pratik, 18 dakikada 24 ve 25 dakikada 26 testleri'), scoreLabel: L('best score', 'en iyi puan') },
];

export default function Floor({ go }: ScreenProps) {
  const t = useT();
  const [game, setGame] = useState<GameId | null>(null);
  const [extra, setExtra] = useState<'basics' | 'glossary' | null>(null);
  const sessions = useAppState((s) => s.sessions.filter((x) => x.game.startsWith('floor:') && x.status !== 'active'));
  const prefs = useAppState((s) => s.gamePrefs);
  const lessonsDone = useAppState((s) => [...new Set(s.sessions.filter((x) => x.game.startsWith('lesson:') && x.status === 'completed').map((x) => x.game.slice(7)))].join(','));
  const basicsDone = lessonsDone.split(',').includes('basics');
  const exit = () => setGame(null);

  if (extra === 'glossary') return <Glossary onClose={() => setExtra(null)} />;
  if (extra === 'basics') return <LessonRunner lesson={LESSONS.find((l) => l.id === 'basics')!} onDone={() => setExtra(null)} />;
  if (game) return <GameView game={game} exit={exit} played={sessions.some((x) => x.game === `floor:${game}`)} />;

  const groups = [...new Set(GAMES.map((g) => g.group.en))];
  return (
    <div className="col fade-in">
      <ModuleHeader id="floor" chips={[
        { k: t(L('Games played', 'Oynanan oyun')), v: sessions.length },
        { k: t(L('Games', 'Oyunlar')), v: GAMES.length },
      ]} />
      <div className="panel tight small muted">{t(L('Original game designs built around the skills trading interviews test: quoting under hidden information, reading other players, sizing bets, arbitrage, probability ranking and sequences. All numbers are simulated; every fair value and probability is computed exactly.', 'Trading mülakatlarının ölçtüğü becerilere göre özgün oyun tasarımları: gizli bilgi altında kotasyon, diğer oyuncuları okuma, bahis boyutlandırma, arbitraj, olasılık sıralama ve diziler. Tüm sayılar simülasyondur; her adil değer ve olasılık kesin hesaplanır.'))}</div>
      <div className="panel">
        <div className="panel-head"><h2>{t(L('New to this? Start here', 'Yeni misiniz? Buradan başlayın'))}</h2></div>
        <div className="small muted">{t(L('Every game has a “Learn” tab: the intuition first, then a worked example where you calculate each step yourself. Start with the basics lesson.', 'Her oyunun bir “Öğren” sekmesi var: önce sezgi, sonra her adımı kendiniz hesapladığınız çözümlü bir örnek. Temel dersle başlayın.'))}</div>
        <div className="row wrap mt">
          <button className="btn primary" onClick={() => setExtra('basics')}>{t(LESSONS[0].title)}{basicsDone ? ' ✓' : ''}</button>
          <button className="btn ghost" onClick={() => setExtra('glossary')}>{t(L('Glossary', 'Terimler sözlüğü'))}</button>
          <button className="btn ghost" onClick={() => go('arena')}>{t(L('Make me a market (estimation) — in Arena', 'Bana piyasa yap (tahmin) — Arena’da'))}</button>
        </div>
      </div>
      {groups.map((g) => (
        <div key={g} className="panel">
          <div className="panel-head"><h2>{t(GAMES.find((x) => x.group.en === g)!.group)}</h2></div>
          <div className="grid gauto">
            {GAMES.filter((x) => x.group.en === g).map((x) => {
              const xs = sessions.filter((s) => s.game === `floor:${x.id}`);
              const best = xs.length ? Math.max(...xs.map((s) => s.score)) : null;
              const lv = prefs[`floor:${x.id}`]?.level ?? 1;
              const learned = lessonsDone.split(',').includes(x.id);
              return (
                <button key={x.id} className="list-item" onClick={() => setGame(x.id)}>
                  <div className="col gap-s" style={{ width: '100%', alignItems: 'stretch' }}>
                    <div className="row between"><strong>{t(x.name)}</strong><span className="tag">{t(L('level', 'seviye'))} {lv}</span></div>
                    <DoneTag info={doneWhere(xs, () => true)} />
                    <div className="small muted" style={{ textAlign: 'left' }}>{t(x.blurb)}</div>
                    <div className="tiny faint" style={{ textAlign: 'left' }}>{learned ? `✓ ${t(L('lesson done', 'ders tamam'))} · ` : `${t(L('lesson not done yet', 'ders henüz yapılmadı'))} · `}{xs.length ? `${xs.length} × · ${t(x.scoreLabel)} ${fmt(best!)}` : t(L('not played yet', 'henüz oynanmadı'))}</div>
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

function GameView({ game, exit, played }: { game: GameId; exit: () => void; played: boolean }) {
  const t = useT();
  const lesson = lessonFor(game);
  const learned = useLessonDone(game);
  const [tab, setTab] = useState<'learn' | 'play'>(lesson && !learned && !played ? 'learn' : 'play');
  {
    const body: Record<GameId, ReactNode> = {
      reveal: <RevealMarket onExit={exit} />, table: <CardTable onExit={exit} />, kelly: <KellyGame onExit={exit} />, nextcard: <NextCardGame onExit={exit} />,
      etf: <EtfGame onExit={exit} />, live: <LiveTotal onExit={exit} />, match: <LiveProduct onExit={exit} />, rank3: <RankGame onExit={exit} />, seq: <SequencesGame onExit={exit} />,
    };
    return (
      <div className="col fade-in">
        {lesson && <Seg value={tab} onChange={setTab} options={[{ v: 'learn', label: `${t(L('Learn', 'Öğren'))}${learned ? ' ✓' : ''}` }, { v: 'play', label: t(L('Play', 'Oyna')) }]} />}
        {tab === 'learn' && lesson ? (
          <LessonRunner lesson={lesson} onDone={exit} onPlay={() => setTab('play')} />
        ) : (
          <>
            <GameExplainer info={FLOOR_INFO[game]} open={!played} />
            <StrategyPanel gameKey={`floor-${game}`} gameName={STRATEGY_GAME_NAME[`floor-${game}`]} open={false} />
            {body[game]}
          </>
        )}
      </div>
    );
  }
}

