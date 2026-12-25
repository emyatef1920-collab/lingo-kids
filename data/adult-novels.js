const REVIEW_DATE = "2026-12-26";
const PARTS_PER_NOVEL = 4;
const PAGES_PER_PART = 4;
const PAGES_PER_NOVEL = PARTS_PER_NOVEL * PAGES_PER_PART;
const SENTENCES_PER_PAGE = 12;

export const adultNovelGenres = [
  { id: "romance", label: "رومانسي", emoji: "🌹" },
  { id: "drama", label: "درامي", emoji: "🎭" },
  { id: "adventure", label: "مغامرات", emoji: "🧭" },
  { id: "mystery", label: "غموض", emoji: "🔍" }
];

const verbTable = {
  was: ["كان", "كانت"],
  walked: ["مشى", "مشت"],
  stopped: ["توقف", "توقفت"],
  looked: ["نظر", "نظرت"],
  smiled: ["ابتسم", "ابتسمت"],
  laughed: ["ضحك", "ضحكت"],
  said: ["قال", "قالت"],
  asked: ["سأل", "سألت"],
  answered: ["أجاب", "أجابت"],
  whispered: ["همس", "همست"],
  told: ["روى", "روت"],
  heard: ["سمع", "سمعت"],
  saw: ["رأى", "رأت"],
  found: ["وجد", "وجدت"],
  held: ["أمسك", "أمسكت"],
  carried: ["حمل", "حملت"],
  put: ["وضع", "وضعت"],
  opened: ["فتح", "فتحت"],
  closed: ["أغلق", "أغلقت"],
  read: ["قرأ", "قرأت"],
  wrote: ["كتب", "كتبت"],
  drew: ["رسم", "رسمت"],
  sat: ["جلس", "جلست"],
  stood: ["وقف", "وقفت"],
  waited: ["انتظر", "انتظرت"],
  returned: ["عاد", "عادت"],
  left: ["غادر", "غادرت"],
  followed: ["تبع", "تبعت"],
  turned: ["التفت", "التفتت"],
  felt: ["شعر", "شعرت"],
  thought: ["فكّر", "فكّرت"],
  remembered: ["تذكّر", "تذكّرت"],
  noticed: ["لاحظ", "لاحظت"],
  knew: ["عرف", "عرفت"],
  understood: ["فهم", "فهمت"],
  realized: ["أدرك", "أدركت"],
  decided: ["قرّر", "قرّرت"],
  searched: ["بحث", "بحثت"],
  prepared: ["جهّز", "جهّزت"],
  received: ["تلقّى", "تلقّت"],
  regretted: ["ندم", "ندمت"],
  discovered: ["اكتشف", "اكتشفت"],
  confessed: ["اعترف", "اعترفت"],
  pointed: ["أشار", "أشارت"],
  faced: ["واجه", "واجهت"],
  stumbled: ["تعثّر", "تعثّرت"],
  reached: ["وصل", "وصلت"],
  compared: ["قارن", "قارنت"],
  suspected: ["شكّ", "شكّت"],
  admitted: ["أقرّ", "أقرّت"],
  listened: ["استمع", "استمعت"],
  avoided: ["تجنّب", "تجنّبت"],
  talked: ["تحدّث", "تحدّثت"],
  shared: ["شارك", "شاركت"],
  met: ["التقى", "التقت"],
  crossed: ["عبر", "عبرت"],
  studied: ["تأمّل", "تأمّلت"],
  lost: ["فقد", "فقدت"],
  questioned: ["ناقش", "ناقشت"],
  exchanged: ["تبادل", "تبادلت"],
  compared: ["راجع", "راجعت"]
};

const dualKeys = [
  "walked", "stopped", "sat", "looked", "smiled", "laughed", "talked", "shared",
  "waited", "found", "decided", "stood", "returned", "met", "avoided", "crossed",
  "studied", "lost", "followed", "questioned", "understood", "exchanged", "compared"
];

const timesOfDay = [
  "في الصباح الباكر",
  "قبل الظهر",
  "بعد الظهر",
  "في العصر",
  "قرب الغروب",
  "في المساء",
  "في منتصف الليل",
  "عند الفجر"
];

const weatherList = [
  "السماء صافية",
  "غيمة خفيفة تعبر الأفق",
  "النسيم بارد قليلًا",
  "المطر يهمس على النوافذ",
  "الهواء يحمل رائحة المطر",
  "ضباب خفيف يلف المكان",
  "الشمس تميل نحو الغروب",
  "الليل يرخي سكونه"
];

const sceneTemplates = [
  "{time}، يبدو في {place} هدوء يشبه الانتظار، و{smell} يصل من بعيد.",
  "امتدّ ضوء {color} خفيف على أطراف {place}، بينما {weather}.",
  "مرّ {sound} في أرجاء {place}، ثم هدأ حتى عاد كل شيء إلى مكانه.",
  "كان {smell} حاضرًا في الهواء، و{weather}.",
  "على {place2}، كانت {motif} تلتقط آخر الضوء.",
  "من {place2} يظهر جزء من {place} لا يعرفه إلا من توقف طويلًا.",
  "في {place}، {sound} وحده يكسر السكون.",
  "ظلّ {smell} معلقًا في {place} حتى بعد أن هدأ كل شيء.",
  "{time}، مرّ {sound} خفيفًا فوق {place}، ثم عاد السكون.",
  "لم يكن في {place} سوى الضوء و{smell}، بينما {weather}.",
  "في {place}، كانت {motif} في مكانها كأنها تنتظر من يعرف معناها.",
  "في تلك اللحظة، توقّف كل شيء في {place}، ثم عاد إلى إيقاعه.",
  "{time}، بدا كل شيء في {place} أبطأ من المعتاد.",
  "قرب {place}، كان {object} يبدو جزءًا من المكان.",
  "على {place2}، كان {object} في انتظار من يعود.",
  "كانت الخطوات في {place} خفيفة، و{weather}."
];

