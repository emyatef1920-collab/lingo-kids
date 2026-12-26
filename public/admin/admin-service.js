import { getFirebaseModule } from "../auth/firebase-app.js";
import { normalizeRamadanEpisodes, normalizeRamadanSeasonStart, normalizeRamadanSetting, RAMADAN_SEASON_START } from "../app/ramadan-episodes.js";
import {
  ADMIN_EMAIL_PATTERN,
  ADMIN_UID_PATTERN,
  getAdminAllowlistDetails,
  isAdminProfile,
  normalizeAdminEmail,
  normalizeAdminUid,
  readStoredAdminAllowlist,
  splitAdminList,
  writeStoredAdminAllowlist
} from "./admin-config.js";

const CONTENT_STORAGE_KEY = "nabd.admin.content.v1";
const SECTIONS_STORAGE_KEY = "nabd.admin.sections.v1";
const SUBSCRIPTIONS_STORAGE_KEY = "nabd.admin.subscriptions.v1";

export const ADMIN_UNAUTHORIZED_MESSAGE = "غير مصرح: هذه العملية تتطلب صلاحية أدمن.";

export const SECTION_VISIBILITY_OPTIONS = Object.freeze([
  Object.freeze({ view: "دوراتي", label: "دوراتي" }),
  Object.freeze({ view: "المكتبة", label: "المكتبة" }),
  Object.freeze({ view: "الاختبارات", label: "الاختبارات" }),
  Object.freeze({ view: "مراجعة أخطائي", label: "مراجعة أخطائي" }),
  Object.freeze({ view: "مواقف وحياة يومية", label: "مواقف وحياة يومية", profile: "adult" }),
  Object.freeze({ view: "الجدول", label: "الجدول" }),
  Object.freeze({ view: "الرسائل", label: "الرسائل" }),
  Object.freeze({ view: "الباقات والاشتراكات", label: "الباقات والاشتراكات" }),
  Object.freeze({ view: "التأسيس", label: "التأسيس", profile: "child" }),
  Object.freeze({ view: "تعلم الأطفال", label: "تعلم الأطفال", profile: "child" }),
  Object.freeze({ view: "تعلم الكبار", label: "تعلم الكبار", profile: "adult" }),
  Object.freeze({ view: "القصص", label: "القصص" }),
  Object.freeze({ view: "مكتبة الحكايات", label: "مكتبة الحكايات" }),
  Object.freeze({ view: "كارتونات رمضانية", label: "حكايات رمضانية" }),
  Object.freeze({ view: "القرآن والأذكار", label: "القرآن والأذكار" }),
  Object.freeze({ view: "قصص الأنبياء والرسل", label: "قصص الأنبياء والرسل" }),
  Object.freeze({ view: "الخلفيات", label: "الخلفيات" })
]);

export const PROTECTED_SECTION_VIEWS = Object.freeze(["الرئيسية", "الإعدادات", "لوحة الإدارة", "إدارة المكتبة"]);
export const AD_ELIGIBLE_VIEWS = Object.freeze(["التأسيس", "تعلم الأطفال", "تعلم الكبار", "القصص", "مكتبة الحكايات", "كارتونات رمضانية"]);
export const AD_EXCLUDED_VIEWS = Object.freeze(["القرآن والأذكار", "قصص الأنبياء والرسل"]);

function safeReadJson(key, fallback) {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

function cleanString(value, maxLength = 4000) {
  return String(value ?? "").trim().slice(0, maxLength);
}

function cleanId(value, maxLength = 160) {
  return cleanString(value, maxLength).replace(/\s+/g, "-");
}

/* ---------- إدارة الدروس والاختبارات ---------- */

export function lessonOverrideKey(audience, languageId, levelId, lessonId) {
  return `${audience}:${languageId}:${levelId}:${lessonId}`;
}

export function testOverrideKey(audience, languageId, levelId, testId) {
  return `${audience}:${languageId}:${levelId}:${testId}`;
}

export function emptyContentOverlay() {
  return {
    hiddenLessons: [],
    lessonOverrides: {},
    hiddenTests: [],
    testOverrides: {},
    customLessons: [],
    customTests: [],
    hiddenReadings: [],
    readingOverrides: {},
    customReadings: []
  };
}

function normalizeQuestion(raw) {
  const prompt = cleanString(raw?.prompt, 1000);
  const choices = Array.isArray(raw?.choices)
    ? raw.choices.map((choice) => cleanString(choice, 400))
    : [];
  const answerIndex = Number.isInteger(raw?.answerIndex) ? raw.answerIndex : Number(raw?.answerIndex);
  if (!prompt || choices.length < 2 || choices.some((choice) => !choice)) return null;
  if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex >= choices.length) return null;
  return { prompt, choices, answerIndex };
}

