import { hasFirebaseConfig } from "./auth/firebase-config.js";
import {
  clearPhoneVerification,
  confirmPhoneVerification,
  createEmailAccount,
  observeAuthState,
  refreshCurrentProfile,
  sendPhoneVerification,
  signInAnonymously,
  signInWithEmailPassword,
  signInWithGoogle,
  signOut,
  updateUserPassword,
  uploadProfilePhoto,
  updateUserProfile
} from "./auth/firebase-auth.js";
import {
  formatAdminSourceLabel,
  getAdminAllowlistDetails,
  isAdminProfile,
  markAdminsCollectionAdmin,
  normalizeAdminEmail,
  normalizeAdminUid,
  readStoredAdminAllowlist,
  resolveAdminStatus,
  writeStoredAdminAllowlist
} from "./admin/admin-config.js";
import {
  ADMIN_UNAUTHORIZED_MESSAGE,
  AD_ELIGIBLE_VIEWS,
  AD_EXCLUDED_VIEWS,
  SECTION_VISIBILITY_OPTIONS,
  assertAdmin,
  buildManagedLevel,
  cacheRemoteAllowlist,
  clearAdminContent,
  emptyContentOverlay,
  fetchAdminSession,
  fetchOwnSubscription,
  fetchRemoteSubscriptions,
  findSubscriptionForProfile,
  isSubscriptionActive,
  lessonOverrideKey,
  loadRemoteAdminSettings,
  normalizeContentOverlay,
  normalizeSectionsConfig,
  normalizeSubscriptionIdentifier,
  pushRemoteAdminContent,
  pushRemoteAdminSections,
  pushRemoteAllowlist,
  pushRemoteRamadanEpisodes,
  pushRemoteSubscription,
  readAdminContent,
  readAdminSections,
  readAdminSubscriptions,
  removeLocalSubscription,
  removeRemoteSubscription,
  subscriptionDocIdFromIdentifier,
  testOverrideKey,
  upsertLocalSubscription,
  writeAdminContent,
  writeAdminSections,
  writeAdminSubscriptions
} from "./admin/admin-service.js";
import {
  adultCourses,
  childrenCourses,
  getCourseLevel,
  getNovelById,
  getStoryById,
  languages,
  novels,
  stories
} from "./data/catalog.js";
import {
  getPublishedCurriculumFoundation,
  getPublishedCurriculumItemParts,
  getPublishedCurriculumPathway,
  listLocalCurriculumItems,
  listPublishedCurriculumItems
} from "./data/curriculum-service.js";
import { mountStudyTutor } from "./data/study-tutor-widget.js";
import { speakText, stopSpeaking } from "./data/speech-synthesis.mjs";
import { buildStoryFileName, buildStoryText } from "./data/story-download.mjs";
import { getChildrenNovelParts } from "./data/children-novels.js";
import { adultNovelGenres, getAdultNovelParts } from "./data/adult-novels.js";
import { adhkar, adhkarCategories } from "./data/adhkar.js";
import {
  clampRepeatCount,
  formatAyahNumber,
  getReciterLabel,
  groupAyahsByPage,
  quranReciters,
  quranRepeatPresets,
  stripLeadingBasmala,
  surahShowsBasmalaHeader,
  tafsirEditions
} from "./data/quran-meta.js";
import {
  filterProphetStories,
  getProphetStoryById,
  getProphetStoryText,
  prophetStories,
  prophetStoryFilters
} from "./data/prophets.js";
import { createSectionController } from "./app/section-controller.js";
import {
  RAMADAN_EID_SONG_PRICE,
  RAMADAN_NARRATION_RATE,
  RAMADAN_PROGRESS_STORAGE_KEY,
  RAMADAN_SEASON_DAYS,
  RAMADAN_SEASON_START,
  RAMADAN_SEGMENT_PAUSE_MS,
  RAMADAN_SUPPORT_CONTACTS,
  buildRamadanChildOfferHref,
  buildRamadanChildOfferMessage,
  buildRamadanEidSongHref,
  buildRamadanEidSongMessage,
  countRamadanWords,
  estimateRamadanEpisodeSeconds,
  formatRamadanQuizChoices,
  formatRamadanStory,
  getRamadanEpisodeReleaseDate,
  getRamadanSeasonStatus,
  getVisibleRamadanEpisodes,
  isRamadanEpisodeUnlocked,
  normalizeRamadanEpisode,
  normalizeRamadanEpisodes,
  normalizeRamadanSeasonStart,
  parseRamadanQuiz,
  parseRamadanStory,
  readRamadanEpisodes,
  sortRamadanEpisodesByRelease,
  writeRamadanEpisodes
} from "./app/ramadan-episodes.js";
import { appStore, backgroundOptions } from "./state/app-store.js";
import {
  blockUser,
  deleteAdminUser,
  findUserByEmail,
  getPublicUserProfile,
  listAdminUsers,
  respondToFriendRequest,
  sendDirectMessage,
  sendFriendRequest,
  sendPublicMessage,
  setAdminUserBan,
  subscribeBlockedUsers,
  subscribeDirectMessages,
  subscribeFriendships,
  subscribePublicMessages,
  syncChatProfile,
  unblockUser
} from "./data/chat-service.js";
import {
  clearManagedNovels,
  isNovelPublic,
  makeNovelUnpublished,
  parseNovelImport,
  publishVerifiedNovel,
  readManagedNovels,
  saveManagedNovels
} from "./data/novel-library.js";

document.addEventListener("DOMContentLoaded", async () => {
  if (window.lucide) window.lucide.createIcons();
  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", () => window.speechSynthesis.getVoices());
  }

  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");
  const menuBtn = document.getElementById("menuBtn");
  const toast = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  const authMessage = document.getElementById("authMessage");
  const signInButton = document.getElementById("googleSignInBtn");
  const emailMethodButton = document.getElementById("emailMethodBtn");
  const phoneMethodButton = document.getElementById("phoneMethodBtn");
  const emailAuthPanel = document.getElementById("emailAuthPanel");
  const phoneAuthPanel = document.getElementById("phoneAuthPanel");
  const emailAuthForm = document.getElementById("emailAuthForm");
  const emailSubmitButton = document.getElementById("emailSubmitBtn");
  const phoneAuthForm = document.getElementById("phoneAuthForm");
  const phoneCodeForm = document.getElementById("phoneCodeForm");
  const sendPhoneCodeButton = document.getElementById("sendPhoneCodeBtn");
  const anonymousSignInButton = document.getElementById("anonymousSignInBtn");
  let emailAuthMode = "signIn";
  let managedNovels = [];
  let publishedCurriculumItems = [];
  let curriculumLoadError = "";
  let curriculumLoadPromise;
  const curriculumItemParts = new Map();
  let novelStorageError = "";
  let novelManagerMessage = "";
  let adminContentOverlay = readAdminContent();
  let adminSectionsConfig = readAdminSections();
  let adminActiveTab = "users";
  let adminSubscriptionEditingId = "";
  let adminRamadanEditingId = "";
  let adminSessionRequestId = 0;
  let ramadanEpisodes = readRamadanEpisodes();
  let ramadanScreen = "episodes";
  let ramadanActiveEpisodeId = "";
  let ramadanSegmentIndex = 0;
  let ramadanPhase = "listen";
  let ramadanPlaying = false;
  let ramadanPlayToken = 0;
  let ramadanAdvanceTimer = null;
  let ramadanSegmentWatchdogTimer = null;
  let ramadanProgressTimer = null;
  let ramadanSegmentStartedAt = 0;
  let ramadanNextUnlockTimer = null;
  let ramadanUnlockDayKey = "";
  let ramadanRenderedPlayerKey = "";
  let ramadanQuizResult = "";
  let ramadanWrongChoices = new Set();
  let ramadanShareExpanded = false;
  const RAMADAN_RECORDER_MAX_MS = 60000;
  let ramadanRecorderStatus = "idle";
  let ramadanRecorderEpisodeId = "";
  let ramadanRecorderMedia = null;
  let ramadanRecorderStream = null;
  let ramadanRecorderChunks = [];
  let ramadanRecorderBlob = null;
  let ramadanRecorderUrl = "";
  let ramadanRecorderStartedAt = 0;
  let ramadanRecorderElapsedMs = 0;
  let ramadanRecorderTimer = null;
  let ramadanRecorderStopping = false;
  let ramadanRecorderAutoStopped = false;
  let ramadanRecorderBlockedMessage = "";
  let ramadanRecorderNotice = "";
  let ramadanRecorderNoticeTone = "";
  let ramadanRecorderPlaying = false;
  let ramadanRecorderAudio = null;
  let ramadanRecorderRequestToken = 0;
  try {
    managedNovels = readManagedNovels();
  } catch (error) {
    novelStorageError = error.message;
  }
  const content = document.querySelector(".content");
  let toastTimer;
  let recording;
  let disposeStudyTutor;
  let sectionController;
  let chatProfileUid = null;
  let chatProfileReadyUid = null;
  let unsubscribePublicMessages;
  let unsubscribeFriendships;
  let unsubscribeBlockedUsers;
  let unsubscribeDirectMessages;
  let currentFriendships = [];
  let currentBlockedUsers = [];
  let activeFriendshipId = null;
  let activeDirectUserUid = null;
  let adminUsersPageToken = null;
  let adminUsers = [];

  function showToast(message) {
    toastText.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function setAuthMessage(message, isError = false) {
    authMessage.textContent = message;
    authMessage.classList.toggle("error", isError);
  }

  function getAuthErrorMessage(error) {
    const messages = {
      "auth/email-already-in-use": "هذا البريد مسجّل بالفعل. سجّلي الدخول بدل إنشاء حساب جديد.",
      "auth/invalid-email": "تحققي من صيغة البريد الإلكتروني.",
      "auth/weak-password": "كلمة المرور ضعيفة؛ استخدمي كلمة مرور أقوى.",
      "auth/invalid-credential": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      "auth/invalid-login-credentials": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      "auth/wrong-password": "كلمة المرور غير صحيحة.",
      "auth/user-not-found": "لا يوجد حساب بهذا البريد.",
      "auth/operation-not-allowed": "طريقة الدخول هذه غير مفعّلة في Firebase Authentication.",
      "auth/unauthorized-domain": "أضيفي نطاق الموقع إلى Authorized domains في إعدادات Firebase Authentication.",
      "auth/invalid-phone-number": "أدخلي رقم الهاتف بصيغة دولية مثل ‎+9665XXXXXXXX.",
      "auth/missing-phone-number": "أدخلي رقم الهاتف أولًا.",
      "auth/captcha-check-failed": "تعذّر التحقق من reCAPTCHA. أعيدي المحاولة.",
      "auth/invalid-app-credential": "تعذّر التحقق من reCAPTCHA أو صلاحية التطبيق.",
      "auth/quota-exceeded": "تجاوز إرسال الرسائل الحد المتاح لهذا المشروع.",
      "auth/too-many-requests": "محاولات كثيرة؛ انتظري قليلًا ثم أعيدي المحاولة.",
      "auth/invalid-verification-code": "رمز التحقق غير صحيح.",
      "auth/code-expired": "انتهت صلاحية الرمز؛ أرسلي رمزًا جديدًا.",
      "auth/network-request-failed": "تعذّر الاتصال بالشبكة. تحققي من اتصال الإنترنت."
    };
    return messages[error.code] || error.message || "حدث خطأ غير متوقع أثناء تسجيل الدخول.";
  }

  function requireFirebaseConfig() {
    if (hasFirebaseConfig()) return true;
    setAuthMessage("أكملي إعداد Firebase في auth/firebase-config.js قبل استخدام تسجيل الدخول.", true);
    return false;
  }

  function setAuthMethod(method) {
    const isEmail = method === "email" || phoneMethodButton.hidden;
    emailMethodButton.classList.toggle("active", isEmail);
    phoneMethodButton.classList.toggle("active", !isEmail);
    emailMethodButton.setAttribute("aria-selected", String(isEmail));
    phoneMethodButton.setAttribute("aria-selected", String(!isEmail));
    emailMethodButton.tabIndex = isEmail ? 0 : -1;
    phoneMethodButton.tabIndex = isEmail ? -1 : 0;
    emailAuthPanel.hidden = !isEmail;
    phoneAuthPanel.hidden = isEmail;
    if (isEmail) {
      clearPhoneVerification();
      phoneCodeForm.hidden = true;
      phoneCodeForm.reset();
    }
    setAuthMessage("");
  }

  function setEmailAuthMode(mode) {
    emailAuthMode = mode;
    const registering = mode === "register";
    emailSubmitButton.textContent = registering ? "إنشاء الحساب" : "تسجيل الدخول بالبريد";
    emailAuthForm.elements.password.autocomplete = registering ? "new-password" : "current-password";
    document.getElementById("emailModeToggle").textContent = registering
      ? "لديك حساب بالفعل؟ سجّل الدخول"
      : "ليس لديك حساب؟ أنشئ حسابًا";
    setAuthMessage("");
  }

  function closeMobileMenu() {
    sidebar.classList.remove("open");
    overlay.classList.remove("show");
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function addView(name, className, html) {
    const section = document.createElement("section");
    section.className = className;
    section.dataset.viewSection = name;
    section.hidden = true;
    section.innerHTML = html;
    content.appendChild(section);
    return section;
  }

  function isReadingHidden(readingId) {
    const hidden = adminContentOverlay.hiddenReadings || [];
    return hidden.includes(readingId) || hidden.includes(`story:${readingId}`) || hidden.includes(`novel:${readingId}`);
  }

  function applyAdminReadingOverride(item) {
    const override = adminContentOverlay.readingOverrides?.[item.id];
    if (!override) return item;
    const next = { ...item };
    if (override.title) next.title = override.title;
    if (override.summary) next.summary = override.summary;
    if (override.author) next.author = override.author;
    if (override.level) next.level = override.level;
    if (override.cover) next.cover = override.cover;
    return next;
  }

  function buildCustomStoryItem(raw) {
    const language = languages.find((item) => item.id === raw.languageId);
    return {
      id: raw.id,
      contentType: "story",
      title: raw.title,
      languageId: raw.languageId,
      language: language?.label || raw.languageId,
      audience: raw.audience,
      ageRange: raw.ageRange,
      ageLabel: raw.ageRange,
      author: raw.author,
      summary: raw.summary,
      level: raw.level,
      cover: raw.cover,
      text: raw.text,
      is_published: true,
      origin: "nabd_admin",
      license_proof: "إدارة نبض: محتوى داخلي أُنشئ ورُوجع من فريق المنصة",
      source_name: "إدارة نبض",
      source_url: "",
      reviewed_at: new Date().toISOString().slice(0, 10),
      translator: ""
    };
  }

  function buildCustomNovelItem(raw) {
    const language = languages.find((item) => item.id === raw.languageId);
    return {
      id: raw.id,
      contentType: "novel",
      title: raw.title,
      languageId: raw.languageId,
      language: language?.label || raw.languageId,
      audience: raw.audience,
      ageRange: raw.ageRange,
      author: raw.author,
      summary: raw.summary,
      level: raw.level,
      cover: raw.cover,
      is_published: true,
      origin: "nabd_admin",
      license_proof: "إدارة نبض: محتوى داخلي أُنشئ ورُوجع من فريق المنصة",
      source_name: "إدارة نبض",
      source_url: "",
      reviewed_at: new Date().toISOString().slice(0, 10),
      translator: "",
      parts: [{ title: raw.title, chapters: [{ title: raw.title, text: raw.text }] }]
    };
  }

  function getNovelCollection() {
    const customNovels = (adminContentOverlay.customReadings || [])
      .filter((item) => item.contentType === "novel" && !isReadingHidden(item.id))
      .map(buildCustomNovelItem);
    return [
      ...novels,
      ...publishedCurriculumItems
        .filter((item) => item.contentType === "novel")
        .map((item) => ({ ...item, parts: [] })),
      ...managedNovels.filter((item) => item.contentType === "novel"),
      ...customNovels
    ].filter((item) => !isReadingHidden(item.id)).map(applyAdminReadingOverride);
  }

  function getStoryCollection() {
    const managedStories = managedNovels
      .filter((item) => item.contentType === "story")
      .map((story) => {
        const language = languages.find((item) => item.id === story.languageId);
        return {
          ...story,
          language: language.label,
          ageLabel: story.ageRange,
          level: story.level || "قراءة إضافية",
          cover: story.cover || "📖",
          text: story.parts.flatMap((part) => part.chapters.map((chapter) => chapter.text)).join("\n\n")
        };
      });
    const remoteStories = publishedCurriculumItems
      .filter((item) => item.contentType === "story")
      .map((story) => {
        const language = languages.find((item) => item.id === story.languageId);
        return {
          ...story,
          language: language.label,
          ageLabel: story.ageRange,
          level: story.level || "قراءة إضافية",
          cover: story.cover || "📖",
          text: story.parts
            ? story.parts.flatMap((part) => part.chapters.map((chapter) => chapter.text)).join("\n\n")
            : ""
        };
      });
    const customStories = (adminContentOverlay.customReadings || [])
      .filter((item) => item.contentType === "story" && !isReadingHidden(item.id))
      .map(buildCustomStoryItem);
    return [...stories, ...managedStories, ...remoteStories, ...customStories]
      .filter((story) => !isReadingHidden(story.id))
      .map(applyAdminReadingOverride);
  }

  function mergeCurriculumItems(localItems, remoteItems) {
    const items = [...new Map([...remoteItems, ...localItems].map((item) => [item.id, item])).values()];
    const invalidItem = items.find((item) =>
      !["story", "novel"].includes(item.contentType) ||
      !languages.some((language) => language.id === item.languageId) ||
      !["children", "adults"].includes(item.audience)
    );
    if (invalidItem) {
      throw new Error(`سجل المحتوى ${invalidItem.id} يحتوي نوعًا أو لغة أو فئة غير مدعومة.`);
    }
    return items;
  }

  function getAllLibraryContent() {
    return [...getNovelCollection(), ...getStoryCollection()];
  }

  async function loadCompleteCurriculumItem(item) {
    if (item.parts?.length || !publishedCurriculumItems.some((remoteItem) => remoteItem.id === item.id)) return item;
    if (!curriculumItemParts.has(item.id)) {
      curriculumItemParts.set(item.id, getPublishedCurriculumItemParts(item.id));
    }
    let parts;
    try {
      parts = await curriculumItemParts.get(item.id);
    } catch (error) {
      curriculumItemParts.delete(item.id);
      throw error;
    }
    return {
      ...item,
      parts,
      text: parts.flatMap((part) => part.chapters.map((chapter) => chapter.text)).join("\n\n")
    };
  }

  function loadCurriculumCatalog() {
    if (!curriculumLoadPromise) {
      curriculumLoadPromise = (async () => {
        let localItems = [];
        let localError;
        try {
          localItems = await listLocalCurriculumItems();
        } catch (error) {
          localError = error;
        }
        publishedCurriculumItems = mergeCurriculumItems(localItems, []);
        curriculumLoadError = localError
          ? `تعذّر تحميل القصص المحلية: ${localError.message}`
          : "";
        renderStories();
        renderLibrary();
        renderTales();
        renderDailyLife();

        if (hasFirebaseConfig()) {
          void listPublishedCurriculumItems()
            .then((remoteItems) => {
              publishedCurriculumItems = mergeCurriculumItems(localItems, remoteItems);
              curriculumLoadError = "";
              renderStories();
              renderLibrary();
              renderTales();
              renderDailyLife();
            })
            .catch((error) => {
              curriculumLoadError = `تعذّر تحديث قاعدة البيانات: ${error.message}. المحتوى المحلي متاح للقراءة.`;
              renderStories();
              renderLibrary();
              renderTales();
              renderDailyLife();
            });
        }
        return publishedCurriculumItems;
      })().catch((error) => {
        curriculumLoadPromise = undefined;
        throw error;
      });
    }
    return curriculumLoadPromise;
  }

  function hasSecureUrl(value) {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }

  let activeSpeakButton = null;
  let currentNovelPages = [];

  function setSpeakButtonState(button, speaking) {
    if (!button) return;
    button.classList.toggle("is-speaking", speaking);
    button.setAttribute("aria-pressed", speaking ? "true" : "false");
    const label = button.querySelector("[data-speak-label]");
    if (label) {
      if (button.dataset.idleLabel) label.textContent = button.dataset.idleLabel;
      button.dataset.idleLabel = button.dataset.idleLabel || label.textContent;
      label.textContent = speaking ? "إيقاف الاستماع" : button.dataset.idleLabel;
    }
  }

  function resetSpeakButton(button = activeSpeakButton) {
    if (button) setSpeakButtonState(button, false);
    if (button === activeSpeakButton) activeSpeakButton = null;
  }

  function stopActiveSpeech() {
    if (activeSpeakButton) resetSpeakButton(activeSpeakButton);
    stopSpeaking();
  }

  function handleSpeakButton(button) {
    if (!button) return;
    if (activeSpeakButton === button && button.classList.contains("is-speaking")) {
      stopActiveSpeech();
      return;
    }
    if (activeSpeakButton) resetSpeakButton(activeSpeakButton);
    activeSpeakButton = button;
    setSpeakButtonState(button, true);
    void speakText(button.dataset.speak, button.dataset.language, {
      onError: (message) => {
        if (activeSpeakButton === button) resetSpeakButton(button);
        showToast(message);
      },
      onEnd: () => {
        if (activeSpeakButton === button) resetSpeakButton(button);
      }
    }).catch((error) => {
      if (activeSpeakButton === button) resetSpeakButton(button);
      showToast(error.message);
    });
  }

  function hydrateNovel(novel) {
    if (novel.parts?.length || !novel.generatedNovel) return novel;
    const parts = novel.audience === "adults" ? getAdultNovelParts(novel.id) : getChildrenNovelParts(novel.id);
    return parts.length ? { ...novel, parts } : novel;
  }

  function showNovelPage(pageIndex) {
    const pages = currentNovelPages;
    if (!pages.length) return;
    const index = Math.min(Math.max(Number(pageIndex) || 0, 0), pages.length - 1);
    const page = pages[index];
    stopActiveSpeech();
    novelReaderView.querySelector("#novelChapterTitle").textContent = page.title;
    novelReaderView.querySelector("#novelChapterText").textContent = page.text;
    const progress = novelReaderView.querySelector("#novelPageProgress");
    if (progress) progress.textContent = `صفحة ${index + 1} من ${pages.length}`;
    const select = novelReaderView.querySelector("#novelPageSelect");
    if (select) select.value = String(index);
    const prevButton = novelReaderView.querySelector("#novelPrevBtn");
    const nextButton = novelReaderView.querySelector("#novelNextBtn");
    if (prevButton) prevButton.disabled = index === 0;
    if (nextButton) nextButton.disabled = index === pages.length - 1;
    novelReaderView.querySelectorAll("[data-show-novel-chapter]").forEach((button, buttonIndex) => {
      const active = buttonIndex === index;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    const speakButton = novelReaderView.querySelector("#novelSpeakButton");
    if (speakButton) {
      speakButton.dataset.speak = page.text;
      resetSpeakButton(speakButton);
    }
  }

  function saveTextFile(filename, text) {
    const blob = new Blob(["\uFEFF", text.replace(/\r?\n/g, "\r\n")], { type: "text/plain;charset=utf-8" });
    const blobUrl = URL.createObjectURL(blob);
    const downloadLink = document.createElement("a");
    downloadLink.href = blobUrl;
    downloadLink.download = filename;
    downloadLink.style.display = "none";
    document.body.append(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
  }

  async function downloadStory(kind, itemId) {
    const wantsNovel = kind === "novel";
    const item = wantsNovel
      ? hydrateNovel(await loadCompleteCurriculumItem(getNovelById(itemId, getNovelCollection())))
      : await loadCompleteCurriculumItem(getStoryById(itemId, getStoryCollection()));
    if (!isNovelPublic(item)) {
      throw new Error(wantsNovel ? "هذه الرواية غير متاحة للتحميل." : "هذه القصة غير متاحة للتحميل.");
    }
    const language = languages.find((entry) => entry.id === item.languageId);
    const content = buildStoryText(item, { kind: wantsNovel ? "novel" : "story", languageLabel: language?.label || "" });
    saveTextFile(buildStoryFileName(item), content);
    showToast(wantsNovel ? "تم بدء تحميل الرواية." : "تم بدء تحميل القصة.");
  }

  function showView(viewName, navView = appStore.getState().activeNavView) {
    if (activeSpeakButton) stopActiveSpeech();
    if (isSectionHidden(viewName)) {
      showToast("هذا القسم مخفي حاليًا من إعدادات المنصة.");
      viewName = "الرئيسية";
      navView = "الرئيسية";
    }
    sectionController.show(viewName, navView);
  }

  function isSectionHidden(viewName) {
    if (!viewName) return false;
    return (adminSectionsConfig.hiddenSections || []).includes(viewName);
  }

  const homeSections = content.querySelectorAll(":scope > section");
  homeSections.forEach((section) => {
    section.dataset.viewSection = "الرئيسية";
  });

  const languageOptions = () => languages
    .map(({ id, label }) => `<option value="${id}">${escapeHtml(label)}</option>`)
    .join("");
  const backgroundGroups = [
    { id: "basic", label: "الخلفية الأساسية" },
    { id: "boys", label: "خلفيات كرتونية للأطفال - أولاد" },
    { id: "girls", label: "خلفيات كرتونية للأطفال - بنات" },
    { id: "adults", label: "خلفيات هادئة للكبار" }
  ];
  const backgroundCards = backgroundGroups.map((group) => {
    const cards = backgroundOptions
      .filter((option) => option.group === group.id)
      .map((option) => `
        <button class="background-card" type="button"
          data-background-choice="${escapeHtml(option.id)}"
          data-background-name="${escapeHtml(option.label)}"
          aria-pressed="false">
          <span class="background-preview" style="--preview-background: ${option.preview}" aria-hidden="true">${option.icon}</span>
          <span class="background-card-copy">
            <strong>${escapeHtml(option.label)}</strong>
            <small>${escapeHtml(option.description)}</small>
          </span>
          <span class="background-card-check" aria-hidden="true"><i data-lucide="check"></i></span>
        </button>
      `)
      .join("");
    return `
      <section class="background-group" aria-labelledby="backgroundGroup-${group.id}">
        <h3 id="backgroundGroup-${group.id}">${group.label}</h3>
        <div class="background-card-grid">${cards}</div>
      </section>
    `;
  }).join("");

  const childrenView = addView("تعلم الأطفال", "learning-view kids-view", `
    <div class="learning-heading">
      <div><span class="view-kicker">نتعلم باللعب 🌈</span><h2>مغامرات اللغة للأطفال</h2>
      <p>اختر اللغة والمستوى، ثم استمع للكلمات وسجّل صوتك.</p></div>
      <div class="cartoon-mascot" aria-hidden="true">🦊</div>
    </div>
    <div class="learning-filters">
      <label>اللغة<select id="kidsLanguage">${languageOptions()}</select></label>
      <label>المستوى<select id="kidsLevel"><option value="beginner">المستوى الأول</option><option value="intermediate">المستوى الثاني</option></select></label>
      <button class="primary-btn level-open-btn" id="kidsOpenLevel">عرض محتوى المستوى</button>
    </div>
    <div class="lesson-grid" id="kidsLessons"></div>
    <section class="kids-novels-section" aria-labelledby="kidsNovelsTitle">
      <div class="kids-novels-heading">
        <div>
          <span class="view-kicker">روايات الأطفال ✨</span>
          <h3 id="kidsNovelsTitle">روايات الأطفال اللطيفة</h3>
          <p id="kidsNovelsIntro"></p>
        </div>
      </div>
      <div class="kids-novel-grid" id="kidsNovelList"></div>
    </section>
  `);

  const adultsView = addView("تعلم الكبار", "learning-view adults-view", `
    <div class="learning-heading">
      <div><span class="view-kicker">تعلّم وفق وتيرتك</span><h2>مسارات اللغة للكبار</h2>
      <p>تدرّج واضح من المبتدئ إلى المتقدم، مع قراءة روايات مناسبة لمستواك.</p></div>
      <div class="adult-mascot" aria-hidden="true">✍️</div>
    </div>
    <div class="learning-filters">
      <label>اللغة<select id="adultsLanguage">${languageOptions()}</select></label>
      <button class="soft-action" type="button" id="adultCefrBtn">خارطة المستويات A1–C2</button>
    </div>
    <h3 class="subheading">المستويات التعليمية</h3>
    <div class="level-grid" id="adultLevels"></div>
    <p class="form-status" id="adultCefrStatus" role="status" aria-live="polite"></p>
    <div class="level-grid" id="adultCefrRoadmap" hidden></div>
  `);

  const foundationView = addView("التأسيس", "learning-view foundation-view", `
    <div class="learning-heading">
      <div><span class="view-kicker">ابدأ بخطوات ثابتة 🌱</span><h2>التأسيس اللغوي الكامل</h2>
      <p>لكل حرف ثلاث كلمات، ولكل كلمة ثلاث جمل، مع الأرقام والاستماع والكتابة والتسجيل لكل لغة.</p></div>
      <div class="cartoon-mascot" aria-hidden="true">🔤</div>
    </div>
    <div class="learning-filters">
      <label>اللغة<select id="foundationLanguage">${languageOptions()}</select></label>
    </div>
    <p class="form-status" id="foundationStatus" role="status" aria-live="polite"></p>
    <div class="foundation-content" id="foundationContent" hidden></div>
  `);

  const storiesView = addView("القصص", "learning-view stories-view", `
    <div class="learning-heading">
      <div><span class="view-kicker">اقرأ، تخيّل، وتعلّم</span><h2>مكتبة القصص</h2>
      <p>اكتشف حكايات بلغات مختلفة ومختارة لكل فئة عمرية.</p></div>
      <div class="adult-mascot" aria-hidden="true">📚</div>
    </div>
    <div class="learning-filters">
      <label>اللغة<select id="storiesLanguage"><option value="all">كل اللغات</option>${languageOptions()}</select></label>
      <label>الفئة العمرية<select id="storiesAudience"><option value="all">كل الأعمار</option><option value="children">الأطفال</option><option value="adults">الكبار</option></select></label>
    </div>
    <p class="form-status" id="curriculumStoriesStatus" role="status" aria-live="polite"></p>
    <div class="story-grid" id="storyList"></div>
  `);

  let talesAudience = "adults";
  let talesGenre = "all";
  const talesGenreOptions = [
    { id: "all", label: "الكل", emoji: "✨" },
    ...adultNovelGenres.map((genre) => ({ id: genre.id, label: genre.label, emoji: genre.emoji }))
  ];
  const talesView = addView("مكتبة الحكايات", "learning-view tales-view", `
    <div class="learning-heading">
      <div>
        <span class="view-kicker">حكايات للكبار والصغار ✨</span>
        <h2>مكتبة الحكايات</h2>
        <p>اختر «حكايات الكبار» لروايات رومانسية ودرامية ومغامرات وغموض، أو «حكايات الأطفال» لقصص وروايات الأطفال اللطيفة.</p>
      </div>
      <div class="adult-mascot" aria-hidden="true">📚</div>
    </div>
    <div class="tales-audience-tabs" role="tablist" aria-label="فئة الحكايات">
      <button class="tales-audience-tab active" type="button" role="tab" aria-selected="true" aria-controls="talesList" data-tales-audience="adults">🌙 حكايات الكبار</button>
      <button class="tales-audience-tab" type="button" role="tab" aria-selected="false" aria-controls="talesList" data-tales-audience="children">🧸 حكايات الأطفال</button>
    </div>
    <div class="tales-genre-filters" id="talesGenreFilters" role="group" aria-label="تصنيف روايات الكبار">
      ${talesGenreOptions.map((genre) => `<button class="tales-genre-chip${genre.id === "all" ? " active" : ""}" type="button" aria-pressed="${genre.id === "all"}" data-tales-genre="${escapeHtml(genre.id)}">${genre.emoji} ${escapeHtml(genre.label)}</button>`).join("")}
    </div>
    <p class="form-status" id="talesStatus" role="status" aria-live="polite"></p>
    <div class="tales-grid" id="talesList"></div>
  `);

  const religiousView = addView("القرآن والأذكار", "learning-view religious-view islamic-view", `
    <div class="islamic-hero">
      <div class="islamic-hero-pattern" aria-hidden="true"></div>
      <div class="islamic-hero-copy">
        <span class="islamic-kicker">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>
        <h2>القرآن الكريم والأذكار</h2>
        <p>مصحفٌ مرتّب على هيئة أوجه بصفحات متتالية، مع تلاوات بعدة مشايخ، وتفسير وتكرار للآية أو لتفسيرها، وأذكارٌ يومية بتصميم مريح.</p>
      </div>
      <div class="islamic-hero-emblem" aria-hidden="true">🕌</div>
    </div>
    <p class="quran-connectivity" id="quranConnectivity" role="status" aria-live="polite"></p>
    <div class="religious-tabs islamic-tabs" role="tablist" aria-label="أقسام المحتوى الديني">
      <button class="religious-tab active" id="quranTabButton" type="button" role="tab" aria-selected="true" aria-controls="quranPanel" data-religious-tab="quran"><i data-lucide="book-open"></i> القرآن الكريم</button>
      <button class="religious-tab" id="adhkarTabButton" type="button" role="tab" aria-selected="false" aria-controls="adhkarPanel" data-religious-tab="adhkar"><i data-lucide="sparkles"></i> الأذكار اليومية</button>
    </div>
    <div id="quranPanel" role="tabpanel" aria-labelledby="quranTabButton">
      <div class="mushaf-toolbar">
        <label class="mushaf-field">السورة
          <select id="quranSurah" aria-label="اختر السورة"><option value="">جارٍ تحميل السور...</option></select>
        </label>
        <label class="mushaf-field">القارئ
          <select id="quranReciter" aria-label="اختر القارئ">
            ${quranReciters.map((reciter) => `<option value="${escapeHtml(reciter.id)}">${escapeHtml(getReciterLabel(reciter))}</option>`).join("")}
          </select>
        </label>
        <div class="mushaf-toolbar-actions">
          <button class="islamic-primary-btn" id="quranPlayPage" type="button"><i data-lucide="play"></i> تلاوة الصفحة</button>
          <button class="islamic-soft-btn" id="quranStopButton" type="button" disabled><i data-lucide="square"></i> إيقاف</button>
        </div>
      </div>
      <p class="mushaf-reciter-note">${quranReciters.length} قارئًا مرتّلًا ومجوّدًا · اضغط أي آية لتكرارها بعدد مرات تختاره أو لقراءة تفسيرها.</p>
      <audio id="quranAudio" controls preload="none" playsinline aria-label="مشغل تلاوة القرآن"></audio>
      <p class="quran-playback-status" id="quranPlaybackStatus" role="status" aria-live="polite">اختر سورة لعرض أوجه المصحف.</p>
      <div class="mushaf-heading-row">
        <div class="mushaf-surah-heading">
          <h3 id="quranSurahTitle">القرآن الكريم</h3>
          <span id="quranSurahMeta"></span>
        </div>
        <div class="mushaf-page-nav" aria-label="التنقل بين صفحات المصحف">
          <button class="mushaf-page-step" id="quranPrevPage" type="button" disabled><i data-lucide="chevron-right"></i> الصفحة السابقة</button>
          <span class="mushaf-page-counter">الوجه <b id="quranPageNumber">١</b> من <b id="quranPageTotal">١</b> <span class="mushaf-page-counter-mushaf">· صفحة المصحف <b id="quranMushafPage">١</b></span></span>
          <button class="mushaf-page-step" id="quranNextPage" type="button" disabled>الصفحة التالية <i data-lucide="chevron-left"></i></button>
        </div>
      </div>
      <div class="mushaf-page-strip" id="quranPageStrip" role="group" aria-label="صفحات السورة المتتالية"></div>
      <div class="mushaf-stage">
        <div class="mushaf-pages" id="quranPages" aria-label="أوجه المصحف"></div>
        <aside class="ayah-panel" id="quranAyahPanel" aria-live="polite" hidden></aside>
      </div>
      <p class="quran-source">النص والتلاوة والتفاسير من <a href="https://alquran.cloud/api" target="_blank" rel="noopener noreferrer">Quran Cloud API</a>.</p>
    </div>
    <div id="adhkarPanel" role="tabpanel" aria-labelledby="adhkarTabButton" hidden>
      <div class="adhkar-hero">
        <span class="islamic-kicker">حصن المسلم</span>
        <h3>أذكارٌ مرتبة لليوم والليل</h3>
        <p>اختر التصنيف، استمع لكل ذكر، واضغط «تم الذكر» لتسجيل تكرارك.</p>
      </div>
      <div class="adhkar-category-chips" id="adhkarCategoryChips" role="group" aria-label="تصنيفات الأذكار">
        ${adhkarCategories.map(({ id, label }) => `<button class="adhkar-category-chip${id === "all" ? " active" : ""}" type="button" data-dhikr-category="${escapeHtml(id)}" aria-pressed="${id === "all"}">${escapeHtml(label)}</button>`).join("")}
      </div>
      <p class="adhkar-guidance">اضغط «تم الذكر» لتسجيل التكرار؛ يمكنك إعادة العداد لكل ذكر في أي وقت.</p>
      <div class="adhkar-grid" id="adhkarList"></div>
    </div>
  `);

  let prophetFilter = "all";
  let activeProphetId = null;
  const prophetsView = addView("قصص الأنبياء والرسل", "learning-view prophets-view islamic-view", `
    <div class="islamic-hero prophets-hero">
      <div class="islamic-hero-pattern" aria-hidden="true"></div>
      <div class="islamic-hero-copy">
        <span class="islamic-kicker">عبرةٌ وهداية</span>
        <h2>قصص الأنبياء والرسل</h2>
        <p>اثنتا عشرة قصة مختارة من سير الأنبياء والرسل عليهم الصلاة والسلام، بفصول واضحة وآيات ودروس عملية واستماع كامل.</p>
      </div>
      <div class="islamic-hero-emblem" aria-hidden="true">📜</div>
    </div>
    <div class="prophets-filters" id="prophetFilters" role="group" aria-label="تصنيف قصص الأنبياء والرسل">
      ${prophetStoryFilters.map((filter) => `<button class="prophet-filter-chip${filter.id === "all" ? " active" : ""}" type="button" data-prophet-filter="${escapeHtml(filter.id)}" aria-pressed="${filter.id === "all"}">${filter.emoji} ${escapeHtml(filter.label)}</button>`).join("")}
    </div>
    <p class="form-status" id="prophetsStatus" role="status" aria-live="polite"></p>
    <div class="prophets-grid" id="prophetsGrid"></div>
    <section class="prophet-reader" id="prophetReader" aria-live="polite" hidden></section>
  `);

  const levelDetailView = addView("تفاصيل المستوى", "learning-view level-detail-view", "");
  const lessonView = addView("صفحة الدرس", "learning-view lesson-page", "");
  const testView = addView("صفحة الاختبار", "learning-view test-page", "");
  const storyReaderView = addView("صفحة القصة", "learning-view story-reader-page", "");
  const novelReaderView = addView("صفحة الرواية", "learning-view novel-reader-page", "");

  const coursesView = addView("دوراتي", "learning-view dynamic-view", `
    <div class="learning-heading"><div><span class="view-kicker">مساراتك التعليمية</span><h2>دوراتي</h2>
    <p>تابع المستويات التي أضفتها إلى مسارك التعليمي.</p></div><div class="adult-mascot" aria-hidden="true">🎓</div></div>
    <div class="section-toolbar"><label>تصفية حسب اللغة<select id="myCoursesLanguage"><option value="all">كل اللغات</option>${languageOptions()}</select></label>
    <button class="primary-btn" type="button" data-go-view="تعلم الكبار">استكشف المسارات</button></div>
    <div class="catalog-list" id="myCoursesList"></div>
  `);
  const libraryView = addView("المكتبة", "learning-view dynamic-view", `
    <div class="learning-heading"><div><span class="view-kicker">قراءات تناسب مستواك</span><h2>المكتبة</h2>
    <p>استعرض القصص والروايات المنشورة بعد تأكيد الترخيص فقط.</p></div>
    <button class="soft-action" id="manageNovelLibraryBtn" type="button" data-admin-only hidden>إدارة / استيراد قصة أو رواية</button></div>
    <div class="learning-filters"><label>اللغة<select id="libraryLanguage"><option value="all">كل اللغات</option>${languageOptions()}</select></label>
    <label>الفئة<select id="libraryAudience"><option value="all">كل الأعمار</option><option value="children">الأطفال</option><option value="adults">الكبار</option></select></label>
    <label>نوع القراءة<select id="libraryType"><option value="all">الكل</option><option value="story">قصص</option><option value="novel">روايات</option></select></label></div>
    <p class="form-status" id="curriculumLibraryStatus" role="status" aria-live="polite"></p>
    <div class="recommendation-grid" id="libraryList"></div>
  `);
  const novelManagerView = addView("إدارة المكتبة", "learning-view dynamic-view novel-manager-view", `
    <div class="admin-unauthorized" data-unauthorized-panel role="alert">
      <span class="admin-unauthorized-icon" aria-hidden="true"><i data-lucide="shield-off"></i></span>
      <span class="view-kicker">صلاحيات محدودة</span>
      <h2>غير مصرح</h2>
      <p>صفحة إدارة المكتبة مخصّصة للأدمن فقط. حسابك الحالي لا يملك صلاحية استيراد القصص أو تعديلها أو حذفها.</p>
      <button class="primary-btn" type="button" data-back-view="المكتبة" data-nav-view="المكتبة"><i data-lucide="arrow-right" aria-hidden="true"></i> العودة للمكتبة</button>
    </div>
    <div id="novelManagerContent" hidden>
    <button class="back-btn" data-back-view="المكتبة" data-nav-view="المكتبة"><i data-lucide="arrow-right"></i> العودة للمكتبة</button>
    <div class="learning-heading"><div><span class="view-kicker">إدارة محلية</span><h2>إدارة القصص والروايات</h2>
    <p>المحتوى غير المنشور مخفي. لا يظهر للجمهور إلا بعد توثيق إثبات الترخيص وتاريخ المراجعة.</p></div><div class="adult-mascot" aria-hidden="true">📚</div></div>
    <form class="novel-import-form" id="novelImportForm">
      <label>استيراد قصة أو رواية من ملف JSON أو Markdown
        <input name="novelFile" type="file" accept=".json,.md,.markdown,application/json,text/markdown" required>
      </label>
      <div class="novel-import-actions">
        <button class="primary-btn" type="submit">استيراد المحتوى</button>
        <button class="soft-action" id="downloadNovelTemplate" type="button">تنزيل قالب JSON</button>
      </div>
    </form>
    <p class="form-status" id="novelManagerStatus" role="status" aria-live="polite"></p>
    <button class="text-action" id="resetNovelStorage" type="button" hidden>مسح بيانات الروايات المحلية التالفة</button>
    <div class="catalog-list" id="novelManagerList"></div>
    </div>
  `);
  const testsView = addView("الاختبارات", "learning-view dynamic-view", `
    <div class="learning-heading"><div><span class="view-kicker">اختبر تقدمك</span><h2>الاختبارات</h2>
    <p>اختر اختبارًا من أحد مسارات اللغات، وستُحفظ نتيجتك في سجل هذه الجلسة.</p></div><div class="adult-mascot" aria-hidden="true">✅</div></div>
    <div class="learning-filters"><label>اللغة<select id="testsLanguage"><option value="all">كل اللغات</option>${languageOptions()}</select></label>
    <label>الفئة<select id="testsAudience"><option value="all">الجميع</option><option value="children">الأطفال</option><option value="adults">الكبار</option></select></label></div>
    <div class="catalog-list" id="testsList"></div>
    <h3 class="subheading">آخر النتائج</h3><div class="catalog-list" id="quizResultsList"></div>
  `);
  const mistakesView = addView("مراجعة أخطائي", "learning-view dynamic-view mistake-review-view", `
    <div class="learning-heading"><div><span class="view-kicker">تعلّم من أخطائك</span><h2>مراجعة أخطائي</h2>
    <p>نجمع هنا الأسئلة والكلمات التي أخطأت فيها في «تمرين اليوم» أو الاختبارات. اضغط «إعادة المحاولة» وأجب بشكل صحيح ليُحذف العنصر بعد إتقانه.</p></div><div class="adult-mascot" aria-hidden="true">🎯</div></div>
    <div class="mistake-review-summary"><span class="mistake-review-count" id="mistakeReviewCount" role="status" aria-live="polite"></span></div>
    <div class="mistake-review-list" id="mistakeReviewList"></div>
  `);
  const dailyLifeView = addView("مواقف وحياة يومية", "learning-view dynamic-view daily-life-view", `
    <div class="learning-heading">
      <div><span class="view-kicker">جمل عملية من الحياة اليومية</span><h2>مواقف وحياة يومية</h2>
      <p>جمل قصيرة للسفر والعمل والمقابلات والمقهى والتسوق، مع الاستماع والترجمة وروابط مباشرة إلى دروس المنهج و<b id="dailyLifeReadingsCount">90</b> قراءة منشورة في نبض.</p></div>
      <div class="adult-mascot" aria-hidden="true">🧳</div>
    </div>
    <div class="learning-filters daily-life-filters">
      <label>لغة الجمل<select id="dailyLifeLanguage">${languageOptions()}</select></label>
      <button class="soft-action" type="button" data-go-view="المكتبة"><i data-lucide="library"></i> تصفّح كل القراءات</button>
    </div>
    <p class="daily-life-hint"><i data-lucide="volume-2" aria-hidden="true"></i> اضغط «استمع» لسماع الجملة عبر Web Speech API عند توفر صوت في المتصفح، و«إظهار الترجمة» لكشف المعنى.</p>
    <div class="daily-life-list" id="dailyLifeList"></div>
  `);
  const scheduleView = addView("الجدول", "learning-view dynamic-view", `
    <div class="learning-heading"><div><span class="view-kicker">خطتك القادمة</span><h2>جدولي</h2>
    <p>أضف موعدًا للدراسة أو الاختبارات، ثم راجعه أو احذفه من قائمتك.</p></div><div class="adult-mascot" aria-hidden="true">🗓️</div></div>
    <form class="schedule-form" id="scheduleForm">
      <label>عنوان الموعد<input name="title" maxlength="80" required placeholder="مثال: مراجعة درس التعارف"></label>
      <label>التاريخ والوقت<input name="startsAt" type="datetime-local" required></label>
      <button class="primary-btn" type="submit">إضافة إلى الجدول</button>
    </form>
    <div class="catalog-list" id="scheduleList"></div>
  `);
  const messagesView = addView("الرسائل", "learning-view dynamic-view", `
    <div class="learning-heading"><div><span class="view-kicker">تواصل فوري</span><h2>المحادثات</h2>
    <p>رسائل مباشرة، وطلبات صداقة، وتحكم في المستخدمين المحظورين.</p></div><div class="adult-mascot" aria-hidden="true">💬</div></div>
    <p class="chat-status" id="chatAuthStatus" role="status" aria-live="polite">سجّلي الدخول بحساب غير مجهول لاستخدام المحادثات.</p>
    <div class="chat-tabs" role="tablist" aria-label="أقسام المحادثات">
      <button class="chat-tab active" type="button" role="tab" aria-selected="true" aria-controls="publicChatPanel" data-chat-tab="public">المحادثة العامة</button>
      <button class="chat-tab" type="button" role="tab" aria-selected="false" aria-controls="friendsPanel" data-chat-tab="friends">الأصدقاء والخاص</button>
      <button class="chat-tab" type="button" role="tab" aria-selected="false" aria-controls="blockedPanel" data-chat-tab="blocked">المحظورون</button>
    </div>
    <section class="chat-panel" id="publicChatPanel" role="tabpanel">
      <p class="chat-status" id="publicChatStatus" role="status" aria-live="polite"></p>
      <div class="chat-thread" id="publicChatMessages" aria-live="polite" aria-label="رسائل المحادثة العامة"></div>
      <form class="chat-compose" id="publicChatForm">
        <label for="publicChatInput">رسالتك</label>
        <textarea id="publicChatInput" name="body" maxlength="2000" rows="2" required placeholder="اكتبي رسالة للمجموعة..."></textarea>
        <button class="primary-btn" type="submit">إرسال</button>
      </form>
    </section>
    <section class="chat-panel" id="friendsPanel" role="tabpanel" hidden>
      <form class="friend-search-form" id="friendSearchForm">
        <label for="friendEmailInput">البحث عن صديقة بالبريد الإلكتروني</label>
        <div><input id="friendEmailInput" name="email" type="email" maxlength="254" required placeholder="name@example.com">
        <button class="primary-btn" type="submit">إرسال طلب صداقة</button></div>
        <p class="form-status" id="friendSearchStatus" role="status" aria-live="polite"></p>
      </form>
      <h3 class="subheading">الأصدقاء وطلبات الصداقة</h3>
      <div class="catalog-list" id="friendshipsList"></div>
      <section class="direct-chat" id="directChatPanel" hidden>
        <div class="direct-chat-heading"><h3 id="directChatTitle">محادثة خاصة</h3>
        <button class="soft-action" type="button" id="blockDirectUserBtn">حظر المستخدم</button></div>
        <p class="chat-status" id="directChatStatus" role="status" aria-live="polite"></p>
        <div class="chat-thread" id="directChatMessages" aria-live="polite" aria-label="الرسائل الخاصة"></div>
        <form class="chat-compose" id="directChatForm">
          <label for="directChatInput">رسالتك الخاصة</label>
          <textarea id="directChatInput" name="body" maxlength="2000" rows="2" required placeholder="اكتبي رسالة خاصة..."></textarea>
          <button class="primary-btn" type="submit">إرسال</button>
        </form>
      </section>
    </section>
    <section class="chat-panel" id="blockedPanel" role="tabpanel" hidden>
      <p class="chat-status" id="blockedUsersStatus" role="status" aria-live="polite"></p>
      <div class="catalog-list" id="blockedUsersList"></div>
    </section>
  `);
  const PACKAGES_WHATSAPP_MESSAGE = "مرحبًا فريق نبض، أرغب في تفعيل «الباقة المميزة» (فتح الأرشيف الكامل ومراجعة الأخطاء الموسّعة).";
  const PACKAGES_WHATSAPP_CONTACTS = Object.freeze([
    Object.freeze({ display: "01141754681", international: "201141754681" }),
    Object.freeze({ display: "01011998109", international: "201011998109" })
  ]);
  const packagesWhatsAppActions = PACKAGES_WHATSAPP_CONTACTS.map(({ display, international }) => {
    const waHref = `https://wa.me/${international}?text=${encodeURIComponent(PACKAGES_WHATSAPP_MESSAGE)}`;
    return `
      <a class="plan-wa-btn" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer"
        data-whatsapp-package="premium" data-whatsapp-phone="${international}"
        aria-label="تفعيل الباقة المميزة عبر واتساب على الرقم ${display} — يفتح في نافذة جديدة">
        <span class="plan-wa-icon" aria-hidden="true"><i data-lucide="message-circle"></i></span>
        <span class="plan-wa-copy">
          <small>اضغط للتفعيل عبر واتساب</small>
          <strong class="plan-wa-number" dir="ltr">${display}</strong>
        </span>
        <i data-lucide="chevron-left" class="plan-wa-chevron" aria-hidden="true"></i>
      </a>
    `;
  }).join("");
  const packagesView = addView("الباقات والاشتراكات", "learning-view dynamic-view packages-view", `
    <div class="learning-heading">
      <div>
        <span class="view-kicker">خطط الاشتراك في نبض</span>
        <h2>الباقات والاشتراكات</h2>
        <p>اختر الباقة التي تناسبك: ابدأ مجانًا بخطوة تعلّم يومية، أو فعّل الباقة المميزة لفتح الأرشيف الكامل ومراجعة الأخطاء بعمق. التفعيل يتم بالتنسيق المباشر عبر واتساب، ولا توجد بوابة دفع إلكترونية داخل الموقع.</p>
      </div>
      <div class="adult-mascot" aria-hidden="true">👑</div>
    </div>
    <p class="packages-notice" role="note">
      <i data-lucide="shield" aria-hidden="true"></i>
      <span><strong>تنبيه:</strong> لا تتم أي عملية دفع داخل نبض حاليًا؛ أزرار واتساب تفتح محادثة برسالة جاهزة، ثم ينسّق فريق نبض معك التفعيل يدويًا.</span>
    </p>
    <div class="packages-user-status" id="packagesUserStatus" role="status" aria-live="polite" hidden></div>
    <div class="packages-grid">
      <article class="plan-card plan-card-free" data-plan="free" aria-labelledby="planFreeTitle">
        <header class="plan-card-head">
          <span class="plan-icon" aria-hidden="true"><i data-lucide="sparkles"></i></span>
          <span class="plan-badge is-free">مجاني</span>
        </header>
        <div class="plan-card-title">
          <h3 id="planFreeTitle">الباقة المجانية</h3>
          <p>بداية مناسبة لتجربة نبض والالتزام بخطوة تعلّم كل يوم.</p>
        </div>
        <p class="plan-price"><strong>مجانًا</strong><span>متاحة للجميع دون تفعيل</span></p>
        <ul class="plan-features" aria-label="مزايا الباقة المجانية">
          <li><i data-lucide="check" aria-hidden="true"></i><span><strong>تمرين اليوم</strong> اليومي وتتبّع سلسلة الـ Streak.</span></li>
          <li><i data-lucide="check" aria-hidden="true"></i><span>الدروس و<strong>الاختبارات الأساسية</strong> في مسارات الأطفال والكبار.</span></li>
          <li><i data-lucide="check" aria-hidden="true"></i><span>حفظ الأخطاء الأساسية في <strong>«مراجعة أخطائي»</strong>.</span></li>
          <li><i data-lucide="check" aria-hidden="true"></i><span>استكشاف المكتبة والقصص المتاحة في نبض.</span></li>
          <li><i data-lucide="check" aria-hidden="true"></i><span>متابعة تقدمك ونتائج اختباراتك من لوحة الرئيسية.</span></li>
          <li><i data-lucide="check" aria-hidden="true"></i><span>إضافة مواعيد الدراسة والمراجعة إلى جدولك.</span></li>
          <li><i data-lucide="check" aria-hidden="true"></i><span>القرآن والأذكار وقصص الأنبياء والرسل ضمن المحتوى المتاح.</span></li>
        </ul>
        <p class="plan-free-tip">
          <i data-lucide="sparkles" aria-hidden="true"></i>
          <span><strong>هل تريد الأرشيف الكامل؟</strong> راجع مزايا الباقة المميزة وأرقام واتساب للترقية في أي وقت.</span>
        </p>
        <button class="plan-action plan-action-free" type="button" data-go-view="الرئيسية">
          <i data-lucide="play" aria-hidden="true"></i>
          <span>ابدأ مجانًا الآن</span>
        </button>
      </article>
      <article class="plan-card plan-card-premium" data-plan="premium" aria-labelledby="planPremiumTitle">
        <header class="plan-card-head">
          <span class="plan-icon" aria-hidden="true"><i data-lucide="crown"></i></span>
          <span class="plan-badge is-premium">مميز</span>
        </header>
        <div class="plan-card-title">
          <h3 id="planPremiumTitle">الباقة المميزة</h3>
          <p>تجربة أكثر اكتمالًا تفتح لك الأرشيف الكامل وتوسّع مراجعة الأخطاء.</p>
        </div>
        <p class="plan-price"><strong>اشتراك مميز</strong><span>التسعير والتفعيل عبر واتساب</span></p>
        <ul class="plan-features" aria-label="مزايا الباقة المميزة">
          <li class="is-highlight"><i data-lucide="archive" aria-hidden="true"></i><span><strong>فتح الأرشيف الكامل:</strong> كل القراءات والقصص والروايات المنشورة في نبض دون حدود.</span></li>
          <li class="is-highlight"><i data-lucide="rotate-ccw" aria-hidden="true"></i><span><strong>مراجعة الأخطاء الموسّعة:</strong> راجع أخطاءك من تمرين اليوم والاختبارات بعمق، وأعد المحاولة حتى الإتقان.</span></li>
          <li><i data-lucide="check" aria-hidden="true"></i><span>جميع مسارات الأطفال والكبار ومستويات A1–C2.</span></li>
          <li><i data-lucide="check" aria-hidden="true"></i><span>أولوية في المزايا الجديدة ودعم مباشر عبر واتساب.</span></li>
        </ul>
        <div class="plan-activate">
          <p class="plan-activate-label"><i data-lucide="message-circle" aria-hidden="true"></i> تفعيل مباشر عبر واتساب</p>
          <div class="plan-wa-actions" role="group" aria-label="أرقام تفعيل الباقة المميزة عبر واتساب">
            ${packagesWhatsAppActions}
          </div>
          <p class="plan-activate-note">اضغط على الرقم المناسب لفتح واتساب برسالة تفعيل جاهزة. لا يوجد دفع إلكتروني داخل الموقع.</p>
        </div>
      </article>
    </div>
    <section class="packages-steps" aria-labelledby="packagesStepsTitle">
      <h3 id="packagesStepsTitle">كيف يتم التفعيل؟</h3>
      <ol class="packages-steps-list">
        <li><span class="packages-step-num" aria-hidden="true">1</span><div><strong>اختر رقم واتساب</strong><p>اضغط على أحد الرقمين أعلاه لفتح محادثة مباشرة مع فريق نبض.</p></div></li>
        <li><span class="packages-step-num" aria-hidden="true">2</span><div><strong>أرسل رسالة التفعيل الجاهزة</strong><p>ستظهر الرسالة مكتوبة مسبقًا؛ أرسلها ونسّق تفاصيل الاشتراك والتسعير.</p></div></li>
        <li><span class="packages-step-num" aria-hidden="true">3</span><div><strong>ابدأ بمزايا الباقة المميزة</strong><p>بعد تأكيد التفعيل يدويًا تُفتح لك مزايا الأرشيف الكامل ومراجعة الأخطاء الموسّعة.</p></div></li>
      </ol>
      <p class="packages-steps-note"><i data-lucide="lock" aria-hidden="true"></i> التفعيل يدوي عبر واتساب فقط، ولا تُجمع أي بيانات دفع داخل الموقع.</p>
    </section>
  `);
  const RAMADAN_VIEW = "كارتونات رمضانية";
  const RAMADAN_WHATSAPP_MESSAGE = "مرحبًا فريق نبض، أرغب في تفعيل «الاشتراك الموسمي» لمحتوى حكايات رمضانية.";
  const buildRamadanWhatsAppHref = (international) => `https://wa.me/${international}?text=${encodeURIComponent(RAMADAN_WHATSAPP_MESSAGE)}`;
  const ramadanWhatsAppActions = RAMADAN_SUPPORT_CONTACTS.map(({ display, international }) => {
    const waHref = buildRamadanWhatsAppHref(international);
    return `
      <a class="plan-wa-btn" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer"
        data-ramadan-whatsapp="${international}"
        aria-label="تفعيل الاشتراك الموسمي عبر واتساب على الرقم ${display} — يفتح في نافذة جديدة">
        <span class="plan-wa-icon" aria-hidden="true"><i data-lucide="message-circle"></i></span>
        <span class="plan-wa-copy">
          <small>اضغط للتفعيل عبر واتساب</small>
          <strong class="plan-wa-number" dir="ltr">${display}</strong>
        </span>
        <i data-lucide="chevron-left" class="plan-wa-chevron" aria-hidden="true"></i>
      </a>`;
  }).join("");
  const ramadanSupportLinks = RAMADAN_SUPPORT_CONTACTS.map(({ display, international }) => {
    const waHref = buildRamadanWhatsAppHref(international);
    return `
      <a class="ramadan-support-number" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer"
        aria-label="التواصل مع الدعم عبر واتساب على الرقم ${display}">
        <span class="ramadan-support-icon" aria-hidden="true"><i data-lucide="message-circle"></i></span>
        <span><small>واتساب الدعم والتفعيل</small><strong dir="ltr">${display}</strong></span>
        <i data-lucide="chevron-left" aria-hidden="true"></i>
      </a>`;
  }).join("");
  const ramadanChildOfferActions = RAMADAN_SUPPORT_CONTACTS.map(({ display, international }) => {
    const waHref = buildRamadanChildOfferHref(international);
    return `
      <a class="plan-wa-btn" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer"
        data-ramadan-child-offer="${international}" data-ramadan-child-offer-display="${display}"
        aria-label="تفعيل باقة حلقة باسم طفلك (20 ج) عبر واتساب على الرقم ${display} — يفتح في نافذة جديدة">
        <span class="plan-wa-icon" aria-hidden="true"><i data-lucide="message-circle"></i></span>
        <span class="plan-wa-copy">
          <small>اضغط للتفعيل عبر واتساب</small>
          <strong class="plan-wa-number" dir="ltr">${display}</strong>
        </span>
        <i data-lucide="chevron-left" class="plan-wa-chevron" aria-hidden="true"></i>
      </a>`;
  }).join("");
  const ramadanChildOfferDefaultMessage = buildRamadanChildOfferMessage();
  const ramadanEidOfferActions = RAMADAN_SUPPORT_CONTACTS.map(({ display, international }) => {
    const waHref = buildRamadanEidSongHref(international);
    return `
      <a class="plan-wa-btn" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer"
        data-ramadan-eid-offer="${international}" data-ramadan-eid-offer-display="${display}"
        aria-label="حجز أغنية العيد (${RAMADAN_EID_SONG_PRICE}) عبر واتساب على الرقم ${display} — يفتح في نافذة جديدة">
        <span class="plan-wa-icon" aria-hidden="true"><i data-lucide="message-circle"></i></span>
        <span class="plan-wa-copy">
          <small>اضغط للحجز عبر واتساب</small>
          <strong class="plan-wa-number" dir="ltr">${display}</strong>
        </span>
        <i data-lucide="chevron-left" class="plan-wa-chevron" aria-hidden="true"></i>
      </a>`;
  }).join("");
  const ramadanEidOfferDefaultMessage = buildRamadanEidSongMessage();
  const ramadanView = addView(RAMADAN_VIEW, "learning-view dynamic-view ramadan-view", `
    <div class="learning-heading">
      <div>
        <span class="view-kicker">حكايات هادئة قبل النوم في الشهر الكريم</span>
        <h2>حكايات رمضانية قبل النوم</h2>
        <p>30 حكاية صوتية هادئة قبل النوم، مدة الحكاية حوالي عشرين دقيقة، تُقرأ بصوت مريح على مقاطع متتابعة تلقائيًا مع سؤال ختامي اختياري. تنزل حكاية جديدة تلقائيًا كل ليلة من ليالي شهر رمضان المبارك.</p>
      </div>
      <div class="adult-mascot" aria-hidden="true">🌙</div>
    </div>
    <div class="ramadan-topbar">
      <div class="ramadan-tabs" role="tablist" aria-label="أقسام حكايات رمضانية">
        <button class="ramadan-tab is-active" type="button" role="tab" aria-selected="true" data-ramadan-screen="episodes">
          <i data-lucide="headphones" aria-hidden="true"></i> <span>الحكايات الصوتية</span>
        </button>
        <button class="ramadan-tab" type="button" role="tab" aria-selected="false" data-ramadan-screen="plans">
          <i data-lucide="crown" aria-hidden="true"></i> <span>الاشتراكات الموسمية</span>
        </button>
      </div>
      <span class="ramadan-progress-chip" id="ramadanProgressChip">0 من 0 حكايات مكتملة</span>
    </div>
    <p class="form-status ramadan-status" id="ramadanStatus" role="status" aria-live="polite"></p>
    <section class="ramadan-eid-banner" id="ramadanEidBanner" aria-labelledby="ramadanEidTitle"${adminSectionsConfig.eidSongBannerEnabled === false ? " hidden" : ""}>
      <div class="ramadan-eid-copy">
        <span class="ramadan-eid-kicker"><i data-lucide="sparkles" aria-hidden="true"></i> باقة العيد الموسمية</span>
        <h3 id="ramadanEidTitle">بادر بالحجز: أضف اسم طفلك في أغنية العيد مقابل سعر رمزي 20 ج فقط</h3>
        <p>أغنية عيد خاصة تحمل اسم طفلك وتزرع البهجة في قلبه. اكتب اسم الطفل ثم أرسل الرسالة الجاهزة عبر واتساب، وسيتواصل معك فريق نبض لتأكيد الحجز والتفعيل يدويًا.</p>
        <ul class="ramadan-eid-points">
          <li><i data-lucide="check" aria-hidden="true"></i><span>اسم طفلك يظهر داخل أغنية العيد.</span></li>
          <li><i data-lucide="check" aria-hidden="true"></i><span>سعر رمزي ${RAMADAN_EID_SONG_PRICE} فقط دون أي رسوم إضافية.</span></li>
          <li><i data-lucide="check" aria-hidden="true"></i><span>حجز وتنسيق مباشر عبر واتساب دون بوابة دفع.</span></li>
        </ul>
      </div>
      <div class="ramadan-eid-booking">
        <div class="ramadan-child-fields">
          <label for="ramadanEidChildNameInput">اسم الطفل في الأغنية</label>
          <input id="ramadanEidChildNameInput" type="text" maxlength="80" placeholder="مثال: يوسف" autocomplete="off">
        </div>
        <div class="ramadan-child-message">
          <span><i data-lucide="message-square-text" aria-hidden="true"></i> الرسالة الجاهزة</span>
          <p id="ramadanEidOfferPreview">${escapeHtml(ramadanEidOfferDefaultMessage)}</p>
        </div>
        <div class="plan-activate">
          <p class="plan-activate-label"><i data-lucide="message-circle" aria-hidden="true"></i> احجز أغنية العيد عبر واتساب</p>
          <div class="plan-wa-actions" role="group" aria-label="أرقام حجز أغنية العيد عبر واتساب">
            ${ramadanEidOfferActions}
          </div>
          <p class="plan-activate-note">اضغط على الرقم المناسب لفتح واتساب بالرسالة الجاهزة متضمنة اسم الطفل والسعر ${RAMADAN_EID_SONG_PRICE}. الحجز والتنسيق يتمان يدويًا عبر فريق نبض.</p>
        </div>
      </div>
    </section>
    <div class="ramadan-panel" data-ramadan-panel="episodes">
      <div class="ramadan-season-strip" id="ramadanSeasonStrip" role="status" aria-live="polite"></div>
      <div class="ramadan-layout">
        <aside class="ramadan-episode-panel" aria-label="قائمة الحكايات">
          <div class="ramadan-panel-head">
            <h3>حكايات رمضان</h3>
            <span class="ramadan-hint">حكاية جديدة تُفتح تلقائيًا كل ليلة؛ اختر حكاية ثم اضغط «استماع».</span>
          </div>
          <div class="ramadan-episode-list" id="ramadanEpisodeList"></div>
        </aside>
        <section class="ramadan-stage-panel" aria-label="مشغّل الحكاية الصوتية">
          <div class="ramadan-player" id="ramadanPlayer"></div>
        </section>
      </div>
    </div>
    <div class="ramadan-panel" data-ramadan-panel="plans" hidden>
      <section class="ramadan-seasonal" aria-labelledby="ramadanSeasonalTitle">
        <p class="ramadan-seasonal-motto">
          <i data-lucide="moon-star" aria-hidden="true"></i>
          <span>تابع دائماً موقع نبض لإسعاد وتعلّم طفلك المبادئ السليمة وإدخال السرور في قلوبهم.</span>
        </p>
        <div class="ramadan-seasonal-head">
          <div>
            <span class="view-kicker">موسم رمضان</span>
            <h3 id="ramadanSeasonalTitle">الاشتراكات الموسمية</h3>
            <p>افتح حكايات رمضانية إضافية ومزايا موسمية للعائلة طوال الشهر الكريم. التفعيل يتم بالتنسيق المباشر مع فريق نبض عبر واتساب، ولا توجد بوابة دفع إلكترونية داخل الموقع.</p>
          </div>
          <span class="ramadan-seasonal-badge"><i data-lucide="moon-star" aria-hidden="true"></i> رمضان كريم</span>
        </div>
        <div class="ramadan-seasonal-grid">
          <article class="ramadan-plan-card">
            <header class="ramadan-plan-head">
              <span class="ramadan-plan-icon" aria-hidden="true"><i data-lucide="crown"></i></span>
              <span class="ramadan-plan-badge">اشتراك موسمي</span>
            </header>
            <h4>باقة رمضان العائلية</h4>
            <p>تجربة رمضانية متكاملة تجمع الحكايات الصوتية الهادئة والمتابعة العائلية في مكان واحد.</p>
            <ul class="ramadan-plan-features">
              <li><i data-lucide="check" aria-hidden="true"></i><span>حكايات رمضانية صوتية إضافية طوال الشهر الكريم.</span></li>
              <li><i data-lucide="check" aria-hidden="true"></i><span>استماع هادئ للحكايات بصوت مريح قبل النوم دون تحميل أي ملفات.</span></li>
              <li><i data-lucide="check" aria-hidden="true"></i><span>أسئلة نهاية الحكاية لمتابعة الفهم والاستمتاع.</span></li>
              <li><i data-lucide="check" aria-hidden="true"></i><span>أولوية إضافة الحكايات الجديدة خلال الموسم.</span></li>
              <li><i data-lucide="check" aria-hidden="true"></i><span>دعم مباشر عبر واتساب للتفعيل ومتابعة الاستفسارات.</span></li>
            </ul>
            <div class="plan-activate">
              <p class="plan-activate-label"><i data-lucide="message-circle" aria-hidden="true"></i> تفعيل ودعم مباشر عبر واتساب</p>
              <div class="plan-wa-actions" role="group" aria-label="أرقام الدعم وتفعيل الاشتراك الموسمي عبر واتساب">
                ${ramadanWhatsAppActions}
              </div>
              <p class="plan-activate-note">اضغط على الرقم المناسب لفتح واتساب برسالة جاهزة. يتم التفعيل يدويًا بواسطة إدارة نبض، ولا يوجد دفع إلكتروني داخل الموقع.</p>
            </div>
          </article>
          <article class="ramadan-plan-card is-child-offer">
            <header class="ramadan-plan-head">
              <span class="ramadan-plan-icon is-child" aria-hidden="true"><i data-lucide="sparkles"></i></span>
              <span class="ramadan-plan-badge is-child-price">20 ج</span>
            </header>
            <h4>حلقة باسم طفلك (20 ج)</h4>
            <p>الحكاية الصوتية القادمة من حكايات رمضانية تُصنع باسم طفلك. اكتب اسم الطفل وعنوان الحكاية المقترح، ثم أرسل الرسالة الجاهزة عبر واتساب لتفعيل الباقة.</p>
            <ul class="ramadan-plan-features">
              <li><i data-lucide="check" aria-hidden="true"></i><span>حكاية صوتية جديدة تُصنع خصيصًا باسم الطفل.</span></li>
              <li><i data-lucide="check" aria-hidden="true"></i><span>مقاطع صوتية متتابعة بصوت هادئ وسؤال ختامي.</span></li>
              <li><i data-lucide="check" aria-hidden="true"></i><span>تفعيل وتنسيق مباشر عبر واتساب بقيمة 20 ج دون بوابة دفع.</span></li>
            </ul>
            <div class="ramadan-child-fields">
              <label for="ramadanChildNameInput">اسم الطفل</label>
              <input id="ramadanChildNameInput" type="text" maxlength="80" placeholder="مثال: يوسف" autocomplete="off">
              <label for="ramadanChildEpisodeInput">عنوان الحكاية المقترح</label>
              <input id="ramadanChildEpisodeInput" type="text" maxlength="200" placeholder="مثال: يوسف وفانوس رمضان" autocomplete="off">
            </div>
            <div class="ramadan-child-message">
              <span><i data-lucide="message-square-text" aria-hidden="true"></i> الرسالة الجاهزة</span>
              <p id="ramadanChildOfferPreview">${escapeHtml(ramadanChildOfferDefaultMessage)}</p>
            </div>
            <div class="plan-activate">
              <p class="plan-activate-label"><i data-lucide="message-circle" aria-hidden="true"></i> تفعيل «حلقة باسم طفلك» عبر واتساب</p>
              <div class="plan-wa-actions" role="group" aria-label="أرقام تفعيل باقة حلقة باسم طفلك عبر واتساب">
                ${ramadanChildOfferActions}
              </div>
              <p class="plan-activate-note">اضغط على الرقم المناسب لفتح واتساب بالرسالة الجاهزة متضمنة اسم الطفل والحكاية. التفعيل يدوي عبر فريق نبض دون أي دفع إلكتروني.</p>
            </div>
          </article>
          <aside class="ramadan-plan-card is-support" aria-labelledby="ramadanSupportTitle">
            <h4 id="ramadanSupportTitle">أرقام الدعم والتفعيل</h4>
            <p>فريق نبض جاهز للإجابة عن أسئلتك وتفعيل الاشتراك الموسمي يدويًا خلال أيام الموسم.</p>
            <div class="ramadan-support-list">${ramadanSupportLinks}</div>
            <p class="packages-notice" role="note">
              <i data-lucide="shield" aria-hidden="true"></i>
              <span><strong>تنبيه:</strong> لا تتم أي عملية دفع داخل نبض؛ أزرار واتساب تفتح محادثة فقط ثم يتم التنسيق والتفعيل يدويًا.</span>
            </p>
            <button class="soft-action ramadan-back-btn" type="button" data-ramadan-screen="episodes">
              <i data-lucide="arrow-right" aria-hidden="true"></i> العودة إلى الحكايات الصوتية
            </button>
          </aside>
        </div>
      </section>
    </div>
  `);
  const settingsView = addView("الإعدادات", "learning-view dynamic-view", `
    <div class="learning-heading"><div><span class="view-kicker">إدارة الحساب</span><h2>الإعدادات</h2>
    <p>حدّث ملفك الشخصي وكلمة المرور وإعدادات المظهر.</p></div><div class="adult-mascot" aria-hidden="true">⚙️</div></div>
    <form class="settings-form" id="profileForm">
      <label>الاسم الظاهر<input name="displayName" maxlength="80" required></label>
      <label>البريد الإلكتروني<input name="email" type="email" readonly></label>
      <button class="primary-btn" type="submit">حفظ الاسم</button>
      <p class="form-status" id="profileStatus" role="status" aria-live="polite"></p>
    </form>
    <div class="profile-photo-settings">
      <img id="profilePhotoPreview" alt="معاينة صورة الملف الشخصي">
      <label>تغيير صورة الملف الشخصي (JPG أو PNG أو WebP، حتى 5 ميغابايت)
        <input id="profilePhotoFile" type="file" accept="image/jpeg,image/png,image/webp">
      </label>
      <p class="form-status" id="photoStatus" role="status" aria-live="polite"></p>
    </div>
    <form class="settings-form" id="passwordForm">
      <h3>تغيير كلمة المرور</h3>
      <label>كلمة المرور الحالية<input name="currentPassword" type="password" autocomplete="current-password" required></label>
      <label>كلمة المرور الجديدة<input name="newPassword" type="password" minlength="6" autocomplete="new-password" required></label>
      <button class="primary-btn" type="submit">تحديث كلمة المرور</button>
      <p class="form-status" id="passwordStatus" role="status" aria-live="polite"></p>
      <small>الميزة متاحة لحسابات البريد وكلمة المرور؛ قد تتطلب طرق الدخول الأخرى إعادة ربط الحساب.</small>
    </form>
    <div class="appearance-settings">
      <p class="appearance-hint">غيّر بين الوضع النهاري والليلي من هنا، واختر الخلفية من قسم الخلفيات.</p>
      <button class="soft-action" id="settingsThemeBtn" type="button">التبديل بين النهاري والليلي</button>
    </div>
    <section class="pin-settings" id="pinSettings" data-admin-only aria-labelledby="pinSettingsTitle" hidden>
      <div class="pin-settings-head">
        <div><span class="view-kicker">طبقة حماية إضافية للأدمن</span><h3 id="pinSettingsTitle">قفل إضافي للإعدادات ولوحة الإدارة</h3></div>
        <span class="pin-settings-status" id="pinSettingsStatus" role="status" aria-live="polite">القفل غير مفعّل</span>
      </div>
      <p class="pin-settings-hint">رمز من 4 إلى 8 أرقام يُحفظ مشفّرًا (SHA-256 مع ملح) في هذا المتصفح فقط، ويُطلب كطبقة حماية إضافية للأدمن بعد التحقق من الحساب عند فتح الإعدادات أو لوحة الإدارة. القفل وحده لا يمنح صلاحية إدارة ولا يغيّر طريقة تسجيل الدخول.</p>
      <form class="pin-settings-form" id="pinSettingsForm" novalidate>
        <label>رمز القفل الجديد<input name="newPin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="4 إلى 8 أرقام" required></label>
        <label>تأكيد الرمز<input name="confirmPin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="أعد كتابة الرمز" required></label>
        <div class="pin-settings-actions">
          <button class="primary-btn" type="submit"><i data-lucide="lock" aria-hidden="true"></i> <span id="pinSaveLabel">تفعيل القفل</span></button>
          <button class="soft-action" id="pinRemoveBtn" type="button" hidden>إزالة القفل</button>
        </div>
        <p class="form-status" id="pinFormStatus" role="status" aria-live="polite"></p>
      </form>
    </section>
    <div class="settings-actions">
    <button class="soft-action" id="settingsLogoutBtn" type="button">تسجيل الخروج</button></div>
    ${pinGateMarkup("الإعدادات", "settings", "lock")}
  `);
  const backgroundsView = addView("الخلفيات", "learning-view dynamic-view backgrounds-view", `
    <div class="learning-heading">
      <div>
        <span class="view-kicker">خصّص أجواء منصتك</span>
        <h2>الخلفيات</h2>
        <p>اضغط على أي بطاقة لتطبيقها فورًا. سيبقى اختيارك محفوظًا على هذا الجهاز حتى تغيّره.</p>
      </div>
      <div class="adult-mascot" aria-hidden="true">🎨</div>
    </div>
    <div class="background-groups">${backgroundCards}</div>
    <p class="background-selection-status" id="backgroundSelectionStatus" role="status" aria-live="polite"></p>
  `);
  const adminView = addView("لوحة الإدارة", "learning-view dynamic-view admin-view", `
    <div class="admin-unauthorized" id="adminUnauthorized" data-unauthorized-panel role="alert">
      <span class="admin-unauthorized-icon" aria-hidden="true"><i data-lucide="shield-off"></i></span>
      <span class="view-kicker">صلاحيات الإدارة</span>
      <h2>غير مصرح</h2>
      <p>لوحة الإدارة مخصّصة للأدمن فقط. حسابك الحالي لا يملك صلاحية الوصول إلى الإدارة أو التعديل أو الحذف. إذا كنت تعتقد أن هذا خطأ فتواصل مع مسؤول المنصة لإضافة بريدك الموثّق أو معرّف حسابك إلى قائمة الأدمن.</p>
      <button class="primary-btn" type="button" data-go-view="الرئيسية"><i data-lucide="arrow-right" aria-hidden="true"></i> العودة للرئيسية</button>
    </div>
    <div class="admin-shell" id="adminShell" hidden>
      <div class="learning-heading">
        <div><span class="view-kicker">صلاحيات الإدارة</span><h2>لوحة الإدارة</h2>
        <p>إدارة المستخدمين والدروس والاختبارات والقراءات والاشتراكات والأقسام وحاوية الإعلانات. جميع العمليات تُنفَّذ مباشرةً عبر Firestore وقواعده دون أي استدعاء للدوال السحابية.</p></div>
        <div class="adult-mascot" aria-hidden="true">🛡️</div>
      </div>
      <div class="admin-session-bar" id="adminSessionBar"></div>
      <div class="admin-tabs" role="tablist" aria-label="أقسام لوحة الإدارة">
        <button class="admin-tab active" type="button" role="tab" aria-selected="true" data-admin-tab="users">المستخدمون</button>
        <button class="admin-tab" type="button" role="tab" aria-selected="false" data-admin-tab="lessons">الدروس والاختبارات</button>
        <button class="admin-tab" type="button" role="tab" aria-selected="false" data-admin-tab="readings">القراءات</button>
        <button class="admin-tab" type="button" role="tab" aria-selected="false" data-admin-tab="ramadan">حكايات رمضانية</button>
        <button class="admin-tab" type="button" role="tab" aria-selected="false" data-admin-tab="subscriptions">الاشتراكات</button>
        <button class="admin-tab" type="button" role="tab" aria-selected="false" data-admin-tab="sections">الأقسام والإعلانات</button>
        <button class="admin-tab" type="button" role="tab" aria-selected="false" data-admin-tab="settings">إعدادات الأدمن</button>
      </div>
      <p class="form-status admin-sync-status" id="adminPanelStatus" role="status" aria-live="polite"></p>

      <section class="admin-panel" data-admin-panel="users" role="tabpanel">
        <div class="admin-panel-head"><h3>إدارة المستخدمين</h3><button class="soft-action" id="reloadAdminUsers" type="button">تحديث القائمة</button></div>
        <p class="chat-status" id="adminUsersStatus" role="status" aria-live="polite"></p>
        <div class="catalog-list" id="adminUsersList"></div>
        <button class="soft-action" id="loadMoreAdminUsers" type="button" hidden>تحميل المزيد</button>
      </section>

      <section class="admin-panel" data-admin-panel="lessons" role="tabpanel" hidden>
        <div class="admin-panel-head"><h3>إدارة الدروس والاختبارات</h3><span class="admin-hint">التعديلات تُطبَّق فورًا على صفحات المنصة.</span></div>
        <div class="learning-filters admin-filters">
          <label>الفئة<select id="adminLessonAudience"><option value="adults">الكبار</option><option value="children">الأطفال</option></select></label>
          <label>اللغة<select id="adminLessonLanguage"></select></label>
          <label>المستوى<select id="adminLessonLevel"></select></label>
        </div>
        <p class="form-status" id="adminLessonStatus" role="status" aria-live="polite"></p>
        <div class="admin-subsection">
          <h4>الدروس</h4>
          <div class="catalog-list" id="adminLessonList"></div>
          <details class="admin-add-box" id="adminLessonAddBox">
            <summary>إضافة درس جديد</summary>
            <form class="admin-form" id="adminLessonAddForm">
              <label>عنوان الدرس<input name="title" maxlength="300" required></label>
              <label>معرّف الدرس (اختياري)<input name="id" maxlength="120" placeholder="إن تُرك فارغًا يُنشأ معرّف تلقائي"></label>
              <label>نص الدرس<textarea name="content" rows="4" maxlength="20000" required></textarea></label>
              <button class="primary-btn" type="submit">إضافة الدرس</button>
            </form>
          </details>
        </div>
        <div class="admin-subsection">
          <h4>الاختبارات</h4>
          <div class="catalog-list" id="adminTestList"></div>
          <details class="admin-add-box" id="adminTestAddBox">
            <summary>إضافة اختبار جديد</summary>
            <form class="admin-form" id="adminTestAddForm">
              <label>عنوان الاختبار<input name="title" maxlength="300" required></label>
              <label>معرّف الاختبار (اختياري)<input name="id" maxlength="120" placeholder="إن تُرك فارغًا يُنشأ معرّف تلقائي"></label>
              <label>الأسئلة<textarea name="questions" rows="4" maxlength="12000" required placeholder="كل سؤال في سطر: نص السؤال | خيار | *خيار صحيح | خيار آخر"></textarea></label>
              <small class="admin-hint">ضع نجمة (*) قبل الخيار الصحيح. مثال: ما معنى شكرًا؟ | Please | *Thank you | Sorry</small>
              <button class="primary-btn" type="submit">إضافة الاختبار</button>
            </form>
          </details>
        </div>
      </section>

      <section class="admin-panel" data-admin-panel="readings" role="tabpanel" hidden>
        <div class="admin-panel-head">
          <h3>إدارة القراءات</h3>
          <button class="soft-action" id="adminOpenNovelManager" type="button"><i data-lucide="library" aria-hidden="true"></i> مدير المكتبة للنشر والاستيراد</button>
        </div>
        <p class="admin-hint">إخفاء أو تعديل بيانات القصص والروايات المنشورة، أو إضافة قراءة داخلية جديدة تظهر فورًا في المكتبة والقصص و«مواقف وحياة يومية».</p>
        <p class="form-status" id="adminReadingsStatus" role="status" aria-live="polite"></p>
        <div class="catalog-list" id="adminReadingsList"></div>
        <details class="admin-add-box" id="adminReadingAddBox">
          <summary>إضافة قراءة جديدة (قصة / رواية قصيرة)</summary>
          <form class="admin-form admin-form-grid" id="adminReadingAddForm">
            <label>العنوان<input name="title" maxlength="300" required></label>
            <label>النوع<select name="contentType"><option value="story">قصة</option><option value="novel">رواية قصيرة</option></select></label>
            <label>اللغة<select name="languageId">${languageOptions()}</select></label>
            <label>الفئة<select name="audience"><option value="children">الأطفال</option><option value="adults" selected>الكبار</option></select></label>
            <label>المستوى / التصنيف<input name="level" maxlength="120" placeholder="مثال: A2 · قراءة إضافية"></label>
            <label>الفئة العمرية<input name="ageRange" maxlength="80" placeholder="مثال: 8–12"></label>
            <label>المؤلف<input name="author" maxlength="200" placeholder="إدارة نبض"></label>
            <label>الرمز التعبيري<input name="cover" maxlength="12" placeholder="📖"></label>
            <label class="admin-field-wide">الملخص<textarea name="summary" rows="2" maxlength="3000"></textarea></label>
            <label class="admin-field-wide">نص القراءة الكامل<textarea name="text" rows="5" maxlength="60000" required></textarea></label>
            <div class="admin-form-actions"><button class="primary-btn" type="submit">إضافة القراءة</button></div>
          </form>
        </details>
      </section>

      <section class="admin-panel" data-admin-panel="ramadan" role="tabpanel" hidden>
        <div class="admin-panel-head">
          <h3>إدارة حكايات رمضانية قبل النوم</h3>
          <button class="soft-action" id="adminRamadanNewBtn" type="button"><i data-lucide="sparkles" aria-hidden="true"></i> إضافة حكاية جديدة</button>
        </div>
        <p class="admin-hint">أضف أو عدّل الحكايات الصوتية (العنوان، يوم النشر من 1 إلى 30، الفئة العمرية، اسم الطفل الاختياري، نص الحكاية، وسؤال اختياري في النهاية). كل سطر في نص الحكاية يُقرأ كمقطع صوتي مستقل، والمدة التقديرية تُحتسب تلقائيًا من عدد الكلمات. تُحفظ الحكايات محليًا وتُزامَن مباشرةً مع Firestore عند توفره.</p>
        <form class="admin-form" id="adminRamadanBannerForm">
          <fieldset class="admin-section-fieldset">
            <legend>موسم رمضان وبانر أغنية العيد</legend>
            <label>تاريخ بداية رمضان (ميلادي)
              <input type="date" id="adminRamadanSeasonStart" name="ramadanSeasonStart" value="${escapeHtml(adminSectionsConfig.ramadanSeasonStart || RAMADAN_SEASON_START)}" required>
            </label>
            <p class="admin-hint">تُفتح الحكاية رقم 1 تلقائيًا في هذا التاريخ، ثم تنزل حكاية جديدة كل يوم حتى الحكاية رقم 30. الحكايات التي يوم نشرها 0 تظهر دائمًا قبل بداية الموسم وبعده.</p>
            <label class="admin-switch"><input type="checkbox" id="adminEidSongBannerEnabled" name="eidSongBannerEnabled"> إظهار بانر «بادر بالحجز: أضف اسم طفلك في أغنية العيد»</label>
            <p class="admin-hint">يظهر البانر داخل قسم «حكايات رمضانية قبل النوم» في تبويبي «الحكايات الصوتية» و«الاشتراكات الموسمية»، ويتضمن أزرار واتساب برسالة جاهزة تشمل السعر 20 ج واسم الطفل. أزل التحديد ثم اضغط حفظ لإخفائه.</p>
            <div class="admin-form-actions"><button class="primary-btn" type="submit">حفظ إعدادات الموسم</button></div>
            <p class="form-status" id="adminRamadanBannerStatus" role="status" aria-live="polite"></p>
          </fieldset>
        </form>
        <p class="form-status" id="adminRamadanStatus" role="status" aria-live="polite"></p>
        <div class="catalog-list" id="adminRamadanList"></div>
        <details class="admin-add-box" id="adminRamadanFormBox">
          <summary id="adminRamadanFormSummary">إضافة حكاية جديدة</summary>
          <form class="admin-form admin-form-grid" id="adminRamadanForm" novalidate>
            <label>عنوان الحكاية<input name="title" maxlength="200" placeholder="مثال: حكاية يوسف والفانوس" required></label>
            <label>يوم النشر في رمضان (1–30)
              <input name="releaseDay" type="number" min="0" max="30" step="1" value="0" inputmode="numeric" placeholder="مثال: 5">
            </label>
            <label>اسم الطفل (اختياري)<input name="childName" maxlength="80" placeholder="مثال: يوسف"></label>
            <label>الفئة العمرية<input name="age" maxlength="80" placeholder="مثال: 6–10 سنوات" required></label>
            <label class="admin-field-wide">نص الحكاية (كل مقطع في سطر)
              <textarea name="story" id="adminRamadanStory" rows="10" maxlength="120000" required placeholder="المقطع الأول...&#10;المقطع الثاني...&#10;المقطع الثالث..."></textarea>
            </label>
            <small class="admin-hint admin-field-wide">اكتب كل مقطع في سطر منفصل؛ يُقرأ كل مقطع بصوت هادئ ثم ينتقل تلقائيًا إلى المقطع التالي. المدة التقديرية تُحتسب تلقائيًا والهدف حوالي 20 دقيقة (نحو 1150–1300 كلمة). اترك يوم النشر 0 لتظهر الحكاية فورًا، أو اختر يومًا من 1 إلى 30 لتنزل تلقائيًا في ليلتها من رمضان.</small>
            <p class="admin-hint admin-field-wide" id="adminRamadanDurationPreview">المدة التقديرية: اكتب نص الحكاية ليتم احتساب المدة.</p>
            <label class="admin-field-wide">سؤال النهاية (اختياري)<input name="quizQuestion" maxlength="400" placeholder="اتركه فارغًا إن لم ترغب بسؤال ختامي"></label>
            <label class="admin-field-wide">خيارات السؤال (اختياري)
              <textarea name="quizChoices" rows="3" maxlength="2400" placeholder="خيار أول&#10;*الخيار الصحيح&#10;خيار ثالث"></textarea>
            </label>
            <small class="admin-hint admin-field-wide">اكتب كل خيار في سطر، وضع نجمة (<code>*</code>) قبل الإجابة الصحيحة. اترك السؤال والخيارات فارغة إذا لم يكن للحكاية سؤال.</small>
            <div class="admin-form-actions">
              <button class="primary-btn" id="adminRamadanSubmitBtn" type="submit">إضافة الحكاية</button>
              <button class="soft-action" id="adminRamadanCancel" type="button" hidden>إلغاء التعديل</button>
            </div>
          </form>
        </details>
      </section>

      <section class="admin-panel" data-admin-panel="subscriptions" role="tabpanel" hidden>
        <div class="admin-panel-head"><h3>إدارة الاشتراكات يدويًا</h3><button class="soft-action" id="reloadAdminSubscriptions" type="button">تحديث القائمة</button></div>
        <p class="admin-hint">فعّل الباقة المميزة أو عطّلها يدويًا بعد التنسيق عبر واتساب. تُحفظ محليًا وتُزامَن مباشرةً مع Firestore عبر Client SDK.</p>
        <form class="admin-form admin-form-grid" id="adminSubscriptionForm">
          <label>بريد المستخدم أو معرّف UID<input name="identifier" required maxlength="254" placeholder="name@example.com أو UID"></label>
          <label>الباقة<select name="plan"><option value="premium">مميزة</option><option value="free">مجانية</option></select></label>
          <label>الحالة<select name="status"><option value="active">مفعّل</option><option value="inactive">معطّل</option></select></label>
          <label>تاريخ الانتهاء (اختياري)<input name="expiresAt" type="date"></label>
          <label class="admin-field-wide">ملاحظة<input name="note" maxlength="500" placeholder="مثال: فُعّل عبر واتساب 01141754681"></label>
          <div class="admin-form-actions">
            <button class="primary-btn" type="submit">حفظ الاشتراك</button>
            <button class="soft-action" id="adminSubscriptionCancel" type="button" hidden>إلغاء التعديل</button>
          </div>
        </form>
        <p class="form-status" id="adminSubscriptionStatus" role="status" aria-live="polite"></p>
        <div class="catalog-list" id="adminSubscriptionsList"></div>
      </section>

      <section class="admin-panel" data-admin-panel="sections" role="tabpanel" hidden>
        <div class="admin-panel-head"><h3>إظهار الأقسام وحاوية الإعلانات</h3></div>
        <p class="admin-hint">أزل التحديد لإخفاء القسم من القائمة الجانبية ومنع الوصول إليه. الأقسام الأساسية (الرئيسية، الإعدادات، لوحة الإدارة) لا يمكن إخفاؤها.</p>
        <form id="adminSectionsForm" class="admin-form">
          <fieldset class="admin-section-fieldset">
            <legend>الأقسام الظاهرة</legend>
            <div class="admin-checkboxes" id="adminSectionsCheckboxes"></div>
          </fieldset>
          <fieldset class="admin-section-fieldset">
            <legend>حاوية الإعلانات الاختيارية</legend>
            <label class="admin-switch"><input type="checkbox" name="adEnabled" id="adminAdEnabled"> تفعيل ظهور حاوية الإعلانات</label>
            <p class="admin-hint">تظهر فقط في أقسام اللغات والقصص المحددة أدناه، وتُستبعد دائمًا من «القرآن والأذكار» و«قصص الأنبياء والرسل».</p>
            <div class="admin-checkboxes" id="adminAdViewsCheckboxes"></div>
          </fieldset>
          <button class="primary-btn" type="submit">حفظ إعدادات الأقسام والإعلانات</button>
          <p class="form-status" id="adminSectionsStatus" role="status" aria-live="polite"></p>
        </form>
      </section>

      <section class="admin-panel" data-admin-panel="settings" role="tabpanel" hidden>
        <div class="admin-panel-head"><h3>إعدادات الأدمن</h3><button class="soft-action" id="reloadAdminSettings" type="button">مزامنة من Firestore</button></div>
        <div class="admin-status-card" id="adminIdentityCard"></div>
        <form class="admin-form admin-form-grid" id="adminAllowlistForm" novalidate>
          <label>إضافة بريد أدمن<input name="email" type="email" maxlength="254" placeholder="admin@example.com"></label>
          <label>إضافة معرّف أدمن (UID)<input name="uid" maxlength="128" placeholder="Firebase UID"></label>
          <div class="admin-form-actions"><button class="primary-btn" type="submit">إضافة إلى قائمة الأدمن</button></div>
        </form>
        <p class="form-status" id="adminAllowlistStatus" role="status" aria-live="polite"></p>
        <div class="admin-allowlist" id="adminAllowlistList"></div>
        <p class="admin-hint">تُحفظ القائمة محليًا وتُكتب مباشرةً في <code>adminConfig/allowlist</code> عبر Firestore Client SDK، بينما يقرأ التحقق من الصلاحيات قيمة <code>isAdmin</code> مباشرةً من مجموعة <code>admins</code> في Firestore حسب بريد المستخدم الحالي، مع بقاء الإعدادات الثابتة والقائمة المحلية احتياطًا عند تعذّر القراءة، ودون الاعتماد على توكن Firebase أو Cloud Functions. بريد الأدمن يجب أن يكون موثّقًا (Google أو بريد مُتحقق منه).</p>
        <p class="admin-hint">رمز قفل الإعدادات ولوحة الإدارة (طبقة الحماية الإضافية للأدمن) يُدار من <button class="text-action" type="button" data-go-view="الإعدادات">الإعدادات</button>.</p>
        <div class="admin-danger-zone">
          <button class="text-action" id="adminResetLocalContent" type="button">مسح تخصيصات المحتوى المحلية</button>
        </div>
      </section>
    </div>
    ${pinGateMarkup("لوحة الإدارة", "admin", "shield")}
  `);

  sectionController = createSectionController(appStore, closeMobileMenu);

  const adSlot = document.getElementById("optionalAdSlot");
  const adExcludedViews = new Set(AD_EXCLUDED_VIEWS);

  function getAdAllowedViews() {
    return new Set((adminSectionsConfig.adAllowedViews || []).filter((view) => AD_ELIGIBLE_VIEWS.includes(view)));
  }

  function isAdEligibleView(viewName) {
    if (!viewName || adExcludedViews.has(viewName)) return false;
    const section = [...content.querySelectorAll("[data-view-section]")].find((item) => item.dataset.viewSection === viewName);
    if (section?.classList.contains("islamic-view") || section?.dataset.adExcluded === "true") return false;
    if (isSectionHidden(viewName)) return false;
    return getAdAllowedViews().has(viewName);
  }

  function updateAdSlot(viewName = appStore.getState().activeView) {
    if (!adSlot) return;
    const shouldShow = Boolean(adminSectionsConfig.adEnabled) && isAdEligibleView(viewName);
    adSlot.hidden = !shouldShow;
    adSlot.dataset.adActive = shouldShow ? "true" : "false";
    adSlot.dataset.adView = shouldShow ? viewName : "";
  }

  if (adSlot) content.appendChild(adSlot);
  appStore.subscribe((state) => updateAdSlot(state.activeView));
  window.NabdAds = Object.freeze({
    allowedViews: AD_ELIGIBLE_VIEWS,
    excludedViews: AD_EXCLUDED_VIEWS,
    isEnabled: () => Boolean(adminSectionsConfig.adEnabled),
    isViewAllowed: isAdEligibleView,
    setEnabled(enabled) {
      const profile = appStore.getState().profile;
      if (!isAdminProfile(profile)) {
        showToast("غير مصرح: التحكم في حاوية الإعلانات متاح للأدمن فقط.");
        return false;
      }
      const nextConfig = { ...adminSectionsConfig, adEnabled: Boolean(enabled) };
      adminSectionsConfig = writeAdminSections(nextConfig);
      updateAdSlot();
      const status = adminView?.querySelector("#adminSectionsStatus");
      void pushRemoteAdminSections(profile, adminSectionsConfig)
        .then(() => { if (status) status.textContent = "تم تحديث حالة الإعلانات ومزامنتها مع Firestore."; })
        .catch((error) => { if (status) status.textContent = `تم تحديث حالة الإعلانات محليًا (لم تتوفر المزامنة: ${error.message}).`; });
      return Boolean(adminSectionsConfig.adEnabled);
    }
  });

  // ---------- نظام صلاحيات الإدارة ----------
  let previousAdminSyncState = null;

  function isCurrentAdmin() {
    return isAdminProfile(appStore.getState().profile);
  }

  function requireAdminAction() {
    const profile = appStore.getState().profile;
    if (!isAdminProfile(profile)) {
      showToast(ADMIN_UNAUTHORIZED_MESSAGE);
      return null;
    }
    return profile;
  }

  function getManagedCourseLevel(audience, languageId, levelId) {
    const { course, level } = getCourseLevel(audience, languageId, levelId);
    return { course, level: buildManagedLevel(audience, languageId, level) };
  }

  function adminBadge(text, tone) {
    return `<span class="admin-badge is-${tone}">${escapeHtml(text)}</span>`;
  }

  function adminStatusElement(id) {
    return adminView.querySelector(`#${id}`);
  }

  function generateAdminId(prefix, existingIds) {
    let id = "";
    do {
      id = `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    } while (existingIds.has(id));
    return id;
  }

  function applySectionVisibility() {
    const hidden = new Set(adminSectionsConfig.hiddenSections || []);
    const isAdmin = isCurrentAdmin();
    document.querySelectorAll("#sidebar .nav-item[data-view]").forEach((item) => {
      const view = item.dataset.view;
      if (view === "لوحة الإدارة") {
        item.hidden = !isAdmin;
        return;
      }
      const profileMismatch = Boolean(item.dataset.profile) && item.dataset.profile !== activeProfileMode;
      item.hidden = profileMismatch || hidden.has(view);
    });
    document.querySelectorAll("#sidebar .nav-subitems").forEach((container) => {
      const profileMismatch = Boolean(container.dataset.profile) && container.dataset.profile !== activeProfileMode;
      const subitems = [...container.querySelectorAll(".nav-subitem[data-sub-view]")];
      subitems.forEach((subitem) => {
        subitem.hidden = profileMismatch || hidden.has(subitem.dataset.subView);
      });
      container.hidden = profileMismatch || (subitems.length > 0 && subitems.every((subitem) => subitem.hidden));
    });
    document.querySelectorAll("#sidebar .nav-group").forEach((group) => {
      const visibleTop = [...group.querySelectorAll(":scope > .nav-group-items > .nav-item[data-view]")].some((item) => !item.hidden);
      const visibleSub = [...group.querySelectorAll(":scope > .nav-group-items > .nav-subitems")].some((box) => !box.hidden);
      group.hidden = !visibleTop && !visibleSub;
    });
  }

  function syncNovelManagerAccess() {
    const isAdmin = isCurrentAdmin();
    const contentEl = novelManagerView.querySelector("#novelManagerContent");
    const unauthorized = novelManagerView.querySelector("[data-unauthorized-panel]");
    if (contentEl) contentEl.hidden = !isAdmin;
    if (unauthorized) unauthorized.hidden = isAdmin;
    if (!isAdmin) {
      const status = novelManagerView.querySelector("#novelManagerStatus");
      if (status) status.textContent = ADMIN_UNAUTHORIZED_MESSAGE;
      const list = novelManagerView.querySelector("#novelManagerList");
      if (list) list.innerHTML = "";
    }
  }

  function renderAdminSessionBar() {
    const bar = adminView.querySelector("#adminSessionBar");
    if (!bar) return;
    const profile = appStore.getState().profile;
    if (!isAdminProfile(profile)) {
      bar.innerHTML = "";
      return;
    }
    const status = resolveAdminStatus(profile);
    bar.innerHTML = `
      <span class="admin-session-chip"><i data-lucide="shield-check" aria-hidden="true"></i> أدمن موثّق</span>
      <span class="admin-session-meta">${escapeHtml(profile.name || profile.email || profile.uid)} · المصدر: ${escapeHtml(formatAdminSourceLabel(status.adminSource))}</span>
      <span class="admin-session-meta">تعديلات المحتوى والأقسام تُطبَّق فورًا وتُزامَن مباشرةً مع Firestore عند توفره.</span>
    `;
    if (window.lucide) window.lucide.createIcons();
  }

  function renderAdminShellState() {
    const isAdmin = isCurrentAdmin();
    const shell = adminView.querySelector("#adminShell");
    const unauthorized = adminView.querySelector("#adminUnauthorized");
    if (shell) shell.hidden = !isAdmin;
    if (unauthorized) unauthorized.hidden = isAdmin;
    renderAdminSessionBar();
  }

  function renderAdminUnauthorizedState() {
    const shell = adminView.querySelector("#adminShell");
    const unauthorized = adminView.querySelector("#adminUnauthorized");
    if (shell) shell.hidden = true;
    if (unauthorized) unauthorized.hidden = false;
    if (window.lucide) window.lucide.createIcons();
  }

  function syncAdminAccess() {
    const isAdmin = isCurrentAdmin();
    document.body.classList.toggle("admin-authenticated", isAdmin);
    applySectionVisibility();
    document.querySelectorAll("[data-admin-only]").forEach((element) => {
      element.hidden = !isAdmin;
    });
    const pinSettings = settingsView.querySelector("#pinSettings");
    if (pinSettings) pinSettings.hidden = !isAdmin;
    renderAdminShellState();
    syncNovelManagerAccess();
    if (!isAdmin) {
      PIN_PROTECTED_VIEWS.forEach((viewName) => unlockProtectedView(viewName, { render: false }));
    }
    renderPinSettingsState();
    if (isAdmin) {
      renderAdminIdentityCard();
      renderAdminAllowlist();
    }
    previousAdminSyncState = isAdmin;
  }

  async function verifyAdminSessionInBackground() {
    const profile = appStore.getState().profile;
    if (!profile || profile.isAnonymous || !hasFirebaseConfig()) return;
    const requestId = ++adminSessionRequestId;
    try {
      const session = await fetchAdminSession(profile);
      const latest = appStore.getState().profile;
      if (requestId !== adminSessionRequestId || !latest || latest.uid !== profile.uid) return;
      if (session.allowlist) cacheRemoteAllowlist(session.allowlist);
      const nextProfile = markAdminsCollectionAdmin(latest, session.isAdmin === true, session.collectionChecked === true);
      if (
        nextProfile
        && (
          nextProfile.isAdmin !== latest.isAdmin
          || nextProfile.adminSource !== latest.adminSource
          || nextProfile.adminsCollectionChecked !== latest.adminsCollectionChecked
          || nextProfile.adminsCollectionAdmin !== latest.adminsCollectionAdmin
        )
      ) {
        appStore.setProfile(nextProfile);
      }
    } catch (error) {
      // تعذّرت قراءة Firestore: يبقى الفحص المحلي من الإعدادات والقائمة المخزّنة هو المرجع دون الاعتماد على توكن Firebase.
    }
  }

  /* ----- إدارة القراءات في لوحة الإدارة ----- */

  const ADMIN_EMAIL_INPUT_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const ADMIN_UID_INPUT_PATTERN = /^[A-Za-z0-9_-]{6,128}$/;

  function getAdminReadingCatalog() {
    const seen = new Set();
    const items = [];
    const push = (kind, item, source, customRecord = null) => {
      if (!item?.id) return;
      const key = `${kind}:${item.id}`;
      if (seen.has(key)) return;
      seen.add(key);
      const override = source === "custom" ? {} : (adminContentOverlay.readingOverrides?.[item.id] || {});
      items.push({
        kind,
        id: item.id,
        source,
        custom: customRecord,
        hidden: (adminContentOverlay.hiddenReadings || []).includes(item.id),
        published: source === "custom" ? true : isNovelPublic(item),
        languageId: customRecord?.languageId || item.languageId || "",
        audience: customRecord?.audience || item.audience || "",
        title: override.title || item.title || "بدون عنوان",
        summary: override.summary || item.summary || "",
        author: override.author || item.author || "",
        level: override.level || item.level || "",
        cover: override.cover || item.cover || "📖"
      });
    };
    stories.forEach((item) => push("story", item, "builtin"));
    novels.forEach((item) => push("novel", item, "builtin"));
    managedNovels.forEach((item) => push(item.contentType === "novel" ? "novel" : "story", item, "managed"));
    publishedCurriculumItems.forEach((item) => push(item.contentType === "novel" ? "novel" : "story", item, "remote"));
    (adminContentOverlay.customReadings || []).forEach((item) => push(
      item.contentType === "novel" ? "novel" : "story",
      { ...item, is_published: true, license_proof: "إدارة نبض", reviewed_at: new Date().toISOString().slice(0, 10) },
      "custom",
      item
    ));
    return items;
  }

  function renderAdminReadingsPanel() {
    if (!isCurrentAdmin()) return;
    const listEl = adminView.querySelector("#adminReadingsList");
    if (!listEl) return;
    const catalog = getAdminReadingCatalog();
    if (!catalog.length) {
      listEl.innerHTML = `<p class="empty-state">لا توجد قراءات بعد.</p>`;
      return;
    }
    const languageLabel = (id) => languages.find((language) => language.id === id)?.label || id;
    const audienceLabel = (audience) => audience === "children" ? "الأطفال" : audience === "adults" ? "الكبار" : "";
    const sourceLabels = { builtin: "أساسي", managed: "مستورد", remote: "من الخادم", custom: "مضاف" };
    const langOptions = (selected) => languages
      .map((language) => `<option value="${escapeHtml(language.id)}"${language.id === selected ? " selected" : ""}>${escapeHtml(language.label)}</option>`)
      .join("");
    const sourceBadgeTone = (source) => source === "custom" ? "custom" : "base";

    listEl.innerHTML = catalog.map((entry) => {
      const badges = [
        adminBadge(entry.kind === "novel" ? "رواية" : "قصة", "base"),
        entry.languageId ? adminBadge(languageLabel(entry.languageId), "base") : "",
        entry.audience ? adminBadge(audienceLabel(entry.audience), "base") : "",
        adminBadge(sourceLabels[entry.source] || entry.source, sourceBadgeTone(entry.source)),
        adminBadge(entry.hidden ? "مخفي" : entry.published ? "ظاهر" : "مسودة", entry.hidden ? "hidden" : entry.published ? "published" : "edited")
      ].filter(Boolean).join("");
      const editFields = entry.source === "custom" && entry.custom
        ? `<label>العنوان<input name="title" value="${escapeHtml(entry.custom.title)}" maxlength="300" required></label>
           <label>النوع<select name="contentType"><option value="story"${entry.custom.contentType === "story" ? " selected" : ""}>قصة</option><option value="novel"${entry.custom.contentType === "novel" ? " selected" : ""}>رواية قصيرة</option></select></label>
           <label>اللغة<select name="languageId">${langOptions(entry.custom.languageId)}</select></label>
           <label>الفئة<select name="audience"><option value="children"${entry.custom.audience === "children" ? " selected" : ""}>الأطفال</option><option value="adults"${entry.custom.audience === "adults" ? " selected" : ""}>الكبار</option></select></label>
           <label>المستوى / التصنيف<input name="level" value="${escapeHtml(entry.custom.level || "")}" maxlength="120"></label>
           <label>الفئة العمرية<input name="ageRange" value="${escapeHtml(entry.custom.ageRange || "")}" maxlength="80"></label>
           <label>المؤلف<input name="author" value="${escapeHtml(entry.custom.author || "")}" maxlength="200"></label>
           <label>الرمز التعبيري<input name="cover" value="${escapeHtml(entry.custom.cover || "")}" maxlength="12"></label>
           <label class="admin-field-wide">الملخص<textarea name="summary" rows="2" maxlength="3000">${escapeHtml(entry.custom.summary || "")}</textarea></label>
           <label class="admin-field-wide">نص القراءة الكامل<textarea name="text" rows="4" maxlength="60000" required>${escapeHtml(entry.custom.text || "")}</textarea></label>
           <button class="soft-action" type="submit">حفظ التعديل</button>`
        : `<label>العنوان<input name="title" value="${escapeHtml(entry.title)}" maxlength="300" required></label>
           <label>المؤلف<input name="author" value="${escapeHtml(entry.author)}" maxlength="200"></label>
           <label>المستوى / التصنيف<input name="level" value="${escapeHtml(entry.level)}" maxlength="120"></label>
           <label>الرمز التعبيري<input name="cover" value="${escapeHtml(entry.cover)}" maxlength="12"></label>
           <label class="admin-field-wide">الملخص<textarea name="summary" rows="2" maxlength="3000">${escapeHtml(entry.summary)}</textarea></label>
           <button class="soft-action" type="submit">حفظ التعديل</button>`;
      return `
        <article class="catalog-item admin-content-item${entry.hidden ? " is-hidden" : ""}">
          <span class="catalog-item-icon">${entry.cover}</span>
          <div>
            <h4>${escapeHtml(entry.title)}</h4>
            <p>${escapeHtml(entry.summary.slice(0, 160))}</p>
            <div class="admin-badges">${badges}<code class="admin-id">${escapeHtml(entry.id)}</code></div>
            <details class="admin-edit-box">
              <summary>تعديل البيانات</summary>
              <form class="admin-form admin-form-grid" data-admin-reading-edit="${escapeHtml(entry.id)}" data-source="${escapeHtml(entry.source)}">
                ${editFields}
              </form>
            </details>
          </div>
          <div class="admin-user-actions">
            <button class="soft-action" type="button" data-admin-toggle-reading="${escapeHtml(entry.id)}">${entry.hidden ? "إظهار" : "إخفاء"}</button>
            ${entry.source === "custom" ? `<button class="text-action danger-action" type="button" data-admin-delete-reading="${escapeHtml(entry.id)}">حذف</button>` : ""}
          </div>
        </article>`;
    }).join("");
    if (window.lucide) window.lucide.createIcons();
  }

  async function applyAllowlistChange(nextStored, statusEl, successMessage) {
    const profile = requireAdminAction();
    if (!profile) return;
    const local = writeStoredAdminAllowlist({
      emails: nextStored.emails || [],
      uids: nextStored.uids || [],
      updatedAt: new Date().toISOString(),
      updatedBy: profile.email || profile.uid
    });
    let note = "تم الحفظ محليًا.";
    try {
      const remote = await pushRemoteAllowlist(profile, local);
      cacheRemoteAllowlist(remote);
      note = "تم الحفظ والمزامنة مع Firestore.";
    } catch (error) {
      const unauthorized = /permission-denied|unauthenticated|unauthorized|غير مصرح/i.test(`${error?.code || ""} ${error?.message || ""}`);
      note = unauthorized
        ? "تم الحفظ محليًا؛ Firestore رفض المزامنة (غير مصرح)."
        : `تم الحفظ محليًا فقط (تعذّرت المزامنة مع Firestore: ${error.message}).`;
    }
    if (statusEl) statusEl.textContent = `${successMessage} — ${note}`;
    syncAdminAccess();
    renderAdminIdentityCard();
    renderAdminAllowlist();
    renderAdminSessionBar();
  }

  function renderAdminIdentityCard() {
    if (!isCurrentAdmin()) return;
    const card = adminView.querySelector("#adminIdentityCard");
    if (!card) return;
    const profile = appStore.getState().profile;
    const details = getAdminAllowlistDetails();
    const status = resolveAdminStatus(profile);
    card.innerHTML = `
      <h4>${escapeHtml(profile.name || "أدمن نبض")}</h4>
      <dl class="admin-identity-grid">
        <div><dt>البريد الإلكتروني</dt><dd>${escapeHtml(profile.email || "—")}</dd></div>
        <div><dt>معرّف المستخدم (UID)</dt><dd><code>${escapeHtml(profile.uid || "—")}</code></dd></div>
        <div><dt>حالة البريد</dt><dd>${profile.emailVerified ? "موثّق" : "غير موثّق"}</dd></div>
        <div><dt>مصدر الصلاحية</dt><dd>${escapeHtml(formatAdminSourceLabel(status.adminSource))}</dd></div>
        <div><dt>قائمة الأدمن</dt><dd>${details.emails.length} بريد · ${details.uids.length} معرّف</dd></div>
        <div><dt>آخر تحديث للقائمة</dt><dd>${escapeHtml(details.updatedAt || "—")}${details.updatedBy ? ` · ${escapeHtml(details.updatedBy)}` : ""}</dd></div>
      </dl>
    `;
  }

  function renderAdminAllowlist() {
    if (!isCurrentAdmin()) return;
    const listEl = adminView.querySelector("#adminAllowlistList");
    if (!listEl) return;
    const details = getAdminAllowlistDetails();
    const chip = (value, isStatic, removeAttr) => `<span class="admin-allow-chip${isStatic ? " is-static" : ""}"><span>${escapeHtml(value)}</span>${isStatic ? "<em>ثابت</em>" : `<button type="button" ${removeAttr}="${escapeHtml(value)}" aria-label="إزالة ${escapeHtml(value)}">×</button>`}</span>`;
    const emailChips = details.emails.map((email) => chip(email, details.staticEmails.includes(email), "data-admin-remove-email")).join("");
    const uidChips = details.uids.map((uid) => chip(uid, details.staticUids.includes(uid), "data-admin-remove-uid")).join("");
    listEl.innerHTML = `
      <div class="admin-allowlist-group">
        <h4>البريد الإلكتروني (يجب أن يكون موثّقًا)</h4>
        <div class="admin-allow-chips">${emailChips || `<span class="admin-hint">لا توجد بريدات في القائمة.</span>`}</div>
      </div>
      <div class="admin-allowlist-group">
        <h4>معرّفات المستخدمين (UID)</h4>
        <div class="admin-allow-chips">${uidChips || `<span class="admin-hint">لا توجد معرّفات في القائمة.</span>`}</div>
      </div>
    `;
  }

  /* ----- إدارة الاشتراكات يدويًا ----- */

  function renderAdminSubscriptionsPanel() {
    if (!isCurrentAdmin()) return;
    const listEl = adminView.querySelector("#adminSubscriptionsList");
    if (!listEl) return;
    const subscriptions = readAdminSubscriptions();
    listEl.innerHTML = subscriptions.length
      ? subscriptions.map((sub) => {
        const active = isSubscriptionActive(sub);
        const statusLabel = active ? "مفعّل" : sub.status === "active" ? "منتهي الصلاحية" : "معطّل";
        const displayId = sub.email || sub.uid || sub.identifier || sub.id;
        return `
          <article class="catalog-item admin-sub-item">
            <span class="catalog-item-icon"><i data-lucide="${sub.plan === "premium" ? "crown" : "sparkles"}"></i></span>
            <div>
              <h4>${escapeHtml(displayId)}</h4>
              <p>${sub.plan === "premium" ? "الباقة المميزة" : "الباقة المجانية"} · ${statusLabel}${sub.expiresAt ? ` · ينتهي: ${escapeHtml(sub.expiresAt)}` : " · بلا تاريخ انتهاء"}</p>
              ${sub.uid && sub.email ? `<p class="admin-meta">UID: ${escapeHtml(sub.uid)}</p>` : ""}
              ${sub.note ? `<p class="admin-note">${escapeHtml(sub.note)}</p>` : ""}
              <p class="admin-meta">آخر تحديث: ${escapeHtml(sub.updatedAt || "")}${sub.updatedBy ? ` · بواسطة ${escapeHtml(sub.updatedBy)}` : ""}</p>
            </div>
            <div class="admin-user-actions">
              ${sub.status === "active"
                ? `<button class="soft-action" type="button" data-admin-sub-action="deactivate" data-sub-id="${escapeHtml(sub.id)}">تعطيل</button>`
                : `<button class="soft-action" type="button" data-admin-sub-action="activate" data-sub-id="${escapeHtml(sub.id)}">تفعيل</button>`}
              <button class="soft-action" type="button" data-admin-sub-action="edit" data-sub-id="${escapeHtml(sub.id)}">تعديل</button>
              <button class="text-action danger-action" type="button" data-admin-sub-action="delete" data-sub-id="${escapeHtml(sub.id)}">حذف</button>
            </div>
          </article>`;
      }).join("")
      : `<p class="empty-state">لا توجد اشتراكات مسجّلة بعد. أضف أول اشتراك من النموذج أعلاه.</p>`;
    if (window.lucide) window.lucide.createIcons();
  }

  function fillAdminSubscriptionForm(record) {
    const form = adminView.querySelector("#adminSubscriptionForm");
    if (!form) return;
    form.elements.identifier.value = record.email || record.uid || record.identifier || "";
    form.elements.plan.value = record.plan === "free" ? "free" : "premium";
    form.elements.status.value = record.status === "inactive" ? "inactive" : "active";
    form.elements.expiresAt.value = record.expiresAt || "";
    form.elements.note.value = record.note || "";
    const cancel = adminView.querySelector("#adminSubscriptionCancel");
    if (cancel) cancel.hidden = !adminSubscriptionEditingId;
  }

  function resetAdminSubscriptionForm() {
    const form = adminView.querySelector("#adminSubscriptionForm");
    if (form) form.reset();
    adminSubscriptionEditingId = "";
    const cancel = adminView.querySelector("#adminSubscriptionCancel");
    if (cancel) cancel.hidden = true;
  }

  async function saveAdminSubscriptionRecord(input, { editingId = "", statusEl = null } = {}) {
    const profile = requireAdminAction();
    if (!profile) return null;
    try {
      const record = await pushRemoteSubscription(profile, input);
      if (editingId && editingId !== record.id) removeLocalSubscription(editingId);
      if (statusEl) statusEl.textContent = `تم حفظ الاشتراك (${record.email || record.uid || record.identifier}) ومزامنته مع Firestore.`;
      return record;
    } catch (error) {
      const localId = subscriptionDocIdFromIdentifier(input.identifier);
      const record = upsertLocalSubscription({
        ...input,
        id: localId,
        updatedAt: new Date().toISOString(),
        updatedBy: profile.email || profile.uid
      });
      if (editingId && editingId !== record.id) removeLocalSubscription(editingId);
      if (statusEl) {
        const unauthorized = /permission-denied|unauthenticated|unauthorized|غير مصرح/i.test(`${error?.code || ""} ${error?.message || ""}`);
        const reason = unauthorized ? "Firestore رفض المزامنة (غير مصرح)" : error.message;
        statusEl.textContent = `تم حفظ الاشتراك محليًا (${record.email || record.uid || record.identifier}) — ${reason}.`;
      }
      return record;
    }
  }

  async function refreshAdminSubscriptions({ silent = false } = {}) {
    const profile = requireAdminAction();
    if (!profile) return;
    const status = adminStatusElement("adminSubscriptionStatus");
    if (!silent && status) status.textContent = "جارٍ تحميل الاشتراكات من Firestore...";
    try {
      const remote = await fetchRemoteSubscriptions(profile);
      writeAdminSubscriptions(remote);
      renderAdminSubscriptionsPanel();
      if (status) status.textContent = `${remote.length} اشتراكًا محمّلًا من Firestore.`;
    } catch (error) {
      renderAdminSubscriptionsPanel();
      if (status) status.textContent = `${readAdminSubscriptions().length} اشتراكًا محفوظًا محليًا (لم تتوفر المزامنة مع Firestore: ${error.message}).`;
    }
  }

  async function refreshAdminSessionInPanel() {
    const profile = appStore.getState().profile;
    const status = adminStatusElement("adminAllowlistStatus");
    if (!profile || profile.isAnonymous || !hasFirebaseConfig()) return;
    if (status) status.textContent = "جارٍ قراءة صلاحية الأدمن من مجموعة admins في Firestore...";
    try {
      const session = await fetchAdminSession(profile);
      if (session.allowlist) cacheRemoteAllowlist(session.allowlist);
      const latest = appStore.getState().profile;
      if (latest && latest.uid === profile.uid) {
        const nextProfile = markAdminsCollectionAdmin(latest, session.isAdmin === true, session.collectionChecked === true);
        if (
          nextProfile
          && (
            nextProfile.isAdmin !== latest.isAdmin
            || nextProfile.adminSource !== latest.adminSource
            || nextProfile.adminsCollectionChecked !== latest.adminsCollectionChecked
            || nextProfile.adminsCollectionAdmin !== latest.adminsCollectionAdmin
          )
        ) {
          appStore.setProfile(nextProfile);
        }
      }
      if (status) {
        if (session.isAdmin && session.source === "admins") {
          status.textContent = "تمت قراءة صلاحية الأدمن من مجموعة admins في Firestore.";
        } else if (session.isAdmin) {
          status.textContent = "تمت المزامنة مع Firestore.";
        } else if (session.collectionChecked) {
          status.textContent = "سجل هذا البريد في مجموعة admins لا يمنح صلاحية أدمن حاليًا.";
        } else {
          status.textContent = "لا يوجد سجل لهذا البريد في مجموعة admins؛ تُعتمد القائمة المحلية والإعدادات الثابتة إن وُجدت.";
        }
      }
    } catch (error) {
      if (status) status.textContent = `تعذّرت قراءة صلاحية الأدمن من Firestore: ${error.message}`;
    }
    renderAdminIdentityCard();
    renderAdminAllowlist();
    renderAdminSessionBar();
  }

  /* ----- إدارة الأقسام والإعلانات ----- */

  function renderAdminSectionsPanel() {
    if (!isCurrentAdmin()) return;
    const sectionsBox = adminView.querySelector("#adminSectionsCheckboxes");
    const adsBox = adminView.querySelector("#adminAdViewsCheckboxes");
    if (!sectionsBox || !adsBox) return;
    const hidden = new Set(adminSectionsConfig.hiddenSections || []);
    sectionsBox.innerHTML = SECTION_VISIBILITY_OPTIONS.map((option) => {
      const profileTag = option.profile === "children" ? " · ملف الطفل" : option.profile === "adult" ? " · ملف البالغ" : "";
      return `<label class="admin-checkbox"><input type="checkbox" data-admin-section-toggle="${escapeHtml(option.view)}"${hidden.has(option.view) ? "" : " checked"}> <span>${escapeHtml(option.label)}${profileTag}</span></label>`;
    }).join("");
    const allowedAds = new Set(adminSectionsConfig.adAllowedViews || []);
    adsBox.innerHTML = AD_ELIGIBLE_VIEWS.map((view) => `<label class="admin-checkbox"><input type="checkbox" data-admin-ad-view="${escapeHtml(view)}"${allowedAds.has(view) ? " checked" : ""}> <span>${escapeHtml(view)}</span></label>`).join("");
    const adEnabled = adminView.querySelector("#adminAdEnabled");
    if (adEnabled) adEnabled.checked = Boolean(adminSectionsConfig.adEnabled);
  }

  function updateAdminRamadanDurationPreview() {
    const preview = adminView.querySelector("#adminRamadanDurationPreview");
    if (!preview) return;
    const form = adminView.querySelector("#adminRamadanForm");
    const story = String(form?.elements?.story?.value || "");
    let segments = [];
    try {
      segments = parseRamadanStory(story);
    } catch (error) {
      segments = [];
    }
    if (!segments.length) {
      preview.textContent = "المدة التقديرية: اكتب نص الحكاية ليتم احتساب المدة.";
      preview.classList.remove("is-warning");
      return;
    }
    const seconds = estimateRamadanEpisodeSeconds(segments);
    const minutes = Math.max(1, Math.round(seconds / 60));
    const words = countRamadanWords(segments.join(" "));
    const offTarget = minutes < 15 || minutes > 25;
    preview.textContent = `المدة التقديرية: ≈ ${minutes} دقيقة (${segments.length} ${segments.length === 1 ? "مقطع" : "مقاطع"} · ${words} كلمة) — الهدف ≈ 20 دقيقة${offTarget ? "؛ راجع طول النص." : "."}`;
    preview.classList.toggle("is-warning", offTarget);
  }

  function renderAdminRamadanPanel() {
    if (!isCurrentAdmin()) return;
    const bannerToggle = adminView.querySelector("#adminEidSongBannerEnabled");
    if (bannerToggle) bannerToggle.checked = adminSectionsConfig.eidSongBannerEnabled !== false;
    const seasonInput = adminView.querySelector("#adminRamadanSeasonStart");
    if (seasonInput) seasonInput.value = adminSectionsConfig.ramadanSeasonStart || RAMADAN_SEASON_START;
    const listEl = adminView.querySelector("#adminRamadanList");
    if (!listEl) return;
    ramadanEpisodes = normalizeRamadanEpisodes(ramadanEpisodes);
    if (!ramadanEpisodes.length) {
      listEl.innerHTML = `<p class="empty-state">لا توجد حكايات بعد. استخدم «إضافة حكاية جديدة» لإنشاء أول حكاية.</p>`;
      return;
    }
    listEl.innerHTML = sortRamadanEpisodesByRelease(ramadanEpisodes).map((episode) => {
      const releaseLabel = episode.releaseDay >= 1 ? `يوم النشر: ${episode.releaseDay}` : "متاحة دائمًا";
      const badges = [
        episode.hidden ? adminBadge("مخفية", "hidden") : adminBadge("ظاهرة", "published"),
        adminBadge(releaseLabel, episode.releaseDay >= 1 ? "custom" : "edited"),
        episode.childName ? adminBadge(`اسم الطفل: ${episode.childName}`, "custom") : "",
        episode.quiz ? adminBadge("سؤال ختامي", "edited") : ""
      ].filter(Boolean).join("");
      const preview = episode.summary || episode.segments[0] || "";
      return `
        <article class="catalog-item admin-content-item ramadan-admin-item${episode.hidden ? " is-hidden" : ""}">
          <span class="catalog-item-icon"><i data-lucide="${episode.hidden ? "circle-pause" : "headphones"}" aria-hidden="true"></i></span>
          <div>
            <h4>${escapeHtml(episode.title)}</h4>
            <p>${escapeHtml(episode.age)} · ${escapeHtml(episode.duration)} · ${episode.segments.length} ${episode.segments.length === 1 ? "مقطع" : "مقاطع"}${episode.releaseDay >= 1 ? ` · الليلة ${episode.releaseDay}` : ""}</p>
            <p class="ramadan-admin-preview">${escapeHtml(preview.slice(0, 180))}</p>
            <div class="admin-badges">${badges}<code class="admin-id">${escapeHtml(episode.id)}</code></div>
          </div>
          <div class="admin-user-actions">
            <button class="soft-action" type="button" data-admin-ramadan-edit="${escapeHtml(episode.id)}">تعديل</button>
            <button class="soft-action" type="button" data-admin-ramadan-toggle="${escapeHtml(episode.id)}">${episode.hidden ? "إظهار" : "إخفاء"}</button>
            <button class="text-action danger-action" type="button" data-admin-ramadan-delete="${escapeHtml(episode.id)}">حذف</button>
          </div>
        </article>`;
    }).join("");
    if (window.lucide) window.lucide.createIcons();
  }

  function fillAdminRamadanForm(episode) {
    const form = adminView.querySelector("#adminRamadanForm");
    if (!form) return;
    form.elements.title.value = episode.title || "";
    form.elements.releaseDay.value = String(episode.releaseDay || 0);
    form.elements.childName.value = episode.childName || "";
    form.elements.age.value = episode.age || "";
    form.elements.story.value = formatRamadanStory(episode.segments);
    form.elements.quizQuestion.value = episode.quiz?.prompt || "";
    form.elements.quizChoices.value = formatRamadanQuizChoices(episode.quiz);
    const summary = adminView.querySelector("#adminRamadanFormSummary");
    const submitBtn = adminView.querySelector("#adminRamadanSubmitBtn");
    const cancelBtn = adminView.querySelector("#adminRamadanCancel");
    if (summary) summary.textContent = `تعديل الحكاية: ${episode.title}`;
    if (submitBtn) submitBtn.textContent = "حفظ التعديل";
    if (cancelBtn) cancelBtn.hidden = false;
    const box = adminView.querySelector("#adminRamadanFormBox");
    if (box) box.open = true;
    updateAdminRamadanDurationPreview();
  }

  function resetAdminRamadanForm({ close = false } = {}) {
    adminRamadanEditingId = "";
    const form = adminView.querySelector("#adminRamadanForm");
    if (form) form.reset();
    const summary = adminView.querySelector("#adminRamadanFormSummary");
    const submitBtn = adminView.querySelector("#adminRamadanSubmitBtn");
    const cancelBtn = adminView.querySelector("#adminRamadanCancel");
    if (summary) summary.textContent = "إضافة حكاية جديدة";
    if (submitBtn) submitBtn.textContent = "إضافة الحكاية";
    if (cancelBtn) cancelBtn.hidden = true;
    const box = adminView.querySelector("#adminRamadanFormBox");
    if (box && close) box.open = false;
    updateAdminRamadanDurationPreview();
  }

  adminView.querySelector("#adminRamadanForm")?.addEventListener("input", (event) => {
    const target = event.target;
    if (target instanceof Element && (target.id === "adminRamadanStory" || target.name === "releaseDay")) {
      updateAdminRamadanDurationPreview();
    }
  });

  async function saveAdminRamadanEpisodes(nextList, statusEl, successMessage) {
    const profile = requireAdminAction();
    if (!profile) return false;
    ramadanEpisodes = writeRamadanEpisodes(nextList);
    refreshContentAfterAdminChange();
    if (statusEl) statusEl.textContent = `${successMessage} — تم الحفظ محليًا، جارٍ المزامنة مع Firestore...`;
    let note = "تم الحفظ محليًا.";
    try {
      await pushRemoteRamadanEpisodes(profile, ramadanEpisodes);
      note = "تم الحفظ والمزامنة مع Firestore.";
    } catch (error) {
      const unauthorized = /permission-denied|unauthenticated|unauthorized|غير مصرح/i.test(`${error?.code || ""} ${error?.message || ""}`);
      note = unauthorized
        ? "تم الحفظ محليًا؛ Firestore رفض المزامنة (غير مصرح)."
        : `تم الحفظ محليًا (تعذّرت المزامنة مع Firestore: ${error.message}).`;
    }
    if (statusEl) statusEl.textContent = `${successMessage} — ${note}`;
    return true;
  }

  function renderAllAdminPanels() {
    if (!isCurrentAdmin()) return;
    renderAdminLessonsPanel();
    renderAdminReadingsPanel();
    renderAdminRamadanPanel();
    renderAdminSectionsPanel();
    renderAdminSubscriptionsPanel();
    renderAdminIdentityCard();
    renderAdminAllowlist();
    renderAdminSessionBar();
  }

  /* ----- حالة اشتراك المستخدم في صفحة الباقات ----- */

  let packagesSubscriptionRequestId = 0;

  function renderPackagesUserStatus(subscription) {
    const banner = packagesView.querySelector("#packagesUserStatus");
    if (!banner) return;
    const profile = appStore.getState().profile;
    if (!profile) {
      banner.hidden = true;
      banner.innerHTML = "";
      return;
    }
    if (!subscription) {
      banner.className = "packages-user-status is-free";
      banner.innerHTML = `<i data-lucide="sparkles" aria-hidden="true"></i><div><strong>باقتك الحالية: الباقة المجانية</strong><span>للترقية إلى الباقة المميزة استخدم أزرار واتساب أعلاه؛ يتم التفعيل يدويًا بواسطة إدارة نبض.</span></div>`;
    } else if (isSubscriptionActive(subscription)) {
      const planLabel = subscription.plan === "premium" ? "الباقة المميزة" : "الباقة المجانية";
      const expiry = subscription.expiresAt ? ` · تنتهي في ${subscription.expiresAt}` : "";
      const note = subscription.note || "تم التفعيل يدويًا بواسطة إدارة نبض.";
      banner.className = "packages-user-status is-active";
      banner.innerHTML = `<i data-lucide="badge-check" aria-hidden="true"></i><div><strong>باقتك الحالية: ${planLabel} — مفعّلة${escapeHtml(expiry)}</strong><span>${escapeHtml(note)}</span></div>`;
    } else {
      const planLabel = subscription.plan === "premium" ? "الباقة المميزة" : "الباقة المجانية";
      const expiry = subscription.expiresAt ? ` (انتهت في ${subscription.expiresAt})` : "";
      banner.className = "packages-user-status is-inactive";
      banner.innerHTML = `<i data-lucide="circle-pause" aria-hidden="true"></i><div><strong>${planLabel} غير مفعّلة حاليًا${escapeHtml(expiry)}</strong><span>يمكنك التفعيل أو التجديد عبر أزرار واتساب أعلاه.</span></div>`;
    }
    banner.hidden = false;
    if (window.lucide) window.lucide.createIcons();
  }

  async function renderPackagesSubscriptionStatus() {
    const profile = appStore.getState().profile;
    if (!profile) {
      renderPackagesUserStatus(null);
      return;
    }
    renderPackagesUserStatus(findSubscriptionForProfile(profile));
    if (profile.isAnonymous || !hasFirebaseConfig()) return;
    const requestId = ++packagesSubscriptionRequestId;
    const remote = await fetchOwnSubscription(profile);
    if (requestId !== packagesSubscriptionRequestId) return;
    const latest = appStore.getState().profile;
    if (!latest || latest.uid !== profile.uid) return;
    if (remote) {
      upsertLocalSubscription(remote);
      renderPackagesUserStatus(remote);
    } else {
      renderPackagesUserStatus(findSubscriptionForProfile(latest));
    }
  }

  /* ----- مستمعو لوحة الإدارة ----- */

  const adminShellEl = adminView.querySelector("#adminShell");
  adminView.querySelector(".admin-tabs")?.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-admin-tab]");
    if (!tab) return;
    if (!isCurrentAdmin()) {
      showToast(ADMIN_UNAUTHORIZED_MESSAGE);
      renderAdminUnauthorizedState();
      return;
    }
    adminActiveTab = tab.dataset.adminTab;
    renderAdminPanelActiveTab();
  });

  ["adminLessonAudience", "adminLessonLanguage", "adminLessonLevel"].forEach((selectId) => {
    adminView.querySelector(`#${selectId}`)?.addEventListener("change", (event) => {
      if (!isCurrentAdmin()) return;
      if (event.target.id === "adminLessonAudience") fillAdminLessonLanguageSelect();
      if (event.target.id === "adminLessonLanguage") fillAdminLessonLevelSelect();
      renderAdminLessonsPanel();
    });
  });

  adminShellEl?.addEventListener("submit", async (event) => {
    const target = event.target;
    if (!(target instanceof HTMLFormElement)) return;
    const formId = target.getAttribute("id") || "";

    if (formId === "adminLessonAddForm") {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      const status = adminStatusElement("adminLessonStatus");
      const { audience, languageId, levelId } = getAdminLessonPlacement();
      let base = null;
      try { base = getCourseLevel(audience, languageId, levelId); } catch (error) { base = null; }
      if (!base) { if (status) status.textContent = "اختر الفئة واللغة والمستوى أولًا."; return; }
      const data = new FormData(target);
      const title = String(data.get("title") || "").trim();
      const content = String(data.get("content") || "").trim();
      if (!title || !content) { if (status) status.textContent = "أدخل عنوان الدرس ونصه."; return; }
      const overlay = normalizeContentOverlay(adminContentOverlay);
      const existingIds = new Set([
        ...base.level.lessons.map((lesson) => lesson.id),
        ...base.level.tests.map((test) => test.id),
        ...overlay.customLessons.map((lesson) => lesson.id),
        ...overlay.customTests.map((test) => test.id)
      ]);
      let id = String(data.get("id") || "").trim();
      if (id) {
        if (!/^[A-Za-z0-9_-]{2,120}$/.test(id)) { if (status) status.textContent = "المعرّف يجب أن يكون بين حرفين و120 حرفًا (حروف/أرقام/شرطة)."; return; }
        if (existingIds.has(id)) { if (status) status.textContent = "هذا المعرّف مستخدم بالفعل؛ اختر معرّفًا آخر."; return; }
      } else {
        id = generateAdminId("lesson", existingIds);
      }
      overlay.customLessons.push({ id, audience, languageId, levelId, title, content, createdAt: new Date().toISOString(), updatedBy: profile.email || profile.uid });
      target.reset();
      await persistAdminContent(overlay, status, `تمت إضافة الدرس «${title}»`);
      return;
    }

    if (formId === "adminTestAddForm") {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      const status = adminStatusElement("adminLessonStatus");
      const { audience, languageId, levelId } = getAdminLessonPlacement();
      let base = null;
      try { base = getCourseLevel(audience, languageId, levelId); } catch (error) { base = null; }
      if (!base) { if (status) status.textContent = "اختر الفئة واللغة والمستوى أولًا."; return; }
      const data = new FormData(target);
      const title = String(data.get("title") || "").trim();
      let questions = [];
      try {
        questions = parseQuestionsText(data.get("questions"));
      } catch (error) {
        if (status) status.textContent = error.message;
        return;
      }
      if (!title) { if (status) status.textContent = "أدخل عنوان الاختبار."; return; }
      const overlay = normalizeContentOverlay(adminContentOverlay);
      const existingIds = new Set([
        ...base.level.lessons.map((lesson) => lesson.id),
        ...base.level.tests.map((test) => test.id),
        ...overlay.customLessons.map((lesson) => lesson.id),
        ...overlay.customTests.map((test) => test.id)
      ]);
      let id = String(data.get("id") || "").trim();
      if (id) {
        if (!/^[A-Za-z0-9_-]{2,120}$/.test(id)) { if (status) status.textContent = "المعرّف يجب أن يكون بين حرفين و120 حرفًا (حروف/أرقام/شرطة)."; return; }
        if (existingIds.has(id)) { if (status) status.textContent = "هذا المعرّف مستخدم بالفعل؛ اختر معرّفًا آخر."; return; }
      } else {
        id = generateAdminId("test", existingIds);
      }
      overlay.customTests.push({ id, audience, languageId, levelId, title, questions, createdAt: new Date().toISOString(), updatedBy: profile.email || profile.uid });
      target.reset();
      await persistAdminContent(overlay, status, `تمت إضافة الاختبار «${title}»`);
      return;
    }

    const editLessonForm = target.closest("[data-admin-edit-lesson]");
    if (editLessonForm) {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      const status = adminStatusElement("adminLessonStatus");
      const { audience, languageId, levelId } = getAdminLessonPlacement();
      const key = editLessonForm.dataset.adminEditLesson;
      const data = new FormData(editLessonForm);
      const title = String(data.get("title") || "").trim();
      const content = String(data.get("content") || "").trim();
      if (!title || !content) { if (status) status.textContent = "أدخل عنوان الدرس ونصه."; return; }
      const overlay = normalizeContentOverlay(adminContentOverlay);
      if (editLessonForm.dataset.source === "custom") {
        const id = editLessonForm.dataset.lessonId;
        const targetLesson = overlay.customLessons.find((item) => item.id === id && item.audience === audience && item.languageId === languageId && item.levelId === levelId);
        if (!targetLesson) { if (status) status.textContent = "تعذّر العثور على الدرس المطلوب."; return; }
        targetLesson.title = title;
        targetLesson.content = content;
        targetLesson.updatedBy = profile.email || profile.uid;
      } else {
        overlay.lessonOverrides[key] = { title, content };
      }
      await persistAdminContent(overlay, status, `تم حفظ تعديل الدرس «${title}»`);
      return;
    }

    const editTestForm = target.closest("[data-admin-edit-test]");
    if (editTestForm) {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      const status = adminStatusElement("adminLessonStatus");
      const { audience, languageId, levelId } = getAdminLessonPlacement();
      const key = editTestForm.dataset.adminEditTest;
      const data = new FormData(editTestForm);
      const title = String(data.get("title") || "").trim();
      let questions = [];
      try {
        questions = parseQuestionsText(data.get("questions"));
      } catch (error) {
        if (status) status.textContent = error.message;
        return;
      }
      if (!title) { if (status) status.textContent = "أدخل عنوان الاختبار."; return; }
      const overlay = normalizeContentOverlay(adminContentOverlay);
      if (editTestForm.dataset.source === "custom") {
        const id = editTestForm.dataset.testId;
        const targetTest = overlay.customTests.find((item) => item.id === id && item.audience === audience && item.languageId === languageId && item.levelId === levelId);
        if (!targetTest) { if (status) status.textContent = "تعذّر العثور على الاختبار المطلوب."; return; }
        targetTest.title = title;
        targetTest.questions = questions;
        targetTest.updatedBy = profile.email || profile.uid;
      } else {
        overlay.testOverrides[key] = { title, questions };
      }
      await persistAdminContent(overlay, status, `تم حفظ تعديل الاختبار «${title}»`);
      return;
    }

    if (formId === "adminReadingAddForm") {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      const status = adminStatusElement("adminReadingsStatus");
      const data = new FormData(target);
      const title = String(data.get("title") || "").trim();
      const text = String(data.get("text") || "").trim();
      const languageId = String(data.get("languageId") || "").trim();
      if (!title || !text || !languages.some((language) => language.id === languageId)) {
        if (status) status.textContent = "أكمل العنوان واللغة ونص القراءة.";
        return;
      }
      const existingIds = new Set([...getAdminReadingCatalog().map((entry) => entry.id), ...getAllLibraryContent().map((item) => item.id)]);
      const customId = generateAdminId("reading", existingIds);
      const overlay = normalizeContentOverlay(adminContentOverlay);
      overlay.customReadings.push({
        id: customId,
        contentType: data.get("contentType") === "novel" ? "novel" : "story",
        title,
        languageId,
        audience: data.get("audience") === "children" ? "children" : "adults",
        ageRange: String(data.get("ageRange") || "").trim(),
        author: String(data.get("author") || "").trim(),
        cover: String(data.get("cover") || "").trim(),
        summary: String(data.get("summary") || "").trim(),
        level: String(data.get("level") || "").trim(),
        text,
        createdAt: new Date().toISOString(),
        updatedBy: profile.email || profile.uid
      });
      target.reset();
      await persistAdminContent(overlay, status, `تمت إضافة القراءة «${title}»`);
      return;
    }

    const editReadingForm = target.closest("[data-admin-reading-edit]");
    if (editReadingForm) {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      const status = adminStatusElement("adminReadingsStatus");
      const id = editReadingForm.dataset.adminReadingEdit;
      const source = editReadingForm.dataset.source;
      const entry = getAdminReadingCatalog().find((item) => item.id === id && item.source === source);
      if (!entry) { if (status) status.textContent = "تعذّر العثور على القراءة المطلوبة."; return; }
      const data = new FormData(editReadingForm);
      const overlay = normalizeContentOverlay(adminContentOverlay);
      if (source === "custom") {
        const targetReading = overlay.customReadings.find((item) => item.id === id);
        if (!targetReading) { if (status) status.textContent = "تعذّر العثور على القراءة المطلوبة."; return; }
        const title = String(data.get("title") || "").trim();
        const text = String(data.get("text") || "").trim();
        const languageId = String(data.get("languageId") || "").trim();
        if (!title || !text || !languages.some((language) => language.id === languageId)) {
          if (status) status.textContent = "أكمل العنوان واللغة ونص القراءة.";
          return;
        }
        targetReading.contentType = data.get("contentType") === "novel" ? "novel" : "story";
        targetReading.title = title;
        targetReading.languageId = languageId;
        targetReading.audience = data.get("audience") === "children" ? "children" : "adults";
        targetReading.level = String(data.get("level") || "").trim();
        targetReading.ageRange = String(data.get("ageRange") || "").trim();
        targetReading.author = String(data.get("author") || "").trim();
        targetReading.cover = String(data.get("cover") || "").trim();
        targetReading.summary = String(data.get("summary") || "").trim();
        targetReading.text = text;
        targetReading.updatedBy = profile.email || profile.uid;
      } else {
        const metadata = {
          title: String(data.get("title") || "").trim(),
          summary: String(data.get("summary") || "").trim(),
          author: String(data.get("author") || "").trim(),
          level: String(data.get("level") || "").trim(),
          cover: String(data.get("cover") || "").trim()
        };
        if (Object.values(metadata).some(Boolean)) overlay.readingOverrides[id] = metadata;
        else delete overlay.readingOverrides[id];
      }
      await persistAdminContent(overlay, status, `تم حفظ تعديل القراءة «${entry.title}»`);
      return;
    }

    if (formId === "adminRamadanForm") {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      const status = adminStatusElement("adminRamadanStatus");
      const data = new FormData(target);
      const title = String(data.get("title") || "").trim();
      const childName = String(data.get("childName") || "").trim();
      const age = String(data.get("age") || "").trim();
      const releaseRaw = String(data.get("releaseDay") ?? "").trim();
      const releaseDay = releaseRaw === "" ? 0 : Number(releaseRaw);
      if (!title || !age) {
        if (status) status.textContent = "أكمل عنوان الحكاية والفئة العمرية.";
        return;
      }
      if (childName.length > 80) {
        if (status) status.textContent = "اسم الطفل أطول من 80 حرفًا.";
        return;
      }
      if (!Number.isInteger(releaseDay) || releaseDay < 0 || releaseDay > RAMADAN_SEASON_DAYS) {
        if (status) status.textContent = `يوم النشر يجب أن يكون رقمًا صحيحًا من 0 إلى ${RAMADAN_SEASON_DAYS} (0 تعني متاحة فورًا).`;
        return;
      }
      let segments = [];
      let quiz = null;
      try {
        segments = parseRamadanStory(String(data.get("story") || ""));
        quiz = parseRamadanQuiz({
          question: String(data.get("quizQuestion") || ""),
          choicesText: String(data.get("quizChoices") || "")
        });
      } catch (error) {
        if (status) status.textContent = error.message;
        return;
      }
      const list = normalizeRamadanEpisodes(ramadanEpisodes);
      if (releaseDay >= 1) {
        const conflict = list.find((item) => item.releaseDay === releaseDay && item.id !== adminRamadanEditingId);
        if (conflict) {
          if (status) status.textContent = `يوم النشر ${releaseDay} مستخدم بالفعل في حكاية «${conflict.title}». اختر يومًا آخر أو عدّل الحكاية الموجودة.`;
          return;
        }
      }
      const now = new Date().toISOString();
      const updatedBy = profile.email || profile.uid;
      let record = null;
      let successMessage = "";
      if (adminRamadanEditingId) {
        const index = list.findIndex((item) => item.id === adminRamadanEditingId);
        if (index < 0) {
          if (status) status.textContent = "لم يُعثر على الحكاية المطلوبة.";
          resetAdminRamadanForm({ close: true });
          renderAdminRamadanPanel();
          return;
        }
        record = normalizeRamadanEpisode({ ...list[index], title, childName, age, releaseDay, segments, quiz, updatedAt: now, updatedBy });
        if (!record) {
          if (status) status.textContent = "بيانات الحكاية غير صالحة.";
          return;
        }
        list[index] = record;
        successMessage = `تم حفظ تعديل الحكاية «${record.title}»`;
      } else {
        const id = generateAdminId("ramadan", new Set(list.map((item) => item.id)));
        record = normalizeRamadanEpisode({ id, title, childName, age, releaseDay, segments, quiz, updatedAt: now, updatedBy });
        if (!record) {
          if (status) status.textContent = "بيانات الحكاية غير صالحة.";
          return;
        }
        list.unshift(record);
        successMessage = `تمت إضافة الحكاية «${record.title}»`;
      }
      const saved = await saveAdminRamadanEpisodes(list, status, successMessage);
      if (!saved) return;
      resetAdminRamadanForm({ close: true });
      renderAdminRamadanPanel();
      return;
    }

    if (formId === "adminRamadanBannerForm") {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      const status = adminStatusElement("adminRamadanBannerStatus");
      const toggle = target.querySelector("#adminEidSongBannerEnabled");
      const enabled = toggle ? toggle.checked : adminSectionsConfig.eidSongBannerEnabled !== false;
      const seasonField = target.querySelector("#adminRamadanSeasonStart");
      const rawSeasonStart = seasonField ? seasonField.value : adminSectionsConfig.ramadanSeasonStart;
      const seasonStart = normalizeRamadanSeasonStart(rawSeasonStart);
      if (!seasonStart) {
        if (status) status.textContent = "تاريخ بداية رمضان غير صالح. اختر تاريخًا صحيحًا.";
        return;
      }
      const nextConfig = await applyAdminSectionsConfig({ ...adminSectionsConfig, eidSongBannerEnabled: enabled, ramadanSeasonStart: seasonStart });
      renderAdminRamadanPanel();
      renderAdminSectionsPanel();
      let note = "تم الحفظ محليًا.";
      try {
        await pushRemoteAdminSections(profile, nextConfig);
        note = "تم الحفظ والمزامنة مع Firestore.";
      } catch (error) {
        const unauthorized = /permission-denied|unauthenticated|unauthorized|غير مصرح/i.test(`${error?.code || ""} ${error?.message || ""}`);
        note = unauthorized
          ? "تم الحفظ محليًا؛ Firestore رفض المزامنة (غير مصرح)."
          : `تم الحفظ محليًا (تعذّرت المزامنة مع Firestore: ${error.message}).`;
      }
      if (status) status.textContent = `تم حفظ إعدادات موسم رمضان (البداية: ${seasonStart}) و${enabled ? "إظهار" : "إخفاء"} بانر أغنية العيد — ${note}`;
      return;
    }

    if (formId === "adminSubscriptionForm") {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      const status = adminStatusElement("adminSubscriptionStatus");
      const data = new FormData(target);
      const identifier = normalizeSubscriptionIdentifier(data.get("identifier"));
      const emailValid = ADMIN_EMAIL_INPUT_PATTERN.test(identifier) && identifier.length <= 254;
      const uidValid = ADMIN_UID_INPUT_PATTERN.test(identifier);
      if (!identifier || (!emailValid && !uidValid)) {
        if (status) status.textContent = "أدخل بريدًا إلكترونيًا صحيحًا أو معرّف UID صالحًا (6 أحرف على الأقل).";
        return;
      }
      const expiresAt = String(data.get("expiresAt") || "").trim();
      if (expiresAt && !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) {
        if (status) status.textContent = "تاريخ الانتهاء غير صالح.";
        return;
      }
      const input = {
        identifier,
        plan: data.get("plan") === "free" ? "free" : "premium",
        status: data.get("status") === "inactive" ? "inactive" : "active",
        expiresAt,
        note: String(data.get("note") || "").trim()
      };
      const record = await saveAdminSubscriptionRecord(input, { editingId: adminSubscriptionEditingId, statusEl: status });
      if (record) {
        resetAdminSubscriptionForm();
        renderAdminSubscriptionsPanel();
      }
      return;
    }

    if (formId === "adminSectionsForm") {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      const status = adminStatusElement("adminSectionsStatus");
      const hiddenSections = [];
      target.querySelectorAll("[data-admin-section-toggle]").forEach((input) => {
        if (!input.checked) hiddenSections.push(input.dataset.adminSectionToggle);
      });
      const adAllowedViews = [];
      target.querySelectorAll("[data-admin-ad-view]").forEach((input) => {
        if (input.checked) adAllowedViews.push(input.dataset.adminAdView);
      });
      const adEnabled = Boolean(target.querySelector("#adminAdEnabled")?.checked);
      const eidSongBannerEnabled = adminSectionsConfig.eidSongBannerEnabled !== false;
      const ramadanSeasonStart = adminSectionsConfig.ramadanSeasonStart || RAMADAN_SEASON_START;
      const nextConfig = await applyAdminSectionsConfig({ hiddenSections, adEnabled, adAllowedViews, eidSongBannerEnabled, ramadanSeasonStart });
      renderAdminSectionsPanel();
      let note = "تم الحفظ محليًا.";
      try {
        await pushRemoteAdminSections(profile, nextConfig);
        note = "تم الحفظ والمزامنة مع Firestore.";
      } catch (error) {
        const unauthorized = /permission-denied|unauthenticated|unauthorized|غير مصرح/i.test(`${error?.code || ""} ${error?.message || ""}`);
        note = unauthorized
          ? "تم الحفظ محليًا؛ Firestore رفض المزامنة (غير مصرح)."
          : `تم الحفظ محليًا (تعذّرت المزامنة مع Firestore: ${error.message}).`;
      }
      if (status) status.textContent = `تم حفظ إعدادات الأقسام والإعلانات — ${note}`;
      return;
    }

    if (formId === "adminAllowlistForm") {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      const status = adminStatusElement("adminAllowlistStatus");
      const data = new FormData(target);
      const email = normalizeAdminEmail(data.get("email"));
      const uid = normalizeAdminUid(data.get("uid"));
      if (!email && !uid) { if (status) status.textContent = "أدخل بريدًا إلكترونيًا أو معرّف مستخدم."; return; }
      if (email && (!ADMIN_EMAIL_INPUT_PATTERN.test(email) || email.length > 254)) { if (status) status.textContent = "صيغة البريد الإلكتروني غير صحيحة."; return; }
      if (uid && !ADMIN_UID_INPUT_PATTERN.test(uid)) { if (status) status.textContent = "معرّف المستخدم يجب أن يكون بين 6 و128 حرفًا (حروف/أرقام/شرطة سفلية)."; return; }
      const stored = readStoredAdminAllowlist();
      const nextEmails = [...new Set([...(stored.emails || []), ...(email ? [email] : [])])];
      const nextUids = [...new Set([...(stored.uids || []), ...(uid ? [uid] : [])])];
      if (nextEmails.length > 100 || nextUids.length > 100) { if (status) status.textContent = "الحد الأقصى 100 بريد و100 معرّف في قائمة الأدمن."; return; }
      target.reset();
      await applyAllowlistChange({ emails: nextEmails, uids: nextUids }, status, email ? `تمت إضافة البريد ${email}` : `تمت إضافة المعرّف ${uid}`);
      return;
    }
  });

  adminShellEl?.addEventListener("click", async (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (target.closest("#adminOpenNovelManager")) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      renderNovelManager();
      showView("إدارة المكتبة", "لوحة الإدارة");
      return;
    }

    if (target.closest("#reloadAdminSubscriptions")) {
      event.preventDefault();
      void refreshAdminSubscriptions();
      return;
    }

    if (target.closest("#reloadAdminSettings")) {
      event.preventDefault();
      void refreshAdminSessionInPanel();
      return;
    }

    if (target.closest("#adminSubscriptionCancel")) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      resetAdminSubscriptionForm();
      const status = adminStatusElement("adminSubscriptionStatus");
      if (status) status.textContent = "تم إلغاء وضع التعديل.";
      return;
    }

    if (target.closest("#adminRamadanNewBtn")) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      resetAdminRamadanForm();
      const box = adminView.querySelector("#adminRamadanFormBox");
      if (box) box.open = true;
      const status = adminStatusElement("adminRamadanStatus");
      if (status) status.textContent = "املأ بيانات الحكاية الجديدة ثم اضغط «إضافة الحكاية».";
      adminView.querySelector("#adminRamadanForm")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (target.closest("#adminRamadanCancel")) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      resetAdminRamadanForm({ close: true });
      const status = adminStatusElement("adminRamadanStatus");
      if (status) status.textContent = "تم إلغاء وضع التعديل.";
      return;
    }

    const ramadanEditBtn = target.closest("[data-admin-ramadan-edit]");
    if (ramadanEditBtn) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      const status = adminStatusElement("adminRamadanStatus");
      const episode = normalizeRamadanEpisodes(ramadanEpisodes).find((item) => item.id === ramadanEditBtn.dataset.adminRamadanEdit);
      if (!episode) {
        if (status) status.textContent = "لم يُعثر على الحكاية المطلوبة.";
        renderAdminRamadanPanel();
        return;
      }
      adminRamadanEditingId = episode.id;
      fillAdminRamadanForm(episode);
      if (status) status.textContent = "عدّل بيانات الحكاية ثم اضغط «حفظ التعديل».";
      adminView.querySelector("#adminRamadanFormBox")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const ramadanToggleBtn = target.closest("[data-admin-ramadan-toggle]");
    if (ramadanToggleBtn) {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      const status = adminStatusElement("adminRamadanStatus");
      const list = normalizeRamadanEpisodes(ramadanEpisodes);
      const index = list.findIndex((item) => item.id === ramadanToggleBtn.dataset.adminRamadanToggle);
      if (index < 0) {
        if (status) status.textContent = "لم يُعثر على الحكاية المطلوبة.";
        renderAdminRamadanPanel();
        return;
      }
      const previous = list[index];
      const record = normalizeRamadanEpisode({
        ...previous,
        hidden: !previous.hidden,
        updatedAt: new Date().toISOString(),
        updatedBy: profile.email || profile.uid
      });
      if (!record) {
        if (status) status.textContent = "بيانات الحكاية غير صالحة.";
        return;
      }
      list[index] = record;
      if (adminRamadanEditingId === record.id) fillAdminRamadanForm(record);
      await saveAdminRamadanEpisodes(list, status, `تم ${record.hidden ? "إخفاء" : "إظهار"} الحكاية «${record.title}»`);
      return;
    }

    const ramadanDeleteBtn = target.closest("[data-admin-ramadan-delete]");
    if (ramadanDeleteBtn) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      const status = adminStatusElement("adminRamadanStatus");
      const list = normalizeRamadanEpisodes(ramadanEpisodes);
      const episode = list.find((item) => item.id === ramadanDeleteBtn.dataset.adminRamadanDelete);
      if (!episode) {
        if (status) status.textContent = "لم يُعثر على الحكاية المطلوبة.";
        renderAdminRamadanPanel();
        return;
      }
      if (!window.confirm(`حذف الحكاية «${episode.title}» نهائيًا؟`)) return;
      if (adminRamadanEditingId === episode.id) resetAdminRamadanForm({ close: true });
      const next = list.filter((item) => item.id !== episode.id);
      await saveAdminRamadanEpisodes(next, status, `تم حذف الحكاية «${episode.title}»`);
      return;
    }

    const resetContentBtn = target.closest("#adminResetLocalContent");
    if (resetContentBtn) {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      if (!window.confirm("سيتم مسح كل تخصيصات المحتوى المحلية (الدروس والقراءات المضافة والتعديلات) على هذا الجهاز. هل تريد المتابعة؟")) return;
      const status = adminStatusElement("adminAllowlistStatus");
      clearAdminContent();
      adminContentOverlay = readAdminContent();
      refreshContentAfterAdminChange();
      let note = "تم المسح محليًا.";
      try {
        await pushRemoteAdminContent(profile, adminContentOverlay);
        note = "تم المسح ومزامنة الحالة الفارغة مع Firestore.";
      } catch (error) {
        note = `تم المسح محليًا (تعذّرت المزامنة مع Firestore: ${error.message}).`;
      }
      if (status) status.textContent = `تم مسح تخصيصات المحتوى المحلية — ${note}`;
      return;
    }

    const removeEmailBtn = target.closest("[data-admin-remove-email]");
    if (removeEmailBtn) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      const email = removeEmailBtn.dataset.adminRemoveEmail;
      const stored = readStoredAdminAllowlist();
      await applyAllowlistChange({ emails: (stored.emails || []).filter((item) => item !== email), uids: stored.uids || [] }, adminStatusElement("adminAllowlistStatus"), `تمت إزالة البريد ${email}`);
      return;
    }

    const removeUidBtn = target.closest("[data-admin-remove-uid]");
    if (removeUidBtn) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      const uid = removeUidBtn.dataset.adminRemoveUid;
      const stored = readStoredAdminAllowlist();
      await applyAllowlistChange({ emails: stored.emails || [], uids: (stored.uids || []).filter((item) => item !== uid) }, adminStatusElement("adminAllowlistStatus"), `تمت إزالة المعرّف ${uid}`);
      return;
    }

    const subActionBtn = target.closest("[data-admin-sub-action]");
    if (subActionBtn) {
      event.preventDefault();
      const profile = requireAdminAction();
      if (!profile) return;
      const action = subActionBtn.dataset.adminSubAction;
      const id = subActionBtn.dataset.subId;
      const status = adminStatusElement("adminSubscriptionStatus");
      const record = readAdminSubscriptions().find((item) => item.id === id);
      if (!record) {
        if (status) status.textContent = "لم يُعثر على الاشتراك المطلوب.";
        renderAdminSubscriptionsPanel();
        return;
      }
      if (action === "edit") {
        adminSubscriptionEditingId = record.id;
        fillAdminSubscriptionForm(record);
        if (status) status.textContent = "عدّل بيانات الاشتراك ثم اضغط «حفظ الاشتراك».";
        adminView.querySelector("#adminSubscriptionForm")?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (action === "delete") {
        if (!window.confirm(`حذف اشتراك ${record.email || record.uid || record.identifier}؟`)) return;
        try {
          await removeRemoteSubscription(profile, record.id);
        } catch (error) {
          removeLocalSubscription(record.id);
        }
        if (adminSubscriptionEditingId === record.id) resetAdminSubscriptionForm();
        renderAdminSubscriptionsPanel();
        if (status) status.textContent = "تم حذف الاشتراك.";
        return;
      }
      if (action === "activate" || action === "deactivate") {
        const input = {
          identifier: record.identifier || record.email || record.uid,
          plan: record.plan === "free" ? "free" : "premium",
          status: action === "activate" ? "active" : "inactive",
          expiresAt: record.expiresAt || "",
          note: record.note || ""
        };
        const saved = await saveAdminSubscriptionRecord(input, { editingId: record.id, statusEl: status });
        if (saved) renderAdminSubscriptionsPanel();
      }
      return;
    }

    const toggleLessonBtn = target.closest("[data-admin-toggle-lesson]");
    if (toggleLessonBtn) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      const key = toggleLessonBtn.dataset.adminToggleLesson;
      const overlay = normalizeContentOverlay(adminContentOverlay);
      const set = new Set(overlay.hiddenLessons);
      const hideNow = !set.has(key);
      if (hideNow) set.add(key); else set.delete(key);
      overlay.hiddenLessons = [...set];
      await persistAdminContent(overlay, adminStatusElement("adminLessonStatus"), hideNow ? "تم إخفاء الدرس" : "تم إظهار الدرس");
      return;
    }

    const resetLessonBtn = target.closest("[data-admin-reset-lesson]");
    if (resetLessonBtn) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      const key = resetLessonBtn.dataset.adminResetLesson;
      const overlay = normalizeContentOverlay(adminContentOverlay);
      delete overlay.lessonOverrides[key];
      await persistAdminContent(overlay, adminStatusElement("adminLessonStatus"), "تمت استعادة الدرس الأصلي");
      return;
    }

    const deleteLessonBtn = target.closest("[data-admin-delete-lesson]");
    if (deleteLessonBtn) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      const id = deleteLessonBtn.dataset.adminDeleteLesson;
      if (!window.confirm("حذف هذا الدرس المضاف؟")) return;
      const { audience, languageId, levelId } = getAdminLessonPlacement();
      const overlay = normalizeContentOverlay(adminContentOverlay);
      overlay.customLessons = overlay.customLessons.filter((item) => !(item.id === id && item.audience === audience && item.languageId === languageId && item.levelId === levelId));
      overlay.hiddenLessons = overlay.hiddenLessons.filter((key) => key !== lessonOverrideKey(audience, languageId, levelId, id));
      await persistAdminContent(overlay, adminStatusElement("adminLessonStatus"), "تم حذف الدرس");
      return;
    }

    const toggleTestBtn = target.closest("[data-admin-toggle-test]");
    if (toggleTestBtn) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      const key = toggleTestBtn.dataset.adminToggleTest;
      const overlay = normalizeContentOverlay(adminContentOverlay);
      const set = new Set(overlay.hiddenTests);
      const hideNow = !set.has(key);
      if (hideNow) set.add(key); else set.delete(key);
      overlay.hiddenTests = [...set];
      await persistAdminContent(overlay, adminStatusElement("adminLessonStatus"), hideNow ? "تم إخفاء الاختبار" : "تم إظهار الاختبار");
      return;
    }

    const resetTestBtn = target.closest("[data-admin-reset-test]");
    if (resetTestBtn) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      const key = resetTestBtn.dataset.adminResetTest;
      const overlay = normalizeContentOverlay(adminContentOverlay);
      delete overlay.testOverrides[key];
      await persistAdminContent(overlay, adminStatusElement("adminLessonStatus"), "تمت استعادة الاختبار الأصلي");
      return;
    }

    const deleteTestBtn = target.closest("[data-admin-delete-test]");
    if (deleteTestBtn) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      const id = deleteTestBtn.dataset.adminDeleteTest;
      if (!window.confirm("حذف هذا الاختبار المضاف؟")) return;
      const { audience, languageId, levelId } = getAdminLessonPlacement();
      const overlay = normalizeContentOverlay(adminContentOverlay);
      overlay.customTests = overlay.customTests.filter((item) => !(item.id === id && item.audience === audience && item.languageId === languageId && item.levelId === levelId));
      overlay.hiddenTests = overlay.hiddenTests.filter((key) => key !== testOverrideKey(audience, languageId, levelId, id));
      await persistAdminContent(overlay, adminStatusElement("adminLessonStatus"), "تم حذف الاختبار");
      return;
    }

    const toggleReadingBtn = target.closest("[data-admin-toggle-reading]");
    if (toggleReadingBtn) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      const id = toggleReadingBtn.dataset.adminToggleReading;
      const overlay = normalizeContentOverlay(adminContentOverlay);
      const set = new Set(overlay.hiddenReadings);
      const hideNow = !set.has(id);
      if (hideNow) set.add(id); else set.delete(id);
      overlay.hiddenReadings = [...set];
      await persistAdminContent(overlay, adminStatusElement("adminReadingsStatus"), hideNow ? "تم إخفاء القراءة" : "تم إظهار القراءة");
      return;
    }

    const deleteReadingBtn = target.closest("[data-admin-delete-reading]");
    if (deleteReadingBtn) {
      event.preventDefault();
      if (!requireAdminAction()) return;
      const id = deleteReadingBtn.dataset.adminDeleteReading;
      if (!window.confirm("حذف هذه القراءة المضافة؟")) return;
      const overlay = normalizeContentOverlay(adminContentOverlay);
      overlay.customReadings = overlay.customReadings.filter((item) => item.id !== id);
      overlay.hiddenReadings = overlay.hiddenReadings.filter((item) => item !== id);
      delete overlay.readingOverrides[id];
      await persistAdminContent(overlay, adminStatusElement("adminReadingsStatus"), "تم حذف القراءة");
    }
  });

  function openAdminPanel() {
    if (!isCurrentAdmin()) {
      renderAdminUnauthorizedState();
      return;
    }
    if (isProtectedViewLocked("لوحة الإدارة")) return;
    renderAdminShellState();
    renderAdminPanelActiveTab();
  }

  function renderAdminPanelActiveTab() {
    if (!isCurrentAdmin()) {
      renderAdminUnauthorizedState();
      return;
    }
    renderAdminShellState();
    adminView.querySelectorAll("[data-admin-tab]").forEach((tab) => {
      const active = tab.dataset.adminTab === adminActiveTab;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    adminView.querySelectorAll("[data-admin-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.adminPanel !== adminActiveTab;
    });
    if (adminActiveTab === "users") {
      void loadAdminUsers(true);
    } else if (adminActiveTab === "lessons") {
      renderAdminLessonsPanel();
    } else if (adminActiveTab === "readings") {
      renderAdminReadingsPanel();
    } else if (adminActiveTab === "ramadan") {
      renderAdminRamadanPanel();
    } else if (adminActiveTab === "subscriptions") {
      renderAdminSubscriptionsPanel();
      void refreshAdminSubscriptions({ silent: true });
    } else if (adminActiveTab === "sections") {
      renderAdminSectionsPanel();
    } else if (adminActiveTab === "settings") {
      renderAdminIdentityCard();
      renderAdminAllowlist();
    }
  }

  async function applyAdminSectionsConfig(nextConfig, { persist = true } = {}) {
    const normalized = normalizeSectionsConfig(nextConfig);
    adminSectionsConfig = persist ? writeAdminSections(normalized) : normalized;
    applySectionVisibility();
    updateAdSlot();
    syncRamadanEidBannerVisibility();
    renderRamadan();
    const activeView = appStore.getState().activeView;
    if (isSectionHidden(activeView)) {
      showToast("تم إخفاء القسم الحالي؛ تم الرجوع إلى الرئيسية.");
      showView("الرئيسية", "الرئيسية");
    }
    return normalized;
  }

  async function persistAdminContent(overlay, statusEl, successMessage) {
    const profile = requireAdminAction();
    if (!profile) return false;
    adminContentOverlay = writeAdminContent(overlay);
    refreshContentAfterAdminChange();
    let note = "تم الحفظ محليًا.";
    try {
      await pushRemoteAdminContent(profile, adminContentOverlay);
      note = "تم الحفظ والمزامنة مع Firestore.";
    } catch (error) {
      const unauthorized = /permission-denied|unauthenticated|unauthorized|غير مصرح/i.test(`${error?.code || ""} ${error?.message || ""}`);
      note = unauthorized
        ? "تم الحفظ محليًا؛ Firestore رفض المزامنة (غير مصرح)."
        : `تم الحفظ محليًا (تعذّرت المزامنة مع Firestore: ${error.message}).`;
    }
    if (statusEl) statusEl.textContent = `${successMessage} — ${note}`;
    return true;
  }

  function refreshContentAfterAdminChange() {
    renderKidsLessons();
    renderAdultCourses();
    renderStories();
    renderLibrary();
    renderTales();
    renderTests();
    renderMyCourses();
    renderDailyLife();
    renderRamadan();
    renderHome();
    if (isCurrentAdmin()) renderAllAdminPanels();
    renderNovelManager();
    const state = appStore.getState();
    if (state.activeView === "تفاصيل المستوى" && state.currentLevel?.audience) {
      try {
        const { audience, languageId, levelId } = state.currentLevel;
        if (getCourseLevel(audience, languageId, levelId)) {
          // إعادة رسم تفاصيل المستوى المفتوح حاليًا بعد تغيير المحتوى.
          const snapshot = { ...state.currentLevel };
          renderLevelDetails(audience, languageId, levelId);
          appStore.setCurrentLevel(snapshot);
        }
      } catch (error) {
        // نتجاهل إعادة الرسم إذا لم يعد المستوى متاحًا.
      }
    }
    if (window.lucide) window.lucide.createIcons();
  }

  async function loadRemoteSiteSettings() {
    if (!hasFirebaseConfig()) return;
    try {
      const remote = await loadRemoteAdminSettings();
      let changed = false;
      if (remote.content) {
        adminContentOverlay = writeAdminContent(remote.content);
        changed = true;
      }
      if (remote.sections) {
        adminSectionsConfig = writeAdminSections(remote.sections);
        changed = true;
      }
      if (Array.isArray(remote.ramadan)) {
        ramadanEpisodes = writeRamadanEpisodes(remote.ramadan);
        changed = true;
      }
      if (!changed) return;
      applySectionVisibility();
      updateAdSlot();
      refreshContentAfterAdminChange();
      if (isSectionHidden(appStore.getState().activeView)) {
        showView("الرئيسية", "الرئيسية");
      }
    } catch (error) {
      // العمل دون اتصال أو قبل نشر قواعد siteSettings: نكتفي بالإعدادات المحلية.
    }
  }

  /* ----- إدارة الدروس والاختبارات في لوحة الإدارة ----- */

  function parseQuestionsText(text) {
    const lines = String(text || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (!lines.length) throw new Error("أضف سؤالًا واحدًا على الأقل.");
    return lines.map((line, index) => {
      const parts = line.split("|").map((part) => part.trim()).filter(Boolean);
      if (parts.length < 3) {
        throw new Error(`السؤال ${index + 1}: الصيغة الصحيحة هي «نص السؤال | خيار | *خيار صحيح | خيار آخر».`);
      }
      const prompt = parts[0];
      const choices = [];
      let answerIndex = -1;
      parts.slice(1).forEach((part) => {
        const isCorrect = part.startsWith("*");
        const choice = part.replace(/^\*+/, "").trim();
        if (!choice) throw new Error(`السؤال ${index + 1}: يوجد خيار فارغ.`);
        if (isCorrect) {
          if (answerIndex !== -1) throw new Error(`السؤال ${index + 1}: ضع نجمة (*) قبل خيار صحيح واحد فقط.`);
          answerIndex = choices.length;
        }
        choices.push(choice);
      });
      if (choices.length < 2) throw new Error(`السؤال ${index + 1}: أضف خيارين على الأقل.`);
      if (answerIndex === -1) throw new Error(`السؤال ${index + 1}: ضع نجمة (*) قبل الخيار الصحيح.`);
      return { prompt, choices, answerIndex };
    });
  }

  function serializeQuestionsText(questions) {
    return (questions || [])
      .map((question) => [question.prompt, ...question.choices.map((choice, index) => index === question.answerIndex ? `*${choice}` : choice)].join(" | "))
      .join("\n");
  }

  function getAdminLessonCourses(audience) {
    return audience === "children" ? childrenCourses : adultCourses;
  }

  function fillAdminLessonLevelSelect() {
    const audience = adminView.querySelector("#adminLessonAudience")?.value === "children" ? "children" : "adults";
    const languageId = adminView.querySelector("#adminLessonLanguage")?.value;
    const courses = getAdminLessonCourses(audience);
    const course = courses.find((item) => item.languageId === languageId) || courses[0];
    const levelSelect = adminView.querySelector("#adminLessonLevel");
    if (!levelSelect) return;
    const previous = levelSelect.value;
    const levels = course?.levels || [];
    levelSelect.innerHTML = levels.map((level) => `<option value="${escapeHtml(level.id)}">${escapeHtml(level.label)}</option>`).join("");
    if (levels.some((level) => level.id === previous)) levelSelect.value = previous;
  }

  function fillAdminLessonLanguageSelect() {
    const audience = adminView.querySelector("#adminLessonAudience")?.value === "children" ? "children" : "adults";
    const courses = getAdminLessonCourses(audience);
    const languageSelect = adminView.querySelector("#adminLessonLanguage");
    const previous = languageSelect?.value;
    if (languageSelect) {
      languageSelect.innerHTML = courses.map((course) => `<option value="${escapeHtml(course.languageId)}">${escapeHtml(course.language)}</option>`).join("");
      if (courses.some((course) => course.languageId === previous)) languageSelect.value = previous;
    }
    fillAdminLessonLevelSelect();
  }

  function ensureAdminLessonSelects() {
    const languageSelect = adminView.querySelector("#adminLessonLanguage");
    const levelSelect = adminView.querySelector("#adminLessonLevel");
    if (languageSelect && levelSelect && (!languageSelect.options.length || !levelSelect.options.length)) {
      fillAdminLessonLanguageSelect();
    }
  }

  function getAdminLessonPlacement() {
    return {
      audience: adminView.querySelector("#adminLessonAudience")?.value === "children" ? "children" : "adults",
      languageId: adminView.querySelector("#adminLessonLanguage")?.value || "",
      levelId: adminView.querySelector("#adminLessonLevel")?.value || ""
    };
  }

  function renderAdminLessonsPanel() {
    if (!isCurrentAdmin()) return;
    ensureAdminLessonSelects();
    const listEl = adminView.querySelector("#adminLessonList");
    const testListEl = adminView.querySelector("#adminTestList");
    if (!listEl || !testListEl) return;
    const { audience, languageId, levelId } = getAdminLessonPlacement();
    let base = null;
    try {
      base = getCourseLevel(audience, languageId, levelId);
    } catch (error) {
      base = null;
    }
    if (!base) {
      listEl.innerHTML = `<p class="empty-state">لا توجد مستويات متاحة لهذه اللغة.</p>`;
      testListEl.innerHTML = `<p class="empty-state">لا توجد اختبارات متاحة.</p>`;
      return;
    }
    const baseLevel = base.level;
    const overlay = adminContentOverlay;
    const hiddenLessons = new Set(overlay.hiddenLessons || []);
    const hiddenTests = new Set(overlay.hiddenTests || []);

    const baseLessonRows = baseLevel.lessons.map((lesson) => {
      const key = lessonOverrideKey(audience, languageId, levelId, lesson.id);
      const hidden = hiddenLessons.has(key);
      const override = overlay.lessonOverrides?.[key];
      const display = override ? { ...lesson, title: override.title, content: override.content } : lesson;
      const badges = [
        adminBadge("أساسي", "base"),
        override ? adminBadge("معدّل", "edited") : "",
        hidden ? adminBadge("مخفي", "hidden") : ""
      ].filter(Boolean).join("");
      return `
        <article class="catalog-item admin-content-item${hidden ? " is-hidden" : ""}">
          <span class="catalog-item-icon"><i data-lucide="${hidden ? "eye-off" : "book-open"}"></i></span>
          <div>
            <h4>${escapeHtml(display.title)}</h4>
            <p>${escapeHtml(display.content.slice(0, 150))}</p>
            <div class="admin-badges">${badges}<code class="admin-id">${escapeHtml(lesson.id)}</code></div>
            <details class="admin-edit-box">
              <summary>تعديل الدرس</summary>
              <form class="admin-form" data-admin-edit-lesson="${escapeHtml(key)}" data-source="base" data-lesson-id="${escapeHtml(lesson.id)}">
                <label>العنوان<input name="title" value="${escapeHtml(display.title)}" maxlength="300" required></label>
                <label>النص<textarea name="content" rows="4" maxlength="20000" required>${escapeHtml(display.content)}</textarea></label>
                <button class="soft-action" type="submit">حفظ التعديل</button>
              </form>
            </details>
          </div>
          <div class="admin-user-actions">
            <button class="soft-action" type="button" data-admin-toggle-lesson="${escapeHtml(key)}">${hidden ? "إظهار" : "إخفاء"}</button>
            ${override ? `<button class="text-action" type="button" data-admin-reset-lesson="${escapeHtml(key)}">استعادة الأصل</button>` : ""}
          </div>
        </article>`;
    });

    const customLessonRows = (overlay.customLessons || [])
      .filter((lesson) => lesson.audience === audience && lesson.languageId === languageId && lesson.levelId === levelId)
      .map((lesson) => {
        const key = lessonOverrideKey(audience, languageId, levelId, lesson.id);
        const hidden = hiddenLessons.has(key);
        const badges = [
          adminBadge("مضاف", "custom"),
          hidden ? adminBadge("مخفي", "hidden") : ""
        ].filter(Boolean).join("");
        return `
          <article class="catalog-item admin-content-item${hidden ? " is-hidden" : ""}">
            <span class="catalog-item-icon"><i data-lucide="${hidden ? "eye-off" : "plus-circle"}"></i></span>
            <div>
              <h4>${escapeHtml(lesson.title)}</h4>
              <p>${escapeHtml(lesson.content.slice(0, 150))}</p>
              <div class="admin-badges">${badges}<code class="admin-id">${escapeHtml(lesson.id)}</code></div>
              <details class="admin-edit-box">
                <summary>تعديل الدرس</summary>
                <form class="admin-form" data-admin-edit-lesson="${escapeHtml(key)}" data-source="custom" data-lesson-id="${escapeHtml(lesson.id)}">
                  <label>العنوان<input name="title" value="${escapeHtml(lesson.title)}" maxlength="300" required></label>
                  <label>النص<textarea name="content" rows="4" maxlength="20000" required>${escapeHtml(lesson.content)}</textarea></label>
                  <button class="soft-action" type="submit">حفظ التعديل</button>
                </form>
              </details>
            </div>
            <div class="admin-user-actions">
              <button class="soft-action" type="button" data-admin-toggle-lesson="${escapeHtml(key)}">${hidden ? "إظهار" : "إخفاء"}</button>
              <button class="text-action danger-action" type="button" data-admin-delete-lesson="${escapeHtml(lesson.id)}">حذف</button>
            </div>
          </article>`;
      });

    listEl.innerHTML = [...baseLessonRows, ...customLessonRows].join("") || `<p class="empty-state">لا توجد دروس في هذا المستوى بعد. أضف درسًا جديدًا من النموذج أدناه.</p>`;

    const baseTestRows = baseLevel.tests.map((test) => {
      const key = testOverrideKey(audience, languageId, levelId, test.id);
      const hidden = hiddenTests.has(key);
      const override = overlay.testOverrides?.[key];
      const display = override ? { ...test, title: override.title, questions: override.questions } : test;
      const badges = [
        adminBadge("أساسي", "base"),
        override ? adminBadge("معدّل", "edited") : "",
        hidden ? adminBadge("مخفي", "hidden") : ""
      ].filter(Boolean).join("");
      return `
        <article class="catalog-item admin-content-item${hidden ? " is-hidden" : ""}">
          <span class="catalog-item-icon"><i data-lucide="${hidden ? "eye-off" : "clipboard-check"}"></i></span>
          <div>
            <h4>${escapeHtml(display.title)}</h4>
            <p>${display.questions.length} سؤال · ${escapeHtml(display.questions[0]?.prompt || "")}</p>
            <div class="admin-badges">${badges}<code class="admin-id">${escapeHtml(test.id)}</code></div>
            <details class="admin-edit-box">
              <summary>تعديل الاختبار</summary>
              <form class="admin-form" data-admin-edit-test="${escapeHtml(key)}" data-source="base" data-test-id="${escapeHtml(test.id)}">
                <label>العنوان<input name="title" value="${escapeHtml(display.title)}" maxlength="300" required></label>
                <label>الأسئلة<textarea name="questions" rows="4" maxlength="12000" required>${escapeHtml(serializeQuestionsText(display.questions))}</textarea></label>
                <small class="admin-hint">كل سؤال في سطر: نص السؤال | خيار | *خيار صحيح | خيار آخر</small>
                <button class="soft-action" type="submit">حفظ التعديل</button>
              </form>
            </details>
          </div>
          <div class="admin-user-actions">
            <button class="soft-action" type="button" data-admin-toggle-test="${escapeHtml(key)}">${hidden ? "إظهار" : "إخفاء"}</button>
            ${override ? `<button class="text-action" type="button" data-admin-reset-test="${escapeHtml(key)}">استعادة الأصل</button>` : ""}
          </div>
        </article>`;
    });

    const customTestRows = (overlay.customTests || [])
      .filter((test) => test.audience === audience && test.languageId === languageId && test.levelId === levelId)
      .map((test) => {
        const key = testOverrideKey(audience, languageId, levelId, test.id);
        const hidden = hiddenTests.has(key);
        const badges = [
          adminBadge("مضاف", "custom"),
          hidden ? adminBadge("مخفي", "hidden") : ""
        ].filter(Boolean).join("");
        return `
          <article class="catalog-item admin-content-item${hidden ? " is-hidden" : ""}">
            <span class="catalog-item-icon"><i data-lucide="${hidden ? "eye-off" : "plus-circle"}"></i></span>
            <div>
              <h4>${escapeHtml(test.title)}</h4>
              <p>${test.questions.length} سؤال · ${escapeHtml(test.questions[0]?.prompt || "")}</p>
              <div class="admin-badges">${badges}<code class="admin-id">${escapeHtml(test.id)}</code></div>
              <details class="admin-edit-box">
                <summary>تعديل الاختبار</summary>
                <form class="admin-form" data-admin-edit-test="${escapeHtml(key)}" data-source="custom" data-test-id="${escapeHtml(test.id)}">
                  <label>العنوان<input name="title" value="${escapeHtml(test.title)}" maxlength="300" required></label>
                  <label>الأسئلة<textarea name="questions" rows="4" maxlength="12000" required>${escapeHtml(serializeQuestionsText(test.questions))}</textarea></label>
                  <small class="admin-hint">كل سؤال في سطر: نص السؤال | خيار | *خيار صحيح | خيار آخر</small>
                  <button class="soft-action" type="submit">حفظ التعديل</button>
                </form>
              </details>
            </div>
            <div class="admin-user-actions">
              <button class="soft-action" type="button" data-admin-toggle-test="${escapeHtml(key)}">${hidden ? "إظهار" : "إخفاء"}</button>
              <button class="text-action danger-action" type="button" data-admin-delete-test="${escapeHtml(test.id)}">حذف</button>
            </div>
          </article>`;
      });

    testListEl.innerHTML = [...baseTestRows, ...customTestRows].join("") || `<p class="empty-state">لا توجد اختبارات في هذا المستوى بعد. أضف اختبارًا جديدًا من النموذج أدناه.</p>`;
    if (window.lucide) window.lucide.createIcons();
  }

  function renderLevelDetails(audience, languageId, levelId) {
    const { course, level } = getManagedCourseLevel(audience, languageId, levelId);
    const rootView = audience === "children" ? "تعلم الأطفال" : "تعلم الكبار";
    appStore.setCurrentLevel({ audience, languageId, levelId, rootView, returnView: "تفاصيل المستوى" });

    const lessonCards = level.lessons.map((lesson, index) => `
      <article class="catalog-item">
        <span class="catalog-item-icon">${index + 1}</span>
        <div><h4>${escapeHtml(lesson.title)}</h4><p>${escapeHtml(lesson.content)}</p></div>
        <button class="catalog-open-btn" data-open-lesson="${escapeHtml(lesson.id)}" aria-label="فتح درس ${escapeHtml(lesson.title)}">افتح الدرس</button>
      </article>
    `).join("");
    const testCards = level.tests.map((test) => `
      <article class="catalog-item">
        <span class="catalog-item-icon"><i data-lucide="clipboard-check"></i></span>
        <div><h4>${escapeHtml(test.title)}</h4><p>${test.questions.length} سؤال</p></div>
        <button class="catalog-open-btn" data-open-test="${escapeHtml(test.id)}">ابدأ الاختبار</button>
      </article>
    `).join("");
        const storyCards = level.recommendedStories.map((storyId) => {
      const story = getStoryById(storyId, getStoryCollection());
      if (!isNovelPublic(story)) return "";
      const levelCode = (story.level || "").match(/[A-C][1-2]/i)?.[0]?.toLowerCase() || "a1";
      return `
        <article class="library-card">
          <div class="library-card-header" style="height: 120px; font-size: 40px;">
            ${escapeHtml(story.cover)}
          </div>
          <div class="library-card-body" style="padding: 15px;">
            <h4 class="library-card-title" style="font-size: 15px;">${escapeHtml(story.title)}</h4>
            <div class="library-card-footer" style="padding-top: 10px;">
              <span class="difficulty-tag diff-${levelCode}">${escapeHtml(story.level || "مبتدئ")}</span>
              <div class="library-card-actions">
                <button class="listen-icon-btn" type="button" data-speak="${escapeHtml(`${story.title}. ${story.summary || ""}`)}" data-language="${escapeHtml(languages.find((item) => item.id === story.languageId)?.speechCode || "ar-SA")}" aria-label="استمع إلى ${escapeHtml(story.title)}" title="استمع"><i data-lucide="volume-2"></i></button>
                <button class="download-icon-btn" type="button" data-download-story="${escapeHtml(story.id)}" aria-label="تحميل ${escapeHtml(story.title)}" title="تحميل القصة"><i data-lucide="download"></i></button>
                <button class="catalog-open-btn" data-open-story="${escapeHtml(story.id)}" data-back-view="تفاصيل المستوى" data-nav-view="${escapeHtml(rootView)}">افتح</button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join("");
    let suggestedNovels = level.recommendedNovels || [];
    if (audience === "children") {
      const childNovels = getNovelCollection().filter((novel) =>
        isNovelPublic(novel) && novel.generatedNovel && novel.audience === "children" && novel.languageId === languageId
      );
      const levelIndex = Math.max(course.levels.findIndex((item) => item.id === level.id), 0);
      suggestedNovels = childNovels.length
        ? Array.from({ length: Math.min(4, childNovels.length) }, (_, offset) =>
          childNovels[(levelIndex * 4 + offset) % childNovels.length].id)
        : [];
    }
    const novelCards = suggestedNovels.map((novelId) => {
      const novel = getNovelById(novelId, getNovelCollection());
      if (!isNovelPublic(novel)) return "";
      const levelCode = (novel.level || "").match(/[A-C][1-2]/i)?.[0]?.toLowerCase() || "a1";
      return `
        <article class="library-card">
          <div class="library-card-header" style="height: 120px; font-size: 40px;">
            ${escapeHtml(novel.cover || "📖")}
          </div>
          <div class="library-card-body" style="padding: 15px;">
            <h4 class="library-card-title" style="font-size: 15px;">${escapeHtml(novel.title)}</h4>
            <div class="library-card-footer" style="padding-top: 10px;">
              <span class="difficulty-tag diff-${levelCode}">${escapeHtml(novel.level || "مبتدئ")}</span>
              <div class="library-card-actions">
                <button class="listen-icon-btn" type="button" data-speak="${escapeHtml(`${novel.title}. ${novel.summary || ""}`)}" data-language="${escapeHtml(languages.find((item) => item.id === novel.languageId)?.speechCode || "ar-SA")}" aria-label="استمع إلى ${escapeHtml(novel.title)}" title="استمع"><i data-lucide="volume-2"></i></button>
                <button class="download-icon-btn" type="button" data-download-novel="${escapeHtml(novel.id)}" aria-label="تحميل ${escapeHtml(novel.title)}" title="تحميل الرواية"><i data-lucide="download"></i></button>
                <button class="catalog-open-btn" data-open-novel="${escapeHtml(novel.id)}" data-back-view="تفاصيل المستوى" data-nav-view="${escapeHtml(rootView)}">${novel.generatedNovel ? "اقرأ" : "استكشف"}</button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join("");
    const novelRecommendations = `
      <h3 class="subheading">${audience === "children" ? "روايات أطفال مقترحة" : "روايات مقترحة"}</h3>
      <div class="library-grid">${novelCards || `<p class="empty-state">${audience === "children" ? "روايات الأطفال المتاحة حاليًا باللغة العربية داخل قسم تعلم الأطفال." : "لا توجد رواية مقترحة لهذا المستوى بعد."}</p>`}</div>
    `;

    levelDetailView.innerHTML = `
      <button class="back-btn" data-back-view="${escapeHtml(rootView)}" data-nav-view="${escapeHtml(rootView)}"><i data-lucide="arrow-right"></i> العودة للمستويات</button>
      <div class="learning-heading">
        <div><span class="view-kicker">${escapeHtml(course.language)}</span><h2>${escapeHtml(level.label)}</h2>
        <p>${escapeHtml(level.description || "مسار تعليمي متدرج.")}</p>
        <button class="primary-btn" type="button" data-enroll-level data-audience="${escapeHtml(audience)}" data-language="${escapeHtml(languageId)}" data-level="${escapeHtml(levelId)}">أضف المستوى إلى دوراتي</button></div>
        <div class="adult-mascot" aria-hidden="true">${audience === "children" ? "🌈" : "📘"}</div>
      </div>
      <h3 class="subheading">الدروس (${level.lessons.length})</h3>
      <div class="catalog-list">${lessonCards}</div>
      <h3 class="subheading">الاختبارات (${level.tests.length})</h3>
      <div class="catalog-list">${testCards}</div>
      <h3 class="subheading">قصص مقترحة</h3>
      <div class="library-grid">${storyCards || '<p class="empty-state">لا توجد قصة مقترحة لهذا المستوى بعد.</p>'}</div>
      ${novelRecommendations}
    `;

    if (window.lucide) window.lucide.createIcons();
    showView("تفاصيل المستوى", rootView);
  }

  function openLesson(lessonId) {
    disposeStudyTutor?.();
    const { audience, languageId, levelId, rootView, returnView } = appStore.getState().currentLevel;
    const { course, level } = getManagedCourseLevel(audience, languageId, levelId);
    const lesson = level.lessons.find((item) => item.id === lessonId);
    if (!lesson) throw new Error(`الدرس غير موجود في المستوى: ${lessonId}`);
    const language = languages.find((item) => item.id === languageId);

    lessonView.innerHTML = `
      <button class="back-btn" data-back-view="${escapeHtml(returnView || "تفاصيل المستوى")}" data-nav-view="${escapeHtml(rootView)}"><i data-lucide="arrow-right"></i> رجوع</button>
      <span class="view-kicker">${escapeHtml(course.language)} · ${escapeHtml(level.label)}</span>
      <h2 class="page-title">${escapeHtml(lesson.title)}</h2>
      <article class="lesson-reading" lang="${languageId}" dir="${languageId === "ar" ? "rtl" : "ltr"}">
        <p>${escapeHtml(lesson.content)}</p>
      </article>
      <button class="soft-action page-speak-btn" data-speak="${escapeHtml(lesson.content)}" data-language="${language.speechCode}"><i data-lucide="volume-2"></i> استمع إلى الدرس</button>
      <div class="study-tutor-mount" data-study-tutor></div>
    `;
    disposeStudyTutor = mountStudyTutor(lessonView.querySelector("[data-study-tutor]"), {
      lesson,
      audience,
      languageId,
      levelId,
      speechCode: language.speechCode,
      getProfile: () => appStore.getState().profile
    });
    if (window.lucide) window.lucide.createIcons();
    showView("صفحة الدرس", rootView);
  }

  function openTest(testId) {
    const { audience, languageId, levelId, rootView, returnView } = appStore.getState().currentLevel;
    const { course, level } = getManagedCourseLevel(audience, languageId, levelId);
    const test = level.tests.find((item) => item.id === testId);
    if (!test) throw new Error(`الاختبار غير موجود في المستوى: ${testId}`);
    const questions = test.questions.map((question, index) => `
      <fieldset class="quiz-question">
        <legend>${index + 1}. ${escapeHtml(question.prompt)}</legend>
        ${question.choices.map((choice, choiceIndex) => `
          <label class="quiz-choice">
            <input type="radio" name="question-${index}" value="${choiceIndex}">
            <span>${escapeHtml(choice)}</span>
          </label>
        `).join("")}
      </fieldset>
    `).join("");

    testView.innerHTML = `
      <button class="back-btn" data-back-view="${escapeHtml(returnView || "تفاصيل المستوى")}" data-nav-view="${escapeHtml(rootView)}"><i data-lucide="arrow-right"></i> رجوع</button>
      <span class="view-kicker">${escapeHtml(course.language)} · ${escapeHtml(level.label)}</span>
      <h2 class="page-title">${escapeHtml(test.title)}</h2>
      <form id="levelQuiz">${questions}<button class="primary-btn" type="submit">تحقق من الإجابات</button></form>
      <p id="quizResult" class="quiz-result" role="status" aria-live="polite"></p>
    `;
    testView.querySelector("#levelQuiz").addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const answers = test.questions.map((_, index) => form.querySelector(`[name="question-${index}"]:checked`));
      if (answers.some((answer) => !answer)) {
        testView.querySelector("#quizResult").textContent = "أجيبي عن جميع الأسئلة أولًا.";
        return;
      }
      const score = test.questions.reduce((total, question, index) => {
        const isCorrect = Number(answers[index].value) === question.answerIndex;
        const mistakeId = `quiz:${audience}:${languageId}:${levelId}:${test.id}:${index}`;
        if (isCorrect) {
          removeMistake(mistakeId);
          return total + 1;
        }
        recordMistake({
          id: mistakeId,
          kind: "quiz",
          prompt: question.prompt,
          choices: question.choices,
          answer: question.answerIndex,
          source: test.title,
          context: `${course.language} · ${level.label}`
        });
        return total;
      }, 0);
      testView.querySelector("#quizResult").textContent = `نتيجتك: ${score} من ${test.questions.length}`;
      appStore.addQuizResult({
        id: `${test.id}-${Date.now()}`,
        title: test.title,
        language: course.language,
        score,
        total: test.questions.length,
        completedAt: new Date().toISOString()
      });
      renderQuizResults();
    });
    showView("صفحة الاختبار", rootView);
  }

  async function openStory(storyId, backView, navView) {
    stopActiveSpeech();
    const story = await loadCompleteCurriculumItem(getStoryById(storyId, getStoryCollection()));
    if (!isNovelPublic(story)) {
      throw new Error("هذه القصة غير متاحة؛ يلزم توثيق الترخيص والمراجعة قبل العرض.");
    }
    const parts = story.parts || [];
    const firstChapter = parts[0]?.chapters[0];
    const storyText = firstChapter ? firstChapter.text : story.text;
    let pageNumber = 0;
    const proofText = hasSecureUrl(story.license_proof)
      ? `<a href="${escapeHtml(story.license_proof)}" target="_blank" rel="noopener noreferrer">فتح إثبات الترخيص</a>`
      : escapeHtml(story.license_proof);
    const chapterButtons = parts.map((part, partIndex) => {
      const chapters = part.chapters.map((chapter, chapterIndex) => {
        pageNumber += 1;
        return `
          <button class="novel-chapter-btn${partIndex === 0 && chapterIndex === 0 ? " active" : ""}" type="button"
            data-show-story-chapter data-story-id="${escapeHtml(story.id)}"
            data-part-index="${partIndex}" data-chapter-index="${chapterIndex}" data-page-number="${pageNumber}">${story.pageCount ? `صفحة ${pageNumber} · ` : ""}${escapeHtml(chapter.title)}</button>
        `;
      }).join("");
      return `
        <section class="novel-part">
          <h3>${escapeHtml(part.title)}</h3>
          <div class="novel-chapter-list">${chapters}</div>
        </section>
      `;
    }).join("");
    storyReaderView.innerHTML = `
      <button class="back-btn" data-back-view="${escapeHtml(backView)}" data-nav-view="${escapeHtml(navView)}"><i data-lucide="arrow-right"></i> رجوع</button>
      <span class="story-tags">${escapeHtml(story.language)} · ${escapeHtml(story.ageLabel)} · ${escapeHtml(story.level)}${story.plannedPageCount ? ` · ` : story.pageCount ? ` · ${escapeHtml(story.pageCount)} صفحة قراءة` : ""}<span id="storyPageProgress">${story.plannedPageCount ? `صفحة 1 من ${escapeHtml(story.plannedPageCount)}` : ""}</span></span>
      <h2 class="page-title">${escapeHtml(story.title)}</h2>
      <p class="reader-summary">${escapeHtml(story.summary)}</p>
      <section class="novel-rights" aria-label="بيانات الترخيص والمصدر">
        <h3>توثيق الحقوق</h3>
        <p><strong>إثبات الترخيص:</strong> ${proofText}</p>
        <p><strong>المصدر:</strong> ${escapeHtml(story.source_name || "غير محدد")}
          ${hasSecureUrl(story.source_url) ? `· <a href="${escapeHtml(story.source_url)}" target="_blank" rel="noopener noreferrer">فتح المصدر</a>` : ""}</p>
        <p><strong>تاريخ المراجعة:</strong> ${escapeHtml(story.reviewed_at)}</p>
      </section>
      <article class="lesson-reading" lang="${story.languageId}" dir="${story.languageId === "ar" ? "rtl" : "ltr"}">
        ${firstChapter ? `<h3 id="storyChapterTitle">${escapeHtml(firstChapter.title)}</h3>` : ""}
        <p id="storyChapterText">${escapeHtml(storyText)}</p>
      </article>
      ${chapterButtons ? `<div class="novel-parts">${chapterButtons}</div>` : ""}
      <div class="reader-actions">
        <button class="soft-action page-speak-btn" id="storySpeakButton" type="button" aria-pressed="false" data-idle-label="${story.pageCount ? "استمع للصفحة" : "استمع للقصة"}" data-speak="${escapeHtml(storyText)}" data-language="${languages.find((item) => item.id === story.languageId)?.speechCode || "ar-SA"}"><i data-lucide="volume-2"></i> <span data-speak-label>${story.pageCount ? "استمع للصفحة" : "استمع للقصة"}</span></button>
        <button class="soft-action download-action-btn" type="button" data-download-story="${escapeHtml(story.id)}"><i data-lucide="download"></i> تحميل القصة</button>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    showView("صفحة القصة", navView);
  }

  async function openNovel(novelId, backView, navView) {
    stopActiveSpeech();
    const novel = hydrateNovel(
      await loadCompleteCurriculumItem(getNovelById(novelId, getNovelCollection()))
    );
    if (!isNovelPublic(novel)) {
      throw new Error("هذه الرواية غير متاحة؛ يلزم توثيق الترخيص وتاريخ المراجعة أولًا.");
    }
    const language = languages.find((item) => item.id === novel.languageId);
    const speechCode = language?.speechCode || "ar-SA";
    const flatPages = [];
    (novel.parts || []).forEach((part, partIndex) => {
      (part.chapters || []).forEach((chapter, chapterIndex) => {
        flatPages.push({ partIndex, chapterIndex, title: chapter.title, text: chapter.text });
      });
    });
    if (!flatPages.length) {
      throw new Error("لا تحتوي هذه الرواية على صفحات للقراءة.");
    }
    currentNovelPages = flatPages;
    const firstChapter = flatPages[0];
    let pageIndexCounter = 0;
    const sourceLink = hasSecureUrl(novel.source_url)
      ? `<a href="${escapeHtml(novel.source_url)}" target="_blank" rel="noopener noreferrer">فتح المصدر الرسمي</a>`
      : "لا يوجد رابط مصدر";
    const licenseProof = hasSecureUrl(novel.license_proof)
      ? `<a href="${escapeHtml(novel.license_proof)}" target="_blank" rel="noopener noreferrer">فتح إثبات الترخيص</a>`
      : escapeHtml(novel.license_proof);
    const chapterButtons = novel.parts.map((part, partIndex) => `
      <section class="novel-part">
        <h3>${escapeHtml(part.title)}</h3>
        <div class="novel-chapter-list">${(part.chapters || []).map((chapter, chapterIndex) => {
          const pageIndex = pageIndexCounter;
          pageIndexCounter += 1;
          return `
          <button class="novel-chapter-btn${pageIndex === 0 ? " active" : ""}" type="button"
            data-show-novel-chapter data-novel-id="${escapeHtml(novel.id)}"
            data-part-index="${partIndex}" data-chapter-index="${chapterIndex}" data-page-index="${pageIndex}"${pageIndex === 0 ? ' aria-current="page"' : ""}>${escapeHtml(chapter.title)}</button>
        `;
        }).join("")}</div>
      </section>
    `).join("");
    const pageOptions = flatPages.map((_, index) => `<option value="${index}">${index + 1}</option>`).join("");
    const pagesLabel = novel.generatedNovel
      ? ` · ${flatPages.length} صفحة · ${escapeHtml(String(novel.sentencesPerPage || 50))} جملة في كل صفحة`
      : "";
    novelReaderView.innerHTML = `
      <button class="back-btn" data-back-view="${escapeHtml(backView)}" data-nav-view="${escapeHtml(navView)}"><i data-lucide="arrow-right"></i> رجوع</button>
      <span class="view-kicker">${escapeHtml(language?.label || novel.languageId || "")} · ${novel.audience === "children" ? "للأطفال" : "للكبار"}</span>
      <h2 class="page-title">${escapeHtml(novel.title)}</h2>
      <p class="reader-summary">المؤلف: ${escapeHtml(novel.author || "غير محدد")} · العمر: ${escapeHtml(novel.ageRange)}${pagesLabel}</p>
      <p class="reader-summary">${escapeHtml(novel.summary)}</p>
      <section class="novel-rights" aria-label="بيانات الترخيص والمصدر">
        <h3>الترخيص والمصدر</h3>
        <p><strong>إثبات الترخيص:</strong> ${licenseProof} · <strong>المراجعة:</strong> ${escapeHtml(novel.reviewed_at)}</p>
        <p><strong>المصدر:</strong> ${escapeHtml(novel.source_name || "غير محدد")} · ${sourceLink}</p>
        <p><strong>المترجم:</strong> ${escapeHtml(novel.translator || "لا ينطبق / غير محدد")}</p>
      </section>
      <div class="reader-page-bar" aria-label="التنقل بين صفحات الرواية">
        <button class="soft-action reader-page-btn" type="button" id="novelPrevBtn" data-novel-step="-1" disabled><i data-lucide="chevron-right"></i> السابقة</button>
        <label class="reader-page-jump" for="novelPageSelect">صفحة
          <select id="novelPageSelect" data-novel-page-select aria-label="اختيار رقم الصفحة">${pageOptions}</select>
        </label>
        <span class="reader-page-progress" id="novelPageProgress" aria-live="polite">صفحة 1 من ${flatPages.length}</span>
        <button class="soft-action reader-page-btn" type="button" id="novelNextBtn" data-novel-step="1"${flatPages.length <= 1 ? " disabled" : ""}>التالية <i data-lucide="chevron-left"></i></button>
      </div>
      <article class="lesson-reading novel-chapter-reading" lang="${novel.languageId}" dir="${novel.languageId === "ar" ? "rtl" : "ltr"}">
        <h3 id="novelChapterTitle">${escapeHtml(firstChapter.title)}</h3>
        <p id="novelChapterText">${escapeHtml(firstChapter.text)}</p>
      </article>
      <div class="reader-actions">
        <button class="soft-action page-speak-btn" id="novelSpeakButton" type="button" aria-pressed="false" data-idle-label="استمع للصفحة" data-speak="${escapeHtml(firstChapter.text)}" data-language="${escapeHtml(speechCode)}"><i data-lucide="volume-2"></i> <span data-speak-label>استمع للصفحة</span></button>
        <button class="soft-action download-action-btn" type="button" data-download-novel="${escapeHtml(novel.id)}"><i data-lucide="download"></i> تحميل الرواية</button>
      </div>
      <div class="novel-parts">${chapterButtons}</div>
    `;
    if (window.lucide) window.lucide.createIcons();
    showView("صفحة الرواية", navView);
  }

  function renderKidsLessons() {
    const course = childrenCourses.find(
      (item) => item.languageId === appStore.getState().languages.children
    );
    const levelId = appStore.getState().levels.children;
    const baseLevel = course.levels.find((item) => item.id === levelId);
    if (!baseLevel) return;
    const level = buildManagedLevel("children", course.languageId, baseLevel);
    const language = languages.find((item) => item.id === course.languageId);
    appStore.setCurrentLevel({
      audience: "children",
      languageId: course.languageId,
      levelId,
      rootView: "تعلم الأطفال",
      returnView: "تعلم الأطفال"
    });

    childrenView.querySelector("#kidsLessons").innerHTML = level.lessons.map((lesson, index) => `
      <article class="lesson-card">
        <span class="lesson-emoji">${index === 0 ? "🪁" : "🎨"}</span>
        <span class="lesson-level">${escapeHtml(level.label)}</span>
        <h3>${escapeHtml(lesson.title)}</h3>
        <p class="lesson-phrase" lang="${language.id}">${escapeHtml(lesson.content)}</p>
        <div class="lesson-actions">
          <button class="soft-action" data-speak="${escapeHtml(lesson.content)}" data-language="${language.speechCode}"><i data-lucide="volume-2"></i> استمع</button>
          <button class="soft-action" data-open-lesson="${escapeHtml(lesson.id)}" aria-label="فتح الدرس"><i data-lucide="book-open"></i> افتح الدرس</button>
          <button class="soft-action" data-record><i data-lucide="mic"></i> سجّل صوتك</button>
        </div>
        <div class="recording-result"></div>
      </article>
    `).join("");
    if (window.lucide) window.lucide.createIcons();
  }

  function renderKidsNovels() {
    const list = childrenView.querySelector("#kidsNovelList");
    if (!list) return;
    const novelsForKids = getNovelCollection()
      .filter((novel) => isNovelPublic(novel) && novel.generatedNovel && novel.audience === "children" && novel.languageId === "ar")
      .sort((first, second) => first.id.localeCompare(second.id, "en", { numeric: true }));
    const intro = childrenView.querySelector("#kidsNovelsIntro");
    if (intro) {
      intro.textContent = novelsForKids.length
        ? `${novelsForKids.length} رواية أصلية · 100 صفحة لكل رواية · 50 جملة لطيفة في كل صفحة · ${(novelsForKids.length * 100).toLocaleString("en-US")} صفحة و${(novelsForKids.length * 5000).toLocaleString("en-US")} جملة`
        : "تظهر روايات الأطفال هنا بعد نشرها ومراجعتها.";
    }
    list.innerHTML = novelsForKids.length
      ? novelsForKids.map((novel) => {
        const pagesCount = novel.pageCount || 100;
        const sentencesCount = novel.sentencesPerPage || 50;
        const listenText = `${novel.title}. ${novel.summary || ""}`;
        return `
          <article class="kids-novel-card">
            <div class="kids-novel-cover" aria-hidden="true">${escapeHtml(novel.cover || "📖")}</div>
            <div class="kids-novel-copy">
              <span class="story-tags">${escapeHtml(novel.ageRange || "")} · ${escapeHtml(novel.level || "قراءة ممتعة")} · ${pagesCount} صفحة</span>
              <h3>${escapeHtml(novel.title)}</h3>
              <p>${escapeHtml(novel.summary)}</p>
              <p class="kids-novel-meta"><i data-lucide="book-open"></i> ${pagesCount} صفحة · ${sentencesCount} جملة في كل صفحة</p>
              <div class="kids-novel-actions">
                <button class="soft-action" type="button" data-open-novel="${escapeHtml(novel.id)}" data-back-view="تعلم الأطفال" data-nav-view="تعلم الأطفال"><i data-lucide="book-open"></i> اقرأ الرواية</button>
                <button class="listen-icon-btn" type="button" data-speak="${escapeHtml(listenText)}" data-language="ar-SA" aria-label="استمع إلى ${escapeHtml(novel.title)}" title="استمع إلى الرواية"><i data-lucide="volume-2"></i></button>
                <button class="download-icon-btn" type="button" data-download-novel="${escapeHtml(novel.id)}" aria-label="تحميل ${escapeHtml(novel.title)}" title="تحميل الرواية"><i data-lucide="download"></i></button>
              </div>
            </div>
          </article>
        `;
      }).join("")
      : '<p class="empty-state">لا توجد روايات أطفال منشورة بعد.</p>';
    if (window.lucide) window.lucide.createIcons();
  }

  function normalizeFoundationText(value, languageId) {
    let normalized = String(value).normalize("NFKC").toLocaleLowerCase(languageId);
    if (languageId === "ar") {
      normalized = normalized.replace(/[\u0640\u064b-\u065f\u0670]/g, "");
    }
    return normalized.replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim().replace(/\s+/g, " ");
  }

  function foundationSentenceText(sentence) {
    return typeof sentence === "string" ? sentence : sentence.text;
  }

  function renderFoundationPractice(text, languageId) {
    const escapedText = escapeHtml(text);
    return `
      <div class="foundation-practice writing-practice" data-target-text="${escapedText}" data-language-id="${escapeHtml(languageId)}">
        <label>اكتب العبارة كما تسمعها<input class="foundation-writing-answer" type="text" autocomplete="off" spellcheck="false" lang="${escapeHtml(languageId)}"></label>
        <button class="soft-action" type="button" data-check-writing>تحقق من الكتابة</button>
        <p class="foundation-writing-feedback" role="status" aria-live="polite"></p>
      </div>
    `;
  }

  function renderFoundationSentence(sentence, language) {
    const text = foundationSentenceText(sentence);
    return `
      <div class="foundation-sentence">
        <p lang="${escapeHtml(language.id)}" dir="${language.id === "ar" ? "rtl" : "ltr"}">${escapeHtml(text)}</p>
        <div class="lesson-actions">
          <button class="soft-action" type="button" data-speak="${escapeHtml(text)}" data-language="${escapeHtml(language.speechCode)}">استمع للجملة</button>
          <button class="soft-action" type="button" data-record>سجّل نطقك</button>
        </div>
        <div class="recording-result"></div>
        ${renderFoundationPractice(text, language.id)}
      </div>
    `;
  }

  async function renderFoundation() {
    const status = foundationView.querySelector("#foundationStatus");
    const content = foundationView.querySelector("#foundationContent");
    const languageId = foundationView.querySelector("#foundationLanguage").value;
    const language = languages.find((item) => item.id === languageId);
    status.textContent = "جارٍ تحميل الحروف والكلمات والجمل...";
    content.hidden = true;
    try {
      const foundation = await getPublishedCurriculumFoundation(`${languageId}-foundation-001`);
      if (foundation.wordGroups) {
        content.innerHTML = `
          <details class="foundation-section" open>
            <summary>الحروف والكلمات والجمل</summary>
            <div class="foundation-letter-list">
              ${foundation.letters.map((letter) => {
                const examples = foundation.wordGroups[letter.letter] || [];
                const sentencesCount = examples.reduce((total, example) => total + (example.sentences?.length || 0), 0);
                return `
                  <details class="foundation-letter">
                    <summary><span class="foundation-letter-symbol">${escapeHtml(letter.letter)}</span>
                      <span><strong>${escapeHtml(letter.name)}</strong><small>${escapeHtml(letter.sound)}${letter.ipa ? ` · ${escapeHtml(letter.ipa)}` : ""}</small></span>
                      <span class="foundation-letter-count">${formatAyahNumber(examples.length)} كلمات · ${formatAyahNumber(sentencesCount)} جمل</span>
                    </summary>
                    <div class="lesson-actions">
                      <button class="soft-action" type="button" data-speak="${escapeHtml(`${letter.name}. ${letter.sound}`)}" data-language="${escapeHtml(language.speechCode)}">استمع لصوت الحرف</button>
                    </div>
                    <div class="foundation-word-list">
                      ${examples.map((example) => `
                        <article class="foundation-word-card">
                          <div class="foundation-word-heading">
                            <div><h4 lang="${escapeHtml(language.id)}">${escapeHtml(example.word)}</h4>
                              <p>${escapeHtml(example.meaning)} · ${escapeHtml(example.pronunciation)}</p></div>
                            <div class="lesson-actions">
                              <button class="soft-action" type="button" data-speak="${escapeHtml(example.word)}" data-language="${escapeHtml(language.speechCode)}">استمع للكلمة</button>
                              <button class="soft-action" type="button" data-record>سجّل الكلمة</button>
                            </div>
                          </div>
                          <div class="recording-result"></div>
                          ${renderFoundationPractice(example.word, language.id)}
                          <div class="foundation-sentence-list">
                            ${example.sentences.map((sentence) => renderFoundationSentence(sentence, language)).join("")}
                          </div>
                        </article>
                      `).join("")}
                    </div>
                  </details>
                `;
              }).join("")}
            </div>
          </details>
          <details class="foundation-section">
            <summary>الأعداد والجمل</summary>
            <div class="foundation-number-list">
              ${foundation.numbers.map((item) => `
                <article class="foundation-number-card">
                  <span class="level-number">${escapeHtml(item.digit)}</span>
                  <div><h4 lang="${escapeHtml(language.id)}">${escapeHtml(item.word)}</h4>
                    <p>${escapeHtml(item.pronunciation)} · <strong>${escapeHtml(item.example)}</strong></p>
                    ${renderFoundationSentence(item.sentence, language)}
                  </div>
                  <div class="lesson-actions">
                    <button class="soft-action" type="button" data-speak="${escapeHtml(item.word)}" data-language="${escapeHtml(language.speechCode)}">استمع للعدد</button>
                    <button class="soft-action" type="button" data-record>سجّل العدد</button>
                  </div>
                  <div class="recording-result"></div>
                  ${renderFoundationPractice(item.word, language.id)}
                </article>
              `).join("")}
            </div>
          </details>
        `;
      } else {
        content.innerHTML = `
          ${foundation.letters.map((item) => `
            <article class="level-card">
              <span class="level-number">${escapeHtml(item.letter)}</span>
              <h4>${escapeHtml(item.name)} · ${escapeHtml(item.sound)}</h4>
              <p><strong>${escapeHtml(item.word)}</strong> — ${escapeHtml(item.meaning)}</p>
              <p>${escapeHtml(item.sentence)}</p>
              <button class="soft-action" type="button" data-speak="${escapeHtml(item.audioText)}" data-language="${escapeHtml(language.speechCode)}">استمع للنطق</button>
            </article>
          `).join("")}
          ${foundation.numbers.map((item) => `
            <article class="level-card">
              <span class="level-number">${escapeHtml(item.digit)}</span>
              <h4>${escapeHtml(item.word)} · ${escapeHtml(item.pronunciation)}</h4>
              <p><strong>${escapeHtml(item.example)}</strong></p>
              <p>${escapeHtml(item.sentence)}</p>
              <button class="soft-action" type="button" data-speak="${escapeHtml(`${item.word}. ${item.sentence}`)}" data-language="${escapeHtml(language.speechCode)}">استمع للنطق</button>
            </article>
          `).join("")}
        `;
      }
      if (foundation.wordGroups) {
        const totalWords = foundation.letters.reduce((total, letter) => total + (foundation.wordGroups[letter.letter] || []).length, 0);
        const totalSentences = foundation.letters.reduce((total, letter) =>
          total + (foundation.wordGroups[letter.letter] || []).reduce((sum, example) => sum + (example.sentences?.length || 0), 0), 0);
        status.textContent = `${foundation.title}: ${formatAyahNumber(foundation.letters.length)} حرفًا · ${formatAyahNumber(totalWords)} كلمة · ${formatAyahNumber(totalSentences)} جملة · ${formatAyahNumber(foundation.numbers.length)} عددًا (لكل حرف ثلاث كلمات ولكل كلمة ثلاث جمل).`;
      } else {
        status.textContent = `${foundation.title}: ${foundation.letters.length} حرفًا و${foundation.numbers.length} عددًا.`;
      }
      if (window.lucide) window.lucide.createIcons();
      content.hidden = false;
    } catch (error) {
      status.textContent = `تعذّر تحميل التأسيس: ${error.message}`;
    }
  }

  function renderAdultCourses() {
    const languageId = appStore.getState().languages.adults;
    const course = adultCourses.find((item) => item.languageId === languageId);
    adultsView.querySelector("#adultLevels").innerHTML = course.levels.map((rawLevel, index) => {
      const level = buildManagedLevel("adults", course.languageId, rawLevel);
      return `
      <article class="level-card">
        <span class="level-number">0${index + 1}</span>
        <h4>${escapeHtml(level.label)}</h4>
        <p>${escapeHtml(level.description)}</p>
        <span class="level-lessons">${level.lessons.length} درس · ${level.tests.length} اختبار</span>
        <button class="catalog-open-btn" data-open-level="${escapeHtml(level.id)}" data-audience="adults" data-language="${escapeHtml(course.languageId)}">عرض المحتوى</button>
      </article>
    `;
    }).join("");
  }

  async function renderCefrRoadmap() {
    const status = adultsView.querySelector("#adultCefrStatus");
    const content = adultsView.querySelector("#adultCefrRoadmap");
    const languageId = adultsView.querySelector("#adultsLanguage").value;
    status.textContent = "جارٍ تحميل خارطة المستويات...";
    content.hidden = true;
    try {
      const pathway = await getPublishedCurriculumPathway(languageId);
      content.innerHTML = pathway.levels.map((level) => `
        <article class="level-card">
          <span class="level-number">${escapeHtml(level.id)}</span>
          <h4>${escapeHtml(level.label)}</h4>
          <p>${escapeHtml(level.learningOutcomes.join(" · "))}</p>
          <p><strong>المهمة الختامية:</strong> ${escapeHtml(level.realWorldTask)}</p>
          <p><strong>محاور اللغة:</strong> ${escapeHtml(level.grammar.join(" · "))}</p>
        </article>
      `).join("");
      status.textContent = `${pathway.title} · ${pathway.levels.length} مستويات وفق CEFR.`;
      content.hidden = false;
    } catch (error) {
      status.textContent = `تعذّر تحميل خارطة CEFR: ${error.message}`;
    }
  }

  function renderStories() {
    const state = appStore.getState();
    storiesView.querySelector("#curriculumStoriesStatus").textContent = curriculumLoadError
      ? curriculumLoadError
      : "";
    const filteredStories = getStoryCollection().filter((story) =>
      isNovelPublic(story) &&
      (state.languages.stories === "all" || story.languageId === state.languages.stories) &&
      (state.storyAudience === "all" || story.audience === state.storyAudience)
    );
    const list = storiesView.querySelector("#storyList");
    list.innerHTML = filteredStories.length
      ? filteredStories.map((story) => `
        <article class="story-card">
          <div class="story-cover">${escapeHtml(story.cover)}</div>
          <div class="story-copy">
            <span class="story-tags">${escapeHtml(story.language)} · ${escapeHtml(story.ageLabel)}${story.plannedPageCount ? ` · ${escapeHtml(story.pageCount)} من ${escapeHtml(story.plannedPageCount)} صفحة` : story.pageCount ? ` · ${escapeHtml(story.pageCount)} صفحة` : ""}</span>
            <h3>${escapeHtml(story.title)}</h3>
            <p>${escapeHtml(story.summary)}</p>
            <span class="story-level">${escapeHtml(story.level)}</span>
            <div class="story-actions">
              <button class="read-story-btn" type="button" data-open-story="${escapeHtml(story.id)}" data-back-view="القصص" data-nav-view="القصص">اقرأ القصة</button>
              <button class="listen-icon-btn" type="button" data-speak="${escapeHtml(story.text || `${story.title}. ${story.summary || ""}`)}" data-language="${escapeHtml(languages.find((item) => item.id === story.languageId)?.speechCode || "ar-SA")}" aria-label="استمع إلى ${escapeHtml(story.title)}" title="استمع إلى القصة"><i data-lucide="volume-2"></i></button>
              <button class="download-icon-btn" type="button" data-download-story="${escapeHtml(story.id)}" aria-label="تحميل ${escapeHtml(story.title)}" title="تحميل القصة"><i data-lucide="download"></i></button>
            </div>
          </div>
        </article>
      `).join("")
      : `<p class="empty-state">لا توجد قصص مطابقة لهذه الخيارات حاليًا.</p>`;
    if (window.lucide) window.lucide.createIcons();
  }

  function getNovelKindLabel(novel) {
    if (!novel.generatedNovel) return "رواية";
    if (novel.audience === "adults") {
      return `رواية للكبار · ${novel.genreLabel || "حكاية"} · ${novel.pageCount || 0} صفحة`;
    }
    return "رواية أطفال · 100 صفحة";
  }

  function renderTales() {
    const list = talesView.querySelector("#talesList");
    if (!list) return;
    const status = talesView.querySelector("#talesStatus");
    const genreFilters = talesView.querySelector("#talesGenreFilters");
    talesView.querySelectorAll("[data-tales-audience]").forEach((button) => {
      const isActive = button.dataset.talesAudience === talesAudience;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-selected", String(isActive));
    });
    genreFilters.hidden = talesAudience !== "adults";
    genreFilters.querySelectorAll("[data-tales-genre]").forEach((button) => {
      const isActive = button.dataset.talesGenre === talesGenre;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    if (talesAudience === "adults") {
      const selectedGenre = adultNovelGenres.find((genre) => genre.id === talesGenre);
      const adultTales = getNovelCollection()
        .filter((novel) => isNovelPublic(novel) && novel.generatedNovel && novel.audience === "adults")
        .filter((novel) => talesGenre === "all" || novel.genre === talesGenre)
        .sort((first, second) => {
          const firstIndex = adultNovelGenres.findIndex((genre) => genre.id === first.genre);
          const secondIndex = adultNovelGenres.findIndex((genre) => genre.id === second.genre);
          return (firstIndex === -1 ? adultNovelGenres.length : firstIndex) - (secondIndex === -1 ? adultNovelGenres.length : secondIndex)
            || first.id.localeCompare(second.id, "en", { numeric: true });
        });
      const totalPages = adultTales.reduce((sum, novel) => sum + (novel.pageCount || 0), 0);
      status.textContent = adultTales.length
        ? `${adultTales.length} رواية ${selectedGenre ? `· ${selectedGenre.label}` : "للكبار"} · ${totalPages} صفحة · استمع أو حمّل أي رواية كاملة`
        : "لا توجد روايات في هذا التصنيف بعد.";
      list.innerHTML = adultTales.length
        ? adultTales.map((novel) => {
          const pagesCount = novel.pageCount || 0;
          const sentencesCount = novel.sentencesPerPage || 0;
          const genre = adultNovelGenres.find((item) => item.id === novel.genre);
          return `
            <article class="tales-card tales-card--adult" data-tales-genre-card="${escapeHtml(novel.genre || "")}">
              <div class="tales-cover tales-cover--${escapeHtml(novel.genre || "adult")}" aria-hidden="true">${escapeHtml(novel.cover || "📖")}</div>
              <div class="tales-copy">
                <span class="story-tags">${escapeHtml(`${genre?.emoji || ""} ${novel.genreLabel || ""}`.trim())} · ${escapeHtml(novel.ageRange || "16+")} · ${escapeHtml(novel.level || "قراءة أدبية")}</span>
                <h3>${escapeHtml(novel.title)}</h3>
                <p>${escapeHtml(novel.summary)}</p>
                <p class="tales-meta"><i data-lucide="book-open"></i> ${pagesCount} صفحة · ${sentencesCount} جملة في كل صفحة</p>
                <div class="tales-actions">
                  <button class="soft-action" type="button" data-open-novel="${escapeHtml(novel.id)}" data-back-view="مكتبة الحكايات" data-nav-view="مكتبة الحكايات"><i data-lucide="book-open"></i> اقرأ الرواية</button>
                  <button class="listen-icon-btn" type="button" data-speak="${escapeHtml(`${novel.title}. ${novel.summary || ""}`)}" data-language="ar-SA" aria-label="استمع إلى ${escapeHtml(novel.title)}" title="استمع إلى الرواية"><i data-lucide="volume-2"></i></button>
                  <button class="download-icon-btn" type="button" data-download-novel="${escapeHtml(novel.id)}" aria-label="تحميل ${escapeHtml(novel.title)}" title="تحميل الرواية"><i data-lucide="download"></i></button>
                </div>
              </div>
            </article>
          `;
        }).join("")
        : '<p class="empty-state">لا توجد روايات للكبار في هذا التصنيف بعد.</p>';
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    const kidsStories = getStoryCollection()
      .filter((story) => isNovelPublic(story) && story.audience === "children");
    const kidsNovels = getNovelCollection()
      .filter((novel) => isNovelPublic(novel) && novel.audience === "children")
      .sort((first, second) => first.id.localeCompare(second.id, "en", { numeric: true }));
    status.textContent = (kidsStories.length || kidsNovels.length)
      ? `${kidsStories.length} قصة و${kidsNovels.length} رواية للأطفال · اقرأ أو استمع أو حمّل أي حكاية`
      : "لا توجد حكايات أطفال منشورة بعد.";
    const storyCards = kidsStories.map((story) => {
      const speechCode = languages.find((item) => item.id === story.languageId)?.speechCode || "ar-SA";
      return `
        <article class="tales-card tales-card--kids">
          <div class="tales-cover tales-cover--kids" aria-hidden="true">${escapeHtml(story.cover || "📖")}</div>
          <div class="tales-copy">
            <span class="story-tags">قصة · ${escapeHtml(story.language || "")} · ${escapeHtml(story.ageLabel || story.ageRange || "")}</span>
            <h3>${escapeHtml(story.title)}</h3>
            <p>${escapeHtml(story.summary || "")}</p>
            <p class="tales-meta"><i data-lucide="book-open"></i> ${escapeHtml(story.level || "قراءة قصصية")}</p>
            <div class="tales-actions">
              <button class="soft-action" type="button" data-open-story="${escapeHtml(story.id)}" data-back-view="مكتبة الحكايات" data-nav-view="مكتبة الحكايات"><i data-lucide="book-open"></i> اقرأ القصة</button>
              <button class="listen-icon-btn" type="button" data-speak="${escapeHtml(story.text || `${story.title}. ${story.summary || ""}`)}" data-language="${escapeHtml(speechCode)}" aria-label="استمع إلى ${escapeHtml(story.title)}" title="استمع إلى القصة"><i data-lucide="volume-2"></i></button>
              <button class="download-icon-btn" type="button" data-download-story="${escapeHtml(story.id)}" aria-label="تحميل ${escapeHtml(story.title)}" title="تحميل القصة"><i data-lucide="download"></i></button>
            </div>
          </div>
        </article>
      `;
    }).join("");
    const novelCards = kidsNovels.map((novel) => {
      const pagesCount = novel.pageCount || 0;
      const sentencesCount = novel.sentencesPerPage || 0;
      const speechCode = languages.find((item) => item.id === novel.languageId)?.speechCode || "ar-SA";
      return `
        <article class="tales-card tales-card--kids">
          <div class="tales-cover tales-cover--kids" aria-hidden="true">${escapeHtml(novel.cover || "📖")}</div>
          <div class="tales-copy">
            <span class="story-tags">رواية · ${escapeHtml(novel.ageRange || "")} · ${escapeHtml(novel.level || "قراءة ممتعة")}</span>
            <h3>${escapeHtml(novel.title)}</h3>
            <p>${escapeHtml(novel.summary || "")}</p>
            <p class="tales-meta"><i data-lucide="book-open"></i> ${pagesCount ? `${pagesCount} صفحة · ${sentencesCount} جملة في كل صفحة` : "رواية قصيرة"}</p>
            <div class="tales-actions">
              <button class="soft-action" type="button" data-open-novel="${escapeHtml(novel.id)}" data-back-view="مكتبة الحكايات" data-nav-view="مكتبة الحكايات"><i data-lucide="book-open"></i> اقرأ الرواية</button>
              <button class="listen-icon-btn" type="button" data-speak="${escapeHtml(`${novel.title}. ${novel.summary || ""}`)}" data-language="${escapeHtml(speechCode)}" aria-label="استمع إلى ${escapeHtml(novel.title)}" title="استمع إلى الرواية"><i data-lucide="volume-2"></i></button>
              <button class="download-icon-btn" type="button" data-download-novel="${escapeHtml(novel.id)}" aria-label="تحميل ${escapeHtml(novel.title)}" title="تحميل الرواية"><i data-lucide="download"></i></button>
            </div>
          </div>
        </article>
      `;
    }).join("");
    list.innerHTML = storyCards || novelCards ? `${storyCards}${novelCards}` : '<p class="empty-state">لا توجد حكايات أطفال منشورة بعد.</p>';
    if (window.lucide) window.lucide.createIcons();
  }

  function getAllLevels() {
    return [
      ...childrenCourses.flatMap((course) => course.levels.map((level) => ({
        audience: "children", course, level: buildManagedLevel("children", course.languageId, level)
      }))),
      ...adultCourses.flatMap((course) => course.levels.map((level) => ({
        audience: "adults", course, level: buildManagedLevel("adults", course.languageId, level)
      })))
    ];
  }

  function levelEntryId(audience, languageId, levelId) {
    return `${audience}:${languageId}:${levelId}`;
  }

  function renderMyCourses() {
    const state = appStore.getState();
    const languageFilter = coursesView.querySelector("#myCoursesLanguage").value;
    const enrolled = state.enrollments
      .map((entry) => ({ ...entry, data: getManagedCourseLevel(entry.audience, entry.languageId, entry.levelId) }))
      .filter((entry) => languageFilter === "all" || entry.languageId === languageFilter);
    coursesView.querySelector("#myCoursesList").innerHTML = enrolled.length
      ? enrolled.map(({ audience, languageId, levelId, data }) => `
        <article class="catalog-item">
          <span class="catalog-item-icon"><i data-lucide="${audience === "children" ? "toy-brick" : "graduation-cap"}"></i></span>
          <div><h4>${escapeHtml(data.course.language)} · ${escapeHtml(data.level.label)}</h4>
          <p>${audience === "children" ? "مسار الأطفال" : "مسار الكبار"} · ${data.level.lessons.length} دروس · ${data.level.tests.length} اختبارات</p></div>
          <button class="catalog-open-btn" data-open-level="${escapeHtml(levelId)}" data-audience="${escapeHtml(audience)}" data-language="${escapeHtml(languageId)}">متابعة</button>
        </article>
      `).join("")
      : `<div class="empty-state"><p>${state.enrollments.length ? "لا توجد دورات بهذه اللغة." : "لم تضيفي أي مستوى إلى دوراتك بعد."}</p><button class="catalog-open-btn" data-go-view="تعلم الكبار">استكشفي المسارات</button></div>`;
    const badge = document.getElementById("coursesBadge");
    badge.textContent = String(state.enrollments.length);
    badge.hidden = state.enrollments.length === 0;
    if (window.lucide) window.lucide.createIcons();
  }

  function renderLibrary() {
    const languageId = libraryView.querySelector("#libraryLanguage").value;
    const audience = libraryView.querySelector("#libraryAudience").value;
    const type = libraryView.querySelector("#libraryType").value;
    libraryView.querySelector("#curriculumLibraryStatus").textContent = curriculumLoadError
      ? curriculumLoadError
      : "";
    const items = [
      ...(type === "novel" ? [] : getStoryCollection()
        .filter((story) =>
          isNovelPublic(story) &&
          (languageId === "all" || story.languageId === languageId) &&
          (audience === "all" || story.audience === audience))
        .map((story) => ({ type: "story", item: story }))),
      ...(type === "story" ? [] : getNovelCollection()
        .filter((novel) =>
          isNovelPublic(novel) &&
          (languageId === "all" || novel.languageId === languageId) &&
          (audience === "all" || novel.audience === audience))
        .map((novel) => ({ type: "novel", item: novel })))
    ];

    const list = libraryView.querySelector("#libraryList");
    list.className = "library-grid";

    list.innerHTML = items.length
      ? items.map(({ type: itemType, item }) => {
        const language = languages.find((entry) => entry.id === item.languageId);
        const langLabel = language?.label || "";
        const speechCode = language?.speechCode || "ar-SA";
        const levelCode = (item.level || "").match(/[A-C][1-2]/i)?.[0]?.toLowerCase() || "a1";
        const audienceLabel = item.audience === "children" ? "للأطفال" : "للكبار";
        const cover = itemType === "story" ? escapeHtml(item.cover || "📖") : escapeHtml(item.cover || "📖");
        const summaryText = itemType === "story" ? item.summary : `${item.author} - ${item.summary}`;
        const pagesMeta = item.generatedNovel
          ? `${item.pageCount || 100} صفحة · ${item.sentencesPerPage || 50} جملة في كل صفحة`
          : "";
        const listenText = itemType === "story"
          ? (item.text || `${item.title}. ${item.summary || ""}`)
          : `${item.title}. ${item.summary || ""}`;
        const openAttr = itemType === "story"
          ? `data-open-story="${escapeHtml(item.id)}"`
          : `data-open-novel="${escapeHtml(item.id)}"`;

        return `
          <article class="library-card">
            <div class="library-card-header">
              ${cover}
              <span class="library-card-badge">${itemType === "story" ? "قصة" : "رواية"}</span>
            </div>
            <div class="library-card-body">
              <div class="library-card-meta">
                <span><i data-lucide="languages"></i> ${escapeHtml(langLabel)}</span>
                <span><i data-lucide="users"></i> ${audienceLabel}</span>
              </div>
              <h3 class="library-card-title">${escapeHtml(item.title)}</h3>
              <p class="library-card-summary">${escapeHtml(summaryText)}</p>
              ${pagesMeta ? `<p class="library-card-pages"><i data-lucide="book-open"></i> ${escapeHtml(pagesMeta)}</p>` : ""}

              <div class="library-card-footer">
                <span class="difficulty-tag diff-${levelCode}">${escapeHtml(item.level || "مبتدئ")}</span>
                <div class="library-card-actions">
                  <button class="listen-icon-btn" type="button" data-speak="${escapeHtml(listenText)}" data-language="${escapeHtml(speechCode)}" aria-label="استمع إلى ${escapeHtml(item.title)}" title="استمع"><i data-lucide="volume-2"></i></button>
                  <button class="download-icon-btn" type="button" data-download-${itemType}="${escapeHtml(item.id)}" aria-label="تحميل ${itemType === "story" ? "القصة" : "الرواية"}" title="تحميل"><i data-lucide="download"></i></button>
                  <button class="primary-btn" type="button" ${openAttr} data-back-view="المكتبة" data-nav-view="المكتبة">
                    <i data-lucide="book-open"></i> ${itemType === "story" ? "اقرأ" : "استكشف"}
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      }).join("")
      : `<p class="empty-state">لا توجد قراءات متاحة لهذه اللغة بعد.</p>`;
    if (window.lucide) window.lucide.createIcons();
  }

  function renderNovelManager() {
    syncNovelManagerAccess();
    if (!isCurrentAdmin()) {
      novelManagerMessage = ADMIN_UNAUTHORIZED_MESSAGE;
      return;
    }
    const status = novelManagerView.querySelector("#novelManagerStatus");
    status.textContent = novelStorageError || novelManagerMessage;
    novelManagerView.querySelector("#resetNovelStorage").hidden = !novelStorageError;
    novelManagerView.querySelector("#novelImportForm").querySelector('button[type="submit"]').disabled = Boolean(novelStorageError);
    const records = novelManagerView.querySelector("#novelManagerList");
    records.innerHTML = managedNovels.length
      ? managedNovels.map((novel) => {
        const published = isNovelPublic(novel);
        const typeLabel = novel.contentType === "story" ? "قصة" : "رواية";
        return `
          <article class="novel-manage-card">
            <div class="novel-manage-heading">
              <div><span class="story-tags">${typeLabel} · ${escapeHtml(languages.find((item) => item.id === novel.languageId).label)} · ${novel.audience === "children" ? "الأطفال" : "الكبار"} · ${escapeHtml(novel.ageRange)}</span>
              <h3>${escapeHtml(novel.title)}</h3></div>
              <span class="novel-status ${published ? "published" : "draft"}">${published ? "منشور · موثق" : "مسودة · مخفية عن المكتبة"}</span>
            </div>
            <form class="novel-metadata-form" data-edit-novel="${escapeHtml(novel.id)}">
              <label>العنوان<input name="title" value="${escapeHtml(novel.title)}" required maxlength="160"></label>
              <label>اللغة<select name="languageId" required>${languages.map((language) => `
                <option value="${escapeHtml(language.id)}"${novel.languageId === language.id ? " selected" : ""}>${escapeHtml(language.label)}</option>
              `).join("")}</select></label>
              <label>الفئة<select name="audience" required>
                <option value="children"${novel.audience === "children" ? " selected" : ""}>الأطفال</option>
                <option value="adults"${novel.audience === "adults" ? " selected" : ""}>الكبار</option>
              </select></label>
              <label>المؤلف / صاحب العمل<input name="author" value="${escapeHtml(novel.author)}" maxlength="120"></label>
              <label>الفئة العمرية<input name="ageRange" value="${escapeHtml(novel.ageRange)}" required maxlength="80"></label>
              <label class="novel-summary-field">الملخص<textarea name="summary" rows="2" required maxlength="1200">${escapeHtml(novel.summary)}</textarea></label>
              <label class="novel-summary-field">إثبات الترخيص (رابط أو ملاحظة)<textarea name="licenseProof" rows="2" maxlength="1000">${escapeHtml(novel.license_proof)}</textarea></label>
              <label>اسم المصدر<input name="sourceName" value="${escapeHtml(novel.source_name)}" maxlength="160"></label>
              <label>رابط المصدر<input name="sourceUrl" type="url" value="${escapeHtml(novel.source_url)}"></label>
              <label>تاريخ المراجعة<input name="reviewedAt" type="date" value="${escapeHtml(novel.reviewed_at || "")}" max="${new Date().toISOString().slice(0, 10)}"></label>
              <label>اسم المترجم<input name="translator" value="${escapeHtml(novel.translator)}" maxlength="120"></label>
              <button class="soft-action" type="submit">حفظ التعديلات كمسودة</button>
            </form>
            <details class="novel-content-preview">
              <summary>عرض الأجزاء والفصول (${novel.parts.reduce((total, part) => total + part.chapters.length, 0)} فصل)</summary>
              ${novel.parts.map((part) => `
                <section><h4>${escapeHtml(part.title)}</h4>
                  ${part.chapters.map((chapter) => `<p><strong>${escapeHtml(chapter.title)}:</strong> ${escapeHtml(chapter.text)}</p>`).join("")}
                </section>
              `).join("")}
            </details>
            ${published ? `
              <button class="soft-action" type="button" data-unpublish-novel="${escapeHtml(novel.id)}">إلغاء النشر</button>
            ` : `
              <label class="novel-rights-confirm"><input type="checkbox" data-confirm-rights="${escapeHtml(novel.id)}">
                أؤكد أنني راجعت الحقوق، ولدي صلاحية استخدام النص، وتحققت من بيانات المصدر والترخيص.</label>
              <button class="primary-btn" type="button" data-publish-novel="${escapeHtml(novel.id)}" disabled>تأكيد المراجعة والنشر</button>
            `}
            <button class="text-action" type="button" data-delete-novel="${escapeHtml(novel.id)}">حذف ${typeLabel}</button>
          </article>
        `;
      }).join("")
      : `<p class="empty-state">${novelStorageError ? "لا يمكن تحميل المسودات بسبب خطأ في التخزين." : "لا يوجد محتوى مستورد بعد. ابدئي باستيراد قصة أو رواية من JSON أو Markdown."}</p>`;
    if (window.lucide) window.lucide.createIcons();
  }

  function saveNovelRecords(records) {
    saveManagedNovels(records);
    managedNovels = records;
    novelStorageError = "";
  }

  function renderTests() {
    const languageFilter = testsView.querySelector("#testsLanguage").value;
    const audienceFilter = testsView.querySelector("#testsAudience").value;
    const tests = getAllLevels()
      .filter(({ audience, course }) =>
        (languageFilter === "all" || course.languageId === languageFilter) &&
        (audienceFilter === "all" || audience === audienceFilter))
      .flatMap(({ audience, course, level }) => level.tests.map((test) => ({
        audience, course, level, test
      })));
    testsView.querySelector("#testsList").innerHTML = tests.length
      ? tests.map(({ audience, course, level, test }) => `
        <article class="catalog-item">
          <span class="catalog-item-icon"><i data-lucide="clipboard-check"></i></span>
          <div><h4>${escapeHtml(test.title)}</h4><p>${escapeHtml(course.language)} · ${escapeHtml(level.label)} · ${test.questions.length} سؤال · ${audience === "children" ? "الأطفال" : "الكبار"}</p></div>
          <button class="catalog-open-btn" data-catalog-test="${escapeHtml(test.id)}" data-audience="${escapeHtml(audience)}" data-language="${escapeHtml(course.languageId)}" data-level="${escapeHtml(level.id)}">ابدأ الاختبار</button>
        </article>
      `).join("")
      : `<p class="empty-state">لا توجد اختبارات مطابقة للخيارات.</p>`;
    renderQuizResults();
    if (window.lucide) window.lucide.createIcons();
  }

  function renderQuizResults() {
    const target = testsView.querySelector("#quizResultsList");
    if (!target) return;
    const results = appStore.getState().quizResults;
    target.innerHTML = results.length
      ? [...results].reverse().map((result) => `
        <article class="catalog-item"><span class="catalog-item-icon">${result.score}/${result.total}</span>
        <div><h4>${escapeHtml(result.title)}</h4><p>${escapeHtml(result.language)} · ${new Intl.DateTimeFormat("ar", { dateStyle: "medium", timeStyle: "short" }).format(new Date(result.completedAt))}</p></div></article>
      `).join("")
      : `<p class="empty-state">لم تكملي اختبارًا بعد؛ ستظهر النتائج هنا.</p>`;
  }

  function renderSchedule() {
    const schedule = [...appStore.getState().schedule]
      .sort((first, second) => new Date(first.startsAt) - new Date(second.startsAt));
    scheduleView.querySelector("#scheduleList").innerHTML = schedule.length
      ? schedule.map((entry) => `
        <article class="catalog-item"><span class="catalog-item-icon"><i data-lucide="calendar-days"></i></span>
        <div><h4>${escapeHtml(entry.title)}</h4><p>${new Intl.DateTimeFormat("ar", { dateStyle: "full", timeStyle: "short" }).format(new Date(entry.startsAt))}</p></div>
        <button class="catalog-open-btn danger-action" data-remove-schedule="${escapeHtml(entry.id)}">حذف</button></article>
      `).join("")
      : `<p class="empty-state">لا توجد مواعيد مضافة. استخدمي النموذج لإضافة موعدك الأول.</p>`;
    if (window.lucide) window.lucide.createIcons();
  }

  function formatChatDate(value) {
    const date = value?.toDate ? value.toDate() : new Date(value);
    return Number.isFinite(date.getTime())
      ? new Intl.DateTimeFormat("ar", { dateStyle: "short", timeStyle: "short" }).format(date)
      : "الآن";
  }

  function renderChatThread(target, messages, profile) {
    target.innerHTML = messages.length
      ? messages.map((message) => `
        <article class="chat-message ${message.senderId === profile.uid ? "own-message" : ""}">
          <div class="chat-message-heading"><strong>${escapeHtml(message.senderName || "مستخدم")}</strong><time>${escapeHtml(formatChatDate(message.sentAt))}</time></div>
          <p>${escapeHtml(message.text)}</p>
        </article>
      `).join("")
      : `<p class="empty-state">لا توجد رسائل بعد. ابدئي المحادثة.</p>`;
    target.scrollTop = target.scrollHeight;
  }

  function stopChatSubscriptions() {
    [unsubscribePublicMessages, unsubscribeFriendships, unsubscribeBlockedUsers, unsubscribeDirectMessages]
      .forEach((unsubscribe) => {
        if (unsubscribe) unsubscribe();
      });
    unsubscribePublicMessages = null;
    unsubscribeFriendships = null;
    unsubscribeBlockedUsers = null;
    unsubscribeDirectMessages = null;
    currentFriendships = [];
    currentBlockedUsers = [];
    activeFriendshipId = null;
    activeDirectUserUid = null;
    chatProfileUid = null;
    chatProfileReadyUid = null;
    messagesView.querySelector("#directChatPanel").hidden = true;
  }

  function renderFriendships() {
    const profile = appStore.getState().profile;
    const list = messagesView.querySelector("#friendshipsList");
    if (!profile || profile.uid !== chatProfileUid) return;
    const relationships = currentFriendships.filter((friendship) => friendship.status !== "rejected");
    void Promise.all(relationships.map(async (friendship) => {
      const otherUid = friendship.members.find((uid) => uid !== profile.uid);
      const otherUser = await getPublicUserProfile(profile, otherUid);
      return { friendship, otherUid, otherUser };
    })).then((items) => {
      if (appStore.getState().profile?.uid !== profile.uid) return;
      list.innerHTML = items.length
        ? items.map(({ friendship, otherUid, otherUser }) => {
          const name = otherUser?.displayName || otherUid;
          const blocked = currentBlockedUsers.some((item) => item.uid === otherUid);
          const status = friendship.status === "accepted"
            ? blocked ? "محظور من طرفك" : "صديق"
            : friendship.requesterId === profile.uid ? "بانتظار رد الطرف الآخر" : "طلب صداقة وارد";
          const actions = friendship.status === "pending" && friendship.recipientId === profile.uid
            ? `<button class="soft-action" type="button" data-respond-friendship="${escapeHtml(friendship.id)}" data-friendship-status="accepted">قبول</button>
               <button class="text-action" type="button" data-respond-friendship="${escapeHtml(friendship.id)}" data-friendship-status="rejected">رفض</button>`
            : friendship.status === "accepted" && !blocked
              ? `<button class="soft-action" type="button" data-open-direct="${escapeHtml(friendship.id)}" data-other-uid="${escapeHtml(otherUid)}">فتح المحادثة</button>
                 <button class="text-action danger-action" type="button" data-block-user="${escapeHtml(otherUid)}">حظر</button>`
              : "";
          return `<article class="catalog-item friendship-item">
            <span class="catalog-item-icon"><i data-lucide="user-round"></i></span>
            <div><h4>${escapeHtml(name)}</h4><p>${escapeHtml(status)}${otherUser?.photoUrl ? ` · صورة الملف الشخصي متاحة` : ""}</p></div>
            <div class="friendship-actions">${actions}</div>
          </article>`;
        }).join("")
        : `<p class="empty-state">لا توجد صداقات أو طلبات حاليًا. ابحثي عن صديقة ببريدها الإلكتروني.</p>`;
      if (window.lucide) window.lucide.createIcons();
    }).catch((error) => {
      messagesView.querySelector("#friendSearchStatus").textContent = `تعذّر تحميل قائمة الأصدقاء: ${error.message}`;
    });
  }

  function renderBlockedUsers() {
    const profile = appStore.getState().profile;
    const list = messagesView.querySelector("#blockedUsersList");
    if (!profile || profile.uid !== chatProfileUid) return;
    messagesView.querySelector("#blockedUsersStatus").textContent = currentBlockedUsers.length
      ? `${currentBlockedUsers.length} مستخدم محظور.`
      : "لا يوجد مستخدمون محظورون.";
    void Promise.all(currentBlockedUsers.map(async ({ uid }) => {
      const user = await getPublicUserProfile(profile, uid);
      return { uid, name: user?.displayName || uid };
    })).then((users) => {
      if (appStore.getState().profile?.uid !== profile.uid) return;
      list.innerHTML = users.length
        ? users.map(({ uid, name }) => `
          <article class="catalog-item">
            <span class="catalog-item-icon"><i data-lucide="user-round-x"></i></span>
            <div><h4>${escapeHtml(name)}</h4><p>لن يتمكن هذا الحساب من مراسلتك مباشرة.</p></div>
            <button class="soft-action" type="button" data-unblock-user="${escapeHtml(uid)}">إلغاء الحظر</button>
          </article>
        `).join("")
        : `<p class="empty-state">قائمة الحظر فارغة.</p>`;
      if (window.lucide) window.lucide.createIcons();
    }).catch((error) => {
      messagesView.querySelector("#blockedUsersStatus").textContent = `تعذّر تحميل المحظورين: ${error.message}`;
    });
  }

  function startChatSubscriptions(profile) {
    const uid = profile.uid;
    syncChatProfile(profile).then(() => {
      if (chatProfileUid === uid && appStore.getState().profile?.uid === uid) {
        chatProfileReadyUid = uid;
        messagesView.querySelectorAll(".chat-compose, #friendSearchForm").forEach((form) => {
          form.hidden = false;
        });
        messagesView.querySelector("#publicChatStatus").textContent = "";
      }
    }).catch((error) => {
      if (chatProfileUid === uid && appStore.getState().profile?.uid === uid) {
        messagesView.querySelector("#publicChatStatus").textContent = `تعذّر مزامنة ملف المحادثة: ${error.message}`;
      }
    });
    subscribePublicMessages(profile, (messages) => {
      if (appStore.getState().profile?.uid === uid) {
        renderChatThread(messagesView.querySelector("#publicChatMessages"), messages, profile);
      }
    }, (error) => {
      if (appStore.getState().profile?.uid === uid) {
        messagesView.querySelector("#publicChatStatus").textContent = `تعذّر الاتصال بالمحادثة العامة: ${error.message}`;
      }
    }).then((unsubscribe) => {
      if (chatProfileUid === uid) unsubscribePublicMessages = unsubscribe;
      else unsubscribe();
    }).catch((error) => {
      messagesView.querySelector("#publicChatStatus").textContent = `تعذّر تهيئة المحادثة العامة: ${error.message}`;
    });
    subscribeFriendships(profile, (friendships) => {
      if (appStore.getState().profile?.uid !== uid) return;
      currentFriendships = friendships;
      renderFriendships();
    }, (error) => {
      messagesView.querySelector("#friendSearchStatus").textContent = `تعذّر تحميل طلبات الصداقة: ${error.message}`;
    }).then((unsubscribe) => {
      if (chatProfileUid === uid) unsubscribeFriendships = unsubscribe;
      else unsubscribe();
    }).catch((error) => {
      messagesView.querySelector("#friendSearchStatus").textContent = `تعذّر تهيئة قائمة الأصدقاء: ${error.message}`;
    });
    subscribeBlockedUsers(profile, (blockedUsers) => {
      if (appStore.getState().profile?.uid !== uid) return;
      currentBlockedUsers = blockedUsers;
      renderFriendships();
      renderBlockedUsers();
    }, (error) => {
      messagesView.querySelector("#blockedUsersStatus").textContent = `تعذّر تحميل قائمة الحظر: ${error.message}`;
    }).then((unsubscribe) => {
      if (chatProfileUid === uid) unsubscribeBlockedUsers = unsubscribe;
      else unsubscribe();
    }).catch((error) => {
      messagesView.querySelector("#blockedUsersStatus").textContent = `تعذّر تهيئة قائمة الحظر: ${error.message}`;
    });
  }

  function renderMessages() {
    const profile = appStore.getState().profile;
    const allowed = Boolean(profile && !profile.isAnonymous);
    messagesView.querySelector("#chatAuthStatus").textContent = !profile
      ? "سجّلي الدخول بحساب موثّق قبل إرسال الرسائل."
      : profile.isAnonymous
        ? "حساب الضيف لا يمكنه استخدام المحادثات؛ سجّلي الدخول بالبريد أو Google أو الهاتف."
        : `المحادثات مرتبطة بحساب ${profile.name || profile.email}.`;
    messagesView.querySelectorAll(".chat-compose, #friendSearchForm").forEach((form) => {
      form.hidden = !allowed || chatProfileReadyUid !== profile?.uid;
    });
    if (!allowed) {
      stopChatSubscriptions();
      messagesView.querySelector("#publicChatMessages").innerHTML = "";
      messagesView.querySelector("#friendshipsList").innerHTML = "";
      messagesView.querySelector("#blockedUsersList").innerHTML = "";
      messagesView.querySelector("#publicChatStatus").textContent = "";
      return;
    }
    if (chatProfileUid !== profile.uid) {
      stopChatSubscriptions();
      chatProfileUid = profile.uid;
      messagesView.querySelector("#publicChatStatus").textContent = "جارٍ الاتصال بالمحادثة العامة...";
      messagesView.querySelector("#blockedUsersStatus").textContent = "جارٍ تحميل قائمة الحظر...";
      startChatSubscriptions(profile);
    }
  }

  async function openDirectChat(friendshipId, otherUid) {
    const profile = appStore.getState().profile;
    if (!profile || profile.isAnonymous) return;
    if (unsubscribeDirectMessages) unsubscribeDirectMessages();
    unsubscribeDirectMessages = null;
    activeFriendshipId = friendshipId;
    activeDirectUserUid = otherUid;
    const directPanel = messagesView.querySelector("#directChatPanel");
    directPanel.hidden = false;
    messagesView.querySelector("#directChatTitle").textContent = "جارٍ تحميل الملف الشخصي...";
    messagesView.querySelector("#directChatMessages").innerHTML = "";
    messagesView.querySelector("#directChatStatus").textContent = "جارٍ فتح المحادثة الخاصة...";
    try {
      const friend = await getPublicUserProfile(profile, otherUid);
      if (activeFriendshipId !== friendshipId) return;
      messagesView.querySelector("#directChatTitle").textContent = friend?.displayName || "محادثة خاصة";
      subscribeDirectMessages(profile, friendshipId, (messages) => {
        if (activeFriendshipId === friendshipId && appStore.getState().profile?.uid === profile.uid) {
          renderChatThread(messagesView.querySelector("#directChatMessages"), messages, profile);
          messagesView.querySelector("#directChatStatus").textContent = "";
        }
      }, (error) => {
        if (activeFriendshipId === friendshipId) {
          messagesView.querySelector("#directChatStatus").textContent = `تعذّر الوصول للمحادثة: ${error.message}`;
        }
      }).then((unsubscribe) => {
        if (activeFriendshipId === friendshipId) unsubscribeDirectMessages = unsubscribe;
        else unsubscribe();
      }).catch((error) => {
        messagesView.querySelector("#directChatStatus").textContent = `تعذّر فتح المحادثة: ${error.message}`;
      });
    } catch (error) {
      messagesView.querySelector("#directChatStatus").textContent = `تعذّر تحميل بيانات الصديق: ${error.message}`;
    }
  }

  async function loadAdminUsers(reset = false) {
    const profile = appStore.getState().profile;
    const status = adminView.querySelector("#adminUsersStatus");
    if (!isAdminProfile(profile)) {
      if (status) status.textContent = "غير مصرح: الوصول إلى لوحة الإدارة مخصص للأدمن فقط.";
      renderAdminUnauthorizedState();
      return;
    }
    if (isProtectedViewLocked("لوحة الإدارة")) return;
    if (reset) {
      adminUsers = [];
      adminUsersPageToken = null;
    }
    status.textContent = "جارٍ تحميل حسابات المستخدمين...";
    try {
      const result = await listAdminUsers(profile, adminUsersPageToken);
      adminUsers = [...adminUsers, ...result.users];
      adminUsersPageToken = result.nextPageToken || null;
      adminView.querySelector("#loadMoreAdminUsers").hidden = !adminUsersPageToken;
      adminView.querySelector("#adminUsersList").innerHTML = adminUsers.length
        ? adminUsers.map((user) => `
          <article class="catalog-item admin-user-item">
            <div><h4>${escapeHtml(user.displayName || user.email || user.uid)}</h4>
            <p>${escapeHtml(user.email || user.uid)} · ${user.isAdmin ? "أدمن" : "مستخدم"} · ${user.banned ? "محظور" : "نشط"}</p></div>
            <div class="admin-user-actions">
              <button class="soft-action" type="button" data-admin-ban="${escapeHtml(user.uid)}" data-user-banned="${String(user.banned)}">${user.banned ? "إلغاء الحظر" : "حظر"}</button>
              <button class="text-action danger-action" type="button" data-admin-delete="${escapeHtml(user.uid)}">حذف الحساب</button>
            </div>
          </article>
        `).join("")
        : `<p class="empty-state">لا توجد حسابات في هذه الصفحة.</p>`;
      status.textContent = `${adminUsers.length} حسابًا محمّلًا.`;
    } catch (error) {
      status.textContent = `تعذّر تحميل لوحة الإدارة: ${error.message}`;
    }
  }

  const DAILY_DRILL_STORAGE_KEY = "nabd.dailyDrill.v1";
  const DAILY_DRILL_OPTION_LETTERS = ["أ", "ب", "ج"];
  const dailyDrillQuestions = [
    { prompt: "ما معنى كلمة «شكرًا» بالإنجليزية؟", choices: ["Please", "Thank you", "Sorry"], answer: 1 },
    { prompt: "أي عبارة تعني «صباح الخير» بالألمانية؟", choices: ["Gute Nacht", "Guten Morgen", "Guten Abend"], answer: 1 },
    { prompt: "ماذا تعني كلمة «Bonjour» الفرنسية؟", choices: ["مرحبًا", "إلى اللقاء", "شكرًا"], answer: 0 },
    { prompt: "أي كلمة إنجليزية تعني «كتاب»؟", choices: ["Book", "Pen", "Door"], answer: 0 },
    { prompt: "ما عكس كلمة «كبير» في اللغة العربية؟", choices: ["واسع", "صغير", "طويل"], answer: 1 },
    { prompt: "ماذا تعني كلمة «Merci» الفرنسية؟", choices: ["شكرًا", "عفوًا", "مرحبًا"], answer: 0 },
    { prompt: "أي جملة إنجليزية تعني «اسمي لينا»؟", choices: ["I am fine.", "My name is Lina.", "Nice to meet you."], answer: 1 },
    { prompt: "ماذا تعني كلمة «Danke» الألمانية؟", choices: ["شكرًا", "من فضلك", "نعم"], answer: 0 },
    { prompt: "أي كلمة فرنسية تعني «الماء»؟", choices: ["L'eau", "Le pain", "Le livre"], answer: 0 },
    { prompt: "أي كلمة ألمانية تعني «الكتاب»؟", choices: ["Das Buch", "Der Tisch", "Die Tür"], answer: 0 }
  ];

  function dailyDrillDateKey(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
  }

  function getDailyDrillQuestion(date = new Date()) {
    const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
    return dailyDrillQuestions[((dayNumber % dailyDrillQuestions.length) + dailyDrillQuestions.length) % dailyDrillQuestions.length];
  }

  function readDailyDrillState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(DAILY_DRILL_STORAGE_KEY) || "null");
      return {
        streak: Number.isFinite(parsed?.streak) && parsed.streak > 0 ? Math.floor(parsed.streak) : 0,
        lastCompletedDate: typeof parsed?.lastCompletedDate === "string" ? parsed.lastCompletedDate : ""
      };
    } catch (error) {
      return { streak: 0, lastCompletedDate: "" };
    }
  }

  function writeDailyDrillState(state) {
    try {
      localStorage.setItem(DAILY_DRILL_STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      return;
    }
  }

  const DAILY_DRILL_SHARE_URL = "https://lingo-kids-lkt5.vercel.app/";

  function getDailyDrillShareSummary({ completedToday, streak }) {
    const safeStreak = Math.max(0, Math.floor(Number(streak) || 0));
    const streakWord = safeStreak === 1 ? "يوم" : "أيام";
    const summary = [
      "إنجازي في منصة نبض",
      "النتيجة: 1/1",
      `Streak: ${safeStreak} ${streakWord}`
    ].join("\n");
    const fullText = `${summary}\n${DAILY_DRILL_SHARE_URL}`;
    const encodedSummary = encodeURIComponent(summary);
    const encodedFullText = encodeURIComponent(fullText);
    const encodedUrl = encodeURIComponent(DAILY_DRILL_SHARE_URL);
    return {
      eligible: Boolean(completedToday) || safeStreak > 0,
      completedToday: Boolean(completedToday),
      streak: safeStreak,
      streakWord,
      summary,
      fullText,
      links: {
        whatsapp: `https://wa.me/?text=${encodedFullText}`,
        x: `https://x.com/intent/tweet?text=${encodedFullText}`,
        telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedSummary}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedSummary}`
      }
    };
  }

  function getCurrentDailyDrillShareSummary() {
    const state = readDailyDrillState();
    const today = new Date();
    const todayKey = dailyDrillDateKey(today);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const completedToday = state.lastCompletedDate === todayKey;
    const streakAlive = completedToday || state.lastCompletedDate === dailyDrillDateKey(yesterday);
    return getDailyDrillShareSummary({ completedToday, streak: streakAlive ? state.streak : 0 });
  }

  function recordDailyStreakCompletion() {
    const today = new Date();
    const todayKey = dailyDrillDateKey(today);
    const state = readDailyDrillState();
    if (state.lastCompletedDate === todayKey) {
      return { streak: state.streak, streakWord: state.streak === 1 ? "يوم" : "أيام" };
    }
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const nextStreak = state.lastCompletedDate === dailyDrillDateKey(yesterday) ? state.streak + 1 : 1;
    writeDailyDrillState({ streak: nextStreak, lastCompletedDate: todayKey });
    renderDailyDrill();
    return { streak: nextStreak, streakWord: nextStreak === 1 ? "يوم" : "أيام" };
  }

  function dailyDrillShareCardMarkup(summary) {
    const kicker = summary.completedToday ? "تمرين اليوم" : "سلسلة الإنجاز";
    const title = summary.completedToday ? "أحسنت! أنجزت تمرين اليوم" : "سلسلتك اليومية مستمرة";
    const resultNote = summary.completedToday ? "تمرين اليوم مكتمل" : "آخر تمرين مكتمل";
    return `
      <header class="share-card-head">
        <span class="share-card-brand">
          <span class="share-card-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40"><path d="M20 4 33 11v18L20 36 7 29V11Z"/><path d="M20 10v20M13 14l7-4 7 4v12l-7 4-7-4Z"/></svg>
          </span>
          <span class="share-card-brand-copy">
            <strong>نبض</strong>
            <small>منصة تعلّم اللغات</small>
          </span>
        </span>
        <span class="share-card-tag">إنجاز اليوم</span>
      </header>
      <div class="share-card-main">
        <p class="share-card-kicker">${kicker}</p>
        <h3 class="share-card-title">${title}</h3>
        <div class="share-card-stats">
          <div class="share-card-stat">
            <span class="share-card-stat-label">النتيجة</span>
            <strong class="share-card-stat-value" data-share-result>1/1</strong>
            <small class="share-card-stat-note">${resultNote}</small>
          </div>
          <div class="share-card-stat is-streak">
            <span class="share-card-stat-label"><i data-lucide="flame" aria-hidden="true"></i> Streak</span>
            <strong class="share-card-stat-value" data-share-streak>${summary.streak}</strong>
            <small class="share-card-stat-note">${summary.streakWord} متتالية</small>
          </div>
        </div>
      </div>
      <div class="share-card-actions" role="group" aria-label="خيارات مشاركة الإنجاز">
        <button class="share-card-copy" type="button" data-share-copy>
          <i data-lucide="copy" aria-hidden="true"></i>
          <span>نسخ الملخص</span>
        </button>
        <a class="share-card-link" href="${escapeHtml(summary.links.whatsapp)}" target="_blank" rel="noopener noreferrer" data-share-network="whatsapp">
          <i data-lucide="message-circle" aria-hidden="true"></i>
          <span>واتساب</span>
        </a>
        <a class="share-card-link" href="${escapeHtml(summary.links.x)}" target="_blank" rel="noopener noreferrer" data-share-network="x">
          <span class="share-card-glyph" aria-hidden="true">X</span>
          <span>X (تويتر)</span>
        </a>
        <a class="share-card-link" href="${escapeHtml(summary.links.telegram)}" target="_blank" rel="noopener noreferrer" data-share-network="telegram">
          <i data-lucide="send" aria-hidden="true"></i>
          <span>تيليجرام</span>
        </a>
        <a class="share-card-link" href="${escapeHtml(summary.links.facebook)}" target="_blank" rel="noopener noreferrer" data-share-network="facebook">
          <span class="share-card-glyph" aria-hidden="true">f</span>
          <span>فيسبوك</span>
        </a>
      </div>`;
  }

  function renderDailyDrillShare(summary = getCurrentDailyDrillShareSummary(), { expanded } = {}) {
    const shareButton = document.getElementById("dailyDrillShareBtn");
    const shareCard = document.getElementById("dailyDrillShareCard");
    if (!shareButton || !shareCard) return;
    const isOpen = summary.eligible && (expanded ?? shareButton.getAttribute("aria-expanded") === "true");
    shareButton.hidden = !summary.eligible;
    shareButton.setAttribute("aria-expanded", String(isOpen));
    shareCard.hidden = !isOpen;
    shareCard.innerHTML = isOpen ? dailyDrillShareCardMarkup(summary) : "";
  }

  async function copyDailyDrillSummary(text) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        // Fall back to execCommand when clipboard access is blocked.
      }
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    textarea.remove();
    return copied;
  }

  function renderDailyDrill() {
    const questionEl = document.getElementById("dailyDrillQuestion");
    const optionsEl = document.getElementById("dailyDrillOptions");
    const feedbackEl = document.getElementById("dailyDrillFeedback");
    const streakCountEl = document.getElementById("dailyDrillStreakCount");
    const streakBox = document.getElementById("dailyDrillStreak");
    if (!questionEl || !optionsEl || !feedbackEl || !streakCountEl) return;
    const question = getDailyDrillQuestion();
    const state = readDailyDrillState();
    const today = new Date();
    const todayKey = dailyDrillDateKey(today);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const completedToday = state.lastCompletedDate === todayKey;
    const streakAlive = completedToday || state.lastCompletedDate === dailyDrillDateKey(yesterday);
    const visibleStreak = streakAlive ? state.streak : 0;
    streakCountEl.textContent = String(visibleStreak);
    if (streakBox) {
      streakBox.classList.toggle("is-active", visibleStreak > 0);
      streakBox.setAttribute("aria-label", `Streak: ${visibleStreak} ${visibleStreak === 1 ? "يوم" : "أيام"}`);
    }
    renderDailyDrillShare(getDailyDrillShareSummary({ completedToday, streak: visibleStreak }));
    questionEl.textContent = question.prompt;
    optionsEl.innerHTML = question.choices.map((choice, index) => {
      const classes = ["daily-drill-option"];
      if (completedToday) classes.push(index === question.answer ? "is-correct" : "is-dimmed");
      return `<button class="${classes.join(" ")}" type="button" data-drill-choice="${index}"${completedToday ? " disabled" : ""}><span class="daily-drill-option-letter">${DAILY_DRILL_OPTION_LETTERS[index]}</span><span>${escapeHtml(choice)}</span></button>`;
    }).join("");
    feedbackEl.className = "daily-drill-feedback";
    feedbackEl.textContent = completedToday ? "أحسنت! أنجزت تمرين اليوم. عُد غدًا للحفاظ على سلسلتك." : "";
    if (completedToday) feedbackEl.classList.add("is-success");
    if (window.lucide) window.lucide.createIcons();
  }

  document.getElementById("dailyDrillOptions").addEventListener("click", (event) => {
    const button = event.target.closest("[data-drill-choice]");
    if (!button || button.disabled) return;
    const question = getDailyDrillQuestion();
    const state = readDailyDrillState();
    const today = new Date();
    const todayKey = dailyDrillDateKey(today);
    if (state.lastCompletedDate === todayKey) return;
    if (Number(button.dataset.drillChoice) === question.answer) {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const nextStreak = state.lastCompletedDate === dailyDrillDateKey(yesterday) ? state.streak + 1 : 1;
      writeDailyDrillState({ streak: nextStreak, lastCompletedDate: todayKey });
      renderDailyDrill();
      return;
    }
    button.classList.add("is-wrong");
    button.disabled = true;
    recordMistake({
      id: `drill:${dailyDrillQuestions.indexOf(question)}`,
      kind: "drill",
      prompt: question.prompt,
      choices: question.choices,
      answer: question.answer,
      source: "تمرين اليوم"
    });
    const feedbackEl = document.getElementById("dailyDrillFeedback");
    feedbackEl.className = "daily-drill-feedback is-error";
    feedbackEl.textContent = "إجابة غير صحيحة، جرّب خيارًا آخر. أضفنا السؤال إلى «مراجعة أخطائي».";
  });

  let dailyDrillShareCopyTimer;
  const dailyDrillShareButton = document.getElementById("dailyDrillShareBtn");
  const dailyDrillShareCard = document.getElementById("dailyDrillShareCard");
  if (dailyDrillShareButton && dailyDrillShareCard) {
    dailyDrillShareButton.addEventListener("click", () => {
      const summary = getCurrentDailyDrillShareSummary();
      const nextExpanded = dailyDrillShareButton.getAttribute("aria-expanded") !== "true";
      renderDailyDrillShare(summary, { expanded: summary.eligible && nextExpanded });
      if (window.lucide) window.lucide.createIcons();
    });
    dailyDrillShareCard.addEventListener("click", async (event) => {
      const copyButton = event.target.closest("[data-share-copy]");
      if (!copyButton) return;
      const summary = getCurrentDailyDrillShareSummary();
      if (!summary.eligible) return;
      const copied = await copyDailyDrillSummary(summary.fullText);
      if (!copied) {
        showToast("تعذّر نسخ الملخص؛ جرّب مرة أخرى.");
        return;
      }
      showToast("تم نسخ ملخص الإنجاز.");
      const label = copyButton.querySelector("span");
      copyButton.classList.add("is-copied");
      if (label) label.textContent = "تم النسخ";
      window.clearTimeout(dailyDrillShareCopyTimer);
      dailyDrillShareCopyTimer = window.setTimeout(() => {
        if (!copyButton.isConnected) return;
        copyButton.classList.remove("is-copied");
        if (label) label.textContent = "نسخ الملخص";
      }, 2200);
    });
  }

  const MISTAKE_REVIEW_STORAGE_KEY = "nabd.mistakeReview.v1";

  function readMistakes() {
    try {
      const parsed = JSON.parse(localStorage.getItem(MISTAKE_REVIEW_STORAGE_KEY) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item) =>
        item && typeof item.id === "string" && typeof item.prompt === "string" &&
        Array.isArray(item.choices) && item.choices.length > 0 &&
        Number.isInteger(item.answer) && item.answer >= 0 && item.answer < item.choices.length
      );
    } catch (error) {
      return [];
    }
  }

  function writeMistakes(items) {
    try {
      localStorage.setItem(MISTAKE_REVIEW_STORAGE_KEY, JSON.stringify(items));
      return true;
    } catch (error) {
      return false;
    }
  }

  function updateMistakesBadge(count = readMistakes().length) {
    const badge = document.getElementById("mistakesBadge");
    if (badge) {
      badge.textContent = String(count);
      badge.hidden = count === 0;
    }
    const inlineCount = document.getElementById("dailyDrillReviewCount");
    if (inlineCount) {
      inlineCount.textContent = String(count);
      inlineCount.hidden = count === 0;
    }
  }

  function recordMistake(mistake) {
    const items = readMistakes();
    const now = new Date().toISOString();
    const index = items.findIndex((item) => item.id === mistake.id);
    if (index >= 0) {
      const existing = items[index];
      items[index] = {
        ...existing,
        ...mistake,
        missedAt: existing.missedAt || now,
        lastMissedAt: now,
        attempts: (Number(existing.attempts) || 1) + 1
      };
    } else {
      items.push({ ...mistake, missedAt: now, lastMissedAt: now, attempts: 1 });
    }
    if (!writeMistakes(items)) return false;
    renderMistakeReview();
    return true;
  }

  function removeMistake(id) {
    const items = readMistakes();
    const next = items.filter((item) => item.id !== id);
    if (next.length === items.length) return false;
    if (!writeMistakes(next)) return false;
    renderMistakeReview();
    return true;
  }

  function refreshMistakeReviewUI() {
    renderMistakeReview();
  }

  function renderMistakeReview() {
    const listEl = mistakesView.querySelector("#mistakeReviewList");
    const countEl = mistakesView.querySelector("#mistakeReviewCount");
    if (!listEl || !countEl) return;
    const items = readMistakes().sort((first, second) =>
      new Date(second.lastMissedAt || second.missedAt || 0) - new Date(first.lastMissedAt || first.missedAt || 0));
    updateMistakesBadge(items.length);
    countEl.textContent = items.length
      ? `لديك ${formatArabicCount(items.length, "عنصر واحد", "عنصران", "عناصر", "عنصرًا")} للمراجعة حتى تتقنه.`
      : "";
    if (!items.length) {
      listEl.innerHTML = `
        <div class="empty-state mistake-review-empty">
          <span class="mistake-review-empty-icon" aria-hidden="true"><i data-lucide="circle-check"></i></span>
          <p>لا توجد أخطاء للمراجعة حتى الآن. عندما تخطئ في سؤال في «تمرين اليوم» أو في أحد الاختبارات سيظهر هنا تلقائيًا لتعيد المحاولة وتتقنه.</p>
          <div class="mistake-review-empty-actions">
            <button class="catalog-open-btn" type="button" data-go-view="الرئيسية">اذهب إلى تمرين اليوم</button>
            <button class="catalog-open-btn" type="button" data-go-view="الاختبارات">تصفّح الاختبارات</button>
          </div>
        </div>`;
      if (window.lucide) window.lucide.createIcons();
      return;
    }
    listEl.innerHTML = items.map((item) => {
      const isDrill = item.kind === "drill";
      const meta = isDrill
        ? "سؤال من تمرين اليوم"
        : [item.source, item.context].filter(Boolean).join(" · ");
      return `
        <article class="mistake-card" data-mistake-id="${escapeHtml(item.id)}">
          <div class="mistake-card-head">
            <span class="mistake-source ${isDrill ? "is-drill" : "is-quiz"}">
              <i data-lucide="${isDrill ? "timer" : "clipboard-check"}" aria-hidden="true"></i>
              ${isDrill ? "تمرين اليوم" : "اختبار"}
            </span>
            <span class="mistake-context">${escapeHtml(meta)}</span>
          </div>
          <h3 class="mistake-prompt">${escapeHtml(item.prompt)}</h3>
          <div class="mistake-choices" role="group" aria-label="خيارات الإجابة" hidden>
            ${item.choices.map((choice, index) => `
              <button class="mistake-choice" type="button" data-mistake-choice="${index}">
                <span class="mistake-choice-letter">${DAILY_DRILL_OPTION_LETTERS[index] || index + 1}</span>
                <span>${escapeHtml(choice)}</span>
              </button>
            `).join("")}
          </div>
          <p class="mistake-feedback" role="status" aria-live="polite"></p>
          <div class="mistake-card-foot">
            <button class="primary-btn mistake-retry-btn" type="button" data-retry-mistake="${escapeHtml(item.id)}" aria-expanded="false">
              <i data-lucide="rotate-ccw" aria-hidden="true"></i> إعادة المحاولة
            </button>
          </div>
        </article>
      `;
    }).join("");
    if (window.lucide) window.lucide.createIcons();
  }

  mistakesView.addEventListener("click", (event) => {
    const retryButton = event.target.closest("[data-retry-mistake]");
    if (retryButton) {
      const card = retryButton.closest(".mistake-card");
      const choicesEl = card?.querySelector(".mistake-choices");
      if (!choicesEl) return;
      const willShow = choicesEl.hidden;
      choicesEl.hidden = !willShow;
      retryButton.setAttribute("aria-expanded", String(willShow));
      if (willShow) {
        const feedbackEl = card.querySelector(".mistake-feedback");
        if (feedbackEl) {
          feedbackEl.className = "mistake-feedback";
          feedbackEl.textContent = "";
        }
        choicesEl.querySelector(".mistake-choice:not(:disabled)")?.focus();
      }
      return;
    }
    const choiceButton = event.target.closest("[data-mistake-choice]");
    if (!choiceButton || choiceButton.disabled) return;
    const card = choiceButton.closest(".mistake-card");
    const item = readMistakes().find((entry) => entry.id === card?.dataset.mistakeId);
    if (!card || !item) return;
    const choicesEl = card.querySelector(".mistake-choices");
    const feedbackEl = card.querySelector(".mistake-feedback");
    const cardRetryButton = card.querySelector("[data-retry-mistake]");
    if (Number(choiceButton.dataset.mistakeChoice) === item.answer) {
      choiceButton.classList.add("is-correct");
      choicesEl.querySelectorAll(".mistake-choice").forEach((button) => { button.disabled = true; });
      if (feedbackEl) {
        feedbackEl.className = "mistake-feedback is-success";
        feedbackEl.textContent = "أحسنت! إجابة صحيحة، تم إتقان هذا العنصر وحذفه من قائمة المراجعة.";
      }
      if (cardRetryButton) {
        cardRetryButton.disabled = true;
        cardRetryButton.setAttribute("aria-expanded", "false");
      }
      showToast("أحسنت! أتقنت العنصر وحُذف من «مراجعة أخطائي».");
      window.setTimeout(() => {
        if (removeMistake(item.id)) return;
        showToast("تعذّر حفظ التقدم. حاول مرة أخرى.");
        refreshMistakeReviewUI();
      }, 650);
      return;
    }
    choiceButton.classList.add("is-wrong");
    choiceButton.disabled = true;
    if (feedbackEl) {
      feedbackEl.className = "mistake-feedback is-error";
      feedbackEl.textContent = "إجابة غير صحيحة، حاول مرة أخرى.";
    }
  });

  const DAILY_LIFE_VIEW = "مواقف وحياة يومية";
  const DAILY_LIFE_STORAGE_KEY = "nabd.dailyLife.v1";
  const DAILY_LIFE_SITUATIONS = [
    {
      id: "travel",
      title: "في المطار والسفر",
      emoji: "✈️",
      summary: "جمل تحتاجها عند السفر والطيران والوصول إلى وجهتك.",
      phrases: [
        { ar: "أين بوابة المغادرة؟", en: "Where is the departure gate?", de: "Wo ist der Abflugsteig?", fr: "Où est la porte d'embarquement ?" },
        { ar: "متى تقلع الطائرة؟", en: "What time does the plane take off?", de: "Wann startet das Flugzeug?", fr: "À quelle heure l'avion décolle-t-il ?" },
        { ar: "أحتاج إلى بطاقة الصعود إلى الطائرة.", en: "I need my boarding pass.", de: "Ich brauche meine Bordkarte.", fr: "J'ai besoin de ma carte d'embarquement." }
      ],
      lessons: [
        { audience: "adults", levelId: "elementary", lessonId: "directions" },
        { audience: "adults", levelId: "intermediate", lessonId: "past-experiences" }
      ],
      readings: {
        ar: ["ar-adult-tide-atlas-001", "adult-novel-adventure-04"],
        en: ["en-adult-tide-atlas-001", "demo-en-adults"],
        de: ["de-adult-tide-atlas-001", "demo-de-adults"],
        fr: ["fr-adult-tide-atlas-001", "demo-fr-adults"]
      }
    },
    {
      id: "hotel",
      title: "في الفندق والتنقل",
      emoji: "🏨",
      summary: "جمل للحجز وتسجيل الخروج والسؤال عن الطريق والمواصلات.",
      phrases: [
        { ar: "لديّ حجز باسم…", en: "I have a reservation under the name…", de: "Ich habe eine Reservierung auf den Namen …", fr: "J'ai une réservation au nom de …" },
        { ar: "في أي ساعة موعد تسجيل الخروج؟", en: "What time is check-out?", de: "Um wie viel Uhr ist der Check-out?", fr: "À quelle heure est le check-out ?" },
        { ar: "هل يوجد قرب الفندق محطة مترو؟", en: "Is there a metro station near the hotel?", de: "Gibt es eine U-Bahn-Station in der Nähe des Hotels?", fr: "Y a-t-il une station de métro près de l'hôtel ?" },
        { ar: "هل هذا القطار متجه إلى وسط المدينة؟", en: "Does this train go to the city center?", de: "Fährt dieser Zug ins Stadtzentrum?", fr: "Ce train va-t-il au centre-ville ?" }
      ],
      lessons: [
        { audience: "adults", levelId: "elementary", lessonId: "daily-routine" },
        { audience: "adults", levelId: "elementary", lessonId: "directions" }
      ],
      readings: {
        ar: ["adult-novel-mystery-01", "demo-ar-adults"],
        en: ["en-adult-tide-atlas-001", "demo-en-adults"],
        de: ["de-adult-tide-atlas-001", "demo-de-adults"],
        fr: ["fr-adult-tide-atlas-001", "demo-fr-adults"]
      }
    },
    {
      id: "work",
      title: "في العمل والاجتماعات",
      emoji: "💼",
      summary: "جمل للمواعيد والاجتماعات وتأجيل أي موعد وإرسال التقارير.",
      phrases: [
        { ar: "لديّ اجتماع في الساعة العاشرة.", en: "I have a meeting at ten o'clock.", de: "Ich habe um zehn Uhr eine Besprechung.", fr: "J'ai une réunion à dix heures." },
        { ar: "هل يمكننا تأجيل الموعد إلى الغد؟", en: "Can we postpone the appointment to tomorrow?", de: "Können wir den Termin auf morgen verschieben?", fr: "Pouvons-nous reporter le rendez-vous à demain ?" },
        { ar: "سأرسل لك التقرير قبل نهاية اليوم.", en: "I will send you the report before the end of the day.", de: "Ich schicke Ihnen den Bericht vor Ende des Tages.", fr: "Je vous enverrai le rapport avant la fin de la journée." }
      ],
      lessons: [
        { audience: "adults", levelId: "elementary", lessonId: "daily-routine" },
        { audience: "adults", levelId: "advanced", lessonId: "formal-discussion" }
      ],
      readings: {
        ar: ["demo-ar-adults", "adult-novel-drama-03"],
        en: ["demo-en-adults", "en-adult-tide-atlas-001"],
        de: ["demo-de-adults", "de-adult-tide-atlas-001"],
        fr: ["demo-fr-adults", "fr-adult-tide-atlas-001"]
      }
    },
    {
      id: "interview",
      title: "مقابلة العمل",
      emoji: "🤝",
      summary: "جمل للتعريف بنفسك والخبرة والسؤال عن الفريق والنتيجة.",
      phrases: [
        { ar: "أنا مهتم بهذه الوظيفة.", en: "I am interested in this position.", de: "Ich interessiere mich für diese Stelle.", fr: "Ce poste m'intéresse." },
        { ar: "لديّ خبرة ثلاث سنوات في المجال.", en: "I have three years of experience in this field.", de: "Ich habe drei Jahre Erfahrung in diesem Bereich.", fr: "J'ai trois ans d'expérience dans ce domaine." },
        { ar: "هل يمكنك إخباري المزيد عن الفريق؟", en: "Can you tell me more about the team?", de: "Können Sie mir mehr über das Team erzählen?", fr: "Pouvez-vous m'en dire plus sur l'équipe ?" },
        { ar: "متى يمكنني معرفة النتيجة؟", en: "When can I find out the result?", de: "Wann erfahre ich das Ergebnis?", fr: "Quand pourrai-je connaître le résultat ?" }
      ],
      lessons: [
        { audience: "adults", levelId: "beginner", lessonId: "introductions" },
        { audience: "adults", levelId: "intermediate", lessonId: "past-experiences" },
        { audience: "adults", levelId: "intermediate", lessonId: "expressing-opinions" }
      ],
      readings: {
        ar: ["demo-ar-adults", "adult-novel-drama-06"],
        en: ["demo-en-adults", "en-adult-tide-atlas-001"],
        de: ["demo-de-adults", "de-adult-tide-atlas-001"],
        fr: ["demo-fr-adults", "fr-adult-tide-atlas-001"]
      }
    },
    {
      id: "cafe",
      title: "في المقهى والمطعم",
      emoji: "☕",
      summary: "جمل لطلب الطعام والشراب وسؤال الحساب.",
      phrases: [
        { ar: "أريد كوبًا من القهوة من فضلك.", en: "I would like a cup of coffee, please.", de: "Ich hätte gern eine Tasse Kaffee, bitte.", fr: "Je voudrais une tasse de café, s'il vous plaît." },
        { ar: "هل لديكم طعام نباتي؟", en: "Do you have any vegetarian food?", de: "Haben Sie vegetarische Gerichte?", fr: "Avez-vous des plats végétariens ?" },
        { ar: "الحساب من فضلك.", en: "The bill, please.", de: "Die Rechnung, bitte.", fr: "L'addition, s'il vous plaît." }
      ],
      lessons: [
        { audience: "adults", levelId: "beginner", lessonId: "daily-words" },
        { audience: "adults", levelId: "elementary", lessonId: "daily-routine" }
      ],
      readings: {
        ar: ["adult-novel-romance-01", "kids-novel-35"],
        en: ["demo-en-adults", "demo-en-children"],
        de: ["demo-de-adults", "demo-de-children"],
        fr: ["demo-fr-adults", "demo-fr-children"]
      }
    },
    {
      id: "shopping",
      title: "في التسوق",
      emoji: "🛍️",
      summary: "جمل للسؤال عن السعر والمقاس وتجربة الملابس والدفع.",
      phrases: [
        { ar: "كم سعر هذا؟", en: "How much does this cost?", de: "Wie viel kostet das?", fr: "Combien ça coûte ?" },
        { ar: "هل يمكنني تجربته؟", en: "Can I try it on?", de: "Kann ich das anprobieren?", fr: "Puis-je l'essayer ?" },
        { ar: "هل لديكم مقاس أكبر؟", en: "Do you have a larger size?", de: "Haben Sie eine größere Größe?", fr: "Avez-vous une taille plus grande ?" },
        { ar: "هل تقبلون البطاقات؟", en: "Do you accept cards?", de: "Akzeptieren Sie Karten?", fr: "Acceptez-vous les cartes ?" }
      ],
      lessons: [
        { audience: "adults", levelId: "beginner", lessonId: "daily-words" },
        { audience: "adults", levelId: "elementary", lessonId: "directions" }
      ],
      readings: {
        ar: ["kids-novel-24", "adult-novel-drama-05"],
        en: ["en-kids-wind-library-001", "demo-en-children"],
        de: ["de-kids-wind-library-001", "demo-de-children"],
        fr: ["fr-kids-wind-library-001", "demo-fr-children"]
      }
    }
  ];

  function readDailyLifeLanguage() {
    try {
      const saved = JSON.parse(localStorage.getItem(DAILY_LIFE_STORAGE_KEY) || "{}")?.language;
      if (languages.some((item) => item.id === saved)) return saved;
    } catch (error) {
      // تجاهل التخزين غير المتاح أو التالف
    }
    const preferred = appStore.getState().languages?.adults;
    return preferred && preferred !== "ar" ? preferred : "en";
  }

  function saveDailyLifeLanguage(languageId) {
    try {
      localStorage.setItem(DAILY_LIFE_STORAGE_KEY, JSON.stringify({ language: languageId }));
    } catch (error) {
      // تجاهل التخزين غير المتاح
    }
  }

  let dailyLifeLanguage = readDailyLifeLanguage();
  const openDailyLifeTranslations = new Set();

  function findDailyLifeReading(readingId) {
    const story = getStoryCollection().find((item) => item.id === readingId && isNovelPublic(item));
    if (story) return { kind: "story", item: story };
    const novel = getNovelCollection().find((item) => item.id === readingId && isNovelPublic(item));
    if (novel) return { kind: "novel", item: novel };
    return null;
  }

  function renderDailyLife() {
    if (activeSpeakButton && dailyLifeView.contains(activeSpeakButton)) stopActiveSpeech();
    if (!languages.some((item) => item.id === dailyLifeLanguage)) {
      dailyLifeLanguage = readDailyLifeLanguage();
    }
    const language = languages.find((item) => item.id === dailyLifeLanguage) || languages[1];
    const select = dailyLifeView.querySelector("#dailyLifeLanguage");
    if (select) select.value = language.id;
    const countEl = dailyLifeView.querySelector("#dailyLifeReadingsCount");
    if (countEl) countEl.textContent = String(getPublishedReadingCounts().total);
    const listEl = dailyLifeView.querySelector("#dailyLifeList");
    if (!listEl) return;
    const isArabic = language.id === "ar";
    const translationLang = isArabic ? "en" : "ar";
    const translationTag = isArabic ? "الترجمة بالإنجليزية" : "الترجمة بالعربية";
    listEl.innerHTML = DAILY_LIFE_SITUATIONS.map((situation) => {
      const phrasesHtml = situation.phrases.map((phrase, index) => {
        const key = `${situation.id}-${index}`;
        const text = phrase[language.id] || "";
        const translation = phrase[translationLang] || "";
        const isOpen = openDailyLifeTranslations.has(key);
        const translationId = `dailyLifeTranslation-${key}`;
        return `
          <div class="situation-phrase-item">
            <p class="situation-text" lang="${language.id}" dir="${isArabic ? "rtl" : "ltr"}">${escapeHtml(text)}</p>
            <div class="situation-phrase-actions">
              <button class="soft-action situation-listen-btn" type="button" data-speak="${escapeHtml(text)}" data-language="${escapeHtml(language.speechCode)}" data-idle-label="استمع" aria-pressed="false">
                <i data-lucide="volume-2" aria-hidden="true"></i> <span data-speak-label>استمع</span>
              </button>
              <button class="soft-action situation-translate-btn${isOpen ? " is-open" : ""}" type="button" data-toggle-translation="${key}" aria-expanded="${isOpen ? "true" : "false"}" aria-controls="${translationId}">
                <i data-lucide="languages" aria-hidden="true"></i> <span data-translation-label>${isOpen ? "إخفاء الترجمة" : "إظهار الترجمة"}</span>
              </button>
            </div>
            <div class="situation-translation" id="${translationId}" data-translation-text="${key}"${isOpen ? "" : " hidden"}>
              <span class="situation-translation-tag">${translationTag}</span>
              <p lang="${translationLang}" dir="${translationLang === "ar" ? "rtl" : "ltr"}">${escapeHtml(translation)}</p>
            </div>
          </div>`;
      }).join("");
      const lessonLinksHtml = situation.lessons.map((ref) => {
        try {
          const { course, level } = getManagedCourseLevel(ref.audience, language.id, ref.levelId);
          const lesson = level.lessons.find((item) => item.id === ref.lessonId);
          if (!lesson) return "";
          return `
            <button class="situation-link is-lesson" type="button" data-situation-lesson="${ref.audience}|${ref.levelId}|${ref.lessonId}">
              <span>
                <span class="situation-link-kicker"><i data-lucide="graduation-cap" aria-hidden="true"></i> ${escapeHtml(course.language)} · ${escapeHtml(level.label)}</span>
                <strong>${escapeHtml(lesson.title)}</strong>
              </span>
              <i data-lucide="arrow-left" aria-hidden="true"></i>
            </button>`;
        } catch (error) {
          return "";
        }
      }).join("");
      const readingLinksHtml = (situation.readings?.[language.id] || []).map((readingId) => {
        const entry = findDailyLifeReading(readingId);
        if (!entry) return "";
        const { kind, item } = entry;
        const meta = [
          kind === "story" ? "قصة" : "رواية",
          item.audience === "children" ? "للأطفال" : "للكبار",
          item.level
        ].filter(Boolean).join(" · ");
        return `
          <button class="situation-link is-reading" type="button" data-situation-reading="${kind}|${escapeHtml(item.id)}">
            <span>
              <span class="situation-link-kicker"><i data-lucide="${kind === "story" ? "book-heart" : "book-open"}" aria-hidden="true"></i> ${escapeHtml(meta)}</span>
              <strong>${escapeHtml(item.title)}</strong>
            </span>
            <i data-lucide="arrow-left" aria-hidden="true"></i>
          </button>`;
      }).join("");
      return `
        <article class="situation-card" aria-labelledby="situationTitle-${situation.id}">
          <div class="situation-card-head">
            <span class="situation-emoji" aria-hidden="true">${situation.emoji}</span>
            <div>
              <h3 id="situationTitle-${situation.id}">${escapeHtml(situation.title)}</h3>
              <p class="situation-summary">${escapeHtml(situation.summary)}</p>
            </div>
          </div>
          <div class="situation-phrases">${phrasesHtml}</div>
          <div class="situation-links">
            <div class="situation-link-group">
              <h4><i data-lucide="graduation-cap" aria-hidden="true"></i> دروس مرتبطة من المنهج</h4>
              <div class="situation-link-list">${lessonLinksHtml || '<p class="situation-link-empty">لا توجد دروس مرتبطة متاحة لهذه اللغة.</p>'}</div>
            </div>
            <div class="situation-link-group">
              <h4><i data-lucide="library" aria-hidden="true"></i> قراءات مرتبطة من القراءات المنشورة</h4>
              <div class="situation-link-list">${readingLinksHtml || '<p class="situation-link-empty">لا توجد قراءات مرتبطة متاحة لهذه اللغة بعد.</p>'}</div>
            </div>
          </div>
        </article>`;
    }).join("");
    if (window.lucide) window.lucide.createIcons();
  }

  dailyLifeView.addEventListener("click", (event) => {
    const translateButton = event.target.closest("[data-toggle-translation]");
    if (translateButton) {
      const key = translateButton.dataset.toggleTranslation;
      const translationEl = dailyLifeView.querySelector(`[data-translation-text="${key}"]`);
      if (!translationEl) return;
      const willShow = translationEl.hidden;
      translationEl.hidden = !willShow;
      translateButton.classList.toggle("is-open", willShow);
      translateButton.setAttribute("aria-expanded", String(willShow));
      const label = translateButton.querySelector("[data-translation-label]");
      if (label) label.textContent = willShow ? "إخفاء الترجمة" : "إظهار الترجمة";
      if (willShow) openDailyLifeTranslations.add(key);
      else openDailyLifeTranslations.delete(key);
      return;
    }
    const lessonButton = event.target.closest("[data-situation-lesson]");
    if (lessonButton) {
      try {
        const [audience, levelId, lessonId] = lessonButton.dataset.situationLesson.split("|");
        appStore.setCurrentLevel({
          audience,
          languageId: dailyLifeLanguage,
          levelId,
          rootView: DAILY_LIFE_VIEW,
          returnView: DAILY_LIFE_VIEW
        });
        openLesson(lessonId);
      } catch (error) {
        showToast(error.message);
      }
      return;
    }
    const readingButton = event.target.closest("[data-situation-reading]");
    if (readingButton) {
      const [kind, ...idParts] = readingButton.dataset.situationReading.split("|");
      const readingId = idParts.join("|");
      const openReading = kind === "story" ? openStory : openNovel;
      void openReading(readingId, DAILY_LIFE_VIEW, DAILY_LIFE_VIEW)
        .catch((error) => showToast(error.message));
    }
  });

  dailyLifeView.querySelector("#dailyLifeLanguage").addEventListener("change", (event) => {
    const nextLanguage = event.target.value;
    if (!languages.some((item) => item.id === nextLanguage)) return;
    dailyLifeLanguage = nextLanguage;
    saveDailyLifeLanguage(nextLanguage);
    renderDailyLife();
  });

  /* ----- حكايات رمضانية قبل النوم: مشغّل الحكايات الصوتية ----- */

  const RAMADAN_QUIZ_LETTERS = ["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح"];

  function readRamadanProgress() {
    try {
      const parsed = JSON.parse(localStorage.getItem(RAMADAN_PROGRESS_STORAGE_KEY) || "{}");
      const completed = parsed && typeof parsed.completed === "object" && !Array.isArray(parsed.completed) ? parsed.completed : {};
      return { completed };
    } catch (error) {
      return { completed: {} };
    }
  }

  function writeRamadanProgress(progress) {
    try {
      localStorage.setItem(RAMADAN_PROGRESS_STORAGE_KEY, JSON.stringify({ completed: progress?.completed || {} }));
    } catch (error) {
      // تجاهل التخزين غير المتاح.
    }
  }

  function isRamadanEpisodeCompleted(episodeId) {
    if (!episodeId) return false;
    return Boolean(readRamadanProgress().completed?.[episodeId]);
  }

  function countCompletedRamadanEpisodes(episodes = getVisibleRamadanEpisodes(ramadanEpisodes)) {
    const completed = readRamadanProgress().completed || {};
    return episodes.filter((episode) => Boolean(completed[episode.id])).length;
  }

  function markRamadanEpisodeCompleted(episodeId) {
    if (!episodeId) return;
    const progress = readRamadanProgress();
    if (!progress.completed[episodeId]) {
      progress.completed[episodeId] = new Date().toISOString();
      writeRamadanProgress(progress);
    }
  }

  function getRamadanEpisodeById(episodeId) {
    return getVisibleRamadanEpisodes(ramadanEpisodes).find((episode) => episode.id === episodeId) || null;
  }

  function getActiveRamadanEpisode() {
    return getRamadanEpisodeById(ramadanActiveEpisodeId);
  }

  function getRamadanSeasonStart() {
    return normalizeRamadanSeasonStart(adminSectionsConfig?.ramadanSeasonStart) || RAMADAN_SEASON_START;
  }

  function isRamadanEpisodeLocked(episode) {
    return !isRamadanEpisodeUnlocked(episode, { now: new Date(), seasonStart: getRamadanSeasonStart() });
  }

  function formatRamadanDate(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
    try {
      return new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(date);
    } catch (error) {
      return `${date.getUTCDate()}/${date.getUTCMonth() + 1}/${date.getUTCFullYear()}`;
    }
  }

  function formatRamadanClock(totalSeconds) {
    const safe = Math.max(0, Math.round(Number(totalSeconds) || 0));
    const minutes = Math.floor(safe / 60);
    const seconds = safe % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  function formatRamadanDaysLeft(days) {
    const safe = Math.max(0, Math.round(Number(days) || 0));
    if (safe === 1) return "يوم واحد";
    if (safe === 2) return "يومان";
    if (safe <= 10) return `${safe} أيام`;
    return `${safe} يومًا`;
  }

  function ramadanSegmentStartSeconds(episode, index) {
    const segments = episode?.segments || [];
    const upto = segments.slice(0, Math.max(0, Math.min(index, segments.length)));
    if (!upto.length) return 0;
    return estimateRamadanEpisodeSeconds(upto) + RAMADAN_SEGMENT_PAUSE_MS / 1000;
  }

  function ramadanLocalDayKey(now = new Date()) {
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }

  function refreshRamadanAfterDayChange() {
    const key = ramadanLocalDayKey();
    if (key === ramadanUnlockDayKey) return;
    ramadanUnlockDayKey = key;
    if (appStore.getState().activeView === RAMADAN_VIEW) renderRamadan();
  }

  function scheduleRamadanUnlockWatcher() {
    ramadanUnlockDayKey = ramadanLocalDayKey();
    if (ramadanNextUnlockTimer === null) {
      ramadanNextUnlockTimer = window.setInterval(refreshRamadanAfterDayChange, 30000);
    }
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) refreshRamadanAfterDayChange();
    });
  }

  function setRamadanStatus(message, tone = "") {
    const status = ramadanView.querySelector("#ramadanStatus");
    if (!status) return;
    status.textContent = message || "";
    status.classList.toggle("is-error", tone === "error");
    status.classList.toggle("is-success", tone === "success");
  }

  function clearRamadanTimers() {
    if (ramadanAdvanceTimer !== null) {
      window.clearTimeout(ramadanAdvanceTimer);
      ramadanAdvanceTimer = null;
    }
    if (ramadanSegmentWatchdogTimer !== null) {
      window.clearTimeout(ramadanSegmentWatchdogTimer);
      ramadanSegmentWatchdogTimer = null;
    }
    if (ramadanProgressTimer !== null) {
      window.clearInterval(ramadanProgressTimer);
      ramadanProgressTimer = null;
    }
  }

  function updateRamadanProgressClock() {
    const episode = getActiveRamadanEpisode();
    if (!episode || !episode.segments.length) return;
    const total = Math.max(1, estimateRamadanEpisodeSeconds(episode));
    const index = Math.min(Math.max(ramadanSegmentIndex, 0), episode.segments.length - 1);
    let elapsed = ramadanSegmentStartSeconds(episode, index);
    if (ramadanPlaying && ramadanSegmentStartedAt) {
      const segmentEstimate = Math.max(1, estimateRamadanEpisodeSeconds([episode.segments[index]]));
      const ratio = Math.min(1, Math.max(0, (Date.now() - ramadanSegmentStartedAt) / (segmentEstimate * 1000)));
      elapsed += ratio * segmentEstimate;
    }
    elapsed = Math.min(total, Math.max(0, elapsed));
    const fill = ramadanView.querySelector("#ramadanProgressFill");
    if (fill) fill.style.width = `${Math.round((elapsed / total) * 100)}%`;
    const clock = ramadanView.querySelector("#ramadanProgressTime");
    if (clock) clock.textContent = `${formatRamadanClock(elapsed)} / ${formatRamadanClock(total)}`;
  }

  function startRamadanProgressClock() {
    if (ramadanProgressTimer !== null) window.clearInterval(ramadanProgressTimer);
    updateRamadanProgressClock();
    ramadanProgressTimer = window.setInterval(updateRamadanProgressClock, 1000);
  }

  function syncRamadanPlayButton() {
    const episode = getActiveRamadanEpisode();
    const button = ramadanView.querySelector("#ramadanPlayToggle");
    if (button) {
      const playing = ramadanPlaying;
      button.hidden = ramadanPhase !== "listen" || !episode;
      button.classList.toggle("is-playing", playing);
      button.setAttribute("aria-pressed", String(playing));
      button.innerHTML = `<i data-lucide="${playing ? "circle-pause" : "headphones"}" aria-hidden="true"></i> <span>${playing ? "إيقاف" : "استماع"}</span>`;
      if (window.lucide) window.lucide.createIcons();
    }
    const hint = ramadanView.querySelector("#ramadanPlayHint");
    if (hint) {
      const total = episode?.segments.length || 0;
      hint.textContent = ramadanPlaying
        ? `جارٍ الاستماع: يُقرأ المقطع ${Math.min(ramadanSegmentIndex + 1, total)} من ${total} بصوت هادئ، ثم ينتقل تلقائيًا إلى المقطع التالي...`
        : "اضغط «استماع» لسماع الحكاية كاملة بصوت هادئ، أو تنقّل بين المقاطع بزرّي السابق والتالي.";
    }
    if (!ramadanPlaying) updateRamadanProgressClock();
  }

  function stopRamadanPlayback({ silent = false } = {}) {
    const wasPlaying = ramadanPlaying;
    ramadanPlaying = false;
    ramadanPlayToken += 1;
    ramadanSegmentStartedAt = 0;
    clearRamadanTimers();
    if (wasPlaying) stopSpeaking();
    syncRamadanPlayButton();
    if (!silent) setRamadanStatus("تم إيقاف الاستماع. اضغط «استماع» لمتابعة الحكاية من هذا المقطع.", "");
  }

  function getRamadanLiveStreak() {
    const state = readDailyDrillState();
    if (!state.streak) return 0;
    const today = new Date();
    const todayKey = dailyDrillDateKey(today);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const alive = state.lastCompletedDate === todayKey || state.lastCompletedDate === dailyDrillDateKey(yesterday);
    return alive ? state.streak : 0;
  }

  function buildRamadanShareSummary(episode) {
    const visible = getVisibleRamadanEpisodes(ramadanEpisodes);
    const completedCount = countCompletedRamadanEpisodes(visible);
    const streak = getRamadanLiveStreak();
    const streakWord = streak === 1 ? "يوم" : "أيام";
    const childName = episode.childName || "";
    const quizNote = ramadanQuizResult === "correct"
      ? "إجابة صحيحة على سؤال النهاية"
      : episode.quiz
        ? "تم إكمال الحكاية"
        : "كل المقاطع مكتملة";
    const summary = [
      "إنجازي في منصة نبض",
      `أكملت حكاية «${episode.title}» من حكايات رمضانية قبل النوم`,
      childName ? `اسم الطفل: ${childName}` : "",
      `المقاطع: ${episode.segments.length}/${episode.segments.length} · ${quizNote}`,
      `Streak: ${streak} ${streakWord}`,
      `حكايات رمضان المكتملة: ${completedCount} من ${visible.length}`
    ].filter(Boolean).join("\n");
    const fullText = `${summary}\n${DAILY_DRILL_SHARE_URL}`;
    const encodedFullText = encodeURIComponent(fullText);
    const encodedSummary = encodeURIComponent(summary);
    const encodedUrl = encodeURIComponent(DAILY_DRILL_SHARE_URL);
    return {
      episodeTitle: episode.title,
      childName,
      segmentsCount: episode.segments.length,
      completedCount,
      totalCount: visible.length,
      streak,
      streakWord,
      quizNote,
      summary,
      fullText,
      links: {
        whatsapp: `https://wa.me/?text=${encodedFullText}`,
        x: `https://x.com/intent/tweet?text=${encodedFullText}`,
        telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedSummary}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedSummary}`
      }
    };
  }

  function ramadanShareCardMarkup(summary) {
    return `
      <header class="share-card-head">
        <span class="share-card-brand">
          <span class="share-card-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40"><path d="M20 4 33 11v18L20 36 7 29V11Z"/><path d="M20 10v20M13 14l7-4 7 4v12l-7 4-7-4Z"/></svg>
          </span>
          <span class="share-card-brand-copy">
            <strong>نبض</strong>
            <small>منصة تعلّم اللغات</small>
          </span>
        </span>
        <span class="share-card-tag">إنجاز الحكاية</span>
      </header>
      <div class="share-card-main">
        <p class="share-card-kicker">حكايات رمضانية قبل النوم</p>
        <h3 class="share-card-title">${summary.childName ? `أكمل ${escapeHtml(summary.childName)} حكاية «${escapeHtml(summary.episodeTitle)}»` : `أكملت حكاية «${escapeHtml(summary.episodeTitle)}»`}</h3>
        <div class="share-card-stats">
          <div class="share-card-stat">
            <span class="share-card-stat-label">المقاطع</span>
            <strong class="share-card-stat-value" data-share-result>${summary.segmentsCount}/${summary.segmentsCount}</strong>
            <small class="share-card-stat-note">${escapeHtml(summary.quizNote)}</small>
          </div>
          <div class="share-card-stat">
            <span class="share-card-stat-label"><i data-lucide="moon-star" aria-hidden="true"></i> حكايات رمضان</span>
            <strong class="share-card-stat-value" data-ramadan-completed-count>${summary.completedCount}</strong>
            <small class="share-card-stat-note">من أصل ${summary.totalCount} ${summary.totalCount === 1 ? "حكاية" : "حكايات"}</small>
          </div>
          <div class="share-card-stat is-streak">
            <span class="share-card-stat-label"><i data-lucide="flame" aria-hidden="true"></i> Streak</span>
            <strong class="share-card-stat-value" data-share-streak>${summary.streak}</strong>
            <small class="share-card-stat-note">${summary.streakWord} متتالية</small>
          </div>
        </div>
      </div>
      <div class="share-card-actions" role="group" aria-label="خيارات مشاركة الإنجاز">
        <button class="share-card-copy" type="button" data-ramadan-share-copy>
          <i data-lucide="copy" aria-hidden="true"></i>
          <span>نسخ الملخص</span>
        </button>
        <a class="share-card-link" href="${escapeHtml(summary.links.whatsapp)}" target="_blank" rel="noopener noreferrer" data-ramadan-share-network="whatsapp">
          <i data-lucide="message-circle" aria-hidden="true"></i>
          <span>واتساب</span>
        </a>
        <a class="share-card-link" href="${escapeHtml(summary.links.x)}" target="_blank" rel="noopener noreferrer" data-ramadan-share-network="x">
          <span class="share-card-glyph" aria-hidden="true">X</span>
          <span>X (تويتر)</span>
        </a>
        <a class="share-card-link" href="${escapeHtml(summary.links.telegram)}" target="_blank" rel="noopener noreferrer" data-ramadan-share-network="telegram">
          <i data-lucide="send" aria-hidden="true"></i>
          <span>تيليجرام</span>
        </a>
        <a class="share-card-link" href="${escapeHtml(summary.links.facebook)}" target="_blank" rel="noopener noreferrer" data-ramadan-share-network="facebook">
          <span class="share-card-glyph" aria-hidden="true">f</span>
          <span>فيسبوك</span>
        </a>
      </div>`;
  }

  function ramadanQuizMarkup(episode) {
    const quiz = episode.quiz;
    if (!quiz) return "";
    const isCorrect = ramadanQuizResult === "correct";
    const isWrong = ramadanQuizResult === "wrong";
    const options = quiz.choices.map((choice, index) => {
      const wrong = ramadanWrongChoices.has(index);
      const classes = ["ramadan-quiz-option"];
      if (wrong) classes.push("is-wrong");
      if (isCorrect && index === quiz.answerIndex) classes.push("is-correct");
      const disabled = isCorrect || wrong ? " disabled" : "";
      return `<button class="${classes.join(" ")}" type="button" data-ramadan-quiz-choice="${index}"${disabled}><span class="ramadan-quiz-letter">${RAMADAN_QUIZ_LETTERS[index] || index + 1}</span><span>${escapeHtml(choice)}</span>${wrong ? `<i data-lucide="x" aria-hidden="true"></i>` : ""}${isCorrect && index === quiz.answerIndex ? `<i data-lucide="circle-check" aria-hidden="true"></i>` : ""}</button>`;
    }).join("");
    return `
      <div class="ramadan-quiz">
        <span class="ramadan-quiz-kicker"><i data-lucide="sparkles" aria-hidden="true"></i> سؤال نهاية الحكاية</span>
        <h4>${escapeHtml(quiz.prompt)}</h4>
        <div class="ramadan-quiz-options" role="group" aria-label="خيارات السؤال">${options}</div>
        ${isCorrect ? `<p class="ramadan-quiz-feedback is-success" role="status"><i data-lucide="circle-check" aria-hidden="true"></i> إجابة صحيحة! أحسنت، انتهت الحكاية بنجاح.</p>` : ""}
        ${isWrong ? `<p class="ramadan-quiz-feedback is-error" role="status"><i data-lucide="rotate-ccw" aria-hidden="true"></i> إجابة غير صحيحة. جرّب خيارًا آخر أو تخطَّ السؤال لإكمال الحكاية.</p>` : ""}
        <div class="ramadan-quiz-actions">
          <button class="soft-action" type="button" data-ramadan-skip-quiz><i data-lucide="arrow-left" aria-hidden="true"></i> تخطي السؤال وإكمال الحكاية</button>
        </div>
        <p class="ramadan-player-hint">اختر إجابة واحدة لتسجيل إنجاز الحكاية.</p>
      </div>`;
  }

  function formatRamadanRecorderClock(ms) {
    const totalSeconds = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  }

  function isRamadanRecorderSupported() {
    return Boolean(
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === "function" &&
      typeof window.MediaRecorder === "function"
    );
  }

  function getRamadanRecorderFallback() {
    if (!isRamadanRecorderSupported()) {
      return "متصفحك لا يدعم التسجيل الصوتي حاليًا. يمكنك متابعة الحكاية ومشاركة إنجازك دون تسجيل صوتي.";
    }
    return ramadanRecorderBlockedMessage;
  }

  function describeRamadanRecorderError(error) {
    const name = String(error?.name || "");
    if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
      return "لم يُسمح للمتصفح باستخدام الميكروفون. اسمح بالوصول إلى الميكروفون من إعدادات المتصفح ثم اضغط «تسجيل» مرة أخرى، أو تابع الحكاية دون تسجيل صوتي.";
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      return "لم نعثر على ميكروفون متصل. وصّل ميكروفونًا ثم اضغط «تسجيل» مرة أخرى، أو تابع الحكاية دون تسجيل صوتي.";
    }
    if (name === "NotReadableError" || name === "TrackStartError") {
      return "الميكروفون مستخدم حاليًا من تطبيق آخر. أغلق التطبيق الآخر ثم أعد المحاولة، أو تابع الحكاية دون تسجيل صوتي.";
    }
    return "تعذّر بدء التسجيل الصوتي. تأكد من السماح باستخدام الميكروفون ثم أعد المحاولة، أو تابع الحكاية دون تسجيل صوتي.";
  }

  function pickRamadanRecorderMimeType() {
    if (typeof window.MediaRecorder?.isTypeSupported !== "function") return "";
    const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
    return candidates.find((type) => {
      try {
        return window.MediaRecorder.isTypeSupported(type);
      } catch (error) {
        return false;
      }
    }) || "";
  }

  function clearRamadanRecorderTimer() {
    if (ramadanRecorderTimer !== null) {
      window.clearInterval(ramadanRecorderTimer);
      ramadanRecorderTimer = null;
    }
  }

  function stopRamadanRecorderStream() {
    const stream = ramadanRecorderStream;
    ramadanRecorderStream = null;
    if (!stream || typeof stream.getTracks !== "function") return;
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch (error) {
        // تجاهل تعذّر إيقاف المسار.
      }
    });
  }

  function stopRamadanRecorderPlayback() {
    if (ramadanRecorderAudio) {
      try {
        ramadanRecorderAudio.pause();
        if (!ramadanRecorderAudio.ended) ramadanRecorderAudio.currentTime = 0;
      } catch (error) {
        // تجاهل تعذّر إيقاف الصوت.
      }
    }
    ramadanRecorderPlaying = false;
  }

  function clearRamadanRecorderBlob() {
    stopRamadanRecorderPlayback();
    if (ramadanRecorderUrl) {
      try {
        URL.revokeObjectURL(ramadanRecorderUrl);
      } catch (error) {
        // تجاهل تعذّر تحرير الرابط المحلي.
      }
    }
    ramadanRecorderUrl = "";
    ramadanRecorderBlob = null;
    if (ramadanRecorderAudio) {
      try {
        ramadanRecorderAudio.removeAttribute("src");
        ramadanRecorderAudio.load?.();
      } catch (error) {
        // تجاهل تعذّر تفريغ المشغّل.
      }
      ramadanRecorderAudio = null;
    }
  }

  function getRamadanRecorderStateText() {
    if (!isRamadanRecorderSupported()) return "التسجيل الصوتي غير مدعوم في هذا المتصفح";
    if (ramadanRecorderStatus === "requesting") return "بانتظار إذن الميكروفون...";
    if (ramadanRecorderStatus === "recording") return "جارٍ التسجيل... اضغط «إيقاف» عند الانتهاء";
    if (ramadanRecorderStatus === "recorded") return "التسجيل جاهز على جهازك";
    if (ramadanRecorderBlockedMessage) return "التسجيل غير متاح حاليًا";
    return "جاهز للتسجيل";
  }

  function ramadanRecorderMarkup(episode, fallbackMessage) {
    const fallbackMarkup = fallbackMessage
      ? `<div class="ramadan-recorder-fallback" role="alert">
          <i data-lucide="mic-off" aria-hidden="true"></i>
          <p>${escapeHtml(fallbackMessage)}</p>
        </div>`
      : "";
    const audioMarkup = ramadanRecorderUrl
      ? `<audio id="ramadanRecorderAudio" class="ramadan-recorder-audio" src="${escapeHtml(ramadanRecorderUrl)}" preload="metadata" hidden></audio>`
      : `<audio id="ramadanRecorderAudio" class="ramadan-recorder-audio" preload="metadata" hidden></audio>`;
    return `
      <header class="ramadan-recorder-head">
        <span class="ramadan-recorder-icon" aria-hidden="true"><i data-lucide="mic"></i></span>
        <div>
          <h4 id="ramadanRecorderTitle">سجّل إجابتك بصوتك</h4>
          <p>اقرأ إجابتك عن حكاية «${escapeHtml(episode.title)}» بصوتك. التسجيل يبقى على جهازك فقط ولا يُرسل إلى أي خادم.</p>
        </div>
      </header>
      ${fallbackMarkup}
      <div class="ramadan-recorder-controls" role="group" aria-label="أزرار التسجيل الصوتي">
        <button class="ramadan-recorder-btn is-record" type="button" data-ramadan-recorder="record"><i data-lucide="mic" aria-hidden="true"></i><span>تسجيل</span></button>
        <button class="ramadan-recorder-btn is-stop" type="button" data-ramadan-recorder="stop"><i data-lucide="square" aria-hidden="true"></i><span>إيقاف</span></button>
        <button class="ramadan-recorder-btn" type="button" data-ramadan-recorder="listen"><i data-lucide="volume-2" aria-hidden="true"></i><span>استماع</span></button>
        <button class="ramadan-recorder-btn is-delete" type="button" data-ramadan-recorder="delete"><i data-lucide="trash-2" aria-hidden="true"></i><span>حذف محلي</span></button>
      </div>
      <div class="ramadan-recorder-meta">
        <span class="ramadan-recorder-timer" id="ramadanRecorderTimer" dir="ltr">${formatRamadanRecorderClock(ramadanRecorderElapsedMs)}</span>
        <span class="ramadan-recorder-state-text" id="ramadanRecorderStateText">${escapeHtml(getRamadanRecorderStateText())}</span>
      </div>
      <p class="ramadan-recorder-notice" id="ramadanRecorderNotice" role="status" aria-live="polite"></p>
      ${audioMarkup}`;
  }

  function syncRamadanRecorderControls() {
    const root = ramadanView.querySelector("#ramadanRecorder");
    if (!root) return;
    const supported = isRamadanRecorderSupported();
    const recording = ramadanRecorderStatus === "recording";
    const requesting = ramadanRecorderStatus === "requesting";
    const hasRecording = Boolean(ramadanRecorderUrl) && ramadanRecorderStatus === "recorded";
    const recordBtn = root.querySelector('[data-ramadan-recorder="record"]');
    const stopBtn = root.querySelector('[data-ramadan-recorder="stop"]');
    const listenBtn = root.querySelector('[data-ramadan-recorder="listen"]');
    const deleteBtn = root.querySelector('[data-ramadan-recorder="delete"]');
    if (recordBtn) recordBtn.disabled = !supported || recording || requesting;
    if (stopBtn) stopBtn.disabled = !recording || ramadanRecorderStopping;
    if (listenBtn) {
      listenBtn.disabled = !hasRecording;
      const label = listenBtn.querySelector("span");
      const nextListenText = ramadanRecorderPlaying ? "إيقاف الاستماع" : "استماع";
      if (label && label.textContent !== nextListenText) {
        label.textContent = nextListenText;
        const icon = listenBtn.querySelector("i, svg");
        if (icon) {
          const replacement = document.createElement("i");
          replacement.setAttribute("data-lucide", ramadanRecorderPlaying ? "square" : "volume-2");
          replacement.setAttribute("aria-hidden", "true");
          icon.replaceWith(replacement);
          if (window.lucide) window.lucide.createIcons();
        }
      }
    }
    if (deleteBtn) deleteBtn.disabled = !hasRecording;
    const timerEl = root.querySelector("#ramadanRecorderTimer");
    if (timerEl) timerEl.textContent = formatRamadanRecorderClock(ramadanRecorderElapsedMs);
    const stateEl = root.querySelector("#ramadanRecorderStateText");
    if (stateEl) stateEl.textContent = getRamadanRecorderStateText();
    const noticeEl = root.querySelector("#ramadanRecorderNotice");
    if (noticeEl) {
      noticeEl.textContent = ramadanRecorderNotice || "";
      noticeEl.classList.toggle("is-error", ramadanRecorderNoticeTone === "error");
      noticeEl.classList.toggle("is-success", ramadanRecorderNoticeTone === "success");
    }
  }

  function updateRamadanRecorderClockDisplay() {
    const root = ramadanView.querySelector("#ramadanRecorder");
    const timerEl = root?.querySelector("#ramadanRecorderTimer");
    if (timerEl) timerEl.textContent = formatRamadanRecorderClock(ramadanRecorderElapsedMs);
  }

  function renderRamadanRecorder() {
    const root = ramadanView.querySelector("#ramadanRecorder");
    const episode = getActiveRamadanEpisode();
    if (!root) return;
    if (ramadanPhase !== "complete" || !episode || ramadanRecorderEpisodeId !== episode.id) {
      root.hidden = true;
      return;
    }
    const fallbackMessage = getRamadanRecorderFallback();
    const renderKey = `${episode.id}|${ramadanRecorderStatus}|${ramadanRecorderUrl}|${fallbackMessage}`;
    if (root.dataset.renderKey !== renderKey) {
      root.dataset.renderKey = renderKey;
      root.innerHTML = ramadanRecorderMarkup(episode, fallbackMessage);
      ramadanRecorderAudio = root.querySelector("#ramadanRecorderAudio");
      if (ramadanRecorderAudio) {
        ramadanRecorderAudio.addEventListener("ended", () => {
          ramadanRecorderPlaying = false;
          ramadanRecorderNotice = "انتهى تشغيل التسجيل.";
          ramadanRecorderNoticeTone = "";
          syncRamadanRecorderControls();
        });
      }
      if (window.lucide) window.lucide.createIcons();
    }
    root.hidden = false;
    syncRamadanRecorderControls();
  }

  function startRamadanRecorderClock() {
    clearRamadanRecorderTimer();
    updateRamadanRecorderClockDisplay();
    ramadanRecorderTimer = window.setInterval(() => {
      const elapsed = Date.now() - ramadanRecorderStartedAt;
      ramadanRecorderElapsedMs = Math.min(Math.max(elapsed, 0), RAMADAN_RECORDER_MAX_MS);
      updateRamadanRecorderClockDisplay();
      if (elapsed >= RAMADAN_RECORDER_MAX_MS) {
        ramadanRecorderAutoStopped = true;
        stopRamadanRecorder();
      }
    }, 250);
  }

  async function startRamadanRecorder() {
    const episode = getActiveRamadanEpisode();
    if (!episode || ramadanPhase !== "complete") return;
    if (ramadanRecorderStatus === "recording" || ramadanRecorderStatus === "requesting") return;
    if (!isRamadanRecorderSupported()) {
      ramadanRecorderBlockedMessage = "";
      renderRamadanRecorder();
      return;
    }
    clearRamadanRecorderTimer();
    ramadanRecorderStopping = false;
    ramadanRecorderAutoStopped = false;
    clearRamadanRecorderBlob();
    ramadanRecorderElapsedMs = 0;
    ramadanRecorderBlockedMessage = "";
    ramadanRecorderNotice = "";
    ramadanRecorderNoticeTone = "";
    ramadanRecorderStatus = "requesting";
    ramadanRecorderEpisodeId = episode.id;
    const requestToken = ++ramadanRecorderRequestToken;
    renderRamadanRecorder();
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      if (requestToken !== ramadanRecorderRequestToken) return;
      ramadanRecorderStatus = "idle";
      ramadanRecorderBlockedMessage = describeRamadanRecorderError(error);
      renderRamadanRecorder();
      return;
    }
    if (requestToken !== ramadanRecorderRequestToken || ramadanPhase !== "complete" || getActiveRamadanEpisode()?.id !== episode.id) {
      try {
        stream?.getTracks?.().forEach((track) => track.stop());
      } catch (error) {
        // تجاهل تعذّر إيقاف المسار.
      }
      return;
    }
    const mimeType = pickRamadanRecorderMimeType();
    let recorder;
    try {
      recorder = mimeType ? new window.MediaRecorder(stream, { mimeType }) : new window.MediaRecorder(stream);
    } catch (error) {
      try {
        stream?.getTracks?.().forEach((track) => track.stop());
      } catch (cleanupError) {
        // تجاهل تعذّر إيقاف المسار.
      }
      ramadanRecorderStatus = "idle";
      ramadanRecorderBlockedMessage = "تعذّر بدء التسجيل الصوتي على هذا المتصفح. يمكنك متابعة الحكاية ومشاركة إنجازك دون تسجيل صوتي.";
      renderRamadanRecorder();
      return;
    }
    ramadanRecorderStream = stream;
    ramadanRecorderMedia = recorder;
    ramadanRecorderChunks = [];
    ramadanRecorderStatus = "recording";
    ramadanRecorderStartedAt = Date.now();
    ramadanRecorderElapsedMs = 0;
    recorder.addEventListener("dataavailable", (event) => {
      if (ramadanRecorderMedia !== recorder) return;
      if (event.data && event.data.size > 0) ramadanRecorderChunks.push(event.data);
    });
    recorder.addEventListener("stop", () => finalizeRamadanRecorder(recorder));
    recorder.addEventListener("error", () => {
      if (ramadanRecorderMedia !== recorder) return;
      clearRamadanRecorderTimer();
      stopRamadanRecorderStream();
      ramadanRecorderMedia = null;
      ramadanRecorderChunks = [];
      ramadanRecorderStopping = false;
      ramadanRecorderStatus = "idle";
      ramadanRecorderElapsedMs = 0;
      ramadanRecorderBlockedMessage = "حدث خطأ أثناء التسجيل الصوتي. اضغط «تسجيل» للمحاولة مرة أخرى، أو تابع الحكاية دون تسجيل.";
      renderRamadanRecorder();
    });
    try {
      recorder.start();
    } catch (error) {
      stopRamadanRecorderStream();
      ramadanRecorderMedia = null;
      ramadanRecorderStatus = "idle";
      ramadanRecorderBlockedMessage = "تعذّر بدء التسجيل الصوتي على هذا المتصفح. يمكنك متابعة الحكاية ومشاركة إنجازك دون تسجيل صوتي.";
      renderRamadanRecorder();
      return;
    }
    ramadanRecorderNotice = "جارٍ التسجيل... اضغط «إيقاف» عند الانتهاء (الحد الأقصى 60 ثانية).";
    ramadanRecorderNoticeTone = "";
    startRamadanRecorderClock();
    renderRamadanRecorder();
  }

  function finalizeRamadanRecorder(recorder) {
    if (ramadanRecorderMedia !== recorder) return;
    clearRamadanRecorderTimer();
    stopRamadanRecorderStream();
    ramadanRecorderMedia = null;
    ramadanRecorderStopping = false;
    const elapsed = Math.max(0, Date.now() - ramadanRecorderStartedAt);
    ramadanRecorderElapsedMs = Math.min(elapsed, RAMADAN_RECORDER_MAX_MS);
    const autoStopped = ramadanRecorderAutoStopped;
    ramadanRecorderAutoStopped = false;
    const chunks = ramadanRecorderChunks;
    ramadanRecorderChunks = [];
    const mimeType = recorder.mimeType || chunks[0]?.type || "audio/webm";
    let blob;
    try {
      blob = new Blob(chunks, { type: mimeType });
    } catch (error) {
      blob = null;
    }
    if (!blob || !blob.size) {
      ramadanRecorderStatus = "idle";
      ramadanRecorderElapsedMs = 0;
      ramadanRecorderNotice = "لم يُسجَّل أي صوت. تأكد من الميكروفون ثم أعد المحاولة.";
      ramadanRecorderNoticeTone = "error";
      renderRamadanRecorder();
      return;
    }
    if (ramadanRecorderUrl) {
      try {
        URL.revokeObjectURL(ramadanRecorderUrl);
      } catch (error) {
        // تجاهل تعذّر تحرير الرابط المحلي.
      }
      ramadanRecorderUrl = "";
    }
    let objectUrl = "";
    try {
      objectUrl = URL.createObjectURL(blob);
    } catch (error) {
      objectUrl = "";
    }
    if (!objectUrl) {
      ramadanRecorderStatus = "idle";
      ramadanRecorderElapsedMs = 0;
      ramadanRecorderNotice = "تعذّر تجهيز التسجيل للاستماع على هذا المتصفح. يمكنك إعادة المحاولة.";
      ramadanRecorderNoticeTone = "error";
      renderRamadanRecorder();
      return;
    }
    ramadanRecorderBlob = blob;
    ramadanRecorderUrl = objectUrl;
    ramadanRecorderPlaying = false;
    ramadanRecorderStatus = "recorded";
    ramadanRecorderNotice = autoStopped
      ? "تم إيقاف التسجيل تلقائيًا عند الحد الأقصى (60 ثانية). يمكنك الاستماع إليه أو حذفه محليًا."
      : "تم حفظ التسجيل على جهازك. يمكنك الاستماع إليه أو حذفه محليًا.";
    ramadanRecorderNoticeTone = "success";
    renderRamadanRecorder();
  }

  function stopRamadanRecorder() {
    if (ramadanRecorderStatus !== "recording" || ramadanRecorderStopping) return;
    const recorder = ramadanRecorderMedia;
    if (!recorder) return;
    ramadanRecorderStopping = true;
    clearRamadanRecorderTimer();
    syncRamadanRecorderControls();
    try {
      if (recorder.state !== "inactive") recorder.stop();
      else finalizeRamadanRecorder(recorder);
    } catch (error) {
      finalizeRamadanRecorder(recorder);
    }
  }

  function toggleRamadanRecorderPlayback() {
    if (ramadanRecorderStatus !== "recorded" || !ramadanRecorderUrl) return;
    const root = ramadanView.querySelector("#ramadanRecorder");
    const audio = ramadanRecorderAudio || root?.querySelector("#ramadanRecorderAudio");
    if (!audio) return;
    ramadanRecorderAudio = audio;
    if (ramadanRecorderPlaying) {
      stopRamadanRecorderPlayback();
      ramadanRecorderNotice = "تم إيقاف الاستماع.";
      ramadanRecorderNoticeTone = "";
      syncRamadanRecorderControls();
      return;
    }
    try {
      if (audio.ended || (Number.isFinite(audio.duration) && audio.currentTime >= audio.duration)) audio.currentTime = 0;
      const playResult = audio.play();
      ramadanRecorderPlaying = true;
      ramadanRecorderNotice = "جارٍ تشغيل تسجيلك...";
      ramadanRecorderNoticeTone = "";
      syncRamadanRecorderControls();
      if (playResult && typeof playResult.catch === "function") {
        playResult.catch(() => {
          ramadanRecorderPlaying = false;
          ramadanRecorderNotice = "تعذّر تشغيل التسجيل على هذا المتصفح. يمكنك إعادة التسجيل أو حذفه محليًا.";
          ramadanRecorderNoticeTone = "error";
          syncRamadanRecorderControls();
        });
      }
    } catch (error) {
      ramadanRecorderPlaying = false;
      ramadanRecorderNotice = "تعذّر تشغيل التسجيل على هذا المتصفح. يمكنك إعادة التسجيل أو حذفه محليًا.";
      ramadanRecorderNoticeTone = "error";
      syncRamadanRecorderControls();
    }
  }

  function deleteRamadanRecorderRecording() {
    if (!ramadanRecorderUrl) return;
    clearRamadanRecorderBlob();
    ramadanRecorderStatus = "idle";
    ramadanRecorderElapsedMs = 0;
    ramadanRecorderNotice = "تم حذف التسجيل من هذا الجهاز.";
    ramadanRecorderNoticeTone = "";
    renderRamadanRecorder();
  }

  function resetRamadanRecorder() {
    ramadanRecorderRequestToken += 1;
    clearRamadanRecorderTimer();
    const recorder = ramadanRecorderMedia;
    ramadanRecorderMedia = null;
    ramadanRecorderChunks = [];
    if (recorder) {
      try {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        recorder.onerror = null;
        if (recorder.state !== "inactive") recorder.stop();
      } catch (error) {
        // تجاهل تعذّر إيقاف المسجّل.
      }
    }
    stopRamadanRecorderStream();
    clearRamadanRecorderBlob();
    ramadanRecorderStatus = "idle";
    ramadanRecorderEpisodeId = "";
    ramadanRecorderStartedAt = 0;
    ramadanRecorderElapsedMs = 0;
    ramadanRecorderStopping = false;
    ramadanRecorderAutoStopped = false;
    ramadanRecorderBlockedMessage = "";
    ramadanRecorderNotice = "";
    ramadanRecorderNoticeTone = "";
    const root = ramadanView.querySelector("#ramadanRecorder");
    if (root) {
      root.hidden = true;
      root.dataset.renderKey = "";
      root.innerHTML = "";
    }
  }

  function ramadanCompletionMarkup(episode) {
    const summary = buildRamadanShareSummary(episode);
    const completionLine = ramadanQuizResult === "correct"
      ? "أحسنت! أجبت عن سؤال النهاية بشكل صحيح."
      : episode.quiz
        ? "تم إكمال الحكاية بعد تخطي السؤال."
        : "أكملت الاستماع إلى جميع مقاطع الحكاية.";
    const supportLinks = RAMADAN_SUPPORT_CONTACTS.map(({ display, international }) => `
      <a class="ramadan-complete-support-link" href="${escapeHtml(buildRamadanWhatsAppHref(international))}" target="_blank" rel="noopener noreferrer" dir="ltr" aria-label="الدعم عبر واتساب على الرقم ${display}">
        <i data-lucide="message-circle" aria-hidden="true"></i> ${display}
      </a>`).join("");
    const heading = episode.childName
      ? `أحسنت يا ${escapeHtml(episode.childName)}! أكملت حكاية «${escapeHtml(episode.title)}»`
      : `أحسنت! أكملت حكاية «${escapeHtml(episode.title)}»`;
    return `
      <div class="ramadan-complete" data-ramadan-complete>
        <span class="ramadan-complete-icon" aria-hidden="true"><i data-lucide="circle-check"></i></span>
        <span class="ramadan-quiz-kicker">اكتملت الحكاية</span>
        <h4>${heading}</h4>
        <p>${escapeHtml(completionLine)} يمكنك تسجيل إجابتك بصوتك، أو مشاركة إنجازك، أو استكشاف الاشتراكات الموسمية للحصول على المزيد من الحكايات.</p>
        <div class="ramadan-complete-stats">
          <div><span>المقاطع</span><strong>${episode.segments.length} / ${episode.segments.length}</strong></div>
          <div><span>حكايات رمضان</span><strong>${summary.completedCount} من ${summary.totalCount}</strong></div>
          <div class="is-streak"><span><i data-lucide="flame" aria-hidden="true"></i> Streak</span><strong data-ramadan-streak>${summary.streak} ${summary.streakWord}</strong></div>
        </div>
        <div class="ramadan-complete-actions">
          <button class="primary-btn ramadan-share-btn" type="button" id="ramadanShareBtn" aria-expanded="${ramadanShareExpanded ? "true" : "false"}" aria-controls="ramadanShareCard">
            <i data-lucide="share-2" aria-hidden="true"></i> <span>مشاركة إنجازي</span>
          </button>
          <button class="soft-action" type="button" data-ramadan-open-plans><i data-lucide="crown" aria-hidden="true"></i> الاشتراكات الموسمية</button>
          <button class="soft-action" type="button" data-ramadan-replay><i data-lucide="rotate-ccw" aria-hidden="true"></i> إعادة الحكاية</button>
        </div>
        <div class="share-card ramadan-share-card" id="ramadanShareCard"${ramadanShareExpanded ? "" : " hidden"}>
          ${ramadanShareCardMarkup(summary)}
        </div>
        <div class="ramadan-complete-support">
          <span>للدعم والتفعيل الموسمي عبر واتساب:</span>
          ${supportLinks}
        </div>
      </div>`;
  }

  function renderRamadanStage() {
    const stage = ramadanView.querySelector("#ramadanStage");
    const player = ramadanView.querySelector("#ramadanPlayer");
    const episode = getActiveRamadanEpisode();
    if (!stage || !episode) return;
    stage.dataset.ramadanPhase = ramadanPhase;
    if (player) player.dataset.ramadanPhase = ramadanPhase;
    if (ramadanPhase !== "complete") {
      if (ramadanRecorderStatus !== "idle" || ramadanRecorderUrl || ramadanRecorderMedia) resetRamadanRecorder();
      const recorderEl = ramadanView.querySelector("#ramadanRecorder");
      if (recorderEl) recorderEl.hidden = true;
    }
    if (ramadanPhase === "complete") {
      if (!ramadanRecorderEpisodeId) ramadanRecorderEpisodeId = episode.id;
      stage.innerHTML = ramadanCompletionMarkup(episode);
      if (window.lucide) window.lucide.createIcons();
      renderRamadanRecorder();
      return;
    }
    if (ramadanPhase === "quiz" && episode.quiz) {
      stage.innerHTML = ramadanQuizMarkup(episode);
      if (window.lucide) window.lucide.createIcons();
      return;
    }
    const segments = episode.segments;
    const index = Math.min(Math.max(ramadanSegmentIndex, 0), segments.length - 1);
    ramadanSegmentIndex = index;
    const segment = segments[index];
    const isLast = index === segments.length - 1;
    const totalSeconds = Math.max(1, estimateRamadanEpisodeSeconds(episode));
    const baseSeconds = Math.min(totalSeconds, ramadanSegmentStartSeconds(episode, index));
    const dots = segments.map((_, dotIndex) => `<span class="ramadan-dot${dotIndex === index ? " is-active" : ""}${dotIndex < index ? " is-past" : ""}"></span>`).join("");
    const sheetLine = episode.releaseDay >= 1 ? `حكاية الليلة · الليلة ${episode.releaseDay} من رمضان` : "حكاية صوتية قبل النوم";
    stage.innerHTML = `
      <div class="ramadan-story" data-ramadan-segment-index="${index}">
        <div class="ramadan-story-head">
          <span class="ramadan-story-count"><i data-lucide="headphones" aria-hidden="true"></i> المقطع ${index + 1} من ${segments.length}</span>
          <span class="ramadan-story-clock" id="ramadanProgressTime" dir="ltr">${formatRamadanClock(baseSeconds)} / ${formatRamadanClock(totalSeconds)}</span>
        </div>
        <div class="ramadan-story-progress" role="progressbar" aria-label="تقدّم الحكاية" aria-valuemin="0" aria-valuemax="${totalSeconds}" aria-valuenow="${Math.round(baseSeconds)}">
          <span class="ramadan-story-progress-fill" id="ramadanProgressFill" style="width:${Math.round((baseSeconds / totalSeconds) * 100)}%"></span>
        </div>
        <div class="ramadan-dots" aria-hidden="true">${dots}</div>
        <article class="ramadan-story-card">
          <span class="ramadan-story-sheet"><i data-lucide="moon-star" aria-hidden="true"></i> ${escapeHtml(sheetLine)}</span>
          ${episode.summary ? `<p class="ramadan-story-summary">${escapeHtml(episode.summary)}</p>` : ""}
          <p class="ramadan-story-text">${escapeHtml(segment)}</p>
        </article>
        <div class="ramadan-segment-controls">
          <button class="soft-action" type="button" id="ramadanPrevSegment"${index === 0 ? " disabled" : ""}><i data-lucide="chevron-right" aria-hidden="true"></i> المقطع السابق</button>
          <button class="soft-action" type="button" id="ramadanNextSegment">${isLast ? "إنهاء الحكاية" : "المقطع التالي"} <i data-lucide="chevron-left" aria-hidden="true"></i></button>
        </div>
        <p class="ramadan-player-hint" id="ramadanPlayHint">اضغط «استماع» لسماع الحكاية كاملة بصوت هادئ، أو تنقّل بين المقاطع بزرّي السابق والتالي.</p>
      </div>`;
    if (window.lucide) window.lucide.createIcons();
  }

  function renderRamadanPlayer() {
    const player = ramadanView.querySelector("#ramadanPlayer");
    if (!player) return;
    const episode = getActiveRamadanEpisode();
    if (!episode) {
      if (ramadanRecorderStatus !== "idle" || ramadanRecorderUrl || ramadanRecorderMedia) resetRamadanRecorder();
      ramadanRenderedPlayerKey = "";
      player.dataset.ramadanPhase = "";
      ramadanRecorderAudio = null;
      const visible = getVisibleRamadanEpisodes(ramadanEpisodes);
      const seasonStart = getRamadanSeasonStart();
      const now = new Date();
      const status = getRamadanSeasonStatus({ now, seasonStart });
      const allLocked = visible.length > 0 && !visible.some((item) => isRamadanEpisodeUnlocked(item, { now, seasonStart }));
      if (allLocked) {
        const daysLeft = Math.max(0, 1 - status.day);
        const startLabel = formatRamadanDate(status.startDate);
        player.innerHTML = `
          <div class="ramadan-empty-player is-locked-hero">
            <span class="ramadan-empty-icon" aria-hidden="true">🌙</span>
            <h3>حكايات رمضان قبل النوم تبدأ قريبًا</h3>
            <p>تبدأ الحكاية الأولى تلقائيًا في <strong>${escapeHtml(startLabel)}</strong>${daysLeft > 0 ? ` — متبقٍ ${formatRamadanDaysLeft(daysLeft)}` : ""}.</p>
            <p>ثم تنزل حكاية جديدة كل ليلة طوال الشهر المبارك، بإذن الله.</p>
          </div>`;
      } else {
        player.innerHTML = `<div class="ramadan-empty-player"><span class="ramadan-empty-icon" aria-hidden="true">🌙</span><h3>اختر حكاية لبدء الاستماع</h3><p>كل حكاية صوتية هادئة من مقاطع متتابعة تُقرأ بصوت مريح قبل النوم، ومدة الحكاية حوالي عشرين دقيقة.</p></div>`;
      }
      return;
    }
    const playerKey = `${episode.id}|${episode.updatedAt}|${episode.segments.length}|${episode.childName}|${episode.releaseDay}`;
    if (ramadanRenderedPlayerKey !== playerKey) {
      ramadanRenderedPlayerKey = playerKey;
      ramadanRecorderAudio = null;
      player.innerHTML = `
        <header class="ramadan-player-head">
          <div class="ramadan-player-title">
            <span class="view-kicker">${episode.releaseDay >= 1 ? `حكاية صوتية قبل النوم · الليلة ${episode.releaseDay} من رمضان` : "حكاية صوتية قبل النوم"}</span>
            <h3>${escapeHtml(episode.title)}</h3>
            <div class="ramadan-player-meta">
              <span><i data-lucide="user-round" aria-hidden="true"></i> ${escapeHtml(episode.age)}</span>
              <span><i data-lucide="timer" aria-hidden="true"></i> ${escapeHtml(episode.duration)}</span>
              <span><i data-lucide="list-music" aria-hidden="true"></i> ${episode.segments.length} ${episode.segments.length === 1 ? "مقطع" : "مقاطع"}</span>
              ${episode.childName ? `<span class="ramadan-child-chip"><i data-lucide="sparkles" aria-hidden="true"></i> باسم ${escapeHtml(episode.childName)}</span>` : ""}
            </div>
          </div>
          <button class="primary-btn ramadan-play-toggle" id="ramadanPlayToggle" type="button" aria-pressed="false"><i data-lucide="headphones" aria-hidden="true"></i> <span>استماع</span></button>
        </header>
        <div class="ramadan-player-layout">
          <div class="ramadan-player-stage" id="ramadanStage" data-ramadan-phase="listen"></div>
        </div>
        <section class="ramadan-recorder" id="ramadanRecorder" aria-labelledby="ramadanRecorderTitle" hidden></section>`;
    }
    renderRamadanStage();
    syncRamadanPlayButton();
    if (window.lucide) window.lucide.createIcons();
  }

  function syncRamadanSeasonStrip() {
    const strip = ramadanView.querySelector("#ramadanSeasonStrip");
    if (!strip) return;
    const visible = sortRamadanEpisodesByRelease(getVisibleRamadanEpisodes(ramadanEpisodes));
    const seasonStart = getRamadanSeasonStart();
    const now = new Date();
    const status = getRamadanSeasonStatus({ now, seasonStart });
    const unlockedCount = visible.filter((episode) => isRamadanEpisodeUnlocked(episode, { now, seasonStart })).length;
    const scheduledCount = visible.filter((episode) => episode.releaseDay >= 1).length;
    let text = "";
    if (status.finished) {
      text = `انتهى شهر رمضان المبارك 🌙 · جميع الحكايات متاحة الآن: ${scheduledCount || visible.length} حكاية`;
    } else if (status.beforeStart) {
      const daysLeft = Math.max(0, 1 - status.day);
      text = `تبدأ حكايات رمضان قبل النوم تلقائيًا في ${formatRamadanDate(status.startDate)} · متبقٍ ${formatRamadanDaysLeft(daysLeft)} — وتنزل حكاية جديدة كل ليلة`;
    } else {
      const todayEpisode = visible.find((episode) => episode.releaseDay === status.day);
      text = `ليلة ${status.day} من رمضان · الحكايات المتاحة: ${unlockedCount} من ${scheduledCount || visible.length}${todayEpisode ? ` · حكاية الليلة: «${todayEpisode.title}»` : ""}`;
    }
    strip.innerHTML = `<i data-lucide="moon-star" aria-hidden="true"></i><span>${escapeHtml(text)}</span>`;
  }

  function renderRamadanEpisodeList() {
    const listEl = ramadanView.querySelector("#ramadanEpisodeList");
    const chip = ramadanView.querySelector("#ramadanProgressChip");
    const visible = sortRamadanEpisodesByRelease(getVisibleRamadanEpisodes(ramadanEpisodes));
    syncRamadanSeasonStrip();
    if (chip) {
      const done = countCompletedRamadanEpisodes(visible);
      chip.textContent = `${done} من ${visible.length} ${visible.length === 1 ? "حكاية مكتملة" : "حكايات مكتملة"}`;
    }
    if (!listEl) return;
    if (!visible.length) {
      listEl.innerHTML = `<p class="empty-state">لا توجد حكايات رمضانية ظاهرة حاليًا. يمكن للأدمن إضافة حكايات جديدة من لوحة الإدارة.</p>`;
      if (window.lucide) window.lucide.createIcons();
      return;
    }
    const seasonStart = getRamadanSeasonStart();
    const now = new Date();
    const status = getRamadanSeasonStatus({ now, seasonStart });
    listEl.innerHTML = visible.map((episode) => {
      const locked = !isRamadanEpisodeUnlocked(episode, { now, seasonStart });
      const active = !locked && episode.id === ramadanActiveEpisodeId;
      const completed = isRamadanEpisodeCompleted(episode.id);
      const releaseDate = getRamadanEpisodeReleaseDate(episode, seasonStart);
      const releaseTitle = locked && releaseDate ? ` title="تُفتح تلقائيًا في ${escapeHtml(formatRamadanDate(releaseDate))}"` : "";
      const isFresh = !locked && episode.releaseDay >= 1 && episode.releaseDay === status.day;
      const badges = [
        locked
          ? `<span class="ramadan-episode-badge is-locked"><i data-lucide="lock" aria-hidden="true"></i> تُفتح في ليلة ${episode.releaseDay}</span>`
          : episode.releaseDay >= 1
            ? `<span class="ramadan-episode-badge is-night"><i data-lucide="moon-star" aria-hidden="true"></i> الليلة ${episode.releaseDay}</span>`
            : `<span class="ramadan-episode-badge">متاحة الآن</span>`,
        isFresh ? `<span class="ramadan-episode-badge is-fresh"><i data-lucide="sparkles" aria-hidden="true"></i> جديدة</span>` : "",
        episode.childName ? `<span class="ramadan-episode-badge is-child"><i data-lucide="user-round" aria-hidden="true"></i> باسم ${escapeHtml(episode.childName)}</span>` : "",
        episode.quiz ? `<span class="ramadan-episode-badge">سؤال ختامي</span>` : "",
        completed ? `<span class="ramadan-episode-badge is-done"><i data-lucide="circle-check" aria-hidden="true"></i> مكتملة</span>` : ""
      ].filter(Boolean).join("");
      return `
        <button class="ramadan-episode-card${active ? " is-active" : ""}${completed ? " is-completed" : ""}${locked ? " is-locked" : ""}" type="button"
          data-ramadan-episode="${escapeHtml(episode.id)}"
          aria-pressed="${active ? "true" : "false"}"${locked ? ' disabled aria-disabled="true"' : ""}${releaseTitle}>
          <span class="ramadan-episode-icon" aria-hidden="true"><i data-lucide="${locked ? "lock" : active ? "headphones" : "moon-star"}"></i></span>
          <span class="ramadan-episode-copy">
            <strong>${escapeHtml(episode.title)}</strong>
            <small>${escapeHtml(episode.age)} · ${escapeHtml(episode.duration)}${locked ? ` · تُفتح في ليلة ${episode.releaseDay}` : ""}</small>
            <span class="ramadan-episode-badges">${badges}</span>
          </span>
          ${active ? `<span class="ramadan-episode-now">مختارة</span>` : ""}
        </button>`;
    }).join("");
    if (window.lucide) window.lucide.createIcons();
  }

  function renderRamadanScreens() {
    ramadanView.querySelectorAll("[data-ramadan-screen]").forEach((button) => {
      if (!button.classList.contains("ramadan-tab")) return;
      const active = button.dataset.ramadanScreen === ramadanScreen;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
    });
    ramadanView.querySelectorAll("[data-ramadan-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.ramadanPanel !== ramadanScreen;
    });
  }

  function syncRamadanChildOffer({ prefillFromEpisode = false } = {}) {
    const childInput = ramadanView.querySelector("#ramadanChildNameInput");
    const episodeInput = ramadanView.querySelector("#ramadanChildEpisodeInput");
    if (!childInput || !episodeInput) return;
    if (prefillFromEpisode && !childInput.value.trim()) {
      const activeEpisode = getActiveRamadanEpisode();
      if (activeEpisode?.childName) childInput.value = activeEpisode.childName;
    }
    const details = { childName: childInput.value, episodeTitle: episodeInput.value };
    const message = buildRamadanChildOfferMessage(details);
    const preview = ramadanView.querySelector("#ramadanChildOfferPreview");
    if (preview) preview.textContent = message;
    ramadanView.querySelectorAll("[data-ramadan-child-offer]").forEach((link) => {
      const international = link.dataset.ramadanChildOffer || "";
      const display = link.dataset.ramadanChildOfferDisplay || international;
      link.href = buildRamadanChildOfferHref(international, details);
      link.setAttribute("aria-label", `تفعيل باقة حلقة باسم طفلك (20 ج) عبر واتساب على الرقم ${display} — يفتح في نافذة جديدة`);
    });
  }

  function syncRamadanEidBannerVisibility() {
    const banner = ramadanView.querySelector("#ramadanEidBanner");
    if (!banner) return;
    banner.hidden = adminSectionsConfig.eidSongBannerEnabled === false;
  }

  function syncRamadanEidBanner({ prefillFromEpisode = false } = {}) {
    syncRamadanEidBannerVisibility();
    const childInput = ramadanView.querySelector("#ramadanEidChildNameInput");
    if (!childInput) return;
    if (prefillFromEpisode && !childInput.value.trim()) {
      const activeEpisode = getActiveRamadanEpisode();
      if (activeEpisode?.childName) childInput.value = activeEpisode.childName;
    }
    const details = { childName: childInput.value };
    const message = buildRamadanEidSongMessage(details);
    const preview = ramadanView.querySelector("#ramadanEidOfferPreview");
    if (preview) preview.textContent = message;
    ramadanView.querySelectorAll("[data-ramadan-eid-offer]").forEach((link) => {
      const international = link.dataset.ramadanEidOffer || "";
      const display = link.dataset.ramadanEidOfferDisplay || international;
      link.href = buildRamadanEidSongHref(international, details);
      link.setAttribute("aria-label", `حجز أغنية العيد (${RAMADAN_EID_SONG_PRICE}) عبر واتساب على الرقم ${display} — يفتح في نافذة جديدة`);
    });
  }

  function renderRamadan() {
    ramadanEpisodes = normalizeRamadanEpisodes(ramadanEpisodes);
    const seasonStart = getRamadanSeasonStart();
    const now = new Date();
    const visible = sortRamadanEpisodesByRelease(getVisibleRamadanEpisodes(ramadanEpisodes));
    const unlocked = visible.filter((episode) => isRamadanEpisodeUnlocked(episode, { now, seasonStart }));
    const activeVisible = unlocked.find((episode) => episode.id === ramadanActiveEpisodeId) || null;
    if (!unlocked.length) {
      if (ramadanPlaying) stopRamadanPlayback({ silent: true });
      if (ramadanRecorderStatus !== "idle" || ramadanRecorderUrl || ramadanRecorderMedia) resetRamadanRecorder();
      ramadanActiveEpisodeId = "";
      ramadanPhase = "listen";
      ramadanSegmentIndex = 0;
      ramadanRenderedPlayerKey = "";
    } else if (!activeVisible) {
      if (ramadanPlaying) stopRamadanPlayback({ silent: true });
      resetRamadanRecorder();
      const timed = unlocked.filter((episode) => episode.releaseDay >= 1);
      const nextEpisode = timed.length
        ? timed.reduce((latest, episode) => (episode.releaseDay > latest.releaseDay ? episode : latest))
        : unlocked[0];
      ramadanActiveEpisodeId = nextEpisode.id;
      ramadanSegmentIndex = 0;
      ramadanPhase = "listen";
      ramadanQuizResult = "";
      ramadanWrongChoices = new Set();
      ramadanShareExpanded = false;
      ramadanRenderedPlayerKey = "";
    } else {
      if (ramadanSegmentIndex >= activeVisible.segments.length) ramadanSegmentIndex = Math.max(activeVisible.segments.length - 1, 0);
      if (ramadanPhase === "quiz" && !activeVisible.quiz) {
        ramadanPhase = "listen";
        ramadanQuizResult = "";
      }
    }
    renderRamadanScreens();
    renderRamadanEpisodeList();
    renderRamadanPlayer();
    syncRamadanChildOffer();
    syncRamadanEidBanner();
  }

  function selectRamadanEpisode(episodeId, { autoStart = false } = {}) {
    const episode = getRamadanEpisodeById(episodeId);
    if (!episode) return;
    if (isRamadanEpisodeLocked(episode)) {
      setRamadanStatus(
        episode.releaseDay >= 1
          ? `هذه الحكاية تُفتح تلقائيًا في ليلة ${episode.releaseDay} من رمضان، بإذن الله.`
          : "هذه الحكاية غير متاحة الآن.",
        ""
      );
      return;
    }
    const wasPlaying = ramadanPlaying;
    ramadanPlayToken += 1;
    clearRamadanTimers();
    ramadanPlaying = false;
    ramadanSegmentStartedAt = 0;
    if (wasPlaying) stopSpeaking();
    resetRamadanRecorder();
    ramadanActiveEpisodeId = episode.id;
    ramadanSegmentIndex = 0;
    ramadanPhase = "listen";
    ramadanQuizResult = "";
    ramadanWrongChoices = new Set();
    ramadanShareExpanded = false;
    ramadanScreen = "episodes";
    renderRamadanScreens();
    renderRamadanEpisodeList();
    renderRamadanPlayer();
    syncRamadanEidBanner({ prefillFromEpisode: true });
    if (autoStart) startRamadanPlayback();
    else setRamadanStatus("", "");
  }

  function finishRamadanStorySegments(episode) {
    clearRamadanTimers();
    ramadanPlaying = false;
    ramadanPlayToken += 1;
    ramadanSegmentStartedAt = 0;
    if (episode.quiz && ramadanQuizResult !== "correct" && ramadanQuizResult !== "skipped") {
      ramadanPhase = "quiz";
      ramadanQuizResult = "";
      ramadanWrongChoices = new Set();
      setRamadanStatus("وصلت إلى نهاية الحكاية. أجب عن السؤال الختامي أو تخطَّه لإكمال الحكاية.", "");
      renderRamadanStage();
      syncRamadanPlayButton();
      return;
    }
    completeRamadanEpisode(episode);
  }

  function completeRamadanEpisode(episode) {
    clearRamadanTimers();
    ramadanPlaying = false;
    ramadanPlayToken += 1;
    ramadanSegmentStartedAt = 0;
    const streakResult = recordDailyStreakCompletion();
    markRamadanEpisodeCompleted(episode.id);
    resetRamadanRecorder();
    ramadanRecorderEpisodeId = episode.id;
    ramadanPhase = "complete";
    ramadanShareExpanded = false;
    setRamadanStatus(
      `${episode.quiz && ramadanQuizResult === "correct" ? "أحسنت! إجابة صحيحة وأكملت الحكاية." : "أكملت الحكاية بنجاح."} سلسلة إنجازك اليومية الآن ${streakResult.streak} ${streakResult.streakWord}. يمكنك مشاركة إنجازك الآن.`,
      "success"
    );
    renderRamadanStage();
    syncRamadanPlayButton();
    renderRamadanEpisodeList();
  }

  function startRamadanSegmentReading(token) {
    if (token !== ramadanPlayToken || !ramadanPlaying) return;
    clearRamadanTimers();
    const episode = getActiveRamadanEpisode();
    if (!episode) {
      stopRamadanPlayback({ silent: true });
      return;
    }
    const segment = episode.segments[ramadanSegmentIndex];
    if (!segment) {
      finishRamadanStorySegments(episode);
      return;
    }
    ramadanSegmentStartedAt = Date.now();
    setRamadanStatus(`جارٍ الاستماع إلى المقطع ${ramadanSegmentIndex + 1} من ${episode.segments.length}...`, "");
    startRamadanProgressClock();
    const isLast = ramadanSegmentIndex >= episode.segments.length - 1;
    const finishSegment = (delay = 650) => {
      if (token !== ramadanPlayToken || !ramadanPlaying) return;
      if (ramadanAdvanceTimer !== null) return;
      if (ramadanSegmentWatchdogTimer !== null) {
        window.clearTimeout(ramadanSegmentWatchdogTimer);
        ramadanSegmentWatchdogTimer = null;
      }
      ramadanAdvanceTimer = window.setTimeout(() => {
        ramadanAdvanceTimer = null;
        advanceRamadanAfterSegment();
      }, Math.max(0, delay));
    };
    const segmentSeconds = Math.max(1, estimateRamadanEpisodeSeconds([segment]));
    const watchdogMs = Math.max(30000, Math.round(segmentSeconds * 1000 * 1.6) + 15000);
    ramadanSegmentWatchdogTimer = window.setTimeout(() => {
      ramadanSegmentWatchdogTimer = null;
      finishSegment(0);
    }, watchdogMs);
    const pauseAfter = isLast ? 900 : Math.max(800, RAMADAN_SEGMENT_PAUSE_MS);
    Promise.resolve()
      .then(() => speakText(segment, "ar-SA", {
        allowFallback: true,
        rate: RAMADAN_NARRATION_RATE,
        onEnd: () => finishSegment(pauseAfter),
        onError: () => {
          if (token !== ramadanPlayToken || !ramadanPlaying) return;
          setRamadanStatus("تعذّر تشغيل الصوت لهذا المقطع؛ سنكمل تلقائيًا إلى المقطع التالي.", "");
          finishSegment(1800);
        }
      }))
      .catch(() => {
        if (token !== ramadanPlayToken || !ramadanPlaying) return;
        setRamadanStatus("الصوت غير متاح حاليًا؛ سنكمل المقاطع تلقائيًا.", "");
        finishSegment(1800);
      });
  }

  function advanceRamadanAfterSegment() {
    if (!ramadanPlaying) return;
    const episode = getActiveRamadanEpisode();
    if (!episode) {
      stopRamadanPlayback({ silent: true });
      return;
    }
    if (ramadanSegmentIndex < episode.segments.length - 1) {
      ramadanSegmentIndex += 1;
      ramadanSegmentStartedAt = Date.now();
      renderRamadanStage();
      syncRamadanPlayButton();
      startRamadanSegmentReading(ramadanPlayToken);
      return;
    }
    finishRamadanStorySegments(episode);
  }

  function startRamadanPlayback() {
    const episode = getActiveRamadanEpisode();
    if (!episode) {
      setRamadanStatus("اختر حكاية أولًا.", "error");
      return;
    }
    if (isRamadanEpisodeLocked(episode)) {
      setRamadanStatus(`هذه الحكاية تُفتح تلقائيًا في ليلة ${episode.releaseDay} من رمضان، بإذن الله.`, "error");
      return;
    }
    if (ramadanPhase !== "listen" || ramadanPlaying) return;
    if (!episode.segments[ramadanSegmentIndex]) {
      ramadanSegmentIndex = 0;
      renderRamadanStage();
    }
    ramadanPlaying = true;
    ramadanPlayToken += 1;
    const token = ramadanPlayToken;
    setRamadanStatus("", "");
    syncRamadanPlayButton();
    startRamadanSegmentReading(token);
  }

  function moveRamadanSegment(delta) {
    const episode = getActiveRamadanEpisode();
    if (!episode || ramadanPhase !== "listen") return;
    const wasPlaying = ramadanPlaying;
    if (wasPlaying) {
      ramadanPlaying = false;
      ramadanPlayToken += 1;
      ramadanSegmentStartedAt = 0;
      clearRamadanTimers();
      stopSpeaking();
    }
    if (delta > 0 && ramadanSegmentIndex >= episode.segments.length - 1) {
      finishRamadanStorySegments(episode);
      return;
    }
    const nextIndex = Math.min(Math.max(ramadanSegmentIndex + delta, 0), episode.segments.length - 1);
    if (nextIndex === ramadanSegmentIndex) return;
    ramadanSegmentIndex = nextIndex;
    renderRamadanStage();
    syncRamadanPlayButton();
    if (wasPlaying) setRamadanStatus("تم الانتقال بين المقاطع وإيقاف الاستماع. اضغط «استماع» لمتابعة الحكاية من هذا المقطع.", "");
    else setRamadanStatus("", "");
  }

  ramadanView.addEventListener("click", async (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const screenBtn = target.closest("[data-ramadan-screen]");
    if (screenBtn) {
      const nextScreen = screenBtn.dataset.ramadanScreen === "plans" ? "plans" : "episodes";
      if (nextScreen !== ramadanScreen) {
        if (nextScreen === "plans") {
          if (ramadanPlaying) stopRamadanPlayback({ silent: true });
          resetRamadanRecorder();
        }
        ramadanScreen = nextScreen;
        renderRamadanScreens();
        if (nextScreen === "plans") {
          syncRamadanChildOffer({ prefillFromEpisode: true });
          syncRamadanEidBanner({ prefillFromEpisode: true });
        }
        if (nextScreen === "episodes") renderRamadanPlayer();
      }
      return;
    }

    const recorderBtn = target.closest("[data-ramadan-recorder]");
    if (recorderBtn) {
      if (recorderBtn.disabled) return;
      const action = recorderBtn.dataset.ramadanRecorder;
      if (action === "record") void startRamadanRecorder();
      else if (action === "stop") stopRamadanRecorder();
      else if (action === "listen") toggleRamadanRecorderPlayback();
      else if (action === "delete") deleteRamadanRecorderRecording();
      return;
    }

    const episodeBtn = target.closest("[data-ramadan-episode]");
    if (episodeBtn) {
      selectRamadanEpisode(episodeBtn.dataset.ramadanEpisode);
      return;
    }

    if (target.closest("#ramadanPlayToggle")) {
      if (ramadanPlaying) stopRamadanPlayback();
      else startRamadanPlayback();
      return;
    }

    if (target.closest("#ramadanPrevSegment")) {
      moveRamadanSegment(-1);
      return;
    }

    if (target.closest("#ramadanNextSegment")) {
      moveRamadanSegment(1);
      return;
    }

    const quizChoiceBtn = target.closest("[data-ramadan-quiz-choice]");
    if (quizChoiceBtn) {
      if (quizChoiceBtn.disabled) return;
      const episode = getActiveRamadanEpisode();
      const quiz = episode?.quiz;
      if (!episode || !quiz || ramadanPhase !== "quiz") return;
      const choiceIndex = Number(quizChoiceBtn.dataset.ramadanQuizChoice);
      if (choiceIndex === quiz.answerIndex) {
        ramadanQuizResult = "correct";
        completeRamadanEpisode(episode);
      } else {
        ramadanWrongChoices.add(choiceIndex);
        ramadanQuizResult = "wrong";
        setRamadanStatus("إجابة غير صحيحة، جرّب خيارًا آخر أو تخطَّ السؤال.", "error");
        renderRamadanStage();
      }
      return;
    }

    if (target.closest("[data-ramadan-skip-quiz]")) {
      const episode = getActiveRamadanEpisode();
      if (!episode || ramadanPhase !== "quiz") return;
      ramadanQuizResult = "skipped";
      completeRamadanEpisode(episode);
      return;
    }

    if (target.closest("[data-ramadan-open-plans]")) {
      if (ramadanPlaying) stopRamadanPlayback({ silent: true });
      resetRamadanRecorder();
      ramadanScreen = "plans";
      renderRamadanScreens();
      syncRamadanChildOffer({ prefillFromEpisode: true });
      syncRamadanEidBanner({ prefillFromEpisode: true });
      return;
    }

    if (target.closest("[data-ramadan-replay]")) {
      const episode = getActiveRamadanEpisode();
      if (episode) selectRamadanEpisode(episode.id, { autoStart: true });
      return;
    }

    if (target.closest("#ramadanShareBtn")) {
      const episode = getActiveRamadanEpisode();
      if (!episode || ramadanPhase !== "complete") return;
      ramadanShareExpanded = !ramadanShareExpanded;
      renderRamadanStage();
      if (ramadanShareExpanded) {
        const shareCard = ramadanView.querySelector("#ramadanShareCard");
        if (shareCard) shareCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }

    const childOfferLink = target.closest("[data-ramadan-child-offer]");
    if (childOfferLink) {
      syncRamadanChildOffer();
      return;
    }

    const eidOfferLink = target.closest("[data-ramadan-eid-offer]");
    if (eidOfferLink) {
      syncRamadanEidBanner();
      return;
    }

    const shareCopyBtn = target.closest("[data-ramadan-share-copy]");
    if (shareCopyBtn) {
      const episode = getActiveRamadanEpisode();
      if (!episode || ramadanPhase !== "complete") return;
      const summary = buildRamadanShareSummary(episode);
      const copied = await copyDailyDrillSummary(summary.fullText);
      if (!copied) {
        showToast("تعذّر نسخ الملخص؛ جرّب مرة أخرى.");
        return;
      }
      showToast("تم نسخ ملخص الإنجاز.");
      const label = shareCopyBtn.querySelector("span");
      shareCopyBtn.classList.add("is-copied");
      if (label) label.textContent = "تم النسخ";
      window.setTimeout(() => {
        if (!shareCopyBtn.isConnected) return;
        shareCopyBtn.classList.remove("is-copied");
        if (label) label.textContent = "نسخ الملخص";
      }, 2200);
    }
  });

  ramadanView.addEventListener("input", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.id === "ramadanChildNameInput" || target.id === "ramadanChildEpisodeInput") {
      syncRamadanChildOffer();
      return;
    }
    if (target.id === "ramadanEidChildNameInput") {
      syncRamadanEidBanner();
    }
  });

  let previousRamadanView = appStore.getState().activeView;
  appStore.subscribe((state) => {
    const previous = previousRamadanView;
    previousRamadanView = state.activeView;
    if (previous === RAMADAN_VIEW && state.activeView !== RAMADAN_VIEW) {
      if (ramadanPlaying) stopRamadanPlayback({ silent: true });
      resetRamadanRecorder();
      ramadanShareExpanded = false;
    }
    if (state.activeView === RAMADAN_VIEW && previous !== RAMADAN_VIEW) {
      renderRamadan();
    }
  });

  renderKidsLessons();
  renderKidsNovels();
  renderAdultCourses();
  renderStories();
  renderMyCourses();
  renderLibrary();
  renderTales();
  renderNovelManager();
  renderTests();
  renderMistakeReview();
  renderDailyLife();
  scheduleRamadanUnlockWatcher();
  renderRamadan();
  renderSchedule();
  renderMessages();
  renderHome();
  if (window.lucide) window.lucide.createIcons();

  storiesView.querySelector("#curriculumStoriesStatus").textContent = "جارٍ تحميل القصص...";
  libraryView.querySelector("#curriculumLibraryStatus").textContent = "جارٍ تحميل القصص...";
  void loadCurriculumCatalog()
    .then(() => {
      renderStories();
      renderLibrary();
      renderTales();
      renderHome();
    })
    .catch((error) => {
      curriculumLoadError = error.message;
      renderStories();
      renderLibrary();
      renderTales();
      renderHome();
    });

  adultsView.querySelector("#adultCefrBtn").addEventListener("click", () => {
    void renderCefrRoadmap();
  });
  childrenView.querySelector("#kidsLanguage").addEventListener("change", (event) => {
    appStore.setLanguage("children", event.target.value);
    renderKidsLessons();
  });
  childrenView.querySelector("#kidsLevel").addEventListener("change", (event) => {
    appStore.setLevel("children", event.target.value);
    renderKidsLessons();
  });
  foundationView.querySelector("#foundationLanguage").addEventListener("change", () => {
    void renderFoundation();
  });
  childrenView.querySelector("#kidsOpenLevel").addEventListener("click", () => {
    const { languages: selectedLanguages, levels: selectedLevels } = appStore.getState();
    const languageId = selectedLanguages.children;
    const levelId = selectedLevels.children;
    renderLevelDetails("children", languageId, levelId);
  });
  adultsView.querySelector("#adultsLanguage").addEventListener("change", (event) => {
    appStore.setLanguage("adults", event.target.value);
    renderAdultCourses();
  });
  storiesView.querySelector("#storiesLanguage").addEventListener("change", (event) => {
    appStore.setLanguage("stories", event.target.value);
    renderStories();
  });
  storiesView.querySelector("#storiesAudience").addEventListener("change", (event) => {
    appStore.setStoryAudience(event.target.value);
    renderStories();
  });
  talesView.addEventListener("click", (event) => {
    const audienceButton = event.target.closest("[data-tales-audience]");
    if (audienceButton) {
      talesAudience = audienceButton.dataset.talesAudience === "children" ? "children" : "adults";
      if (talesAudience === "children") talesGenre = "all";
      renderTales();
      return;
    }
    const genreButton = event.target.closest("[data-tales-genre]");
    if (genreButton) {
      talesGenre = genreButton.dataset.talesGenre || "all";
      renderTales();
    }
  });
  coursesView.querySelector("#myCoursesLanguage").addEventListener("change", renderMyCourses);
  libraryView.querySelector("#libraryLanguage").addEventListener("change", renderLibrary);
  libraryView.querySelector("#libraryAudience").addEventListener("change", renderLibrary);
  libraryView.querySelector("#libraryType").addEventListener("change", renderLibrary);
  novelReaderView.addEventListener("change", (event) => {
    if (event.target.matches("[data-novel-page-select]")) {
      showNovelPage(Number(event.target.value));
    }
  });
  testsView.querySelector("#testsLanguage").addEventListener("change", renderTests);
  testsView.querySelector("#testsAudience").addEventListener("change", renderTests);

  libraryView.querySelector("#manageNovelLibraryBtn").addEventListener("click", () => {
    if (!requireAdminAction()) return;
    renderNovelManager();
    showView("إدارة المكتبة", "المكتبة");
  });
  novelManagerView.querySelector("#downloadNovelTemplate").addEventListener("click", () => {
    if (!requireAdminAction()) return;
    const template = {
      version: 1,
      novels: [{
        contentType: "novel",
        title: "عنوان الرواية",
        languageId: "ar",
        audience: "children",
        ageRange: "8–12",
        author: "اسم المؤلف",
        summary: "ملخص قصير",
        origin: "user_provided",
        license_proof: "",
        source_name: "",
        source_url: "",
        reviewed_at: "",
        is_published: false,
        translator: "اسم المترجم أو غير منطبق",
        parts: [{
          title: "الجزء الأول",
          chapters: [{ title: "الفصل الأول", text: "أضيفي هنا نصًا لديكِ صلاحية استخدامه." }]
        }]
      }]
    };
    const blobUrl = URL.createObjectURL(new Blob([JSON.stringify(template, null, 2)], {
      type: "application/json"
    }));
    const downloadLink = document.createElement("a");
    downloadLink.href = blobUrl;
    downloadLink.download = "nabd-library-content-template.json";
    downloadLink.click();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  });
  novelManagerView.addEventListener("submit", async (event) => {
    if (!requireAdminAction()) {
      event.preventDefault();
      renderNovelManager();
      return;
    }
    const importForm = event.target.closest("#novelImportForm");
    if (importForm) {
      event.preventDefault();
      const file = new FormData(importForm).get("novelFile");
      if (!(file instanceof File)) {
        novelManagerMessage = "اختاري ملفًا صالحًا للاستيراد.";
        renderNovelManager();
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        novelManagerMessage = "حجم الملف يتجاوز الحد المسموح (2 ميغابايت).";
        renderNovelManager();
        return;
      }
      try {
        const imported = parseNovelImport(await file.text(), file.name);
        const ids = new Set(getAllLibraryContent().map((item) => item.id));
        imported.forEach((novel) => {
          if (ids.has(novel.id)) throw new Error(`معرّف المحتوى موجود مسبقًا: ${novel.id}.`);
          ids.add(novel.id);
        });
        saveNovelRecords([...managedNovels, ...imported]);
        importForm.reset();
        const publishedCount = imported.filter(isNovelPublic).length;
        novelManagerMessage = publishedCount
          ? `تم استيراد ${imported.length} من عناصر المكتبة؛ ${publishedCount} منها منشور بعد التحقق من إثبات الترخيص وتاريخ المراجعة.`
          : `تم استيراد ${imported.length} من عناصر المكتبة كمسودات مخفية؛ أضيفي إثبات الترخيص وتاريخ المراجعة ثم أكّدي النشر.`;
        renderNovelManager();
        renderLibrary();
      } catch (error) {
        novelManagerMessage = `تعذّر استيراد الملف: ${error.message}`;
        renderNovelManager();
      }
      return;
    }

    const editForm = event.target.closest("[data-edit-novel]");
    if (!editForm) return;
    event.preventDefault();
    const novel = managedNovels.find((item) => item.id === editForm.dataset.editNovel);
    if (!novel) {
      novelManagerMessage = "تعذّر العثور على الرواية المراد تعديلها.";
      renderNovelManager();
      return;
    }
    const formData = new FormData(editForm);
    const reviewedAt = String(formData.get("reviewedAt")).trim();
    const reviewDateNeedsUpdate = isNovelPublic(novel) && reviewedAt === novel.reviewed_at;
    const updated = {
      ...novel,
      title: String(formData.get("title")).trim(),
      languageId: String(formData.get("languageId")),
      audience: String(formData.get("audience")),
      author: String(formData.get("author")).trim(),
      ageRange: String(formData.get("ageRange")).trim(),
      summary: String(formData.get("summary")).trim(),
      license_proof: String(formData.get("licenseProof")).trim(),
      source_name: String(formData.get("sourceName")).trim(),
      source_url: String(formData.get("sourceUrl")).trim(),
      reviewed_at: reviewDateNeedsUpdate ? null : reviewedAt || null,
      is_published: false,
      translator: String(formData.get("translator")).trim(),
      licenseStatus: "unverified",
      publicationStatus: "draft",
      licenseVerifiedAt: null
    };
    try {
      saveNovelRecords(managedNovels.map((item) => item.id === updated.id ? updated : item));
      novelManagerMessage = reviewDateNeedsUpdate
        ? "تم حفظ التعديلات كمسودة وحذف تاريخ المراجعة السابق؛ أدخلي تاريخ مراجعة جديدًا قبل النشر."
        : "تم حفظ التعديلات كمسودة؛ يلزم تأكيد الترخيص والنشر من جديد.";
      renderNovelManager();
      renderLibrary();
    } catch (error) {
      novelManagerMessage = `تعذّر حفظ الرواية: ${error.message}`;
      renderNovelManager();
    }
  });
  novelManagerView.addEventListener("change", (event) => {
    if (!isCurrentAdmin()) return;
    const checkbox = event.target.closest("[data-confirm-rights]");
    if (!checkbox) return;
    checkbox.closest(".novel-manage-card").querySelector("[data-publish-novel]").disabled = !checkbox.checked;
  });
  novelManagerView.addEventListener("click", (event) => {
    if (!requireAdminAction()) return;
    const resetButton = event.target.closest("#resetNovelStorage");
    if (resetButton) {
      if (!window.confirm("سيتم مسح جميع بيانات الروايات المحفوظة محليًا. هل تريدين المتابعة؟")) return;
      try {
        clearManagedNovels();
        managedNovels = [];
        novelStorageError = "";
        novelManagerMessage = "تم مسح بيانات الروايات المحلية.";
        renderNovelManager();
        renderLibrary();
      } catch (error) {
        novelManagerMessage = `تعذّر مسح بيانات التخزين: ${error.message}`;
        renderNovelManager();
      }
      return;
    }

    const publishButton = event.target.closest("[data-publish-novel]");
    const unpublishButton = event.target.closest("[data-unpublish-novel]");
    const deleteButton = event.target.closest("[data-delete-novel]");
    try {
      if (publishButton) {
        const novel = managedNovels.find((item) => item.id === publishButton.dataset.publishNovel);
        const rightsConfirmation = novel && [...novelManagerView.querySelectorAll("[data-confirm-rights]")]
          .find((checkbox) => checkbox.dataset.confirmRights === novel.id);
        if (!novel || !rightsConfirmation?.checked) {
          throw new Error("راجعي الحقوق وفعّلي مربع تأكيد الترخيص قبل النشر.");
        }
        const updated = publishVerifiedNovel(novel);
        saveNovelRecords(managedNovels.map((item) => item.id === updated.id ? updated : item));
        novelManagerMessage = "تم تأكيد البيانات ونشر المحتوى.";
      } else if (unpublishButton) {
        const novel = managedNovels.find((item) => item.id === unpublishButton.dataset.unpublishNovel);
        if (!novel) throw new Error("تعذّر العثور على المحتوى.");
        const updated = makeNovelUnpublished(novel);
        saveNovelRecords(managedNovels.map((item) => item.id === updated.id ? updated : item));
        novelManagerMessage = "تم إلغاء النشر وإرجاع الرواية إلى حالة غير مؤكدة.";
      } else if (deleteButton) {
        if (!window.confirm("هل تريدين حذف هذا المحتوى من التخزين المحلي؟")) return;
        saveNovelRecords(managedNovels.filter((item) => item.id !== deleteButton.dataset.deleteNovel));
        novelManagerMessage = "تم حذف الرواية.";
      } else {
        return;
      }
      renderNovelManager();
      renderLibrary();
    } catch (error) {
      novelManagerMessage = `تعذّر تنفيذ العملية: ${error.message}`;
      renderNovelManager();
    }
  });

  scheduleView.querySelector("#scheduleForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const startsAt = new Date(formData.get("startsAt"));
    if (!Number.isFinite(startsAt.getTime()) || startsAt <= new Date()) {
      showToast("اختاري موعدًا صحيحًا في المستقبل.");
      return;
    }
    appStore.addScheduleEntry({
      id: `schedule-${Date.now()}`,
      title: String(formData.get("title")).trim(),
      startsAt: startsAt.toISOString()
    });
    form.reset();
    renderSchedule();
    showToast("تمت إضافة الموعد إلى جدول هذه الجلسة.");
  });

  messagesView.querySelector("#publicChatForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const profile = appStore.getState().profile;
    const body = String(new FormData(form).get("body")).trim();
    const button = form.querySelector('button[type="submit"]');
    if (!profile || profile.isAnonymous) {
      messagesView.querySelector("#publicChatStatus").textContent = "سجّلي الدخول بحساب موثّق قبل الإرسال.";
      return;
    }
    button.disabled = true;
    try {
      await sendPublicMessage(profile, body);
      form.reset();
      messagesView.querySelector("#publicChatStatus").textContent = "";
    } catch (error) {
      messagesView.querySelector("#publicChatStatus").textContent = `تعذّر إرسال الرسالة: ${error.message}`;
    } finally {
      button.disabled = false;
    }
  });

  messagesView.querySelector("#directChatForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const profile = appStore.getState().profile;
    const body = String(new FormData(form).get("body")).trim();
    const button = form.querySelector('button[type="submit"]');
    if (!profile || profile.isAnonymous || !activeFriendshipId) {
      messagesView.querySelector("#directChatStatus").textContent = "سجّلي الدخول واختاري صديقًا لبدء محادثة خاصة.";
      return;
    }
    button.disabled = true;
    try {
      await sendDirectMessage(profile, activeFriendshipId, body);
      form.reset();
      messagesView.querySelector("#directChatStatus").textContent = "";
    } catch (error) {
      messagesView.querySelector("#directChatStatus").textContent = `تعذّر إرسال الرسالة الخاصة: ${error.message}`;
    } finally {
      button.disabled = false;
    }
  });

  messagesView.querySelector("#friendSearchForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const profile = appStore.getState().profile;
    const status = messagesView.querySelector("#friendSearchStatus");
    const button = form.querySelector('button[type="submit"]');
    const email = String(new FormData(form).get("email")).trim();
    if (!profile || profile.isAnonymous) {
      status.textContent = "سجّلي الدخول بحساب موثّق قبل إضافة الأصدقاء.";
      return;
    }
    button.disabled = true;
    status.textContent = "جارٍ البحث عن الحساب...";
    try {
      const match = await findUserByEmail(profile, email);
      if (!match?.uid) throw new Error("لم يُعثر على حساب بهذا البريد الإلكتروني.");
      await sendFriendRequest(profile, match.uid);
      status.textContent = `تم إرسال طلب الصداقة إلى ${match.displayName || email}.`;
      form.reset();
    } catch (error) {
      status.textContent = `تعذّر إرسال طلب الصداقة: ${error.message}`;
    } finally {
      button.disabled = false;
    }
  });

  messagesView.querySelectorAll("[data-chat-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.chatTab;
      messagesView.querySelectorAll("[data-chat-tab]").forEach((tab) => {
        const active = tab === button;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      messagesView.querySelector("#publicChatPanel").hidden = selected !== "public";
      messagesView.querySelector("#friendsPanel").hidden = selected !== "friends";
      messagesView.querySelector("#blockedPanel").hidden = selected !== "blocked";
    });
  });

  messagesView.addEventListener("click", async (event) => {
    const responseButton = event.target.closest("[data-respond-friendship]");
    const directButton = event.target.closest("[data-open-direct]");
    const blockButton = event.target.closest("[data-block-user]");
    const unblockButton = event.target.closest("[data-unblock-user]");
    try {
      if (responseButton) {
        await respondToFriendRequest(
          appStore.getState().profile,
          responseButton.dataset.respondFriendship,
          responseButton.dataset.friendshipStatus
        );
      } else if (directButton) {
        await openDirectChat(directButton.dataset.openDirect, directButton.dataset.otherUid);
      } else if (blockButton || (event.target.closest("#blockDirectUserBtn") && activeDirectUserUid)) {
        const targetUid = blockButton?.dataset.blockUser || activeDirectUserUid;
        await blockUser(appStore.getState().profile, targetUid);
        if (activeDirectUserUid === targetUid) {
          if (unsubscribeDirectMessages) unsubscribeDirectMessages();
          unsubscribeDirectMessages = null;
          activeFriendshipId = null;
          activeDirectUserUid = null;
          messagesView.querySelector("#directChatPanel").hidden = true;
        }
        messagesView.querySelector("#friendSearchStatus").textContent = "تم حظر المستخدم؛ لن يتمكن من مراسلتك.";
      } else if (unblockButton) {
        await unblockUser(appStore.getState().profile, unblockButton.dataset.unblockUser);
      }
    } catch (error) {
      messagesView.querySelector("#friendSearchStatus").textContent = `تعذّر تنفيذ العملية: ${error.message}`;
    }
  });

  const profileForm = settingsView.querySelector("#profileForm");
  profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = settingsView.querySelector("#profileStatus");
    const displayName = String(new FormData(profileForm).get("displayName")).trim();
    if (!displayName) {
      status.textContent = "اكتبي اسمًا صالحًا.";
      return;
    }
    if (!hasFirebaseConfig()) {
      status.textContent = "أكملي إعداد Firebase قبل تحديث الملف الشخصي.";
      return;
    }
    status.textContent = "جارٍ حفظ الاسم...";
    try {
      const profile = await updateUserProfile({ displayName });
      chatProfileReadyUid = null;
      appStore.setProfile(profile);
      renderMessages();
      void syncChatProfile(profile).then(() => {
        chatProfileReadyUid = profile.uid;
        renderMessages();
      }).catch((error) => {
        settingsView.querySelector("#profileStatus").textContent = `تم تحديث الاسم في الحساب، وتعذّرت مزامنته مع المحادثات: ${error.message}`;
      });
      status.textContent = "تم تحديث الاسم بنجاح.";
    } catch (error) {
      status.textContent = `تعذّر حفظ الاسم: ${error.message}`;
    }
  });

  settingsView.querySelector("#profilePhotoFile").addEventListener("change", async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const status = settingsView.querySelector("#photoStatus");
    status.textContent = "جارٍ رفع الصورة...";
    try {
      const profile = await uploadProfilePhoto(file);
      chatProfileReadyUid = profile.photoUploadFallback ? profile.uid : null;
      appStore.setProfile(profile);
      renderMessages();
      if (profile.photoUploadFallback) {
        const message = "تعذّر رفع الصورة إلى Firebase Storage؛ تم استخدام الصورة الافتراضية مؤقتًا على هذا الجهاز. يمكنك إعادة المحاولة لاحقًا.";
        status.textContent = message;
        showToast(message);
        return;
      }
      await syncChatProfile(profile);
      chatProfileReadyUid = profile.uid;
      renderMessages();
      status.textContent = "تم تحديث صورة الملف الشخصي.";
    } catch (error) {
      status.textContent = `تعذّر تحديث الصورة: ${error.message}`;
    } finally {
      input.value = "";
    }
  });

  settingsView.querySelector("#passwordForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const currentPassword = String(data.get("currentPassword"));
    const newPassword = String(data.get("newPassword"));
    const status = settingsView.querySelector("#passwordStatus");
    if (newPassword.length < 6) {
      status.textContent = "كلمة المرور الجديدة يجب أن تتكون من 6 أحرف على الأقل.";
      return;
    }
    status.textContent = "جارٍ التحقق وتحديث كلمة المرور...";
    try {
      await updateUserPassword(currentPassword, newPassword);
      form.reset();
      status.textContent = "تم تحديث كلمة المرور.";
    } catch (error) {
      status.textContent = `تعذّر تحديث كلمة المرور: ${error.message}`;
    }
  });

  settingsView.querySelector("#settingsThemeBtn").addEventListener("click", () => {
    appStore.setTheme(appStore.getState().theme === "dark" ? "light" : "dark");
  });
  backgroundsView.addEventListener("click", (event) => {
    const button = event.target.closest("[data-background-choice]");
    if (!button) return;
    try {
      appStore.setBackground(button.dataset.backgroundChoice);
      backgroundsView.querySelector("#backgroundSelectionStatus").textContent =
        `تم تطبيق خلفية ${button.dataset.backgroundName} وحفظها على هذا الجهاز.`;
    } catch (error) {
      showToast(error.message);
    }
  });
  settingsView.querySelector("#settingsLogoutBtn").addEventListener("click", () => {
    document.getElementById("logoutBtn").click();
  });
  adminView.querySelector("#reloadAdminUsers").addEventListener("click", () => void loadAdminUsers(true));
  adminView.querySelector("#loadMoreAdminUsers").addEventListener("click", () => void loadAdminUsers());
  adminView.querySelector("#adminUsersList").addEventListener("click", async (event) => {
    const banButton = event.target.closest("[data-admin-ban]");
    const deleteButton = event.target.closest("[data-admin-delete]");
    const status = adminView.querySelector("#adminUsersStatus");
    try {
      if (banButton) {
        const uid = banButton.dataset.adminBan;
        await setAdminUserBan(appStore.getState().profile, uid, banButton.dataset.userBanned !== "true");
        await loadAdminUsers(true);
      } else if (deleteButton) {
        const uid = deleteButton.dataset.adminDelete;
        if (!window.confirm("سيؤدي ذلك إلى حظر الحساب وحذف ملفه ورسائله العامة من Firestore. حذف حساب الدخول نفسه يتطلب صلاحيات خادم. هل تريد المتابعة؟")) return;
        status.textContent = "جارٍ حظر الحساب وحذف بياناته من Firestore...";
        await deleteAdminUser(appStore.getState().profile, uid);
        await loadAdminUsers(true);
      }
    } catch (error) {
      status.textContent = `تعذّر تنفيذ الإجراء الإداري: ${error.message}`;
    }
  });

  // ---------- مبدّل الملف السريع + قفل الإعدادات ولوحة الإدارة ----------
  const PROFILE_MODE_STORAGE_KEY = "nabd.profileMode.v1";
  const PIN_LOCK_STORAGE_KEY = "nabd.pinLock.v1";
  const PIN_PATTERN = /^[0-9]{4,8}$/;
  const PROFILE_MODES = Object.freeze({
    child: Object.freeze({ label: "ملف طفل", description: "تأسيس وقصص", defaultView: "التأسيس", storyAudience: "children", talesAudience: "children" }),
    adult: Object.freeze({ label: "ملف بالغ", description: "A1–C2 وقراءات", defaultView: "تعلم الكبار", storyAudience: "adults", talesAudience: "adults" })
  });
  const PROFILE_HIDDEN_VIEWS = Object.freeze({
    child: Object.freeze(["تعلم الكبار", "مواقف وحياة يومية"]),
    adult: Object.freeze(["التأسيس", "تعلم الأطفال"])
  });
  const PIN_PROTECTED_VIEWS = Object.freeze(["الإعدادات", "لوحة الإدارة"]);
  const protectedViewElements = {
    "الإعدادات": settingsView,
    "لوحة الإدارة": adminView
  };
  const lockedPinViews = new Set();
  let activeProfileMode = readProfileMode();
  let pinLockConfig = readPinLockConfig();

  function pinGateMarkup(viewName, idPrefix, icon) {
    const safeName = escapeHtml(viewName);
    return `
    <div class="pin-gate" data-pin-gate role="region" aria-labelledby="${idPrefix}PinGateTitle" hidden>
      <div class="pin-gate-card">
        <span class="pin-gate-icon" aria-hidden="true"><i data-lucide="${icon}"></i></span>
        <span class="view-kicker">قفل حماية إضافي للأدمن</span>
        <h2 id="${idPrefix}PinGateTitle">${safeName} محمية برمز القفل</h2>
        <p>أدخل رمز القفل للمتابعة إلى ${safeName}. هذا القفل طبقة حماية إضافية للأدمن فقط بعد التحقق من الحساب، ولا يمنح صلاحية إدارة لمن ليس أدمن.</p>
        <form class="pin-gate-form" data-pin-gate-form novalidate>
          <label for="${idPrefix}PinInput">رمز القفل</label>
          <input id="${idPrefix}PinInput" name="pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="••••" aria-describedby="${idPrefix}PinGateError" required>
          <div class="pin-gate-actions">
            <button class="primary-btn" type="submit"><i data-lucide="lock" aria-hidden="true"></i> فتح</button>
            <button class="soft-action" type="button" data-pin-gate-cancel><i data-lucide="arrow-right" aria-hidden="true"></i> العودة للرئيسية</button>
          </div>
          <p class="pin-gate-error" id="${idPrefix}PinGateError" data-pin-gate-error role="alert" aria-live="assertive"></p>
        </form>
      </div>
    </div>`;
  }

  function readProfileMode() {
    try {
      const saved = localStorage.getItem(PROFILE_MODE_STORAGE_KEY);
      return saved === "child" || saved === "adult" ? saved : "adult";
    } catch (error) {
      return "adult";
    }
  }

  function saveProfileMode(mode) {
    try {
      localStorage.setItem(PROFILE_MODE_STORAGE_KEY, mode);
    } catch (error) {
      // يبقى التبديل فعّالًا في الجلسة الحالية إذا تعذّر الحفظ المحلي.
    }
  }

  function isViewHiddenByProfile(viewName) {
    return (PROFILE_HIDDEN_VIEWS[activeProfileMode] || []).includes(viewName);
  }

  function openProfileDefaultView() {
    const defaultView = PROFILE_MODES[activeProfileMode].defaultView;
    const navItem = [...document.querySelectorAll(".nav-item[data-view]")]
      .find((item) => item.dataset.view === defaultView);
    if (navItem) navItem.click();
  }

  function applyProfileMode(mode, { persist = false, announce = false } = {}) {
    activeProfileMode = mode === "child" ? "child" : "adult";
    const config = PROFILE_MODES[activeProfileMode];
    if (persist) saveProfileMode(activeProfileMode);
    document.body.dataset.profile = activeProfileMode;
    document.querySelectorAll("[data-profile-choice]").forEach((button) => {
      const isActive = button.dataset.profileChoice === activeProfileMode;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
    document.querySelectorAll("#sidebar [data-profile]").forEach((element) => {
      element.hidden = element.dataset.profile !== activeProfileMode;
    });
    applySectionVisibility();
    const roleLabel = document.getElementById("profileRole");
    if (roleLabel) roleLabel.textContent = config.label;
    talesAudience = config.talesAudience;
    talesGenre = "all";
    if (appStore.getState().storyAudience !== config.storyAudience) {
      appStore.setStoryAudience(config.storyAudience);
    }
    renderStories();
    renderTales();
    if (isViewHiddenByProfile(appStore.getState().activeView)) {
      openProfileDefaultView();
    }
    syncAdminAccess();
    if (window.lucide) window.lucide.createIcons();
    if (announce) showToast(`تم التبديل إلى ${config.label} (${config.description}).`);
  }

  function normalizePinDigits(value) {
    return String(value ?? "")
      .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
      .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
      .replace(/[\s-]/g, "");
  }

  function createPinSalt() {
    try {
      if (window.crypto?.getRandomValues) {
        const bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
      }
    } catch (error) {
      // يقع على البديل المحلي أدناه.
    }
    return `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  }

  function fallbackPinHash(text) {
    let hash = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return `fallback-${(hash >>> 0).toString(16).padStart(8, "0")}`;
  }

  async function hashPin(pin, salt, algorithm = "sha256") {
    const payload = `${salt}:${pin}`;
    if (algorithm === "sha256" && window.crypto?.subtle) {
      const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(payload));
      return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    }
    return fallbackPinHash(payload);
  }

  function readPinLockConfig() {
    try {
      const raw = localStorage.getItem(PIN_LOCK_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.salt !== "string" || typeof parsed.hash !== "string") return null;
      return {
        v: 1,
        salt: parsed.salt,
        hash: parsed.hash,
        algo: parsed.algo === "fallback" ? "fallback" : "sha256"
      };
    } catch (error) {
      return null;
    }
  }

  async function savePinLock(pin) {
    const algo = window.crypto?.subtle ? "sha256" : "fallback";
    const salt = createPinSalt();
    const config = { v: 1, salt, hash: await hashPin(pin, salt, algo), algo };
    try {
      localStorage.setItem(PIN_LOCK_STORAGE_KEY, JSON.stringify(config));
    } catch (error) {
      throw new Error("تعذّر حفظ رمز القفل على هذا الجهاز.");
    }
    pinLockConfig = config;
  }

  function clearPinLock() {
    try {
      localStorage.removeItem(PIN_LOCK_STORAGE_KEY);
    } catch (error) {
      // يُعطّل القفل في الجلسة الحالية حتى لو تعذّر الحذف المحلي.
    }
    pinLockConfig = null;
    PIN_PROTECTED_VIEWS.forEach((viewName) => unlockProtectedView(viewName, { render: false }));
  }

  async function verifyPin(pin) {
    if (!pinLockConfig) return true;
    const hash = await hashPin(pin, pinLockConfig.salt, pinLockConfig.algo);
    return hash === pinLockConfig.hash;
  }

  function isPinProtectionActive() {
    return Boolean(pinLockConfig) && isCurrentAdmin();
  }

  function isProtectedViewLocked(viewName) {
    return isPinProtectionActive() && lockedPinViews.has(viewName);
  }

  function lockProtectedView(viewName) {
    const view = protectedViewElements[viewName];
    if (!view || !isPinProtectionActive()) return;
    lockedPinViews.add(viewName);
    view.classList.add("pin-locked");
    const gate = view.querySelector("[data-pin-gate]");
    if (!gate) return;
    gate.hidden = false;
    gate.querySelector("[data-pin-gate-form]")?.reset();
    const error = gate.querySelector("[data-pin-gate-error]");
    if (error) error.textContent = "";
    const submit = gate.querySelector('button[type="submit"]');
    if (submit) submit.disabled = false;
  }

  function unlockProtectedView(viewName, { render = true } = {}) {
    const view = protectedViewElements[viewName];
    if (!view) return;
    lockedPinViews.delete(viewName);
    view.classList.remove("pin-locked");
    const gate = view.querySelector("[data-pin-gate]");
    if (gate) {
      gate.hidden = true;
      gate.querySelector("[data-pin-gate-form]")?.reset();
      const error = gate.querySelector("[data-pin-gate-error]");
      if (error) error.textContent = "";
    }
    if (!render || appStore.getState().activeView !== viewName) return;
    if (viewName === "لوحة الإدارة") {
      if (isCurrentAdmin()) {
        renderAdminShellState();
        renderAdminPanelActiveTab();
      } else {
        renderAdminUnauthorizedState();
      }
    } else if (viewName === "الإعدادات") populateSettingsProfile();
  }

  appStore.subscribe((() => {
    let previousView = null;
    return (state) => {
      if (state.activeView === previousView) return;
      const leftView = previousView;
      previousView = state.activeView;
      if (leftView && PIN_PROTECTED_VIEWS.includes(leftView)) {
        lockProtectedView(leftView);
      }
      if (PIN_PROTECTED_VIEWS.includes(state.activeView)) {
        if (isPinProtectionActive()) lockProtectedView(state.activeView);
        else unlockProtectedView(state.activeView, { render: false });
      }
    };
  })());

  PIN_PROTECTED_VIEWS.forEach((viewName) => {
    const view = protectedViewElements[viewName];
    const gate = view?.querySelector("[data-pin-gate]");
    if (!gate) return;
    const form = gate.querySelector("[data-pin-gate-form]");
    const input = form?.querySelector('input[name="pin"]');
    const error = gate.querySelector("[data-pin-gate-error]");
    const submit = form?.querySelector('button[type="submit"]');
    gate.querySelector("[data-pin-gate-cancel]")?.addEventListener("click", () => {
      closeMobileMenu();
      showView("الرئيسية", "الرئيسية");
    });
    form?.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!input || !error) return;
      if (viewName === "لوحة الإدارة" && !isCurrentAdmin()) {
        renderAdminUnauthorizedState();
        unlockProtectedView(viewName, { render: false });
        showToast(ADMIN_UNAUTHORIZED_MESSAGE);
        return;
      }
      const pin = normalizePinDigits(input.value);
      if (!PIN_PATTERN.test(pin)) {
        error.textContent = "أدخل رمزًا من 4 إلى 8 أرقام.";
        input.focus();
        return;
      }
      if (submit) submit.disabled = true;
      error.textContent = "";
      try {
        const isValid = await verifyPin(pin);
        if (isValid) {
          unlockProtectedView(viewName);
          if (appStore.getState().activeView === viewName) {
            showToast(viewName === "لوحة الإدارة" ? "تم فتح لوحة الإدارة." : "تم فتح الإعدادات.");
          }
        } else {
          error.textContent = "الرمز غير صحيح. حاول مرة أخرى.";
          input.value = "";
          input.focus();
        }
      } catch (verifyError) {
        error.textContent = "تعذّر التحقق من الرمز على هذا الجهاز.";
      } finally {
        if (submit) submit.disabled = false;
      }
    });
  });

  const pinSettingsForm = settingsView.querySelector("#pinSettingsForm");
  const pinRemoveButton = settingsView.querySelector("#pinRemoveBtn");

  function setPinFormStatus(message, isError = false) {
    const status = settingsView.querySelector("#pinFormStatus");
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("is-error", Boolean(isError));
  }

  function renderPinSettingsState(message = "") {
    const pinSection = settingsView.querySelector("#pinSettings");
    const isAdmin = isCurrentAdmin();
    if (pinSection) pinSection.hidden = !isAdmin;
    if (!isAdmin) {
      setPinFormStatus("");
      return;
    }
    const enabled = Boolean(pinLockConfig);
    const status = settingsView.querySelector("#pinSettingsStatus");
    if (status) {
      status.textContent = enabled ? "القفل مفعّل" : "القفل غير مفعّل";
      status.classList.toggle("is-on", enabled);
    }
    const saveLabel = settingsView.querySelector("#pinSaveLabel");
    if (saveLabel) saveLabel.textContent = enabled ? "تغيير الرمز" : "تفعيل القفل";
    if (pinRemoveButton) pinRemoveButton.hidden = !enabled;
    setPinFormStatus(message);
  }

  function populateSettingsProfile() {
    const state = appStore.getState();
    profileForm.elements.displayName.value = state.profile?.name || "";
    profileForm.elements.email.value = state.profile?.email || "";
    settingsView.querySelector("#profilePhotoPreview").src =
      state.profile?.photoUrl || document.getElementById("profilePhoto").src;
    pinSettingsForm?.reset();
    renderPinSettingsState();
  }

  pinSettingsForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!requireAdminAction()) return;
    const formData = new FormData(pinSettingsForm);
    const newPin = normalizePinDigits(formData.get("newPin"));
    const confirmPin = normalizePinDigits(formData.get("confirmPin"));
    if (!PIN_PATTERN.test(newPin)) {
      setPinFormStatus("أدخل رمزًا من 4 إلى 8 أرقام.", true);
      pinSettingsForm.elements.newPin.focus();
      return;
    }
    if (newPin !== confirmPin) {
      setPinFormStatus("الرمزان غير متطابقين. أعد إدخال التأكيد.", true);
      pinSettingsForm.elements.confirmPin.focus();
      return;
    }
    const saveButton = pinSettingsForm.querySelector('button[type="submit"]');
    if (saveButton) saveButton.disabled = true;
    const wasEnabled = Boolean(pinLockConfig);
    try {
      await savePinLock(newPin);
      pinSettingsForm.reset();
      renderPinSettingsState(wasEnabled ? "تم تغيير رمز القفل." : "تم تفعيل القفل. سيُطلب الرمز عند فتح الإعدادات أو لوحة الإدارة.");
      showToast(wasEnabled ? "تم تغيير رمز القفل." : "تم تفعيل قفل الإعدادات ولوحة الإدارة.");
    } catch (error) {
      setPinFormStatus(error.message || "تعذّر حفظ رمز القفل.", true);
    } finally {
      if (saveButton) saveButton.disabled = false;
    }
  });

  pinRemoveButton?.addEventListener("click", () => {
    if (!requireAdminAction()) return;
    clearPinLock();
    pinSettingsForm?.reset();
    renderPinSettingsState("تمت إزالة القفل من هذا الجهاز.");
    showToast("تمت إزالة قفل الإعدادات ولوحة الإدارة.");
  });

  document.querySelectorAll("[data-profile-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextMode = button.dataset.profileChoice === "child" ? "child" : "adult";
      if (nextMode === activeProfileMode) return;
      applyProfileMode(nextMode, { persist: true, announce: true });
    });
  });

  applyProfileMode(activeProfileMode);
  void verifyAdminSessionInBackground();
  void loadRemoteSiteSettings();

  const quranApiBase = "https://api.alquran.cloud/v1";
  const quranCache = new Map();
  const quranTafsirCache = new Map();
  const adhkarCounts = new Map();
  const quranAudio = religiousView.querySelector("#quranAudio");
  const quranSurahSelect = religiousView.querySelector("#quranSurah");
  const quranReciterSelect = religiousView.querySelector("#quranReciter");
  const quranPlayButton = religiousView.querySelector("#quranPlayPage");
  const quranStopButton = religiousView.querySelector("#quranStopButton");
  const quranPlaybackStatus = religiousView.querySelector("#quranPlaybackStatus");
  const quranConnectivity = religiousView.querySelector("#quranConnectivity");
  const quranPagesContainer = religiousView.querySelector("#quranPages");
  const quranPageStrip = religiousView.querySelector("#quranPageStrip");
  const ayahPanel = religiousView.querySelector("#quranAyahPanel");
  let quranSurahCatalog = null;
  let quranSurahData = null;
  let quranPages = [];
  let quranCurrentPageIndex = 0;
  let quranSelectedAyahIndex = -1;
  let quranRequestId = 0;
  let quranPlaybackMode = null;
  let quranPlayQueue = [];
  let quranPlayPosition = 0;
  let quranRepeatLimit = 1;
  let quranRepeatIndex = 1;
  let quranPlaybackActive = false;
  let quranPlayToken = 0;
  let ayahRepeatValue = 3;
  let ayahPanelTafsir = { surah: null, ayah: null, edition: null, text: "", loading: false };
  let tafsirRequestId = 0;
  let tafsirRepeatToken = 0;
  let tafsirRepeatActive = false;
  let adhkarCategory = "all";

  function updateQuranConnectivity() {
    const online = navigator.onLine;
    quranConnectivity.classList.toggle("offline", !online);
    quranConnectivity.textContent = online
      ? "الاتصال بالإنترنت متاح. يلزم الاتصال لجلب نص السور والتلاوات والتفاسير."
      : "لا يوجد اتصال بالإنترنت. قراءة السور والتلاوات تحتاج إلى الاتصال؛ أعد المحاولة بعد عودة الاتصال.";
  }

  async function fetchQuranData(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`استجاب المصدر برمز HTTP ${response.status}.`);
    const result = await response.json();
    if (result.code !== 200 || !result.data) {
      throw new Error(result.status || "تعذّر التحقق من استجابة مصدر القرآن.");
    }
    return result.data;
  }

  function setQuranPlaybackStatus(message, isError = false) {
    quranPlaybackStatus.textContent = message;
    quranPlaybackStatus.classList.toggle("error", isError);
  }

  function setAyahRepeatStatus(message, isError = false) {
    const element = ayahPanel.querySelector("#ayahRepeatStatus");
    if (!element) return;
    element.textContent = message;
    element.classList.toggle("error", isError);
  }

  function setTafsirRepeatStatus(message, isError = false) {
    const element = ayahPanel.querySelector("#ayahTafsirStatus");
    if (!element) return;
    element.textContent = message;
    element.classList.toggle("error", isError);
  }

  function syncQuranPlaybackUi() {
    quranPlayButton.disabled = quranPlaybackActive;
    quranStopButton.disabled = !quranPlaybackActive;
    const repeatButton = ayahPanel.querySelector("#ayahRepeatPlay");
    const repeatStopButton = ayahPanel.querySelector("#ayahRepeatStop");
    if (repeatButton) repeatButton.disabled = quranPlaybackActive;
    if (repeatStopButton) repeatStopButton.disabled = !(quranPlaybackActive && quranPlaybackMode === "ayah");
  }

  function updateMushafAyahHighlight() {
    const playingIndex = quranPlaybackActive ? quranPlayQueue[quranPlayPosition] : -1;
    religiousView.querySelectorAll("[data-quran-ayah-index]").forEach((button) => {
      const index = Number(button.dataset.quranAyahIndex);
      const selected = index === quranSelectedAyahIndex;
      const playing = index === playingIndex;
      button.classList.toggle("selected", selected);
      button.classList.toggle("playing", playing);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function renderQuranPage() {
    const surah = quranSurahData;
    const total = quranPages.length;
    if (!surah || !total || !quranPagesContainer) {
      quranPagesContainer?.replaceChildren();
      quranPageStrip?.replaceChildren();
      return;
    }
    quranCurrentPageIndex = Math.min(Math.max(quranCurrentPageIndex, 0), total - 1);
    const current = quranPages[quranCurrentPageIndex];
    const showBasmala = surahShowsBasmalaHeader(surah.number) && current.ayahs.some(({ ayah }) => ayah.numberInSurah === 1);
    const pageCard = document.createElement("article");
    pageCard.className = "mushaf-page";
    pageCard.dataset.page = String(current.page);
    const header = document.createElement("header");
    header.className = "mushaf-page-header";
    const ornamentLeft = document.createElement("span");
    ornamentLeft.className = "mushaf-page-ornament";
    ornamentLeft.textContent = "۞";
    const headerBody = document.createElement("div");
    headerBody.className = "mushaf-page-header-body";
    const title = document.createElement("strong");
    const surahLabel = surah.name.replace(/^سُورَةُ\s*/u, "");
    title.textContent = `سورة ${surahLabel}`;
    const sub = document.createElement("small");
    sub.textContent = `صفحة المصحف ${formatAyahNumber(current.page)} · الوجه ${formatAyahNumber(quranCurrentPageIndex + 1)} من ${formatAyahNumber(total)}`;
    headerBody.append(title, sub);
    const ornamentRight = document.createElement("span");
    ornamentRight.className = "mushaf-page-ornament";
    ornamentRight.textContent = "۞";
    header.append(ornamentLeft, headerBody, ornamentRight);
    const body = document.createElement("div");
    body.className = "mushaf-page-body";
    if (showBasmala) {
      const basmala = document.createElement("p");
      basmala.className = "mushaf-basmala";
      basmala.textContent = "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";
      body.appendChild(basmala);
    }
    const textWrap = document.createElement("p");
    textWrap.className = "mushaf-text";
    current.ayahs.forEach(({ ayah, index }) => {
      const ayahNumber = Number.isInteger(ayah.numberInSurah) ? ayah.numberInSurah : index + 1;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "mushaf-ayah";
      button.dataset.quranAyahIndex = String(index);
      button.setAttribute("aria-pressed", "false");
      let text = ayah.text || "";
      if (surah.number !== 1 && ayahNumber === 1) text = stripLeadingBasmala(text);
      const textSpan = document.createElement("span");
      textSpan.className = "mushaf-ayah-text";
      textSpan.textContent = `${text} `;
      const numberSpan = document.createElement("span");
      numberSpan.className = "mushaf-ayah-number";
      numberSpan.textContent = `﴿${formatAyahNumber(ayahNumber)}﴾`;
      button.append(textSpan, numberSpan);
      textWrap.append(button, document.createTextNode(" "));
    });
    body.appendChild(textWrap);
    const footer = document.createElement("footer");
    footer.className = "mushaf-page-footer";
    footer.textContent = `صدق الله العظيم · سورة ${surahLabel}`;
    pageCard.append(header, body, footer);
    quranPagesContainer.replaceChildren(pageCard);
    quranPageStrip.innerHTML = quranPages.map((group, index) =>
      `<button class="mushaf-page-chip${index === quranCurrentPageIndex ? " active" : ""}" type="button" data-quran-page-index="${index}" aria-pressed="${index === quranCurrentPageIndex}" aria-label="الوجه ${formatAyahNumber(index + 1)} — صفحة المصحف ${formatAyahNumber(group.page)}">${formatAyahNumber(group.page)}</button>`
    ).join("");
    const prevButton = religiousView.querySelector("#quranPrevPage");
    const nextButton = religiousView.querySelector("#quranNextPage");
    prevButton.disabled = quranCurrentPageIndex <= 0;
    nextButton.disabled = quranCurrentPageIndex >= total - 1;
    religiousView.querySelector("#quranPageNumber").textContent = formatAyahNumber(quranCurrentPageIndex + 1);
    religiousView.querySelector("#quranPageTotal").textContent = formatAyahNumber(total);
    religiousView.querySelector("#quranMushafPage").textContent = formatAyahNumber(current.page);
    religiousView.querySelector("#quranSurahTitle").textContent = `سورة ${surahLabel}`;
    const revelation = surah.revelationType === "Medinan" ? "مدنية" : surah.revelationType === "Meccan" ? "مكية" : (surah.revelationType || "");
    const metaParts = [];
    if (Number.isInteger(surah.numberOfAyahs)) metaParts.push(`${formatAyahNumber(surah.numberOfAyahs)} آية`);
    if (revelation) metaParts.push(revelation);
    metaParts.push(`${formatAyahNumber(total)} ${total === 1 ? "وجه" : total === 2 ? "وجهان" : "أوجه"}`);
    if (Number.isInteger(surah.number)) metaParts.push(`ترتيبها ${formatAyahNumber(surah.number)}`);
    religiousView.querySelector("#quranSurahMeta").textContent = metaParts.join(" · ");
    updateMushafAyahHighlight();
    if (window.lucide) window.lucide.createIcons();
  }

  function stopQuranPlayback(message = "تم إيقاف التلاوة.", isError = false) {
    quranPlayToken += 1;
    const wasAyahMode = quranPlaybackActive && quranPlaybackMode === "ayah";
    quranPlaybackActive = false;
    quranPlaybackMode = null;
    quranPlayQueue = [];
    quranPlayPosition = 0;
    quranAudio.pause();
    quranAudio.removeAttribute("src");
    quranAudio.load();
    syncQuranPlaybackUi();
    updateMushafAyahHighlight();
    if (wasAyahMode) setAyahRepeatStatus(message || "تم إيقاف تكرار الآية.", isError);
    if (message) setQuranPlaybackStatus(message, isError);
  }

  async function playCurrentQuranAyah(replay = false) {
    const token = quranPlayToken;
    const ayahIndex = quranPlayQueue[quranPlayPosition];
    const ayah = quranSurahData?.ayahs[ayahIndex];
    if (!ayah) {
      stopQuranPlayback("تعذّر العثور على الآية المطلوبة.", true);
      return;
    }
    const audioUrl = [ayah.audio, ...(ayah.audioSecondary || [])].find(hasSecureUrl);
    if (!audioUrl) {
      stopQuranPlayback(`لا يتوفر رابط صوت صالح للآية ${ayah.numberInSurah || ayahIndex + 1}.`, true);
      return;
    }
    if (replay) {
      try {
        quranAudio.currentTime = 0;
      } catch {
        quranAudio.src = audioUrl;
        quranAudio.load();
      }
    } else {
      quranAudio.src = audioUrl;
      quranAudio.load();
    }
    updateMushafAyahHighlight();
    try {
      await quranAudio.play();
      if (token !== quranPlayToken) return;
      const ayahNumber = ayah.numberInSurah || ayahIndex + 1;
      if (quranPlaybackMode === "ayah") {
        setQuranPlaybackStatus(`تكرار الآية ${formatAyahNumber(ayahNumber)} — المرة ${formatAyahNumber(quranRepeatIndex)} من ${formatAyahNumber(quranRepeatLimit)}.`);
        setAyahRepeatStatus(`جارٍ تشغيل التكرار ${formatAyahNumber(quranRepeatIndex)} من ${formatAyahNumber(quranRepeatLimit)}.`);
      } else {
        const page = quranPages[quranCurrentPageIndex];
        setQuranPlaybackStatus(`تلاوة صفحة المصحف ${formatAyahNumber(page?.page ?? 1)} — الآية ${formatAyahNumber(ayahNumber)} (${formatAyahNumber(quranPlayPosition + 1)} من ${formatAyahNumber(quranPlayQueue.length)}).`);
      }
    } catch (error) {
      if (token !== quranPlayToken) return;
      const wasAyahMode = quranPlaybackMode === "ayah";
      quranPlaybackActive = false;
      quranPlaybackMode = null;
      quranPlayQueue = [];
      quranPlayPosition = 0;
      syncQuranPlaybackUi();
      updateMushafAyahHighlight();
      const message = navigator.onLine
        ? `تعذّر تشغيل التلاوة: ${error.message || "تحقّق من إعدادات الصوت أو جرّب قارئًا آخر."}`
        : "انقطع الاتصال بالإنترنت وتعذّر تحميل التلاوة.";
      setQuranPlaybackStatus(message, true);
      if (wasAyahMode) setAyahRepeatStatus(message, true);
    }
  }

  function startPagePlayback() {
    if (!quranSurahData || !quranPages.length) {
      setQuranPlaybackStatus("اختر سورة وانتظر تحميل آياتها أولًا.", true);
      return;
    }
    const page = quranPages[quranCurrentPageIndex];
    if (!page?.ayahs?.length) {
      setQuranPlaybackStatus("هذه الصفحة لا تحتوي على آيات.", true);
      return;
    }
    stopTafsirRepeat();
    stopQuranPlayback("");
    quranPlaybackMode = "page";
    quranPlayQueue = page.ayahs.map((entry) => entry.index);
    quranPlayPosition = 0;
    quranRepeatLimit = 1;
    quranRepeatIndex = 1;
    quranPlaybackActive = true;
    syncQuranPlaybackUi();
    updateMushafAyahHighlight();
    void playCurrentQuranAyah();
  }

  function startAyahRepeat() {
    if (!quranSurahData || quranSelectedAyahIndex < 0) {
      setQuranPlaybackStatus("اضغط على آية من المصحف أولًا.", true);
      return;
    }
    const ayah = quranSurahData.ayahs[quranSelectedAyahIndex];
    if (!ayah) return;
    const count = clampRepeatCount(ayahRepeatValue);
    setAyahRepeatValue(count, true);
    stopTafsirRepeat();
    stopQuranPlayback("");
    quranPlaybackMode = "ayah";
    quranPlayQueue = [quranSelectedAyahIndex];
    quranPlayPosition = 0;
    quranRepeatLimit = count;
    quranRepeatIndex = 1;
    quranPlaybackActive = true;
    syncQuranPlaybackUi();
    updateMushafAyahHighlight();
    setAyahRepeatStatus(`جارٍ تشغيل تكرار الآية ${formatAyahNumber(ayah.numberInSurah ?? quranSelectedAyahIndex + 1)} ${formatAyahNumber(count)} مرة.`);
    void playCurrentQuranAyah();
  }

  function goToQuranPage(index) {
    if (!quranPages.length) return;
    const next = Math.min(Math.max(Number(index) || 0, 0), quranPages.length - 1);
    if (next === quranCurrentPageIndex) return;
    if (quranPlaybackActive) stopQuranPlayback("تم إيقاف التلاوة عند الانتقال إلى صفحة أخرى.");
    closeAyahPanel();
    quranCurrentPageIndex = next;
    renderQuranPage();
    const page = quranPages[quranCurrentPageIndex];
    setQuranPlaybackStatus(`الوجه ${formatAyahNumber(quranCurrentPageIndex + 1)} من ${formatAyahNumber(quranPages.length)} — صفحة المصحف ${formatAyahNumber(page.page)}. اضغط «تلاوة الصفحة» أو اضغط أي آية لتكرارها وقراءة تفسيرها.`);
    quranPagesContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function loadQuranSurah({ resetPage = true } = {}) {
    const surahNumber = Number(quranSurahSelect.value);
    const edition = quranReciterSelect.value;
    if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) return;
    const requestId = ++quranRequestId;
    stopQuranPlayback("");
    closeAyahPanel();
    quranSurahData = null;
    quranPages = [];
    religiousView.querySelector("#quranPrevPage").disabled = true;
    religiousView.querySelector("#quranNextPage").disabled = true;
    quranPagesContainer.innerHTML = `<div class="mushaf-loading"><span class="mushaf-loading-ornament" aria-hidden="true">۞</span><p>جارٍ فتح المصحف وتحميل نص السورة...</p></div>`;
    quranPageStrip.replaceChildren();
    religiousView.querySelector("#quranSurahMeta").textContent = "";
    setQuranPlaybackStatus("جارٍ تحميل نص السورة والتلاوة...");
    try {
      const cacheKey = `${surahNumber}:${edition}`;
      let surah = quranCache.get(cacheKey);
      if (!surah) {
        surah = await fetchQuranData(`${quranApiBase}/surah/${surahNumber}/${encodeURIComponent(edition)}`);
        if (!Array.isArray(surah.ayahs) || surah.ayahs.length === 0) {
          throw new Error("لم يحتوي رد المصدر على آيات صالحة.");
        }
        quranCache.set(cacheKey, surah);
      }
      if (requestId !== quranRequestId) return;
      quranSurahData = surah;
      quranPages = groupAyahsByPage(surah.ayahs).map((group) => ({
        page: group.page,
        ayahs: group.ayahs.map((ayah) => ({ ayah, index: surah.ayahs.indexOf(ayah) }))
      }));
      quranCurrentPageIndex = resetPage ? 0 : Math.min(Math.max(quranCurrentPageIndex, 0), Math.max(quranPages.length - 1, 0));
      quranSelectedAyahIndex = -1;
      renderQuranPage();
      setQuranPlaybackStatus(`تم فتح سورة ${surah.name.replace(/^سُورَةُ\s*/u, "")} — ${formatAyahNumber(quranPages.length)} ${quranPages.length === 1 ? "وجه" : quranPages.length === 2 ? "وجهان" : "أوجه"}. اضغط «تلاوة الصفحة» أو اضغط أي آية لتكرارها وقراءة تفسيرها.`);
    } catch (error) {
      if (requestId !== quranRequestId) return;
      updateQuranConnectivity();
      quranPagesContainer.innerHTML = `<div class="mushaf-loading mushaf-loading--error"><span class="mushaf-loading-ornament" aria-hidden="true">۞</span><p>تعذّر فتح المصحف. تحقّق من الاتصال ثم أعد المحاولة.</p></div>`;
      setQuranPlaybackStatus(
        navigator.onLine ? `تعذّر تحميل السورة: ${error.message}` : "لا يوجد اتصال بالإنترنت؛ تعذّر جلب نص السورة والتلاوة.",
        true
      );
    }
  }

  let quranSurahCatalogPromise = null;
  async function loadQuranSurahs() {
    updateQuranConnectivity();
    if (quranSurahCatalog) {
      if (!quranSurahData) await loadQuranSurah();
      return;
    }
    if (quranSurahCatalogPromise) {
      await quranSurahCatalogPromise;
      return;
    }
    quranSurahCatalogPromise = (async () => {
      quranSurahSelect.disabled = true;
      try {
        const surahs = await fetchQuranData(`${quranApiBase}/surah`);
        if (!Array.isArray(surahs) || surahs.length !== 114) {
          throw new Error("لم تكتمل قائمة السور الواردة من المصدر.");
        }
        quranSurahCatalog = surahs;
        quranSurahSelect.innerHTML = surahs.map((surah) =>
          `<option value="${surah.number}">${surah.number}. ${escapeHtml(surah.name)} — ${escapeHtml(surah.englishName)}</option>`
        ).join("");
        quranSurahSelect.value = "1";
        quranSurahSelect.disabled = false;
        await loadQuranSurah();
      } catch (error) {
        quranSurahSelect.disabled = false;
        updateQuranConnectivity();
        setQuranPlaybackStatus(
          navigator.onLine ? `تعذّر تحميل قائمة السور: ${error.message}` : "لا يوجد اتصال بالإنترنت؛ تعذّر تحميل قائمة السور.",
          true
        );
      } finally {
        quranSurahCatalogPromise = null;
      }
    })();
    await quranSurahCatalogPromise;
  }

  function setAyahRepeatValue(value, syncInput = true) {
    ayahRepeatValue = clampRepeatCount(value);
    const input = ayahPanel.querySelector("#ayahRepeatCount");
    if (input && syncInput) input.value = String(ayahRepeatValue);
    ayahPanel.querySelectorAll("[data-repeat-preset]").forEach((button) => {
      const active = Number(button.dataset.repeatPreset) === ayahRepeatValue;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    ayahPanel.querySelectorAll("[data-repeat-echo]").forEach((element) => {
      element.textContent = formatAyahNumber(ayahRepeatValue);
    });
  }

  function buildAyahPanelMarkup(surah, ayahNumber, ayahText) {
    const surahLabel = surah.name.replace(/^سُورَةُ\s*/u, "");
    return `
      <div class="ayah-panel-head">
        <div>
          <span class="ayah-panel-kicker">تدبّر وتكرار</span>
          <h4 id="ayahPanelTitle">الآية ${formatAyahNumber(ayahNumber)} · سورة ${escapeHtml(surahLabel)}</h4>
        </div>
        <button class="ayah-panel-close" id="ayahPanelClose" type="button" aria-label="إغلاق لوحة الآية"><i data-lucide="x"></i></button>
      </div>
      <p class="ayah-panel-text">${escapeHtml(ayahText)} <span class="ayah-panel-medallion">﴿${formatAyahNumber(ayahNumber)}﴾</span></p>
      <div class="ayah-panel-block">
        <h5><i data-lucide="repeat"></i> عدد مرات التكرار</h5>
        <div class="repeat-controls">
          <div class="repeat-stepper">
            <button type="button" data-repeat-step="-1" aria-label="تقليل عدد المرات">−</button>
            <input id="ayahRepeatCount" type="number" min="1" max="50" value="${ayahRepeatValue}" inputmode="numeric" aria-label="عدد مرات التكرار من 1 إلى 50">
            <button type="button" data-repeat-step="1" aria-label="زيادة عدد المرات">+</button>
          </div>
          <div class="repeat-presets" role="group" aria-label="اختيارات سريعة لعدد المرات">
            ${quranRepeatPresets.map((count) => `<button class="repeat-preset${count === ayahRepeatValue ? " active" : ""}" type="button" data-repeat-preset="${count}" aria-pressed="${count === ayahRepeatValue}">×${formatAyahNumber(count)}</button>`).join("")}
          </div>
        </div>
        <p class="repeat-hint">اختر من ١ إلى ٥٠ مرة، ثم كرّر الآية بصوت القارئ أو كرّر قراءة تفسيرها.</p>
      </div>
      <div class="ayah-panel-block">
        <h5><i data-lucide="volume-2"></i> تكرار الآية بصوت القارئ</h5>
        <div class="ayah-panel-actions">
          <button class="islamic-primary-btn" id="ayahRepeatPlay" type="button"><i data-lucide="play"></i> تكرار الآية ×<span data-repeat-echo>${formatAyahNumber(ayahRepeatValue)}</span></button>
          <button class="islamic-soft-btn" id="ayahRepeatStop" type="button" disabled><i data-lucide="square"></i> إيقاف</button>
        </div>
        <p class="ayah-repeat-status" id="ayahRepeatStatus" role="status" aria-live="polite"></p>
      </div>
      <div class="ayah-panel-block">
        <h5><i data-lucide="book-open"></i> تفسير الآية</h5>
        <label class="tafsir-select-label">اختر التفسير
          <select id="ayahTafsirSelect">
            ${tafsirEditions.map((edition) => `<option value="${escapeHtml(edition.id)}">${escapeHtml(edition.name)} — ${escapeHtml(edition.author)}</option>`).join("")}
          </select>
        </label>
        <div class="tafsir-box" id="ayahTafsirBox"><p class="tafsir-placeholder">جارٍ إحضار التفسير...</p></div>
        <div class="ayah-panel-actions">
          <button class="islamic-primary-btn" id="ayahTafsirRepeat" type="button"><i data-lucide="volume-2"></i> تكرار التفسير ×<span data-repeat-echo>${formatAyahNumber(ayahRepeatValue)}</span></button>
          <button class="islamic-soft-btn" id="ayahTafsirStop" type="button" disabled><i data-lucide="square"></i> إيقاف</button>
        </div>
        <p class="ayah-repeat-status" id="ayahTafsirStatus" role="status" aria-live="polite"></p>
      </div>
    `;
  }

  async function loadAyahTafsir() {
    const surah = quranSurahData;
    const ayah = quranSurahData?.ayahs[quranSelectedAyahIndex];
    const box = ayahPanel.querySelector("#ayahTafsirBox");
    const select = ayahPanel.querySelector("#ayahTafsirSelect");
    if (!surah || !ayah || !box) return;
    const edition = select?.value || tafsirEditions[0].id;
    const ayahNumber = Number.isInteger(ayah.numberInSurah) ? ayah.numberInSurah : quranSelectedAyahIndex + 1;
    const requestId = ++tafsirRequestId;
    ayahPanelTafsir = { surah: surah.number, ayah: ayahNumber, edition, text: "", loading: true };
    box.innerHTML = `<p class="tafsir-placeholder">جارٍ إحضار التفسير...</p>`;
    const cacheKey = `${surah.number}:${ayahNumber}:${edition}`;
    try {
      let text = quranTafsirCache.get(cacheKey);
      if (!text) {
        const data = await fetchQuranData(`${quranApiBase}/ayah/${surah.number}:${ayahNumber}/${encodeURIComponent(edition)}`);
        text = String(data?.text || "").trim();
        if (!text) throw new Error("لم يصل نص التفسير.");
        quranTafsirCache.set(cacheKey, text);
      }
      if (requestId !== tafsirRequestId) return;
      ayahPanelTafsir = { surah: surah.number, ayah: ayahNumber, edition, text, loading: false };
      const editionMeta = tafsirEditions.find((item) => item.id === edition);
      box.innerHTML = `<div class="tafsir-heading"><strong>${escapeHtml(editionMeta?.name || "التفسير")}</strong><small>${escapeHtml(editionMeta?.author || "")}</small></div><p class="tafsir-text"></p>`;
      box.querySelector(".tafsir-text").textContent = text;
    } catch (error) {
      if (requestId !== tafsirRequestId) return;
      ayahPanelTafsir = { surah: surah.number, ayah: ayahNumber, edition, text: "", loading: false };
      box.innerHTML = `<p class="tafsir-error">${navigator.onLine ? `تعذّر جلب التفسير: ${escapeHtml(error.message || "خطأ غير معروف")}` : "تعذّر جلب التفسير لانقطاع الاتصال بالإنترنت."}</p>`;
    }
  }

  function openAyahPanel(index) {
    const surah = quranSurahData;
    const ayah = surah?.ayahs[index];
    if (!ayah) return;
    if (quranPlaybackActive && quranPlaybackMode === "ayah") stopQuranPlayback("تم إيقاف تكرار الآية السابقة.");
    stopTafsirRepeat();
    quranSelectedAyahIndex = index;
    updateMushafAyahHighlight();
    const ayahNumber = Number.isInteger(ayah.numberInSurah) ? ayah.numberInSurah : index + 1;
    let ayahText = ayah.text || "";
    if (surah.number !== 1 && ayahNumber === 1) ayahText = stripLeadingBasmala(ayahText);
    ayahPanel.hidden = false;
    ayahPanel.dataset.ayahIndex = String(index);
    ayahPanel.innerHTML = buildAyahPanelMarkup(surah, ayahNumber, ayahText);
    syncQuranPlaybackUi();
    if (window.lucide) window.lucide.createIcons();
    void loadAyahTafsir();
    if (window.matchMedia("(max-width: 980px)").matches) {
      ayahPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function closeAyahPanel() {
    if (!ayahPanel) return;
    if (quranPlaybackActive && quranPlaybackMode === "ayah") stopQuranPlayback("تم إيقاف تكرار الآية.");
    stopTafsirRepeat();
    tafsirRequestId += 1;
    ayahPanel.hidden = true;
    ayahPanel.dataset.ayahIndex = "";
    ayahPanel.replaceChildren();
    ayahPanelTafsir = { surah: null, ayah: null, edition: null, text: "", loading: false };
    if (quranSelectedAyahIndex !== -1) {
      quranSelectedAyahIndex = -1;
      updateMushafAyahHighlight();
    }
  }

  function syncTafsirRepeatUi(active) {
    const repeatButton = ayahPanel.querySelector("#ayahTafsirRepeat");
    const stopButton = ayahPanel.querySelector("#ayahTafsirStop");
    if (repeatButton) repeatButton.disabled = active;
    if (stopButton) stopButton.disabled = !active;
  }

  function stopTafsirRepeat(message = "") {
    const wasActive = tafsirRepeatActive;
    tafsirRepeatToken += 1;
    tafsirRepeatActive = false;
    if (wasActive) stopSpeaking();
    syncTafsirRepeatUi(false);
    if (message) setTafsirRepeatStatus(message);
  }

  function startTafsirRepeat() {
    const tafsir = ayahPanelTafsir;
    if (!tafsir.text) {
      setTafsirRepeatStatus(tafsir.loading ? "انتظر اكتمال تحميل التفسير أولًا." : "تعذّر تشغيل التفسير لعدم توفر نصه.", true);
      return;
    }
    const count = clampRepeatCount(ayahRepeatValue);
    setAyahRepeatValue(count, true);
    stopQuranPlayback("");
    stopTafsirRepeat();
    const token = ++tafsirRepeatToken;
    let remaining = count;
    let current = 1;
    tafsirRepeatActive = true;
    syncTafsirRepeatUi(true);
    const speakOnce = () => {
      if (token !== tafsirRepeatToken) return;
      setTafsirRepeatStatus(`جارٍ قراءة التفسير — المرة ${formatAyahNumber(current)} من ${formatAyahNumber(count)}.`);
      void speakText(tafsir.text, "ar-SA", {
        onEnd: () => {
          if (token !== tafsirRepeatToken) return;
          remaining -= 1;
          if (remaining > 0) {
            current += 1;
            speakOnce();
            return;
          }
          tafsirRepeatActive = false;
          syncTafsirRepeatUi(false);
          setTafsirRepeatStatus(`اكتمل تكرار التفسير ${formatAyahNumber(count)} مرة.`);
        },
        onError: (message) => {
          if (token !== tafsirRepeatToken) return;
          tafsirRepeatActive = false;
          syncTafsirRepeatUi(false);
          setTafsirRepeatStatus(message || "تعذّر تشغيل صوت التفسير على هذا الجهاز.", true);
        }
      }).catch((error) => {
        if (token !== tafsirRepeatToken) return;
        tafsirRepeatActive = false;
        syncTafsirRepeatUi(false);
        setTafsirRepeatStatus(error.message || "تعذّر تشغيل صوت التفسير.", true);
      });
    };
    speakOnce();
  }

  function setAdhkarCategory(categoryId) {
    adhkarCategory = adhkarCategories.some(({ id }) => id === categoryId) ? categoryId : "all";
    renderAdhkar();
  }

  function renderAdhkar() {
    adhkarCategory = adhkarCategories.some(({ id }) => id === adhkarCategory) ? adhkarCategory : "all";
    religiousView.querySelectorAll("[data-dhikr-category]").forEach((chip) => {
      const active = chip.dataset.dhikrCategory === adhkarCategory;
      chip.classList.toggle("active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
    const visibleAdhkar = adhkar.filter((item) => adhkarCategory === "all" || item.category === adhkarCategory);
    religiousView.querySelector("#adhkarList").innerHTML = visibleAdhkar.map((item) => {
      const completed = Math.min(adhkarCounts.get(item.id) || 0, item.count);
      const done = completed >= item.count;
      const percent = Math.min(100, Math.round((completed / item.count) * 100));
      return `<article class="dhikr-card${done ? " dhikr-card--done" : ""}" data-dhikr-id="${escapeHtml(item.id)}">
        <div class="dhikr-card-heading">
          <span class="dhikr-title"><span class="dhikr-ornament" aria-hidden="true">✦</span>${escapeHtml(item.title)}</span>
          <span class="dhikr-counter${done ? " complete" : ""}">${formatAyahNumber(completed)} / ${formatAyahNumber(item.count)}</span>
        </div>
        <p class="dhikr-text">${escapeHtml(item.text)}</p>
        <div class="dhikr-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${item.count}" aria-valuenow="${completed}" aria-label="تقدم الذكر"><span style="width:${percent}%"></span></div>
        <div class="dhikr-card-footer">
          <a href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.source)}</a>
          <div class="dhikr-actions">
            <button class="islamic-soft-btn dhikr-listen" type="button" data-speak="${escapeHtml(item.text)}" data-language="ar-SA" aria-label="استمع إلى الذكر"><i data-lucide="volume-2"></i> استمع</button>
            <button class="islamic-primary-btn dhikr-count-btn" type="button" data-increment-dhikr="${escapeHtml(item.id)}" ${done ? "disabled" : ""}>${done ? "اكتمل ✓" : "تم الذكر"}</button>
            <button class="text-action" type="button" data-reset-dhikr="${escapeHtml(item.id)}" ${completed === 0 ? "disabled" : ""}>إعادة</button>
          </div>
        </div>
      </article>`;
    }).join("");
    if (window.lucide) window.lucide.createIcons();
  }

  function activateReligiousTab(selectedTab) {
    const tab = selectedTab === "adhkar" ? "adhkar" : "quran";
    religiousView.querySelectorAll("[data-religious-tab]").forEach((button) => {
      const selected = button.dataset.religiousTab === tab;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-selected", String(selected));
    });
    religiousView.querySelector("#quranPanel").hidden = tab !== "quran";
    religiousView.querySelector("#adhkarPanel").hidden = tab !== "adhkar";
    if (tab === "quran") void loadQuranSurahs();
    else renderAdhkar();
  }

  religiousView.querySelectorAll("[data-religious-tab]").forEach((button) => {
    button.addEventListener("click", () => activateReligiousTab(button.dataset.religiousTab));
  });
  religiousView.querySelector("#adhkarCategoryChips").addEventListener("click", (event) => {
    const chip = event.target.closest("[data-dhikr-category]");
    if (chip) setAdhkarCategory(chip.dataset.dhikrCategory);
  });
  quranSurahSelect.addEventListener("change", () => void loadQuranSurah({ resetPage: true }));
  quranReciterSelect.addEventListener("change", () => void loadQuranSurah({ resetPage: false }));
  quranPlayButton.addEventListener("click", startPagePlayback);
  quranStopButton.addEventListener("click", () => stopQuranPlayback());
  religiousView.querySelector("#quranPrevPage").addEventListener("click", () => goToQuranPage(quranCurrentPageIndex - 1));
  religiousView.querySelector("#quranNextPage").addEventListener("click", () => goToQuranPage(quranCurrentPageIndex + 1));
  quranPageStrip.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-quran-page-index]");
    if (chip) goToQuranPage(Number(chip.dataset.quranPageIndex));
  });
  quranPagesContainer.addEventListener("click", (event) => {
    const button = event.target.closest("[data-quran-ayah-index]");
    if (button) openAyahPanel(Number(button.dataset.quranAyahIndex));
  });
  ayahPanel.addEventListener("click", (event) => {
    if (event.target.closest("#ayahPanelClose")) {
      closeAyahPanel();
      return;
    }
    const stepButton = event.target.closest("[data-repeat-step]");
    if (stepButton) {
      setAyahRepeatValue(ayahRepeatValue + Number(stepButton.dataset.repeatStep));
      return;
    }
    const presetButton = event.target.closest("[data-repeat-preset]");
    if (presetButton) {
      setAyahRepeatValue(Number(presetButton.dataset.repeatPreset));
      return;
    }
    if (event.target.closest("#ayahRepeatPlay")) {
      startAyahRepeat();
      return;
    }
    if (event.target.closest("#ayahRepeatStop")) {
      stopQuranPlayback("تم إيقاف تكرار الآية.");
      return;
    }
    if (event.target.closest("#ayahTafsirRepeat")) {
      startTafsirRepeat();
      return;
    }
    if (event.target.closest("#ayahTafsirStop")) {
      stopTafsirRepeat("تم إيقاف تكرار التفسير.");
    }
  });
  ayahPanel.addEventListener("input", (event) => {
    if (event.target.id === "ayahRepeatCount") setAyahRepeatValue(event.target.value, false);
  });
  ayahPanel.addEventListener("change", (event) => {
    if (event.target.id === "ayahRepeatCount") setAyahRepeatValue(event.target.value, true);
    if (event.target.id === "ayahTafsirSelect") {
      stopTafsirRepeat();
      void loadAyahTafsir();
    }
  });
  quranAudio.addEventListener("ended", () => {
    if (!quranPlaybackActive) return;
    if (quranRepeatIndex < quranRepeatLimit) {
      quranRepeatIndex += 1;
      void playCurrentQuranAyah(true);
      return;
    }
    if (quranPlayPosition < quranPlayQueue.length - 1) {
      quranPlayPosition += 1;
      quranRepeatIndex = 1;
      updateMushafAyahHighlight();
      void playCurrentQuranAyah();
      return;
    }
    quranPlayToken += 1;
    const wasAyahMode = quranPlaybackMode === "ayah";
    const lastAyah = quranSurahData?.ayahs[quranPlayQueue[quranPlayPosition]];
    const finishedRepeatLimit = quranRepeatLimit;
    quranPlaybackActive = false;
    quranPlaybackMode = null;
    quranPlayQueue = [];
    quranPlayPosition = 0;
    syncQuranPlaybackUi();
    updateMushafAyahHighlight();
    if (wasAyahMode) {
      const ayahNumber = lastAyah?.numberInSurah ?? quranSelectedAyahIndex + 1;
      const doneMessage = `اكتمل تكرار الآية ${formatAyahNumber(ayahNumber)} ${formatAyahNumber(finishedRepeatLimit)} مرة.`;
      setAyahRepeatStatus(doneMessage);
      setQuranPlaybackStatus(doneMessage);
    } else {
      const page = quranPages[quranCurrentPageIndex];
      setQuranPlaybackStatus(`اكتملت تلاوة صفحة المصحف ${formatAyahNumber(page?.page ?? 1)} — الوجه ${formatAyahNumber(quranCurrentPageIndex + 1)} من ${formatAyahNumber(quranPages.length)}.`);
    }
  });
  quranAudio.addEventListener("error", () => {
    if (!quranPlaybackActive) return;
    quranPlayToken += 1;
    const wasAyahMode = quranPlaybackMode === "ayah";
    quranPlaybackActive = false;
    quranPlaybackMode = null;
    quranPlayQueue = [];
    quranPlayPosition = 0;
    syncQuranPlaybackUi();
    updateMushafAyahHighlight();
    const message = navigator.onLine ? "تعذّر تحميل ملف التلاوة. تحقّق من الاتصال أو اختر قارئًا آخر." : "لا يوجد اتصال بالإنترنت؛ تعذّر تحميل التلاوة.";
    setQuranPlaybackStatus(message, true);
    if (wasAyahMode) setAyahRepeatStatus(message, true);
  });
  religiousView.querySelector("#adhkarList").addEventListener("click", (event) => {
    const incrementButton = event.target.closest("[data-increment-dhikr]");
    const resetButton = event.target.closest("[data-reset-dhikr]");
    if (incrementButton) {
      const item = adhkar.find(({ id }) => id === incrementButton.dataset.incrementDhikr);
      if (item) adhkarCounts.set(item.id, Math.min(item.count, (adhkarCounts.get(item.id) || 0) + 1));
      renderAdhkar();
    } else if (resetButton) {
      adhkarCounts.delete(resetButton.dataset.resetDhikr);
      renderAdhkar();
    }
  });
  window.addEventListener("online", updateQuranConnectivity);
  window.addEventListener("offline", updateQuranConnectivity);
  updateQuranConnectivity();

  function renderProphets() {
    if (!prophetsView) return;
    const grid = prophetsView.querySelector("#prophetsGrid");
    const reader = prophetsView.querySelector("#prophetReader");
    const status = prophetsView.querySelector("#prophetsStatus");
    if (!grid || !reader || !status) return;
    activeProphetId = null;
    reader.hidden = true;
    reader.replaceChildren();
    grid.hidden = false;
    const activeFilter = prophetStoryFilters.find((filter) => filter.id === prophetFilter) || prophetStoryFilters[0];
    prophetsView.querySelectorAll("[data-prophet-filter]").forEach((chip) => {
      const active = chip.dataset.prophetFilter === activeFilter.id;
      chip.classList.toggle("active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
    const stories = filterProphetStories(activeFilter.id);
    status.textContent = `${formatAyahNumber(stories.length)} ${stories.length === 1 ? "قصة" : "قصص"} · ${activeFilter.label}`;
    grid.innerHTML = stories.map((story) => `
      <article class="prophet-card prophet-card--${story.kind}">
        <div class="prophet-card-top">
          <span class="prophet-cover" aria-hidden="true">${story.cover}</span>
          <div class="prophet-card-heading">
            <div class="prophet-badges">
              <span class="prophet-badge prophet-badge--${story.kind}">${escapeHtml(story.kindLabel)}</span>
              ${story.ululAzm ? `<span class="prophet-badge prophet-badge--azm">من أولي العزم</span>` : ""}
            </div>
            <h3>${escapeHtml(story.name)}</h3>
            <p class="prophet-card-title">${escapeHtml(story.title)}</p>
          </div>
        </div>
        <p class="prophet-summary">${escapeHtml(story.summary)}</p>
        <p class="prophet-meta"><span>${escapeHtml(story.era)}</span><span>${escapeHtml(story.place)}</span><span>${formatAyahNumber(story.sections.length)} فصول</span></p>
        <div class="prophet-card-actions">
          <button class="islamic-primary-btn" type="button" data-prophet-open="${escapeHtml(story.id)}"><i data-lucide="book-open"></i> اقرأ القصة</button>
          <button class="islamic-soft-btn prophet-listen-btn" type="button" data-speak="${escapeHtml(getProphetStoryText(story))}" data-language="ar-SA" aria-label="استمع إلى قصة ${escapeHtml(story.shortName)}" title="استمع للقصة"><i data-lucide="volume-2"></i> استمع</button>
        </div>
      </article>
    `).join("");
    if (window.lucide) window.lucide.createIcons();
  }

  function openProphetStory(storyId, { scroll = true } = {}) {
    const story = getProphetStoryById(storyId);
    if (!story || !prophetsView) return;
    const grid = prophetsView.querySelector("#prophetsGrid");
    const reader = prophetsView.querySelector("#prophetReader");
    if (!grid || !reader) return;
    activeProphetId = story.id;
    grid.hidden = true;
    reader.hidden = false;
    const storyText = getProphetStoryText(story);
    reader.innerHTML = `
      <article class="prophet-story">
        <header class="prophet-story-head">
          <button class="back-btn prophet-back-btn" type="button" data-prophet-back><i data-lucide="arrow-right"></i> العودة لكل القصص</button>
          <div class="prophet-story-title">
            <span class="prophet-cover prophet-cover--lg" aria-hidden="true">${story.cover}</span>
            <div>
              <div class="prophet-badges">
                <span class="prophet-badge prophet-badge--${story.kind}">${escapeHtml(story.kindLabel)}</span>
                ${story.ululAzm ? `<span class="prophet-badge prophet-badge--azm">من أولي العزم</span>` : ""}
              </div>
              <h3>${escapeHtml(story.name)}</h3>
              <p class="prophet-card-title">${escapeHtml(story.title)}</p>
              <p class="prophet-meta"><span>${escapeHtml(story.era)}</span><span>${escapeHtml(story.place)}</span><span>${formatAyahNumber(story.sections.length)} فصول</span></p>
            </div>
          </div>
          <div class="prophet-story-actions">
            <button class="islamic-primary-btn" type="button" data-speak="${escapeHtml(storyText)}" data-language="ar-SA"><i data-lucide="volume-2"></i> استمع للقصة كاملة</button>
          </div>
        </header>
        <div class="prophet-story-layout">
          <div class="prophet-story-main">
            <p class="prophet-story-lead">${escapeHtml(story.summary)}</p>
            ${story.sections.map((section, index) => `
              <section class="prophet-section">
                <h4><span class="prophet-section-number">${formatAyahNumber(index + 1)}</span> ${escapeHtml(section.heading)}</h4>
                <p>${escapeHtml(section.text)}</p>
              </section>
            `).join("")}
          </div>
          <aside class="prophet-story-aside">
            <section class="prophet-verse-box">
              <h4><i data-lucide="book-open"></i> آيات من القصة</h4>
              ${story.verses.map((verse) => `<blockquote class="prophet-verse"><p>${escapeHtml(verse.text)}</p><cite>${escapeHtml(verse.ref)}</cite></blockquote>`).join("")}
            </section>
            <section class="prophet-lessons-box">
              <h4><i data-lucide="sparkles"></i> دروس وعبر</h4>
              <ul>${story.lessons.map((lesson) => `<li>${escapeHtml(lesson)}</li>`).join("")}</ul>
            </section>
          </aside>
        </div>
      </article>
    `;
    if (window.lucide) window.lucide.createIcons();
    if (scroll) reader.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function setProphetFilter(filterId, { render = true } = {}) {
    prophetFilter = prophetStoryFilters.some((filter) => filter.id === filterId) ? filterId : "all";
    if (render) renderProphets();
  }

  prophetsView.addEventListener("click", (event) => {
    const filterChip = event.target.closest("[data-prophet-filter]");
    if (filterChip) {
      setProphetFilter(filterChip.dataset.prophetFilter);
      return;
    }
    const openButton = event.target.closest("[data-prophet-open]");
    if (openButton) {
      openProphetStory(openButton.dataset.prophetOpen);
      return;
    }
    const backButton = event.target.closest("[data-prophet-back]");
    if (backButton) {
      stopActiveSpeech();
      renderProphets();
      prophetsView.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  function formatArabicCount(count, singular, dual, plural, accusative) {
    if (count === 1) return singular;
    if (count === 2) return dual;
    if (count >= 3 && count <= 10) return `${count} ${plural}`;
    return `${count} ${accusative}`;
  }

  function getPublishedReadingCounts() {
    const stories = getStoryCollection().filter((item) => isNovelPublic(item)).length;
    const novels = getNovelCollection().filter((item) => isNovelPublic(item)).length;
    return { stories, novels, total: stories + novels };
  }

  function getHomeMetrics() {
    const allLevels = getAllLevels();
    const lessons = allLevels.reduce((sum, { level }) => sum + level.lessons.length, 0);
    const tests = allLevels.reduce((sum, { level }) => sum + level.tests.length, 0);
    const readings = getPublishedReadingCounts();
    const enrolled = appStore.getState().enrollments.length;
    return { levels: allLevels.length, lessons, tests, readings: readings.total, stories: readings.stories, novels: readings.novels, enrolled };
  }

  function renderHomeChart() {
    const audience = document.getElementById("homeChartAudience").value;
    const courses = audience === "children" ? childrenCourses : audience === "adults" ? adultCourses : [...childrenCourses, ...adultCourses];
    const data = languages.map((language) => ({
      label: language.label,
      value: courses
        .filter((course) => course.languageId === language.id)
        .reduce((total, course) => total + course.levels.reduce((sum, level) => sum + buildManagedLevel(course.audience, course.languageId, level).lessons.length, 0), 0)
    }));
    const max = Math.max(1, ...data.map((item) => item.value));
    document.getElementById("homeChartAxis").innerHTML = [max, Math.round(max / 2), 0]
      .map((tick) => `<span>${tick}</span>`)
      .join("");
    const chart = document.getElementById("homeBarChart");
    chart.setAttribute("aria-label", `عدد الدروس لكل لغة: ${data.map((item) => `${item.label} ${item.value}`).join("، ")}`);
    chart.innerHTML = data.map((item) => {
      const height = Math.max(8, Math.round((item.value / max) * 78));
      const isMax = item.value === max;
      return `<div class="bar-col${isMax ? " active" : ""}"><div class="bar" style="height:${height}%"><b>${item.value}</b></div><span>${escapeHtml(item.label)}</span></div>`;
    }).join("");
  }

  function renderHomeSchedule() {
    const target = document.getElementById("homeScheduleList");
    const entries = [...appStore.getState().schedule]
      .sort((first, second) => new Date(first.startsAt) - new Date(second.startsAt))
      .slice(0, 3);
    if (!entries.length) {
      target.innerHTML = `
        <div class="home-empty">
          <p>لا توجد مواعيد مضافة بعد. أضيفي موعدًا للمراجعة أو الاختبار ليظهر هنا.</p>
          <button class="catalog-open-btn" type="button" data-go-view="الجدول">إضافة موعد</button>
        </div>
      `;
      return;
    }
    target.innerHTML = entries.map((entry) => {
      const date = new Date(entry.startsAt);
      const hours = date.getHours();
      const minutes = String(date.getMinutes()).padStart(2, "0");
      const period = hours < 12 ? "ص" : "م";
      const hourLabel = hours % 12 || 12;
      const dayLabel = new Intl.DateTimeFormat("ar", { weekday: "long", day: "numeric", month: "long" }).format(date);
      return `
        <article class="schedule-item">
          <time datetime="${escapeHtml(date.toISOString())}">${hourLabel}:${minutes}<small>${period}</small></time>
          <div class="schedule-line"></div>
          <div class="schedule-info">
            <h4>${escapeHtml(entry.title)}</h4>
            <p><i data-lucide="calendar-days"></i> ${escapeHtml(dayLabel)}</p>
          </div>
          <button class="join-btn" type="button" data-go-view="الجدول" aria-label="عرض الموعد في الجدول"><i data-lucide="arrow-left"></i></button>
        </article>
      `;
    }).join("");
  }

  function renderHomeEnrollments() {
    const target = document.getElementById("homeEnrollments");
    const enrolled = [...appStore.getState().enrollments].reverse().slice(0, 2);
    if (!enrolled.length) {
      target.innerHTML = `
        <div class="home-empty-card">
          <span class="home-empty-icon"><i data-lucide="book-open"></i></span>
          <h4>لم تُضيفي أي مستوى إلى دوراتك بعد</h4>
          <p>استعرضي المستويات المتاحة في اللغات الأربع، وافتحي الدروس مباشرةً، وأضيفي المستوى الذي تريدين متابعته.</p>
          <button class="catalog-open-btn" type="button" data-open-explore>استكشاف المستويات</button>
        </div>
      `;
      return;
    }
    target.innerHTML = enrolled.map((entry, index) => {
      const { course, level } = getManagedCourseLevel(entry.audience, entry.languageId, entry.levelId);
      const coverClass = index % 2 === 0 ? "cover-purple" : "cover-blue";
      const icon = entry.audience === "children" ? "toy-brick" : "graduation-cap";
      const fallbackDescription = entry.audience === "children" ? "مسار تعليمي متدرج للأطفال." : "مسار تعليمي متدرج للكبار.";
      const title = `${course.language} · ${level.label}`;
      return `
        <article class="course-card">
          <div class="course-cover ${coverClass}">
            <span class="course-category">${entry.audience === "children" ? "مسار الأطفال" : "مسار الكبار"}</span>
            <span class="course-cover-icon"><i data-lucide="${icon}"></i></span>
            <button class="course-play" type="button" data-open-level="${escapeHtml(level.id)}" data-audience="${escapeHtml(entry.audience)}" data-language="${escapeHtml(entry.languageId)}" aria-label="فتح ${escapeHtml(title)}"><i data-lucide="play"></i></button>
          </div>
          <div class="course-body">
            <h4>${escapeHtml(title)}</h4>
            <p>${escapeHtml(level.description || fallbackDescription)}</p>
            <div class="course-meta">
              <span><i data-lucide="book-open"></i> ${formatArabicCount(level.lessons.length, "درس واحد", "درسان", "دروس", "درسًا")}</span>
              <span><i data-lucide="clipboard-check"></i> ${formatArabicCount(level.tests.length, "اختبار واحد", "اختباران", "اختبارات", "اختبارًا")}</span>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  function renderHomeResults() {
    const target = document.getElementById("homeQuizResults");
    const results = [...appStore.getState().quizResults].reverse().slice(0, 3);
    if (!results.length) {
      target.innerHTML = `
        <div class="home-empty">
          <p>لم تُكملي اختبارًا بعد. جرّبي اختبارًا قصيرًا من أي مستوى وستظهر نتيجتك هنا.</p>
          <button class="catalog-open-btn" type="button" data-go-view="الاختبارات">تصفّح الاختبارات</button>
        </div>
      `;
      return;
    }
    target.innerHTML = results.map((result) => {
      const percent = result.total ? Math.round((result.score / result.total) * 100) : 0;
      const when = new Intl.DateTimeFormat("ar", { dateStyle: "medium", timeStyle: "short" }).format(new Date(result.completedAt));
      return `
        <div class="result-row">
          <b class="result-score">${escapeHtml(result.score)}/${escapeHtml(result.total)}</b>
          <span class="result-copy"><strong>${escapeHtml(result.title)}</strong><small>${escapeHtml(result.language)} · ${escapeHtml(when)}</small></span>
          <em>${percent}%</em>
        </div>
      `;
    }).join("");
  }

  function renderHome() {
    const metrics = getHomeMetrics();
    const enrollmentPercent = metrics.levels ? Math.round((metrics.enrolled / metrics.levels) * 100) : 0;
    const summaryParts = [];
    if (metrics.lessons > 0) summaryParts.push(`<strong>${metrics.lessons}</strong> درسًا`);
    if (metrics.tests > 0) summaryParts.push(`<strong>${metrics.tests}</strong> اختبارًا`);
    if (metrics.readings > 0) summaryParts.push(`<strong>${metrics.readings}</strong> قراءة منشورة`);
    const heroSummary = document.getElementById("heroSummary");
    heroSummary.hidden = summaryParts.length === 0;
    heroSummary.innerHTML = summaryParts.length
      ? `يحتوي المنهج حاليًا على ${summaryParts.join(" و")} في <strong>${languages.length}</strong> لغات${metrics.enrolled ? `، ولديك <strong>${metrics.enrolled}</strong> مستوى في دوراتك.` : "، وكلها متاحة للتصفح الآن."}`
      : "";
    document.getElementById("heroTag").textContent = metrics.enrolled ? "تابع من حيث توقفت" : "محتوى تعليمي حقيقي";
    document.getElementById("heroTitle").textContent = metrics.enrolled ? "واصل رحلتك التعليمية" : "رحلتك اللغوية تبدأ من هنا";
    document.getElementById("heroLessonCount").textContent = String(metrics.lessons);
    document.getElementById("heroTestCount").textContent = String(metrics.tests);
    document.getElementById("heroEnrollmentCount").textContent = `${metrics.enrolled} من ${metrics.levels}`;
    document.getElementById("heroProgressFill").style.width = `${enrollmentPercent}%`;
    const progressTrack = document.getElementById("heroProgressTrack");
    progressTrack.setAttribute("aria-valuemax", String(metrics.levels));
    progressTrack.setAttribute("aria-valuenow", String(metrics.enrolled));
    document.getElementById("homeStatLessons").textContent = String(metrics.lessons);
    document.getElementById("homeStatLessonsNote").textContent = `في ${languages.length} لغات و${metrics.levels} مستوى`;
    document.getElementById("homeStatTests").textContent = String(metrics.tests);
    document.getElementById("homeStatTestsNote").textContent = "للأطفال والكبار";
    document.getElementById("homeStatReadings").textContent = String(metrics.readings);
    document.getElementById("homeStatReadingsNote").textContent = `${formatArabicCount(metrics.stories, "قصة واحدة", "قصتان", "قصص", "قصة")} · ${formatArabicCount(metrics.novels, "رواية واحدة", "روايتان", "روايات", "رواية")}`;
    document.getElementById("homeStatEnrollments").textContent = String(metrics.enrolled);
    document.getElementById("homeStatEnrollmentsNote").textContent = metrics.enrolled ? `من أصل ${metrics.levels} مستوى` : "ابدئي من الاستكشاف";
    document.querySelector(".float-card-one").hidden = metrics.lessons <= 0;
    document.querySelector(".float-card-two").hidden = metrics.tests <= 0;
    document.getElementById("homeStatLessons").closest(".stat-card").hidden = metrics.lessons <= 0;
    document.getElementById("homeStatTests").closest(".stat-card").hidden = metrics.tests <= 0;
    document.getElementById("homeStatReadings").closest(".stat-card").hidden = metrics.readings <= 0;
    renderHomeEnrollments();
    renderHomeSchedule();
    renderHomeResults();
    renderHomeChart();
    renderDailyDrill();
    if (window.lucide) window.lucide.createIcons();
  }

  const exploreDialog = document.getElementById("exploreDialog");
  const exploreAudience = document.getElementById("exploreAudience");
  const exploreLanguage = document.getElementById("exploreLanguage");
  const exploreQuery = document.getElementById("exploreQuery");
  const exploreResults = document.getElementById("exploreResults");
  const exploreStatus = document.getElementById("exploreStatus");
  exploreLanguage.insertAdjacentHTML("beforeend", languageOptions());

  function getExploreEntries() {
    const audience = exploreAudience.value;
    const languageId = exploreLanguage.value;
    const query = normalizeSearchText(exploreQuery.value);
    return getAllLevels()
      .filter(({ audience: entryAudience, course }) =>
        (audience === "all" || entryAudience === audience) &&
        (languageId === "all" || course.languageId === languageId))
      .filter(({ course, level }) => {
        if (!query) return true;
        const haystack = normalizeSearchText([
          course.language,
          level.label,
          level.description || "",
          ...level.lessons.map((lesson) => lesson.title),
          ...level.tests.map((test) => test.title)
        ].join(" "));
        return query.split(" ").every((token) => haystack.includes(token));
      });
  }

  function renderExploreResults() {
    const entries = getExploreEntries();
    const lessonTotal = entries.reduce((sum, { level }) => sum + level.lessons.length, 0);
    const testTotal = entries.reduce((sum, { level }) => sum + level.tests.length, 0);
    exploreStatus.textContent = entries.length
      ? `${formatArabicCount(entries.length, "مستوى واحد", "مستويان", "مستويات", "مستوى")} · ${formatArabicCount(lessonTotal, "درس واحد", "درسان", "دروس", "درسًا")} · ${formatArabicCount(testTotal, "اختبار واحد", "اختباران", "اختبارات", "اختبارًا")}`
      : "لا توجد مسارات مطابقة لعوامل التصفية الحالية.";
    exploreResults.innerHTML = entries.length
      ? entries.map(({ audience, course, level }) => `
        <article class="explore-card">
          <div class="explore-card-top">
            <span class="explore-audience">${audience === "children" ? "مسار الأطفال" : "مسار الكبار"}</span>
            <span class="explore-meta">${formatArabicCount(level.lessons.length, "درس واحد", "درسان", "دروس", "درسًا")} · ${formatArabicCount(level.tests.length, "اختبار واحد", "اختباران", "اختبارات", "اختبارًا")}</span>
          </div>
          <h3>${escapeHtml(course.language)} · ${escapeHtml(level.label)}</h3>
          <p class="explore-description">${escapeHtml(level.description || (audience === "children" ? "مسار تعليمي متدرج للأطفال." : "مسار تعليمي متدرج للكبار."))}</p>
          <div class="explore-lessons">
            ${level.lessons.map((lesson) => `
              <button class="explore-lesson-btn" type="button" data-explore-lesson="${escapeHtml(lesson.id)}" data-explore-audience="${escapeHtml(audience)}" data-explore-language="${escapeHtml(course.languageId)}" data-explore-level="${escapeHtml(level.id)}">
                <i data-lucide="book-open"></i> ${escapeHtml(lesson.title)}
              </button>
            `).join("")}
          </div>
          <div class="explore-card-foot">
            <button class="soft-action" type="button" data-open-level="${escapeHtml(level.id)}" data-audience="${escapeHtml(audience)}" data-language="${escapeHtml(course.languageId)}">عرض تفاصيل المستوى</button>
          </div>
        </article>
      `).join("")
      : `<div class="empty-state explore-empty"><p>لا توجد مسارات مطابقة. جرّبي تغيير الفئة أو اللغة أو كلمة البحث.</p></div>`;
    if (window.lucide) window.lucide.createIcons();
  }

  function openExploreDialog() {
    renderExploreResults();
    if (typeof exploreDialog.showModal === "function") {
      if (!exploreDialog.open) exploreDialog.showModal();
    } else {
      exploreDialog.setAttribute("open", "");
    }
  }

  exploreAudience.addEventListener("change", renderExploreResults);
  exploreLanguage.addEventListener("change", renderExploreResults);
  exploreQuery.addEventListener("input", renderExploreResults);
  exploreDialog.addEventListener("click", (event) => {
    if (event.target === exploreDialog) {
      exploreDialog.close();
      return;
    }
    if (event.target.closest("#exploreCloseBtn")) {
      exploreDialog.close();
      return;
    }
    const lessonButton = event.target.closest("[data-explore-lesson]");
    if (lessonButton) {
      exploreDialog.close();
      try {
        renderLevelDetails(lessonButton.dataset.exploreAudience, lessonButton.dataset.exploreLanguage, lessonButton.dataset.exploreLevel);
        openLesson(lessonButton.dataset.exploreLesson);
      } catch (error) {
        showToast(error.message);
      }
      return;
    }
    const levelButton = event.target.closest("[data-open-level]");
    if (levelButton) {
      exploreDialog.close();
      try {
        renderLevelDetails(levelButton.dataset.audience, levelButton.dataset.language, levelButton.dataset.openLevel);
      } catch (error) {
        showToast(error.message);
      }
    }
  });
  const searchShortcutHint = document.querySelector(".search-wrap kbd");
  if (searchShortcutHint) {
    searchShortcutHint.textContent = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent) ? "⌘ K" : "Ctrl K";
  }

  const viewRenderers = {
    "الرئيسية": renderHome,
    "دوراتي": renderMyCourses,
    "المكتبة": renderLibrary,
    "مكتبة الحكايات": renderTales,
    "الاختبارات": renderTests,
    "مراجعة أخطائي": renderMistakeReview,
    "مواقف وحياة يومية": () => {
      if (isViewHiddenByProfile("مواقف وحياة يومية")) return openProfileDefaultView();
      renderDailyLife();
    },
    "الجدول": renderSchedule,
    "الرسائل": renderMessages,
    "تعلم الأطفال": () => {
      if (isViewHiddenByProfile("تعلم الأطفال")) return openProfileDefaultView();
      renderKidsLessons();
      renderKidsNovels();
    },
    "تعلم الكبار": () => {
      if (isViewHiddenByProfile("تعلم الكبار")) return openProfileDefaultView();
      renderAdultCourses();
    },
    "التأسيس": () => {
      if (isViewHiddenByProfile("التأسيس")) return openProfileDefaultView();
      void renderFoundation();
    },
    "القرآن والأذكار": () => void loadQuranSurahs(),
    "قصص الأنبياء والرسل": renderProphets,
    "الباقات والاشتراكات": () => void renderPackagesSubscriptionStatus(),
    "كارتونات رمضانية": renderRamadan,
    "لوحة الإدارة": () => openAdminPanel(),
    "الإعدادات": () => {
      if (isProtectedViewLocked("الإعدادات")) return;
      populateSettingsProfile();
    }
  };
  document.querySelector(".nav-list")?.addEventListener("click", (event) => {
    const navItem = event.target.closest(".nav-item[data-view]");
    const subitem = event.target.closest(".nav-subitem[data-sub-view]");
    const viewName = navItem?.dataset.view || subitem?.dataset.subView || "";
    if (!viewName || !isSectionHidden(viewName)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    showToast("هذا القسم مخفي حاليًا من إعدادات المنصة.");
  }, true);
  document.querySelectorAll(".nav-item[data-view]").forEach((item) => {
    item.addEventListener("click", () => {
      try {
        viewRenderers[item.dataset.view]?.();
      } catch (error) {
        showToast(`تعذّر تحميل القسم: ${error.message}`);
      }
    });
  });

  document.querySelectorAll(".nav-group-toggle").forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const group = toggle.closest(".nav-group");
      const items = group?.querySelector(".nav-group-items");
      const nextExpanded = toggle.getAttribute("aria-expanded") === "false";
      toggle.setAttribute("aria-expanded", String(nextExpanded));
      group?.classList.toggle("collapsed", !nextExpanded);
      if (items) items.hidden = !nextExpanded;
    });
  });

  let subNavInProgress = false;
  function clearSubitemActive() {
    document.querySelectorAll(".nav-subitem.active").forEach((item) => {
      item.classList.remove("active");
      item.removeAttribute("aria-current");
    });
  }
  document.querySelectorAll(".nav-item[data-view]").forEach((item) => {
    item.addEventListener("click", () => {
      if (subNavInProgress) return;
      clearSubitemActive();
      const group = item.closest(".nav-group");
      if (group) {
        const toggle = group.querySelector(".nav-group-toggle");
        const items = group.querySelector(".nav-group-items");
        if (toggle && items && items.hidden) {
          toggle.setAttribute("aria-expanded", "true");
          group.classList.remove("collapsed");
          items.hidden = false;
        }
      }
    });
  });

  function focusFoundationSection(kind) {
    const sections = [...foundationView.querySelectorAll(".foundation-section")];
    const target = sections.find((section) => {
      const title = section.querySelector("summary")?.textContent || "";
      return kind === "numbers" ? title.includes("الأعداد") : title.includes("الحروف");
    }) || sections[0];
    if (!target) return;
    target.open = true;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    target.classList.add("search-highlight");
    window.setTimeout(() => target.classList.remove("search-highlight"), 2200);
  }

  async function runSubNavAction(subitem) {
    const view = subitem.dataset.subView;
    const action = subitem.dataset.subAction || "";
    const tab = subitem.dataset.subTab || "";
    const filter = subitem.dataset.subFilter || "";
    const navItem = [...document.querySelectorAll(".nav-item[data-view]")].find((item) => item.dataset.view === view);
    if (!navItem) return;
    subNavInProgress = true;
    try {
      navItem.click();
    } finally {
      subNavInProgress = false;
    }
    clearSubitemActive();
    subitem.classList.add("active");
    subitem.setAttribute("aria-current", "page");
    if (view === "القرآن والأذكار" && tab) {
      activateReligiousTab(tab);
    } else if (view === "مكتبة الحكايات" && tab) {
      talesAudience = tab === "children" ? "children" : "adults";
      if (talesAudience === "children") talesGenre = "all";
      renderTales();
    } else if (view === "التأسيس") {
      await renderFoundation();
      focusFoundationSection(action === "foundation-numbers" ? "numbers" : "letters");
    } else if (view === "تعلم الكبار" && action === "adult-cefr") {
      const cefrButton = adultsView.querySelector("#adultCefrBtn");
      if (cefrButton) cefrButton.click();
    } else if (view === "قصص الأنبياء والرسل" && filter) {
      setProphetFilter(filter);
    } else if (view === "القصص" && filter) {
      const audienceSelect = storiesView.querySelector("#storiesAudience");
      if (audienceSelect) {
        audienceSelect.value = filter;
        audienceSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    if (window.lucide) window.lucide.createIcons();
  }

  document.querySelectorAll(".nav-subitem[data-sub-view]").forEach((subitem) => {
    subitem.addEventListener("click", () => {
      void runSubNavAction(subitem);
    });
  });

  content.addEventListener("click", async (event) => {
    const exploreTrigger = event.target.closest("[data-open-explore]");
    if (exploreTrigger) {
      openExploreDialog();
      return;
    }
    const storyChapterButton = event.target.closest("[data-show-story-chapter]");
    if (storyChapterButton) {
      try {
        const story = await loadCompleteCurriculumItem(
          getStoryById(storyChapterButton.dataset.storyId, getStoryCollection())
        );
        const part = story.parts[Number(storyChapterButton.dataset.partIndex)];
        const chapter = part?.chapters[Number(storyChapterButton.dataset.chapterIndex)];
        if (!chapter) throw new Error("الفصل المطلوب غير موجود.");
        stopActiveSpeech();
        storyReaderView.querySelector("#storyChapterTitle").textContent = chapter.title;
        storyReaderView.querySelector("#storyChapterText").textContent = chapter.text;
        const speakButton = storyReaderView.querySelector("#storySpeakButton");
        speakButton.dataset.speak = chapter.text;
        resetSpeakButton(speakButton);
        if (story.plannedPageCount) {
          storyReaderView.querySelector("#storyPageProgress").textContent =
            `صفحة ${storyChapterButton.dataset.pageNumber} من ${story.plannedPageCount}`;
        }
        storyReaderView.querySelectorAll("[data-show-story-chapter]").forEach((button) => {
          button.classList.toggle("active", button === storyChapterButton);
        });
      } catch (error) {
        showToast(error.message);
      }
      return;
    }

    const novelStepButton = event.target.closest("[data-novel-step]");
    if (novelStepButton) {
      const select = novelReaderView.querySelector("#novelPageSelect");
      const currentIndex = Number(select?.value || 0);
      showNovelPage(currentIndex + Number(novelStepButton.dataset.novelStep));
      return;
    }

    const chapterButton = event.target.closest("[data-show-novel-chapter]");
    if (chapterButton) {
      try {
        showNovelPage(Number(chapterButton.dataset.pageIndex));
      } catch (error) {
        showToast(error.message);
      }
      return;
    }

    const goViewButton = event.target.closest("[data-go-view]");
    if (goViewButton) {
      const goView = goViewButton.dataset.goView;
      if (isSectionHidden(goView)) {
        showToast("هذا القسم مخفي حاليًا من إعدادات المنصة.");
        return;
      }
      const targetView = [...document.querySelectorAll(".nav-item[data-view]")]
        .find((item) => item.dataset.view === goView);
      if (targetView?.hidden && isViewHiddenByProfile(targetView.dataset.view)) openProfileDefaultView();
      else if (targetView) targetView.click();
      else showToast(`القسم غير موجود: ${goViewButton.dataset.goView}`);
      return;
    }

    const enrollButton = event.target.closest("[data-enroll-level]");
    if (enrollButton) {
      const { audience, language, level } = enrollButton.dataset;
      const { course, level: courseLevel } = getManagedCourseLevel(audience, language, level);
      const id = levelEntryId(audience, language, level);
      if (appStore.getState().enrollments.some((entry) => entry.id === id)) {
        showToast("هذا المستوى موجود بالفعل في دوراتك.");
        return;
      }
      appStore.addEnrollment({
        id,
        audience,
        languageId: language,
        levelId: level,
        enrolledAt: new Date().toISOString()
      });
      showToast(`تمت إضافة ${course.language} · ${courseLevel.label} إلى دوراتك لهذه الجلسة.`);
      return;
    }

    const catalogTestButton = event.target.closest("[data-catalog-test]");
    if (catalogTestButton) {
      try {
        appStore.setCurrentLevel({
          audience: catalogTestButton.dataset.audience,
          languageId: catalogTestButton.dataset.language,
          levelId: catalogTestButton.dataset.level,
          rootView: "الاختبارات",
          returnView: "الاختبارات"
        });
        openTest(catalogTestButton.dataset.catalogTest);
      } catch (error) {
        showToast(error.message);
      }
      return;
    }

    const removeScheduleButton = event.target.closest("[data-remove-schedule]");
    if (removeScheduleButton) {
      appStore.removeScheduleEntry(removeScheduleButton.dataset.removeSchedule);
      renderSchedule();
      showToast("تم حذف الموعد.");
      return;
    }

    const levelButton = event.target.closest("[data-open-level]");
    if (levelButton) {
      try {
        renderLevelDetails(levelButton.dataset.audience, levelButton.dataset.language, levelButton.dataset.openLevel);
      } catch (error) {
        showToast(error.message);
      }
      return;
    }

    const lessonButton = event.target.closest("[data-open-lesson]");
    if (lessonButton) {
      try {
        openLesson(lessonButton.dataset.openLesson);
      } catch (error) {
        showToast(error.message);
      }
      return;
    }

    const testButton = event.target.closest("[data-open-test]");
    if (testButton) {
      try {
        openTest(testButton.dataset.openTest);
      } catch (error) {
        showToast(error.message);
      }
      return;
    }

    const downloadButton = event.target.closest("[data-download-story], [data-download-novel]");
    if (downloadButton) {
      const wantsNovel = Boolean(downloadButton.dataset.downloadNovel);
      const itemId = wantsNovel ? downloadButton.dataset.downloadNovel : downloadButton.dataset.downloadStory;
      void downloadStory(wantsNovel ? "novel" : "story", itemId).catch((error) => showToast(error.message));
      return;
    }

    const storyButton = event.target.closest("[data-open-story]");
    if (storyButton) {
      void openStory(storyButton.dataset.openStory, storyButton.dataset.backView, storyButton.dataset.navView)
        .catch((error) => showToast(error.message));
      return;
    }

    const novelButton = event.target.closest("[data-open-novel]");
    if (novelButton) {
      void openNovel(novelButton.dataset.openNovel, novelButton.dataset.backView, novelButton.dataset.navView)
        .catch((error) => showToast(error.message));
      return;
    }

    const backButton = event.target.closest("[data-back-view]");
    if (backButton) {
      showView(backButton.dataset.backView, backButton.dataset.navView);
      return;
    }

    const speakButton = event.target.closest("[data-speak]");
    if (speakButton) {
      handleSpeakButton(speakButton);
      return;
    }

    const writingCheckButton = event.target.closest("[data-check-writing]");
    if (writingCheckButton) {
      const practice = writingCheckButton.closest(".writing-practice");
      const answer = practice.querySelector(".foundation-writing-answer").value;
      const feedback = practice.querySelector(".foundation-writing-feedback");
      const expected = practice.dataset.targetText;
      if (!answer.trim()) {
        feedback.textContent = "اكتب الكلمة أو الجملة أولًا، ثم حاول مرة أخرى.";
        return;
      }
      if (normalizeFoundationText(answer, practice.dataset.languageId) ===
        normalizeFoundationText(expected, practice.dataset.languageId)) {
        feedback.textContent = "ممتاز! كتابتك صحيحة، واصل التعلّم.";
      } else {
        feedback.textContent = `محاولة جميلة! الصواب: ${expected}. جرّب كتابتها مرة أخرى.`;
      }
      return;
    }

    const recordButton = event.target.closest("[data-record]");
    if (!recordButton) return;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      showToast("تسجيل الصوت غير مدعوم في هذا المتصفح.");
      return;
    }

    try {
      if (recording?.button === recordButton) {
        recording.recorder.stop();
        return;
      }
      if (recording) recording.recorder.stop();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      recording = { button: recordButton, recorder };
      recordButton.disabled = true;
      recorder.addEventListener("dataavailable", (recordingEvent) => {
        if (recordingEvent.data.size) chunks.push(recordingEvent.data);
      });
      recorder.addEventListener("stop", () => {
        const sentenceCard = recordButton.closest(".foundation-sentence");
        const wordCard = recordButton.closest(".foundation-word-card");
        const numberCard = recordButton.closest(".foundation-number-card");
        const lessonCard = recordButton.closest(".lesson-card");
        let result = sentenceCard?.querySelector(".recording-result") ||
          wordCard?.querySelector(".recording-result");
        if (numberCard) {
          result = Array.from(numberCard.children).find((child) => child.classList.contains("recording-result"));
        }
        if (!result && lessonCard) result = lessonCard.querySelector(".recording-result");
        if (!result) {
          stream.getTracks().forEach((track) => track.stop());
          recordButton.disabled = false;
          if (recording?.recorder === recorder) recording = null;
          showToast("تعذّر العثور على موضع تشغيل التسجيل.");
          return;
        }
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.src = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || "audio/webm" }));
        result.replaceChildren(audio);
        stream.getTracks().forEach((track) => track.stop());
        recordButton.disabled = false;
        recordButton.innerHTML = '<i data-lucide="mic"></i> سجّل مرة أخرى';
        if (window.lucide) window.lucide.createIcons();
        if (recording?.recorder === recorder) recording = null;
        showToast("اكتمل التسجيل. يمكنك الاستماع إليه هنا.");
      });
      recorder.start();
      recordButton.disabled = false;
      recordButton.innerHTML = '<i data-lucide="square"></i> إيقاف التسجيل';
      if (window.lucide) window.lucide.createIcons();
    } catch (error) {
      showToast(error.name === "NotAllowedError"
        ? "يلزم السماح باستخدام الميكروفون لتسجيل صوتك."
        : `تعذّر بدء التسجيل: ${error.message}`);
    }
  });

  menuBtn.addEventListener("click", () => {
    sidebar.classList.add("open");
    overlay.classList.add("show");
  });
  overlay.addEventListener("click", closeMobileMenu);

  document.getElementById("viewAllBtn").addEventListener("click", () => {
    document.querySelector('[data-view="دوراتي"]').click();
  });
  document.getElementById("rankBtn").addEventListener("click", () => {
    document.querySelector('[data-view="الاختبارات"]').click();
  });
  document.getElementById("profileBtn").addEventListener("click", () => {
    document.querySelector('[data-view="الإعدادات"]').click();
  });
  document.querySelector(".notification-btn").addEventListener("click", () => showToast("لا توجد إشعارات جديدة."));
  document.getElementById("scheduleShortcut").addEventListener("click", () => {
    document.querySelector('[data-view="الجدول"]').click();
  });
  document.querySelector(".sidebar .brand").addEventListener("click", (event) => {
    event.preventDefault();
    document.querySelector('[data-view="الرئيسية"]').click();
  });

  const searchInput = document.getElementById("searchInput");
  const searchBox = searchInput.closest(".search-wrap");
  const searchPanel = document.createElement("div");
  searchPanel.className = "search-results";
  searchPanel.id = "searchResults";
  searchPanel.hidden = true;
  searchPanel.setAttribute("role", "listbox");
  searchPanel.setAttribute("aria-label", "نتائج البحث");
  searchBox.appendChild(searchPanel);
  searchInput.setAttribute("role", "combobox");
  searchInput.setAttribute("aria-autocomplete", "list");
  searchInput.setAttribute("aria-expanded", "false");
  searchInput.setAttribute("aria-controls", "searchResults");
  searchInput.setAttribute("autocomplete", "off");

  const searchGroupMeta = {
    section: { label: "أقسام الموقع", icon: "compass" },
    lesson: { label: "الدروس", icon: "book-open" },
    test: { label: "الاختبارات", icon: "clipboard-check" },
    story: { label: "القصص", icon: "book-heart" },
    novel: { label: "الروايات", icon: "book-marked" },
    foundation: { label: "التأسيس: الحروف والكلمات والجمل والأعداد", icon: "languages" },
    dhikr: { label: "الأذكار", icon: "sparkles" },
    prophet: { label: "قصص الأنبياء والرسل", icon: "scroll-text" },
    surah: { label: "سور القرآن", icon: "book-open" }
  };
  const searchGroupLimit = 5;
  const searchTotalLimit = 20;
  let searchResults = [];
  let searchActiveIndex = -1;
  let searchTimer;
  const searchExtraEntries = [];
  let searchExtrasStarted = false;

  function normalizeSearchText(value) {
    return String(value ?? "")
      .toLocaleLowerCase()
      .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
      .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[\u200c-\u200f]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function escapeSearchRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlightSearchMatch(text, tokens) {
    const escaped = escapeHtml(String(text ?? ""));
    if (!tokens.length) return escaped;
    const arabicVariants = { "ا": "[اأإآٱ]", "ه": "[هة]", "ي": "[يى]" };
    const optionalMarks = "[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]*";
    const pattern = tokens
      .map((token) => [...token].map((char) => arabicVariants[char] || escapeSearchRegExp(char)).join(optionalMarks))
      .filter(Boolean)
      .join("|");
    if (!pattern) return escaped;
    try {
      return escaped.replace(new RegExp(`(${pattern})`, "gi"), "<mark>$1</mark>");
    } catch {
      return escaped;
    }
  }

  function buildSearchSnippet(text, maxLength = 96) {
    const clean = String(text ?? "").replace(/\s+/g, " ").trim();
    return clean.length > maxLength ? `${clean.slice(0, maxLength).trim()}…` : clean;
  }

  function collectSearchEntries() {
    const entries = [];
    const sections = [
      { title: "الرئيسية", view: "الرئيسية", keywords: "لوحة التحكم" },
      { title: "دوراتي", view: "دوراتي", keywords: "مساراتي المستويات المسجلة" },
      { title: "المكتبة", view: "المكتبة", keywords: "القراءة القصص والروايات" },
      { title: "الاختبارات", view: "الاختبارات", keywords: "اختبار نتائج" },
      { title: "الجدول", view: "الجدول", keywords: "المواعيد الحصص" },
      { title: "الرسائل", view: "الرسائل", keywords: "المحادثات الأصدقاء" },
      { title: "تعلم الأطفال", view: "تعلم الأطفال", keywords: "الأطفال" },
      { title: "تعلم الكبار", view: "تعلم الكبار", keywords: "الكبار" },
      { title: "التأسيس: الحروف والأعداد", view: "التأسيس", keywords: "الحروف الأعداد" },
      { title: "القصص", view: "القصص", keywords: "قصص" },
      { title: "مكتبة الحكايات", view: "مكتبة الحكايات", keywords: "حكايات روايات للكبار رومانسي درامي مغامرات غموض أطفال" },
      { title: "القرآن الكريم", view: "القرآن والأذكار", tab: "quran", keywords: "السور التلاوة الآيات المصحف أوجه تفسير تكرار" },
      { title: "الأذكار", view: "القرآن والأذكار", tab: "adhkar", keywords: "ذكر حصن المسلم" },
      { title: "قصص الأنبياء والرسل", view: "قصص الأنبياء والرسل", keywords: "أنبياء رسل أولو العزم آدم نوح هود صالح إبراهيم يوسف أيوب موسى يونس سليمان عيسى محمد" },
      { title: "الخلفيات", view: "الخلفيات", keywords: "المظهر الثيم" },
      { title: "الإعدادات", view: "الإعدادات", keywords: "الملف الشخصي الحساب كلمة المرور" }
    ];
    if (isAdminProfile(appStore.getState().profile)) {
      sections.push({ title: "لوحة الإدارة", view: "لوحة الإدارة", keywords: "المستخدمون الحظر" });
    }
    for (const section of sections.filter((item) => !isSectionHidden(item.view))) {
      entries.push({
        type: "section", group: "section",
        title: section.title,
        subtitle: "الانتقال إلى قسم",
        keywords: section.keywords,
        view: section.view,
        tab: section.tab || ""
      });
    }

    for (const course of [...childrenCourses, ...adultCourses]) {
      const audienceLabel = course.audience === "children" ? "للأطفال" : "للكبار";
      for (const rawLevel of course.levels) {
        const level = buildManagedLevel(course.audience, course.languageId, rawLevel);
        for (const lesson of level.lessons) {
          entries.push({
            type: "lesson", group: "lesson",
            title: lesson.title,
            subtitle: `${course.language} · ${level.label} · ${audienceLabel}`,
            snippet: buildSearchSnippet(lesson.content, 110),
            keywords: [course.language, level.label, level.description, "درس دروس"].filter(Boolean).join(" "),
            audience: course.audience, languageId: course.languageId, levelId: level.id, lessonId: lesson.id
          });
        }
        for (const test of level.tests) {
          entries.push({
            type: "test", group: "test",
            title: test.title,
            subtitle: `${course.language} · ${level.label} · اختبار`,
            snippet: "",
            keywords: [
              course.language, level.label, "اختبار اختبارات",
              ...test.questions.map((question) => `${question.prompt} ${question.choices.join(" ")}`)
            ].join(" "),
            audience: course.audience, languageId: course.languageId, levelId: level.id, testId: test.id
          });
        }
      }
    }

    for (const story of getStoryCollection()) {
      if (!isNovelPublic(story)) continue;
      entries.push({
        type: "story", group: "story",
        title: story.title,
        subtitle: [story.language, story.ageLabel, "قصة"].filter(Boolean).join(" · "),
        snippet: buildSearchSnippet(story.summary, 110),
        keywords: [story.language, story.level, story.summary, story.text, "قصة قصص"].filter(Boolean).join(" "),
        id: story.id
      });
    }

    for (const novel of getNovelCollection()) {
      if (!isNovelPublic(novel)) continue;
      const language = languages.find((item) => item.id === novel.languageId);
      const chaptersText = novel.generatedNovel
        ? ""
        : (novel.parts || []).flatMap((part) =>
          (part.chapters || []).flatMap((chapter) => [chapter.title, chapter.text])
        ).join(" ");
      entries.push({
        type: "novel", group: "novel",
        title: novel.title,
        subtitle: `${language?.label || novel.languageId || ""} · ${getNovelKindLabel(novel)}`,
        snippet: buildSearchSnippet(novel.summary, 110),
        keywords: [novel.author, novel.summary, novel.level, novel.searchKeywords, chaptersText, "رواية روايات"].filter(Boolean).join(" "),
        id: novel.id,
        audience: novel.audience,
        generatedNovel: Boolean(novel.generatedNovel)
      });
    }

    const dhikrCategoryLabels = new Map(adhkarCategories.map(({ id, label }) => [id, label]));
    for (const item of adhkar) {
      entries.push({
        type: "dhikr", group: "dhikr",
        title: item.title,
        subtitle: `أذكار · ${dhikrCategoryLabels.get(item.category) || "أذكار"}`,
        snippet: buildSearchSnippet(item.text, 110),
        keywords: [item.text, item.source, "ذكر أذكار"].filter(Boolean).join(" "),
        id: item.id, category: item.category
      });
    }

    for (const story of prophetStories) {
      entries.push({
        type: "prophet", group: "prophet",
        title: `قصة ${story.name}`,
        subtitle: `قصص الأنبياء والرسل · ${story.kindLabel}${story.ululAzm ? " من أولي العزم" : ""} · ${story.era} · ${story.place}`,
        snippet: buildSearchSnippet(story.summary, 110),
        keywords: [
          story.name, story.shortName, story.title, story.kindLabel, story.era, story.place,
          story.ululAzm ? "أولو العزم" : "", getProphetStoryText(story), "قصة قصص نبي رسول أنبياء رسل"
        ].filter(Boolean).join(" "),
        id: story.id
      });
    }

    entries.push(...searchExtraEntries);
    return entries;
  }

  function buildFoundationSearchEntries(batch) {
    const entries = [];
    for (const foundation of batch.foundations || []) {
      const language = languages.find((item) => item.id === foundation.languageId);
      const languageLabel = language?.label || foundation.languageId;
      for (const letter of foundation.letters || []) {
        const examples = foundation.wordGroups?.[letter.letter] || [];
        entries.push({
          type: "foundation", group: "foundation", kind: "letter",
          title: `حرف ${letter.name} (${letter.letter})`,
          subtitle: `التأسيس · ${languageLabel}`,
          snippet: [letter.sound, examples.map((example) => example.word).join("، ")].filter(Boolean).join(" · "),
          keywords: [
            letter.sound, letter.ipa, languageLabel, "حرف حروف تأسيس",
            ...examples.map((example) => `${example.word} ${example.meaning}`)
          ].filter(Boolean).join(" "),
          languageId: foundation.languageId, letter: letter.letter
        });
        for (const example of examples) {
          entries.push({
            type: "foundation", group: "foundation", kind: "word",
            title: `كلمة: ${example.word}`,
            subtitle: `التأسيس · ${languageLabel} · ${example.meaning}`,
            snippet: (example.sentences || []).join(" "),
            keywords: [
              example.meaning, example.pronunciation, example.word, languageLabel, "كلمة كلمات تأسيس",
              ...(example.sentences || [])
            ].filter(Boolean).join(" "),
            languageId: foundation.languageId, word: example.word
          });
        }
      }
      for (const item of foundation.numbers || []) {
        entries.push({
          type: "foundation", group: "foundation", kind: "number",
          title: `العدد ${item.digit}: ${item.word}`,
          subtitle: `التأسيس · ${languageLabel}`,
          snippet: [item.pronunciation, item.example].filter(Boolean).join(" · "),
          keywords: [
            item.word, item.pronunciation, item.example, item.sentence, languageLabel, "عدد أعداد أرقام تأسيس"
          ].filter(Boolean).join(" "),
          languageId: foundation.languageId, digit: item.digit
        });
      }
    }
    return entries;
  }

  function buildSurahSearchEntries(surahs) {
    return surahs.map((surah) => ({
      type: "surah", group: "surah",
      title: surah.name,
      subtitle: `القرآن الكريم · ${surah.number} · ${surah.numberOfAyahs} آية`,
      snippet: "",
      keywords: [
        surah.englishName, surah.englishNameTranslation, surah.revelationType, String(surah.number), "سورة سور قرآن"
      ].filter(Boolean).join(" "),
      number: surah.number
    }));
  }

  function ensureSearchExtras() {
    if (searchExtrasStarted) return;
    searchExtrasStarted = true;
    const foundationRequest = fetch(new URL("./data/curriculum/foundation-languages-001.json", import.meta.url))
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((batch) => {
        searchExtraEntries.push(...buildFoundationSearchEntries(batch));
      })
      .catch(() => {});
    const surahRequest = fetchQuranData(`${quranApiBase}/surah`)
      .then((surahs) => {
        if (Array.isArray(surahs) && surahs.length === 114) {
          searchExtraEntries.push(...buildSurahSearchEntries(surahs));
        }
      })
      .catch(() => {});
    void Promise.allSettled([foundationRequest, surahRequest]).then(() => {
      if (!searchPanel.hidden && searchInput.value.trim()) runSearch(searchInput.value);
    });
  }

  function renderSearchPanel(tokens) {
    searchPanel.replaceChildren();
    if (searchResults.length === 0) {
      const empty = document.createElement("p");
      empty.className = "search-empty";
      empty.textContent = "لا توجد نتائج مطابقة. جرّب كلمة أخرى.";
      searchPanel.appendChild(empty);
    } else {
      let currentGroup = "";
      searchResults.forEach((result, index) => {
        if (result.group !== currentGroup) {
          currentGroup = result.group;
          const heading = document.createElement("div");
          heading.className = "search-group-label";
          heading.textContent = searchGroupMeta[result.group]?.label || "";
          searchPanel.appendChild(heading);
        }
        const icon = searchGroupMeta[result.group]?.icon || "search";
        const option = document.createElement("button");
        option.type = "button";
        option.className = "search-result";
        option.dataset.searchIndex = String(index);
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", "false");
        option.innerHTML = `
          <span class="search-result-icon"><i data-lucide="${icon}"></i></span>
          <span class="search-result-copy">
            <strong>${highlightSearchMatch(result.title, tokens)}</strong>
            <small>${highlightSearchMatch(result.subtitle || "", tokens)}</small>
            ${result.snippet ? `<span class="search-result-snippet">${highlightSearchMatch(result.snippet, tokens)}</span>` : ""}
          </span>
        `;
        searchPanel.appendChild(option);
      });
    }
    searchPanel.hidden = false;
    searchInput.setAttribute("aria-expanded", "true");
    if (window.lucide) window.lucide.createIcons();
  }

  function runSearch(query) {
    const normalizedQuery = normalizeSearchText(query);
    if (!normalizedQuery) {
      searchResults = [];
      searchActiveIndex = -1;
      closeSearchPanel();
      return;
    }
    ensureSearchExtras();
    const tokens = normalizedQuery.split(" ").filter(Boolean);
    const matchedByGroup = new Map();
    for (const entry of collectSearchEntries()) {
      const titleNorm = normalizeSearchText(entry.title);
      const haystackNorm = normalizeSearchText(
        [entry.title, entry.subtitle, entry.snippet, entry.keywords].filter(Boolean).join(" ")
      );
      let score = 0;
      let allTokensMatched = true;
      for (const token of tokens) {
        const inTitle = titleNorm.includes(token);
        if (!inTitle && !haystackNorm.includes(token)) {
          allTokensMatched = false;
          break;
        }
        score += inTitle ? 12 : 4;
      }
      if (!allTokensMatched) continue;
      if (titleNorm === normalizedQuery) score += 100;
      else if (titleNorm.startsWith(normalizedQuery)) score += 60;
      else if (titleNorm.includes(normalizedQuery)) score += 30;
      if (!matchedByGroup.has(entry.group)) matchedByGroup.set(entry.group, []);
      matchedByGroup.get(entry.group).push({ entry, score });
    }
    const orderedResults = [];
    for (const group of Object.keys(searchGroupMeta)) {
      const groupMatches = matchedByGroup.get(group);
      if (!groupMatches) continue;
      groupMatches.sort((first, second) => second.score - first.score);
      groupMatches.slice(0, searchGroupLimit).forEach((match) => orderedResults.push(match.entry));
    }
    searchResults = orderedResults.slice(0, searchTotalLimit);
    searchActiveIndex = -1;
    renderSearchPanel(tokens);
  }

  function updateSearchActive(nextIndex) {
    const options = [...searchPanel.querySelectorAll(".search-result")];
    if (options.length === 0) return;
    searchActiveIndex = (nextIndex + options.length) % options.length;
    options.forEach((option, index) => {
      const active = index === searchActiveIndex;
      option.classList.toggle("active", active);
      option.setAttribute("aria-selected", String(active));
    });
    options[searchActiveIndex].scrollIntoView({ block: "nearest" });
  }

  function closeSearchPanel() {
    searchPanel.hidden = true;
    searchInput.setAttribute("aria-expanded", "false");
    searchActiveIndex = -1;
  }

  function openDhikrResult(result) {
    showView("القرآن والأذكار", "القرآن والأذكار");
    activateReligiousTab("adhkar");
    setAdhkarCategory(result.category);
    const card = religiousView.querySelector(`[data-dhikr-id="${CSS.escape(result.id)}"]`);
    if (!card) return;
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    card.classList.add("search-highlight");
    setTimeout(() => card.classList.remove("search-highlight"), 2200);
  }

  function openProphetResult(storyId) {
    showView("قصص الأنبياء والرسل", "قصص الأنبياء والرسل");
    prophetFilter = "all";
    renderProphets();
    openProphetStory(storyId);
  }

  async function openSurahResult(surahNumber) {
    showView("القرآن والأذكار", "القرآن والأذكار");
    activateReligiousTab("quran");
    await loadQuranSurahs();
    if (quranSurahSelect.value !== String(surahNumber)) {
      quranSurahSelect.value = String(surahNumber);
      await loadQuranSurah();
    }
    religiousView.querySelector("#quranPanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function openFoundationResult(result) {
    showView("التأسيس", "التأسيس");
    foundationView.querySelector("#foundationLanguage").value = result.languageId;
    await renderFoundation();
    const content = foundationView.querySelector("#foundationContent");
    let target;
    if (result.kind === "letter") {
      target = [...content.querySelectorAll(".foundation-letter")].find((card) =>
        card.querySelector(".foundation-letter-symbol")?.textContent.trim() === result.letter);
      if (target) target.open = true;
    } else if (result.kind === "word") {
      target = [...content.querySelectorAll(".foundation-word-card")].find((card) =>
        card.querySelector("h4")?.textContent.trim() === result.word);
      const details = target?.closest("details");
      if (details) details.open = true;
    } else if (result.kind === "number") {
      target = [...content.querySelectorAll(".foundation-number-card")].find((card) =>
        card.querySelector(".level-number")?.textContent.trim() === String(result.digit));
      const details = target?.closest("details");
      if (details) details.open = true;
    }
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.add("search-highlight");
    setTimeout(() => target.classList.remove("search-highlight"), 2200);
  }

  function openSearchResult(result) {
    if (!result) return;
    closeSearchPanel();
    searchInput.value = "";
    searchInput.blur();
    closeMobileMenu();
    try {
      if (result.type === "section") {
        if (result.tab) {
          showView(result.view, result.view);
          activateReligiousTab(result.tab);
          if (result.tab === "adhkar") setAdhkarCategory("all");
        } else {
          document.querySelector(`.nav-item[data-view="${result.view}"]`)?.click();
        }
      } else if (result.type === "lesson") {
        renderLevelDetails(result.audience, result.languageId, result.levelId);
        openLesson(result.lessonId);
      } else if (result.type === "test") {
        renderLevelDetails(result.audience, result.languageId, result.levelId);
        openTest(result.testId);
      } else if (result.type === "story") {
        void openStory(result.id, "القصص", "القصص").catch((error) => showToast(error.message));
      } else if (result.type === "novel") {
        const targetView = result.audience === "children" ? "تعلم الأطفال" : (result.generatedNovel ? "مكتبة الحكايات" : "المكتبة");
        void openNovel(result.id, targetView, targetView).catch((error) => showToast(error.message));
      } else if (result.type === "dhikr") {
        openDhikrResult(result);
      } else if (result.type === "surah") {
        void openSurahResult(result.number);
      } else if (result.type === "prophet") {
        openProphetResult(result.id);
      } else if (result.type === "foundation") {
        void openFoundationResult(result);
      }
    } catch (error) {
      showToast(error.message);
    }
  }

  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    const query = searchInput.value;
    searchTimer = setTimeout(() => runSearch(query), 90);
  });

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      if (searchResults.length === 0) return;
      event.preventDefault();
      updateSearchActive(searchActiveIndex + 1);
    } else if (event.key === "ArrowUp") {
      if (searchResults.length === 0) return;
      event.preventDefault();
      updateSearchActive(searchActiveIndex <= 0 ? searchResults.length - 1 : searchActiveIndex - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (searchResults.length > 0) {
        openSearchResult(searchResults[searchActiveIndex >= 0 ? searchActiveIndex : 0]);
      } else if (searchInput.value.trim()) {
        showToast(`لا توجد نتائج عن: ${searchInput.value.trim()}`);
      }
    } else if (event.key === "Escape") {
      closeSearchPanel();
    }
  });

  searchInput.addEventListener("focus", () => {
    if (searchInput.value.trim()) runSearch(searchInput.value);
  });

  searchPanel.addEventListener("mousedown", (event) => {
    event.preventDefault();
  });

  searchPanel.addEventListener("click", (event) => {
    const option = event.target.closest("[data-search-index]");
    if (!option) return;
    openSearchResult(searchResults[Number(option.dataset.searchIndex)]);
  });

  document.addEventListener("click", (event) => {
    if (!searchBox.contains(event.target)) closeSearchPanel();
  });

  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      searchInput.focus();
      searchInput.select();
      if (searchInput.value.trim()) runSearch(searchInput.value);
    }
  });

  document.getElementById("homeChartAudience").addEventListener("change", renderHomeChart);

  const themeToggle = document.getElementById("themeToggle");
  themeToggle.addEventListener("click", () => {
    const nextTheme = appStore.getState().theme === "dark" ? "light" : "dark";
    appStore.setTheme(nextTheme);
  });

  let previousProfile;
  appStore.subscribe((state) => {
    document.body.classList.toggle("theme-dark", state.theme === "dark");
    document.body.dataset.background = state.background;
    document.getElementById("adminNavItem").hidden = !isAdminProfile(state.profile);
    if (state.profile !== previousProfile) {
      previousProfile = state.profile;
      document.body.classList.toggle("authenticated", Boolean(state.profile));
      profileForm.elements.displayName.value = state.profile?.name || "";
      profileForm.elements.email.value = state.profile?.email || "";
      settingsView.querySelector("#profilePhotoPreview").src =
        state.profile?.photoUrl || document.getElementById("profilePhoto").src;
      renderMessages();
      syncAdminAccess();
      if (state.activeView === "الباقات والاشتراكات") void renderPackagesSubscriptionStatus();
      if (state.activeView === "لوحة الإدارة") openAdminPanel();
    }
    backgroundsView.querySelectorAll("[data-background-choice]").forEach((button) => {
      const isSelected = button.dataset.backgroundChoice === state.background;
      button.classList.toggle("selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });
    const coursesBadge = document.getElementById("coursesBadge");
    coursesBadge.textContent = String(state.enrollments.length);
    coursesBadge.hidden = state.enrollments.length === 0;
    childrenView.querySelector("#kidsLanguage").value = state.languages.children;
    childrenView.querySelector("#kidsLevel").value = state.levels.children;
    adultsView.querySelector("#adultsLanguage").value = state.languages.adults;
    storiesView.querySelector("#storiesLanguage").value = state.languages.stories;
    storiesView.querySelector("#storiesAudience").value = state.storyAudience;
    themeToggle.setAttribute("aria-pressed", String(state.theme === "dark"));
    themeToggle.setAttribute("aria-label", state.theme === "dark" ? "تفعيل المظهر النهاري" : "تفعيل المظهر الليلي");
    themeToggle.innerHTML = `<i data-lucide="${state.theme === "dark" ? "sun" : "moon"}"></i>`;
    if (window.lucide) window.lucide.createIcons();

    if (state.profile) {
      document.getElementById("profileName").textContent = state.profile.name;
      document.getElementById("userGreeting").textContent = `أهلًا بك، ${state.profile.name} 👋`;
      if (state.profile.photoUrl) {
        document.getElementById("profilePhoto").src = state.profile.photoUrl;
      }
      authMessage.textContent = "";
      authMessage.classList.remove("error");
    }
    renderHome();
  });

  document.getElementById("logoutBtn").addEventListener("click", async () => {
    try {
      await signOut();
    } catch (error) {
      showToast(`تعذّر تسجيل الخروج: ${error.message}`);
    }
  });

  signInButton.addEventListener("click", async () => {
    if (!requireFirebaseConfig()) return;
    signInButton.disabled = true;
    setAuthMessage("جارٍ فتح نافذة Google...");
    try {
      await signInWithGoogle();
    } catch (error) {
      setAuthMessage(getAuthErrorMessage(error), true);
    } finally {
      signInButton.disabled = false;
    }
  });

  emailMethodButton.addEventListener("click", () => setAuthMethod("email"));
  phoneMethodButton.addEventListener("click", () => setAuthMethod("phone"));
  [emailMethodButton, phoneMethodButton].forEach((button) => {
    button.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const nextMethod = button === emailMethodButton ? "phone" : "email";
      setAuthMethod(nextMethod);
      (nextMethod === "email" ? emailMethodButton : phoneMethodButton).focus();
    });
  });
  document.getElementById("emailModeToggle").addEventListener("click", () => {
    setEmailAuthMode(emailAuthMode === "signIn" ? "register" : "signIn");
  });

  emailAuthForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!requireFirebaseConfig()) return;

    const formData = new FormData(emailAuthForm);
    const email = String(formData.get("email")).trim();
    const password = String(formData.get("password"));
    emailSubmitButton.disabled = true;
    setAuthMessage(emailAuthMode === "register" ? "جارٍ إنشاء الحساب..." : "جارٍ تسجيل الدخول...");
    try {
      if (emailAuthMode === "register") {
        await createEmailAccount(email, password);
        setAuthMessage("تم إنشاء الحساب وتسجيل الدخول.");
      } else {
        await signInWithEmailPassword(email, password);
        setAuthMessage("تم تسجيل الدخول.");
      }
    } catch (error) {
      setAuthMessage(getAuthErrorMessage(error), true);
    } finally {
      emailSubmitButton.disabled = false;
    }
  });

  phoneAuthForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!requireFirebaseConfig()) return;

    const rawPhoneNumber = String(new FormData(phoneAuthForm).get("phone"));
    const phoneNumber = rawPhoneNumber
      .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
      .replace(/[\s()-]/g, "");
    if (!/^\+[1-9]\d{7,14}$/.test(phoneNumber)) {
      setAuthMessage("أدخلي رقم الهاتف بصيغة دولية مثل ‎+9665XXXXXXXX.", true);
      return;
    }

    sendPhoneCodeButton.disabled = true;
    setAuthMessage("جارٍ التحقق من reCAPTCHA وإرسال الرمز...");
    try {
      await sendPhoneVerification(phoneNumber, "phoneRecaptcha", () => {
        setAuthMessage("انتهت صلاحية التحقق؛ أرسلي الرمز من جديد.", true);
      });
      phoneCodeForm.hidden = false;
      phoneCodeForm.elements.code.value = "";
      phoneCodeForm.elements.code.focus();
      setAuthMessage("أُرسل رمز التحقق برسالة SMS. أدخليه لإكمال الدخول.");
    } catch (error) {
      setAuthMessage(getAuthErrorMessage(error), true);
    } finally {
      sendPhoneCodeButton.disabled = false;
    }
  });

  phoneCodeForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!requireFirebaseConfig()) return;

    const code = String(new FormData(phoneCodeForm).get("code"))
      .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
      .trim();
    if (!/^\d{6}$/.test(code)) {
      setAuthMessage("أدخلي رمز التحقق المكوّن من 6 أرقام.", true);
      return;
    }

    const verifyButton = phoneCodeForm.querySelector('[type="submit"]');
    verifyButton.disabled = true;
    setAuthMessage("جارٍ التحقق من الرمز...");
    try {
      await confirmPhoneVerification(code);
      setAuthMessage("تم التحقق من رقم الهاتف وتسجيل الدخول.");
    } catch (error) {
      setAuthMessage(getAuthErrorMessage(error), true);
    } finally {
      verifyButton.disabled = false;
    }
  });

  document.getElementById("resendPhoneCodeBtn").addEventListener("click", () => {
    phoneAuthForm.requestSubmit();
  });

  anonymousSignInButton.addEventListener("click", async () => {
    if (!requireFirebaseConfig()) return;
    anonymousSignInButton.disabled = true;
    setAuthMessage("جارٍ إنشاء جلسة ضيف...");
    try {
      await signInAnonymously();
      setAuthMessage("تم تسجيل الدخول كضيف.");
    } catch (error) {
      setAuthMessage(getAuthErrorMessage(error), true);
    } finally {
      anonymousSignInButton.disabled = false;
    }
  });

  function updateAuthenticatedUser(profile) {
    if (appStore.getState().profile?.uid !== profile?.uid) {
      disposeStudyTutor?.();
      disposeStudyTutor = null;
      adminActiveTab = "users";
      adminUsers = [];
      adminUsersPageToken = null;
      adminSubscriptionEditingId = "";
      adminRamadanEditingId = "";
      resetAdminRamadanForm({ close: true });
      appStore.clearUserData();
      showView("الرئيسية", "الرئيسية");
      renderMyCourses();
      renderSchedule();
      renderTests();
    }
    appStore.setProfile(profile);
    syncAdminAccess();
    if (profile && !profile.isAnonymous) void verifyAdminSessionInBackground();
    renderMessages();
    if (!profile) {
      authMessage.textContent = "اختاري طريقة الدخول لفتح المنصة ومتابعة تقدمك.";
      authMessage.classList.remove("error");
      return;
    }
  }

  if (hasFirebaseConfig()) {
    authMessage.textContent = "جارٍ الاتصال بخدمة تسجيل الدخول...";
    try {
      await observeAuthState(updateAuthenticatedUser, (error) => {
        authMessage.textContent = `تعذّر التحقق من جلسة الدخول: ${error.message}`;
        authMessage.classList.add("error");
      });
    } catch (error) {
      authMessage.textContent = `تعذّر تهيئة Firebase: ${error.message}`;
      authMessage.classList.add("error");
    }
  } else {
    authMessage.textContent = "أكملي إعداد Firebase وفعّلي طرق الدخول المطلوبة.";
    authMessage.classList.add("error");
  }

  const date = new Intl.DateTimeFormat("ar-SA", {
    weekday: "long",
    month: "long",
    day: "numeric"
  }).format(new Date());
  document.getElementById("todayDate").textContent = date;
});