const soloActions = [
  "{h_walked} {h_name} بخطوات بطيئة في {place}، كأنها تحسب المسافة بين فكرتين.",
  "{h_stopped} {h_name} أمام {place2}، ولم يكن هناك ما يستدعي العجلة.",
  "{h_looked} {h_name} إلى {motif} طويلًا، ثم {h_smiled} ببطء.",
  "{h_held} {h_name} {object} بحرص شديد.",
  "{h_whispered} {h_name} بكلمات قليلة، ثم {h_listened} إلى الصدى.",
  "{h_remembered} {h_name} شيئًا قديمًا، ثم {h_smiled} بهدوء.",
  "{h_noticed} {h_name} أن شيئًا واحدًا فقط تغيّر في {place}.",
  "{h_opened} {h_name} {object} ببطء، ثم {h_read} سطرًا واحدًا فقط.",
  "{h_wrote} {h_name} سطرًا قصيرًا على ورقة صغيرة، ثم {h_put} الورقة في جيب المعطف.",
  "{h_turned} {h_name} نحو {place2} عندما {h_heard} خطوة قريبة.",
  "{h_drew} {h_name} نفسًا عميقًا، ثم {h_smiled} رغم كل شيء.",
  "{h_felt} {h_name} أن الوقت يمضي أبطأ من المعتاد في {place}.",
  "{h_thought} {h_name} في أن {theme}، ثم {h_thought} مرة أخرى.",
  "{h_stood} {h_name} عند نافذة {place2}، وكان الضوء يمر ببطء.",
  "{h_knew} {h_name} أن {object} ليس مجرد شيء عابر.",
  "{h_sat} {h_name} على الحافة قليلًا، ثم {h_stood} من جديد.",
  "{h_listened} {h_name} إلى {sound} بعناية، كأن في الصوت رسالة.",
  "{h_put} {h_name} {object} في مكان آمن، ثم {h_looked} حول المكان مرة أخيرة.",
  "{h_searched} {h_name} في الذاكرة عن اسم قديم، ثم {h_smiled} بمرارة هادئة.",
  "{h_closed} {h_name} العينين لحظة، وعندما {h_opened} كان القرار أوضح.",
  "{h_followed} {h_name} أثر الضوء على الجدار حتى نهايته.",
  "{h_realized} {h_name} أن بعض الأسئلة لا تحتاج إجابة عاجلة.",
  "{h_smiled} {h_name} رغم الغموض، فالثقة أحيانًا قرار صغير يتكرر.",
  "{h_carried} {h_name} {object} قرب الصدر، ثم {h_walked} نحو {place2}."
];

const dualActions = [
  "{dual_walked} {h_name} و{o_name} بجانب {place}، ولم يكن أحد منهما في عجلة.",
  "{dual_stopped} {h_name} و{o_name} عند {place2}، وتبادلا نظرة قصيرة.",
  "{dual_sat} {h_name} و{o_name} قرب {object}، يفصل بينهما صمت مريح.",
  "{dual_looked} {h_name} و{o_name} إلى {motif} في الوقت نفسه، ثم ابتسما.",
  "{dual_talked} {h_name} و{o_name} عن أشياء صغيرة، ثم عن أشياء أخطر.",
  "{dual_shared} {h_name} و{o_name} ما لديهما من شكوك، فصار كل شيء أخف.",
  "{dual_waited} {h_name} و{o_name} حتى مرّ {sound} وهدأ المكان.",
  "{dual_found} {h_name} و{o_name} في {object} تفصيلًا لم يلاحظه أحد قبلهما.",
  "{dual_decided} {h_name} و{o_name} أن الخطوة التالية تحتاج شجاعة أكثر.",
  "{dual_stood} {h_name} و{o_name} وجهًا لوجه، والمسافة بينهما أقصر من كل الكلمات.",
  "{dual_returned} {h_name} و{o_name} إلى {place}، وكل منهما يحمل سؤالًا مختلفًا.",
  "{dual_smiled} {h_name} و{o_name} من دون سبب واضح، وكان ذلك كافيًا."
];

const sensoryTemplates = [
  "كان لون {color} حاضرًا في {object}، هادئًا لا يلفت الانتباه إلا لمن يتأمله.",
  "انتشر {smell} في الهواء، فبدا المكان أكثر دفئًا.",
  "وصل {sound} إلى الأذنين هادئًا، ثم تلاشى ببطء.",
  "لمعت {motif} في الضوء الخفيف، ثم غابت تدريجيًا.",
  "كان {smell} قريبًا جدًا، وكأنه يهمس بشيء لا يُقال.",
  "ارتفع {sound} قليلًا ثم عاد أخفض من قبل.",
  "بدت {motif} في ذلك الضوء كأنها قطعة من حكاية قديمة.",
  "كان {object} يلتقط الضوء بلون {color}، ويخفيه في الوقت نفسه.",
  "في {place} راحة غريبة، كأن المكان يعرف من يحتاجه.",
  "ظلّ {sound} يتردد في المسافة، و{smell} يملأ الصدر.",
  "لم تكن هناك أصوات كثيرة، سوى {sound} ونبض خفيف في الداخل.",
  "مرّ ضوء {color} على الحائط، ثم اختفى كما جاء.",
  "كان الهواء يحمل {smell}، وفي التفاصيل الصغيرة ما يشبه التحية.",
  "بدت التفاصيل في {place} أوضح مما ينبغي، كأن شيئًا يريد أن يُرى."
];

const reflectionTemplates = [
  "{h_realized} {h_name} أن {theme}.",
  "{h_understood} {h_name} أن {theme}، وأن الوقت لم يكن عدوًا.",
  "{h_felt} {h_name} أن {theme}، ثم {h_smiled} بهدوء.",
  "كان في قلب {h_name} يقين هادئ بأن {theme}.",
  "{h_thought} {h_name} في كل ما حدث، ثم {h_smiled} كمن وجد إجابة.",
  "{h_knew} {h_name} أن ما يجمع القلوب لا يحتاج شرحًا طويلًا.",
  "{h_remembered} {h_name} أن الطريق الأطول يمنح وقتًا أكبر للنظر.",
  "{h_understood} {h_name} ما حدث من دون كلمات كثيرة.",
  "{h_smiled} {h_name} لأن بعض الحكايات تتضح في نهايتها فقط.",
  "كانت الخطوات في {place} أخف الآن، كأن شيئًا ثقيلًا سقط في الطريق.",
  "{h_decided} {h_name} أن هذه اللحظة تستحق أن تبقى.",
  "{h_felt} {h_name} أن {object} لم يعد كما كان قبل قليل، أو ربما تغيّرت النظرة إليه.",
  "بعد كل ما جرى، {h_realized} {h_name} أن {theme}.",
  "{h_whispered} {h_name} بما يشبه الوعد، ثم {h_smiled}."
];

const universalDialogues = [
  "هناك تفصيل في {place} لم ينتبه له أحد قبلي.",
  "هل نعود من الطريق نفسه أم نجرّب طريقًا آخر؟",
  "كل ما حدث اليوم يشبه بداية شيء لم يكتمل.",
  "أشعر أن هذه اللحظة تستحق أن تُكتب في {object}."
];