export function normalizeQuestions(rawQuestions) {
  return (Array.isArray(rawQuestions) ? rawQuestions : [])
    .map(normalizeQuestion)
    .filter(Boolean)
    .slice(0, 50);
}

function normalizeLessonRecord(raw, { requirePlacement = true } = {}) {
  const audience = raw?.audience === "children" ? "children" : raw?.audience === "adults" ? "adults" : "";
  const languageId = cleanId(raw?.languageId, 40);
  const levelId = cleanId(raw?.levelId, 60);
  const id = cleanId(raw?.id, 120);
  const title = cleanString(raw?.title, 300);
  const content = cleanString(raw?.content, 20000);
  if (!id || !title || !content) return null;
  if (requirePlacement && (!audience || !languageId || !levelId)) return null;
  return {
    id,
    audience,
    languageId,
    levelId,
    title,
    content,
    createdAt: typeof raw?.createdAt === "string" ? raw.createdAt : new Date().toISOString(),
    updatedBy: cleanString(raw?.updatedBy, 200)
  };
}

function normalizeTestRecord(raw, { requirePlacement = true } = {}) {
  const audience = raw?.audience === "children" ? "children" : raw?.audience === "adults" ? "adults" : "";
  const languageId = cleanId(raw?.languageId, 40);
  const levelId = cleanId(raw?.levelId, 60);
  const id = cleanId(raw?.id, 120);
  const title = cleanString(raw?.title, 300);
  const questions = normalizeQuestions(raw?.questions);
  if (!id || !title || !questions.length) return null;
  if (requirePlacement && (!audience || !languageId || !levelId)) return null;
  return {
    id,
    audience,
    languageId,
    levelId,
    title,
    questions,
    createdAt: typeof raw?.createdAt === "string" ? raw.createdAt : new Date().toISOString(),
    updatedBy: cleanString(raw?.updatedBy, 200)
  };
}

function normalizeReadingMetadata(raw) {
  return {
    title: cleanString(raw?.title, 300),
    summary: cleanString(raw?.summary, 3000),
    author: cleanString(raw?.author, 200),
    level: cleanString(raw?.level, 120),
    cover: cleanString(raw?.cover, 12)
  };
}

function normalizeCustomReading(raw) {
  const id = cleanId(raw?.id, 120);
  const title = cleanString(raw?.title, 300);
  const languageId = cleanId(raw?.languageId, 40);
  const audience = raw?.audience === "children" ? "children" : raw?.audience === "adults" ? "adults" : "";
  const contentType = raw?.contentType === "novel" ? "novel" : "story";
  const text = cleanString(raw?.text, 60000);
  if (!id || !title || !languageId || !audience || !text) return null;
  return {
    id,
    contentType,
    title,
    languageId,
    audience,
    ageRange: cleanString(raw?.ageRange, 80) || (audience === "children" ? "8–12" : "15+"),
    author: cleanString(raw?.author, 200) || "إدارة نبض",
    summary: cleanString(raw?.summary, 3000) || text.slice(0, 180),
    level: cleanString(raw?.level, 120) || "قراءة إضافية",
    cover: cleanString(raw?.cover, 12) || "📖",
    text,
    createdAt: typeof raw?.createdAt === "string" ? raw.createdAt : new Date().toISOString(),
    updatedBy: cleanString(raw?.updatedBy, 200)
  };
}

