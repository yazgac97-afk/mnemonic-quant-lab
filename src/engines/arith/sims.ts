/**
 * Test formats. Firm-style formats are as reported by preparation sites and candidate reports
 * (not official firm material); each carries a short note on where the format comes from.
 */
import { L, type L as LT } from '../../i18n/core';
import { FIRM_TESTS, FIRMS, practiceTest } from './firms';
import { ALL_KINDS, MODE_KINDS, genTM, type Diff, type QKind, type TMQ } from './qtypes';
import { genClassic, genArith, parseSpec, type ArithQ } from './tests';
import { Fraction } from '../../core/fraction';
import { Rng } from '../../core/rng';
import { buildQuestion } from '../registry';

export interface Section { from: number; to: number; kinds: QKind[]; diff: Diff; answer?: 'typed' | 'mc'; gens?: string[]; level?: number }
export interface TMTest {
  id: string;
  name: LT;
  desc: LT;
  source?: LT;
  /** null = unlimited (sprint) */
  questions: number | null;
  seconds: number;
  answer: 'typed' | 'mc';
  right: number; wrong: number; skip: number;
  /** sprint style: answer accepted the moment it is typed correctly */
  autoSubmit: boolean;
  canSkip: boolean;
  sections?: Section[];
  kinds?: QKind[];
  diff?: Diff;
  /** clocks of N questions (e.g. 8 questions per 60 s) */
  perClock?: { questions: number; seconds: number };
  speak?: boolean;
  bands?: { min: number; label: LT }[];
  /** sprint content: 'classic' or digit-format spec ids */
  sprint?: 'classic' | string[];
  /** questions from the app's probability / maths generators (registry ids) instead of the arithmetic bank */
  gens?: string[];
  genLevel?: number;
  firm?: string;
  calculator?: boolean;
  /** recommended net score to aim for (as stated by a prep site) */
  goal?: { score: number; note: LT };
}

export const TM_TESTS: TMTest[] = [
  {
    id: 'sprint-classic', name: L('Speed sprint (classic settings)', 'Hız sprinti (klasik ayarlar)'),
    desc: L('As many as you can in the time: + and − with numbers 2–100, × and ÷ up to 12 × 100. The answer is accepted the moment you type it correctly.', 'Süre içinde olabildiğince çok: 2–100 arası sayılarla + ve −, 12 × 100’e kadar × ve ÷. Doğru yazdığınız anda cevap kabul edilir.'),
    source: L('Format of the widely used Zetamac arithmetic game defaults (120 s; 30–600 s selectable).', 'Yaygın kullanılan Zetamac aritmetik oyununun varsayılan ayarları (120 sn; 30–600 sn seçilebilir).'),
    questions: null, seconds: 120, answer: 'typed', right: 1, wrong: 0, skip: 0, autoSubmit: true, canSkip: false, sprint: 'classic',
  },
  ...(['easy', 'medium', 'hard'] as Diff[]).map((d): TMTest => ({
    id: `mode-${d}`,
    name: d === 'easy' ? L('Easy mode — round numbers', 'Kolay mod — yuvarlak sayılar') : d === 'medium' ? L('Medium mode — non-round numbers', 'Orta mod — yuvarlak olmayan sayılar') : L('Hard mode — fractions and missing numbers', 'Zor mod — kesirler ve eksik sayılar'),
    desc: L('Typed answers for 5 minutes; build up length to train focus.', '5 dakika yazılı cevap; odak için süreyi kademeli uzatın.'),
    source: L('Difficulty ladder as described by TradingInterview (easy: round numbers; medium: non-round; hard: fractions and fill-the-gaps).', 'TradingInterview’ün tarif ettiği zorluk basamakları (kolay: yuvarlak sayılar; orta: yuvarlak olmayan; zor: kesirler ve boşluk doldurma).'),
    questions: null, seconds: 300, answer: 'typed', right: 1, wrong: 0, skip: 0, autoSubmit: true, canSkip: true, kinds: MODE_KINDS[d], diff: d,
  })),
];

export interface Custom { kinds: QKind[]; diff: Diff; answer: 'typed' | 'mc'; seconds: number; questions: number | null; negative: boolean; auto: boolean }
export function customTest(c: Custom): TMTest {
  return {
    id: `custom:${c.diff}:${c.answer}:${c.seconds}:${c.questions ?? 0}:${c.negative ? 1 : 0}:${c.auto ? 1 : 0}:${c.kinds.join('+')}`,
    name: L('Custom test', 'Özel test'), desc: L('Your own mix.', 'Kendi karışımınız.'),
    questions: c.questions, seconds: c.seconds, answer: c.answer, right: 1, wrong: c.negative ? -1 : 0, skip: 0, autoSubmit: c.auto && c.answer === 'typed', canSkip: true, kinds: c.kinds.length ? c.kinds : ALL_KINDS, diff: c.diff,
  };
}