const genreDefinitions = {
  romance: {
    events: [
      "{h_found} {h_name} {object} على {place2}، وفي داخله شيء لم يكن في الحسبان.",
      "{h_noticed} {h_name} أن {o_name} يجلس دائمًا في المكان نفسه، قرب الضوء.",
      "{o_said} {o_name} شيئًا عابرًا، لكن الكلمة بقيت في الهواء أطول مما ينبغي.",
      "{dual_laughed} {h_name} و{o_name} في الوقت نفسه، ثم صمتا كأن أحدًا لاحظ ما بينهما."
    ],
    dialogues: [
      "أليس {place} أجمل في هذا الوقت؟",
      "ما رأيك أن نشرب شيئًا ساخنًا؟",
      "وجدت {object} في الطريق، وظننت أنه لشخص آخر.",
      "كلمة واحدة كانت كافية لنفهم أن اللقاء ليس عابرًا.",
      "لا أؤمن بالصدفة، لكنني أؤمن بأن بعض الطرق تنتهي إلى المكان الصحيح.",
      "أعرف أن الوقت ضيق، لكن دقيقة واحدة هنا تستحق.",
      "لم أتوقع أن أجد أحدًا يجلس في هذا المكان وقت الغروب.",
      "بعض الأشخاص يصلون متأخرين، لكنهم يصلون."
    ],
    stages: [
      {
        name: "اللقاء",
        events: [
          "{h_stopped} {h_name} عند باب {place} في اللحظة نفسها التي {o_stopped} فيها {o_name}، وتبادلا اعتذارًا خفيفًا.",
          "{h_found} {h_name} {object} على الطاولة القريبة، وكان عليه اسم لا يشبه بقية الأسماء.",
          "{h_asked} {h_name} عن الاتجاه إلى {place2}، ف{o_answered} {o_name} بهدوء، ومشيا خطوتين في الاتجاه نفسه.",
          "{h_noticed} {h_name} أن {object} يحمل اسمًا مألوفًا، و{o_smiled} {o_name} في اللحظة نفسها."
        ]
      },
      {
        name: "التقارب",
        events: [
          "{dual_shared} {h_name} و{o_name} طاولة صغيرة في {place}، ولم يلاحظ أحد أن الوقت تأخر.",
          "{o_told} {o_name} {h_name} بحكاية قديمة، ولم يكن هناك أفضل من الاستماع.",
          "{h_laughed} {h_name} من دعابة {o_name}، ثم {h_laughed} أكثر عندما {o_laughed} {o_name} أيضًا.",
          "{dual_walked} {h_name} و{o_name} الطريق الأطول إلى {place2}، وكلاهما يعرف أن الطريق الأقصر كان متاحًا."
        ]
      },
      {
        name: "العاصفة",
        events: [
          "{h_received} {h_name} خبرًا جعل {place} أثقل من المعتاد.",
          "{h_said} {h_name} كلامًا قاسيًا، ثم {h_regretted} في اللحظة نفسها.",
          "{o_waited} {o_name} عند {place2} طويلًا، ثم {o_left} حين طال الانتظار أكثر من اللازم.",
          "{dual_avoided} {h_name} و{o_name} النظر إلى {place2}، كأن المكان نفسه يعيد ما حدث."
        ]
      },
      {
        name: "الاختيار",
        events: [
          "{h_found} {h_name} {object} قد وصل متأخرًا، لكنه كان يحمل الكلمة التي تنتظرها.",
          "{h_decided} {h_name} أن الخطوة الأخيرة تستحق الشجاعة.",
          "{o_said} {o_name} إنّ الانتظار كان صعبًا، لكنه لم يكن عبثًا.",
          "{dual_met} {h_name} و{o_name} عند باب {place} من جديد، وهذه المرة لم يكن هناك أي اعتذار خفيف."
        ]
      }
    ]
  },
  drama: {
    events: [
      "{h_remembered} {h_name} صوتًا قديمًا في {place}، وبدا أن الجدران تتذكره أيضًا.",
      "{o_found} {o_name} في {place2} تفصيلًا صغيرًا أعاد ترتيب كل شيء.",
      "{dual_sat} {h_name} و{o_name} في {place}، وبينهما أسئلة لم يجرؤ أحد على طرحها.",
      "{h_felt} {h_name} أن شيئًا في {place} ينتظر أن يُقال أخيرًا."
    ],
    dialogues: [
      "لم أعد أعرف إن كان هذا البيت هو نفسه الذي تركته.",
      "بعض الأبواب تبقى مفتوحة حتى لو مرّ عليها الزمن.",
      "لم يكن أحد منا يعرف كيف يبدأ الحديث.",
      "ما حدث كان أكبر من الجميع، حتى من الذين أخطؤوا.",
      "أحتاج أن أفهم أولًا، ثم أحكم.",
      "الصمت الطويل كان أخطر من الكلمات.",
      "لم نعد أطفالًا ننتظر من يصلح كل شيء.",
      "ليست نهاية، بل صفحة تحتاج أن تُقرأ مرة أخرى."
    ],
    stages: [
      {
        name: "البداية",
        events: [
          "{h_returned} {h_name} إلى {place} بعد سنوات، و{object} ما زال في مكانه.",
          "{h_found} {h_name} في {place2} أشياء لم يتغير مكانها، وذاكرة تتغير كلما {h_looked} في التفاصيل.",
          "{o_said} {o_name} إنّ العودة تحتاج أكثر من حقيبة، فكان الجواب صمتًا طويلًا.",
          "{h_closed} {h_name} الباب ببطء، ثم {h_listened} إلى صدى الخطوة في الممر."
        ]
      },
      {
        name: "التصاعد",
        events: [
          "{h_discovered} {h_name} أن الحكاية لم تكن منتهية، وأنها ما زالت تفتح أبوابها.",
          "{dual_exchanged} {h_name} و{o_name} كلمات قليلة، لكن كل كلمة كانت تحمل سنوات.",
          "{o_asked} {o_name} سؤالًا قديمًا، وكان الجواب أطول من أن يُقال في دقيقة.",
          "{h_felt} {h_name} أن الغضب القديم صار أصغر، وأن شيئًا آخر بدأ يكبر مكانه."
        ]
      },
      {
        name: "الانكشاف",
        events: [
          "{h_read} {h_name} ما في {object} مرة ثانية، وبدا كل سطر جديدًا.",
          "{o_confessed} {o_name} بما كان مخفيًا، ولم يكن هناك من يلوم أحدًا.",
          "{h_felt} {h_name} أن {place} نفسه كان شاهدًا على ما جرى.",
          "{dual_understood} {h_name} و{o_name} أن الخطأ لم يكن في البداية، بل في الصمت الطويل بعدها."
        ]
      },
      {
        name: "المواجهة",
        events: [
          "{h_decided} {h_name} أن الصمت الطويل لم يعد خيارًا.",
          "{o_listened} {o_name} دون مقاطعة حتى النهاية، ثم {o_smiled} بهدوء.",
          "{dual_shared} {h_name} و{o_name} ما تبقّى من الحقيقة، فبدا كل شيء أخف.",
          "{h_found} {h_name} أن المسامحة ليست نسيانًا، بل بداية أهدأ."
        ]
      }
    ]
  },
  adventure: {
    events: [
      "{h_noticed} {h_name} أن {object} يحمل علامة صغيرة لم تكن ظاهرة في البداية.",
      "{dual_followed} {h_name} و{o_name} أثرًا قديمًا حتى {place2}، ثم توقف الأثر فجأة.",
      "{o_said} {o_name} إنّ الريح تغيّر اتجاهها، وعلينا أن نتحرك الآن.",
      "{h_felt} {h_name} أن المغامرة الحقيقية بدأت حين لم تعد الخريطة الكاملة ضرورية."
    ],
    dialogues: [
      "الخريطة لا تُظهر كل شيء، ولهذا نحتاج إلى العينين.",
      "لو سرنا من هنا، سنصل قبل أن يغيب الضوء.",
      "هذا النفق أقدم من كل الكتب التي قرأناها عنه.",
      "لا يوجد طريق مختصر إلى مكان لم يزره أحد.",
      "لنلقِ نظرة على {object} قبل أن نكمل.",
      "الريح تغيّر اتجاهها، علينا أن نتحرك الآن.",
      "كنت أظن أن الكنز شيء نحمله، لكنه شيء نعيشه.",
      "من يعرف الطريق لا يخاف من طوله."
    ],
    stages: [
      {
        name: "النداء",
        events: [
          "{h_found} {h_name} {object} في {place}، وكانت أول خيوط الرحلة قد ظهرت.",
          "{h_pointed} {h_name} إلى {place2}، حيث تبدأ الحدود التي لا تظهر في الخرائط.",
          "{o_said} {o_name} إنّ الرحلة تحتاج خطة، لكن العيون كانت أسرع من الكلمات.",
          "{h_prepared} {h_name} حقيبة خفيفة، ثم {h_put} {object} في الأعلى."
        ]
      },
      {
        name: "الرحلة",
        events: [
          "{dual_crossed} {h_name} و{o_name} أول حدود الخريطة، وتركا خلفهما كل ما هو مألوف.",
          "{h_noticed} {h_name} أن الطريق القديم يظهر ويتوارى، كأنه يختبر من يسلكه.",
          "{h_heard} {h_name} {sound} من بعيد، ثم {h_turned} بحرص.",
          "{o_found} {o_name} علامة قديمة على الحجر، فاقترب الاثنان لقراءتها."
        ]
      },
      {
        name: "الاختبار",
        events: [
          "{h_faced} {h_name} أخطر جزء من {place2}، وكانت {motif} دليلًا وحيدًا.",
          "{o_stumbled} {o_name} خطوة، لكن اليد التي امتدت كانت أسرع من الخوف.",
          "{dual_lost} {h_name} و{o_name} الاتجاه قليلًا، ثم وجدا أن الخطأ فتح طريقًا أقصر.",
          "{h_discovered} {h_name} أن {object} يحمل تفصيلًا لم يلاحظه أحد: بابًا صغيرًا في النهاية."
        ]
      },
      {
        name: "الكنز",
        events: [
          "{h_reached} {h_name} آخر نقطة في الخريطة، ووجد أن الكنز الحقيقي كان الطريق نفسه.",
          "{o_held} {o_name} {motif} عاليًا، وبدت الرحلة كلها في تلك اللحظة أصغر وأجمل.",
          "{dual_returned} {h_name} و{o_name} من الطريق الآخر، وكل خطوة كانت تقول إن العودة ليست نهاية.",
          "{h_smiled} {h_name} لأن الطريق الطويل منح الرحلة معنى لم تمنحه الخريطة."
        ]
      }
    ]
  },
  mystery: {
    events: [
      "{h_returned} {h_name} إلى {place} مرة أخرى، وكان التفصيل الذي تجاهله أول مرة أوضح الآن.",
      "{o_found} {o_name} أثرًا صغيرًا في {place2} لم يره أحد.",
      "{dual_compared} {h_name} و{o_name} ما جمعاه من تفاصيل، فظهر خيط واحد لا يشبه الباقي.",
      "{h_felt} {h_name} أن الإجابة أقرب من أي وقت، لكنها تحتاج خطوة أخيرة."
    ],
    dialogues: [
      "لا أحد يغلق غرفة كاملة من دون سبب.",
      "التفصيل الصغير هو دائمًا أول الخيط.",
      "الساعة في {place} متأخرة عشر دقائق، ولهذا الأمر معنى.",
      "من كتب {object} كان يعرف أن أحدًا سيقرأه.",
      "لنعد إلى {place2}، فربما فاتنا شيء في المرة الأولى.",
      "الحقيقة لا تهرب، لكنها تنتظر من يسأل السؤال الصحيح.",
      "كل ما نعرفه حتى الآن قابل للخطأ إلا تفصيلًا واحدًا.",
      "أحيانًا يكون الجواب في الصفحة التي تخطيناها."
    ],
    stages: [
      {
        name: "الغموض",
        events: [
          "{h_received} {h_name} {object} من دون اسم، وكان فيه سطر واحد فقط.",
          "{h_noticed} {h_name} أن {motif} تتكرر في المكان نفسه كل ليلة.",
          "{o_said} {o_name} إنّ الباب كان مغلقًا منذ سنوات، ثم {h_saw} {h_name} الضوء يمر من تحته.",
          "{h_asked} {h_name} الجيران عن {place}، فكان كل جواب يفتح سؤالًا جديدًا."
        ]
      },
      {
        name: "الخيوط",
        events: [
          "{h_compared} {h_name} التواريخ في {object}، فوجد سطرًا لا يتوافق مع البقية.",
          "{o_found} {o_name} ختمًا قديمًا على الورقة، وكان يشبه ختمًا في الذاكرة.",
          "{dual_followed} {h_name} و{o_name} الخطوات حتى {place2}، ثم توقف الأثر فجأة.",
          "{h_whispered} {h_name} إنّ الحقيقة أقرب مما تبدو، لكنها تحتاج شجاعة."
        ]
      },
      {
        name: "الشك",
        events: [
          "{h_suspected} {h_name} أن أحدًا في {place} يعرف أكثر مما يقول.",
          "{o_admitted} {o_name} أن هناك ما لم يُقل بعد، ثم صمت.",
          "{h_returned} {h_name} إلى {place2} {time}، وكان الضوء في المكان الصحيح أخيرًا.",
          "{dual_questioned} {h_name} و{o_name} ما جرى، فاكتشفا أن التفصيل الصغير كان هو المفتاح."
        ]
      },
      {
        name: "الحقيقة",
        events: [
          "{h_opened} {h_name} {object} أخيرًا، فظهر ما كان ينتظر منذ البداية.",
          "{o_understood} {o_name} كل شيء في لحظة واحدة، ولم يكن هناك ما يُضاف.",
          "{dual_shared} {h_name} و{o_name} الحقيقة كاملة، فبدا {place} أخف من قبل.",
          "{h_decided} {h_name} أن الحقيقة تستحق أن تُروى كاملة، لا نصفها."
        ]
      }
    ]
  }
};

