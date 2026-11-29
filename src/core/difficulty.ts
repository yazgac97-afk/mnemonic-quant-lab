/**
 * 20-level difficulty engine. Levels are internal training levels, not certifications or IQ classes.
 * Adaptive changes use a rolling window of comparable attempts at the current level only (hysteresis:
 * a new level starts a new window), so one lucky answer or one slip never moves the level.
 */
import { L, Lf } from '../i18n/core';

export const MAX_LEVEL = 20;
export const LEVEL_NAMES: L[] = [
  L('Introduction', 'Giriş'), L('Fundamentals', 'Temeller'), L('Beginner', 'Başlangıç'), L('Developing', 'Gelişen'),
  L('Elementary', 'Temel Düzey'), L('Lower Intermediate', 'Alt Orta'), L('Intermediate', 'Orta'), L('Intermediate Plus', 'Orta Üstü'),
  L('Upper Intermediate', 'İleri Orta'), L('Skilled', 'Yetkin'), L('Advanced', 'İleri'), L('Advanced Plus', 'İleri Artı'),
  L('Complex', 'Karmaşık'), L('Expert', 'Uzman'), L('Expert Plus', 'Uzman Artı'), L('Professional', 'Profesyonel'),
  L('Advanced Professional', 'İleri Profesyonel'), L('Elite', 'Seçkin'), L('Master', 'Usta'), L('Extreme Challenge', 'Uç Zorluk'),
];
export const BANDS: { lo: number; hi: number; name: L }[] = [
  { lo: 1, hi: 4, name: L('Foundation', 'Temel') },
  { lo: 5, hi: 8, name: L('Developing', 'Gelişim') },
  { lo: 9, hi: 12, name: L('Advanced', 'İleri') },
  { lo: 13, hi: 16, name: L('Expert', 'Uzman') },
  { lo: 17, hi: 20, name: L('Elite', 'Seçkin') },
];
export const clampLevel = (l: number) => Math.max(1, Math.min(MAX_LEVEL, Math.round(l) || 1));
export const bandOf = (l: number) => BANDS.find((b) => l >= b.lo && l <= b.hi) ?? BANDS[0];
export const levelLabel = (l: number): L => Lf('Level {0} — {1}', 'Seviye {0} — {1}', clampLevel(l), LEVEL_NAMES[clampLevel(l) - 1]);

export type DiffMode = 'manual' | 'adaptive' | 'progressive' | 'mixed';
export const DIFF_MODES: { id: DiffMode; name: L; desc: L }[] = [
  { id: 'manual', name: L('Manual', 'Manuel'), desc: L('You pick the level; it never changes on its own.', 'Seviyeyi siz seçersiniz; kendiliğinden değişmez.') },
  { id: 'adaptive', name: L('Adaptive', 'Uyarlanabilir'), desc: L('Moves up after sustained accuracy at good speed, down after repeated difficulty — never after one answer.', 'Hızlı ve sürekli doğrulukta yükselir, tekrarlanan zorlukta düşer — asla tek cevaptan sonra değil.') },
  { id: 'progressive', name: L('Progressive', 'Kademeli'), desc: L('Starts at your level and climbs one level after each block of 5 with ≥ 80% correct.', 'Seçtiğiniz seviyeden başlar; %80 ve üzeri doğrulukla geçen her 5 soruluk bloktan sonra bir seviye çıkar.') },
  { id: 'mixed', name: L('Mixed range', 'Karışık aralık'), desc: L('Each question comes from a random level inside the range you choose.', 'Her soru seçtiğiniz aralıktaki rastgele bir seviyeden gelir.') },
];

export interface GamePrefs {
  mode: DiffMode;
  level: number;
  range: [number, number];
  timed: boolean;
  feedback: 'immediate' | 'brief' | 'full' | 'after';
  /** Show the introduction: always / first time only / when mode or level band changes. */
  intro: 'always' | 'first' | 'changes';
  /** Tutorial completion is stored here, never as a training session. */
  tutorialDoneAt?: number;
  /** when the level last changed (manual or automatic) — adaptive windows only use attempts after it */
  levelSince?: number;
  lastIntroKey?: string;
  /** memory games: fixed per-game options (keys of MemParams); absent = automatic by level */
  custom?: Record<string, number | string | boolean>;
  /** automatic continuation and slow level progression between rounds (default on) */
  auto?: boolean;
}
export const defaultPrefs = (level = 1): GamePrefs => ({ mode: 'adaptive', level: clampLevel(level), range: [Math.max(1, level - 3), Math.min(20, level + 3)], timed: false, feedback: 'immediate', intro: 'changes' });

export interface AdaptivePolicy {
  /** comparable attempts needed at the current level before moving up */
  window: number;
  upAcc: number;
  /** attempts needed before moving down */
  downMin: number;
  downAcc: number;
  /** move up only if the median response time ≤ speed × target time (when a target exists) */
  speed: number;
}
export const DEFAULT_POLICY: AdaptivePolicy = { window: 10, upAcc: 0.9, downMin: 8, downAcc: 0.6, speed: 1.25 };

