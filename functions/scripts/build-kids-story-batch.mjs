import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const editions = [
  {
    languageId: "ar",
    title: "مفتاح مكتبة الريح",
    summary: "تعثر سلمى وابن خالتها آدم على مفتاح غامض يقودهما إلى مكتبة قديمة تحمل حكايات القرية وأسرارها.",
    level: "قراءة قصصية · 10–12 سنة",
    pageTitle: "الملصق الأزرق",
    text: `في قرية عين الورق، كانت الريح تقرع النوافذ كل مساء.
عاشت سلمى، ذات الأحد عشر عامًا، قرب محطة القطار القديمة.
وكانت تحب جمع القصص من كبار السن.
في يوم خريفي، عادت من المدرسة مع ابن خالتها آدم.
أما سلمى فكانت تحمل دفترًا أزرق.
طار ملصق قديم من جدار المحطة.
استقر الملصق تحت مقعد خشبي.
ركض آدم ليمسكه قبل أن يطير ثانية.
لاحظت سلمى شيئًا يلمع تحته.
كان شيئًا صغيرًا ملفوفًا بقماش أزرق.
فتحا القماش بحذر شديد.
ظهرت قطعة نحاسية على شكل ورقة.
قال آدم إنها مفتاح صغير.
نظرت سلمى إلى الملصق المتجعد.
كان يحمل صورة عربة قطار قديمة.
وتحت الصورة كلمات باهتة جدًا.
قرأت سلمى بصوت هادئ: مكتبة الريح.
لم يسمع أحد بهذا الاسم من قبل.
حتى معلمة التاريخ لم تعرفه.
لمعت القطعة النحاسية تحت ضوء الغروب.
ثم تحركت إبرة صغيرة فوقها.
أشارت الإبرة نحو السكة المهجورة.
قاد الفضول الطفلين إلى بوابة المحطة.
وجدوا البوابة مفتوحة قليلًا.
دخلت سلمى أولًا وهي تمسك دفترها.
تبعها آدم وهو ينظر خلفه.
كان الغبار يغطي المقاعد القديمة.
سمعا صفيرًا بعيدًا يشبه نغمة قصيرة.
جاء الصوت من عربة متوقفة في الظل.
لم تكن العربة موجودة في الصباح.
اقتربا منها بخطوات بطيئة.
كان بابها يحمل رسمة شجرة.
وتحت الشجرة سبعة نجوم صغيرة.
جرّب آدم المفتاح في القفل.
لم يدخل المفتاح في الفتحة.
قلبته سلمى بين أصابعها.
وجدت على رأسه علامة ورقة.
كانت العلامة تشبه الصورة على القماش.
أدارت المفتاح إلى الجهة الأخرى.
انفتح القفل بصوت لطيف.
لم يصر الباب ولم يهتز.
انزلق وحده كأنه ينتظرهما.
ظهرت داخل العربة رفوف مليئة بالكتب.
لكن الكتب كانت تطفو فوق الرفوف.
لم تلمس أي كتاب الأرض.
كان في وسط المكان مصباح زجاجي صغير.
أضاء المصباح حين دخلا.
وعلى الطاولة كتاب مفتوح.
لم تظهر فيه كلمات في البداية.
وضعت سلمى دفترها بجانبه.
ظهرت كتابة ذهبية على الصفحة.
قال آدم إنه لم يرَ شيئًا كهذا.
بدأت الحروف تتحرك مثل أسراب الفراشات.
ثم استقرت في سطر واحد.
قرأته سلمى ببطء شديد.
من يحمل الحكايات إلى القرية؟
نظر الطفلان أحدهما إلى الآخر.
كان السؤال بسيطًا، لكن جوابه صعب.
فتح آدم نافذة العربة قليلًا.
دخلت نسمة تحمل رائحة المطر.
تحركت الكتب نحو النافذة.
وخفق غلاف الكتاب مثل جناح.
تذكرت سلمى جدتها هدى.
كانت الجدة تحكي كل ليلة قصة جديدة.
لكنها لم تعد تحكي منذ مرضها.
قالت سلمى إن القصص لا تختفي.
فهي تختبئ في الذاكرة أحيانًا.
ابتسم المصباح وازداد ضوؤه.
ظهرت خريطة صغيرة بجانب الكتاب.
رسمت الخريطة شوارع القرية وساحتها.
وكانت هناك خمس علامات على الطرق.
تحمل العلامة الأولى شكل رغيف.
أما الثانية فكانت على هيئة جرس.
والثالثة تشبه شجرة تين.
والرابعة كانت نافذة مفتوحة.
والخامسة نجمة زرقاء.
سأل آدم لماذا توجد خمس علامات.
أجاب الكتاب بسطر جديد.
لكل حكاية باب يحتاج إلى مستمع.
وفجأة سمعا طرقًا عند باب العربة.
لم يكن الطرق قويًا أو مخيفًا.
فتح آدم الباب بحذر.
وجد فتاة صغيرة اسمها نور.
كانت نور تحمل كتابًا ممزقًا.
قالت إنها تبحث عن حكاية أمها.
اختفى كتابها المفضل قبل سنوات.
عرفت سلمى أن المهمة بدأت الآن.
أعادت المفتاح إلى القماش الأزرق.
ووضعت الخريطة داخل دفترها.
طلبت من نور أن ترافقهما.
وافق آدم، لكنه أصر على العودة قبل العشاء.
ضحكت سلمى ووعدته ألا يتأخرا.
خرج الثلاثة من العربة إلى الرصيف.
تحركت الكتب خلفهم كأنها سرب من الطيور.
وعند البوابة، توقفت الريح فجأة.
ظهرت على الملصق كلمة جديدة.
كانت تقول: ابحثوا عن أول مستمع.
رفعت سلمى عينيها نحو القرية.
بدأت الأضواء تلمع في النوافذ.
وأدركت أن الحكاية الأولى تنتظرهم.`,
  },
  {
    languageId: "en",
    title: "The Wind Library's Key",
    summary: "Salma and her cousin Adam find a mysterious key that leads to an old library filled with their village's stories and secrets.",
    level: "Story reading · ages 10–12",
    pageTitle: "The Blue Poster",
    text: `In the village of Ain al-Waraq, the wind tapped on windows every evening.
Eleven-year-old Salma lived near the old railway station.
She loved collecting stories from older people.
One autumn day, she walked home from school with her cousin Adam.
Salma carried a blue notebook.
An old poster flew off the station wall.
It landed beneath a wooden bench.
Adam ran to catch it before it flew away again.
Salma noticed something shining underneath.
It was a small object wrapped in blue cloth.
They carefully opened the cloth.
A brass piece shaped like a leaf appeared.
Adam said it was a tiny key.
Salma studied the crumpled poster.
It showed an old railway carriage.
Faded words sat beneath the picture.
Salma read them softly: The Wind Library.
No one had ever heard that name.
Even the history teacher did not know it.
The brass piece gleamed in the sunset.
Then a tiny needle moved across it.
The needle pointed toward the abandoned tracks.
Curiosity led the children to the station gate.
They found the gate slightly open.
Salma went in first, holding her notebook.
Adam followed and glanced behind him.
Dust covered the old seats.
They heard a distant whistle like a short tune.
The sound came from a carriage in the shadows.
The carriage had not been there that morning.
They approached it with slow steps.
A picture of a tree marked its door.
Seven tiny stars sat beneath the tree.
Adam tried the key in the lock.
The key would not fit the opening.
Salma turned it between her fingers.
She found a leaf symbol on its head.
It matched the picture on the cloth.
She turned the key the other way.
The lock opened with a gentle sound.
The door did not creak or shake.
It slid aside as if it had been waiting.
Shelves full of books appeared inside the carriage.
Yet the books floated above the shelves.
Not one book touched the floor.
A small glass lamp stood in the middle.
The lamp lit up when they entered.
An open book rested on the table.
At first, no words appeared on its page.
Salma placed her notebook beside it.
Golden writing appeared across the page.
Adam said he had never seen anything like it.
The letters moved like flocks of butterflies.
Then they settled into a single line.
Salma read it very slowly.
Who will carry the stories to the village?
The children looked at each other.
The question was simple, but its answer was hard.
Adam opened a window in the carriage a little.
A breeze carrying the smell of rain came in.
The books drifted toward the window.
The book cover fluttered like a wing.
Salma remembered her grandmother Huda.
Grandmother used to tell a new story every night.
But she had stopped telling stories after she became ill.
Salma said that stories never truly disappear.
Sometimes they hide inside a memory.
The lamp smiled and glowed more brightly.
A small map appeared beside the book.
It showed the village streets and its square.
Five marks appeared along the roads.
The first mark looked like a loaf of bread.
The second was shaped like a bell.
The third looked like a fig tree.
The fourth was an open window.
The fifth was a blue star.
Adam asked why there were five marks.
The book answered with a new line.
Every story has a door that needs a listener.
Suddenly, someone knocked on the carriage door.
The knock was not loud or frightening.
Adam opened the door carefully.
A little girl named Noor stood there.
She was carrying a torn book.
She said she was looking for her mother's story.
Her favorite book had disappeared years ago.
Salma knew the mission had begun.
She put the key back in the blue cloth.
She tucked the map inside her notebook.
She asked Noor to come with them.
Adam agreed but insisted they return before dinner.
Salma laughed and promised they would not be late.
The three children left the carriage for the platform.
The books followed them like a flock of birds.
At the gate, the wind suddenly stopped.
A new word appeared on the poster.
It said: Find the first listener.
Salma looked toward the village.
Lights began to shine in the windows.
She realized the first story was waiting for them.`,
  },
  {
    languageId: "fr",
    title: "La clé de la bibliothèque du vent",
    summary: "Salma et son cousin Adam découvrent une clé mystérieuse qui les conduit à une vieille bibliothèque remplie des histoires et des secrets du village.",
    level: "Lecture d’histoires · 10–12 ans",
    pageTitle: "L’affiche bleue",
    text: `Dans le village d’Aïn al-Waraq, le vent frappait aux fenêtres chaque soir.
Salma, âgée de onze ans, vivait près de l’ancienne gare.
Elle adorait recueillir les histoires des personnes âgées.
Un jour d’automne, elle rentra de l’école avec son cousin Adam.
Salma tenait un carnet bleu.
Une vieille affiche s’envola du mur de la gare.
Elle atterrit sous un banc en bois.
Adam courut pour l’attraper avant qu’elle ne reparte.
Salma remarqua quelque chose qui brillait dessous.
C’était un petit objet enveloppé dans un tissu bleu.
Ils ouvrirent le tissu avec beaucoup de précaution.
Une pièce en laiton en forme de feuille apparut.
Adam dit que c’était une minuscule clé.
Salma observa l’affiche toute froissée.
Elle représentait un ancien wagon de train.
Des mots presque effacés se trouvaient sous l’image.
Salma les lut doucement : la Bibliothèque du vent.
Personne n’avait jamais entendu ce nom.
Même le professeur d’histoire ne le connaissait pas.
La pièce en laiton brilla dans le soleil couchant.
Puis une petite aiguille bougea sur sa surface.
L’aiguille indiquait les voies abandonnées.
Les enfants, poussés par la curiosité, gagnèrent le portail.
Ils le trouvèrent légèrement ouvert.
Salma entra la première en tenant son carnet.
Adam la suivit en regardant derrière lui.
De la poussière recouvrait les vieux sièges.
Ils entendirent au loin un sifflement comme une courte mélodie.
Le son venait d’un wagon dans l’ombre.
Ce wagon n’était pas là le matin.
Ils s’en approchèrent à petits pas.
Un dessin d’arbre ornait sa porte.
Sept petites étoiles se trouvaient sous l’arbre.
Adam essaya la clé dans la serrure.
La clé n’entrait pas dans l’ouverture.
Salma la tourna entre ses doigts.
Elle trouva un symbole de feuille sur sa tête.
Il ressemblait à celui du tissu.
Elle retourna la clé.
La serrure s’ouvrit dans un doux murmure.
La porte ne grinça pas et ne trembla pas.
Elle glissa de côté comme si elle les attendait.
Des étagères pleines de livres apparurent dans le wagon.
Pourtant, les livres flottaient au-dessus des étagères.
Aucun livre ne touchait le sol.
Une petite lampe en verre se tenait au milieu.
Elle s’alluma quand les enfants entrèrent.
Un livre ouvert reposait sur la table.
Au début, aucune parole n’apparaissait sur sa page.
Salma posa son carnet à côté.
Des mots dorés apparurent sur la page.
Adam dit qu’il n’avait jamais rien vu de pareil.
Les lettres bougèrent comme des vols de papillons.
Puis elles formèrent une seule ligne.
Salma la lut très lentement.
Qui portera les histoires jusqu’au village ?
Les enfants se regardèrent.
La question était simple, mais la réponse difficile.
Adam entrouvrit une fenêtre du wagon.
Une brise portant l’odeur de la pluie entra.
Les livres dérivèrent vers la fenêtre.
La couverture du livre battit comme une aile.
Salma se souvint de sa grand-mère Huda.
Chaque soir, sa grand-mère racontait une nouvelle histoire.
Mais elle avait cessé depuis qu’elle était malade.
Salma dit que les histoires ne disparaissent jamais vraiment.
Elles se cachent parfois dans un souvenir.
La lampe sourit et brilla davantage.
Une petite carte apparut près du livre.
Elle montrait les rues et la place du village.
Cinq signes apparaissaient le long des chemins.
Le premier ressemblait à une miche de pain.
Le deuxième avait la forme d’une cloche.
Le troisième ressemblait à un figuier.
Le quatrième était une fenêtre ouverte.
Le cinquième était une étoile bleue.
Adam demanda pourquoi il y avait cinq signes.
Le livre répondit par une nouvelle phrase.
Chaque histoire a une porte qui attend un auditeur.
Soudain, quelqu’un frappa à la porte du wagon.
Le coup n’était ni fort ni effrayant.
Adam ouvrit prudemment.
Une petite fille appelée Nour se tenait là.
Elle portait un livre déchiré.
Elle cherchait l’histoire de sa mère, expliqua-t-elle.
Son livre préféré avait disparu des années auparavant.
Salma comprit que leur mission commençait.
Elle remit la clé dans le tissu bleu.
Elle glissa la carte dans son carnet.
Elle demanda à Nour de les accompagner.
Adam accepta, mais exigea de rentrer avant le dîner.
Salma rit et promit qu’ils ne seraient pas en retard.
Les trois enfants quittèrent le wagon et rejoignirent le quai.
Les livres les suivirent comme une volée d’oiseaux.
Au portail, le vent s’arrêta brusquement.
Un nouveau mot apparut sur l’affiche.
Il disait : trouvez le premier auditeur.
Salma leva les yeux vers le village.
Des lumières commencèrent à briller aux fenêtres.
Elle comprit que la première histoire les attendait.`,
  },
  {
    languageId: "de",
    title: "Der Schlüssel der Windbibliothek",
    summary: "Salma und ihr Cousin Adam finden einen geheimnisvollen Schlüssel, der sie zu einer alten Bibliothek voller Geschichten und Geheimnisse ihres Dorfes führt.",
    level: "Geschichten lesen · 10–12 Jahre",
    pageTitle: "Das blaue Plakat",
    text: `Im Dorf Ain al-Waraq klopfte der Wind jeden Abend an die Fenster.
Die elfjährige Salma wohnte nahe dem alten Bahnhof.
Sie sammelte gern Geschichten von älteren Menschen.
An einem Herbsttag ging sie mit ihrem Cousin Adam von der Schule nach Hause.
Salma hielt ein blaues Notizbuch in der Hand.
Ein altes Plakat löste sich von der Bahnhofsmauer.
Es landete unter einer Holzbank.
Adam lief los, um es festzuhalten.
Salma bemerkte darunter etwas Glänzendes.
Es war ein kleiner Gegenstand in blauem Stoff.
Sie öffneten den Stoff sehr vorsichtig.
Ein Messingstück in Blattform kam zum Vorschein.
Adam sagte, es sei ein winziger Schlüssel.
Salma betrachtete das zerknitterte Plakat.
Darauf war ein alter Eisenbahnwagen abgebildet.
Unter dem Bild standen verblasste Wörter.
Salma las leise: Die Windbibliothek.
Niemand hatte diesen Namen je gehört.
Nicht einmal der Geschichtslehrer kannte ihn.
Das Messingstück glänzte im Licht des Sonnenuntergangs.
Dann bewegte sich eine kleine Nadel darauf.
Die Nadel zeigte zu den verlassenen Gleisen.
Neugierig gingen die Kinder zum Bahnhofstor.
Sie fanden das Tor einen Spalt geöffnet.
Salma ging mit ihrem Notizbuch zuerst hinein.
Adam folgte ihr und blickte zurück.
Staub bedeckte die alten Sitze.
Sie hörten in der Ferne einen kurzen, pfeifenden Ton.
Das Geräusch kam aus einem Wagen im Schatten.
Am Morgen hatte dieser Wagen noch nicht dort gestanden.
Langsam näherten sie sich ihm.
Eine Baumzeichnung schmückte seine Tür.
Unter dem Baum waren sieben kleine Sterne.
Adam probierte den Schlüssel im Schloss aus.
Der Schlüssel passte nicht in die Öffnung.
Salma drehte ihn zwischen ihren Fingern.
Auf seinem Kopf entdeckte sie ein Blattsymbol.
Es sah genauso aus wie das Zeichen auf dem Stoff.
Sie drehte den Schlüssel um.
Das Schloss öffnete sich mit einem sanften Ton.
Die Tür knarrte nicht und wackelte nicht.
Sie glitt auf, als hätte sie auf die Kinder gewartet.
Im Wagen erschienen Regale voller Bücher.
Doch die Bücher schwebten über den Regalen.
Kein einziges Buch berührte den Boden.
In der Mitte stand eine kleine Glaslampe.
Als die Kinder eintraten, leuchtete sie auf.
Ein offenes Buch lag auf dem Tisch.
Zuerst war kein einziges Wort auf der Seite zu sehen.
Salma legte ihr Notizbuch daneben.
Goldene Schrift erschien auf der Seite.
Adam sagte, so etwas habe er noch nie gesehen.
Die Buchstaben bewegten sich wie Schmetterlingsschwärme.
Dann ordneten sie sich zu einer Zeile.
Salma las sie ganz langsam vor.
Wer bringt die Geschichten ins Dorf?
Die Kinder sahen einander an.
Die Frage war einfach, aber die Antwort schwierig.
Adam öffnete ein Fenster des Wagens ein wenig.
Eine nach Regen duftende Brise strömte herein.
Die Bücher schwebten zum Fenster.
Der Buchdeckel flatterte wie ein Flügel.
Salma erinnerte sich an ihre Großmutter Huda.
Früher erzählte die Großmutter jeden Abend eine neue Geschichte.
Doch seit ihrer Krankheit erzählte sie keine mehr.
Salma sagte, Geschichten verschwänden niemals ganz.
Manchmal versteckten sie sich in einer Erinnerung.
Die Lampe lächelte und leuchtete heller.
Neben dem Buch erschien eine kleine Karte.
Sie zeigte die Straßen und den Platz des Dorfes.
Fünf Zeichen lagen entlang der Wege.
Das erste Zeichen sah wie ein Brotlaib aus.
Das zweite hatte die Form einer Glocke.
Das dritte ähnelte einem Feigenbaum.
Das vierte war ein offenes Fenster.
Das fünfte war ein blauer Stern.
Adam fragte, warum es fünf Zeichen gab.
Das Buch antwortete mit einer neuen Zeile.
Jede Geschichte hat eine Tür, die auf Zuhörer wartet.
Plötzlich klopfte jemand an die Wagentür.
Das Klopfen war weder laut noch unheimlich.
Adam öffnete vorsichtig die Tür.
Ein kleines Mädchen namens Noor stand davor.
Sie hielt ein zerrissenes Buch in den Händen.
Sie suche die Geschichte ihrer Mutter, sagte sie.
Ihr Lieblingsbuch war vor Jahren verschwunden.
Salma wusste, dass ihre Aufgabe begonnen hatte.
Sie legte den Schlüssel zurück in den blauen Stoff.
Die Karte steckte sie in ihr Notizbuch.
Sie bat Noor, sie zu begleiten.
Adam stimmte zu, wollte aber vor dem Abendessen zurück sein.
Salma lachte und versprach, dass sie pünktlich wären.
Die drei Kinder verließen den Wagen und gingen zum Bahnsteig.
Die Bücher folgten ihnen wie ein Vogelschwarm.
Am Tor hörte der Wind plötzlich auf.
Auf dem Plakat erschien ein neues Wort.
Dort stand: Findet den ersten Zuhörer.
Salma blickte zum Dorf hinüber.
Lichter begannen in den Fenstern zu leuchten.
Sie begriff, dass die erste Geschichte auf sie wartete.`,
  },
];