export function normalizeContentOverlay(raw) {
  const overlay = emptyContentOverlay();
  if (!raw || typeof raw !== "object") return overlay;
  overlay.hiddenLessons = [...new Set(splitAdminList(raw.hiddenLessons).map((key) => cleanString(key, 300)).filter(Boolean))];
  overlay.hiddenTests = [...new Set(splitAdminList(raw.hiddenTests).map((key) => cleanString(key, 300)).filter(Boolean))];
  overlay.hiddenReadings = [...new Set(splitAdminList(raw.hiddenReadings).map((key) => cleanId(key, 160)).filter(Boolean))];
  for (const [key, value] of Object.entries(raw.lessonOverrides || {})) {
    const title = cleanString(value?.title, 300);
    const content = cleanString(value?.content, 20000);
    if (title && content) overlay.lessonOverrides[cleanString(key, 300)] = { title, content };
  }
  for (const [key, value] of Object.entries(raw.testOverrides || {})) {
    const title = cleanString(value?.title, 300);
    const questions = normalizeQuestions(value?.questions);
    if (title && questions.length) overlay.testOverrides[cleanString(key, 300)] = { title, questions };
  }
  for (const [id, value] of Object.entries(raw.readingOverrides || {})) {
    const metadata = normalizeReadingMetadata(value);
    if (Object.values(metadata).some(Boolean)) overlay.readingOverrides[cleanId(id, 160)] = metadata;
  }
  overlay.customLessons = (Array.isArray(raw.customLessons) ? raw.customLessons : [])
    .map((item) => normalizeLessonRecord(item)).filter(Boolean);
  overlay.customTests = (Array.isArray(raw.customTests) ? raw.customTests : [])
    .map((item) => normalizeTestRecord(item)).filter(Boolean);
  overlay.customReadings = (Array.isArray(raw.customReadings) ? raw.customReadings : [])
    .map(normalizeCustomReading).filter(Boolean);
  return overlay;
}

export function readAdminContent() {
  return normalizeContentOverlay(safeReadJson(CONTENT_STORAGE_KEY, null));
}

export function writeAdminContent(overlay) {
  const normalized = normalizeContentOverlay(overlay);
  safeWriteJson(CONTENT_STORAGE_KEY, normalized);
  return normalized;
}

export function clearAdminContent() {
  try {
    globalThis.localStorage?.removeItem(CONTENT_STORAGE_KEY);
  } catch (error) {
    // تجاهل تعذّر الحذف المحلي.
  }
  return emptyContentOverlay();
}

export function buildManagedLevel(audience, languageId, level) {
  const overlay = readAdminContent();
  const hiddenLessons = new Set(overlay.hiddenLessons);
  const hiddenTests = new Set(overlay.hiddenTests);
  const baseLessons = (level.lessons || [])
    .filter((lesson) => !hiddenLessons.has(lessonOverrideKey(audience, languageId, level.id, lesson.id)))
    .map((lesson) => {
      const override = overlay.lessonOverrides[lessonOverrideKey(audience, languageId, level.id, lesson.id)];
      return override ? { ...lesson, title: override.title, content: override.content } : lesson;
    });
  const baseTests = (level.tests || [])
    .filter((test) => !hiddenTests.has(testOverrideKey(audience, languageId, level.id, test.id)))
    .map((test) => {
      const override = overlay.testOverrides[testOverrideKey(audience, languageId, level.id, test.id)];
      return override ? { ...test, title: override.title, questions: override.questions } : test;
    });
  const existingLessonIds = new Set(baseLessons.map((lesson) => lesson.id));
  const existingTestIds = new Set(baseTests.map((test) => test.id));
  const customLessons = overlay.customLessons
    .filter((lesson) => lesson.audience === audience && lesson.languageId === languageId && lesson.levelId === level.id
      && !existingLessonIds.has(lesson.id) && !hiddenLessons.has(lessonOverrideKey(audience, languageId, level.id, lesson.id)))
    .map(({ id, title, content }) => ({ id, title, content }));
  const customTests = overlay.customTests
    .filter((test) => test.audience === audience && test.languageId === languageId && test.levelId === level.id
      && !existingTestIds.has(test.id) && !hiddenTests.has(testOverrideKey(audience, languageId, level.id, test.id)))
    .map(({ id, title, questions }) => ({ id, title, questions }));
  return {
    ...level,
    lessons: [...baseLessons, ...customLessons],
    tests: [...baseTests, ...customTests]
  };
}