const rawNovelSpecs = [
  // رومانسي
  {
    id: "adult-novel-romance-01",
    genre: "romance",
    title: "مقهى على الرصيف المقابل",
    hero: "ليان", heroGender: "f",
    other: "آدم", otherGender: "m",
    place: "المقهى القديم", place2: "شرفة الطابق الثالث",
    object: "دفتر الملاحظات", motif: "رسالة مطوية",
    color: "برتقالي", smell: "عبير القهوة", sound: "صوت أكواب تتصادم بلطف",
    theme: "اللقاءات العابرة قد تغيّر اتجاه القلب",
    cover: "☕",
    summary: "تلتقي ليان بآدم على رصيف واحد كل صباح، وتكتشف أن دفتر ملاحظات صغيرًا قد يغيّر ترتيب أيامها كلها."
  },
  {
    id: "adult-novel-romance-02",
    genre: "romance",
    title: "رسائل لم تُرسل",
    hero: "سلمى", heroGender: "f",
    other: "يوسف", otherGender: "m",
    place: "مكتبة الحيّ", place2: "الرصيف المطل على النهر",
    object: "الظرف الأزرق", motif: "رسالة قديمة",
    color: "أزرق", smell: "عبير الورق القديم", sound: "صوت صفحات تتقلب",
    theme: "بعض الكلمات تنتظر شجاعة لتُقال",
    cover: "💌",
    summary: "تجد سلمى ظرفًا أزرق بين صفحات كتاب مستعار، فتقودها رسالة لم تُرسل إلى يوسف وإلى حكاية لم تنتهِ."
  },
  {
    id: "adult-novel-romance-03",
    genre: "romance",
    title: "موعد بعد المطر",
    hero: "نور", heroGender: "f",
    other: "خالد", otherGender: "m",
    place: "محطة القطار", place2: "الزقاق المبلل",
    object: "المعطف المبلل", motif: "قطرة ماء على الزجاج",
    color: "رمادي", smell: "عبير المطر", sound: "صوت قطرات المطر",
    theme: "الصدفة أجمل المواعيد حين لا نخطط لها",
    cover: "☔",
    summary: "تحت مطر مفاجئ في محطة القطار، تتقاسم نور وخالد معطفًا واحدًا وحديثًا أقصر من أن يُنسى."
  },
  {
    id: "adult-novel-romance-04",
    genre: "romance",
    title: "حين يهدأ الضوء",
    hero: "مريم", heroGender: "f",
    other: "زياد", otherGender: "m",
    place: "الحديقة الشتوية", place2: "المقعد الخشبي",
    object: "الكتاب الصغير", motif: "ورقة يابسة",
    color: "ذهبي", smell: "عبير الأوراق المبللة", sound: "صوت ريح خفيفة",
    theme: "القرب الحقيقي يبدأ حين نصمت معًا بلا حرج",
    cover: "🌙",
    summary: "في حديقة شتوية هادئة، تكتشف مريم أن زياد يفهم ما لا تقوله، وأن الصمت معه ليس فراغًا."
  },
  {
    id: "adult-novel-romance-05",
    genre: "romance",
    title: "صوتك في المساء",
    hero: "هالة", heroGender: "f",
    other: "طارق", otherGender: "m",
    place: "استوديو الراديو الصغير", place2: "شرفة البيت",
    object: "الشريط المسجل", motif: "موجة صوتية",
    color: "بنفسجي", smell: "عبير الياسمين", sound: "صوت أغنية قديمة",
    theme: "بعض الأصوات تسكن الذاكرة كأنها بيت",
    cover: "🎙️",
    summary: "تطلب هالة من طارق تسجيل رسالة صوتية لبرنامجها المسائي، فيتحول الشريط إلى حديث طويل بين قلبين."
  },
  {
    id: "adult-novel-romance-06",
    genre: "romance",
    title: "طريق إلى الحديقة النباتية",
    hero: "رنا", heroGender: "f",
    other: "عمر", otherGender: "m",
    place: "الحديقة النباتية", place2: "الممر الزجاجي",
    object: "الكوب الورقي", motif: "زهرة شتوية",
    color: "وردي", smell: "عبير الأزهار الرطبة", sound: "صوت خطوات على الحصى",
    theme: "الطرق الطويلة تمنح القلب وقتًا ليعرف",
    cover: "🌷",
    summary: "تلتقي رنا بعمر كل صباح في الحديقة النباتية، وتكتشف أن الحديث الصغير قد يكون بداية كبيرة."
  },
  // درامي
  {
    id: "adult-novel-drama-01",
    genre: "drama",
    title: "البيت الذي تركه أبي",
    hero: "سامر", heroGender: "m",
    other: "نادية", otherGender: "f",
    place: "البيت القديم", place2: "الحديقة الخلفية",
    object: "المفتاح النحاسي", motif: "صورة عائلية",
    color: "بني", smell: "عبير الغبار والخشب", sound: "صوت درج قديم",
    theme: "العودة إلى الجذور تحتاج قلبًا مستعدًا للمسامحة",
    cover: "🏚️",
    summary: "يعود سامر إلى بيت أبيه بعد سنوات لبيعه، فتعيده نادية إلى غرفة لم تُغلق يومًا."
  },
  {
    id: "adult-novel-drama-02",
    genre: "drama",
    title: "ما تبقّى من الصيف",
    hero: "جميلة", heroGender: "f",
    other: "حسن", otherGender: "m",
    place: "بيت الجدة", place2: "الشاطئ الصغير",
    object: "صندوق الصور", motif: "صدفة بيضاء",
    color: "ذهبي", smell: "عبير البحر", sound: "صوت موج بعيد",
    theme: "الوداع لا يمحو ما عشناه بصدق",
    cover: "🌅",
    summary: "تقضي جميلة صيفًا أخيرًا في بيت جدتها، حيث ينتظرها حسن بأسئلة عن الماضي وصندوق صور لم يُفتح بعد."
  },
  {
    id: "adult-novel-drama-03",
    genre: "drama",
    title: "الطابق الثامن",
    hero: "ريم", heroGender: "f",
    other: "فادي", otherGender: "m",
    place: "المستشفى القديم", place2: "المصعد الضيق",
    object: "الدفتر الأزرق", motif: "ساعة الحائط",
    color: "أبيض", smell: "عبير المطهر", sound: "صوت خطوات في الممر",
    theme: "في اللحظات الصعبة نكتشف من نحن حقًا",
    cover: "🏥",
    summary: "تعمل ريم في الطابق الثامن حيث لا يزور أحد المرضى، ويكتشف فادي أن دفترها الأزرق يخفي وعدًا قديمًا."
  },
  {
    id: "adult-novel-drama-04",
    genre: "drama",
    title: "ظل على الجدار",
    hero: "كريم", heroGender: "m",
    other: "لمياء", otherGender: "f",
    place: "الورشة الصغيرة", place2: "بيت العائلة",
    object: "الإطار الفارغ", motif: "لمسة طلاء",
    color: "أزرق", smell: "عبير الطلاء", sound: "صوت فرشاة على القماش",
    theme: "الفن يمنح الذاكرة شكلًا يمكن مواجهته",
    cover: "🎨",
    summary: "يرسم كريم لوحة لا يكملها منذ سنوات، فتساعده لمياء على مواجهة الظل الذي يلاحق اللوحة وذاكرته."
  },
  {
    id: "adult-novel-drama-05",
    genre: "drama",
    title: "العودة إلى الحيّ القديم",
    hero: "هشام", heroGender: "m",
    other: "سعاد", otherGender: "f",
    place: "حيّ الحرفيين", place2: "دكان الخياط",
    object: "الصندوق الخشبي", motif: "راية قماشية",
    color: "أزرق", smell: "عبير الخبز والخشب", sound: "صوت مطرقة بعيدة",
    theme: "المدينة تتغير لكن الحكاية تبقى في أهلها",
    cover: "🏘️",
    summary: "يعود هشام إلى حيّ الحرفيين ليجد دكان الخياط مغلقًا، وصندوقًا خشبيًا تحفظ فيه سعاد وصية أهل الحيّ."
  },
  {
    id: "adult-novel-drama-06",
    genre: "drama",
    title: "الرسّام الذي نسي اسمه",
    hero: "فؤاد", heroGender: "m",
    other: "سناء", otherGender: "f",
    place: "المعرض الصغير", place2: "المرسم القديم",
    object: "الدفتر المهترئ", motif: "بقعة لون زرقاء",
    color: "أزرق", smell: "عبير الورق والخشب", sound: "صوت خطوات في المعرض",
    theme: "الفن يعيد إلينا ما نسيناه عن أنفسنا",
    cover: "🖼️",
    summary: "يفقد فؤاد ذاكرته الفنية بعد حادث، فتعينه سناء على استعادة اسمه من خلال لوحاته القديمة."
  },
  // مغامرات
  {
    id: "adult-novel-adventure-01",
    genre: "adventure",
    title: "خريطة الجزيرة المهجورة",
    hero: "زياد", heroGender: "m",
    other: "دانة", otherGender: "f",
    place: "الجزيرة المهجورة", place2: "الكهف المطل على البحر",
    object: "الدفتر البحري", motif: "بوصلة نحاسية",
    color: "فيروزي", smell: "عبير البحر والملح", sound: "صوت الأمواج",
    theme: "الكنز الحقيقي هو الشجاعة التي نكتشفها في الطريق",
    cover: "🗺️",
    summary: "يجد زياد ودانة خريطة جزيرة مهجورة داخل دفتر بحري قديم، فيبحران بحثًا عن علامة لم يرها أحد منذ عقود."
  },
  {
    id: "adult-novel-adventure-02",
    genre: "adventure",
    title: "الممر تحت المدينة",
    hero: "أمينة", heroGender: "f",
    other: "باسم", otherGender: "m",
    place: "الأقبية القديمة", place2: "النفق المهجور",
    object: "المصباح اليدوي", motif: "علامة محفورة",
    color: "رمادي", smell: "عبير الرطوبة", sound: "صوت قطرات بعيدة",
    theme: "تحت أقدامنا عالم ينتظر من يقرأ إشاراته",
    cover: "🕳️",
    summary: "تنزل أمينة وباسم إلى الأقبية القديمة تحت المدينة، حيث يقودهم نقش على الحجر إلى ممر لم يظهر في أي خريطة."
  },
  {
    id: "adult-novel-adventure-03",
    genre: "adventure",
    title: "نجمة الشمال الأخيرة",
    hero: "بدر", heroGender: "m",
    other: "ليلى", otherGender: "f",
    place: "الصحراء", place2: "الواحة الصغيرة",
    object: "دفتر الرحلات", motif: "نجمة بعيدة",
    color: "ذهبي", smell: "عبير الرمل بعد المطر", sound: "صوت الرياح",
    theme: "حين نثق بالنجوم نجد الطريق حتى في العتمة",
    cover: "🧭",
    summary: "يضيع بدر وليلى في الصحراء بعد عاصفة رملية، فيقودهما دفتر رحلات قديم ونجمة واحدة إلى الواحة الأخيرة."
  },
  {
    id: "adult-novel-adventure-04",
    genre: "adventure",
    title: "رحلة إلى طرف الخريطة",
    hero: "رنا", heroGender: "f",
    other: "مروان", otherGender: "m",
    place: "الجبل", place2: "المخيم الصغير",
    object: "الحبل المتين", motif: "راية قماشية",
    color: "أخضر", smell: "عبير الصنوبر", sound: "صوت جدول جبلي",
    theme: "نهاية الخريطة قد تكون بداية حكاية جديدة",
    cover: "⛰️",
    summary: "تتسلق رنا ومروان الجبل بحثًا عن طرف الخريطة، فيكتشفان أن ما وراء القمة أعلى مما تخيلا."
  },
  {
    id: "adult-novel-adventure-05",
    genre: "adventure",
    title: "السفينة التي لا تعرف البحر",
    hero: "يحيى", heroGender: "m",
    other: "حنين", otherGender: "f",
    place: "الميناء القديم", place2: "سطح السفينة",
    object: "الشراع الممزق", motif: "خريطة بحرية",
    color: "أزرق", smell: "عبير القطران", sound: "صوت أمواج الميناء",
    theme: "من يجدد شراعه يجد بحرًا ينتظره",
    cover: "⛵",
    summary: "يرث يحيى سفينة قديمة بلا شراع، فتعينه حنين على إصلاحها قبل أن يجرّبا الإبحار لأول مرة."
  },
  {
    id: "adult-novel-adventure-06",
    genre: "adventure",
    title: "خلف الشلال",
    hero: "شادي", heroGender: "m",
    other: "تالا", otherGender: "f",
    place: "الشلال القديم", place2: "الكهف خلف الماء",
    object: "المصباح المضيء", motif: "خريطة محفورة",
    color: "فيروزي", smell: "عبير الماء والطحالب", sound: "هدير الماء",
    theme: "أجمل الاكتشافات تختبئ خلف ما نخاف عبوره",
    cover: "💦",
    summary: "يتبع شادي وتالا خريطة محفورة على الصخر خلف الشلال، فيجدان كهفًا يخفي حكاية قرية كاملة."
  },
  // غموض
  {
    id: "adult-novel-mystery-01",
    genre: "mystery",
    title: "الغرفة رقم 12",
    hero: "لمى", heroGender: "f",
    other: "سراج", otherGender: "m",
    place: "الفندق الصغير", place2: "الممر الطويل",
    object: "المفتاح الصغير", motif: "بصمة ضوء تحت الباب",
    color: "أصفر", smell: "عبير الخشب القديم", sound: "صوت خطوات ليلية",
    theme: "لكل باب مغلق قصة تنتظر من يطرقه",
    cover: "🔑",
    summary: "تستأجر لمى غرفة في فندق صغير، فتجد مفتاح الغرفة رقم 12 في حقيبتها رغم أنها لم تزرها قط."
  },
  {
    id: "adult-novel-mystery-02",
    genre: "mystery",
    title: "ساعة المحطة",
    hero: "فارس", heroGender: "m",
    other: "ميساء", otherGender: "f",
    place: "محطة القطار القديمة", place2: "الرصيف الثالث",
    object: "قرص الساعة", motif: "عقارب متوقفة",
    color: "رمادي", smell: "عبير الفحم", sound: "صوت صفير بعيد",
    theme: "الوقت لا يخفي الحقيقة بل يؤجل ظهورها",
    cover: "🕰️",
    summary: "يعثر فارس على ساعة جيب متوقفة في محطة مهجورة، وتقوده ميساء إلى حقيقة رحلة لم تصل قط."
  },
  {
    id: "adult-novel-mystery-03",
    genre: "mystery",
    title: "رسالة بلا اسم",
    hero: "سارة", heroGender: "f",
    other: "نبيل", otherGender: "m",
    place: "المكتبة العامة", place2: "رف الكتب القديمة",
    object: "المظروف القديم", motif: "ختمة شمعية",
    color: "بنفسجي", smell: "عبير الورق القديم", sound: "صوت أوراق تتقلب",
    theme: "الكلمات المجهولة قد تحمل أشجع اعتراف",
    cover: "✉️",
    summary: "تجد سارة رسالة بلا اسم بين كتب المكتبة العامة، فيساعدها نبيل على تتبع صاحب الختم الشمعي."
  },
  {
    id: "adult-novel-mystery-04",
    genre: "mystery",
    title: "الضوء في الطابق الثالث",
    hero: "أحمد", heroGender: "m",
    other: "نهى", otherGender: "f",
    place: "العمارة القديمة", place2: "الطابق الثالث",
    object: "المنظار الصغير", motif: "لمعة على الستارة",
    color: "أصفر", smell: "عبير الياسمين", sound: "صوت نافذة تُفتح",
    theme: "ما نخافه في الظلام غالبًا ينتظر من يفهمه",
    cover: "🕯️",
    summary: "يراقب أحمد ضوءًا يظهر كل ليلة في الطابق الثالث المهجور، فتشاركه نهى البحث عن مصدره."
  },
  {
    id: "adult-novel-mystery-05",
    genre: "mystery",
    title: "لغز المكتبة المقفلة",
    hero: "ميار", heroGender: "f",
    other: "وائل", otherGender: "m",
    place: "مكتبة الحيّ المقفلة", place2: "القبو",
    object: "الكتاب الضائع", motif: "صفحة ممزقة",
    color: "بني", smell: "عبير الغبار", sound: "صوت رفوف تتحرك",
    theme: "بعض الأسرار تُحفظ في الكتب لا في الأقفال",
    cover: "📚",
    summary: "تُقفل مكتبة الحيّ منذ سنوات، فيدخل ميار ووائل من القبو ليكتشفا كتابًا يحمل اسم كل من غادر الحيّ."
  },
  {
    id: "adult-novel-mystery-06",
    genre: "mystery",
    title: "خطوات في الفجر",
    hero: "غادة", heroGender: "f",
    other: "ماهر", otherGender: "m",
    place: "المدينة القديمة", place2: "حيّ الأسواق",
    object: "المفتاح الصدئ", motif: "علامة طباشير",
    color: "رمادي", smell: "عبير المطر", sound: "صوت خطوات بعيدة",
    theme: "من يستيقظ مبكرًا يرى ما يخفيه الضجيج",
    cover: "🌫️",
    summary: "تسمع غادة خطوات كل فجر في شوارع المدينة القديمة، ويتبعها ماهر حتى يكتشفا أن الأثر يقود إلى بيت قديم لا ينام."
  }
];

