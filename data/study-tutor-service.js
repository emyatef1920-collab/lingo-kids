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

async function callTutorFunction(name, data) {
  const { app, sdk } = await getFirebaseModule("firebase-functions");
  const functions = sdk.getFunctions(app, "us-central1");
  const callable = sdk.httpsCallable(functions, name);
  const result = await callable(data);
  return result.data;
}

export async function askStudyTutor(profile, data) {
  await getTutorContext(profile);
  return callTutorFunction("studyTutorTurn", data);
}

export async function createStudyTutorLiveToken(profile, data) {
  await getTutorContext(profile);
  return callTutorFunction("createStudyTutorLiveToken", data);
}

export async function saveStudyTutorLiveTurn(profile, data) {
  await getTutorContext(profile);
  return callTutorFunction("saveStudyTutorLiveTurn", data);
}

export async function deleteStudyTutorSession(profile, sessionId) {
  await getTutorContext(profile);
  return callTutorFunction("deleteStudyTutorSession", { sessionId });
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
