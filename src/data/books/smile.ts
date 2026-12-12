/** Lewis Smile — The Memory Palace (2018). Built from the book's own text (notes: docs/book-notes/smile.md).
 *  The book's story is not reproduced: each stop keeps only a short cue in our own words, plus the title (a fact). */
import { cl, chap, ql, tech, card, gap, type BookDef } from './types';
import { L } from '../../i18n/core';

/** A stop on a memory route: the item to learn and a short image cue (paraphrased). */
export interface RouteStop { item: string; cue: L }
const s = (item: string, en: string, tr: string): RouteStop => ({ item, cue: L(en, tr) });

/** Shakespeare's 37 plays in the order the book uses, with the book's places (bedroom → theatre). */
export const SHAKESPEARE: RouteStop[] = [
  s('The Two Gentlemen of Verona', 'two gentlemen in V-shaped hats', 'V şeklinde şapkalı iki beyefendi'),
  s('The Taming of the Shrew', 'a shrew jumping through hoops', 'çemberlerden atlayan bir sivri fare'),
  s('Henry VI, Part 2', 'a giant hen lays egg number 2', 'dev bir tavuk 2 numaralı yumurtayı bırakır'),
  s('Henry VI, Part 3', '… then egg number 3', '… sonra 3 numaralı yumurtayı'),
  s('Henry VI, Part 1', '… then egg number 1', '… sonra 1 numaralı yumurtayı'),
  s('Titus Andronicus', 'you and Ron on a tightrope', 'sen ve Ron bir ip üstünde'),
  s('Richard III', 'a three-headed Nixon', 'üç başlı Nixon'),
  s('The Comedy of Errors', 'twins rehearsing their mistakes', 'hatalarını prova eden ikizler'),
  s('Love’s Labour’s Lost', 'a woman in labour, the baby lost in a hedge', 'doğum yapan bir kadın, bebek çalılıkta kaybolur'),
  s('Richard II', 'a two-headed Richard Gere steals the bike', 'iki başlı Richard Gere bisikleti çalar'),
  s('Romeo and Juliet', 'Romeo and Juliet die in the road', 'Romeo ve Juliet yolda ölür'),
  s('A Midsummer Night’s Dream', 'a knight asleep, dreaming', 'rüya gören uyuyan bir şövalye'),
  s('King John', 'an ageing Travolta as a king', 'kral olmuş yaşlı bir Travolta'),
  s('The Merchant of Venice', 'a mermaid rowing a boat', 'kayık kürek çeken bir denizkızı'),
  s('Henry IV, Part 1', 'four hens', 'dört tavuk'),
  s('The Merry Wives of Windsor', 'merry wives sawing wood', 'odun kesen neşeli eşler'),
  s('Henry IV, Part 2', 'the four hens again', 'yine dört tavuk'),
  s('Much Ado About Nothing', 'a twins’ wedding: “I do” — then nothing', 'ikizlerin düğünü: “evet” — sonra hiçbir şey'),
  s('Henry V', 'five hens crush the bike', 'beş tavuk bisikleti ezer'),
  s('Julius Caesar', 'Caesar on a white horse', 'beyaz atın üstünde Sezar'),
  s('As You Like It', 'a licking donkey', 'yalayan bir eşek'),
  s('Hamlet', 'a ham-shaped pig', 'jambon şeklinde bir domuz'),
  s('Twelfth Night', 'twelve knights, only the last survives', 'on iki şövalye, yalnızca sonuncusu hayatta kalır'),
  s('Troilus and Cressida', 'a troll with a crossbow', 'tatar yaylı bir trol'),
  s('Measure for Measure', 'a “must be this tall” sign', '“bu boydan uzun olmalısın” levhası'),
  s('Othello', 'an oath sworn with a quill', 'tüy kalemle edilen bir yemin'),
  s('King Lear', 'a leering old king', 'sırıtan yaşlı bir kral'),
  s('Timon of Athens', 'Anne Hathaway shouting “time on!”', '“süre başladı!” diye bağıran Anne Hathaway'),
  s('Macbeth', 'Shakespeare eating a McDonald’s breakfast', 'McDonald’s kahvaltısı yiyen Shakespeare'),
  s('Antony and Cleopatra', 'Tony the Tiger and Leo DiCaprio held hostage', 'rehin tutulan Tony the Tiger ve Leo DiCaprio'),
  s('All’s Well That Ends Well', 'Orson Welles with swelling hands', 'elleri şişen Orson Welles'),
  s('Pericles', 'pears hitting John Cleese’s head', 'John Cleese’in kafasına düşen armutlar'),
  s('Coriolanus', 'carol singers', 'ilahi söyleyenler'),
  s('The Winter’s Tale', 'a sprinter with a tail', 'kuyruklu bir koşucu'),
  s('Cymbeline', 'a band of cymbals and bells', 'zil ve çanlardan bir bando'),
  s('The Tempest', 'a raging conductor', 'öfkeden kuduran bir orkestra şefi'),
  s('Henry VIII', 'Henry VIII sets fire to the theatre', 'VIII. Henry tiyatroyu ateşe verir'),
];