const novelSpecs = rawNovelSpecs.map((novel, index) => ({
  ...novel,
  index,
  level: index % 2 === 0 ? "متوسط B1" : "متقدم B2"
}));

const genreById = new Map(adultNovelGenres.map((genre) => [genre.id, genre]));
const partOrdinals = ["الأول", "الثاني", "الثالث", "الرابع"];

const pagePatterns = [
  ["event", "scene", "dialogue", "solo", "event", "scene", "dialogue", "dual", "scene", "solo", "sensory", "reflection"],
  ["event", "scene", "dialogue", "solo", "event", "scene", "dialogue", "dual", "reflection", "scene", "solo", "sensory"],
  ["event", "solo", "scene", "dialogue", "event", "dual", "scene", "dialogue", "sensory", "scene", "solo", "reflection"],
  ["event", "scene", "dialogue", "dual", "event", "scene", "solo", "dialogue", "reflection", "solo", "sensory", "scene"]
];

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRandom(seed) {
  let state = seed || 1;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shufflePool(list, random) {
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [copy[index], copy[target]] = [copy[target], copy[index]];
  }
  return copy;
}

function fillTemplate(template, context) {
  return template.replace(/\{([a-z0-9_]+)\}/g, (match, key) => {
    if (!(key in context)) throw new Error(`Unknown template key: ${key}`);
    return context[key];
  });
}

