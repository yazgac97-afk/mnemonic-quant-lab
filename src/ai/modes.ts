/**
 * The assistant's modes (29 Dec 2026): one panel, one history; the AI coach's modes are chosen in the panel header.
 * "copilot" is the default page assistant; the others are the coach's teaching styles.
 */
import { L } from '../i18n/core';
import type { AiMode } from './client';

export const PANEL_MODES: { id: AiMode; name: L; desc: L }[] = [
  { id: 'copilot', name: L('Assistant', 'Asistan'), desc: L('Answers about the page you are on and the current module.', 'Bulunduğun sayfa ve modül hakkında cevap verir.') },
  { id: 'tutor', name: L('Tutor', 'Öğretmen'), desc: L('Explains concepts: intuition → formal → example.', 'Kavramları açıklar: sezgi → resmi → örnek.') },
  { id: 'socratic', name: L('Socratic', 'Sokratik'), desc: L('Guides with questions; no spoilers.', 'Sorularla yönlendirir; cevabı hemen vermez.') },
  { id: 'examiner', name: L('Examiner', 'Sınav görevlisi'), desc: L('Rigorous timed assessment, strict grading.', 'Titiz süreli değerlendirme, katı notlama.') },
  { id: 'memory', name: L('Memory coach', 'Hafıza koçu'), desc: L('Personal mnemonics from your routes and people.', 'Güzergâhlarınızdan ve insanlarınızdan kişisel hafıza teknikleri.') },
  { id: 'mentalmath', name: L('Mental math coach', 'Zihinsel matematik koçu'), desc: L('Fastest reliable technique for any calculation.', 'Her hesap için en hızlı güvenilir teknik.') },
  { id: 'interviewer', name: L('Trading interviewer', 'Trading mülakatçısı'), desc: L('Simulates a quant trading interview with follow-ups.', 'Takip sorularıyla kantitatif trading mülakatı simüle eder.') },
  { id: 'formula', name: L('Formula tutor', 'Formül öğretmeni'), desc: L('Explain, derive, rearrange, test formulas.', 'Formülleri açıklar, türetir, düzenler, test eder.') },
  { id: 'planner', name: L('Study planner', 'Çalışma planlayıcı'), desc: L('Daily/weekly routine from your data.', 'Verilerinizden günlük/haftalık rutin.') },
];

/** modes that need the learner's aggregated performance (no raw logs, no key) */
export const NEEDS_PERFORMANCE = new Set<AiMode>(['planner', 'examiner', 'interviewer']);

/** answer styles (were five separate chips): the request is phrased for the topic typed, or for the page */
export const STYLES: { id: string; label: L; ask: L }[] = [
  { id: 'rules', label: L('Rules', 'Kurallar'), ask: L('RULES — {t}: give me the rules and formulas, precisely, and when each one applies.', 'KURALLAR — {t}: kuralları ve formülleri net biçimde ver, hangisi ne zaman geçerli söyle.') },
  { id: 'shortcuts', label: L('Shortcuts', 'Kısayollar'), ask: L('SHORTCUTS — {t}: quick mental tricks and approximations I can use at the table, and when they are exact or only approximate.', 'KISAYOLLAR — {t}: masada kullanabileceğim hızlı akıl yolları ve yaklaşık hesaplar; hangisi kesin, hangisi yaklaşık söyle.') },
  { id: 'memory', label: L('Memory techniques', 'Hafıza teknikleri'), ask: L('MEMORY TECHNIQUES — {t}: how do I remember this for good? Use the app’s memory methods (image, story, contrast, chunking, pattern, rhyme, anchor, memory palace).', 'HAFIZA TEKNİKLERİ — {t}: bunu kalıcı olarak nasıl hatırlarım? Uygulamanın hafıza yöntemlerini kullan (imge, hikâye, karşıtlık, parçalama, örüntü, kafiye, çapa, hafıza sarayı).') },
  { id: 'examples', label: L('Examples', 'Örnekler'), ask: L('EXAMPLES — {t}: two or three worked examples, step by step, with the numbers.', 'ÖRNEKLER — {t}: iki-üç çözümlü örnek, adım adım ve sayılarıyla.') },
  { id: 'intuition', label: L('Intuition', 'Sezgi'), ask: L('INTUITION — {t}: why is it true? Explain the intuition in plain words with a picture or a tiny case I can count by hand, before any formula.', 'SEZGİ — {t}: bu neden doğru? Formülden önce, sade kelimelerle, bir resim ya da elle sayabileceğim küçük bir örnekle sezgisini anlat.') },
];

/** the first message about an exercise or lesson carries its material (same wording the tutor always used) */
export function withMaterial(label: string, material: string, question: string): string {
  return `Here is the material I am studying (${label}), with its verified worked solution where there is one.\n\n${material}\n\n---\nMy question: ${question}`;
}
