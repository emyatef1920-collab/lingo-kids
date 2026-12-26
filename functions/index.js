const admin = require("firebase-admin");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { createStudyTutorFunctions } = require("./study-tutor");
const {
  EMAIL_PATTERN,
  UID_PATTERN,
  normalizeEmail,
  normalizeUid,
  splitList,
  parseAllowlistEnv,
  normalizeAllowlist,
  mergeAllowlists,
  isAdminIdentity
} = require("./admin-access");

admin.initializeApp();

const firestore = admin.firestore();
const userProfiles = firestore.collection("users");
const bannedUsers = firestore.collection("bannedUsers");
const adminAllowlistRef = firestore.collection("adminConfig").doc("allowlist");
const subscriptionsCollection = firestore.collection("subscriptions");
const siteSettingsCollection = firestore.collection("siteSettings");
const geminiApiKey = defineSecret("GEMINI_API_KEY");
const ADMIN_UNAUTHORIZED_MESSAGE = "غير مصرح: هذه العملية متاحة للأدمن فقط.";
const MAX_ALLOWLIST_ENTRIES = 100;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

Object.assign(exports, createStudyTutorFunctions({
  admin,
  firestore,
  bannedUsers,
  geminiApiKey
}));

async function requireSignedIn(request) {
  if (!request.auth || request.auth.token.firebase?.sign_in_provider === "anonymous") {
    throw new HttpsError("unauthenticated", "سجّلي الدخول بحساب موثّق أولًا.");
  }
  const ban = await bannedUsers.doc(request.auth.uid).get();
  if (ban.exists) throw new HttpsError("permission-denied", "هذا الحساب محظور.");
}

function timestampToIso(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value.toDate === "function") return value.toDate().toISOString();
  return "";
}

async function readStoredAllowlist() {
  try {
    const snapshot = await adminAllowlistRef.get();
    if (!snapshot.exists) return { emails: [], uids: [], updatedAt: "", updatedBy: "" };
    const data = snapshot.data() || {};
    const normalized = normalizeAllowlist(data);
    return {
      ...normalized,
      updatedAt: timestampToIso(data.updatedAt),
      updatedBy: String(data.updatedBy || "")
    };
  } catch (error) {
    return { emails: [], uids: [], updatedAt: "", updatedBy: "" };
  }
}

async function getEffectiveAllowlist() {
  const stored = await readStoredAllowlist();
  return mergeAllowlists(parseAllowlistEnv(process.env), stored);
}

async function getAdminIdentity(request) {
  const token = request.auth.token;
  const allowlist = await getEffectiveAllowlist();
  return isAdminIdentity({
    uid: request.auth.uid,
    email: token.email,
    emailVerified: token.email_verified === true,
    token,
    allowlist
  });
}

async function requireAdmin(request) {
  await requireSignedIn(request);
  const status = await getAdminIdentity(request);
  if (!status.isAdmin) {
    throw new HttpsError("permission-denied", ADMIN_UNAUTHORIZED_MESSAGE);
  }
  return status;
}

function sanitizeAllowlistInput(data) {
  const emails = [...new Set(splitList(data?.emails).map(normalizeEmail)
    .filter((email) => EMAIL_PATTERN.test(email) && email.length <= 254))];
  const uids = [...new Set(splitList(data?.uids).map(normalizeUid)
    .filter((uid) => UID_PATTERN.test(uid)))];
  if (emails.length > MAX_ALLOWLIST_ENTRIES || uids.length > MAX_ALLOWLIST_ENTRIES) {
    throw new HttpsError("invalid-argument", "الحد الأقصى 100 بريد و100 معرّف في قائمة الأدمن.");
  }
  return { emails, uids };
}

function validateUid(uid) {
  if (typeof uid !== "string" || uid.length < 1 || uid.length > 128) {
    throw new HttpsError("invalid-argument", "معرّف المستخدم غير صالح.");
  }
}

exports.findUserByEmail = onCall({ region: "us-central1" }, async (request) => {
  await requireSignedIn(request);
  const email = String(request.data?.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new HttpsError("invalid-argument", "أدخلي بريدًا إلكترونيًا صالحًا.");
  }
  try {
    const user = await admin.auth().getUserByEmail(email);
    if (user.uid === request.auth.uid || user.disabled) {
      throw new HttpsError("not-found", "لم يُعثر على حساب متاح بهذا البريد.");
    }
    const ban = await bannedUsers.doc(user.uid).get();
    const profile = await userProfiles.doc(user.uid).get();
    if (ban.exists || !profile.exists) {
      throw new HttpsError("not-found", "لم يُعثر على حساب متاح بهذا البريد.");
    }
    return {
      uid: user.uid,
      displayName: profile.get("displayName") || user.displayName || email
    };
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    if (error.code === "auth/user-not-found") {
      throw new HttpsError("not-found", "لم يُعثر على حساب بهذا البريد الإلكتروني.");
    }
    throw new HttpsError("internal", "تعذّر البحث عن الحساب.");
  }
});

