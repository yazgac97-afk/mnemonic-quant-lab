/** Display names for every strategy set, grouped for the Strategy Library. */
import { L, type L as LT } from '../../i18n/core';

export const STRATEGY_GROUPS: { title: LT; keys: [string, LT][] }[] = [
  { title: L('Memory games', 'Hafıza oyunları'), keys: [
    ['digit-span', L('Digit Span', 'Rakam Dizisi')], ['reverse-span', L('Reverse Digit Span', 'Ters Rakam Dizisi')], ['audio-digits', L('Auditory Recall', 'İşitsel Hatırlama')],
    ['binary', L('Binary Number Memory', 'İkili Sayı Hafızası')], ['symbols', L('Symbol Recall', 'Sembol Hatırlama')], ['words-free', L('Word List Recall', 'Kelime Listesi')],
    ['words-ordered', L('Ordered Word Recall', 'Sıralı Kelime')], ['delayed-words', L('Delayed Recall', 'Gecikmeli Hatırlama')], ['names-faces', L('Names & Faces', 'İsimler ve Yüzler')],
    ['grid', L('Spatial Grid Memory', 'Mekânsal Izgara')], ['cards', L('Card Sequence Memory', 'Kart Dizisi')], ['major-decode', L('Major System Decoding', 'Major Sistemi Çözme')],
    ['major-encode', L('Major System Encoding', 'Major Sistemi Kodlama')], ['formula-recall', L('Formula Reconstruction', 'Formül Yeniden Kurma')],
    ['orderbook', L('Order Book Snapshot', 'Emir Defteri Anlık Görüntüsü')], ['watchlist', L('Financial Data Recall', 'Finansal Veri Hatırlama')],
  ] },
  { title: L('20-level games', '20 seviyeli oyunlar'), keys: [
    ['g20:mm', L('Mental Mathematics', 'Zihinsel Matematik')], ['g20:mul', L('Multiplication', 'Çarpma')], ['g20:pct', L('Percentages', 'Yüzdeler')], ['g20:est', L('Estimation', 'Tahmin')],
    ['g20:prob', L('Probability', 'Olasılık')], ['g20:fin', L('Financial Mathematics', 'Finansal Matematik')], ['g20:bidask', L('Bid / Ask', 'Alış / Satış')],
  ] },
  { title: L('Trading and interview games', 'Trading ve mülakat oyunları'), keys: [
    ['mm-sim', L('Market-making simulator', 'Piyasa yapıcılık simülatörü')], ['mm-multi', L('Correlated instruments', 'Korelasyonlu enstrümanlar')], ['ci-market', L('Make me a market', 'Bana piyasa yap')],
    ['mock', L('Mock interview', 'Deneme mülakatı')], ['stage:futures', L('Multi-stage: futures', 'Çok aşamalı: vadeli')], ['stage:dice', L('Multi-stage: dice game', 'Çok aşamalı: zar oyunu')], ['stage:fx', L('Multi-stage: FX forward', 'Çok aşamalı: FX forward')],
  ] },
  { title: L('Trading Floor', 'Trading Masası'), keys: [['floor-reveal', L('Hidden-information market', 'Gizli bilgi piyasası')], ['floor-table', L('Card table vs bots', 'Botlara karşı kart masası')], ['floor-live', L('Live total market', 'Canlı toplam piyasası')], ['floor-match', L('Live product match', 'Canlı çarpım maçı')], ['floor-kelly', L('Kelly betting', 'Kelly bahisleri')], ['floor-nextcard', L('Next card', 'Sonraki kart')], ['floor-etf', L('ETF arbitrage', 'ETF arbitrajı')], ['floor-rank3', L('Rank three outcomes', 'Üç sonucu sırala')], ['floor-seq', L('Number sequences', 'Sayı dizileri')]] },
  { title: L('Drill screens', 'Alıştırma ekranları'), keys: [['quickmath', L('Quick Math drills', 'Zihinsel Matematik alıştırmaları')], ['prob', L('Probability drills', 'Olasılık alıştırmaları')], ['tm', L('Trading math tests', 'Trading matematik testleri')]] },
];

export const STRATEGY_GAME_NAME: Record<string, LT> = Object.fromEntries(STRATEGY_GROUPS.flatMap((g) => g.keys));
