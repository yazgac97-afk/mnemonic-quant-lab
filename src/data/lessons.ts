/**
 * Memory Academy curriculum. Each technique follows the nine-part structure:
 * science → intuition → visual demo → examples → guided practice → independent
 * exercise (a Memory Gym game) → increasing difficulty → mastery test → retention cards.
 * Research claims are limited to well-replicated findings and cite their classic source.
 */
import { L } from '../i18n/core';

export type DemoKind = 'palace' | 'major' | 'chunking' | 'pao' | 'peg' | 'story' | 'spacing' | 'none';

export interface Lesson {
  id: string;
  title: L;
  tagline: L;
  science: L;
  sources: string[];
  intuition: L;
  demo: DemoKind;
  examples: L[];
  guided: L[]; // step-by-step guided practice prompts
  exercise: { game: string; level: number }; // Memory Gym game used for independent practice
  mastery: { game: string; level: number; threshold: number }; // pass ≥ threshold (0..1)
  cards: { front: L; back: L }[]; // seeded into SRS on completion
}

export const LESSONS: Lesson[] = [
  {
    id: 'loci',
    title: L('Method of Loci & the Memory Palace', 'Loci Yöntemi ve Hafıza Sarayı'),
    tagline: L('Place vivid images along a route you already know.', 'Canlı imgeleri zaten bildiğiniz bir güzergâha yerleştirin.'),
    science: L(
      'Spatial memory is extremely durable, and attaching new items to familiar locations gives each one a retrieval cue. Brain-imaging of top memory competitors found ordinary general intelligence and brain structure, but heavy reliance on spatial-route strategies; and six weeks of loci training in novices produced large gains on word-list recall along with changes in brain connectivity.',
      'Mekânsal bellek son derece kalıcıdır; yeni öğeleri tanıdık yerlere bağlamak her birine bir geri çağırma ipucu verir. Üst düzey hafıza yarışmacılarının beyin görüntülemesi sıradan genel zekâ ve beyin yapısı, ancak yoğun mekânsal güzergâh stratejisi kullanımı göstermiştir; acemilerde altı haftalık loci eğitimi kelime listesi hatırlamada büyük artış ve beyin bağlantısallığında değişiklik üretmiştir.'
    ),
    sources: ['Maguire, E. A., Valentine, E. R., Wilding, J. M., & Kapur, N. (2003). Routes to remembering: the brains behind superior memory. Nature Neuroscience, 6(1), 90–95.', 'Dresler, M., et al. (2017). Mnemonic training reshapes brain networks to support superior memory. Neuron, 93(5), 1227–1235.', 'Yates, F. A. (1966). The Art of Memory. Routledge & Kegan Paul.'],
    intuition: L('You never forget the layout of your home. Turn that layout into shelves and put one strange, vivid image on each shelf.', 'Evinizin düzenini asla unutmazsınız. O düzeni raflara çevirin ve her rafa tek bir tuhaf, canlı imge koyun.'),
    demo: 'palace',
    examples: [
      L('To remember “anchor, violin, cheese”: an anchor smashes through your front door; a violin is playing itself on the hallway radiator; the kitchen sink is overflowing with melting cheese.', '“Çapa, keman, peynir” için: bir çapa ön kapınızı parçalıyor; koridordaki kaloriferde bir keman kendi kendine çalıyor; mutfak lavabosu eriyen peynirle taşıyor.'),
      L('For a trading checklist (spread, inventory, news, size): the doormat is stretched wide like a spread; the coat rack is buried under inventory boxes; the TV screams breaking news; a giant contract crushes the sofa.', 'Bir işlem kontrol listesi için (spread, envanter, haber, büyüklük): paspas spread gibi genişçe gerilmiş; portmanto envanter kutularının altında; televizyon son dakika haberi bağırıyor; dev bir kontrat koltuğu eziyor.'),
    ],
    guided: [
      L('Build a palace below with at least 10 loci in a fixed walking order (door, mat, coat rack, …).', 'Aşağıda sabit bir yürüme sırasıyla en az 10 loci içeren bir saray kurun (kapı, paspas, portmanto, …).'),
      L('Walk it mentally forwards and backwards twice without items.', 'Öğeler olmadan zihninizde iki kez ileri ve geri yürüyün.'),
      L('For each word: exaggerate size, add motion and a sense (sound, smell), and make it interact with the locus.', 'Her kelime için: boyutu abartın, hareket ve bir duyu (ses, koku) ekleyin, loci ile etkileşime sokun.'),
      L('Recall by walking the route; the locus prompts the image.', 'Güzergâhı yürüyerek hatırlayın; loci imgeyi çağırır.'),
    ],
    exercise: { game: 'words-ordered', level: 3 },
    mastery: { game: 'words-ordered', level: 5, threshold: 0.8 },
    cards: [
      { front: L('Three rules for a strong loci image?', 'Güçlü bir loci imgesinin üç kuralı?'), back: L('Exaggerate, animate, interact with the location (plus a sense).', 'Abart, hareketlendir, mekânla etkileştir (artı bir duyu).') },
      { front: L('Why does a palace preserve order?', 'Saray sırayı neden korur?'), back: L('The route is fixed, so walking it reproduces the sequence.', 'Güzergâh sabittir; yürümek sırayı yeniden üretir.') },
    ],
  },
  {
    id: 'major',
    title: L('Major System', 'Major Sistemi'),
    tagline: L('Turn digits into consonant sounds, then into words you can picture.', 'Rakamları ünsüz seslere, sonra canlandırabileceğiniz kelimelere çevirin.'),
    science: L(
      'Digits are abstract and hard to picture; concrete words are easy. Encoding numbers as images exploits the advantage of concrete, imageable material (dual coding). The phonetic code dates to the 17th–19th centuries and remains the backbone of competitive number memorisation.',
      'Rakamlar soyuttur ve canlandırılması zordur; somut kelimeler kolaydır. Sayıları imgelere kodlamak, somut ve canlandırılabilir malzemenin avantajını (ikili kodlama) kullanır. Fonetik kod 17.–19. yüzyıllara dayanır ve yarışma düzeyinde sayı ezberlemenin omurgasıdır.'
    ),
    sources: ['Paivio, A. (1971). Imagery and Verbal Processes. Holt, Rinehart & Winston.', 'Higbee, K. L. (1977/2001). Your Memory: How It Works and How to Improve It. Da Capo.'],
    intuition: L('0=s/z, 1=t/d, 2=n, 3=m, 4=r, 5=l, 6=j/sh (TR: c/ç/ş/j), 7=k/g, 8=f/v, 9=p/b. Vowels are free glue: 41 → r-t → “rat”.', '0=s/z, 1=t/d, 2=n, 3=m, 4=r, 5=l, 6=c/ç/ş/j, 7=k/g, 8=f/v, 9=p/b. Ünlüler serbest yapıştırıcıdır: 41 → r-t → “rota”.'),
    demo: 'major',
    examples: [
      L('3.1415 → m-t-r · t-l → “meter” + “tile”: a meter stick smashing a tile.', '3,1415 → m-t-r · t-l → “metre” + “tel”: bir metre uzunluğunda kıvılcım saçan tel.'),
      L('A 4.85% yield → r-f-l → “rifle”.', '%4,85 getiri → r-v-l → “ravyoli”: tabakta dev bir ravyoli.'),
    ],
    guided: [
      L('Learn the 10 sound groups (use the table and the decoder demo).', '10 ses grubunu öğrenin (tabloyu ve çözücü demoyu kullanın).'),
      L('Review the 00–99 pegs; replace any that are not vivid for you in your Major dictionary.', '00–99 eşleşmelerini gözden geçirin; size canlı gelmeyenleri Major sözlüğünüzde değiştirin.'),
      L('Practise decoding (word → number) until it is instant, then encoding (number → word).', 'Çözmeyi (kelime → sayı) anlık olana kadar, sonra kodlamayı (sayı → kelime) çalışın.'),
      L('Combine with a palace: two pegs (4 digits) per locus.', 'Sarayla birleştirin: her lociye iki eşleşme (4 rakam).'),
    ],
    exercise: { game: 'major-decode', level: 3 },
    mastery: { game: 'major-decode', level: 6, threshold: 0.9 },
    cards: [
      { front: L('Major System: digit for k/g?', 'Major Sistemi: k/g hangi rakam?'), back: L('7', '7') },
      { front: L('Major System: digit for f/v?', 'Major Sistemi: f/v hangi rakam?'), back: L('8', '8') },
      { front: L('Major System: digit for j/sh/ch (TR c/ç/ş/j)?', 'Major Sistemi: c/ç/ş/j hangi rakam?'), back: L('6', '6') },
      { front: L('Major System: digit for l?', 'Major Sistemi: l hangi rakam?'), back: L('5', '5') },
    ],
  },
  {
    id: 'chunking',
    title: L('Chunking', 'Gruplama (Chunking)'),
    tagline: L('Group items into meaningful units to beat the working-memory bottleneck.', 'Çalışma belleği darboğazını aşmak için öğeleri anlamlı birimlere gruplayın.'),
    science: L(
      'Short-term memory holds a small number of units — Miller’s classic “seven plus or minus two”, revised downward by Cowan to about four chunks. Capacity is measured in chunks, not raw items, so recoding 12 digits into 3 meaningful groups frees capacity.',
      'Kısa süreli bellek az sayıda birim tutar — Miller’ın klasik “yedi artı-eksi iki”si, Cowan tarafından yaklaşık dört gruba indirilmiştir. Kapasite ham öğeyle değil grupla ölçülür; 12 rakamı 3 anlamlı gruba yeniden kodlamak kapasite açar.'
    ),
    sources: ['Miller, G. A. (1956). The magical number seven, plus or minus two. Psychological Review, 63(2), 81–97.', 'Cowan, N. (2001). The magical number 4 in short-term memory. Behavioral and Brain Sciences, 24(1), 87–114.'],
    intuition: L('1 9 8 9 2 0 0 8 1 9 2 9 is hard. 1989 · 2008 · 1929 (three years) is easy.', '1 9 8 9 2 0 0 8 1 9 2 9 zordur. 1989 · 2008 · 1929 (üç yıl) kolaydır.'),
    demo: 'chunking',
    examples: [L('Phone numbers: 0532 · 418 · 27 · 90.', 'Telefon numaraları: 0532 · 418 · 27 · 90.'), L('Prices: 101.25 / 101.50 → “quarter / half” above 101.', 'Fiyatlar: 101,25 / 101,50 → 101’in üstünde “çeyrek / yarım”.')],
    guided: [L('In Digit Span, group digits in threes or fours as they appear.', 'Rakam Dizisi’nde rakamları göründükçe üçlü veya dörtlü gruplayın.'), L('Attach meaning to each chunk (a year, a price, a score).', 'Her gruba anlam yükleyin (bir yıl, bir fiyat, bir skor).'), L('Raise the length by 2 when you are ≥ 80% accurate.', '%80 ve üzeri doğrulukta uzunluğu 2 artırın.')],
    exercise: { game: 'digit-span', level: 4 },
    mastery: { game: 'digit-span', level: 6, threshold: 0.85 },
    cards: [{ front: L('Approximate short-term memory capacity in chunks (Cowan)?', 'Kısa süreli bellek kapasitesi kaç grup (Cowan)?'), back: L('About 4 chunks.', 'Yaklaşık 4 grup.') }],
  },
  {
    id: 'pao',
    title: L('Person–Action–Object (PAO)', 'Kişi–Eylem–Nesne (PAO)'),
    tagline: L('Encode 6 digits in one scene: a person doing an action with an object.', '6 rakamı tek sahnede kodlayın: bir kişi bir nesneyle bir eylem yapıyor.'),
    science: L(
      'PAO compresses information: each 2-digit number has a person, an action and an object, so a 6-digit block becomes one interactive scene. Interactive imagery of several items is recalled better than separate images, an effect known since early paired-associate research.',
      'PAO bilgiyi sıkıştırır: her 2 basamaklı sayının bir kişisi, eylemi ve nesnesi vardır; 6 basamaklı blok tek etkileşimli sahne olur. Birden fazla öğenin etkileşimli imgesi ayrı imgelerden daha iyi hatırlanır; bu etki erken eşli-çağrışım araştırmalarından beri bilinmektedir.'
    ),
    sources: ['Bower, G. H. (1970). Imagery as a relational organizer in associative learning. Journal of Verbal Learning and Verbal Behavior, 9(5), 529–533.'],
    intuition: L('34-91-07: person of 34 + action of 91 + object of 07 → “Einstein juggling a sock”.', '34-91-07: 34’ün kişisi + 91’in eylemi + 07’nin nesnesi → “Einstein bir çorapla jonglörlük yapıyor”.'),
    demo: 'pao',
    examples: [L('For 41 choose a person you know well, give them a signature action and object, and reuse the same three every time 41 appears.', '41 için iyi tanıdığınız bir kişi seçin, ona özgü bir eylem ve nesne verin; 41 her göründüğünde aynı üçlüyü kullanın.')],
    guided: [L('Fill at least 10 PAO entries below (start with 00–09).', 'Aşağıda en az 10 PAO girişi doldurun (00–09 ile başlayın).'), L('For each 6-digit block, form one scene.', 'Her 6 basamaklı blok için tek bir sahne oluşturun.'), L('Place scenes on loci.', 'Sahneleri lociye yerleştirin.')],
    exercise: { game: 'digit-span', level: 6 },
    mastery: { game: 'digit-span', level: 8, threshold: 0.8 },
    cards: [{ front: L('How many digits does one PAO scene encode?', 'Bir PAO sahnesi kaç rakam kodlar?'), back: L('Six (three 2-digit numbers).', 'Altı (üç adet 2 basamaklı sayı).') }],
  },
  {
    id: 'peg',
    title: L('Peg systems (number–rhyme & number–shape)', 'Askı sistemleri (sayı–kafiye & sayı–şekil)'),
    tagline: L('Ten fixed hooks for short ordered lists.', 'Kısa sıralı listeler için on sabit askı.'),
    science: L('Pegs are pre-memorised cues that are reused; recall is cued rather than free, which is easier. Classic studies of the rhyming peg system showed large gains over rote rehearsal for ordered lists.', 'Askılar önceden ezberlenmiş, yeniden kullanılan ipuçlarıdır; hatırlama serbest değil ipuçludur, bu da daha kolaydır. Kafiyeli askı sistemi üzerine klasik çalışmalar sıralı listelerde ezbere tekrara göre büyük kazanımlar göstermiştir.'),
    sources: ['Bugelski, B. R., Kidd, E., & Segmen, J. (1968). Image as a mediator in one-trial paired-associate learning. Journal of Experimental Psychology, 76(1), 69–73.'],
    intuition: L('Shape pegs: 1 = candle, 2 = swan, 3 = handcuffs, 4 = sailboat, 5 = hook, 6 = cherry, 7 = cliff, 8 = hourglass, 9 = balloon on a string, 10 = bat and ball.', 'Şekil askıları: 1 = mum, 2 = kuğu, 3 = kelepçe, 4 = yelkenli, 5 = kanca, 6 = kiraz, 7 = uçurum, 8 = kum saati, 9 = iple balon, 10 = sopa ve top.'),
    demo: 'peg',
    examples: [L('Item 4 is “margin call”: a sailboat (4) sinking under a stack of margin-call letters.', '4. öğe “teminat tamamlama çağrısı”: teminat mektupları yığını altında batan bir yelkenli (4).')],
    guided: [L('Memorise the 10 shape pegs.', '10 şekil askısını ezberleyin.'), L('Link each new item to its peg with an interaction.', 'Her yeni öğeyi askısına bir etkileşimle bağlayın.'), L('Test out of order: “what was 7?”', 'Sıra dışı test edin: “7 neydi?”')],
    exercise: { game: 'words-ordered', level: 2 },
    mastery: { game: 'words-ordered', level: 4, threshold: 0.9 },
    cards: [{ front: L('Shape peg for 8?', '8 için şekil askısı?'), back: L('Hourglass', 'Kum saati') }, { front: L('Shape peg for 4?', '4 için şekil askısı?'), back: L('Sailboat', 'Yelkenli') }],
  },
  {
    id: 'story',
    title: L('Story linking & associative chains', 'Hikâye bağlama ve çağrışım zincirleri'),
    tagline: L('Each item triggers the next inside a single narrative.', 'Her öğe tek bir anlatı içinde bir sonrakini tetikler.'),
    science: L('Participants who wove word lists into narratives recalled many times more words than controls in a landmark study; the narrative supplies order and inter-item cues.', 'Önemli bir çalışmada kelime listelerini anlatıya ören katılımcılar kontrol grubundan kat kat fazla kelime hatırlamıştır; anlatı sıra ve öğeler arası ipuçları sağlar.'),
    sources: ['Bower, G. H., & Clark, M. C. (1969). Narrative stories as mediators for serial learning. Psychonomic Science, 14(4), 181–182.'],
    intuition: L('Lemon → rocket → violin: a lemon is the fuel of a rocket that crash-lands on a violin.', 'Limon → roket → keman: bir limon, bir kemanın üstüne çakılan roketin yakıtıdır.'),
    demo: 'story',
    examples: [L('A speech outline becomes a short absurd film you can replay.', 'Bir konuşma taslağı tekrar oynatabileceğiniz kısa absürt bir filme dönüşür.')],
    guided: [L('Link pairs with a causal action (A causes B).', 'Çiftleri nedensel bir eylemle bağlayın (A, B’ye neden olur).'), L('Keep one protagonist across the chain.', 'Zincir boyunca tek bir kahraman tutun.'), L('Replay the story once before recall.', 'Hatırlamadan önce hikâyeyi bir kez tekrar oynatın.')],
    exercise: { game: 'words-free', level: 3 },
    mastery: { game: 'words-ordered', level: 4, threshold: 0.8 },
    cards: [{ front: L('What makes a story link strong?', 'Hikâye bağını güçlü yapan nedir?'), back: L('A causal, physical interaction between consecutive items.', 'Ardışık öğeler arasında nedensel, fiziksel bir etkileşim.') }],
  },
  {
    id: 'retrieval',
    title: L('Active recall, retrieval practice & interleaving', 'Aktif hatırlama, geri çağırma pratiği ve harmanlama'),
    tagline: L('Testing yourself is a learning event, not just a measurement.', 'Kendinizi test etmek sadece ölçüm değil, bir öğrenme olayıdır.'),
    science: L('Retrieval practice produces better long-term retention than restudying the same material (the testing effect). Mixing problem types (interleaving) improves the ability to choose the right method, at the cost of harder practice sessions. Both are rated high-utility in a major review of learning techniques.', 'Geri çağırma pratiği, aynı materyali yeniden çalışmaktan daha iyi uzun süreli kalıcılık sağlar (test etkisi). Problem türlerini karıştırmak (harmanlama), daha zor çalışma seansları pahasına doğru yöntemi seçme yeteneğini geliştirir. Her ikisi de öğrenme teknikleri üzerine kapsamlı bir derlemede yüksek faydalı olarak değerlendirilmiştir.'),
    sources: ['Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning. Psychological Science, 17(3), 249–255.', 'Rohrer, D., & Taylor, K. (2007). The shuffling of mathematics problems improves learning. Instructional Science, 35, 481–498.', 'Dunlosky, J., et al. (2013). Improving students’ learning with effective learning techniques. Psychological Science in the Public Interest, 14(1), 4–58.'],
    intuition: L('Close the book and reconstruct. The struggle is the point.', 'Kitabı kapatın ve yeniden kurun. Zorlanmak işin ta kendisi.'),
    demo: 'none',
    examples: [L('Quick Math “Mixed Mathematics” mode interleaves categories on purpose.', 'Hızlı Matematik “Karışık Matematik” modu kategorileri bilerek harmanlar.'), L('Formula Vault “Recall” hides the formula and asks you to rebuild it.', 'Formül Kasası “Hatırlama” formülü gizler ve yeniden kurmanızı ister.')],
    guided: [L('Before reading a formula, try to write it from memory.', 'Bir formülü okumadan önce hafızadan yazmayı deneyin.'), L('Grade yourself honestly (Again/Hard/Good/Easy).', 'Kendinizi dürüstçe notlayın (Tekrar/Zor/İyi/Kolay).'), L('Prefer mixed sessions once each skill is introduced.', 'Her beceri tanıtıldıktan sonra karışık seansları tercih edin.')],
    exercise: { game: 'delayed-words', level: 3 },
    mastery: { game: 'delayed-words', level: 4, threshold: 0.75 },
    cards: [{ front: L('Testing effect in one line?', 'Test etkisi tek cümlede?'), back: L('Retrieving information strengthens memory more than re-reading it.', 'Bilgiyi geri çağırmak, yeniden okumaktan daha çok güçlendirir.') }],
  },
  {
    id: 'spacing',
    title: L('Spaced repetition', 'Aralıklı tekrar'),
    tagline: L('Review just before you would forget.', 'Unutmak üzereyken tekrar edin.'),
    science: L('Ebbinghaus described the forgetting curve and the benefit of distributed over massed practice; a large quantitative review confirmed robust spacing effects across hundreds of experiments. This app schedules reviews with FSRS, which models stability and retrievability for each card.', 'Ebbinghaus unutma eğrisini ve yığılmış yerine dağıtılmış çalışmanın faydasını tanımlamıştır; büyük bir nicel derleme yüzlerce deneyde güçlü aralık etkilerini doğrulamıştır. Bu uygulama tekrarları her kart için kararlılık ve geri çağrılabilirliği modelleyen FSRS ile planlar.'),
    sources: ['Ebbinghaus, H. (1885). Über das Gedächtnis. Duncker & Humblot.', 'Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks. Psychological Bulletin, 132(3), 354–380.'],
    intuition: L('Every successful review at the edge of forgetting makes the memory last longer.', 'Unutma sınırındaki her başarılı tekrar belleği daha kalıcı kılar.'),
    demo: 'spacing',
    examples: [L('A formula reviewed at 1, 3, 8, 21 days rather than 4× in one evening.', 'Bir formül bir akşamda 4 kez yerine 1, 3, 8, 21. günlerde tekrar edilir.')],
    guided: [L('Open the Spaced Repetition tab daily; clear the due queue.', 'Aralıklı Tekrar sekmesini her gün açın; vadesi gelen kuyruğu bitirin.'), L('Rate “Again” honestly when you fail — FSRS needs truthful data.', 'Başarısız olduğunuzda dürüstçe “Tekrar” verin — FSRS doğru veriye ihtiyaç duyar.')],
    exercise: { game: 'digit-span', level: 3 },
    mastery: { game: 'delayed-words', level: 3, threshold: 0.75 },
    cards: [{ front: L('FSRS: what does stability S mean?', 'FSRS: kararlılık S ne demektir?'), back: L('Days until recall probability falls to 90%.', 'Hatırlama olasılığının %90’a düşmesine kadar geçen gün.') }],
  },
  {
    id: 'names',
    title: L('Names & faces', 'İsimler ve yüzler'),
    tagline: L('Link a distinctive feature to an image of the name.', 'Ayırt edici bir özelliği ismin imgesine bağlayın.'),
    science: L('Names are hard because they are arbitrary labels with little meaning. Converting a name into a concrete image and linking it to a salient facial feature adds meaning and a retrieval cue (elaborative encoding).', 'İsimler zordur çünkü az anlamlı keyfi etiketlerdir. Bir ismi somut bir imgeye dönüştürüp belirgin bir yüz özelliğine bağlamak anlam ve geri çağırma ipucu ekler (ayrıntılı kodlama).'),
    sources: ['Craik, F. I. M., & Lockhart, R. S. (1972). Levels of processing. Journal of Verbal Learning and Verbal Behavior, 11(6), 671–684.'],
    intuition: L('“Kerem Kaplan” with sharp eyes → a tiger (kaplan) with a crown of cherries (Kerem ≈ “kiraz”) staring.', '“Kerem Kaplan” keskin gözlü → kirazdan taç takmış (Kerem ≈ kiraz) dik dik bakan bir kaplan.'),
    demo: 'none',
    examples: [L('“Silas Ashford”: silo + ashes on a ford (river crossing) on his broad forehead.', '“Silas Ashford”: geniş alnında bir silo ve nehir geçidinde küller.')],
    guided: [L('Say the name back; pick one facial feature; turn the name into an object; make the object interact with the feature.', 'İsmi tekrar söyleyin; bir yüz özelliği seçin; ismi nesneye çevirin; nesneyi özellikle etkileştirin.')],
    exercise: { game: 'names-faces', level: 2 },
    mastery: { game: 'names-faces', level: 4, threshold: 0.75 },
    cards: [{ front: L('Four steps for a name?', 'Bir isim için dört adım?'), back: L('Repeat, pick a feature, imagine the name as an object, link them.', 'Tekrarla, özellik seç, ismi nesne olarak hayal et, bağla.') }],
  },
  {
    id: 'cards',
    title: L('Card deck memorisation', 'Kart destesi ezberleme'),
    tagline: L('One image per card (or per pair), placed on loci.', 'Her kart (veya çift) için bir imge, lociye yerleştirilir.'),
    science: L('Competitive card memorisation combines a fixed card-to-image code with a memory palace — the same principles as loci and PAO applied to a 52-item alphabet.', 'Yarışma düzeyinde kart ezberleme, sabit bir karttan-imgeye kodu hafıza sarayıyla birleştirir — loci ve PAO ilkelerinin 52 öğelik bir alfabeye uygulanmasıdır.'),
    sources: ['Ericsson, K. A. (2003). Exceptional memorizers: made, not born. Trends in Cognitive Sciences, 7(6), 233–235.'],
    intuition: L('Give each suit a letter (♠ S, ♥ H, ♦ D, ♣ C) and each rank its Major sound: 5♦ → D + l → “doll”.', 'Her takıma bir harf verin (♠ M maça, ♥ K kupa, ♦ R karo, ♣ S sinek) ve her değere Major sesini: 5♦ → R + l → “rol”.'),
    demo: 'none',
    examples: [L('Start with 10 cards; place two card-images per locus.', '10 kartla başlayın; her lociye iki kart imgesi koyun.')],
    guided: [L('Define images for the 52 cards (Major-based codes work well).', '52 kart için imgeler tanımlayın (Major tabanlı kodlar iyi çalışır).'), L('Practise card sequences of increasing length.', 'Artan uzunlukta kart dizileri çalışın.')],
    exercise: { game: 'cards', level: 2 },
    mastery: { game: 'cards', level: 4, threshold: 0.8 },
    cards: [{ front: L('Card memorisation = code + ?', 'Kart ezberleme = kod + ?'), back: L('A memory palace (route).', 'Bir hafıza sarayı (güzergâh).') }],
  },
  {
    id: 'formulas',
    title: L('Formula memorisation', 'Formül ezberleme'),
    tagline: L('Understand, chunk the structure, then retrieve on a schedule.', 'Anlayın, yapıyı gruplayın, sonra planlı geri çağırın.'),
    science: L('Formulas are remembered best when meaning is attached (derivation, intuition) and when they are actively reconstructed rather than re-read. Combining understanding with retrieval practice and spacing is the most efficient path.', 'Formüller en iyi anlam yüklendiğinde (türetme, sezgi) ve yeniden okunmak yerine aktif olarak yeniden kurulduğunda hatırlanır. Anlamayı geri çağırma pratiği ve aralıklarla birleştirmek en verimli yoldur.'),
    sources: ['Dunlosky, J., et al. (2013). Psychological Science in the Public Interest, 14(1), 4–58.'],
    intuition: L('Put–call parity “C − P = S − K (discounted)”: read it as “call minus put is a forward”.', 'Alım–satım paritesi “C − P = S − K (iskontolu)”: “alım eksi satım bir forward’dır” diye okuyun.'),
    demo: 'none',
    examples: [L('Black–Scholes: “stock-weighted minus strike-weighted probabilities”.', 'Black–Scholes: “hisse ağırlıklı eksi kullanım ağırlıklı olasılıklar”.')],
    guided: [L('Read the intuition and derivation in the Formula Vault.', 'Formül Kasası’nda sezgi ve türetmeyi okuyun.'), L('Use “Recall” mode: pick the correct structure from distractors.', '“Hatırlama” modunu kullanın: çeldiriciler arasından doğru yapıyı seçin.'), L('Add the formula to your SRS deck.', 'Formülü SRS destenize ekleyin.')],
    exercise: { game: 'formula-recall', level: 3 },
    mastery: { game: 'formula-recall', level: 5, threshold: 0.8 },
    cards: [{ front: L('Best order to learn a formula?', 'Bir formülü öğrenmenin en iyi sırası?'), back: L('Intuition → derivation → retrieval → spaced review.', 'Sezgi → türetme → geri çağırma → aralıklı tekrar.') }],
  },
];

export const TRANSFER_NOTE = L(
  'What improves — and what does not: memory techniques and drills produce large, measurable gains on the trained tasks (e.g. digit span with a code, word lists with loci). Meta-analyses find little evidence that such training raises general intelligence or transfers to unrelated abilities. This app reports only task-specific performance from your own data.',
  'Ne gelişir — ne gelişmez: hafıza teknikleri ve alıştırmalar eğitilen görevlerde büyük, ölçülebilir kazanımlar sağlar (örn. kodla rakam dizisi, loci ile kelime listesi). Meta-analizler bu tür eğitimin genel zekâyı artırdığına veya ilgisiz yeteneklere aktarıldığına dair az kanıt bulmaktadır. Bu uygulama yalnızca kendi verilerinizden göreve özgü performansı raporlar.'
);
export const TRANSFER_SOURCES = ['Melby-Lervåg, M., & Hulme, C. (2013). Is working memory training effective? A meta-analytic review. Developmental Psychology, 49(2), 270–291.', 'Sala, G., & Gobet, F. (2017). Does far transfer exist? Current Directions in Psychological Science, 26(6), 515–520.'];
