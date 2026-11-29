/**
 * Optional per-game settings for the memory games. Every option defaults to "Auto (by level)"; a value
 * set here overrides that one parameter of the level table and keeps it fixed while the level moves.
 * Also: the slow automatic progression used between rounds.
 */
import { L, Lf } from '../../i18n/core';
import { memAt, type MemParams } from './levels20';

export type OptValue = number | string | boolean;
export interface OptDef {
  key: keyof MemParams;
  label: L;
  hint?: L;
  choices: { v: OptValue; label: L }[];
}
const nums = (xs: number[], unit?: (n: number) => L) => xs.map((n) => ({ v: n, label: unit ? unit(n) : Lf('{0}', '{0}', n) }));
const SEC = (n: number) => (n ? Lf('{0} s', '{0} sn', n) : L('none', 'yok'));
const DISTRACT: OptDef = { key: 'distractSec', label: L('Interference task before recall', 'Hatırlamadan önce çeldirici görev'), hint: L('Quick sums that keep you from rehearsing.', 'Tekrar yapmanızı engelleyen kısa işlemler.'), choices: nums([0, 10, 20, 30, 45, 60], SEC) };
const YESNO = (yes: L, no: L) => [{ v: true, label: yes }, { v: false, label: no }];

export const MEM_OPTIONS: Record<string, OptDef[]> = {
  'digit-span': [
    { key: 'n', label: L('Number of digits', 'Rakam sayısı'), choices: nums([4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 20, 24, 30, 40, 52]) },
    { key: 'chunk', label: L('Digits shown at once', 'Aynı anda gösterilen rakam'), choices: nums([1, 2, 3, 4]) },
    DISTRACT,
  ],
  'reverse-span': [
    { key: 'n', label: L('Number of digits', 'Rakam sayısı'), choices: nums([3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 18, 24]) },
    { key: 'order', label: L('Recall order', 'Hatırlama sırası'), choices: [
      { v: 'reverse', label: L('Reverse', 'Ters') }, { v: 'group-reverse', label: L('Groups of 3 reversed', '3’lü gruplar ters') }, { v: 'alternate', label: L('Alternating groups', 'Dönüşümlü gruplar') }, { v: 'forward', label: L('Forward', 'Düz') }] },
    DISTRACT,
  ],
  'audio-digits': [{ key: 'n', label: L('Number of digits', 'Rakam sayısı'), choices: nums([3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 18, 24]) }, DISTRACT],
  binary: [
    { key: 'n', label: L('Number of bits', 'Bit sayısı'), choices: nums([8, 12, 18, 24, 30, 36, 48, 60, 90, 120, 180, 240]) },
    { key: 'groupSize', label: L('Visual grouping', 'Görsel gruplama'), choices: [{ v: 0, label: L('none (raw)', 'yok (ham)') }, ...nums([3, 4, 6, 8])] },
    DISTRACT,
  ],
  symbols: [
    { key: 'n', label: L('Number of symbols', 'Sembol sayısı'), choices: nums([3, 4, 5, 6, 8, 10, 12, 16, 20, 24]) },
    { key: 'pool', label: L('Symbol pool (more = more look-alikes)', 'Sembol havuzu (fazlası = daha çok benzer)'), choices: nums([4, 6, 8, 12, 16, 20, 24]) },
  ],
  'words-free': [{ key: 'n', label: L('Number of words', 'Kelime sayısı'), choices: nums([5, 6, 8, 10, 12, 15, 20, 25, 30, 40]) }, DISTRACT],
  'words-ordered': [{ key: 'n', label: L('Number of words', 'Kelime sayısı'), choices: nums([4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40]) }, DISTRACT],
  'delayed-words': [{ key: 'n', label: L('Number of words', 'Kelime sayısı'), choices: nums([4, 5, 6, 8, 10, 12, 15, 20]) }, { ...DISTRACT, label: L('Delay before recall', 'Hatırlamadan önce gecikme'), choices: nums([10, 15, 30, 45, 60, 90], SEC) }],
  'names-faces': [{ key: 'n', label: L('Number of people', 'Kişi sayısı'), choices: nums([2, 3, 4, 5, 6, 8, 10, 12, 15, 20]) }],
  grid: [
    { key: 'gridSize', label: L('Grid size', 'Izgara boyutu'), choices: [3, 4, 5, 6, 7, 8, 9].map((n) => ({ v: n, label: Lf('{0}×{0}', '{0}×{0}', n) })) },
    { key: 'n', label: L('Lit cells', 'Yanan hücre'), hint: L('Capped at cells − 1 of the grid.', 'Izgara hücre sayısının 1 eksiğiyle sınırlı.'), choices: nums([3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30]) },
    { key: 'sequential', label: L('Presentation', 'Gösterim'), choices: YESNO(L('one cell at a time', 'tek tek'), L('all at once', 'hepsi birden')) },
    DISTRACT,
  ],
  cards: [{ key: 'n', label: L('Number of cards', 'Kart sayısı'), choices: nums([3, 4, 5, 6, 8, 10, 13, 16, 20, 26, 39, 52]) }, DISTRACT],
  'major-decode': [
    { key: 'n', label: L('Questions', 'Soru sayısı'), choices: nums([5, 8, 10, 15, 20, 30]) },
    { key: 'digitsPer', label: L('Digits per question', 'Soru başına rakam'), choices: nums([2, 4, 6, 8]) },
  ],
  'major-encode': [
    { key: 'n', label: L('Questions', 'Soru sayısı'), choices: nums([5, 8, 10, 15, 20, 30]) },
    { key: 'digitsPer', label: L('Digits per number', 'Sayı başına rakam'), choices: nums([2, 4, 6, 8]) },
  ],
  'formula-recall': [
    { key: 'n', label: L('Number of formulas', 'Formül sayısı'), choices: nums([4, 6, 8, 10, 15, 20]) },
    { key: 'similar', label: L('Wrong options', 'Yanlış seçenekler'), choices: YESNO(L('close variants (same family)', 'yakın varyantlar (aynı aile)'), L('other topics (easier)', 'başka konular (daha kolay)')) },
  ],
  orderbook: [
    { key: 'qtyDigits', label: L('Quantity digits', 'Adet basamak sayısı'), hint: L('Every size in the book has this many digits.', 'Defterdeki her miktar bu kadar basamaklı olur.'), choices: [{ v: 1, label: L('1 digit (1–9)', '1 basamak (1–9)') }, { v: 2, label: L('2 digits (10–99)', '2 basamak (10–99)') }, { v: 3, label: L('3 digits (100–999)', '3 basamak (100–999)') }, { v: 4, label: L('4 digits (1,000–9,999)', '4 basamak (1.000–9.999)') }] },
    { key: 'priceDigits', label: L('Price size', 'Fiyat büyüklüğü'), choices: [{ v: 2, label: L('2 digits (10–99)', '2 basamak (10–99)') }, { v: 3, label: L('3 digits (100–999)', '3 basamak (100–999)') }, { v: 4, label: L('4 digits (1,000–9,999)', '4 basamak (1.000–9.999)') }] },
    { key: 'depth', label: L('Levels per side', 'Taraf başına kademe'), choices: nums([1, 2, 3, 4, 5, 6, 8, 10]) },
    { key: 'irregular', label: L('Sizes', 'Miktarlar'), choices: YESNO(L('irregular (any number)', 'düzensiz (her sayı)'), L('round (steps of 5/25/250)', 'yuvarlak (5/25/250 adım)')) },
    { key: 'tick', label: L('Tick (price step)', 'Fiyat adımı'), choices: [1, 0.25, 0.1, 0.05, 0.01].map((n) => ({ v: n, label: Lf('{0}', '{0}', n) })) },
    { key: 'instruments', label: L('Instruments side by side', 'Yan yana enstrüman'), choices: nums([1, 2, 3]) },
    { key: 'snapshots', label: L('Two sequential snapshots', 'Art arda iki görüntü'), choices: YESNO(L('yes — find the changed level', 'evet — değişen kademeyi bul'), L('no', 'hayır')) },
    { key: 'qn', label: L('Questions after memorising', 'Ezberden sonra soru sayısı'), choices: nums([2, 3, 4, 6, 8, 10, 12]) },
    DISTRACT,
  ],
  watchlist: [
    { key: 'n', label: L('Number of tickers', 'Sembol sayısı'), choices: nums([2, 3, 4, 5, 6, 8, 10, 12]) },
    { key: 'priceDigits', label: L('Price size', 'Fiyat büyüklüğü'), choices: [{ v: 1, label: L('1 digit (1–9.99)', '1 basamak (1–9,99)') }, { v: 2, label: L('2 digits', '2 basamak') }, { v: 3, label: L('3 digits', '3 basamak') }, { v: 4, label: L('4 digits', '4 basamak') }] },
    DISTRACT,
  ],
};

