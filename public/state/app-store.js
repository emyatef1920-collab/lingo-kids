const listeners = new Set();
const backgroundStorageKey = "nabd:background";

export const backgroundOptions = Object.freeze([
  { id: "default", group: "basic", label: "الأساسية الهادئة", icon: "🌤️", description: "ألوان بسيطة ومريحة", preview: "linear-gradient(135deg, #f6f7fb 0 52%, #eeebff 52%)" },
  { id: "kids-space", group: "boys", label: "الفضاء والنجوم", icon: "🚀", description: "مغامرة بين الكواكب", preview: "linear-gradient(135deg, #eff6ff 0 52%, #ceddfd 52%)" },
  { id: "kids-dino", group: "boys", label: "مغامرة الديناصورات", icon: "🦕", description: "ألوان خضراء لطيفة", preview: "linear-gradient(135deg, #f0f7ed 0 52%, #c6e5c1 52%)" },
  { id: "kids-ocean", group: "boys", label: "عالم البحار", icon: "🐳", description: "أمواج وكائنات بحرية", preview: "linear-gradient(135deg, #eaf8fa 0 52%, #b7e5e9 52%)" },
  { id: "kids-unicorn", group: "girls", label: "قوس قزح خيالي", icon: "🦄", description: "ألوان بنفسجية ووردية", preview: "linear-gradient(135deg, #fbf2fb 0 52%, #e9c9f2 52%)" },
  { id: "kids-garden", group: "girls", label: "حديقة الزهور", icon: "🌸", description: "زهور وألوان ربيعية", preview: "linear-gradient(135deg, #fff5f1 0 52%, #f3c7d1 52%)" },
  { id: "kids-clouds", group: "girls", label: "غيوم ونجوم", icon: "☁️", description: "سماء حالمة وهادئة", preview: "linear-gradient(135deg, #f2f5ff 0 52%, #d9e2fa 52%)" },
  { id: "ocean", group: "adults", label: "المحيط الهادئ", icon: "🌊", description: "درجات زرقاء منعشة", preview: "linear-gradient(135deg, #edf6fa 0 52%, #c7e4ec 52%)" },
  { id: "forest", group: "adults", label: "الغابة الهادئة", icon: "🌿", description: "درجات خضراء طبيعية", preview: "linear-gradient(135deg, #f0f6ef 0 52%, #d3e7d4 52%)" },
  { id: "sunset", group: "adults", label: "الغروب الدافئ", icon: "🌅", description: "درجات خوخية ناعمة", preview: "linear-gradient(135deg, #fff5ef 0 52%, #f5d5c8 52%)" },
  { id: "lavender", group: "adults", label: "لافندر", icon: "💜", description: "درجات بنفسجية خفيفة", preview: "linear-gradient(135deg, #f5f1fb 0 52%, #e3d5f5 52%)" },
  { id: "sage", group: "adults", label: "أخضر مريمي", icon: "🍃", description: "لون طبيعي مريح للعين", preview: "linear-gradient(135deg, #f0f5ef 0 52%, #d2e3d7 52%)" },
  { id: "sand", group: "adults", label: "رمال دافئة", icon: "🏜️", description: "درجات ترابية هادئة", preview: "linear-gradient(135deg, #f7f3ea 0 52%, #eadfc9 52%)" },
  { id: "sky", group: "adults", label: "سماء صافية", icon: "☁️", description: "درجات سماوية خفيفة", preview: "linear-gradient(135deg, #eff5f8 0 52%, #d5e5eb 52%)" }
]);

function getSavedBackground() {
  try {
    const savedBackground = localStorage.getItem(backgroundStorageKey);
    return backgroundOptions.some((option) => option.id === savedBackground)
      ? savedBackground
      : "default";
  } catch (error) {
    console.error("تعذّر تحميل الخلفية المحفوظة.", error);
    return "default";
  }
}

let state = Object.freeze({
  profile: null,
  activeView: "الرئيسية",
  activeNavView: "الرئيسية",
  theme: "light",
  background: getSavedBackground(),
  languages: Object.freeze({
    children: "ar",
    adults: "ar",
    stories: "all"
  }),
  levels: Object.freeze({
    children: "beginner"
  }),
  storyAudience: "all",
  currentLevel: null,
  enrollments: Object.freeze([]),
  schedule: Object.freeze([]),
  messages: Object.freeze([]),
  quizResults: Object.freeze([])
});

function update(patch) {
  state = Object.freeze({ ...state, ...patch });
  listeners.forEach((listener) => listener(state));
}

export const appStore = {
  getState() {
    return state;
  },

  subscribe(listener) {
    listeners.add(listener);
    listener(state);
    return () => listeners.delete(listener);
  },

  setProfile(profile) {
    update({ profile });
  },

  navigate(activeView, activeNavView = state.activeNavView) {
    update({ activeView, activeNavView });
  },

  setLanguage(audience, languageId) {
    update({ languages: Object.freeze({ ...state.languages, [audience]: languageId }) });
  },

  setLevel(audience, levelId) {
    update({ levels: Object.freeze({ ...state.levels, [audience]: levelId }) });
  },

  setStoryAudience(audience) {
    update({ storyAudience: audience });
  },

  setTheme(theme) {
    if (theme !== "light" && theme !== "dark") {
      throw new Error(`مظهر غير معروف: ${theme}`);
    }
    update({ theme });
  },

  setBackground(background) {
    if (!backgroundOptions.some((option) => option.id === background)) {
      throw new Error(`خلفية غير معروفة: ${background}`);
    }
    try {
      localStorage.setItem(backgroundStorageKey, background);
    } catch (error) {
      throw new Error(`تعذّر حفظ الخلفية على هذا الجهاز: ${error.message}`);
    }
    update({ background });
  },

  setCurrentLevel(currentLevel) {
    update({ currentLevel });
  },

  addEnrollment(enrollment) {
    if (state.enrollments.some((item) => item.id === enrollment.id)) return;
    update({ enrollments: Object.freeze([...state.enrollments, Object.freeze(enrollment)]) });
  },

  addScheduleEntry(entry) {
    update({ schedule: Object.freeze([...state.schedule, Object.freeze(entry)]) });
  },

  removeScheduleEntry(entryId) {
    update({ schedule: Object.freeze(state.schedule.filter((entry) => entry.id !== entryId)) });
  },

  addMessage(message) {
    update({ messages: Object.freeze([...state.messages, Object.freeze(message)]) });
  },

  addQuizResult(result) {
    update({ quizResults: Object.freeze([...state.quizResults, Object.freeze(result)]) });
  },

  clearUserData() {
    update({
      enrollments: Object.freeze([]),
      schedule: Object.freeze([]),
      messages: Object.freeze([]),
      quizResults: Object.freeze([])
    });
  }
};