exports.adminListUsers = onCall({ region: "us-central1" }, async (request) => {
  await requireAdmin(request);
  const pageToken = request.data?.pageToken || undefined;
  if (pageToken !== undefined && typeof pageToken !== "string") {
    throw new HttpsError("invalid-argument", "رمز الصفحة غير صالح.");
  }
  const allowlist = await getEffectiveAllowlist();
  const result = await admin.auth().listUsers(50, pageToken);
  const banSnapshots = result.users.length
    ? await firestore.getAll(...result.users.map((user) => bannedUsers.doc(user.uid)))
    : [];
  const users = result.users.map((user, index) => ({
    uid: user.uid,
    email: user.email || "",
    displayName: user.displayName || "",
    isAdmin: isAdminIdentity({
      uid: user.uid,
      email: user.email,
      emailVerified: user.emailVerified === true,
      token: { admin: user.customClaims?.admin === true },
      allowlist
    }).isAdmin,
    disabled: user.disabled,
    banned: banSnapshots[index].exists
  }));
  return { users, nextPageToken: result.pageToken || null };
});

exports.adminSetUserBan = onCall({ region: "us-central1" }, async (request) => {
  await requireAdmin(request);
  const { uid, banned } = request.data || {};
  validateUid(uid);
  if (typeof banned !== "boolean" || uid === request.auth.uid) {
    throw new HttpsError("invalid-argument", "إجراء الحظر غير صالح.");
  }
  const banRef = bannedUsers.doc(uid);
  try {
    if (banned) {
      await banRef.set({
        uid,
        reason: "admin_action",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        createdBy: request.auth.uid
      });
      await admin.auth().updateUser(uid, { disabled: true });
      await admin.auth().revokeRefreshTokens(uid);
    } else {
      await admin.auth().updateUser(uid, { disabled: false });
      await banRef.delete();
    }
    return { uid, banned };
  } catch (error) {
    if (error.code === "auth/user-not-found") {
      throw new HttpsError("not-found", "لم يُعثر على المستخدم.");
    }
    throw new HttpsError("internal", `تعذّر ${banned ? "حظر" : "إلغاء حظر"} المستخدم.`);
  }
});

async function deleteMatchingDocuments(query) {
  while (true) {
    const snapshot = await query.limit(400).get();
    if (snapshot.empty) return;
    const batch = firestore.batch();
    snapshot.docs.forEach((document) => batch.delete(document.ref));
    await batch.commit();
  }
}

exports.adminDeleteUser = onCall({ region: "us-central1", timeoutSeconds: 540 }, async (request) => {
  await requireAdmin(request);
  const { uid } = request.data || {};
  validateUid(uid);
  if (uid === request.auth.uid) {
    throw new HttpsError("invalid-argument", "لا يمكنك حذف حسابك أثناء الجلسة الحالية.");
  }

  const banRef = bannedUsers.doc(uid);
  await banRef.set({
    uid,
    reason: "admin_delete",
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    createdBy: request.auth.uid
  });
  await admin.auth().updateUser(uid, { disabled: true });
  await admin.auth().revokeRefreshTokens(uid);

  const friendships = await firestore.collection("friendships")
    .where("members", "array-contains", uid)
    .get();
  for (let index = 0; index < friendships.docs.length; index += 20) {
    await Promise.all(friendships.docs.slice(index, index + 20).map((document) =>
      firestore.recursiveDelete(document.ref)
    ));
  }
  await deleteMatchingDocuments(firestore.collection("publicMessages").where("senderId", "==", uid));
  await firestore.recursiveDelete(userProfiles.doc(uid));
  await firestore.recursiveDelete(firestore.collection("tutorTranscripts").doc(uid));
  await firestore.recursiveDelete(firestore.collection("tutorUsage").doc(uid));
  await admin.storage().bucket().deleteFiles({ prefix: `profile-photos/${uid}/` });
  await admin.auth().deleteUser(uid);
  await banRef.delete();
  return { uid, deleted: true };
});

function subscriptionToClient(id, data) {
  return {
    id,
    identifier: data.identifier || "",
    email: data.email || "",
    uid: data.uid || "",
    plan: data.plan === "free" ? "free" : "premium",
    status: data.status === "inactive" ? "inactive" : "active",
    expiresAt: data.expiresAt || "",
    note: data.note || "",
    updatedAt: timestampToIso(data.updatedAt) || new Date().toISOString(),
    updatedBy: data.updatedBy || ""
  };
}

exports.getAdminSession = onCall({ region: "us-central1" }, async (request) => {
  await requireSignedIn(request);
  const status = await getAdminIdentity(request);
  const response = { isAdmin: status.isAdmin, source: status.source };
  if (status.isAdmin) {
    const stored = await readStoredAllowlist();
    response.allowlist = {
      emails: stored.emails,
      uids: stored.uids,
      updatedAt: stored.updatedAt,
      updatedBy: stored.updatedBy
    };
  }
  return response;
});

