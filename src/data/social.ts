/**
 * Social intelligence and fear/resilience content (phase 8). App-written teaching examples, not quotations from any book.
 * Concept descriptions are general educational summaries of widely used frameworks (cognitive-behavioural therapy's
 * cognitive distortions, graded exposure, acceptance-based skills); they are labelled as such in the UI and are not treatment.
 */
import { L, type L as Lt } from '../i18n/core';

/** Observation (what anyone present could see or hear) vs interpretation (a guess about inner states or motives). */
export const OBS_ITEMS: { s: Lt; obs: boolean; why: Lt }[] = [
  { s: L('She crossed her arms.', 'Kollarını kavuşturdu.'), obs: true, why: L('Anyone could see it. Why she did it (cold, comfort, habit, disagreement) is a separate question.', 'Herkes görebilir. Neden yaptığı (üşüme, rahatlık, alışkanlık, katılmama) ayrı bir sorudur.') },
  { s: L('She is defensive.', 'Savunmaya geçti.'), obs: false, why: L('An inner state inferred from behaviour; it needs context and more than one cue.', 'Davranıştan çıkarılan bir iç durum; bağlam ve birden fazla işaret gerekir.') },
  { s: L('He looked at me three times during the talk.', 'Konuşma sırasında bana üç kez baktı.'), obs: true, why: L('Countable and checkable.', 'Sayılabilir ve kontrol edilebilir.') },
  { s: L('He is attracted to me.', 'Benden hoşlanıyor.'), obs: false, why: L('A conclusion about motive. Eye contact has many causes (interest in the topic, politeness, checking reactions).', 'Güdüye dair bir sonuç. Göz temasının birçok nedeni olabilir (konuya ilgi, nezaket, tepki kontrolü).') },
  { s: L('Her answers got shorter after I asked about work.', 'İşi sorduktan sonra cevapları kısaldı.'), obs: true, why: L('A change you noticed, tied to a moment — useful data.', 'Bir ana bağlı, fark ettiğin bir değişim — işe yarar veri.') },
  { s: L('She is bored of me.', 'Benden sıkıldı.'), obs: false, why: L('One of several explanations (tired, the topic is sensitive, busy). Test it: change topic and see.', 'Birkaç açıklamadan biri (yorgun, konu hassas, meşgul). Sına: konuyu değiştir ve bak.') },
  { s: L('He laughed before I finished the joke.', 'Esprimi bitirmeden güldü.'), obs: true, why: L('A timed event that anyone could notice.', 'Herkesin fark edebileceği zamanlı bir olay.') },
  { s: L('He is nervous.', 'Gergin.'), obs: false, why: L('Inferred. Fidgeting can also mean energy, caffeine or habit.', 'Çıkarım. Kıpırdanma enerji, kafein ya da alışkanlık da olabilir.') },
  { s: L('She turned her feet toward the door.', 'Ayaklarını kapıya çevirdi.'), obs: true, why: L('Observable. Whether it signals wanting to leave depends on the rest of the picture.', 'Gözlenebilir. Gitmek istediğinin işareti olup olmadığı tablonun geri kalanına bağlı.') },
  { s: L('She wants to leave.', 'Gitmek istiyor.'), obs: false, why: L('A guess about intention — ask, or watch for clusters of cues and what happens next.', 'Niyete dair bir tahmin — sor ya da işaret kümelerine ve sonra ne olduğuna bak.') },
  { s: L('He spoke more quietly when his manager walked in.', 'Müdürü girince daha sessiz konuştu.'), obs: true, why: L('A change linked to a context change.', 'Bağlam değişimine bağlı bir değişim.') },
  { s: L('He is afraid of his manager.', 'Müdüründen korkuyor.'), obs: false, why: L('Possible, but respect, discretion or confidentiality fit too.', 'Mümkün, ama saygı, ölçülülük ya da gizlilik de uyar.') },
  { s: L('She asked me two follow-up questions.', 'Bana iki takip sorusu sordu.'), obs: true, why: L('Countable behaviour, often a better sign of engagement than any single gesture.', 'Sayılabilir davranış; çoğu zaman tek bir jestten daha iyi bir ilgi işaretidir.') },
  { s: L('She likes my idea.', 'Fikrimi beğendi.'), obs: false, why: L('Follow-up questions may also mean doubt. Ask what she thinks.', 'Takip soruları şüphe de olabilir. Ne düşündüğünü sor.') },
];