/* ---------- إدارة إظهار الأقسام والإعلانات ---------- */

export function defaultSectionsConfig() {
  return {
    hiddenSections: [],
    adEnabled: false,
    adAllowedViews: [...AD_ELIGIBLE_VIEWS],
    eidSongBannerEnabled: true,
    ramadanSeasonStart: RAMADAN_SEASON_START
  };
}

export function normalizeSectionsConfig(raw) {
  const defaults = defaultSectionsConfig();
  if (!raw || typeof raw !== "object") return defaults;
  const allowed = new Set(AD_ELIGIBLE_VIEWS);
  const hideable = new Set(SECTION_VISIBILITY_OPTIONS.map((option) => option.view));
  const hiddenSections = [...new Set(splitAdminList(raw.hiddenSections).map((view) => cleanString(view, 80)))]
    .filter((view) => hideable.has(view) && !PROTECTED_SECTION_VIEWS.includes(view));
  const adAllowedViews = Array.isArray(raw.adAllowedViews)
    ? [...new Set(raw.adAllowedViews.map((view) => cleanString(view, 80)).filter((view) => allowed.has(view)))]
    : defaults.adAllowedViews;
  return {
    hiddenSections,
    adEnabled: raw.adEnabled === true,
    adAllowedViews,
    eidSongBannerEnabled: raw.eidSongBannerEnabled !== false,
    ramadanSeasonStart: normalizeRamadanSeasonStart(raw.ramadanSeasonStart) || RAMADAN_SEASON_START
  };
}

export function readAdminSections() {
  return normalizeSectionsConfig(safeReadJson(SECTIONS_STORAGE_KEY, null));
}

export function writeAdminSections(config) {
  const normalized = normalizeSectionsConfig(config);
  safeWriteJson(SECTIONS_STORAGE_KEY, normalized);
  return normalized;
}

/* ---------- إدارة الاشتراكات يدويًا ---------- */

export function normalizeSubscriptionIdentifier(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  return raw.includes("@") ? normalizeAdminEmail(raw) : normalizeAdminUid(raw);
}

export function subscriptionDocIdFromIdentifier(identifier) {
  const normalized = normalizeSubscriptionIdentifier(identifier);
  if (!normalized) return "";
  return normalized.includes("@") ? `email:${normalized}` : normalized;
}

function normalizeDateString(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : "";
}

export function normalizeSubscriptionRecord(raw) {
  const identifier = normalizeSubscriptionIdentifier(raw?.identifier || raw?.email || raw?.uid);
  if (!identifier) return null;
  const email = raw?.email ? normalizeAdminEmail(raw.email) : identifier.includes("@") ? identifier : "";
  const uid = raw?.uid ? normalizeAdminUid(raw.uid) : identifier.includes("@") ? "" : identifier;
  const id = cleanString(raw?.id, 160) || uid || `email:${email}`;
  return {
    id,
    identifier,
    email,
    uid,
    plan: raw?.plan === "free" ? "free" : "premium",
    status: raw?.status === "inactive" ? "inactive" : "active",
    expiresAt: normalizeDateString(raw?.expiresAt),
    note: cleanString(raw?.note, 500),
    updatedAt: remoteTimestampToIso(raw?.updatedAt) || new Date().toISOString(),
    updatedBy: cleanString(raw?.updatedBy, 200)
  };
}

export function readAdminSubscriptions() {
  const raw = safeReadJson(SUBSCRIPTIONS_STORAGE_KEY, null);
  return (Array.isArray(raw) ? raw : []).map(normalizeSubscriptionRecord).filter(Boolean);
}

export function writeAdminSubscriptions(list) {
  const seen = new Map();
  for (const item of Array.isArray(list) ? list : []) {
    const record = normalizeSubscriptionRecord(item);
    if (record) seen.set(record.id, record);
  }
  const records = [...seen.values()];
  safeWriteJson(SUBSCRIPTIONS_STORAGE_KEY, records);
  return records;
}