exports.getMySubscription = onCall({ region: "us-central1" }, async (request) => {
  await requireSignedIn(request);
  const uid = request.auth.uid;
  const email = normalizeEmail(request.auth.token.email);
  let snapshot = await subscriptionsCollection.doc(uid).get();
  if (!snapshot.exists && email) {
    const byEmail = await subscriptionsCollection.where("email", "==", email).limit(1).get();
    if (!byEmail.empty) snapshot = byEmail.docs[0];
  }
  if (!snapshot.exists && email) {
    snapshot = await subscriptionsCollection.doc(`email:${email}`).get();
  }
  return { subscription: snapshot.exists ? subscriptionToClient(snapshot.id, snapshot.data() || {}) : null };
});

exports.adminUpdateAllowlist = onCall({ region: "us-central1" }, async (request) => {
  await requireAdmin(request);
  const { emails, uids } = sanitizeAllowlistInput(request.data);
  const updatedBy = String(request.data?.updatedBy || request.auth.token.email || request.auth.uid).slice(0, 200);
  await adminAllowlistRef.set({
    emails,
    uids,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedBy,
    updatedByUid: request.auth.uid
  }, { merge: false });
  return { emails, uids, updatedAt: new Date().toISOString(), updatedBy };
});

exports.adminListSubscriptions = onCall({ region: "us-central1" }, async (request) => {
  await requireAdmin(request);
  const snapshot = await subscriptionsCollection.orderBy("updatedAt", "desc").limit(200).get();
  return {
    subscriptions: snapshot.docs.map((document) => subscriptionToClient(document.id, document.data() || {}))
  };
});

exports.adminSetSubscription = onCall({ region: "us-central1" }, async (request) => {
  await requireAdmin(request);
  const data = request.data || {};
  const rawIdentifier = String(data.identifier || "").trim();
  const isEmail = rawIdentifier.includes("@");
  const emailKey = isEmail ? normalizeEmail(rawIdentifier) : "";
  const uidKey = isEmail ? "" : normalizeUid(rawIdentifier);
  if (isEmail ? (!EMAIL_PATTERN.test(emailKey) || emailKey.length > 254) : !UID_PATTERN.test(uidKey)) {
    throw new HttpsError("invalid-argument", "أدخل بريدًا إلكترونيًا أو معرّف مستخدم صالحًا.");
  }
  const plan = data.plan === "free" ? "free" : "premium";
  const status = data.status === "inactive" ? "inactive" : "active";
  const expiresAt = String(data.expiresAt || "").trim();
  if (expiresAt && !DATE_PATTERN.test(expiresAt)) {
    throw new HttpsError("invalid-argument", "تاريخ الانتهاء غير صالح.");
  }
  const note = String(data.note || "").trim().slice(0, 500);
  let uid = uidKey;
  let email = emailKey;
  try {
    if (isEmail) {
      const user = await admin.auth().getUserByEmail(emailKey);
      uid = user.uid;
      email = normalizeEmail(user.email || emailKey);
    } else {
      const user = await admin.auth().getUser(uidKey);
      email = normalizeEmail(user.email || "");
    }
  } catch (error) {
    if (error.code !== "auth/user-not-found") {
      throw new HttpsError("internal", "تعذّر التحقق من الحساب المطلوب.");
    }
  }
  const docId = uid || `email:${email}`;
  const updatedBy = String(request.auth.token.email || request.auth.uid).slice(0, 200);
  const record = {
    identifier: rawIdentifier,
    email,
    uid,
    plan,
    status,
    expiresAt,
    note,
    updatedAt: new Date().toISOString(),
    updatedBy
  };
  await subscriptionsCollection.doc(docId).set({
    ...record,
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  }, { merge: false });
  return { subscription: { id: docId, ...record } };
});

exports.adminDeleteSubscription = onCall({ region: "us-central1" }, async (request) => {
  await requireAdmin(request);
  const id = String(request.data?.id || "").trim();
  if (!id || id.length > 160 || id.includes("/")) {
    throw new HttpsError("invalid-argument", "معرّف الاشتراك غير صالح.");
  }
  await subscriptionsCollection.doc(id).delete();
  return { id, deleted: true };
});

exports.adminSaveSiteSetting = onCall({ region: "us-central1" }, async (request) => {
  await requireAdmin(request);
  const kind = request.data?.kind;
  if (kind !== "content" && kind !== "sections" && kind !== "ramadan") {
    throw new HttpsError("invalid-argument", "نوع الإعداد غير صالح.");
  }
  const payload = request.data?.data;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new HttpsError("invalid-argument", "بيانات الإعداد غير صالحة.");
  }
  let serialized = "";
  try {
    serialized = JSON.stringify(payload);
  } catch (error) {
    throw new HttpsError("invalid-argument", "بيانات الإعداد غير قابلة للحفظ.");
  }
  if (serialized.length > 512 * 1024) {
    throw new HttpsError("invalid-argument", "حجم الإعدادات يتجاوز الحد المسموح (512 كيلوبايت).");
  }
  await siteSettingsCollection.doc(kind).set({
    ...payload,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedBy: request.auth.uid
  }, { merge: false });
  return { kind, saved: true };
});