export interface Attempt { correct: boolean; ms: number; level: number; targetMs?: number }
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };

/**
 * attempts: chronological, comparable attempts (same game) since the last level change, at `level`.
 * Returns the next level and, when it changes, a reason built only from those attempts.
 */
export function adaptiveStep(attempts: Attempt[], level: number, p: AdaptivePolicy = DEFAULT_POLICY): { next: number; reason: L | null } {
  const at = attempts.filter((a) => a.level === level);
  const win = at.slice(-p.window);
  const acc = win.length ? win.filter((a) => a.correct).length / win.length : 0;
  const med = median(win.map((a) => a.ms));
  const target = median(win.map((a) => a.targetMs ?? NaN).filter(Number.isFinite));
  if (level < MAX_LEVEL && win.length >= p.window && acc >= p.upAcc && (!Number.isFinite(target) || med <= p.speed * target)) {
    return { next: level + 1, reason: Lf('Level {0} → {1}: {2}% correct over your last {3} attempts at this level, median {4} s.', 'Seviye {0} → {1}: bu seviyedeki son {3} denemenizde %{2} doğru, medyan {4} sn.', level, level + 1, Math.round(acc * 100), win.length, +(med / 1000).toFixed(1)) };
  }
  const recent = at.slice(-p.downMin);
  const racc = recent.length ? recent.filter((a) => a.correct).length / recent.length : 1;
  if (level > 1 && recent.length >= p.downMin && racc < p.downAcc) {
    return { next: level - 1, reason: Lf('Level {0} → {1}: {2}% correct over your last {3} attempts at this level — consolidating first.', 'Seviye {0} → {1}: bu seviyedeki son {3} denemenizde %{2} doğru — önce pekiştirme.', level, level - 1, Math.round(racc * 100), recent.length) };
  }
  return { next: level, reason: null };
}

/** Progressive mode: after each completed block of 5 at the current level with ≥ 80% correct, go up. */
export function progressiveStep(attempts: Attempt[], level: number): { next: number; reason: L | null } {
  const at = attempts.filter((a) => a.level === level);
  if (level < MAX_LEVEL && at.length >= 5 && at.length % 5 === 0) {
    const block = at.slice(-5), ok = block.filter((a) => a.correct).length;
    if (ok >= 4) return { next: level + 1, reason: Lf('Level {0} → {1}: {2}/5 in the last block.', 'Seviye {0} → {1}: son blokta {2}/5.', level, level + 1, ok) };
  }
  return { next: level, reason: null };
}

// ------------------------------------------------------------------ per-level analytics
export type LevelStatus = 'never' | 'attempted' | 'developing' | 'proficient' | 'high';
export const STATUS_INFO: Record<LevelStatus, { name: L; rule: L }> = {
  never: { name: L('Never attempted', 'Hiç denenmedi'), rule: L('No recorded attempt.', 'Kayıtlı deneme yok.') },
  attempted: { name: L('Attempted', 'Denendi'), rule: L('Fewer than 10 attempts — not enough to judge.', '10’dan az deneme — değerlendirmek için yetersiz.') },
  developing: { name: L('Developing', 'Gelişiyor'), rule: L('≥ 10 attempts, accuracy below 70%.', '≥ 10 deneme, doğruluk %70’in altında.') },
  proficient: { name: L('Proficient', 'Yetkin'), rule: L('≥ 10 attempts, accuracy 70–89%.', '≥ 10 deneme, doğruluk %70–89.') },
  high: { name: L('High demonstrated proficiency', 'Yüksek gösterilmiş yeterlilik'), rule: L('≥ 20 attempts and ≥ 90% accuracy.', '≥ 20 deneme ve ≥ %90 doğruluk.') },
};
export interface LevelRow { level: number; attempts: number; sessions: number; acc: number; medianMs: number; bestMs: number; last: number; status: LevelStatus }
export function levelMatrix(items: { correct: boolean; ms: number; difficulty: number; t: number; session: string }[]): LevelRow[] {
  return Array.from({ length: MAX_LEVEL }, (_, i) => {
    const lv = i + 1, xs = items.filter((x) => x.difficulty === lv);
    const acc = xs.length ? xs.filter((x) => x.correct).length / xs.length : NaN;
    const ok = xs.filter((x) => x.correct).map((x) => x.ms);
    const status: LevelStatus = !xs.length ? 'never' : xs.length < 10 ? 'attempted' : xs.length >= 20 && acc >= 0.9 ? 'high' : acc >= 0.7 ? 'proficient' : 'developing';
    return { level: lv, attempts: xs.length, sessions: new Set(xs.map((x) => x.session)).size, acc, medianMs: median(xs.map((x) => x.ms)), bestMs: ok.length ? Math.min(...ok) : NaN, last: xs.length ? Math.max(...xs.map((x) => x.t)) : NaN, status };
  });
}
