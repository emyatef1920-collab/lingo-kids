export const languages = [
  { id: "ar", label: "العربية", speechCode: "ar-SA" },
  { id: "en", label: "الإنجليزية", speechCode: "en-US" },
  { id: "de", label: "الألمانية", speechCode: "de-DE" },
  { id: "fr", label: "الفرنسية", speechCode: "fr-FR" }
];

const childCurriculum = {
  ar: {
    beginner: {
      lessons: [
        { id: "greetings", title: "كلمات الترحيب", content: "مرحبًا! اسمي ليان. كيف حالك؟ أنا بخير، شكرًا." },
                { id: "colors", title: "الألوان حولنا", content: "هذه زهرة حمراء، والسماء زرقاء، والعشب أخضر." },
        { id: "nature", title: "الطبيعة الجميلة", content: "الجبل عالٍ، والبحر واسع، والأشجار خضراء وجميلة." }
      ],
      tests: [{ id: "greetings-quiz", title: "اختبار التحية والألوان", questions: [
        { prompt: "ما لون السماء؟", choices: ["أخضر", "أزرق", "أحمر"], answerIndex: 1 },
        { prompt: "كيف هو الجبل؟", choices: ["صغير", "واسع", "عالٍ"], answerIndex: 2 }
      ] }]

    },
    intermediate: {
      lessons: [
        { id: "forest-animals", title: "حيوانات الغابة", content: "الثعلب سريع، والأرنب صغير، والدب يحب العسل." },
        { id: "space-adventure", title: "مغامرة في الفضاء", content: "نستكشف كوكبًا جديدًا ونشاهد النجوم معًا." }
      ],
      tests: [{ id: "animals-quiz", title: "اختبار حيوانات الغابة", questions: [{ prompt: "أي حيوان يحب العسل؟", choices: ["الدب", "الأرنب", "الثعلب"], answerIndex: 0 }] }]
    }
  },
  en: {
    beginner: {
      lessons: [
        { id: "greetings", title: "Friendly Greetings", content: "Hello! My name is Lina. How are you? I am fine, thank you." },
                { id: "colors", title: "Colors Around Us", content: "This flower is red, the sky is blue, and the grass is green." },
        { id: "nature", title: "Beautiful Nature", content: "The mountain is high, the sea is wide, and the trees are green and beautiful." }
      ],
      tests: [{ id: "greetings-quiz", title: "Greetings and Colors Quiz", questions: [
        { prompt: "What color is the sky?", choices: ["Green", "Blue", "Red"], answerIndex: 1 },
        { prompt: "How is the mountain?", choices: ["Small", "Wide", "High"], answerIndex: 2 }
      ] }]

    },
    intermediate: {
      lessons: [
        { id: "forest-animals", title: "Forest Animals", content: "The fox is quick, the rabbit is small, and the bear likes honey." },
        { id: "space-adventure", title: "A Space Adventure", content: "We explore a new planet and watch the stars together." }
      ],
      tests: [{ id: "animals-quiz", title: "Forest Animals Quiz", questions: [{ prompt: "Which animal likes honey?", choices: ["The bear", "The rabbit", "The fox"], answerIndex: 0 }] }]
    }
  },
  de: {
    beginner: {
      lessons: [
        { id: "greetings", title: "Freundliche Grüße", content: "Hallo! Ich heiße Lina. Wie geht es dir? Mir geht es gut, danke." },
        { id: "colors", title: "Farben um uns herum", content: "Diese Blume ist rot, der Himmel ist blau und das Gras ist grün." }
      ],
      tests: [{ id: "greetings-quiz", title: "Grüße und Farben", questions: [{ prompt: "Welche Farbe hat der Himmel?", choices: ["Grün", "Blau", "Rot"], answerIndex: 1 }] }]
    },
    intermediate: {
      lessons: [
        { id: "forest-animals", title: "Tiere im Wald", content: "Der Fuchs ist schnell, der Hase ist klein und der Bär mag Honig." },
        { id: "space-adventure", title: "Ein Abenteuer im Weltall", content: "Wir erkunden einen neuen Planeten und beobachten die Sterne." }
      ],
      tests: [{ id: "animals-quiz", title: "Tiere im Wald", questions: [{ prompt: "Welches Tier mag Honig?", choices: ["Der Bär", "Der Hase", "Der Fuchs"], answerIndex: 0 }] }]
    }
  },
  fr: {
    beginner: {
      lessons: [
        { id: "greetings", title: "Les salutations", content: "Bonjour ! Je m'appelle Lina. Comment vas-tu ? Je vais bien, merci." },
        { id: "colors", title: "Les couleurs autour de nous", content: "Cette fleur est rouge, le ciel est bleu et l'herbe est verte." }
      ],
      tests: [{ id: "greetings-quiz", title: "Salutations et couleurs", questions: [{ prompt: "De quelle couleur est le ciel ?", choices: ["Vert", "Bleu", "Rouge"], answerIndex: 1 }] }]
    },
    intermediate: {
      lessons: [
        { id: "forest-animals", title: "Les animaux de la forêt", content: "Le renard est rapide, le lapin est petit et l'ours aime le miel." },
        { id: "space-adventure", title: "Une aventure dans l'espace", content: "Nous explorons une nouvelle planète et regardons les étoiles." }
      ],
      tests: [{ id: "animals-quiz", title: "Les animaux de la forêt", questions: [{ prompt: "Quel animal aime le miel ?", choices: ["L'ours", "Le lapin", "Le renard"], answerIndex: 0 }] }]
    }
  }
};