/** The book's route places for the Shakespeare story, in order. */
export const SHAKESPEARE_ROUTE: L[] = [
  L('your bed', 'yatağın'), L('the hallway', 'koridor'), L('the bathroom', 'banyo'), L('the stairs', 'merdiven'), L('the living room', 'oturma odası'),
  L('the doorstep', 'kapı önü'), L('your bike', 'bisikletin'), L('the street', 'sokak'), L('the bus', 'otobüs'), L('the theatre', 'tiyatro'),
];

/** Dickens' 20 novels in the book's order; the book asks you to build your own 20-stop route. */
export const DICKENS: RouteStop[] = [
  s('The Pickwick Papers', 'newspapers burning like a candle wick', 'mum fitili gibi yanan gazeteler'),
  s('Oliver Twist', 'a dizzy, twisting boy with a bowl of olives', 'bir kâse zeytinle dönüp duran bir çocuk'),
  s('Nicholas Nickleby', 'Nicolas Cage flipping a nickel', 'bozuk para (nickel) atan Nicolas Cage'),
  s('The Old Curiosity Shop', 'an old man selling odd curios', 'tuhaf eşyalar satan yaşlı bir adam'),
  s('Barnaby Rudge', 'Barney the dinosaur eating fudge', 'karamelli şekerleme yiyen dinozor Barney'),
  s('A Christmas Carol', 'carol singers by a Christmas tree', 'Noel ağacının yanında ilahi söyleyenler'),
  s('Martin Chuzzlewit', 'Martin Luther King doing a puzzle', 'yapboz yapan Martin Luther King'),
  s('The Chimes', 'a small church bell chiming', 'çalan küçük bir kilise çanı'),
  s('The Cricket on the Hearth', 'a giant cricket blocking the fireplace', 'şömineyi kapatan dev bir cırcırböceği'),
  s('The Battle of Life', 'children fighting adults', 'yetişkinlerle savaşan çocuklar'),
  s('Dombey and Son', 'a Domino’s pizza covered in bees', 'arıyla kaplı bir Domino’s pizza'),
  s('The Haunted Man and the Ghost’s Bargain', 'a ghost offering money to a terrified man', 'korkmuş bir adama para teklif eden hayalet'),
  s('David Copperfield', 'the magician throwing copper cards', 'bakır kartlar fırlatan sihirbaz'),
  s('Bleak House', 'a mouse with a beak in a toy house', 'oyuncak bir evde gagalı bir fare'),
  s('Hard Times', 'a pile of clocks made of stone', 'taştan saatlerden bir yığın'),
  s('Little Dorrit', 'a tiny Dorothy from Oz', 'Oz’dan minicik bir Dorothy'),
  s('A Tale of Two Cities', 'a model city wrapped in a bushy tail', 'gür bir kuyrukla sarılmış maket şehir'),
  s('Great Expectations', 'a huge X-shaped grater', 'dev, X şeklinde bir rende'),
  s('Our Mutual Friend', 'a friend introducing a stranger', 'bir yabancıyı tanıştıran arkadaş'),
  s('The Mystery of Edwin Drood', 'a chanting severed druid head', 'ilahi okuyan kesik bir druid başı'),
];