function quoteLine(saidToken, name, line) {
  const trimmed = String(line).trim();
  if (trimmed.endsWith("؟") || trimmed.endsWith("!")) {
    return `${saidToken} ${name}: «${trimmed}»`;
  }
  return `${saidToken} ${name}: «${trimmed.replace(/[.،]+$/u, "")}».`;
}

function buildCharacterContext(prefix, name, gender) {
  const index = gender === "f" ? 1 : 0;
  const context = { [`${prefix}_name`]: name };
  for (const [key, forms] of Object.entries(verbTable)) {
    context[`${prefix}_${key}`] = forms[index];
  }
  return context;
}

function buildNovelContext(novel) {
  return {
    ...buildCharacterContext("h", novel.hero, novel.heroGender),
    ...buildCharacterContext("o", novel.other, novel.otherGender),
    ...Object.fromEntries(dualKeys.map((key) => [`dual_${key}`, verbTable[key][novel.heroGender === "f" ? 1 : 0]])),
    place: novel.place,
    place2: novel.place2,
    object: novel.object,
    motif: novel.motif,
    color: novel.color,
    smell: novel.smell,
    sound: novel.sound,
    theme: novel.theme
  };
}

function createStagePools(novel, genre, stage, context, random) {
  const fill = (template) => fillTemplate(template, context);
  const dialogueLines = [...genre.dialogues, ...universalDialogues].map((line, index) => {
    const heroSpeaks = index % 2 === 0;
    const speakerName = heroSpeaks ? novel.hero : novel.other;
    const saidToken = heroSpeaks ? context.h_said : context.o_said;
    return quoteLine(saidToken, speakerName, fill(line));
  });
  return {
    context,
    cursors: {},
    event: shufflePool([...stage.events, ...genre.events].map(fill), random),
    dialogue: shufflePool(dialogueLines, random),
    solo: shufflePool(soloActions.map(fill), random),
    dual: shufflePool(dualActions.map(fill), random),
    sensory: shufflePool(sensoryTemplates.map(fill), random),
    reflection: shufflePool(reflectionTemplates.map(fill), random)
  };
}