export const SCENARIOS: { id: string; title: Lt; setup: Lt }[] = [
  { id: 'cafe', title: L('Opening at a café', 'Kafede açılış'), setup: L('You are in a quiet café. The person at the next table is reading a book you have read. They glance up and briefly meet your eye. What do you say, if anything?', 'Sakin bir kafedesin. Yan masadaki kişi senin de okuduğun bir kitabı okuyor. Başını kaldırıp kısa bir an göz göze geliyorsunuz. Bir şey söyler misin, ne söylersin?') },
  { id: 'meeting', title: L('Disagreeing in a meeting', 'Toplantıda itiraz'), setup: L('A senior colleague presents a plan with a pricing error that would cost the desk money. Others are nodding. How do you raise it?', 'Kıdemli bir meslektaş, masaya para kaybettirecek bir fiyatlama hatası içeren bir plan sunuyor. Diğerleri onaylıyor. Bunu nasıl dile getirirsin?') },
  { id: 'awkward', title: L('An awkward silence', 'Garip bir sessizlik'), setup: L('At a dinner, your joke falls flat and the table goes quiet. What do you do in the next ten seconds?', 'Bir yemekte esprin tutmuyor ve masa sessizleşiyor. Sonraki on saniyede ne yaparsın?') },
  { id: 'rejection', title: L('A polite no', 'Kibar bir hayır'), setup: L('You invited someone for coffee. They reply: “Thanks, but I’m seeing someone.” How do you answer?', 'Birini kahveye davet ettin. Cevap: “Teşekkürler ama biriyle görüşüyorum.” Nasıl cevap verirsin?') },
  { id: 'boundary', title: L('Saying no to extra work', 'Ek işe hayır demek'), setup: L('Late on Friday a client asks for a full analysis by Monday morning, outside the agreed scope. How do you reply?', 'Cuma akşamı bir müşteri, anlaşılan kapsam dışında, pazartesi sabahına kadar tam bir analiz istiyor. Nasıl cevap verirsin?') },
  { id: 'story', title: L('Tell a short story', 'Kısa bir hikâye anlat'), setup: L('Someone asks, “What was the strangest trade you ever saw?” Answer in under a minute with a beginning, a turn and an end.', 'Biri soruyor: “Gördüğün en tuhaf işlem neydi?” Bir dakikadan kısa sürede, bir başlangıç, bir dönüm noktası ve bir sonla cevap ver.') },
];
export const RUBRIC = ['clarity', 'timing', 'naturalness', 'confidence', 'empathy', 'humour', 'context', 'boundaries'];