/** Sprint for digit formats (e.g. ["mul2.2"]) — same mechanics as the classic sprint. */
export function formatSprint(specIds: string[], seconds = 120): TMTest {
  return { id: `fmt:${specIds.join('+')}:${seconds}`, name: L('Digit-format sprint', 'Basamak formatı sprinti'), desc: L('', ''), questions: null, seconds, answer: 'typed', right: 1, wrong: 0, skip: 0, autoSubmit: true, canSkip: false, sprint: specIds };
}

export function testFromId(id: string): TMTest | null {
  const base = [...TM_TESTS, ...FIRM_TESTS].find((t) => t.id === id.split('@')[0]);
  if (base) { const sec = +(id.split('@')[1] ?? 0); return sec ? { ...base, id, seconds: sec } : base; }
  if (id.startsWith('prac:')) {
    const [, f, p, sec] = id.split(':');
    const firm = FIRMS.find((x) => x.id === f); const pr = firm?.practice.find((x) => x.id === p);
    return firm && pr ? practiceTest(firm, pr, +sec || 120) : null;
  }
  if (id.startsWith('fmt:')) { const [, specs, sec] = id.split(':'); return formatSprint(specs.split('+'), +sec || 120); }
  if (id.startsWith('custom:')) {
    const [, diff, answer, sec, qn, neg, auto, kinds] = id.split(':');
    return customTest({ diff: diff as Diff, answer: answer as 'typed' | 'mc', seconds: +sec, questions: +qn || null, negative: neg === '1', auto: auto === '1', kinds: (kinds ?? '').split('+').filter(Boolean) as QKind[] });
  }
  return null;
}

const arithToTM = (a: ArithQ): TMQ => ({ kind: a.op === 'add' ? 'int-add' : a.op === 'sub' ? 'int-sub' : a.op === 'mul' ? 'int-mul' : 'int-div', diff: 'medium', text: a.text, answer: new Fraction(BigInt(a.answer)), display: String(a.answer) });

/** Question i of a test run (deterministic from the run seed). */
export type RunQ = TMQ & { spec?: string; gen?: string; gseed?: number; glevel?: number };
export function questionAt(test: TMTest, seed: number, i: number): RunQ {
  const s = (seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0;
  if (test.sprint) {
    const rng = new Rng(s);
    if (test.sprint === 'classic') { const a = genClassic(rng); return { ...arithToTM(a), spec: a.spec }; }
    const spec = parseSpec(rng.pick(test.sprint))!;
    const a = genArith(rng, spec);
    return { ...arithToTM(a), spec: a.spec };
  }
  const sec = test.sections?.find((x) => i >= x.from && i < x.to);
  const rng = new Rng(s);
  const gens = sec?.gens ?? test.gens;
  if (gens?.length) {
    const gen = rng.pick(gens), gseed = rng.int(1, 2 ** 31 - 1), glevel = sec?.level ?? test.genLevel ?? 5;
    const mq = buildQuestion(gen, gseed, glevel);
    return { gen, gseed, glevel, kind: 'prob-basic', diff: 'medium', text: mq.prompt.en, prompt: mq.prompt, answer: mq.exact ?? Fraction.parse(String(mq.value))!, display: mq.exact ? mq.exact.toString() : String(mq.value), mq };
  }
  const mc = (sec?.answer ?? test.answer) === 'mc';
  const kinds = (sec?.kinds ?? test.kinds ?? ALL_KINDS).filter((k) => mc || (k !== 'estimate' && k !== 'compare'));
  return genTM(rng.pick(kinds), sec?.diff ?? test.diff ?? 'medium', rng.int(1, 2 ** 31 - 1));
}

/** Answer format of question i (sections may switch, e.g. a final multiple-choice section). */
export const answerAt = (test: TMTest, i: number): 'typed' | 'mc' => test.sections?.find((x) => i >= x.from && i < x.to)?.answer ?? test.answer;

export const netScore = (t: TMTest, right: number, wrong: number, skipped: number) => right * t.right + wrong * t.wrong + skipped * t.skip;
export const bandOf = (t: TMTest, score: number) => t.bands?.find((b) => score >= b.min)?.label;
