const admin = require("firebase-admin");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { createStudyTutorFunctions } = require("./study-tutor");

admin.initializeApp();

const firestore = admin.firestore();
const userProfiles = firestore.collection("users");
const bannedUsers = firestore.collection("bannedUsers");
const geminiApiKey = defineSecret("GEMINI_API_KEY");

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

async function requireAdmin(request) {
  await requireSignedIn(request);
  if (request.auth.token.admin !== true) {
    throw new HttpsError("permission-denied", "هذه العملية متاحة للأدمن فقط.");
  }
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
  const result = await admin.auth().listUsers(50, pageToken);
  const banSnapshots = result.users.length
    ? await firestore.getAll(...result.users.map((user) => bannedUsers.doc(user.uid)))
    : [];
  const users = result.users.map((user, index) => ({
    uid: user.uid,
    email: user.email || "",
    displayName: user.displayName || "",
    isAdmin: user.customClaims?.admin === true,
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
