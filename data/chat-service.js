import { getFirebaseModule } from "../auth/firebase-app.js";

async function getChatContext(profile) {
  const [{ app, sdk: firestore }, { sdk: authSdk }] = await Promise.all([
    getFirebaseModule("firebase-firestore"),
    getFirebaseModule("firebase-auth")
  ]);
  const auth = authSdk.getAuth(app);
  const user = auth.currentUser;
  if (!user || user.isAnonymous || user.uid !== profile?.uid) {
    throw new Error("سجّلي الدخول بحساب موثّق لاستخدام المحادثات.");
  }
  return { db: firestore.getFirestore(app), firestore, user };
}

function validateMessageText(text) {
  const value = String(text || "").trim();
  if (!value) throw new Error("اكتبي رسالة قبل الإرسال.");
  if (value.length > 2000) throw new Error("الحد الأقصى للرسالة 2000 حرف.");
  return value;
}

function makeFriendshipId(firstUid, secondUid) {
  return [firstUid, secondUid].sort().join("__");
}

function normalizeChatEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeDisplayName(profile) {
  const value = String(profile?.name || profile?.email || "متعلّم").trim();
  return value.slice(0, 100) || "متعلّم";
}

export async function syncChatProfile(profile) {
  const { db, firestore } = await getChatContext(profile);
  const displayName = normalizeDisplayName(profile);
  const email = normalizeChatEmail(profile.email || "");
  const payload = {
    displayName,
    photoUrl: profile.photoUrl || "",
    updatedAt: firestore.serverTimestamp()
  };
  if (email) payload.email = email;
  await firestore.setDoc(firestore.doc(db, "users", profile.uid), payload, { merge: true });
  if (email) {
    await firestore.setDoc(firestore.doc(db, "userDirectory", email), {
      uid: profile.uid,
      displayName,
      updatedAt: firestore.serverTimestamp()
    }, { merge: true });
  }
}

export async function getPublicUserProfile(profile, uid) {
  const { db, firestore } = await getChatContext(profile);
  const snapshot = await firestore.getDoc(firestore.doc(db, "users", uid));
  return snapshot.exists() ? { uid: snapshot.id, ...snapshot.data() } : null;
}

export async function subscribePublicMessages(profile, onMessages, onError) {
  const { db, firestore } = await getChatContext(profile);
  const messagesQuery = firestore.query(
    firestore.collection(db, "publicMessages"),
    firestore.orderBy("sentAt", "desc"),
    firestore.limit(100)
  );
  return firestore.onSnapshot(messagesQuery, (snapshot) => {
    onMessages(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })).reverse());
  }, onError);
}

export async function sendPublicMessage(profile, text) {
  const { db, firestore } = await getChatContext(profile);
  await firestore.addDoc(firestore.collection(db, "publicMessages"), {
    senderId: profile.uid,
    senderName: profile.name || profile.email || "متعلّم",
    senderPhotoUrl: profile.photoUrl || "",
    text: validateMessageText(text),
    sentAt: firestore.serverTimestamp()
  });
}

export async function findUserByEmail(profile, email) {
  const { db, firestore } = await getChatContext(profile);
  const normalizedEmail = normalizeChatEmail(email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) {
    throw new Error("أدخلي بريدًا إلكترونيًا صالحًا للبحث.");
  }
  const directorySnap = await firestore.getDoc(firestore.doc(db, "userDirectory", normalizedEmail));
  if (!directorySnap.exists()) throw new Error("لم يُعثر على حساب بهذا البريد الإلكتروني.");
  const targetUid = String(directorySnap.data()?.uid || "");
  if (!targetUid || targetUid === profile.uid) throw new Error("لم يُعثر على حساب متاح بهذا البريد.");
  const banSnap = await firestore.getDoc(firestore.doc(db, "bannedUsers", targetUid));
  if (banSnap.exists()) throw new Error("لم يُعثر على حساب متاح بهذا البريد.");
  const userSnap = await firestore.getDoc(firestore.doc(db, "users", targetUid));
  if (!userSnap.exists()) throw new Error("لم يُعثر على حساب متاح بهذا البريد.");
  return {
    uid: targetUid,
    displayName: userSnap.data()?.displayName || directorySnap.data()?.displayName || normalizedEmail
  };
}

