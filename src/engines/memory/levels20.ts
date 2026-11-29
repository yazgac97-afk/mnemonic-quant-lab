/**
 * 20-level parameter tables for the 16 memory games. These tables drive stimulus generation AND the
 * level preview, so what you read before starting is what you get. Digit-span lengths follow the stated
 * extended-training targets (not clinical norms).
 */
import { L, Lf } from '../../i18n/core';

export type SeqOrder = 'forward' | 'reverse' | 'group-reverse' | 'alternate';
export interface MemParams {
  n: number;              // items (digits, words, cards, people, lit cells, quotes, pairs, questions…)
  exposure: number;       // seconds (per item when the game is per-item, else total)
  chunk?: number;         // digits per flash
  order?: SeqOrder;
  groupSize?: number;     // visual grouping (binary)
  distractSec?: number;   // interference task before recall
  gridSize?: number;
  sequential?: boolean;   // grid cells shown one at a time
  pool?: number;          // symbol pool size (similarity)
  depth?: number; tick?: number; irregular?: boolean; qn?: number; instruments?: number; snapshots?: boolean; // order book
  digitsPer?: number;     // Major
  similar?: boolean;      // formula distractors from the same family
  qtyDigits?: number;     // order book: digits of every size (user option)
  priceDigits?: number;   // order book / watchlist: integer digits of prices (user option)
}
const T = <K>(arr: K[], lv: number) => arr[Math.max(1, Math.min(20, lv)) - 1];
const D = (s: number | undefined): L[] => (s ? [Lf('{0}-second interference task before recall', 'Hatırlamadan önce {0} saniyelik çeldirici görev', s)] : []);
const ORDER_TXT: Record<SeqOrder, L> = {
  forward: L('Recall in the order shown', 'Gösterilen sırayla hatırla'),
  reverse: L('Recall in reverse order', 'Ters sırayla hatırla'),
  'group-reverse': L('Group reversal: groups of 3 in reverse order, digits inside each group forward', 'Grup ters çevirme: 3’lü gruplar ters sırada, grup içindeki rakamlar düz'),
  alternate: L('Alternating: group 1 forward, group 2 reversed, group 3 forward…', 'Dönüşümlü: 1. grup düz, 2. grup ters, 3. grup düz…'),
};
export const orderedTarget = (items: string[], order: SeqOrder = 'forward'): string[] => {
  if (order === 'forward') return items;
  if (order === 'reverse') return [...items].reverse();
  const g: string[][] = [];
  for (let i = 0; i < items.length; i += 3) g.push(items.slice(i, i + 3));
  if (order === 'group-reverse') return g.reverse().flat();
  return g.map((x, i) => (i % 2 ? [...x].reverse() : x)).flat();
};

type Row = { p: MemParams; changes: L[] };
const DIGITS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 44, 52];