const chapters = [
  chap('smi-01', ['Introduction', 'Giriş'], ['There are no bad memories, only untrained ones', 'Kötü hafıza yoktur, eğitilmemiş hafıza vardır'],
    ['A short promise: a silly but vivid story along a route from your bed will make a list stick.', 'Kısa bir vaat: yatağından başlayan bir güzergâhta saçma ama canlı bir hikâye bir listeyi akılda tutar.'],
    [
      cl('a', 'There is no such thing as a bad memory, only an untrained one.', 'Kötü hafıza diye bir şey yoktur, yalnızca eğitilmemiş hafıza vardır.'),
      cl('a', 'Lay the story over a real route you know, starting in your bed.', 'Hikâyeyi bildiğin gerçek bir güzergâhın üstüne yerleştir; yatağından başla.'),
      cl('a', 'Time needed: about 30 minutes — roughly 20 to read the story and 10 to run through it forwards and backwards.', 'Gereken süre: yaklaşık 30 dakika — 20’si hikâyeyi okumak, 10’u ileri ve geri gözden geçirmek için.'),
      cl('a', 'He claims no repetition is needed.', 'Tekrara gerek olmadığını iddia eder.'),
      cl('n', 'The other three books disagree: Make It Stick and Oakley show with research that spaced retrieval is what keeps memories; Horsley gives a review schedule. Do the route walk again over the next days.', 'Diğer üç kitap katılmaz: Make It Stick ve Oakley araştırmayla aralıklı geri çağırmanın hafızayı koruduğunu gösterir; Horsley bir tekrar takvimi verir. Güzergâhı sonraki günlerde yeniden yürü.'),
    ],
    ql(['Smile says no repetition is needed. What do the research-based books in this app say?', 'Smile tekrara gerek olmadığını söylüyor. Uygulamadaki araştırmaya dayalı kitaplar ne diyor?'],
      [['They agree', 'Katılıyorlar'], ['Spaced retrieval is needed for durable memory', 'Kalıcı hafıza için aralıklı geri çağırma gerekir'], ['Repetition harms memory', 'Tekrar hafızaya zarar verir'], ['They don’t discuss it', 'Bundan söz etmiyorlar']], 1,
      ['Think of forgetting curves and spaced practice.', 'Unutma eğrilerini ve aralıklı pratiği düşün.'],
      ['Make It Stick and Oakley both present spaced retrieval as what interrupts forgetting.', 'Make It Stick ve Oakley, aralıklı geri çağırmayı unutmayı durduran şey olarak sunar.']),
    [['No bad memory, only untrained', 'Kötü hafıza yok, eğitilmemiş var'], ['Story over a real route', 'Gerçek bir güzergâhta hikâye'], ['30 minutes: read, then forwards and backwards', '30 dk: oku, sonra ileri ve geri'], ['His “no repetition” claim conflicts with research', '“Tekrar yok” iddiası araştırmayla çelişir']]),

  chap('smi-02', ['The Memory Palace Technique', 'Hafıza Sarayı Tekniği'], ['What a memory palace is', 'Hafıza sarayı nedir'],
    ['The brain is built for places and objects, not dry data — so put data into places.', 'Beyin kuru veri için değil, yerler ve nesneler için yapılmış — o hâlde veriyi yerlere koy.'],
    [
      cl('a', 'Brains evolved to remember smells, routes and physical things, not 20-digit numbers.', 'Beyinler 20 basamaklı sayıları değil, kokuları, güzergâhları ve fiziksel şeyleri hatırlamak için evrimleşti.'),
      cl('a', 'A palace is just a series of locations you know well: your walk to work, bus stops, a museum, a walk round your home.', 'Saray, iyi bildiğin bir dizi yerden ibarettir: işe yürüyüşün, otobüs durakları, bir müze, evin içinde bir tur.'),
      cl('a', 'Stored this way, knowledge is an organised library you walk to, instead of “fishing” for it.', 'Böyle depolanan bilgi, “olta atıp” aradığın bir şey değil, yürüyüp gittiğin düzenli bir kütüphanedir.'),
      cl('a', 'Use crazy, colourful, vivid images dropped along the route.', 'Güzergâh boyunca bırakılan çılgın, renkli, canlı imgeler kullan.'),
      cl('n', 'Oakley adds a safety note: don’t use a palace while driving — visualising and driving compete for the same visual resources.', 'Oakley bir güvenlik notu ekler: araba kullanırken saray kullanma — imgeleme ve sürüş aynı görsel kaynaklar için yarışır.'),
    ],
    ql(['What is a memory palace, in Smile’s definition?', 'Smile’ın tanımına göre hafıza sarayı nedir?'],
      [['A building you must design from scratch', 'Sıfırdan tasarlaman gereken bir bina'], ['Any series of locations you know very well', 'Çok iyi bildiğin herhangi bir yer dizisi'], ['A notebook of images', 'Bir imge defteri'], ['A rhyme list', 'Bir kafiye listesi']], 1,
      ['Your walk to work counts.', 'İşe yürüyüşün de sayılır.'],
      ['It need not be a palace or even a building — just a sequence of familiar places.', 'Saray, hatta bina olması gerekmez — tanıdık yerlerden bir dizi yeter.']),
    [['Brains are built for places and objects', 'Beyin yerler ve nesneler için yapılmış'], ['Palace = series of familiar locations', 'Saray = tanıdık yerler dizisi'], ['Organised library vs fishing', 'Düzenli kütüphane vs olta']]),

  chap('smi-03', ['Why Shakespeare?', 'Neden Shakespeare?'], ['Breaking hard titles into pictures', 'Zor başlıkları resimlere bölmek'],
    ['Most play titles are abstract, which makes them a good showcase: anything can be broken into picturable fragments.', 'Oyun adlarının çoğu soyuttur; bu da onları iyi bir vitrin yapar: her şey resmedilebilir parçalara bölünebilir.'],
    [
      cl('a', 'A few titles are easy to picture (The Taming of the Shrew); most are not (Much Ado About Nothing, Troilus and Cressida).', 'Birkaç başlığı resmetmek kolay (Hırçın Kız / The Taming of the Shrew); çoğu değil (Much Ado About Nothing, Troilus and Cressida).'),
      cl('a', 'Break each title into sound fragments and turn each fragment into an image.', 'Her başlığı ses parçalarına böl ve her parçayı bir imgeye çevir.'),
      cl('a', 'The list is a demonstration; afterwards use the same method for countries, biology, languages.', 'Liste bir gösteridir; sonra aynı yöntemi ülkeler, biyoloji, diller için kullan.'),
    ],
    ql(['Why does Smile choose a list with many abstract titles?', 'Smile neden birçok soyut başlık içeren bir liste seçer?'],
      [['To show that anything can be turned into images', 'Her şeyin imgeye çevrilebileceğini göstermek için'], ['Because abstract words are easier', 'Çünkü soyut kelimeler daha kolaydır'], ['To avoid using a route', 'Güzergâh kullanmamak için'], ['Because the titles rhyme', 'Çünkü başlıklar kafiyelidir']], 0,
      ['“Troilus and Cressida” is not a picture by itself.', '“Troilus and Cressida” tek başına bir resim değildir.'],
      ['Hard titles prove the point: break them into sound fragments and picture each fragment.', 'Zor başlıklar noktayı kanıtlar: ses parçalarına böl ve her parçayı resmet.']),
    [['Abstract titles → sound fragments → images', 'Soyut başlıklar → ses parçaları → imgeler'], ['Shakespeare is a demo for any list', 'Shakespeare her liste için bir gösteri']]),

  chap('smi-04', ['The Shakespeare Story (stops 1–19)', 'Shakespeare Hikâyesi (durak 1–19)'], ['From your bed to the bike', 'Yatağından bisiklete'],
    ['The first half of the route: bed, hallway, bathroom, stairs, living room, doorstep, bike.', 'Güzergâhın ilk yarısı: yatak, koridor, banyo, merdiven, oturma odası, kapı önü, bisiklet.'],
    [
      cl('a', 'Order of the plays follows a chronological list; stops 1–19 run from The Two Gentlemen of Verona to Henry V.', 'Oyunların sırası kronolojik bir listeyi izler; 1–19 arası duraklar The Two Gentlemen of Verona’dan Henry V’e kadar gider.'),
      cl('a', 'Numbered sequels are built into one image (a giant hen laying eggs numbered 2, 3, 1 for Henry VI parts 2, 3, 1).', 'Numaralı devam oyunları tek bir imgeye yerleştirilir (Henry VI 2, 3, 1. bölümler için 2, 3, 1 numaralı yumurtalar bırakan dev tavuk).'),
      cl('a', 'Recurring characters (the hens) mark the Henry plays, so the number of hens carries the part number.', 'Tekrarlayan karakterler (tavuklar) Henry oyunlarını işaretler; tavuk sayısı bölüm numarasını taşır.'),
      cl('n', 'The “chronological order” is the order the book uses; scholars still debate exact dates for several plays.', '“Kronolojik sıra” kitabın kullandığı sıradır; birkaç oyunun kesin tarihi akademisyenler arasında hâlâ tartışmalıdır.'),
    ],
    ql(['In the story, what does a giant hen laying eggs 2, 3 and 1 encode?', 'Hikâyede 2, 3 ve 1 numaralı yumurtalar bırakan dev tavuk neyi kodlar?'],
      [['Henry IV parts', 'Henry IV bölümleri'], ['Henry VI parts 2, 3 and 1', 'Henry VI 2, 3 ve 1. bölümler'], ['Richard III', 'Richard III'], ['Henry V', 'Henry V']], 1,
      ['Hen + ry; which Henry was written in three parts?', 'Hen + ry; hangi Henry üç bölüm olarak yazıldı?'],
      ['Henry VI was written in three parts; the egg numbers give the order 2, 3, 1.', 'Henry VI üç bölüm hâlinde yazıldı; yumurta numaraları sırayı verir: 2, 3, 1.']),
    [['Stops 1–19: Two Gentlemen → Henry V', 'Durak 1–19: Two Gentlemen → Henry V'], ['Numbers built into one image', 'Sayılar tek bir imgeye gömülü'], ['Hens = Henry plays', 'Tavuklar = Henry oyunları']]),

  chap('smi-05', ['The Shakespeare Story (stops 20–37)', 'Shakespeare Hikâyesi (durak 20–37)'], ['From the street to the theatre', 'Sokaktan tiyatroya'],
    ['The second half: street, bus, theatre — from Julius Caesar to Henry VIII.', 'İkinci yarı: sokak, otobüs, tiyatro — Julius Caesar’dan Henry VIII’e.'],
    [
      cl('a', 'Famous people make strong cues (Orson Welles, John Cleese, Anne Hathaway) because you already have vivid images of them.', 'Ünlü kişiler güçlü ipuçlarıdır (Orson Welles, John Cleese, Anne Hathaway), çünkü onların canlı imgeleri zaten sende var.'),
      cl('a', 'The last image ends the route with a bang: Henry VIII sets fire to the theatre.', 'Son imge güzergâhı bir patlamayla bitirir: VIII. Henry tiyatroyu ateşe verir.'),
      cl('a', 'Then walk the whole route forwards and backwards.', 'Sonra tüm güzergâhı ileri ve geri yürü.'),
      cl('n', 'Use the Route trainer in this academy to walk the route and answer the book-style questions (what comes after/before, what is the Nth).', 'Bu akademideki Güzergâh antrenörünü kullanarak güzergâhı yürü ve kitap tarzı soruları cevapla (sonra/önce ne var, N. nedir).'),
    ],
    ql(['Which famous person cues “All’s Well That Ends Well”?', '“All’s Well That Ends Well”i hangi ünlü kişi çağrıştırır?'],
      [['John Cleese', 'John Cleese'], ['Orson Welles', 'Orson Welles'], ['Anne Hathaway', 'Anne Hathaway'], ['Leo DiCaprio', 'Leo DiCaprio']], 1,
      ['Listen to the sound of “Well(s)”.', '“Well(s)” sesine kulak ver.'],
      ['Orson Welles with swelling hands → All’s Well That Ends Well.', 'Elleri şişen Orson Welles → All’s Well That Ends Well.']),
    [['Stops 20–37: Julius Caesar → Henry VIII', 'Durak 20–37: Julius Caesar → Henry VIII'], ['Famous people are ready-made images', 'Ünlüler hazır imgelerdir'], ['Walk forwards and backwards', 'İleri ve geri yürü']]),

  chap('smi-06', ['What the Dickens!', 'What the Dickens!'], ['Build your own route: Dickens’ 20 novels', 'Kendi güzergâhını kur: Dickens’ın 20 romanı'],
    ['This time the book gives image ideas but you choose the 20-stop route yourself.', 'Bu kez kitap imge fikirleri veriyor ama 20 duraklı güzergâhı sen seçiyorsun.'],
    [
      cl('a', 'Pick a route with 20 stops you know so well you don’t have to think during recall (library to bookshop, kitchen cupboards to the garden).', 'Hatırlarken düşünmen gerekmeyecek kadar iyi bildiğin 20 duraklı bir güzergâh seç (kütüphaneden kitapçıya, mutfak dolaplarından bahçeye).'),
      cl('a', 'Read the list aloud a few times first, then place the images.', 'Önce listeyi birkaç kez yüksek sesle oku, sonra imgeleri yerleştir.'),
      cl('a', 'Together with Shakespeare that makes 57 items in order, forwards and backwards.', 'Shakespeare ile birlikte bu, sırayla, ileri ve geri 57 öğe eder.'),
      cl('n', 'Choosing your own route is the step that transfers the method to anything else you want to learn.', 'Kendi güzergâhını seçmek, yöntemi öğrenmek istediğin her şeye aktaran adımdır.'),
    ],
    ql(['What is Dickens’ last (unfinished) novel?', 'Dickens’ın son (bitmemiş) romanı hangisi?'],
      [['Great Expectations', 'Great Expectations'], ['Our Mutual Friend', 'Our Mutual Friend'], ['The Mystery of Edwin Drood', 'The Mystery of Edwin Drood'], ['Bleak House', 'Bleak House']], 2,
      ['The route ends with a chanting head.', 'Güzergâh ilahi okuyan bir kafayla biter.'],
      ['The Mystery of Edwin Drood — the severed druid head at the last stop.', 'The Mystery of Edwin Drood — son duraktaki kesik druid başı.']),
    [['Choose a 20-stop route you know cold', 'Ezbere bildiğin 20 duraklı bir güzergâh seç'], ['Read the list aloud, then place images', 'Listeyi sesli oku, sonra imgeleri yerleştir'], ['57 items in order', 'Sırayla 57 öğe']]),

  chap('smi-07', ['Test Yourself', 'Kendini Sına'], ['Questions about position', 'Sıra soruları'],
    ['The book tests the routes with position questions: what comes after or before X, what is the Nth, which came first.', 'Kitap güzergâhları sıra sorularıyla sınar: X’ten sonra ya da önce ne var, N. nedir, hangisi önce geldi.'],
    [
      cl('a', '15 Shakespeare and 10 Dickens questions, answers at the end.', '15 Shakespeare ve 10 Dickens sorusu, cevaplar sonda.'),
      cl('a', 'Some questions are asked through the images (“what play comes before you get hit in the face with a tail?”).', 'Bazı sorular imgeler üzerinden sorulur (“yüzüne kuyruk çarpmadan önce hangi oyun gelir?”).'),
      cl('r', 'Testing yourself is itself a strong learning event — Make It Stick’s central research finding (the testing effect).', 'Kendini sınamak başlı başına güçlü bir öğrenme olayıdır — Make It Stick’in merkezi araştırma bulgusu (test etkisi).'),
    ],
    ql(['What is the 14th play on the route?', 'Güzergâhtaki 14. oyun hangisi?'],
      [['Romeo and Juliet', 'Romeo and Juliet'], ['The Merchant of Venice', 'The Merchant of Venice'], ['King John', 'King John'], ['Hamlet', 'Hamlet']], 1,
      ['A mermaid rowing a boat.', 'Kayık kürek çeken bir denizkızı.'],
      ['14 = The Merchant of Venice (13 is King John, 15 is Henry IV Part 1).', '14 = The Merchant of Venice (13 King John, 15 Henry IV 1. bölüm).']),
    [['Position questions: after, before, Nth', 'Sıra soruları: sonra, önce, N.'], ['Testing is learning', 'Sınamak öğrenmektir']]),

  chap('smi-08', ['Taking It Further · Reading · Other lists', 'Daha İleri · Okuma · Diğer listeler'], ['More journeys, more hooks', 'Daha çok yolculuk, daha çok kanca'],
    ['Smile rejects Sherlock Holmes’ “brain attic” and suggests what to learn next.', 'Smile, Sherlock Holmes’un “beyin tavan arası” fikrini reddeder ve sırada ne öğrenileceğini önerir.'],
    [
      cl('a', 'Holmes was wrong to keep only “necessary furniture” in his brain attic: the more you know, the more hooks new knowledge has.', 'Holmes beyin tavan arasında yalnızca “gerekli eşya” tutmakta haksızdı: ne kadar çok bilirsen yeni bilginin o kadar çok kancası olur.'),
      cl('a', 'Make more journeys — 10, 50, 100 — one per list.', 'Daha çok yolculuk kur — 10, 50, 100 — her liste için bir tane.'),
      cl('a', 'Recommended: Ed Cooke’s Remember, Remember (which inspired the book) and Joshua Foer’s Moonwalking with Einstein.', 'Önerilenler: Ed Cooke’un Remember, Remember’ı (kitaba ilham veren) ve Joshua Foer’un Moonwalking with Einstein’ı.'),
      cl('a', 'Lists to learn next: geological periods, US presidents, the Ten Commandments, sins and virtues, rivers, mountains, the Seven Wonders, most populous and largest countries, Best Picture winners.', 'Sırada öğrenilecek listeler: jeolojik dönemler, ABD başkanları, On Emir, günahlar ve erdemler, nehirler, dağlar, Yedi Harika, en kalabalık ve en büyük ülkeler, En İyi Film kazananları.'),
      cl('n', 'Make It Stick agrees there is no known limit when new knowledge is connected to old (elaboration); Horsley says you won’t run out of places.', 'Make It Stick, yeni bilgi eskisine bağlandığında (zenginleştirme) bilinen bir sınır olmadığında hemfikir; Horsley de yerin bitmeyeceğini söyler.'),
    ],
    ql(['Why does Smile say Holmes’ “brain attic” idea is wrong?', 'Smile, Holmes’un “beyin tavan arası” fikrinin neden yanlış olduğunu söyler?'],
      [['More knowledge gives new knowledge more hooks', 'Daha çok bilgi yeni bilgiye daha çok kanca verir'], ['Attics are too small', 'Tavan araları çok küçük'], ['Holmes had a bad memory', 'Holmes’un hafızası kötüydü'], ['Lists should be forgotten', 'Listeler unutulmalı']], 0,
      ['Think “the more you know, the more you can know”.', '“Ne kadar çok bilirsen o kadar çok bilebilirsin” diye düşün.'],
      ['Knowledge is not furniture filling a room; it is a frame new facts attach to.', 'Bilgi bir odayı dolduran eşya değil; yeni gerçeklerin tutunduğu bir çerçevedir.']),
    [['More knowledge = more hooks', 'Daha çok bilgi = daha çok kanca'], ['One journey per list', 'Her liste için bir yolculuk'], ['Next lists to learn', 'Sıradaki listeler']]),
];