function buildPage(novel, pools, pageNumber, pageInStage, stageName, pageRandom) {
  const pattern = pagePatterns[(novel.index + pageNumber - 1) % pagePatterns.length];
  const pageContext = {
    ...pools.context,
    time: timesOfDay[Math.floor(pageRandom() * timesOfDay.length)],
    weather: weatherList[Math.floor(pageRandom() * weatherList.length)]
  };
  const scenePool = shufflePool(sceneTemplates.map((template) => fillTemplate(template, pageContext)), pageRandom);
  let sceneCursor = 0;
  const sentences = pattern.map((role) => {
    if (role === "scene") {
      const value = scenePool[sceneCursor % scenePool.length];
      sceneCursor += 1;
      return value;
    }
    const pool = pools[role];
    if (!pool?.length) throw new Error(`No sentence pool for role: ${role}`);
    const cursor = (pools.cursors[role] || 0) % pool.length;
    pools.cursors[role] = cursor + 1;
    return pool[cursor];
  });
  const paragraphs = [];
  for (let offset = 0; offset < sentences.length; offset += 3) {
    paragraphs.push(sentences.slice(offset, offset + 3).join(" "));
  }
  return {
    id: `${novel.id}-page-${String(pageNumber).padStart(3, "0")}`,
    title: `صفحة ${pageNumber} · ${stageName}`,
    text: paragraphs.join("\n\n"),
    sentences
  };
}

