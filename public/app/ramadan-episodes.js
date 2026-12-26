export const RAMADAN_EPISODES_STORAGE_KEY = "nabd.admin.ramadan.v1";
export const RAMADAN_PROGRESS_STORAGE_KEY = "nabd.ramadanProgress.v1";
export const MAX_RAMADAN_EPISODES = 100;
export const MAX_RAMADAN_SCENES = 50;
export const MAX_RAMADAN_CHOICES = 8;
export const MAX_RAMADAN_CHILD_NAME = 80;
export const RAMADAN_CHILD_OFFER_PRICE = "20 ج";
export const RAMADAN_EID_SONG_PRICE = "20 ج";

export const RAMADAN_SUPPORT_CONTACTS = Object.freeze([
  Object.freeze({ display: "01141754681", international: "201141754681" }),
  Object.freeze({ display: "01011998109", international: "201011998109" })
]);

export function buildRamadanChildOfferMessage({ childName = "", episodeTitle = "" } = {}) {
  const child = cleanLine(childName, MAX_RAMADAN_CHILD_NAME) || "طفلي";
  const episode = cleanLine(episodeTitle, 200) || `الحلقة القادمة باسم ${child}`;
  return `مرحبًا فريق نبض، أرغب في تفعيل باقة «حلقة باسم طفلك» (${RAMADAN_CHILD_OFFER_PRICE}). اسم الطفل: ${child} — عنوان الحلقة: ${episode}.`;
}

export function buildRamadanChildOfferHref(international, details = {}) {
  const digits = String(international ?? "").replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(buildRamadanChildOfferMessage(details))}`;
}

export function buildRamadanEidSongMessage({ childName = "" } = {}) {
  const child = cleanLine(childName, MAX_RAMADAN_CHILD_NAME) || "طفلي";
  return `مرحبًا فريق نبض، أرغب في حجز اسم طفلي في أغنية العيد مقابل سعر رمزي ${RAMADAN_EID_SONG_PRICE} فقط. اسم الطفل: ${child}.`;
}

export function buildRamadanEidSongHref(international, details = {}) {
  const digits = String(international ?? "").replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(buildRamadanEidSongMessage(details))}`;
}

