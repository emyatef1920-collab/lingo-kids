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

async function callFunction(name, data) {
  const { app, sdk } = await getFirebaseModule("firebase-functions");
  const functions = sdk.getFunctions(app, "us-central1");
  const callable = sdk.httpsCallable(functions, name);
  const result = await callable(data);
  return result.data;
}

export async function syncChatProfile(profile) {
  const { db, firestore } = await getChatContext(profile);
  const userRef = firestore.doc(db, "users", profile.uid);
  await firestore.setDoc(userRef, {
    displayName: profile.name || profile.email || "متعلّم",
    photoUrl: profile.photoUrl || "",
    updatedAt: firestore.serverTimestamp()
  }, { merge: true });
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
  await getChatContext(profile);
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("أدخلي بريدًا إلكترونيًا صالحًا للبحث.");
  }
  return callFunction("findUserByEmail", { email: normalizedEmail });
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

export async function listAdminUsers(profile, pageToken) {
  if (!profile?.isAdmin) throw new Error("هذه العملية متاحة للأدمن فقط.");
  return callFunction("adminListUsers", { pageToken: pageToken || null });
}

export async function setAdminUserBan(profile, uid, banned) {
  if (!profile?.isAdmin) throw new Error("هذه العملية متاحة للأدمن فقط.");
  return callFunction("adminSetUserBan", { uid, banned: Boolean(banned) });
}

export async function deleteAdminUser(profile, uid) {
  if (!profile?.isAdmin) throw new Error("هذه العملية متاحة للأدمن فقط.");
  return callFunction("adminDeleteUser", { uid });
}