const novelPartsCache = new Map();

export function getAdultNovelParts(novelId) {
  if (novelPartsCache.has(novelId)) return novelPartsCache.get(novelId);
  const novel = novelSpecs.find((item) => item.id === novelId);
  if (!novel) return [];
  const genre = genreDefinitions[novel.genre];
  const parts = [];
  for (let partIndex = 0; partIndex < PARTS_PER_NOVEL; partIndex += 1) {
    const stage = genre.stages[partIndex];
    const random = createRandom(hashString(`${novel.id}:${partIndex}`));
    const context = { ...buildNovelContext(novel), time: timesOfDay[0], weather: weatherList[0] };
    const pools = createStagePools(novel, genre, stage, context, random);
    const chapters = [];
    for (let pageInStage = 0; pageInStage < PAGES_PER_PART; pageInStage += 1) {
      const pageNumber = partIndex * PAGES_PER_PART + pageInStage + 1;
      const pageRandom = createRandom(hashString(`${novel.id}:${partIndex}:${pageInStage}`));
      chapters.push(buildPage(novel, pools, pageNumber, pageInStage, stage.name, pageRandom));
    }
    parts.push({
      id: `${novel.id}-part-${partIndex + 1}`,
      title: `الجزء ${partOrdinals[partIndex]} · ${stage.name}`,
      chapters
    });
  }
  novelPartsCache.set(novelId, parts);
  return parts;
}

export function getAdultNovelPages(novelId) {
  return getAdultNovelParts(novelId).flatMap((part) => part.chapters);
}

export const ADULT_NOVEL_COUNT = novelSpecs.length;
export const ADULT_NOVEL_PAGE_COUNT = PAGES_PER_NOVEL;
export const ADULT_NOVEL_SENTENCES_PER_PAGE = SENTENCES_PER_PAGE;

export const adultNovels = novelSpecs.map((novel) => {
  const genre = genreById.get(novel.genre);
  return {
    id: novel.id,
    contentType: "novel",
    title: novel.title,
    languageId: "ar",
    audience: "adults",
    ageRange: "16+",
    author: "نصوص أصلية لمنصة نبض",
    summary: novel.summary,
    cover: novel.cover,
    level: novel.level,
    genre: novel.genre,
    genreLabel: genre.label,
    origin: "ai_original",
    license_proof: "original_platform_content",
    source_name: "محتوى أصلي لمنصة نبض",
    source_url: "",
    reviewed_at: REVIEW_DATE,
    is_published: true,
    licenseType: "محتوى أصلي لمنصة نبض",
    licenseUrl: "",
    translator: "غير منطبق — نص أصلي",
    plannedPageCount: PAGES_PER_NOVEL,
    pageCount: PAGES_PER_NOVEL,
    sentencesPerPage: SENTENCES_PER_PAGE,
    totalSentences: PAGES_PER_NOVEL * SENTENCES_PER_PAGE,
    generatedNovel: true,
    searchKeywords: [
      novel.title, novel.hero, novel.other, novel.place, novel.place2,
      novel.object, novel.theme, genre.label, "رواية للكبار روايات للكبار حكايات الكبار"
    ].join(" "),
    parts: []
  };
});
