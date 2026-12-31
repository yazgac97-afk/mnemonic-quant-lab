/**
 * 29 Dec 2026: the words inside sheet formulas (\text{…}) in Turkish when the app is in Turkish. The formulas are
 * shared by both languages; only these labels change. Abbreviations (ATM, NAV, VWAP, P&L, SUDS, Brier, mod…) stay.
 */
const TR: Record<string, string> = {
  ' against': ' karşı', 'board cards': 'masa kartları', 'board': 'masa', 'cards': 'kart', 'chunks': 'parça', 'days': 'gün', 'dice': 'zar', 'digits': 'basamak',
  'fact': 'bilgi', 'highest ATM, near expiry': 'en yüksek ATM, vadeye yakın', 'hits': 'isabet', 'hole': 'el kartı', 'if acc': 'doğruluk', 'images': 'imge', 'image': 'imge',
  'in a row': 'arka arkaya', 'in ': ' içinde ', 'items': 'öğe', 'key ideas / chapter': 'ana fikir / bölüm', 'loci per room': 'oda başına lokus', 'loci': 'lokus', 'million': 'milyon',
  'of each': 'her birinden', 'of retention time': 'akılda tutma süresinin', 'of ': ' / ', 'or ': 'ya da ', 's / question': 'sn / soru', 'signals': 'sinyal', 'start': 'başlangıç',
  'week': 'hafta', 'with mirroring, names, open questions': 'aynalama, isim ve açık sorularla', 'with retrieval': 'geri çağırmayla', 'words': 'kelime',
  '1-day move': '1 günlük hareket', '2 dice': '2 zar', '4 of a kind': 'kare (4 eş)', 'FX move': 'kur hareketi', 'TWAP slice': 'TWAP dilimi',
  margin: 'marj', 'net odds': 'net oran', target: 'hedef',
  accuracy: 'doğruluk', acc: 'doğruluk', action: 'eylem', after: 'sonra', annual: 'yıllık', answered: 'cevaplanan', ask: 'satış', attempts: 'deneme', avoid: 'kaçın',
  baseline: 'başlangıç düzeyi', basis: 'baz', before: 'önce', behaviour: 'davranış', belief: 'inanç', bench: 'kıyas', bet: 'bahis', bid: 'alış', blackjack: 'blackjack', body: 'beden',
  'bull call: max': 'boğa call: en çok', 'bull call': 'boğa call', 'butterfly max': 'kelebek en çok', 'buy ': 'al ', calibration: 'kalibrasyon', call: 'call', 'cap after': 'sonraki tavan',
  'cap before': 'önceki tavan', 'cards left': 'kalan kart', card: 'kart', carry: 'taşıma', check: 'kontrol', cluster: 'küme', confidence: 'güven', congruent: 'uyumlu',
  consonants: 'ünsüzler', context: 'bağlam', contracts: 'kontrat', correct: 'doğru', cost: 'maliyet', daily: 'günlük', day: 'gün', debit: 'ödenen prim', decision: 'karar',
  'decks left': 'kalan deste', decode: 'çöz', desirable: 'istenen', die: 'zar', difficulty: 'zorluk', digit: 'basamak', double: 'çift', edge: 'avantaj', effective: 'efektif',
  eff: 'efektif', 'en prison': 'en prison', encode: 'kodla', end: 'bitiş', entry: 'giriş', estimate: 'tahmin', even: 'eşit', exec: 'icra', exit: 'çıkış',
  'expected amount bet': 'beklenen bahis tutarı', 'expected loss': 'beklenen kayıp', factor: 'çarpan', 'fair odds': 'adil oran', 'fair payout': 'adil ödeme', fair: 'adil',
  favourable: 'lehte', fear: 'korku', feedback: 'geri bildirim', 'fixed image for ': 'sabit imge: ', fix: 'sabitle', 'flips to HH': 'YY’ye kadar atış', 'flush draw': 'floş çekişi',
  fund: 'fon', gain: 'kazanç', gap: 'aralık', 'geo mean': 'geometrik ortalama', guess: 'tahmin', 'hand value': 'el değeri', hand: 'el', high: 'yüksek', 'hit by river': 'river’a kadar tutma',
  'hit rate': 'isabet oranı', 'hold ': 'tut ', impact: 'etki', impl: 'zımni', insurance: 'sigorta', ins: 'sigorta', interleave: 'karıştır', item: 'öğe', ladder: 'merdiven',
  'last week': 'geçen hafta', learn: 'öğren', level: 'seviye', listen: 'dinle', locus: 'lokus', 'long numbers': 'uzun sayılar', 'lose ': 'kaybet ', low: 'düşük',
  major: 'Major', market: 'piyasa', massing: 'yığma', 'match ': 'eşle ', mid: 'orta', minutes: 'dakika', monthly: 'aylık', multiplier: 'çarpan', net: 'net', new: 'yeni',
  'next step when SUDS': 'SUDS şu olunca sonraki adım', 'no low if': 'low yok, eğer', 'no match': 'eşleşme yok', 'not ': 'değil ', notional: 'nominal', old: 'eski', 'one card': 'tek kart',
  order: 'sıra', outs: 'out', overconfidence: 'aşırı güven', pace: 'tempo', pair: 'çift', palace: 'saray', pass: 'geç', payoff: 'getiri', payout: 'ödeme', pay: 'ödeme', peg: 'askı',
  picture: 'resim', 'pip value': 'pip değeri', place: 'yer', pockets: 'cep', 'point before ': 'şundan önce sayı: ', post: 'sonra', 'pot odds': 'pot oranı', pot: 'pot', pre: 'önce',
  price: 'fiyat', prop: 'prop', questions: 'soru', rapport: 'yakınlık', rate: 'oran', read: 'oku', recall: 'hatırlama', recognition: 'tanıma', replicate: 'kopyala', rest: 'dinlen',
  retention: 'akılda tutma', retrieve: 'geri çağır', retry: 'tekrar dene', 'reuse after': 'yeniden kullanım', roulette: 'rulet', route: 'güzergâh', ruin: 'iflas', runs: 'seri',
  'same birthday, ': 'aynı doğum günü, ', scene: 'sahne', scoop: 'scoop', score: 'puan', seen: 'görülen', 'sell ': 'sat ', 'set on flop': 'flop’ta set', shares: 'pay', share: 'pay',
  signal: 'sinyal', space: 'aralık', 'spacing gap': 'tekrar aralığı', spacing: 'aralıklı', span: 'kapasite', spread: 'makas', 'stated confidence': 'beyan edilen güven',
  'straddle BE': 'straddle başabaş', sum: 'toplam', talk: 'konuş', tens: 'onlar', 'this week': 'bu hafta', tie: 'beraberlik', time: 'süre', 'total bet': 'toplam bahis', total: 'toplam',
  tries: 'deneme', units: 'birim', walk: 'yürü', 'whole pot': 'tüm pot', word: 'kelime', wrong: 'yanlış', year: 'yıl', zeros: 'sıfır', zero: 'sıfır',
};
const TR_TRIM = new Map(Object.entries(TR).map(([k, v]) => [k.trim(), v.trim()]));

export function localTex(tex: string, lang: 'en' | 'tr'): string {
  if (lang !== 'tr') return tex;
  return tex.replace(/\\text\{([^{}]*)\}/g, (all, w: string) => {
    if (w in TR) return `\\text{${TR[w]}}`;
    const k = w.trim();
    const v = TR_TRIM.get(k);
    if (!v) return all;
    const lead = /^\s/.test(w) ? ' ' : '', trail = /\s$/.test(w) ? ' ' : '';
    return `\\text{${lead}${v}${trail}}`;
  });
}