const techniques = [
  tech('smi-t-route', 'smi-02', 'a', ['Build a route', 'Güzergâh kur'], [
    ['Choose places you know cold, in a fixed order (start from your bed).', 'Ezbere bildiğin yerleri sabit bir sırayla seç (yatağından başla).'],
    ['One stop per item; check you can walk it without thinking.', 'Her öğeye bir durak; düşünmeden yürüyebildiğini kontrol et.'],
    ['Use a different route for each list.', 'Her liste için farklı bir güzergâh kullan.'],
  ]),
  tech('smi-t-fragment', 'smi-03', 'a', ['Break titles into pictures', 'Başlıkları resimlere böl'], [
    ['Say the title aloud and split it into sound fragments.', 'Başlığı sesli söyle ve ses parçalarına böl.'],
    ['Turn each fragment into a vivid, crazy image.', 'Her parçayı canlı, çılgın bir imgeye çevir.'],
    ['Make the images act together at the stop.', 'İmgeleri durakta birlikte hareket ettir.'],
  ], ['Coriolanus → carol singers (“Corio…”).', 'Coriolanus → ilahi söyleyenler (“Corio…” ~ carol).']),
  tech('smi-t-walk', 'smi-05', 'a', ['Walk forwards and backwards', 'İleri ve geri yürü'], [
    ['After placing everything, walk the route start to end.', 'Her şeyi yerleştirdikten sonra güzergâhı baştan sona yürü.'],
    ['Then walk it end to start.', 'Sonra sondan başa yürü.'],
    ['Answer position questions: after, before, Nth.', 'Sıra sorularını cevapla: sonra, önce, N.'],
  ]),
];