const adultCurriculum = {
  ar: {
    beginner: {
      lessons: [
        { id: "introductions", title: "التعارف وتقديم النفس", content: "أنا سارة. أعيش في جدة وأتعلم لغة جديدة. يسعدني لقاؤك." },
        { id: "daily-words", title: "كلمات الحياة اليومية", content: "أذهب إلى العمل صباحًا، ثم أعود إلى المنزل مساءً." }
      ],
      tests: [{ id: "introductions-test", title: "اختبار التعارف", questions: [{ prompt: "أي جملة تقدم المتحدث؟", choices: ["أنا سارة.", "إلى اللقاء.", "الجو جميل."], answerIndex: 0 }] }]
    },
    elementary: {
      lessons: [
        { id: "daily-routine", title: "الروتين اليومي", content: "أستيقظ مبكرًا، أتناول الإفطار، ثم أذهب إلى عملي بالحافلة." },
        { id: "directions", title: "السؤال عن الاتجاهات", content: "انعطف يمينًا عند الإشارة، وستجد المكتبة بجوار الحديقة." }
      ],
      tests: [{ id: "directions-test", title: "اختبار الاتجاهات", questions: [{ prompt: "أين تقع المكتبة؟", choices: ["بجوار الحديقة", "داخل الحافلة", "فوق الإشارة"], answerIndex: 0 }] }]
    },
    intermediate: {
      lessons: [
        { id: "past-experiences", title: "التحدث عن التجارب", content: "زرت مدينة جديدة العام الماضي، وتعلمت الكثير عن تاريخها." },
        { id: "expressing-opinions", title: "التعبير عن الرأي", content: "أرى أن القراءة توسع المعرفة، لأنها تتيح لنا استكشاف أفكار مختلفة." }
      ],
      tests: [{ id: "opinions-test", title: "اختبار التعبير عن الرأي", questions: [{ prompt: "ما العبارة التي تقدم رأيًا؟", choices: ["أرى أن القراءة مفيدة.", "الكتاب على الطاولة.", "الساعة الثالثة."], answerIndex: 0 }] }]
    },
    advanced: {
      lessons: [
        { id: "critical-reading", title: "القراءة النقدية", content: "قارن بين حجج الكاتب والأدلة التي يقدمها، ثم قيّم مدى اتساق النتائج." },
        { id: "formal-discussion", title: "النقاش الرسمي", content: "مع تقديري للرأي المطروح، تشير المعطيات إلى نتيجة مختلفة للأسباب التالية." }
      ],
      tests: [{ id: "critical-reading-test", title: "اختبار القراءة النقدية", questions: [{ prompt: "ما الخطوة الأنسب لتقييم حجة؟", choices: ["مقارنة الحجة بالأدلة", "تجاهل النتائج", "تكرار العنوان"], answerIndex: 0 }] }]
    }
  },
  en: {
    beginner: {
      lessons: [
        { id: "introductions", title: "Introductions", content: "I am Sara. I live in Jeddah and I am learning a new language. Nice to meet you." },
        { id: "daily-words", title: "Everyday Words", content: "I go to work in the morning, then I return home in the evening." }
      ],
      tests: [{ id: "introductions-test", title: "Introductions Quiz", questions: [{ prompt: "Which sentence introduces the speaker?", choices: ["I am Sara.", "Goodbye.", "The weather is nice."], answerIndex: 0 }] }]
    },
    elementary: {
      lessons: [
        { id: "daily-routine", title: "Daily Routines", content: "I wake up early, have breakfast, and take the bus to work." },
        { id: "directions", title: "Asking for Directions", content: "Turn right at the traffic light. The library is next to the park." }
      ],
      tests: [{ id: "directions-test", title: "Directions Quiz", questions: [{ prompt: "Where is the library?", choices: ["Next to the park", "Inside the bus", "Above the traffic light"], answerIndex: 0 }] }]
    },
    intermediate: {
      lessons: [
        { id: "past-experiences", title: "Talking About Experiences", content: "I visited a new city last year and learned a lot about its history." },
        { id: "expressing-opinions", title: "Expressing Opinions", content: "I believe reading broadens our knowledge because it lets us explore different ideas." }
      ],
      tests: [{ id: "opinions-test", title: "Opinions Quiz", questions: [{ prompt: "Which phrase introduces an opinion?", choices: ["I believe reading is useful.", "The book is on the table.", "It is three o'clock."], answerIndex: 0 }] }]
    },
    advanced: {
      lessons: [
        { id: "critical-reading", title: "Critical Reading", content: "Compare the author's claims with the evidence, then assess whether the conclusions follow." },
        { id: "formal-discussion", title: "Formal Discussion", content: "While I appreciate the point raised, the evidence suggests a different conclusion for the following reasons." }
      ],
      tests: [{ id: "critical-reading-test", title: "Critical Reading Quiz", questions: [{ prompt: "How should you evaluate an argument?", choices: ["Compare its claims with evidence", "Ignore the conclusion", "Repeat the heading"], answerIndex: 0 }] }]
    }
  },
  de: {
    beginner: {
      lessons: [
        { id: "introductions", title: "Sich vorstellen", content: "Ich heiße Sara. Ich wohne in Dschidda und lerne eine neue Sprache. Schön, dich kennenzulernen." },
        { id: "daily-words", title: "Wörter aus dem Alltag", content: "Morgens gehe ich zur Arbeit und abends komme ich nach Hause." }
      ],
      tests: [{ id: "introductions-test", title: "Vorstellungen", questions: [{ prompt: "Welcher Satz stellt die Person vor?", choices: ["Ich heiße Sara.", "Auf Wiedersehen.", "Das Wetter ist schön."], answerIndex: 0 }] }]
    },
    elementary: {
      lessons: [
        { id: "daily-routine", title: "Der Tagesablauf", content: "Ich stehe früh auf, frühstücke und fahre mit dem Bus zur Arbeit." },
        { id: "directions", title: "Nach dem Weg fragen", content: "Biegen Sie an der Ampel rechts ab. Die Bibliothek ist neben dem Park." }
      ],
      tests: [{ id: "directions-test", title: "Wegbeschreibung", questions: [{ prompt: "Wo ist die Bibliothek?", choices: ["Neben dem Park", "Im Bus", "Über der Ampel"], answerIndex: 0 }] }]
    },
    intermediate: {
      lessons: [
        { id: "past-experiences", title: "Über Erfahrungen sprechen", content: "Letztes Jahr besuchte ich eine neue Stadt und lernte viel über ihre Geschichte." },
        { id: "expressing-opinions", title: "Meinungen ausdrücken", content: "Ich finde, Lesen erweitert unser Wissen, weil wir dadurch neue Ideen entdecken." }
      ],
      tests: [{ id: "opinions-test", title: "Meinungen ausdrücken", questions: [{ prompt: "Welche Formulierung leitet eine Meinung ein?", choices: ["Ich finde Lesen nützlich.", "Das Buch liegt auf dem Tisch.", "Es ist drei Uhr."], answerIndex: 0 }] }]
    },
    advanced: {
      lessons: [
        { id: "critical-reading", title: "Kritisches Lesen", content: "Vergleichen Sie die Argumente des Autors mit den Belegen und prüfen Sie die Schlussfolgerungen." },
        { id: "formal-discussion", title: "Formelle Diskussion", content: "Obwohl ich den genannten Punkt schätze, sprechen die Belege aus den folgenden Gründen für ein anderes Ergebnis." }
      ],
      tests: [{ id: "critical-reading-test", title: "Kritisches Lesen", questions: [{ prompt: "Wie bewertet man ein Argument?", choices: ["Behauptungen mit Belegen vergleichen", "Das Ergebnis ignorieren", "Die Überschrift wiederholen"], answerIndex: 0 }] }]
    }
  },
  fr: {
    beginner: {
      lessons: [
        { id: "introductions", title: "Se présenter", content: "Je m'appelle Sara. J'habite à Djeddah et j'apprends une nouvelle langue. Enchantée !" },
        { id: "daily-words", title: "Les mots du quotidien", content: "Je vais au travail le matin, puis je rentre chez moi le soir." }
      ],
      tests: [{ id: "introductions-test", title: "Se présenter", questions: [{ prompt: "Quelle phrase présente la personne ?", choices: ["Je m'appelle Sara.", "Au revoir.", "Il fait beau."], answerIndex: 0 }] }]
    },
    elementary: {
      lessons: [
        { id: "daily-routine", title: "La routine quotidienne", content: "Je me lève tôt, je prends mon petit-déjeuner, puis je vais au travail en bus." },
        { id: "directions", title: "Demander son chemin", content: "Tournez à droite au feu. La bibliothèque se trouve à côté du parc." }
      ],
      tests: [{ id: "directions-test", title: "Demander son chemin", questions: [{ prompt: "Où se trouve la bibliothèque ?", choices: ["À côté du parc", "Dans le bus", "Au-dessus du feu"], answerIndex: 0 }] }]
    },
    intermediate: {
      lessons: [
        { id: "past-experiences", title: "Raconter ses expériences", content: "J'ai visité une nouvelle ville l'année dernière et j'ai découvert son histoire." },
        { id: "expressing-opinions", title: "Exprimer son opinion", content: "Je pense que la lecture enrichit nos connaissances et nous fait découvrir d'autres idées." }
      ],
      tests: [{ id: "opinions-test", title: "Exprimer une opinion", questions: [{ prompt: "Quelle phrase exprime une opinion ?", choices: ["Je pense que lire est utile.", "Le livre est sur la table.", "Il est trois heures."], answerIndex: 0 }] }]
    },
    advanced: {
      lessons: [
        { id: "critical-reading", title: "La lecture critique", content: "Comparez les arguments de l'auteur aux preuves, puis évaluez la cohérence de sa conclusion." },
        { id: "formal-discussion", title: "La discussion formelle", content: "Tout en respectant ce point de vue, les éléments présentés conduisent à une autre conclusion." }
      ],
      tests: [{ id: "critical-reading-test", title: "La lecture critique", questions: [{ prompt: "Comment évaluer un argument ?", choices: ["Comparer les idées aux preuves", "Ignorer la conclusion", "Répéter le titre"], answerIndex: 0 }] }]
    }
  }
};

