/**
 * Firm-specific mental-math tests, as their formats are REPORTED by preparation sites (Tradermath,
 * TradingInterview, EverythingQuant, QuantVault) and candidate reports. Firms do not publish these tests;
 * nothing here is official firm material, and real formats change between years, offices and roles.
 */
import { L, type L as LT } from '../../i18n/core';
import type { QKind } from './qtypes';
import type { TMTest } from './sims';

export interface Practice { id: string; name: LT; kinds: QKind[]; answer: 'typed' | 'mc'; diff?: 'easy' | 'medium' | 'hard' }
export interface Firm { id: string; name: string; tests: TMTest[]; practice: Practice[]; about: LT; sources: string[] }

const INT: QKind[] = ['int-add', 'int-sub', 'int-mul', 'int-div'];
const DEC: QKind[] = ['dec-add', 'dec-sub', 'dec-mul', 'dec-div'];
const FRAC: QKind[] = ['frac-add', 'frac-sub', 'frac-mul', 'frac-div', 'frac-of'];
const base = { autoSubmit: false, canSkip: true, skip: 0 } as const;

export const FIRMS: Firm[] = [
  {
    id: 'optiver', name: 'Optiver',
    about: L('The “80 in 8”: 80 mental-arithmetic questions in 8 minutes, no calculator. Reported as multiple choice with close options; picking an answer moves on, no skipping. Tradermath scores +1 / −2; other prep sites report +1 / −1 — both variants are here.', '“80’de 8”: 8 dakikada 80 zihinden aritmetik sorusu, hesap makinesi yok. Yakın seçenekli çoktan seçmeli olarak bildiriliyor; cevap seçince sonraki soruya geçilir, atlama yok. Tradermath +1 / −2 puanlıyor; diğer hazırlık siteleri +1 / −1 bildiriyor — iki sürüm de burada.'),
    sources: ['tradermath.org — Optiver Math Test (80 in 8)', 'quantvault.org — Optiver 80 in 8', 'everythingquant.com — Optiver 80 in 8'],
    tests: [
      { ...base, id: 'optiver-80in8', firm: 'optiver', name: L('Optiver Math Test — 80 in 8 (+1 / −2)', 'Optiver Math Test — 80’de 8 (+1 / −2)'), desc: L('80 multiple-choice questions, 8 minutes, no skip; integers, decimals and fractions.', '80 çoktan seçmeli soru, 8 dakika, atlama yok; tam sayı, ondalık ve kesir.'), questions: 80, seconds: 480, answer: 'mc', right: 1, wrong: -2, canSkip: false, kinds: [...INT, ...DEC, 'frac-add', 'frac-sub', 'frac-of', 'missing'], diff: 'medium',
        bands: [{ min: 65, label: L('Competitive', 'Rekabetçi') }, { min: 55, label: L('Strong', 'Güçlü') }, { min: 35, label: L('Developing', 'Gelişiyor') }, { min: -999, label: L('Keep practising', 'Çalışmaya devam') }] },
      { ...base, id: 'optiver-80in8-m1', firm: 'optiver', name: L('Optiver Math Test — 80 in 8 (+1 / −1)', 'Optiver Math Test — 80’de 8 (+1 / −1)'), desc: L('Same test with the +1 / −1 scoring reported by other prep sites.', 'Aynı test, diğer hazırlık sitelerinin bildirdiği +1 / −1 puanlamayla.'), questions: 80, seconds: 480, answer: 'mc', right: 1, wrong: -1, canSkip: false, kinds: [...INT, ...DEC, 'frac-add', 'frac-sub', 'frac-of', 'missing'], diff: 'medium',
        bands: [{ min: 65, label: L('Competitive', 'Rekabetçi') }, { min: 55, label: L('Strong', 'Güçlü') }, { min: 35, label: L('Developing', 'Gelişiyor') }, { min: -999, label: L('Keep practising', 'Çalışmaya devam') }] },
    ],
    practice: [
      { id: 'integers', name: L('Integers', 'Tam sayılar'), kinds: INT, answer: 'mc' },
      { id: 'decimals', name: L('Decimals', 'Ondalıklar'), kinds: DEC, answer: 'mc' },
      { id: 'fractions', name: L('Fractions', 'Kesirler'), kinds: ['frac-add', 'frac-sub', 'frac-mul', 'frac-of', 'missing'], answer: 'mc' },
    ],
  },
  {
    id: 'flow', name: 'Flow Traders',
    about: L('Math Test, the first stage: 60 questions in 6 minutes (current reports), from easy integers to decimals, fractions and percentages, ending with large multiplications in multiple choice; negative marking. Older reports describe 75 questions in 10 minutes (30 easy, 30 harder, 15 estimates with 3 options).', 'Math Test, ilk aşama: 6 dakikada 60 soru (güncel raporlar), kolay tam sayılardan ondalık, kesir ve yüzdeye, sonunda çoktan seçmeli büyük çarpımlar; eksi puanlı. Eski raporlar 10 dakikada 75 soru anlatıyor (30 kolay, 30 zor, 3 seçenekli 15 tahmin).'),
    sources: ['tradermath.org — Flow Traders Math Test', 'tradinginterview.com — The Flow Traders Math Test (60 questions, 6 minutes)', 'everythingquant.com — Flow Traders Math Test', 'glassdoor.com — Flow Traders interview reports (75 in 10, three sections)'],
    tests: [
      { ...base, id: 'flow-60in6', firm: 'flow', name: L('Flow Traders Math Test — 60 in 6', 'Flow Traders Math Test — 60’ta 6'), desc: L('Section 1: 30 integers (typed). Section 2: 15 decimals, fractions, percentages, two-digit decimal products (typed). Section 3: 15 large and chained multiplications (multiple choice). +1 / −1.', '1. bölüm: 30 tam sayı (yazılı). 2. bölüm: 15 ondalık, kesir, yüzde, iki basamaklı ondalık çarpım (yazılı). 3. bölüm: 15 büyük ve zincir çarpım (çoktan seçmeli). +1 / −1.'), questions: 60, seconds: 360, answer: 'typed', right: 1, wrong: -1,
        sections: [
          { from: 0, to: 30, kinds: INT, diff: 'easy', answer: 'typed' },
          { from: 30, to: 45, kinds: ['dec-add', 'dec-sub', 'dec-mul', 'frac-of', 'frac-dec', 'pct-of'], diff: 'medium', answer: 'typed' },
          { from: 45, to: 60, kinds: ['large', 'chain', 'dec-mul'], diff: 'hard', answer: 'mc' },
        ],
        bands: [{ min: 49, label: L('Excellent', 'Mükemmel') }, { min: 41, label: L('Strong', 'Güçlü') }, { min: 26, label: L('Developing', 'Gelişiyor') }, { min: -999, label: L('Keep practising', 'Çalışmaya devam') }],
        goal: { score: 55, note: L('Tradermath states a score of at least 55 is needed.', 'Tradermath en az 55 puan gerektiğini belirtiyor.') } },
      { ...base, id: 'flow-75in10', firm: 'flow', name: L('Flow Traders Math Test — classic 75 in 10', 'Flow Traders Math Test — klasik 75’te 10'), desc: L('Older reported format: 30 easy (e.g. 12 × 7), 30 harder (e.g. 88 × 0.0625), 15 estimates with options (e.g. 17455 × 0.13). +1 / −1.', 'Eski bildirilen format: 30 kolay (ör. 12 × 7), 30 zor (ör. 88 × 0.0625), seçenekli 15 tahmin (ör. 17455 × 0.13). +1 / −1.'), questions: 75, seconds: 600, answer: 'typed', right: 1, wrong: -1,
        sections: [
          { from: 0, to: 30, kinds: ['int-add', 'int-sub', 'int-mul', 'int-div'], diff: 'easy', answer: 'typed' },
          { from: 30, to: 60, kinds: ['dec-mul', 'dec-div', 'frac-of', 'pct-of', 'dec-add'], diff: 'hard', answer: 'typed' },
          { from: 60, to: 75, kinds: ['estimate'], diff: 'hard', answer: 'mc' },
        ] },
    ],
    practice: [
      { id: 'integers', name: L('Integer questions', 'Tam sayı soruları'), kinds: INT, answer: 'typed', diff: 'easy' },
      { id: 'decimals', name: L('Decimal questions', 'Ondalık soruları'), kinds: DEC, answer: 'typed' },
      { id: 'large', name: L('Large multiplications', 'Büyük çarpımlar'), kinds: ['large', 'chain'], answer: 'mc', diff: 'hard' },
      { id: 'fractions', name: L('Fractions', 'Kesirler'), kinds: ['frac-of', 'frac-dec', 'frac-add', 'frac-mul'], answer: 'typed' },
    ],
  },
  {
    id: 'akuna', name: 'Akuna Capital',
    about: L('Math Test: 80 questions in 8 minutes with typed answers (no options), followed by a separate sequences section in the real assessment. Arithmetic, large multiplication and division, decimals, fractions, percentages.', 'Math Test: 8 dakikada 80 soru, cevaplar yazılı (seçenek yok); gerçek değerlendirmede ardından ayrı bir dizi bölümü gelir. Aritmetik, büyük çarpma ve bölme, ondalık, kesir, yüzde.'),
    sources: ['tradinginterview.com — Akuna Capital Math Test (80 open questions, 8 minutes)', 'tradermath.org — Akuna Capital Math Test', 'everythingquant.com — Akuna Capital Math Test (+1 / −1)'],
    tests: [
      { ...base, id: 'akuna-80in8', firm: 'akuna', name: L('Akuna Capital Math Test — 80 in 8', 'Akuna Capital Math Test — 80’de 8'), desc: L('80 typed questions, 8 minutes, +1 / −1, skipping allowed.', '80 yazılı soru, 8 dakika, +1 / −1, atlanabilir.'), questions: 80, seconds: 480, answer: 'typed', right: 1, wrong: -1,
        kinds: ['int-mul', 'int-div', 'large', 'dec-mul', 'dec-div', 'frac-of', 'frac-add', 'pct-of', 'int-add', 'int-sub'], diff: 'medium',
        goal: { score: 60, note: L('Tradermath recommends scoring at least 60 consistently.', 'Tradermath tutarlı şekilde en az 60 puan almayı öneriyor.') } },
    ],
    practice: [
      { id: 'arith', name: L('Arithmetic', 'Aritmetik'), kinds: INT, answer: 'typed' },
      { id: 'division', name: L('Division', 'Bölme'), kinds: ['int-div', 'dec-div', 'large'], answer: 'typed' },
      { id: 'fractions', name: L('Fractions', 'Kesirler'), kinds: FRAC, answer: 'typed' },
    ],
  },
  {
    id: 'alloptions', name: 'All Options',
    about: L('Math Test: 80 multiple-choice questions in 8 minutes, one at a time with no skipping, +1 / −1. Integers, decimals and fractions.', 'Math Test: 8 dakikada 80 çoktan seçmeli soru, birer birer, atlama yok, +1 / −1. Tam sayı, ondalık ve kesir.'),
    sources: ['tradinginterview.com — All Options Math Test', 'tradermath.org — All Options Math Test', 'everythingquant.com — All Options Math Test'],
    tests: [
      { ...base, id: 'ao-80in8', firm: 'alloptions', name: L('All Options Math Test — 80 in 8', 'All Options Math Test — 80’de 8'), desc: L('80 multiple-choice, 8 minutes, no skip, +1 / −1.', '80 çoktan seçmeli, 8 dakika, atlama yok, +1 / −1.'), questions: 80, seconds: 480, answer: 'mc', right: 1, wrong: -1, canSkip: false, kinds: [...INT, ...DEC, 'frac-add', 'frac-sub', 'frac-mul', 'frac-of'], diff: 'medium' },
    ],
    practice: [
      { id: 'integers', name: L('Integers', 'Tam sayılar'), kinds: INT, answer: 'mc' },
      { id: 'decimals', name: L('Decimals', 'Ondalıklar'), kinds: DEC, answer: 'mc' },
      { id: 'fractions', name: L('Fractions', 'Kesirler'), kinds: FRAC, answer: 'mc' },
    ],
  },
  {
    id: 'maven', name: 'Maven Securities',
    about: L('Numerical Test: 50 questions in 5 minutes. Classic format: multiple choice on arithmetic, fractions, decimals, percentages, powers and largest/smallest value. New format (recent reports): 50 typed answers, mostly 4-digit addition and subtraction (some with simple decimals), plus two-digit multiplication, simple division, missing digits, relations and percentages.', 'Numerical Test: 5 dakikada 50 soru. Klasik format: aritmetik, kesir, ondalık, yüzde, kuvvet ve en büyük/en küçük değer üzerine çoktan seçmeli. Yeni format (son raporlar): 50 yazılı cevap, çoğu 4 basamaklı toplama ve çıkarma (bazıları basit ondalıklı), artı iki basamaklı çarpma, basit bölme, eksik rakam, oran ve yüzde.'),
    sources: ['tradermath.org — Maven Numerical Test (classic and new format)', 'everythingquant.com — Maven Securities Math Test (+1 / 0)', 'tradinginterview.com — Maven Securities Math Test'],
    tests: [
      { ...base, id: 'maven-classic', firm: 'maven', name: L('Maven Numerical Test — classic (multiple choice)', 'Maven Numerical Test — klasik (çoktan seçmeli)'), desc: L('50 multiple-choice, 5 minutes, +1 / 0.', '50 çoktan seçmeli, 5 dakika, +1 / 0.'), questions: 50, seconds: 300, answer: 'mc', right: 1, wrong: 0, kinds: [...INT, 'frac-add', 'frac-of', 'dec-mul', 'dec-div', 'pct-of', 'powers', 'compare'], diff: 'medium' },
      { ...base, id: 'maven-new', firm: 'maven', name: L('Maven Numerical Test — new format (typed)', 'Maven Numerical Test — yeni format (yazılı)'), desc: L('50 typed, 5 minutes, +1 / 0.', '50 yazılı, 5 dakika, +1 / 0.'), questions: 50, seconds: 300, answer: 'typed', right: 1, wrong: 0,
        sections: [{ from: 0, to: 50, kinds: ['dec-big', 'dec-big', 'dec-big', 'int-add', 'int-sub', 'int-mul', 'int-div', 'missing-digit', 'ratio', 'pct-of'], diff: 'medium', answer: 'typed' }] },
    ],
    practice: [
      { id: 'asm', name: L('Addition, subtraction, multiplication', 'Toplama, çıkarma, çarpma'), kinds: ['int-add', 'int-sub', 'int-mul', 'dec-big'], answer: 'mc' },
      { id: 'fdp', name: L('Fractions, decimals and percentages', 'Kesir, ondalık ve yüzde'), kinds: ['frac-of', 'frac-dec', 'dec-mul', 'pct-of', 'pct-chg'], answer: 'mc' },
      { id: 'powers', name: L('Powers, largest and smallest value', 'Kuvvetler, en büyük ve en küçük değer'), kinds: ['powers', 'compare'], answer: 'mc' },
    ],
  },
  {
    id: 'peak6', name: 'PEAK6',
    about: L('Timed mental-math round: about 30 questions in 4 minutes, read aloud, in clocks of 8 questions per minute; addition, subtraction, multiplication, division and percentages.', 'Süreli zihinden matematik turu: 4 dakikada ~30 soru, sesli okunur, dakikada 8 soruluk süreler halinde; toplama, çıkarma, çarpma, bölme ve yüzde.'),
    sources: ['tradermath.org — PEAK6 Math Test'],
    tests: [
      { ...base, id: 'peak6', firm: 'peak6', name: L('PEAK6 Math Test — 8 per minute, read aloud', 'PEAK6 Math Test — dakikada 8, sesli'), desc: L('Four 1-minute clocks of 8 questions (32 in all); unanswered questions of a clock are lost when it runs out.', 'Her biri 8 soruluk dört adet 1 dakikalık süre (toplam 32); süre dolunca o süredeki cevaplanmamış sorular kaybolur.'), questions: 32, seconds: 240, answer: 'typed', right: 1, wrong: 0, perClock: { questions: 8, seconds: 60 }, speak: true, kinds: ['int-add', 'int-sub', 'int-mul', 'int-div', 'pct-of'], diff: 'medium' },
    ],
    practice: [{ id: 'mixed', name: L('Mixed, read aloud', 'Karışık, sesli'), kinds: ['int-add', 'int-sub', 'int-mul', 'int-div', 'pct-of'], answer: 'typed' }],
  },
  {
    id: 'davinci', name: 'Da Vinci',
    about: L('Numerical Quiz: 20 questions in 12 minutes, multiple choice, no going back, no calculator, +1 / −1. Number-sense comparisons (which expression is larger), approximations and short probability questions.', 'Numerical Quiz: 12 dakikada 20 soru, çoktan seçmeli, geri dönüş yok, hesap makinesi yok, +1 / −1. Sayı sezgisi karşılaştırmaları (hangi ifade daha büyük), yaklaşık hesaplar ve kısa olasılık soruları.'),
    sources: ['tradermath.org — Da Vinci Numerical Quiz (20 questions, 12 minutes)', 'tradinginterview.com — Da Vinci Derivatives test (+1 / −1)', 'quantvault.org — Da Vinci online assessment'],
    tests: [
      { ...base, id: 'davinci-nq', firm: 'davinci', name: L('Da Vinci Numerical Quiz — 20 in 12', 'Da Vinci Numerical Quiz — 12 dakikada 20'), desc: L('20 multiple-choice, 12 minutes, +1 / −1.', '20 çoktan seçmeli, 12 dakika, +1 / −1.'), questions: 20, seconds: 720, answer: 'mc', right: 1, wrong: -1, kinds: ['compare', 'compare', 'estimate', 'prob-basic', 'prob-basic', 'dec-mul', 'frac-of', 'pct-of'], diff: 'medium' },
    ],
    practice: [
      { id: 'compare', name: L('Which is larger?', 'Hangisi büyük?'), kinds: ['compare'], answer: 'mc' },
      { id: 'prob', name: L('Quick probability', 'Hızlı olasılık'), kinds: ['prob-basic'], answer: 'mc' },
    ],
  },
  {
    id: 'sig', name: 'SIG (Susquehanna)',
    about: L('Online assessment (Quantitative Evaluation): about 17 questions in 60 minutes on probability, expected value, combinatorics and logic, precise numerical answers; a calculator, pen and paper are allowed. Some prep sites use a shorter 16–17 questions / 20 minutes format.', 'Online değerlendirme (Quantitative Evaluation): 60 dakikada ~17 soru; olasılık, beklenen değer, kombinatorik ve mantık; kesin sayısal cevaplar; hesap makinesi, kalem ve kâğıt serbest. Bazı hazırlık siteleri 20 dakikada 16–17 soruluk kısa format kullanıyor.'),
    sources: ['glassdoor.com — SIG interview reports (17 questions, 60 minutes, calculator)', 'tradinginterview.com — SIG internship and interview process', 'everythingquant.com — SIG Quantitative Evaluation (17 questions, 20 minutes)'],
    tests: [
      { ...base, id: 'sig-qe', firm: 'sig', name: L('SIG Quantitative Evaluation — 17 in 60', 'SIG Quantitative Evaluation — 60 dakikada 17'), desc: L('17 typed answers (fraction or decimal), 60 minutes, calculator allowed, +1 / 0.', '17 yazılı cevap (kesir veya ondalık), 60 dakika, hesap makinesi serbest, +1 / 0.'), questions: 17, seconds: 3600, answer: 'typed', right: 1, wrong: 0, calculator: true,
        gens: ['dice', 'cards', 'coins', 'bayes', 'urn', 'combinatorics', 'evGames', 'condDice', 'birthday', 'gamblersRuin', 'patternWait', 'diceVariance'], genLevel: 7 },
      { ...base, id: 'sig-qe-20', firm: 'sig', name: L('SIG Quantitative Evaluation — short 17 in 20', 'SIG Quantitative Evaluation — kısa, 20 dakikada 17'), desc: L('Faster variant used by some prep sites.', 'Bazı hazırlık sitelerinin kullandığı hızlı sürüm.'), questions: 17, seconds: 1200, answer: 'typed', right: 1, wrong: 0, calculator: true,
        gens: ['dice', 'cards', 'coins', 'bayes', 'urn', 'combinatorics', 'evGames'], genLevel: 5 },
    ],
    practice: [{ id: 'prob', name: L('Probability and expected value', 'Olasılık ve beklenen değer'), kinds: ['prob-basic'], answer: 'typed' }],
  },
  {
    id: 'blackedge', name: 'BlackEdge Capital',
    about: L('Two typed mental-math blocks (one detailed report, 2026): Test 1 with 15 problems in 7 minutes, then after a break Test 2 with 30 problems in 15 minutes. 4-digit addition and subtraction, multiplication, exact division, percentages and square roots.', 'İki yazılı zihinden matematik bloğu (2026 tarihli tek ayrıntılı rapor): Test 1 7 dakikada 15 problem, aradan sonra Test 2 15 dakikada 30 problem. 4 basamaklı toplama ve çıkarma, çarpma, tam bölme, yüzde ve karekök.'),
    sources: ['tradermath.org — BlackEdge Capital Mental Math Test 1 and 2', 'quantvault.org — BlackEdge online assessment'],
    tests: [
      { ...base, id: 'be-1', firm: 'blackedge', name: L('BlackEdge Mental Math Test 1 — 15 in 7', 'BlackEdge Mental Math Test 1 — 7 dakikada 15'), desc: L('15 typed, 7 minutes, +1 / 0.', '15 yazılı, 7 dakika, +1 / 0.'), questions: 15, seconds: 420, answer: 'typed', right: 1, wrong: 0, kinds: ['dec-big', 'int-add', 'int-sub', 'int-mul', 'int-div', 'pct-of', 'sqrt'], diff: 'medium' },
      { ...base, id: 'be-2', firm: 'blackedge', name: L('BlackEdge Mental Math Test 2 — 30 in 15', 'BlackEdge Mental Math Test 2 — 15 dakikada 30'), desc: L('30 typed, 15 minutes, +1 / 0.', '30 yazılı, 15 dakika, +1 / 0.'), questions: 30, seconds: 900, answer: 'typed', right: 1, wrong: 0, kinds: ['dec-big', 'int-mul', 'int-div', 'large', 'pct-of', 'sqrt', 'dec-mul'], diff: 'hard' },
    ],
    practice: [{ id: 'sqrt', name: L('Square roots and 4-digit sums', 'Karekökler ve 4 basamaklı toplamlar'), kinds: ['sqrt', 'dec-big'], answer: 'typed' }],
  },
  {
    id: 'eclipse', name: 'Eclipse Trading',
    about: L('Arithmetic round, the first stage of the online assessment: longer sums with decimals against the clock — 20 calculations on one 2-minute clock.', 'Aritmetik turu, online değerlendirmenin ilk aşaması: saate karşı ondalıklı uzun toplamlar — tek 2 dakikalık süreye 20 işlem.'),
    sources: ['tradermath.org — Eclipse Trading Arithmetic Test'],
    tests: [
      { ...base, id: 'eclipse-arith', firm: 'eclipse', name: L('Eclipse Arithmetic Test — 20 in 2 minutes', 'Eclipse Arithmetic Test — 2 dakikada 20'), desc: L('20 typed long sums, 2 minutes, +1 / 0.', '20 yazılı uzun toplam, 2 dakika, +1 / 0.'), questions: 20, seconds: 120, answer: 'typed', right: 1, wrong: 0, kinds: ['long-sum'], diff: 'medium' },
    ],
    practice: [{ id: 'sums', name: L('Long sums', 'Uzun toplamlar'), kinds: ['long-sum'], answer: 'typed' }],
  },
];

export const FIRM_TESTS: TMTest[] = FIRMS.flatMap((f) => f.tests);

/** Targeted practice run (Tradermath-style 2-minute drill; length adjustable). */
export function practiceTest(firm: Firm, p: Practice, seconds = 120): TMTest {
  return { id: `prac:${firm.id}:${p.id}:${seconds}`, firm: firm.id, name: L(`${firm.name} — ${p.name.en}`, `${firm.name} — ${p.name.tr}`), desc: L('As many as you can; answers are not shown during the run.', 'Olabildiğince çok; cevaplar koşu sırasında gösterilmez.'), questions: null, seconds, answer: p.answer, right: 1, wrong: 0, skip: 0, autoSubmit: p.answer === 'typed', canSkip: true, kinds: p.kinds, diff: p.diff ?? 'medium' };
}