export function upsertLocalSubscription(record) {
  const normalized = normalizeSubscriptionRecord(record);
  if (!normalized) return null;
  writeAdminSubscriptions([...readAdminSubscriptions().filter((item) => item.id !== normalized.id), normalized]);
  return normalized;
}

export function removeLocalSubscription(id) {
  writeAdminSubscriptions(readAdminSubscriptions().filter((item) => item.id !== id));
}

export function isSubscriptionActive(subscription, today = new Date()) {
  if (!subscription || subscription.status !== "active") return false;
  if (!subscription.expiresAt) return true;
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  return subscription.expiresAt >= todayKey;
}

export function findSubscriptionForProfile(profile, subscriptions = readAdminSubscriptions()) {
  if (!profile) return null;
  const uid = normalizeAdminUid(profile.uid);
  const email = normalizeAdminEmail(profile.email);
  return subscriptions.find((item) =>
    (uid && (item.uid === uid || item.id === uid || item.identifier === uid)) ||
    (email && (item.email === email || item.identifier === email || item.id === `email:${email}`))
  ) || null;
}

/* ---------- التحقق من الأدمن ---------- */

export function assertAdmin(profile) {
  if (!isAdminProfile(profile)) {
    const error = new Error(ADMIN_UNAUTHORIZED_MESSAGE);
    error.code = "unauthorized";
    throw error;
  }
}

/* ---------- المزامنة المباشرة مع Firestore (Client SDK) ---------- */

async function getAdminFirestore() {
  const { app, sdk } = await getFirebaseModule("firebase-firestore");
  return { db: sdk.getFirestore(app), sdk };
}

function normalizeRemoteAllowlist(raw) {
  return {
    emails: [...new Set(splitAdminList(raw?.emails)
      .map(normalizeAdminEmail)
      .filter((email) => email.length <= 254 && ADMIN_EMAIL_PATTERN.test(email)))],
    uids: [...new Set(splitAdminList(raw?.uids)
      .map(normalizeAdminUid)
      .filter((uid) => ADMIN_UID_PATTERN.test(uid)))]
  };
}

function remoteTimestampToIso(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value?.toDate === "function") {
    try {
      return value.toDate().toISOString();
    } catch (error) {
      return "";
    }
  }
  if (typeof value?.seconds === "number") return new Date(value.seconds * 1000).toISOString();
  return "";
}

function resolveAllowlistAdminSource(profile, allowlist) {
  if (!profile || profile.isAnonymous) return "none";
  const uid = normalizeAdminUid(profile.uid);
  if (uid && allowlist.uids.includes(uid)) return "uid";
  const email = normalizeAdminEmail(profile.email);
  if (email && profile.emailVerified === true && allowlist.emails.includes(email)) return "email";
  return "none";
}

function snapshotExists(snapshot) {
  return typeof snapshot?.exists === "function" ? snapshot.exists() : snapshot?.exists === true;
}

function normalizeAdminFlag(value) {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["true", "1", "yes", "admin", "enabled", "active"].includes(normalized)) return true;
    if (["false", "0", "no", "disabled", "inactive"].includes(normalized)) return false;
  }
  return null;
}

function evaluateAdminRecord(data) {
  if (!data || typeof data !== "object") return false;
  if (normalizeAdminFlag(data.disabled ?? data.isDisabled) === true || data.banned === true) return false;
  if (normalizeAdminFlag(data.active ?? data.isActive ?? data.enabled) === false) return false;
  const explicitFlag = normalizeAdminFlag(data.isAdmin ?? data.is_admin);
  if (explicitFlag !== null) return explicitFlag;
  const role = cleanString(data.role, 40).toLowerCase();
  if (role) {
    return ["admin", "superadmin", "super_admin", "owner"].includes(role);
  }
  return false;
}