export const DEFAULT_RAMADAN_EPISODES = Object.freeze([
  Object.freeze({
    id: "ramadan-noor-fanoos",
    title: "نور وفانوس الجدة",
    age: "6–9 سنوات",
    duration: "3 دقائق",
    youtubeId: "",
    youtubeUrl: "",
    scenes: Object.freeze([
      Object.freeze({
        visual: "شارع قديم تزيّنه فوانيس ملوّنة، وطفلة تُدعى نور تسير مع جدّتها.",
        dialogue: "نور: جدّتي، لماذا نُضيء الفوانيس في رمضان؟",
        youtubeId: "9ybrl0e-R3Q"
      }),
      Object.freeze({
        visual: "الجدّة تبتسم وتشير إلى فانوس صغير معلّق على شرفة بيت الجيران.",
        dialogue: "الجدّة: الفانوس يا نور يذكّرنا أن نكون نورًا لغيرنا، ونشارك من حولنا الفرح.",
        youtubeId: "26AEvKeYdUs"
      }),
      Object.freeze({
        visual: "نور تلتقط فانوسًا صغيرًا وتطرق باب الجار العجوز.",
        dialogue: "نور: مساء الخير يا عمّ سالم، هذا فانوس لك بمناسبة رمضان.",
        youtubeId: "yA0YcfP0YMA"
      }),
      Object.freeze({
        visual: "عمّ سالم يبتسم ويفتح الباب، وتتوهّج عيناه بالفرح.",
        dialogue: "عمّ سالم: شكرًا يا نور، لقد أضاء فانوسك بيتي وقلبي.",
        youtubeId: "a4XEKFZgoYs"
      }),
      Object.freeze({
        visual: "نور والجدّة تعودان إلى البيت تحت سماء مرصّعة بالنجوم.",
        dialogue: "نور: فهمت الآن يا جدّتي، أجمل فانوس هو الذي نشاركه مع الآخرين.",
        youtubeId: "26AEvKeYdUs"
      })
    ]),
    quiz: Object.freeze({
      prompt: "ماذا قدّمت نور للجار عمّ سالم؟",
      choices: Object.freeze(["فانوسًا صغيرًا", "حلوى كثيرة", "كتابًا جديدًا"]),
      answerIndex: 0
    }),
    hidden: false,
    updatedAt: "2026-02-20T00:00:00.000Z",
    updatedBy: "إدارة نبض"
  }),
  Object.freeze({
    id: "ramadan-sahoor-khair",
    title: "سحور الخير",
    age: "7–10 سنوات",
    duration: "3 دقائق",
    youtubeId: "",
    youtubeUrl: "",
    scenes: Object.freeze([
      Object.freeze({
        visual: "مطبخ دافئ قبل الفجر، وأم يوسف تحضّر طبقًا كبيرًا من الفول والخبز.",
        dialogue: "يوسف: أمي، لماذا تعدّين طعامًا كثيرًا قبل السحور؟",
        youtubeId: "sl0MIjfMG40"
      }),
      Object.freeze({
        visual: "الأم ترتّب الأطباق وتشير إلى النافذة المطلّة على بيت الجار.",
        dialogue: "الأم: لأن عمّنا أبو خالد مريض ولا يستطيع الخروج، وسنشاركه سحوره.",
        youtubeId: "KuKyBQSmf0Q"
      }),
      Object.freeze({
        visual: "يوسف يحمل الصينية بحرص ويمشي خلف أمه في الشارع الهادئ.",
        dialogue: "يوسف: سأضع الطبق عند الباب بهدوء حتى لا نوقظه.",
        youtubeId: "senAf18a03E"
      }),
      Object.freeze({
        visual: "أبو خالد يفتح الباب ويبتسم، ويرفع يده بالدعاء.",
        dialogue: "أبو خالد: بارك الله فيكم، دعاؤكم يملأ قلبي قبل أن يملأ الطعام معدتي.",
        youtubeId: "yEKy7FpgJqM"
      })
    ]),
    quiz: Object.freeze({
      prompt: "لماذا أعدّت أم يوسف طعامًا إضافيًا؟",
      choices: Object.freeze(["لتشارك الجار المريض سحوره", "لتدعو الأصدقاء للعب", "لتخزّنه في الثلاجة"]),
      answerIndex: 0
    }),
    hidden: false,
    updatedAt: "2026-02-20T00:00:00.000Z",
    updatedBy: "إدارة نبض"
  }),
  Object.freeze({
    id: "ramadan-eid-hilal",
    title: "هلال العيد",
    age: "5–8 سنوات",
    duration: "2 دقيقة",
    youtubeId: "",
    youtubeUrl: "",
    scenes: Object.freeze([
      Object.freeze({
        visual: "سطح المنزل مزيّن بفقاعات الضوء، وسارة تنظر إلى السماء مع أخيها الصغير.",
        dialogue: "سارة: هل سيظهر الهلال الليلة يا أخي؟",
        youtubeId: "sA9y5bby1jI"
      }),
      Object.freeze({
        visual: "الأخ الصغير يقفز فرحًا وهو يشير إلى السماء الصافية.",
        dialogue: "الأخ: انظر! الهلال يشبه سفينة صغيرة من ذهب.",
        youtubeId: "xRu_D9RLMLI"
      }),
      Object.freeze({
        visual: "الأم تنادي الأولاد من الأسفل وهي تحمل ملابس العيد.",
        dialogue: "الأم: تعالوا لنحضّر ملابس العيد ونوزّع بطاقات التهنئة على الجيران.",
        youtubeId: "jqVbzms4A2k"
      }),
      Object.freeze({
        visual: "الأسرة تجتمع حول الطاولة تكتب بطاقات ملوّنة بخطوط جميلة.",
        dialogue: "سارة: كل بطاقة تحمل بسمة، وكل بسمة تجعل العيد أجمل.",
        youtubeId: "TErrPuQhXss"
      })
    ]),
    quiz: null,
    hidden: false,
    updatedAt: "2026-02-20T00:00:00.000Z",
    updatedBy: "إدارة نبض"
  }),
  Object.freeze({
    id: "ramadan-fanoos-karam",
    title: "فانوس الكرم",
    age: "6–10 سنوات",
    duration: "2 دقيقة",
    youtubeId: "",
    youtubeUrl: "",
    scenes: Object.freeze([
      Object.freeze({
        visual: "غروب رمضان والفوانيس منوّرة في الشارع، وطفل يجهّز طبق تمر وعصير ليشاركه مع الجيران.",
        dialogue: "النهاردة أول يوم هشارك فطوري مع الجيران.",
        youtubeId: "_KQGaSJHiA8"
      }),
      Object.freeze({
        visual: "الطفل يقدّم طبق تمر وعصير للجيران بابتسامة على باب بيتهم.",
        dialogue: "الكرم مش بكثرة الحاجة، الكرم بالنية الطيبة.",
        youtubeId: "KuKyBQSmf0Q"
      })
    ]),
    quiz: Object.freeze({
      prompt: "إيه أكتر حاجة بتفرح الجيران وقت الإفطار؟",
      choices: Object.freeze(["المشاركة والكرم", "كثرة الكلام", "اللعب حتى الفجر"]),
      answerIndex: 0
    }),
    hidden: false,
    updatedAt: "2026-02-20T00:00:00.000Z",
    updatedBy: "إدارة نبض"
  }),
  Object.freeze({
    id: "ramadan-sabr-madfa",
    title: "سرّ الصبر على المدفع",
    age: "5–9 سنوات",
    duration: "2 دقيقة",
    youtubeId: "",
    youtubeUrl: "",
    scenes: Object.freeze([
      Object.freeze({
        visual: "ساعة الحائط تقترب من المغرب، وطفلة تجلس بجوار النافذة تنتظر الأذان.",
        dialogue: "الصبر بيخلّي لحظة الإفطار أحلى وأجمل.",
        youtubeId: "SVOy1xpxYWo"
      }),
      Object.freeze({
        visual: "الأسرة مجتمعة حول مائدة الإفطار، والطفلة ترفع يديها معهم بالدعاء.",
        dialogue: "الحمد لله الذي أطعمنا وسقانا.",
        youtubeId: "wGxR_ZpqILE"
      })
    ]),
    quiz: Object.freeze({
      prompt: "بنقول إيه لما نبدأ الإفطار؟",
      choices: Object.freeze(["الحمد لله الذي أطعمنا وسقانا", "نلعب قبل الأكل", "ننسى الدعاء"]),
      answerIndex: 0
    }),
    hidden: false,
    updatedAt: "2026-02-20T00:00:00.000Z",
    updatedBy: "إدارة نبض"
  }),
  Object.freeze({
    id: "ramadan-laylat-qadr",
    title: "ليلة القدر ونجمة الأمل",
    age: "7–12 سنة",
    duration: "2 دقيقة",
    youtubeId: "",
    youtubeUrl: "",
    scenes: Object.freeze([
      Object.freeze({
        visual: "سماء صافية ونجوم مضيئة، وأخ وأخته يتأمّلان السماء من الشرفة.",
        dialogue: "أجمل هدية نطلبها في الدعاء هي الخير والسلام.",
        youtubeId: "4jau_aVB0kc"
      }),
      Object.freeze({
        visual: "الأخ والأخت يكتبان أمنية طيبة في دفتر صغير تحت ضوء خفيف.",
        dialogue: "الدعاء مع العمل الصالح بيصنع فرق.",
        youtubeId: "uRPeu7mVRNI"
      })
    ]),
    quiz: Object.freeze({
      prompt: "إيه أكتر عادة حلوة ممكن نعملها في العشر الأواخر؟",
      choices: Object.freeze(["الدعاء والعمل الصالح", "السهر بلا فائدة", "ترك قراءة القرآن"]),
      answerIndex: 0
    }),
    hidden: false,
    updatedAt: "2026-02-20T00:00:00.000Z",
    updatedBy: "إدارة نبض"
  }),
  Object.freeze({
    id: "ramadan-eid-hakeeba",
    title: "حقيبة العيد الصغيرة",
    age: "6–11 سنة",
    duration: "2 دقيقة",
    youtubeId: "",
    youtubeUrl: "",
    scenes: Object.freeze([
      Object.freeze({
        visual: "أطفال يرتّبون حقيبة صغيرة فيها كتب وقصص وألعاب نظيفة قبل العيد.",
        dialogue: "فرحة العيد بتكبر لما نشاركها مع غيرنا.",
        youtubeId: "k-eKa5u9e4g"
      }),
      Object.freeze({
        visual: "الأطفال يسلّمون الحقيبة للصغار بابتسامة وفرح.",
        dialogue: "كل عام وأنتم بخير.",
        youtubeId: "bbRnqJkHVoc"
      })
    ]),
    quiz: Object.freeze({
      prompt: "ليه بنفرح لما نهدي غيرنا في العيد؟",
      choices: Object.freeze(["لأن الفرحة تكبر لما نشاركها", "لأننا نريد هدايا أكثر", "لأن العيد يطول"]),
      answerIndex: 0
    }),
    hidden: false,
    updatedAt: "2026-02-20T00:00:00.000Z",
    updatedBy: "إدارة نبض"
  }),
  Object.freeze({
    id: "ramadan-hasanat-daftar",
    title: "دفتر حسنات رمضان",
    age: "6–12 سنة",
    duration: "2 دقيقة",
    youtubeId: "",
    youtubeUrl: "",
    scenes: Object.freeze([
      Object.freeze({
        visual: "دفتر مفتوح مرسوم على صفحته شمس وفانوس، وطفل يكتب خطوة صغيرة لليوم.",
        dialogue: "خطوة صغيرة كل يوم أحسن من خطوة كبيرة مرة واحدة.",
        youtubeId: "VKXTa7EkUac"
      }),
      Object.freeze({
        visual: "الطفل يغلق الدفتر برضا وهو يبتسم بعد أن دوّن حسناته.",
        dialogue: "بكرا نكمل بنفس الحماس.",
        youtubeId: "z2N5Xu70VDs"
      })
    ]),
    quiz: Object.freeze({
      prompt: "إيه خطوة صغيرة هتلتزم بيها النهاردة؟",
      choices: Object.freeze(["كلمة طيبة ومساعدة في البيت", "تأجيل الحسنات لبكرة", "انتظار الآخرين"]),
      answerIndex: 0
    }),
    hidden: false,
    updatedAt: "2026-02-20T00:00:00.000Z",
    updatedBy: "إدارة نبض"
  })
]);