export const SOCIAL_CONCEPTS: { term: Lt; def: Lt }[] = [
  { term: L('Observation vs interpretation', 'Gözlem ve yorum'), def: L('Separate what was seen or heard from the story you tell about it; keep several stories open.', 'Görülen ya da duyulanı, ona dair anlattığın hikâyeden ayır; birkaç hikâyeyi açık tut.') },
  { term: L('Clusters and baselines', 'Kümeler ve taban çizgisi'), def: L('A single cue means little; a change from someone’s usual behaviour, together with other cues, means more.', 'Tek bir işaret az şey söyler; birinin olağan davranışından bir sapma, başka işaretlerle birlikte daha çok şey söyler.') },
  { term: L('Context', 'Bağlam'), def: L('The same gesture reads differently in a cold room, a job interview or among friends.', 'Aynı jest soğuk bir odada, iş görüşmesinde ya da arkadaşlar arasında farklı okunur.') },
  { term: L('Active listening', 'Aktif dinleme'), def: L('Reflect back the content and the feeling, ask an open follow-up, and check that you understood.', 'İçeriği ve duyguyu geri yansıt, açık bir takip sorusu sor ve anladığını teyit et.') },
  { term: L('Reciprocity', 'Karşılıklılık'), def: L('Interest shows in what the other person adds: questions back, longer answers, offers to meet again.', 'İlgi karşı tarafın kattığında görünür: geri sorulan sorular, uzayan cevaplar, tekrar görüşme teklifleri.') },
  { term: L('Assertiveness', 'Kendini ortaya koyma'), def: L('State your view or need clearly and respectfully, without attacking and without shrinking.', 'Görüşünü ya da ihtiyacını saldırmadan ve küçülmeden, açık ve saygılı biçimde söyle.') },
  { term: L('Boundaries', 'Sınırlar'), def: L('A “no” is information, not an opening to negotiate. Accept it gracefully.', 'Bir “hayır” bilgidir, pazarlık için bir açılış değil. Zarafetle kabul et.') },
  { term: L('Calibration', 'Kalibrasyon'), def: L('Adjust your energy and directness to the other person’s responses as they happen.', 'Enerjini ve doğrudanlığını karşı tarafın anlık tepkilerine göre ayarla.') },
];

export const DISTORTIONS: { id: string; name: Lt; def: Lt }[] = [
  { id: 'catastrophizing', name: L('Catastrophising', 'Felaketleştirme'), def: L('Jumping to the worst possible outcome and treating it as likely.', 'En kötü sonuca atlayıp onu olası saymak.') },
  { id: 'mindreading', name: L('Mind reading', 'Zihin okuma'), def: L('Assuming you know what others think, usually negatively.', 'Başkalarının ne düşündüğünü, genelde olumsuz biçimde, bildiğini varsaymak.') },
  { id: 'fortune', name: L('Fortune telling', 'Falcılık'), def: L('Predicting the future as if it were fact.', 'Geleceği olgu gibi tahmin etmek.') },
  { id: 'allnothing', name: L('All-or-nothing thinking', 'Ya hep ya hiç düşüncesi'), def: L('Seeing things in two categories with nothing in between.', 'Her şeyi aradaki tonlar olmadan iki kategoride görmek.') },
  { id: 'overgeneral', name: L('Overgeneralisation', 'Aşırı genelleme'), def: L('One event becomes “always” or “never”.', 'Tek bir olay “hep” ya da “asla” olur.') },
  { id: 'should', name: L('“Should” statements', '“-meli/-malı” cümleleri'), def: L('Rigid rules about how you or others must behave.', 'Senin ya da başkalarının nasıl davranması gerektiğine dair katı kurallar.') },
  { id: 'labeling', name: L('Labelling', 'Etiketleme'), def: L('Turning one mistake into an identity (“I’m a loser”).', 'Tek bir hatayı kimliğe çevirmek (“Ben bir ezigim”).') },
  { id: 'discount', name: L('Discounting the positive', 'Olumluyu yok sayma'), def: L('Dismissing good outcomes as luck or as not counting.', 'İyi sonuçları şans ya da sayılmaz diye geçiştirmek.') },
  { id: 'emotional', name: L('Emotional reasoning', 'Duygusal akıl yürütme'), def: L('Taking a feeling as proof (“I feel stupid, so I am”).', 'Bir duyguyu kanıt saymak (“Aptal hissediyorum, demek ki aptalım”).') },
  { id: 'personal', name: L('Personalisation', 'Kişiselleştirme'), def: L('Blaming yourself for events outside your control.', 'Kontrolün dışındaki olaylar için kendini suçlamak.') },
];
export const DISTORTION_ITEMS: { s: Lt; d: string }[] = [
  { s: L('If I speak in the meeting and stumble, my career is over.', 'Toplantıda konuşup takılırsam kariyerim biter.'), d: 'catastrophizing' },
  { s: L('She didn’t reply in an hour, she must think I’m annoying.', 'Bir saattir cevap vermedi, beni sinir bozucu bulduğu kesin.'), d: 'mindreading' },
  { s: L('I just know the interview will go badly.', 'Görüşmenin kötü geçeceğini biliyorum.'), d: 'fortune' },
  { s: L('If I don’t get every question right, I’ve failed.', 'Her soruyu doğru yapmazsam başarısız olmuşum demektir.'), d: 'allnothing' },
  { s: L('I got rejected once; nobody will ever say yes.', 'Bir kez reddedildim; kimse asla evet demeyecek.'), d: 'overgeneral' },
  { s: L('I should never feel nervous before a presentation.', 'Sunumdan önce asla gergin hissetmemeliyim.'), d: 'should' },
  { s: L('I lost on that trade, I’m an idiot.', 'O işlemde kaybettim, ben bir aptalım.'), d: 'labeling' },
  { s: L('They only liked my talk because they were being polite.', 'Konuşmamı sadece kibarlıktan beğendiler.'), d: 'discount' },
  { s: L('I feel like a fraud, so I must be one.', 'Sahtekâr gibi hissediyorum, demek ki öyleyim.'), d: 'emotional' },
  { s: L('The team missed the target because of me.', 'Ekip hedefi benim yüzümden kaçırdı.'), d: 'personal' },
  { s: L('Approaching her will be a humiliation everyone remembers forever.', 'Onun yanına gitmek herkesin sonsuza dek hatırlayacağı bir rezalet olur.'), d: 'catastrophizing' },
  { s: L('Everyone at the party noticed how awkward I was.', 'Partideki herkes ne kadar tuhaf olduğumu fark etti.'), d: 'mindreading' },
];