async function readAdminsCollectionRecord(db, sdk, email) {
  if (typeof sdk.doc === "function" && typeof sdk.getDoc === "function") {
    try {
      const snapshot = await sdk.getDoc(sdk.doc(db, "admins", email));
      if (snapshotExists(snapshot)) {
        return { found: true, data: snapshot.data() || {} };
      }
    } catch (error) {
      // قد يمنع المستند المباشر لأسباب تتعلق بالقواعد أو الصلاحيات؛ نكمل بالبحث بالبريد.
    }
  }
  if (
    typeof sdk.collection === "function"
    && typeof sdk.query === "function"
    && typeof sdk.where === "function"
    && typeof sdk.getDocs === "function"
  ) {
    try {
      const adminsQuery = sdk.query(sdk.collection(db, "admins"), sdk.where("email", "==", email));
      const results = await sdk.getDocs(adminsQuery);
      const docs = Array.isArray(results?.docs)
        ? results.docs
        : Array.isArray(results) ? results : [];
      for (const docItem of docs) {
        const data = typeof docItem?.data === "function"
          ? docItem.data() || {}
          : docItem && typeof docItem === "object" ? docItem : {};
        const entryEmail = normalizeAdminEmail(data.email);
        if (!entryEmail || entryEmail === email) return { found: true, data };
      }
    } catch (error) {
      // تعذّر البحث بالبريد؛ نكمل بالقائمة الاحتياطية أدناه.
    }
  }
  return { found: false, data: null };
}

async function getFirebaseAuthProfile() {
  try {
    const { app, sdk } = await getFirebaseModule("firebase-auth");
    const user = sdk.getAuth(app).currentUser;
    if (!user) return null;
    return {
      uid: user.uid,
      email: user.email || "",
      emailVerified: user.emailVerified === true,
      isAnonymous: user.isAnonymous === true
    };
  } catch (error) {
    return null;
  }
}

export async function fetchAdminSession(profile = null) {
  const activeProfile = profile && typeof profile === "object" ? profile : await getFirebaseAuthProfile();
  if (!activeProfile || activeProfile.isAnonymous) {
    return { isAdmin: false, source: "none" };
  }

  const email = normalizeAdminEmail(activeProfile.email);
  const emailEligible = Boolean(
    email
    && email.length <= 254
    && ADMIN_EMAIL_PATTERN.test(email)
    && activeProfile.emailVerified !== false
  );
  let firestore = null;
  try {
    firestore = await getAdminFirestore();
  } catch (error) {
    firestore = null;
  }

  if (firestore && emailEligible) {
    try {
      const { db, sdk } = firestore;
      const adminRecord = await readAdminsCollectionRecord(db, sdk, email);
      if (adminRecord.found) {
        const recordEmail = normalizeAdminEmail(adminRecord.data?.email);
        const emailMatches = !recordEmail || recordEmail === email;
        const isAdmin = emailMatches && evaluateAdminRecord(adminRecord.data);
        return {
          isAdmin,
          source: isAdmin ? "admins" : "none",
          collection: "admins",
          collectionChecked: true,
          email
        };
      }
    } catch (error) {
      // تعذّرت قراءة مجموعة admins: يكمل الفحص بالقائمة الاحتياطية أدناه.
    }
  }

  let remoteAllowlist = null;
  if (firestore) {
    try {
      const { db, sdk } = firestore;
      const snapshot = await sdk.getDoc(sdk.doc(db, "adminConfig", "allowlist"));
      if (snapshotExists(snapshot)) {
        const raw = snapshot.data() || {};
        remoteAllowlist = {
          ...normalizeRemoteAllowlist(raw),
          updatedAt: remoteTimestampToIso(raw.updatedAt),
          updatedBy: cleanString(raw.updatedBy, 200)
        };
        cacheRemoteAllowlist(remoteAllowlist);
      }
    } catch (error) {
      // تعذّرت قراءة Firestore: يكمل الفحص بالقائمة الثابتة من الإعدادات والقائمة المحلية المخزّنة.
    }
  }

  const allowlist = getAdminAllowlistDetails();
  const source = resolveAllowlistAdminSource(activeProfile, allowlist);
  const session = {
    isAdmin: source !== "none",
    source,
    collection: "admins",
    collectionChecked: false
  };
  if (session.isAdmin && remoteAllowlist) session.allowlist = remoteAllowlist;
  return session;
}