function cleanLine(value, maxLength = 4000) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function cleanId(value, maxLength = 160) {
  return cleanLine(value, maxLength).replace(/\s+/g, "-");
}

function normalizeTimestamp(value) {
  return typeof value === "string" && value.trim() ? value.trim() : new Date().toISOString();
}

export function extractYouTubeId(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
  const candidates = [raw];
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) candidates.push(`https://${raw}`);
  for (const candidate of candidates) {
    let url;
    try {
      url = new URL(candidate);
    } catch (error) {
      continue;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") continue;
    const host = url.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");
    if (!["youtube.com", "youtube-nocookie.com", "youtu.be"].includes(host)) continue;
    let id = "";
    const segments = url.pathname.split("/").filter(Boolean);
    if (host === "youtu.be") id = segments[0] || "";
    else if (url.pathname === "/watch") id = url.searchParams.get("v") || "";
    else if (["embed", "shorts", "live"].includes(segments[0])) id = segments[1] || "";
    if (/^[A-Za-z0-9_-]{11}$/.test(id)) return id;
  }
  return "";
}

export function buildYouTubeEmbedUrl(id, { autoplay = false, mute = false } = {}) {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
    hl: "ar"
  });
  if (autoplay) params.set("autoplay", "1");
  if (mute) params.set("mute", "1");
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export function buildYouTubeWatchUrl(id) {
  return `https://www.youtube.com/watch?v=${id}`;
}