export async function sendFriendRequest(profile, targetUid) {
  const { db, firestore } = await getChatContext(profile);
  if (!targetUid || targetUid === profile.uid) throw new Error("لا يمكنك إرسال طلب صداقة إلى حسابك.");
  const friendshipId = makeFriendshipId(profile.uid, targetUid);
  const friendshipRef = firestore.doc(db, "friendships", friendshipId);
  const existing = await firestore.getDoc(friendshipRef);
  if (existing.exists()) throw new Error("يوجد طلب أو محادثة بينكما بالفعل.");
  await firestore.setDoc(friendshipRef, {
    members: [profile.uid, targetUid].sort(),
    requesterId: profile.uid,
    recipientId: targetUid,
    status: "pending",
    createdAt: firestore.serverTimestamp()
  });
}

export async function subscribeFriendships(profile, onFriendships, onError) {
  const { db, firestore } = await getChatContext(profile);
  const friendshipsQuery = firestore.query(
    firestore.collection(db, "friendships"),
    firestore.where("members", "array-contains", profile.uid)
  );
  return firestore.onSnapshot(friendshipsQuery, (snapshot) => {
    onFriendships(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
  }, onError);
}

export async function respondToFriendRequest(profile, friendshipId, status) {
  if (!["accepted", "rejected"].includes(status)) throw new Error("حالة الطلب غير صالحة.");
  const { db, firestore } = await getChatContext(profile);
  await firestore.updateDoc(firestore.doc(db, "friendships", friendshipId), { status });
}

export async function subscribeDirectMessages(profile, friendshipId, onMessages, onError) {
  const { db, firestore } = await getChatContext(profile);
  const messagesQuery = firestore.query(
    firestore.collection(db, "friendships", friendshipId, "messages"),
    firestore.orderBy("sentAt", "asc"),
    firestore.limit(100)
  );
  return firestore.onSnapshot(messagesQuery, (snapshot) => {
    onMessages(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
  }, onError);
}

export async function sendDirectMessage(profile, friendshipId, text) {
  const { db, firestore } = await getChatContext(profile);
  await firestore.addDoc(firestore.collection(db, "friendships", friendshipId, "messages"), {
    senderId: profile.uid,
    senderName: profile.name || profile.email || "متعلّم",
    senderPhotoUrl: profile.photoUrl || "",
    text: validateMessageText(text),
    sentAt: firestore.serverTimestamp()
  });
}

export async function subscribeBlockedUsers(profile, onBlockedUsers, onError) {
  const { db, firestore } = await getChatContext(profile);
  const blockedQuery = firestore.collection(db, "users", profile.uid, "blocked");
  return firestore.onSnapshot(blockedQuery, (snapshot) => {
    onBlockedUsers(snapshot.docs.map((item) => ({ uid: item.id, ...item.data() })));
  }, onError);
}

export async function blockUser(profile, targetUid) {
  const { db, firestore } = await getChatContext(profile);
  if (!targetUid || targetUid === profile.uid) throw new Error("لا يمكنك حظر حسابك.");
  await firestore.setDoc(firestore.doc(db, "users", profile.uid, "blocked", targetUid), {
    createdAt: firestore.serverTimestamp()
  });
}

export async function unblockUser(profile, targetUid) {
  const { db, firestore } = await getChatContext(profile);
  await firestore.deleteDoc(firestore.doc(db, "users", profile.uid, "blocked", targetUid));
}

function normalizeAdminFlag(value) {
  if (value === true || value === "true" || value === 1 || value === "1") return true;
  if (value === false || value === "false" || value === 0 || value === "0") return false;
  return null;
}

function adminRecordEnabled(data) {
  if (!data || typeof data !== "object") return false;
  if (normalizeAdminFlag(data.disabled ?? data.isDisabled) === true || data.banned === true) return false;
  if (normalizeAdminFlag(data.active ?? data.isActive ?? data.enabled) === false) return false;
  const explicitFlag = normalizeAdminFlag(data.isAdmin ?? data.is_admin);
  if (explicitFlag !== null) return explicitFlag;
  const role = String(data.role || "").trim().toLowerCase();
  return ["admin", "superadmin", "super_admin", "owner"].includes(role);
}

async function getAdminChatContext(profile) {
  if (!profile?.isAdmin) throw new Error("هذه العملية متاحة للأدمن فقط.");
  return getChatContext(profile);
}

export async function listAdminUsers(profile, pageToken) {
  const { db, firestore } = await getAdminChatContext(profile);
  const [usersSnap, bansSnap, adminsSnap, allowSnap] = await Promise.all([
    firestore.getDocs(firestore.query(firestore.collection(db, "users"), firestore.limit(100))),
    firestore.getDocs(firestore.collection(db, "bannedUsers")),
    firestore.getDocs(firestore.collection(db, "admins")),
    firestore.getDoc(firestore.doc(db, "adminConfig", "allowlist"))
  ]);
  const adminEmails = new Set();
  const adminUids = new Set();
  adminsSnap.docs.forEach((docItem) => {
    const data = docItem.data() || {};
    if (!adminRecordEnabled(data)) return;
    const email = normalizeChatEmail(data.email || (docItem.id.includes("@") ? docItem.id : ""));
    if (email) adminEmails.add(email);
    const uid = String(data.uid || "").trim();
    if (uid) adminUids.add(uid);
  });
  const allowData = allowSnap.exists() ? allowSnap.data() || {} : {};
  const allowEmails = new Set((Array.isArray(allowData.emails) ? allowData.emails : []).map(normalizeChatEmail).filter(Boolean));
  const allowUids = new Set((Array.isArray(allowData.uids) ? allowData.uids : []).map((uid) => String(uid || "").trim()).filter(Boolean));
  const bannedUids = new Set(bansSnap.docs.map((docItem) => docItem.id));
  const users = usersSnap.docs.map((docItem) => {
    const data = docItem.data() || {};
    const email = normalizeChatEmail(data.email || "");
    return {
      uid: docItem.id,
      email: data.email || "",
      displayName: data.displayName || "",
      isAdmin: allowUids.has(docItem.id)
        || adminUids.has(docItem.id)
        || Boolean(email && (email === "emyatef208523@gmail.com" || allowEmails.has(email) || adminEmails.has(email))),
      disabled: false,
      banned: bannedUids.has(docItem.id)
    };
  }).sort((first, second) => String(first.displayName || first.email || first.uid)
    .localeCompare(String(second.displayName || second.email || second.uid), "ar"));
  return { users, nextPageToken: null };
}

export async function setAdminUserBan(profile, uid, banned) {
  const { db, firestore } = await getAdminChatContext(profile);
  const targetUid = String(uid || "").trim();
  if (!targetUid || targetUid.length > 128 || targetUid === profile.uid) throw new Error("إجراء الحظر غير صالح.");
  const banRef = firestore.doc(db, "bannedUsers", targetUid);
  if (banned) {
    await firestore.setDoc(banRef, {
      uid: targetUid,
      reason: "admin_action",
      createdAt: firestore.serverTimestamp(),
      createdBy: profile.uid
    });
  } else {
    await firestore.deleteDoc(banRef);
  }
  return { uid: targetUid, banned: Boolean(banned) };
}

export async function deleteAdminUser(profile, uid) {
  const { db, firestore } = await getAdminChatContext(profile);
  const targetUid = String(uid || "").trim();
  if (!targetUid || targetUid.length > 128) throw new Error("معرّف المستخدم غير صالح.");
  if (targetUid === profile.uid) throw new Error("لا يمكنك حذف حسابك أثناء الجلسة الحالية.");
  const userSnap = await firestore.getDoc(firestore.doc(db, "users", targetUid));
  const email = normalizeChatEmail(userSnap.data()?.email || "");
  await firestore.setDoc(firestore.doc(db, "bannedUsers", targetUid), {
    uid: targetUid,
    reason: "admin_delete",
    createdAt: firestore.serverTimestamp(),
    createdBy: profile.uid
  });
  while (true) {
    const messagesSnap = await firestore.getDocs(firestore.query(
      firestore.collection(db, "publicMessages"),
      firestore.where("senderId", "==", targetUid),
      firestore.limit(200)
    ));
    if (!messagesSnap.docs.length) break;
    const batch = firestore.writeBatch(db);
    messagesSnap.docs.forEach((docItem) => batch.delete(docItem.ref));
    await batch.commit();
  }
  if (userSnap.exists()) await firestore.deleteDoc(firestore.doc(db, "users", targetUid));
  if (email) {
    const directoryRef = firestore.doc(db, "userDirectory", email);
    const directorySnap = await firestore.getDoc(directoryRef);
    if (directorySnap.exists() && directorySnap.data()?.uid === targetUid) await firestore.deleteDoc(directoryRef);
  }
  return { uid: targetUid, deleted: true };
}