async function saveRemoteSiteSetting(profile, kind, payload) {
  const { db, sdk } = await getAdminFirestore();
  const updatedAt = typeof sdk.serverTimestamp === "function" ? sdk.serverTimestamp() : new Date().toISOString();
  await sdk.setDoc(sdk.doc(db, "siteSettings", kind), {
    ...payload,
    updatedAt,
    updatedBy: profile.uid || profile.email || ""
  });
}

export async function fetchOwnSubscription(profile) {
  if (!profile || profile.isAnonymous) return findSubscriptionForProfile(profile);
  try {
    const { db, sdk } = await getAdminFirestore();
    const uid = cleanString(profile.uid, 128);
    const email = normalizeAdminEmail(profile.email || "");
    const candidates = [];
    if (uid) candidates.push(["subscriptions", uid]);
    if (email) candidates.push(["subscriptions", `email:${email}`]);
    for (const path of candidates) {
      const snapshot = await sdk.getDoc(sdk.doc(db, ...path));
      if (snapshot.exists()) return normalizeSubscriptionRecord({ id: snapshot.id, ...snapshot.data() });
    }
    return null;
  } catch (error) {
    return findSubscriptionForProfile(profile);
  }
}

export async function loadRemoteAdminSettings() {
  const { db, sdk } = await getAdminFirestore();
  const [contentSnap, sectionsSnap, ramadanSnap] = await Promise.all([
    sdk.getDoc(sdk.doc(db, "siteSettings", "content")),
    sdk.getDoc(sdk.doc(db, "siteSettings", "sections")),
    sdk.getDoc(sdk.doc(db, "siteSettings", "ramadan"))
  ]);
  return {
    content: contentSnap.exists() ? normalizeContentOverlay(contentSnap.data()) : null,
    sections: sectionsSnap.exists() ? normalizeSectionsConfig(sectionsSnap.data()) : null,
    ramadan: ramadanSnap.exists() ? normalizeRamadanSetting(ramadanSnap.data()) : null
  };
}

export async function pushRemoteRamadanEpisodes(profile, episodes) {
  assertAdmin(profile);
  const normalized = normalizeRamadanEpisodes(episodes);
  await saveRemoteSiteSetting(profile, "ramadan", { episodes: normalized });
  return normalized;
}

export async function pushRemoteAdminContent(profile, overlay) {
  assertAdmin(profile);
  const normalized = normalizeContentOverlay(overlay);
  await saveRemoteSiteSetting(profile, "content", normalized);
  return normalized;
}

export async function pushRemoteAdminSections(profile, config) {
  assertAdmin(profile);
  const normalized = normalizeSectionsConfig(config);
  await saveRemoteSiteSetting(profile, "sections", normalized);
  return normalized;
}

export async function pushRemoteAllowlist(profile, allowlist) {
  assertAdmin(profile);
  const emails = [...new Set(splitAdminList(allowlist?.emails).filter((email) => ADMIN_EMAIL_PATTERN.test(normalizeAdminEmail(email))).map(normalizeAdminEmail))];
  const uids = [...new Set(splitAdminList(allowlist?.uids).filter((uid) => ADMIN_UID_PATTERN.test(normalizeAdminUid(uid))).map(normalizeAdminUid))];
  const updatedAtIso = new Date().toISOString();
  const updatedBy = profile.email || profile.uid || "";
  const { db, sdk } = await getAdminFirestore();
  const updatedAt = typeof sdk.serverTimestamp === "function" ? sdk.serverTimestamp() : updatedAtIso;
  await sdk.setDoc(sdk.doc(db, "adminConfig", "allowlist"), {
    emails,
    uids,
    updatedAt,
    updatedBy,
    updatedByUid: profile.uid || ""
  });
  return writeStoredAdminAllowlist({
    emails,
    uids,
    updatedAt: updatedAtIso,
    updatedBy
  });
}

export function cacheRemoteAllowlist(allowlist) {
  if (!allowlist || typeof allowlist !== "object") return readStoredAdminAllowlist();
  return writeStoredAdminAllowlist({
    emails: allowlist.emails,
    uids: allowlist.uids,
    updatedAt: allowlist.updatedAt || null,
    updatedBy: allowlist.updatedBy || ""
  });
}