const childStoryIds = {
  ar: { beginner: "moon-garden", intermediate: "arabic-forest" },
  en: { beginner: "brave-turtle", intermediate: "english-space" },
  de: { beginner: "wald-freunde", intermediate: "german-forest" },
  fr: { beginner: "petite-etoile", intermediate: "french-space" }
};

const adultStoryIds = {
  ar: { beginner: "arabic-first-day", elementary: "arabic-market", intermediate: "letters-from-sea", advanced: "arabic-horizon" },
  en: { beginner: "english-first-day", elementary: "english-market", intermediate: "english-seaside", advanced: "old-man-sea" },
  de: { beginner: "german-first-day", elementary: "german-market", intermediate: "der-besuch", advanced: "german-horizon" },
  fr: { beginner: "french-first-day", elementary: "french-market", intermediate: "french-journey", advanced: "la-parure" }
};

const novelIdsByLevel = {
  ar: { beginner: "demo-ar-adults", elementary: "demo-ar-adults", intermediate: "demo-ar-adults", advanced: "demo-ar-adults" },
  en: { beginner: "demo-en-adults", elementary: "demo-en-adults", intermediate: "demo-en-adults", advanced: "demo-en-adults" },
  de: { beginner: "demo-de-adults", elementary: "demo-de-adults", intermediate: "demo-de-adults", advanced: "demo-de-adults" },
  fr: { beginner: "demo-fr-adults", elementary: "demo-fr-adults", intermediate: "demo-fr-adults", advanced: "demo-fr-adults" }
};