const sentenceCount = (text) => text.trim().split(/\r?\n/u).length;
if (editions.some((edition) => sentenceCount(edition.text) !== 100)) {
  const counts = editions.map((edition) => `${edition.languageId}: ${sentenceCount(edition.text)}`).join(", ");
  throw new Error(`كل نسخة لغوية من الصفحة الأولى يجب أن تحتوي 100 جملة بالضبط (${counts}).`);
}

const batch = {
  schemaVersion: 1,
  batch: {
    id: "kids-wind-library-page-001",
    title: "مكتبة الريح: الصفحة الأولى للأطفال",
    languageId: "ar",
    instructionLanguageId: "ar",
    createdAt: "2026-01-27",
    status: "published",
  },
  pathways: [],
  foundations: [],
  items: editions.map((edition) => ({
    id: `${edition.languageId}-kids-wind-library-001`,
    contentType: "story",
    origin: "ai_original",
    title: edition.title,
    languageId: edition.languageId,
    audience: "children",
    ageRange: "10–12",
    author: "تأليف أصلي لمنصة نبض",
    translator: edition.languageId === "ar" ? "لا ينطبق؛ النص الأصلي" : "ترجمة أصلية لمنصة نبض",
    summary: edition.summary,
    level: edition.level,
    cover: "🗝️",
    pageCount: 1,
    plannedPageCount: 50,
    license_proof: "original_platform_content",
    source_name: "عمل أصلي لمنصة نبض",
    source_url: "",
    reviewed_at: "2026-01-27",
    is_published: true,
    parts: [{
      id: "part-1",
      title: edition.languageId === "ar" ? "الجزء الأول: المفتاح الأزرق" : "Part 1: The Blue Key",
      chapters: [{
        id: "page-01",
        title: edition.pageTitle,
        text: edition.text.trim(),
      }],
    }],
  })),
};

const json = `${JSON.stringify(batch, null, 2)}\n`;
const sourceDirectory = path.join(root, "data", "curriculum");
const publicDirectory = path.join(root, "public", "data", "curriculum");
const batchFile = "kids-wind-library-001.json";
const manifest = {
  files: ["adult-tide-atlas-001.json", batchFile],
};

await fs.writeFile(path.join(sourceDirectory, batchFile), json);
await fs.writeFile(path.join(publicDirectory, batchFile), json);
await fs.writeFile(path.join(sourceDirectory, "stories-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
await fs.writeFile(path.join(publicDirectory, "stories-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Generated ${batch.items.length} translated editions with ${batch.items.length * 100} sentences.`);