export function parseRamadanScenes(text) {
  const lines = String(text ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!lines.length) throw new Error("أضف مشهدًا واحدًا على الأقل بصيغة «الوصف البصري | نص الحوار | رابط فيديو المشهد (اختياري)».");
  if (lines.length > MAX_RAMADAN_SCENES) throw new Error(`الحد الأقصى ${MAX_RAMADAN_SCENES} مشهدًا للحلقة الواحدة.`);
  return lines.map((line, index) => {
    const parts = line.split("|").map((part) => part.trim());
    if (parts.length < 2) throw new Error(`المشهد ${index + 1}: اكتب «الوصف البصري | نص الحوار» مع رابط فيديو اختياري بعده.`);
    const visual = parts[0];
    const dialogue = parts[1];
    const videoInput = parts.slice(2).join("|").trim();
    if (!visual || !dialogue) throw new Error(`المشهد ${index + 1}: اكتب «الوصف البصري | نص الحوار» مع جزء غير فارغ لكل منهما.`);
    if (visual.length > 1200) throw new Error(`المشهد ${index + 1}: الوصف البصري أطول من 1200 حرف.`);
    if (dialogue.length > 2500) throw new Error(`المشهد ${index + 1}: نص الحوار أطول من 2500 حرف.`);
    const youtubeId = videoInput ? extractYouTubeId(videoInput) : "";
    if (videoInput && !youtubeId) throw new Error(`المشهد ${index + 1}: رابط فيديو المشهد غير صالح. استخدم رابط YouTube أو معرّف فيديو من 11 حرفًا.`);
    return youtubeId ? { visual, dialogue, youtubeId } : { visual, dialogue };
  });
}