const adultLevelInfo = {
  beginner: { label: "مبتدئ A1", description: "أساسيات اللغة والتواصل اليومي" },
  elementary: { label: "أساسي A2", description: "مواقف الحياة اليومية وبناء المفردات" },
  intermediate: { label: "متوسط B1", description: "التعبير عن الآراء وفهم النصوص" },
  advanced: { label: "متقدم B2", description: "نقاشات متقدمة وقراءة أدبية" }
};

export const childrenCourses = languages.map((language) => ({
  audience: "children",
  languageId: language.id,
  language: language.label,
  levels: ["beginner", "intermediate"].map((levelId) => ({
    id: levelId,
    label: levelId === "beginner" ? "المستوى الأول" : "المستوى الثاني",
    lessons: childCurriculum[language.id][levelId].lessons,
    tests: childCurriculum[language.id][levelId].tests,
    recommendedStories: [childStoryIds[language.id][levelId]],
    recommendedNovels: []
  }))
}));

export const adultCourses = languages.map((language) => ({
  audience: "adults",
  languageId: language.id,
  language: language.label,
  levels: Object.entries(adultLevelInfo).map(([levelId, level]) => ({
    id: levelId,
    label: level.label,
    description: level.description,
    lessons: adultCurriculum[language.id][levelId].lessons,
    tests: adultCurriculum[language.id][levelId].tests,
    recommendedStories: [adultStoryIds[language.id][levelId]],
    recommendedNovels: [novelIdsByLevel[language.id][levelId]]
  }))
}));
