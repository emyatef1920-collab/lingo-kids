import { getFirebaseModule } from "../auth/firebase-app.js";

async function getTutorContext(profile) {
  const [{ app, sdk: firestore }, { sdk: authSdk }] = await Promise.all([
    getFirebaseModule("firebase-firestore"),
    getFirebaseModule("firebase-auth")
  ]);
  const user = authSdk.getAuth(app).currentUser;
  if (!user || !profile?.uid || user.uid !== profile.uid) {
    throw new Error("انتهت جلسة الدخول. سجّل الدخول مجددًا لاستخدام مدرس المذاكرة.");
  }
  return { database: firestore.getFirestore(app), firestore };
}

function tutorCloudUnavailable() {
  const error = new Error("مدرس المذاكرة الذكي غير متاح حاليًا لأن الخادم السحابي غير مفعّل على الخطة المجانية.");
  error.code = "unavailable";
  return error;
}

export async function askStudyTutor(profile, data) {
  await getTutorContext(profile);
  throw tutorCloudUnavailable();
}

export async function createStudyTutorLiveToken(profile, data) {
  await getTutorContext(profile);
  throw tutorCloudUnavailable();
}

export async function saveStudyTutorLiveTurn(profile, data) {
  await getTutorContext(profile);
  throw tutorCloudUnavailable();
}

export async function deleteStudyTutorSession(profile, sessionId) {
  const { database, firestore } = await getTutorContext(profile);
  const safeSessionId = String(sessionId || "").trim();
  if (!/^[A-Za-z0-9_-]{10,80}$/.test(safeSessionId)) throw new Error("معرّف جلسة المدرس غير صالح.");
  const turnsSnap = await firestore.getDocs(firestore.collection(
    database, "tutorTranscripts", profile.uid, "sessions", safeSessionId, "turns"
  ));
  const batch = firestore.writeBatch(database);
  turnsSnap.docs.forEach((docItem) => batch.delete(docItem.ref));
  const sessionRef = firestore.doc(database, "tutorTranscripts", profile.uid, "sessions", safeSessionId);
  const sessionSnap = await firestore.getDoc(sessionRef);
  if (sessionSnap.exists()) batch.delete(sessionRef);
  await batch.commit();
  return { sessionId: safeSessionId, deleted: true };
}

export async function loadStudyTutorTurns(profile, sessionId) {
  const { database, firestore } = await getTutorContext(profile);
  const turns = await firestore.getDocs(firestore.query(
    firestore.collection(database, "tutorTranscripts", profile.uid, "sessions", sessionId, "turns"),
    firestore.orderBy("createdAt", "asc"),
    firestore.limit(100)
  ));
  return turns.docs.map((document) => ({ id: document.id, ...document.data() }));
}
