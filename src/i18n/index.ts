import { setGLang } from '../engines/gamble/lang';
import { useAppState } from '../core/store';
import { L, tx } from './core';
export * from './core';

export function useLang() {
  const lang = useAppState((s) => s.settings.lang);
  setGLang(lang); // gambling question text follows the reader's language (idempotent)
  return lang;
}

export function useT(): (v: L | string) => string {
  const lang = useLang();
  return (v) => tx(v, lang);
}

/** Common UI vocabulary. Module-specific copy lives next to its screen as L literals. */
export const UI = {
  appName: L('Mnemonic Quant Lab', 'Mnemonic Quant Lab'),
  start: L('Start', 'Başla'),
  stop: L('Stop', 'Durdur'),
  next: L('Next', 'Sonraki'),
  submit: L('Submit', 'Gönder'),
  check: L('Check', 'Kontrol et'),
  back: L('Back', 'Geri'),
  again: L('Again', 'Tekrar'),
  hard: L('Hard', 'Zor'),
  good: L('Good', 'İyi'),
  easy: L('Easy', 'Kolay'),
  correct: L('Correct', 'Doğru'),
  wrong: L('Incorrect', 'Yanlış'),
  answer: L('Answer', 'Cevap'),
  yourAnswer: L('Your answer', 'Cevabınız'),
  accuracy: L('Accuracy', 'Doğruluk'),
  median: L('Median time', 'Medyan süre'),
  score: L('Score', 'Skor'),
  level: L('Level', 'Seviye'),
  difficulty: L('Difficulty', 'Zorluk'),
  time: L('Time', 'Süre'),
  settings: L('Settings', 'Ayarlar'),
  save: L('Save', 'Kaydet'),
  delete: L('Delete', 'Sil'),
  add: L('Add', 'Ekle'),
  cancel: L('Cancel', 'İptal'),
  close: L('Close', 'Kapat'),
  search: L('Search', 'Ara'),
  noData: L('No data yet — complete a session to see statistics.', 'Henüz veri yok — istatistikleri görmek için bir oturum tamamlayın.'),
  seconds: L('s', 'sn'),
  exposure: L('Exposure', 'Gösterim süresi'),
  timed: L('Timed', 'Süreli'),
  untimed: L('Untimed', 'Süresiz'),
  results: L('Results', 'Sonuçlar'),
  playAgain: L('Play again', 'Tekrar oyna'),
  methods: L('Methods', 'Yöntemler'),
  fastest: L('Fastest mental method', 'En hızlı zihinsel yöntem'),
  alternative: L('Alternative', 'Alternatif'),
  simulated: L('SIMULATED DATA — not live market prices', 'SİMÜLE VERİ — canlı piyasa fiyatı değildir'),
  personalBest: L('Personal best', 'Kişisel rekor'),
  bookmark: L('Bookmark', 'Yer imi'),
  bookmarked: L('Bookmarked', 'Yer imlendi'),
};