export function formatRamadanScenes(scenes) {
  return (Array.isArray(scenes) ? scenes : [])
    .map((scene) => {
      const base = `${scene.visual} | ${scene.dialogue}`;
      return scene.youtubeId ? `${base} | ${buildYouTubeWatchUrl(scene.youtubeId)}` : base;
    })
    .join("\n");
}

export function parseRamadanQuiz({ question, choicesText } = {}) {
  const prompt = String(question ?? "").trim();
  const rawChoices = String(choicesText ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!prompt && !rawChoices.length) return null;
  if (!prompt) throw new Error("أدخل نص السؤال أو اترك السؤال والخيارات فارغة تمامًا.");
  if (rawChoices.length < 2) throw new Error("أضف خيارين على الأقل لسؤال النهاية.");
  if (rawChoices.length > MAX_RAMADAN_CHOICES) throw new Error(`الحد الأقصى ${MAX_RAMADAN_CHOICES} خيارات للسؤال الواحد.`);
  const choices = [];
  let answerIndex = -1;
  rawChoices.forEach((line, index) => {
    const isCorrect = line.startsWith("*");
    const text = (isCorrect ? line.slice(1) : line).trim();
    if (!text) throw new Error(`الخيار ${index + 1} فارغ.`);
    if (text.length > 300) throw new Error(`الخيار ${index + 1} أطول من 300 حرف.`);
    if (isCorrect) {
      if (answerIndex >= 0) throw new Error("ضع نجمة (*) قبل إجابة صحيحة واحدة فقط.");
      answerIndex = choices.length;
    }
    choices.push(text);
  });
  if (answerIndex < 0) throw new Error("ضع نجمة (*) قبل الإجابة الصحيحة.");
  return { prompt, choices, answerIndex };
}

export function formatRamadanQuizChoices(quiz) {
  if (!quiz || !Array.isArray(quiz.choices)) return "";
  return quiz.choices
    .map((choice, index) => `${index === quiz.answerIndex ? "*" : ""}${choice}`)
    .join("\n");
}

function normalizeRamadanQuiz(raw) {
  if (!raw || typeof raw !== "object") return null;
  const prompt = cleanLine(raw.prompt ?? raw.question, 400);
  if (!prompt) return null;
  const choices = (Array.isArray(raw.choices) ? raw.choices : [])
    .map((choice) => cleanLine(choice, 300))
    .filter(Boolean)
    .slice(0, MAX_RAMADAN_CHOICES);
  const answerIndex = Number(raw.answerIndex);
  if (choices.length < 2 || !Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex >= choices.length) return null;
  return { prompt, choices, answerIndex };
}

