/** Where the four books agree, differ or conflict. Each position is what that book says (see the chapter in brackets);
 *  the verdict and note are ours. A book that does not address a topic has no entry. */
import { L } from '../../i18n/core';
import type { BookId } from './types';

export type Relation = 'agree' | 'differ' | 'conflict';
export interface ComparePosition { book: BookId; ch: string; md: L }
export interface CompareTopic { id: string; topic: L; relation: Relation; positions: ComparePosition[]; note: L }

type P = [string, string];
const pos = (book: BookId, ch: string, en: string, tr: string): ComparePosition => ({ book, ch, md: L(en, tr) });
const topic = (id: string, t: P, relation: Relation, positions: ComparePosition[], note: P): CompareTopic => ({ id, topic: L(t[0], t[1]), relation, positions, note: L(note[0], note[1]) });

export const COMPARE: CompareTopic[] = [
  topic('repetition', ['Is review needed after a memory technique?', 'Bir hafıza tekniğinden sonra tekrar gerekli mi?'], 'conflict', [
    pos('smile', 'smi-01', 'No repetition needed after the story.', 'Hikâyeden sonra tekrara gerek yok.'),
    pos('horsley', 'hor-16', 'Methods give medium-term memory; review on a schedule makes it permanent.', 'Yöntemler orta vadeli hafıza verir; takvimli tekrar kalıcı yapar.'),
    pos('oakley', 'oak-03', 'Spaced repetition over days beats one evening (research).', 'Günlere yayılmış tekrar tek akşamı yener (araştırma).'),
    pos('mis', 'mis-02', 'Repeated, spaced retrieval interrupts forgetting (research).', 'Tekrarlı, aralıklı geri çağırma unutmayı keser (araştırma).'),
  ], ['Three books against one, two of them with research. Walk your routes again over the following days.', 'Üç kitap bire karşı, ikisi araştırmayla. Güzergâhlarını sonraki günlerde yeniden yürü.']),
  topic('intervals', ['How far apart should reviews be?', 'Tekrarlar ne kadar aralıklı olmalı?'], 'differ', [
    pos('horsley', 'hor-16', '~10 min (backwards), 1 h, 1 d, 3 d, 7 d, 14 d, 21 d, 28 d, 2 mo, 3 mo.', '~10 dk (geriye), 1 sa, 1 g, 3 g, 7 g, 14 g, 21 g, 28 g, 2 ay, 3 ay.'),
    pos('oakley', 'oak-11', 'Same day and before sleep, then mornings and evenings for a few days, then growing gaps (Anki).', 'Aynı gün ve uyumadan önce, sonra birkaç gün sabah ve akşam, sonra büyüyen aralıklar (Anki).'),
    pos('mis', 'mis-08', 'Names within minutes; text within a day, then days to a week, then monthly; some forgetting each time.', 'İsimler dakikalar içinde; metin bir gün içinde, sonra günler–bir hafta, sonra aylık; her seferinde biraz unutma.'),
  ], ['All agree the gaps should grow; the exact numbers differ. This app’s cards use 1, 3, 7, 16, 35 days.', 'Hepsi aralıkların büyümesi gerektiğinde hemfikir; kesin rakamlar farklı. Bu uygulamanın kartları 1, 3, 7, 16, 35 gün kullanır.']),
  topic('retrieval', ['Rereading vs testing yourself', 'Tekrar okuma vs kendini sınama'], 'agree', [
    pos('oakley', 'oak-04', 'Recall beats rereading and concept mapping.', 'Hatırlamak, tekrar okumayı ve kavram haritalamayı yener.'),
    pos('mis', 'mis-01', 'Rereading is among the least productive strategies; quizzing is far stronger.', 'Tekrar okuma en az verimli stratejiler arasında; sınamak çok daha güçlü.'),
    pos('horsley', 'hor-16', 'Recite from memory when you review, rather than rereading.', 'Tekrar ederken yeniden okumak yerine hafızadan söyle.'),
    pos('smile', 'smi-07', 'Ends with self-test questions on the routes.', 'Güzergâhlar üzerine kendini sınama sorularıyla biter.'),
  ], ['Unanimous in practice: close the book and recall.', 'Uygulamada oy birliği: kitabı kapat ve hatırla.']),
  topic('palace-role', ['What is a memory palace for?', 'Hafıza sarayı ne içindir?'], 'differ', [
    pos('smile', 'smi-02', 'The main way to learn anything you want.', 'İstediğin her şeyi öğrenmenin ana yolu.'),
    pos('horsley', 'hor-14', 'Universal: lists, verbatim text, talks, study of any subject.', 'Evrensel: listeler, kelimesi kelimesine metin, konuşmalar, her konunun çalışılması.'),
    pos('oakley', 'oak-10', 'Powerful, but memorise material you understand; a trick is not knowledge.', 'Güçlü ama anladığın malzemeyi ezberle; bir hile bilgi değildir.'),
    pos('mis', 'mis-07', 'Organises what you already understand for retrieval; not a substitute for learning concepts.', 'Zaten anladığını geri çağırmak için düzenler; kavram öğrenmenin yerine geçmez.'),
  ], ['Use palaces to hold and cue material you have first understood.', 'Sarayları önce anladığın malzemeyi tutmak ve çağırmak için kullan.']),
  topic('interleaving', ['Mixing problem types', 'Problem türlerini karıştırmak'], 'agree', [
    pos('oakley', 'oak-04', 'Interleave rather than overlearn one type in a session.', 'Bir seansta tek türü aşırı öğrenmek yerine karıştır.'),
    pos('mis', 'mis-03', 'Interleaving feels worse but wins on delayed tests (research).', 'Karıştırmak daha kötü hissettirir ama gecikmeli testlerde kazanır (araştırma).'),
  ], ['Horsley and Smile do not discuss it. Oakley notes that interleaving different subjects (not types) is not yet researched.', 'Horsley ve Smile bundan söz etmiyor. Oakley, farklı derslerin (türlerin değil) karıştırılmasının henüz araştırılmadığını belirtir.']),
  topic('working-memory', ['How much can you hold in mind?', 'Aklında ne kadar tutabilirsin?'], 'differ', [
    pos('horsley', 'hor-12', 'About 7 digits forwards, 4–5 backwards (untrained).', 'İleri yaklaşık 7 rakam, geri 4–5 (eğitimsiz).'),
    pos('oakley', 'oak-03', 'About four chunks (Cowan); the older figure was seven.', 'Yaklaşık dört parça (Cowan); eski rakam yediydi.'),
    pos('mis', 'mis-07', 'About seven digits — why phone numbers were seven digits.', 'Yaklaşık yedi rakam — telefon numaralarının yedi haneli olmasının nedeni.'),
  ], ['Reconcilable: about seven digits can be held because digits get grouped; the core capacity is about four chunks.', 'Uzlaştırılabilir: rakamlar gruplandığı için yaklaşık yedi rakam tutulabilir; temel kapasite yaklaşık dört parçadır.']),
  topic('intelligences', ['Multiple intelligences', 'Çoklu zekâlar'], 'conflict', [
    pos('horsley', 'hor-07', 'Uses Buzan’s ten intelligences and the idea that IQ tests measure only the “head” ones.', 'Buzan’ın on zekâsını ve IQ testlerinin yalnızca “baş” zekâlarını ölçtüğü fikrini kullanır.'),
    pos('mis', 'mis-06', 'Gardner’s model lacks empirical validation; Sternberg’s three-part model has research behind it.', 'Gardner’ın modeli deneysel olarak doğrulanmamış; Sternberg’in üçlü modelinin arkasında araştırma var.'),
  ], ['Treat Horsley’s list as practice material for the body method, not as science.', 'Horsley’in listesini beden yöntemi için alıştırma malzemesi olarak gör, bilim olarak değil.']),
  topic('brain-training', ['Can training raise raw capacity?', 'Antrenman ham kapasiteyi artırabilir mi?'], 'differ', [
    pos('mis', 'mis-07', 'The key 2008 working-memory training study failed to replicate.', 'Önemli 2008 çalışma belleği antrenmanı çalışması tekrarlanamadı.'),
    pos('oakley', 'oak-12', 'Mentions research suggesting backward digit-span practice may expand working memory.', 'Geriye rakam aralığı pratiğinin çalışma belleğini genişletebileceğini öne süren araştırmayı anar.'),
  ], ['Evidence for transfer from such training is weak; skills improve in what you practise.', 'Bu tür antrenmandan aktarım kanıtı zayıf; beceriler çalıştığın alanda gelişir.']),
  topic('habits', ['How long does a new habit take?', 'Yeni bir alışkanlık ne kadar sürer?'], 'differ', [
    pos('horsley', 'hor-15', 'Mentions “21 days” but says it took him longer.', '“21 gün”ü anar ama kendisinde daha uzun sürdüğünü söyler.'),
    pos('oakley', 'oak-09', 'About three months; avoid drastic changes.', 'Yaklaşık üç ay; sert değişikliklerden kaçın.'),
  ], ['Plan in months, not weeks.', 'Haftalarla değil, aylarla planla.']),
  topic('pegs', ['Rhyming peg words', 'Kafiyeli çivi kelimeleri'], 'differ', [
    pos('horsley', 'hor-08', '1 bun, 2 shoe, 3 tree, 4 door, 5 hive, 6 sticks, 7 heaven, 8 gate, 9 vine, 10 hen.', '1 bun, 2 shoe, 3 tree, 4 door, 5 hive, 6 sticks, 7 heaven, 8 gate, 9 vine, 10 hen.'),
    pos('mis', 'mis-07', '1 bun, 2 shoe, 3 tree, 4 store, 5 hive, 6 tricks, 7 heaven, 8 gate, 9 twine, 10 pen; 11–20 with “penny-”.', '1 bun, 2 shoe, 3 tree, 4 store, 5 hive, 6 tricks, 7 heaven, 8 gate, 9 twine, 10 pen; 11–20 “penny-” ile.'),
  ], ['Either works; pick one list and never mix them.', 'İkisi de olur; bir listeyi seç ve asla karıştırma.']),
  topic('knowledge-limit', ['Is there a limit to what you can store?', 'Depolayabileceğinin bir sınırı var mı?'], 'agree', [
    pos('smile', 'smi-08', 'Holmes was wrong: more knowledge gives more hooks.', 'Holmes yanılıyordu: daha çok bilgi daha çok kanca verir.'),
    pos('horsley', 'hor-09', 'You won’t run out of places.', 'Yer bitmez.'),
    pos('mis', 'mis-01', 'With elaboration there is no known limit.', 'Zenginleştirmeyle bilinen bir sınır yok.'),
    pos('oakley', 'oak-03', 'Long-term memory is a vast warehouse.', 'Uzun süreli bellek devasa bir depodur.'),
  ], ['Storage is not the bottleneck; retrieval cues are.', 'Darboğaz depolama değil, geri çağırma ipuçlarıdır.']),
  topic('errors', ['Mistakes and failure', 'Hatalar ve başarısızlık'], 'agree', [
    pos('horsley', 'hor-03', 'No failure, only feedback.', 'Başarısızlık yok, geri bildirim var.'),
    pos('oakley', 'oak-18', 'Everyone has a failure rate; mistakes are progress.', 'Herkesin bir hata oranı var; hatalar ilerlemedir.'),
    pos('mis', 'mis-04', 'Errors corrected with feedback are not learned; errorless learning is a myth.', 'Geri bildirimle düzeltilen hatalar öğrenilmez; hatasız öğrenme bir efsanedir.'),
  ], ['Try, get it wrong, get feedback — it is part of learning.', 'Dene, yanıl, geri bildirim al — öğrenmenin parçası.']),
  topic('mindset', ['Beliefs about your ability', 'Yeteneğine dair inançlar'], 'agree', [
    pos('horsley', 'hor-03', 'Limiting beliefs are self-fulfilling; change them in four steps.', 'Sınırlayıcı inançlar kendini gerçekleştirir; dört adımda değiştir.'),
    pos('mis', 'mis-07', 'Growth mindset changes effort and results (Dweck, research).', 'Gelişim zihniyeti çabayı ve sonuçları değiştirir (Dweck, araştırma).'),
    pos('oakley', 'oak-09', 'Passion often follows competence.', 'Tutku çoğu zaman yeterliliği izler.'),
  ], ['Same message from experience (Horsley) and research (Make It Stick).', 'Aynı mesaj deneyimden (Horsley) ve araştırmadan (Make It Stick).']),
  topic('multitasking', ['Multitasking', 'Çoklu görev'], 'agree', [
    pos('horsley', 'hor-04', 'It is task switching; quotes figures on slower work and more mistakes.', 'Görev değiştirmektir; daha yavaş iş ve daha çok hata rakamları aktarır.'),
    pos('oakley', 'oak-06', 'Lowers memory and transfer; multitaskers get lower grades (research).', 'Hafızayı ve aktarımı düşürür; çoklu görev yapanların notları düşük (araştırma).'),
  ], ['Single-task while learning.', 'Öğrenirken tek işe odaklan.']),
  topic('sleep', ['Sleep and consolidation', 'Uyku ve pekiştirme'], 'agree', [
    pos('oakley', 'oak-03', 'Sleep clears toxins and strengthens memories; no all-nighters (research).', 'Uyku toksinleri temizler, anıları güçlendirir; sabahlama yok (araştırma).'),
    pos('mis', 'mis-03', 'Consolidation takes hours to days; at least a day between sessions helps.', 'Pekiştirme saatlerden günlere sürer; seanslar arası en az bir gün yardım eder.'),
    pos('horsley', 'hor-16', 'The first 72 hours consolidate a journey.', 'İlk 72 saat bir yolculuğu pekiştirir.'),
  ], ['Sleep between sessions is part of the method.', 'Seanslar arasında uyku yöntemin parçasıdır.']),
  topic('imagery', ['Images beat words', 'İmgeler kelimeleri yener'], 'agree', [
    pos('horsley', 'hor-05', 'SEE: senses, exaggeration, energise.', 'SEE: duyular, abartı, enerji.'),
    pos('smile', 'smi-02', 'Crazy, colourful, vivid images along a route.', 'Güzergâh boyunca çılgın, renkli, canlı imgeler.'),
    pos('oakley', 'oak-10', 'Memorable visual images; visual-spatial memory is supersized.', 'Akılda kalıcı görsel imgeler; görsel-mekânsal hafıza çok güçlüdür.'),
    pos('mis', 'mis-07', 'Pictures are remembered more easily than words (Paivio).', 'Resimler kelimelerden daha kolay hatırlanır (Paivio).'),
  ], ['All four agree; Make It Stick cites the research.', 'Dördü de hemfikir; Make It Stick araştırmayı aktarır.']),
  topic('styles', ['Learning styles', 'Öğrenme stilleri'], 'differ', [
    pos('mis', 'mis-06', 'No good evidence that matching instruction to a style helps.', 'Öğretimi bir stile uydurmanın yardım ettiğine dair iyi kanıt yok.'),
    pos('oakley', 'oak-02', '“Left-brain / right-brain people” is a myth.', '“Sol beyinli / sağ beyinli insan” bir efsanedir.'),
  ], ['Use all channels for everyone; match the method to the content.', 'Herkes için tüm kanalları kullan; yöntemi içeriğe uydur.']),
];