export const MEM20: Record<string, { dims: L[]; at: (lv: number) => Row }> = {
  'digit-span': { dims: [L('Sequence length', 'Dizi uzunluğu'), L('Display speed and grouping', 'Gösterim hızı ve gruplama'), L('Interference', 'Çeldirici')],
    at: (lv) => { const n = T(DIGITS, lv), chunk = lv <= 10 ? 1 : lv <= 14 ? 2 : lv <= 17 ? 3 : 4, per = lv <= 5 ? 1 : lv <= 10 ? 0.9 : 0.8, ds = lv >= 17 ? 20 : lv >= 13 ? 10 : 0;
      return { p: { n, exposure: per, chunk, distractSec: ds || undefined }, changes: [Lf('{0} digits', '{0} rakam', n), chunk > 1 ? Lf('Shown {0} at a time, {1} s per digit', 'Her seferinde {0} tane, rakam başına {1} sn', chunk, per) : Lf('One digit at a time, {0} s each', 'Her seferinde bir rakam, {0} sn', per), ...D(ds), ...(lv >= 11 ? [L('A mnemonic system (Major, PAO) is recommended', 'Bir hafıza sistemi (Major, PAO) önerilir')] : [])] }; } },
  'reverse-span': { dims: [L('Sequence length', 'Dizi uzunluğu'), L('Recall order variant', 'Hatırlama sırası varyantı'), L('Interference', 'Çeldirici')],
    at: (lv) => { const n = T([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 14, 15, 15, 18, 18, 21, 24], lv), order: SeqOrder = lv >= 18 ? 'alternate' : lv >= 15 ? 'group-reverse' : 'reverse', ds = lv >= 12 ? (lv >= 16 ? 15 : 8) : 0;
      return { p: { n, exposure: lv <= 8 ? 1 : 0.85, order, distractSec: ds || undefined }, changes: [Lf('{0} digits', '{0} rakam', n), ORDER_TXT[order], ...D(ds)] }; } },
  'audio-digits': { dims: [L('Sequence length', 'Dizi uzunluğu'), L('Interference', 'Çeldirici')],
    at: (lv) => { const n = Math.min(24, 2 + lv), ds = lv >= 14 ? (lv >= 18 ? 20 : 10) : 0; return { p: { n, exposure: 1, distractSec: ds || undefined }, changes: [Lf('{0} spoken digits, one per second', 'Saniyede bir, {0} sesli rakam', n), ...D(ds)] }; } },
  binary: { dims: [L('Length', 'Uzunluk'), L('Visual grouping (help removed at high levels)', 'Görsel gruplama (yüksek seviyede yardım kalkar)'), L('Exposure', 'Gösterim süresi'), L('Interference', 'Çeldirici')],
    at: (lv) => { const n = T([8, 12, 16, 20, 24, 30, 36, 42, 48, 54, 60, 72, 84, 96, 108, 120, 150, 180, 210, 240], lv), gs = lv <= 8 ? 3 : lv <= 14 ? 6 : undefined, ex = n * (lv <= 10 ? 0.6 : lv <= 15 ? 0.5 : 0.4), ds = lv >= 16 ? 15 : 0;
      return { p: { n, exposure: ex, groupSize: gs, distractSec: ds || undefined }, changes: [Lf('{0} binary digits', '{0} ikili rakam', n), gs ? Lf('Shown in groups of {0}', '{0}’lü gruplar halinde', gs) : L('Raw sequence — chunk it yourself', 'Ham dizi — kendiniz gruplayın'), Lf('{0} s to memorise', 'Ezberlemek için {0} sn', Math.round(ex)), ...D(ds)] }; } },
  symbols: { dims: [L('Sequence length', 'Dizi uzunluğu'), L('Symbol pool size (visual similarity)', 'Sembol havuzu (görsel benzerlik)')],
    at: (lv) => { const n = Math.min(24, 2 + lv), pool = Math.min(24, 4 + lv); return { p: { n, exposure: n * (lv <= 10 ? 0.9 : 0.7), pool }, changes: [Lf('{0} symbols from a pool of {1}', '{1} sembollük havuzdan {0} sembol', n, pool), ...(lv >= 12 ? [L('Look-alike symbols appear together', 'Birbirine benzeyen semboller birlikte çıkar')] : [])] }; } },
  'words-free': { dims: [L('Number of words', 'Kelime sayısı'), L('Exposure', 'Gösterim süresi'), L('Interference', 'Çeldirici')],
    at: (lv) => { const n = 4 + 2 * lv, ds = lv >= 16 ? 30 : lv >= 11 ? 15 : 0; return { p: { n, exposure: n * (lv <= 10 ? 2 : 1.5), distractSec: ds || undefined }, changes: [Lf('{0} words, any order', '{0} kelime, sıra önemsiz', n), Lf('{0} s per word', 'Kelime başına {0} sn', lv <= 10 ? 2 : 1.5), ...D(ds)] }; } },
  'words-ordered': { dims: [L('Number of words', 'Kelime sayısı'), L('Exposure', 'Gösterim süresi'), L('Interference', 'Çeldirici')],
    at: (lv) => { const n = 2 + 2 * lv, ds = lv >= 12 ? (lv >= 17 ? 30 : 15) : 0; return { p: { n, exposure: n * (lv <= 10 ? 2.5 : 2), distractSec: ds || undefined }, changes: [Lf('{0} words in exact order', 'Tam sırasıyla {0} kelime', n), ...D(ds)] }; } },
  'delayed-words': { dims: [L('Number of words', 'Kelime sayısı'), L('Delay length', 'Gecikme süresi')],
    at: (lv) => { const n = 3 + lv, ds = lv <= 5 ? 15 : lv <= 12 ? 30 : lv <= 16 ? 45 : 60; return { p: { n, exposure: n * 2, distractSec: ds }, changes: [Lf('{0} words', '{0} kelime', n), ...D(ds)] }; } },
  'names-faces': { dims: [L('Number of people', 'Kişi sayısı'), L('Exposure per person', 'Kişi başına gösterim')],
    at: (lv) => { const n = Math.min(20, 1 + lv), per = lv <= 10 ? 6 : lv <= 19 ? 4 : 3; return { p: { n, exposure: n * per }, changes: [Lf('{0} people (name + role)', '{0} kişi (isim + unvan)', n), Lf('{0} s per person', 'Kişi başına {0} sn', per)] }; } },
  grid: { dims: [L('Grid size', 'Izgara boyutu'), L('Lit cells', 'Yanan hücreler'), L('Presentation (all at once / one by one)', 'Gösterim (hepsi birden / tek tek)'), L('Interference', 'Çeldirici')],
    at: (lv) => { const size = T([3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9], lv), n = T([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16, 17, 19, 20, 22, 24, 26, 28], lv), seq = lv >= 14, ds = lv >= 17 ? 10 : 0;
      return { p: { n, exposure: seq ? n * 0.7 : 2 + n * 0.25, gridSize: size, sequential: seq, distractSec: ds || undefined }, changes: [Lf('{0}×{0} grid, {1} lit cells', '{0}×{0} ızgara, {1} yanan hücre', size, n), seq ? L('Cells light up one by one', 'Hücreler tek tek yanar') : L('All cells shown together', 'Tüm hücreler birlikte gösterilir'), ...D(ds)] }; } },
  cards: { dims: [L('Number of cards', 'Kart sayısı'), L('Exposure', 'Gösterim süresi'), L('Interference', 'Çeldirici')],
    at: (lv) => { const n = T([2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 52], lv), ds = lv >= 15 ? 15 : 0; return { p: { n, exposure: n * (lv <= 10 ? 3 : 2), distractSec: ds || undefined }, changes: [Lf('{0} cards in order', 'Sırasıyla {0} kart', n), ...(n === 52 ? [L('A full deck', 'Tam deste')] : []), ...D(ds)] }; } },
  'major-decode': { dims: [L('Digits per word group', 'Kelime grubu başına rakam'), L('Number of questions', 'Soru sayısı')], at: (lv) => { const d = lv <= 5 ? 2 : lv <= 10 ? 4 : lv <= 15 ? 6 : 8; return { p: { n: 4 + lv, exposure: 0, digitsPer: d }, changes: [Lf('{0} questions, {1} digits each (word → number)', '{0} soru, her biri {1} rakam (kelime → sayı)', 4 + lv, d)] }; } },
  'major-encode': { dims: [L('Digits per number', 'Sayı başına rakam'), L('Number of questions', 'Soru sayısı')], at: (lv) => { const d = lv <= 5 ? 2 : lv <= 10 ? 4 : lv <= 15 ? 6 : 8; return { p: { n: 4 + lv, exposure: 0, digitsPer: d }, changes: [Lf('{0} numbers of {1} digits → words', '{1} basamaklı {0} sayı → kelime', 4 + lv, d)] }; } },
  'formula-recall': { dims: [L('Number of formulas', 'Formül sayısı'), L('Distractor similarity', 'Çeldirici benzerliği')], at: (lv) => { const n = 3 + lv, sim = lv >= 6; return { p: { n, exposure: 0, similar: sim }, changes: [Lf('{0} formulas', '{0} formül', n), sim ? L('Distractors from the same family (sign, exponent or term changes)', 'Aynı aileden çeldiriciler (işaret, üs veya terim değişiklikleri)') : L('Distractors from other topics', 'Başka konulardan çeldiriciler')] }; } },
  orderbook: { dims: [L('Instruments and sequential snapshots', 'Enstrüman sayısı ve sıralı görüntüler'), L('Levels per side', 'Taraf başına kademe'), L('Price precision and similarity', 'Fiyat hassasiyeti ve benzerliği'), L('Irregular sizes', 'Düzensiz miktarlar'), L('Calculated fields', 'Hesaplanan alanlar'), L('Recall delay', 'Hatırlama gecikmesi')],
    at: (lv) => { const depth = T([1, 2, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 8, 8, 9, 9, 10], lv), tick = lv <= 8 ? 0.25 : lv <= 12 ? 0.05 : 0.01, irr = lv >= 9, qn = Math.min(12, 2 + Math.ceil(lv / 2)), ds = lv >= 17 ? (lv >= 19 ? 20 : 10) : 0, ex = Math.max(6, 18 - lv * 0.5) + depth * 2;
      const inst = lv >= 19 ? 3 : lv >= 13 ? 2 : 1, snaps = lv >= 17;
      return { p: { n: depth, exposure: ex * inst * (snaps ? 1.5 : 1), depth, tick, irregular: irr, qn, distractSec: ds || undefined, instruments: inst, snapshots: snaps }, changes: [...(inst > 1 ? [Lf('{0} instruments side by side', 'Yan yana {0} enstrüman', inst)] : []), ...(snaps ? [L('Two sequential snapshots of the first book: spot which bid level changed and its new size', 'İlk defterin art arda iki görüntüsü: hangi alış kademesinin değiştiğini ve yeni miktarını bulun')] : []), Lf('{0} level(s) per side', 'Taraf başına {0} kademe', depth), Lf('Tick {0}', 'Adım {0}', tick), ...(irr ? [L('Irregular sizes', 'Düzensiz miktarlar')] : [L('Round sizes', 'Yuvarlak miktarlar')]), Lf('{0} questions{1}', '{0} soru{1}', qn, lv >= 9 ? L(' incl. spread, mid and depth', ' (makas, orta ve derinlik dahil)') : L(' (prices and sizes)', ' (fiyat ve miktar)')), ...D(ds)] }; } },
  watchlist: { dims: [L('Number of quotes', 'Kotasyon sayısı'), L('Exposure', 'Gösterim süresi'), L('Interference', 'Çeldirici')],
    at: (lv) => { const n = 2 + Math.ceil(lv / 2), per = +(4.2 - lv * 0.06).toFixed(2), ds = lv >= 14 ? 15 : 0; return { p: { n, exposure: +(n * per).toFixed(1), distractSec: ds || undefined }, changes: [Lf('{0} tickers with last price and % change', 'Son fiyat ve % değişimli {0} sembol', n), Lf('{0} s per ticker', 'Sembol başına {0} sn', per), ...D(ds)] }; } },
};
export const memAt = (game: string, lv: number): Row => (MEM20[game] ?? MEM20['digit-span']).at(Math.max(1, Math.min(20, lv)));