export const RESIL_CONCEPTS: { term: Lt; def: Lt }[] = [
  { term: L('Anticipatory anxiety', 'Beklenti kaygısı'), def: L('Anxiety before an event is often stronger than during it; noticing that is itself useful data.', 'Bir olaydan önceki kaygı çoğu zaman olay sırasındakinden güçlüdür; bunu fark etmek başlı başına işe yarar bir veridir.') },
  { term: L('Avoidance', 'Kaçınma'), def: L('Avoiding brings short-term relief and keeps the fear in place; graded approach does the opposite.', 'Kaçınmak kısa vadeli rahatlama getirir ve korkuyu yerinde tutar; kademeli yaklaşma tersini yapar.') },
  { term: L('Graded exposure', 'Kademeli maruz kalma'), def: L('A ladder of steps from easier to harder, repeated until each feels manageable, always chosen by you and never dangerous.', 'Kolaydan zora basamaklar; her biri yönetilebilir hissettirene kadar tekrarlanır, her zaman senin seçtiğin ve asla tehlikeli olmayan adımlar.') },
  { term: L('SUDS (0–100)', 'SUDS (0–100)'), def: L('A self-rating of distress used to choose ladder steps and track change.', 'Basamak seçmek ve değişimi izlemek için kullanılan 0–100 arası sıkıntı öz-puanı.') },
  { term: L('Cognitive reframing', 'Bilişsel yeniden çerçeveleme'), def: L('Writing a more balanced alternative to an automatic thought, using evidence for and against.', 'Lehte ve aleyhte kanıtlarla, otomatik bir düşünceye daha dengeli bir alternatif yazmak.') },
  { term: L('Acceptance and defusion', 'Kabul ve ayrışma'), def: L('Noticing a thought as a thought (“I’m having the thought that…”) instead of arguing with it.', 'Bir düşünceyle tartışmak yerine onu düşünce olarak fark etmek (“…diye bir düşüncem var”).') },
  { term: L('Uncertainty tolerance', 'Belirsizliğe tahammül'), def: L('Practising acting well without knowing the outcome in advance.', 'Sonucu önceden bilmeden iyi davranmayı çalışmak.') },
  { term: L('Self-efficacy', 'Öz-yeterlik'), def: L('Confidence built from evidence of things you actually did — which is why logging attempts matters.', 'Gerçekten yaptığın şeylerin kanıtından kurulan güven — denemeleri kaydetmenin önemi bu yüzden.') },
];