export type MemCustom = Partial<Record<keyof MemParams, OptValue>>;

/** Level parameters with the user's fixed options applied (only keys this game offers). */
export function effectiveParams(game: string, level: number, custom: MemCustom = {}): MemParams {
  const base = { ...memAt(game, level).p };
  const allowed = new Set((MEM_OPTIONS[game] ?? []).map((o) => o.key));
  for (const [k, v] of Object.entries(custom)) {
    if (v === undefined || v === null || !allowed.has(k as keyof MemParams)) continue;
    (base as unknown as Record<string, OptValue>)[k] = v;
  }
  if (custom.distractSec === 0) base.distractSec = undefined;
  if (custom.groupSize === 0) base.groupSize = undefined;
  if (game === 'grid' && base.gridSize) base.n = Math.min(base.n, base.gridSize * base.gridSize - 1);
  if (game === 'orderbook') base.n = base.depth ?? base.n;
  return base;
}

/** True when the fixed options change something compared with the level table. */
export const hasCustom = (c: MemCustom = {}) => Object.values(c).some((v) => v !== undefined && v !== null);

/**
 * Slow automatic progression between rounds (no question asked): +1 level after 2 rounds in a row
 * ≥ 85 % at the current level, −1 after 2 rounds in a row < 50 %, otherwise stay.
 */
export function nextMemLevel(level: number, scoresAtLevel: number[]): { level: number; dir: 'up' | 'down' | 'stay' } {
  const last2 = scoresAtLevel.slice(-2);
  if (last2.length === 2 && last2.every((s) => s >= 0.85) && level < 20) return { level: level + 1, dir: 'up' };
  if (last2.length === 2 && last2.every((s) => s < 0.5) && level > 1) return { level: level - 1, dir: 'down' };
  return { level, dir: 'stay' };
}

/** What is new at `to` compared with `from` (level-table description lines that differ). */
export function levelDiff(game: string, from: number, to: number): L[] {
  const a = memAt(game, from).changes.map((x) => x.en);
  return memAt(game, to).changes.filter((x) => !a.includes(x.en));
}