export function normalizeRamadanEpisode(raw) {
  if (!raw || typeof raw !== "object") return null;
  const id = cleanId(raw.id, 120);
  const title = cleanLine(raw.title, 200);
  if (!id || !title) return null;
  const scenes = (Array.isArray(raw.scenes) ? raw.scenes : [])
    .map((scene) => ({
      visual: cleanLine(scene?.visual, 1200),
      dialogue: cleanLine(scene?.dialogue, 2500),
      youtubeId: extractYouTubeId(scene?.youtubeId || scene?.youtubeUrl || scene?.videoId || scene?.videoUrl || "")
    }))
    .filter((scene) => scene.visual && scene.dialogue)
    .slice(0, MAX_RAMADAN_SCENES);
  if (!scenes.length) return null;
  const youtubeId = extractYouTubeId(raw.youtubeId || raw.youtubeUrl || raw.youtube || "");
  return {
    id,
    title,
    childName: cleanLine(raw.childName, MAX_RAMADAN_CHILD_NAME),
    age: cleanLine(raw.age, 80) || "لكل الأعمار",
    duration: cleanLine(raw.duration, 80) || "غير محدد",
    youtubeId,
    youtubeUrl: youtubeId ? buildYouTubeWatchUrl(youtubeId) : "",
    scenes,
    quiz: normalizeRamadanQuiz(raw.quiz),
    hidden: raw.hidden === true,
    updatedAt: normalizeTimestamp(raw.updatedAt),
    updatedBy: cleanLine(raw.updatedBy, 200)
  };
}

function applyDefaultSceneVideos(episodes) {
  const defaultsById = new Map(DEFAULT_RAMADAN_EPISODES.map((episode) => [episode.id, episode]));
  return episodes.map((episode) => {
    const fallback = defaultsById.get(episode.id);
    if (!fallback) return episode;
    let changed = false;
    const scenes = episode.scenes.map((scene) => {
      if (scene.youtubeId) return scene;
      const defaultScene = fallback.scenes.find((item) => item.youtubeId
        && cleanLine(item.visual, 1200) === scene.visual
        && cleanLine(item.dialogue, 2500) === scene.dialogue);
      if (!defaultScene) return scene;
      changed = true;
      return { ...scene, youtubeId: defaultScene.youtubeId };
    });
    return changed ? { ...episode, scenes } : episode;
  });
}

export function normalizeRamadanEpisodes(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const result = [];
  for (const item of raw) {
    const episode = normalizeRamadanEpisode(item);
    if (!episode || seen.has(episode.id)) continue;
    seen.add(episode.id);
    result.push(episode);
    if (result.length >= MAX_RAMADAN_EPISODES) break;
  }
  return applyDefaultSceneVideos(result);
}

export function normalizeRamadanSetting(raw) {
  if (!raw) return null;
  if (Array.isArray(raw)) return normalizeRamadanEpisodes(raw);
  if (typeof raw === "object" && Array.isArray(raw.episodes)) return normalizeRamadanEpisodes(raw.episodes);
  return null;
}

export function readStoredRamadanEpisodes() {
  try {
    const raw = globalThis.localStorage?.getItem(RAMADAN_EPISODES_STORAGE_KEY);
    if (raw === null || raw === undefined) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return normalizeRamadanEpisodes(parsed);
  } catch (error) {
    return null;
  }
}

export function readRamadanEpisodes() {
  const stored = readStoredRamadanEpisodes();
  return stored === null ? normalizeRamadanEpisodes(DEFAULT_RAMADAN_EPISODES) : stored;
}

export function writeRamadanEpisodes(list) {
  const normalized = normalizeRamadanEpisodes(list);
  try {
    globalThis.localStorage?.setItem(RAMADAN_EPISODES_STORAGE_KEY, JSON.stringify(normalized));
  } catch (error) {
    // تبقى القائمة فعّالة في الجلسة الحالية إذا تعذّر الحفظ المحلي.
  }
  return normalized;
}

export function getVisibleRamadanEpisodes(episodes) {
  return (Array.isArray(episodes) ? episodes : []).filter((episode) => episode && episode.hidden !== true);
}