const cards = [
  card('bk-smi-1', 'smi-02', ['What is a memory palace (Smile)?', 'Hafıza sarayı nedir (Smile)?'], ['A series of locations you know very well — a walk, a bus route, a house.', 'Çok iyi bildiğin bir yer dizisi — bir yürüyüş, bir otobüs güzergâhı, bir ev.']),
  card('bk-smi-2', 'smi-04', ['Shakespeare route: first and last play?', 'Shakespeare güzergâhı: ilk ve son oyun?'], ['First: The Two Gentlemen of Verona. Last: Henry VIII.', 'İlk: The Two Gentlemen of Verona. Son: Henry VIII.']),
  card('bk-smi-3', 'smi-04', ['What comes after Titus Andronicus?', 'Titus Andronicus’tan sonra ne gelir?'], ['Richard III (the three-headed Nixon).', 'Richard III (üç başlı Nixon).']),
  card('bk-smi-4', 'smi-05', ['Which came first, Hamlet or Macbeth?', 'Hangisi önce geldi, Hamlet mi Macbeth mi?'], ['Hamlet (stop 22) before Macbeth (stop 29).', 'Hamlet (22. durak), Macbeth’ten (29. durak) önce.']),
  card('bk-smi-5', 'smi-06', ['Dickens: first and last novel?', 'Dickens: ilk ve son roman?'], ['The Pickwick Papers … The Mystery of Edwin Drood (unfinished).', 'The Pickwick Papers … The Mystery of Edwin Drood (bitmemiş).']),
  card('bk-smi-6', 'smi-06', ['Dickens: what comes after Barnaby Rudge?', 'Dickens: Barnaby Rudge’dan sonra ne gelir?'], ['A Christmas Carol.', 'A Christmas Carol.']),
  card('bk-smi-7', 'smi-08', ['Smile vs Holmes’ brain attic?', 'Smile vs Holmes’un beyin tavan arası?'], ['More knowledge gives more hooks — keep learning, build more journeys.', 'Daha çok bilgi daha çok kanca verir — öğrenmeye devam et, daha çok yolculuk kur.']),
];