export async function fetchRemoteSubscriptions(profile) {
  assertAdmin(profile);
  const { db, sdk } = await getAdminFirestore();
  const snapshot = await sdk.getDocs(sdk.collection(db, "subscriptions"));
  return snapshot.docs
    .map((docItem) => normalizeSubscriptionRecord({ id: docItem.id, ...docItem.data() }))
    .filter(Boolean)
    .sort((first, second) => String(second.updatedAt).localeCompare(String(first.updatedAt)));
}

async function resolveSubscriptionOwner(db, sdk, identifier) {
  if (identifier.includes("@")) {
    try {
      const directory = await sdk.getDoc(sdk.doc(db, "userDirectory", identifier));
      if (directory.exists()) {
        const uid = cleanString(directory.data()?.uid, 128);
        if (uid) return { uid, email: identifier };
      }
    } catch (error) {
      // نكمل بالبحث في ملفات المستخدمين.
    }
    try {
      const usersQuery = sdk.query(
        sdk.collection(db, "users"),
        sdk.where("email", "==", identifier),
        sdk.limit(1)
      );
      const matches = await sdk.getDocs(usersQuery);
      const match = matches.docs[0];
      if (match) return { uid: match.id, email: identifier };
    } catch (error) {
      // يبقى المعرّف بريديًا في مستند email:...
    }
    return { uid: "", email: identifier };
  }
  try {
    const userDoc = await sdk.getDoc(sdk.doc(db, "users", identifier));
    if (userDoc.exists()) return { uid: identifier, email: normalizeAdminEmail(userDoc.data()?.email || "") };
  } catch (error) {
    // يبقى المعرّف UID فقط.
  }
  return { uid: identifier, email: "" };
}

export async function pushRemoteSubscription(profile, input) {
  assertAdmin(profile);
  const rawIdentifier = cleanString(input?.identifier, 254);
  const identifier = normalizeSubscriptionIdentifier(rawIdentifier);
  const validIdentifier = identifier.includes("@")
    ? identifier.length <= 254 && ADMIN_EMAIL_PATTERN.test(identifier)
    : ADMIN_UID_PATTERN.test(identifier);
  if (!identifier || !validIdentifier) throw new Error("أدخل بريدًا إلكترونيًا أو معرّف مستخدم صالحًا.");
  const expiresAt = normalizeDateString(input?.expiresAt);
  if (String(input?.expiresAt ?? "").trim() && !expiresAt) throw new Error("تاريخ الانتهاء غير صالح.");
  const { db, sdk } = await getAdminFirestore();
  const { uid, email } = await resolveSubscriptionOwner(db, sdk, identifier);
  const docId = uid || `email:${email}`;
  const updatedAtIso = new Date().toISOString();
  const updatedBy = cleanString(profile.email || profile.uid || "", 200);
  const record = normalizeSubscriptionRecord({
    id: docId,
    identifier: rawIdentifier || identifier,
    email,
    uid,
    plan: input?.plan === "free" ? "free" : "premium",
    status: input?.status === "inactive" ? "inactive" : "active",
    expiresAt,
    note: input?.note,
    updatedAt: updatedAtIso,
    updatedBy
  });
  const updatedAt = typeof sdk.serverTimestamp === "function" ? sdk.serverTimestamp() : updatedAtIso;
  await sdk.setDoc(sdk.doc(db, "subscriptions", docId), {
    identifier: record.identifier,
    email: record.email,
    uid: record.uid,
    plan: record.plan,
    status: record.status,
    expiresAt: record.expiresAt,
    note: record.note,
    updatedAt,
    updatedBy: record.updatedBy
  });
  upsertLocalSubscription(record);
  return record;
}

export async function removeRemoteSubscription(profile, id) {
  assertAdmin(profile);
  const docId = cleanString(id, 160);
  if (!docId || docId.includes("/")) throw new Error("معرّف الاشتراك غير صالح.");
  const { db, sdk } = await getAdminFirestore();
  await sdk.deleteDoc(sdk.doc(db, "subscriptions", docId));
  removeLocalSubscription(docId);
}
