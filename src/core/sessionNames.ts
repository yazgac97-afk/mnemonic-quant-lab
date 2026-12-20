/** Human names for saved sessions (Results screen and done marks). Unknown keys fall back to a readable form of the key. */
import { L } from '../i18n/core';
import type { SessionRecord } from './store';

const FIXED: Record<string, L> = {
  retry: L('Mistake retry', 'Hata tekrarı'), weak: L('Weak-topic practice', 'Zayıf konu çalışması'), 'today:weak': L('Today · weak topics', 'Bugün · zayıf konular'),
  'today:retry': L('Today · mistake retry', 'Bugün · hata tekrarı'), probgym: L('Probability gym', 'Olasılık salonu'), practice: L('Practice', 'Alıştırma'),
  'mistakes:similar': L('Similar questions', 'Benzer sorular'), 'mistakes:retry': L('Mistake retry', 'Hata tekrarı'), 'lab-drill': L('Lab practice', 'Laboratuvar alıştırması'),
  drill: L('Practice', 'Alıştırma'), mixed: L('Mixed practice', 'Karışık alıştırma'), mix: L('Mixed practice', 'Karışık alıştırma'),
  'quick:mixed': L('Mixed practice', 'Karışık alıştırma'),
  'mix:trade-recall': L('Trade and memory', 'İşlem ve hafıza'),
  'preset:add100': L('Addition · 100 questions', 'Toplama · 100 soru'), 'preset:mul50': L('Multiplication', 'Çarpma'),
  'preset:fracpct': L('Fraction ↔ percent', 'Kesir ↔ yüzde'), 'preset:mixed40': L('Mixed', 'Karma'),
  'preset:add100:review': L('Addition · wrong and skipped', 'Toplama · yanlış ve atlananlar'), 'preset:mul50:review': L('Multiplication · wrong and skipped', 'Çarpma · yanlış ve atlananlar'),
  'digit-span': L('Digit Span', 'Rakam Dizisi'), 'reverse-span': L('Reverse Digit Span', 'Ters Rakam Dizisi'), binary: L('Binary Number Memory', 'İkili Sayı Hafızası'),
  'audio-digits': L('Auditory Recall', 'İşitsel Hatırlama'), 'words-free': L('Word List Recall', 'Kelime Listesi'), 'words-ordered': L('Ordered Word Recall', 'Sıralı Kelime'),
  'delayed-words': L('Delayed Recall', 'Gecikmeli Hatırlama'), 'names-faces': L('Names & Faces', 'İsimler ve Yüzler'), grid: L('Spatial Grid Memory', 'Mekânsal Izgara'),
  symbols: L('Symbol Recall', 'Sembol Hatırlama'), cards: L('Card Sequence Memory', 'Kart Dizisi'), 'major-decode': L('Major System Decoding', 'Major Sistemi Çözme'),
  'major-encode': L('Major System Encoding', 'Major Sistemi Kodlama'), 'formula-recall': L('Formula Reconstruction', 'Formül Yeniden Kurma'),
  orderbook: L('Order Book Snapshot', 'Emir Defteri Anlık Görüntüsü'), watchlist: L('Financial Data Recall', 'Finansal Veri Hatırlama'),
  'floor:reveal': L('Hidden-information market', 'Gizli bilgi piyasası'), 'floor:table': L('Card table vs bots', 'Botlara karşı kart masası'),
  'floor:live': L('Live total market', 'Canlı toplam piyasası'), 'floor:match': L('Live product match', 'Canlı çarpım maçı'), 'floor:kelly': L('Kelly betting', 'Kelly bahisleri'),
  'floor:nextcard': L('Next card: higher or lower', 'Sonraki kart: büyük mü küçük mü'), 'floor:etf': L('ETF creation / redemption', 'ETF yaratma / itfa'),
  'floor:rank3': L('Rank three outcomes', 'Üç sonucu sırala'), 'floor:seq': L('Number sequences', 'Sayı dizileri'),
  'mm-sim': L('Market-making simulator', 'Piyasa yapıcılık simülatörü'), 'ci-market': L('Confidence-interval market', 'Güven aralığı piyasası'),
  calibration: L('Calibration', 'Kalibrasyon'), holdem: L('Hold’em odds', 'Hold’em olasılıkları'), omaha: L('Omaha odds', 'Omaha olasılıkları'),
  'gamble:practice': L('Gambling practice', 'Kumar alıştırması'), 'gamble:test': L('Gambling test', 'Kumar testi'), 'gamble:retry': L('Mistake retry', 'Hata tekrarı'),
  'gamble:weak': L('Weakest topics', 'Zayıf konular'), 'gamble:bj-trainer': L('Blackjack basic-strategy trainer', 'Blackjack temel strateji simülatörü'),
  'gamble:poker-trainer': L('Poker odds trainer', 'Poker olasılık simülatörü'), 'gamble:topic': L('Topic practice', 'Konu alıştırması'),
  'optlab:practice': L('Option structures — practice', 'Opsiyon yapıları — alıştırma'), 'optlab:test': L('Option structures — test', 'Opsiyon yapıları — test'),
  'optlab:bookmix': L('Option structures — book mix', 'Opsiyon yapıları — kitap karışımı'), 'social:obs': L('Observation or interpretation', 'Gözlem mi yorum mu'),
  'estimation:timed': L('Estimation — timed', 'Tahmin — süreli'), 'estimation:which': L('Estimation — which shortcut', 'Tahmin — hangi kısayol'),
  'books:route-test': L('Memory route test', 'Hafıza rotası testi'), 'mybook:recall': L('My books — recall', 'Kitaplarım — hatırlama'), 'mybook:quiz': L('My books — quiz', 'Kitaplarım — test'),
};

const pretty = (k: string) => k.replace(/^[a-z]+:/, '').replace(/[-_:+]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/** Extra name sources a screen can register (course lessons, 20-level games…), kept out of this file to avoid heavy imports. */
const SOURCES: ((game: string) => L | undefined)[] = [];
export function registerSessionNames(f: (game: string) => L | undefined): void { SOURCES.push(f); }

export function sessionName(s: Pick<SessionRecord, 'game' | 'module'>): L {
  if (FIXED[s.game]) return FIXED[s.game];
  for (const f of SOURCES) { const n = f(s.game); if (n) return n; }
  const p = pretty(s.game);
  return L(p, p);
}