export const SMILE: BookDef = {
  id: 'smile', title: 'The Memory Palace', author: 'Lewis Smile', year: 2018,
  short: L('The Memory Palace', 'The Memory Palace'),
  blurb: L('A short, hands-on book: one story places Shakespeare’s 37 plays along a route from your bed to the theatre; then you build your own route for Dickens’ 20 novels.', 'Kısa ve uygulamalı bir kitap: tek bir hikâye Shakespeare’in 37 oyununu yatağından tiyatroya uzanan bir güzergâha yerleştirir; sonra Dickens’ın 20 romanı için kendi güzergâhını kurarsın.'),
  chapters, techniques, cards,
  gaps: [
    gap(['The Shakespeare and Dickens stories (full text)', 'Shakespeare ve Dickens hikâyeleri (tam metin)'], 'partial', ['Not reproduced (copyright). Each stop keeps the title and a short cue in our own words; the route trainer replaces the story.', 'Çoğaltılmadı (telif). Her durakta başlık ve kendi sözlerimizle kısa bir ipucu var; hikâyenin yerini güzergâh antrenörü alıyor.']),
    gap(['Test Yourself — the book’s exact 25 questions', 'Kendini Sına — kitabın tam 25 sorusu'], 'partial', ['The same kinds of questions are generated for every stop instead of copying the list.', 'Liste kopyalanmak yerine her durak için aynı türde sorular üretiliyor.']),
  ],
  readOn: '2026-12-12',
};
