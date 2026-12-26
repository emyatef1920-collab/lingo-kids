import { getFirebaseModule } from "./firebase-app.js";
import { firebaseConfig } from "./firebase-config.js";
import { withAdminStatus } from "../admin/admin-config.js";

const DEFAULT_PROFILE_PHOTO_URL = "avatar.svg";

let firebaseAuthPromise;
let phoneRecaptchaVerifier;
let phoneConfirmationResult;

async function getFirebaseAuth() {
  if (!firebaseAuthPromise) {
    firebaseAuthPromise = getFirebaseModule("firebase-auth")
      .then(({ app, sdk }) => ({ auth: sdk.getAuth(app), sdk }));
  }
  return firebaseAuthPromise;
}

async function toProfile(user, { forceRefresh = false } = {}) {
  if (!user) return null;
  const token = await user.getIdTokenResult(forceRefresh);
  const claimAdmin = token.claims.admin === true;
  const emailVerified = token.claims.email_verified === true || Boolean(user.emailVerified);
  return withAdminStatus(Object.freeze({
    uid: user.uid,
    name: user.displayName || user.email || "متعلّم",
    email: user.email || "",
    emailVerified,
    photoUrl: user.photoURL || "",
    phoneNumber: user.phoneNumber || "",
    providerId: user.isAnonymous ? "anonymous" : user.providerData[0]?.providerId || "",
    isAnonymous: Boolean(user.isAnonymous),
    claimAdmin,
    serverAdmin: false,
    isAdmin: claimAdmin,
    createdAt: user.metadata.creationTime || null,
    lastSignInAt: user.metadata.lastSignInTime || null
  }));
}

export async function refreshCurrentProfile(forceRefresh = true) {
  const { auth } = await getFirebaseAuth();
  const user = auth.currentUser;
  if (!user) return null;
  if (forceRefresh) {
    try {
      await user.reload();
    } catch (error) {
      // نكمل بالتوكن الحالي إذا تعذّر تحديث بيانات المستخدم.
    }
  }
  return toProfile(user, { forceRefresh });
}

export async function observeAuthState(onProfileChange, onError) {
  const { auth, sdk } = await getFirebaseAuth();
  return sdk.onAuthStateChanged(auth, (user) => {
    if (!user) {
      onProfileChange(null);
      return;
    }
    void toProfile(user)
      .then((profile) => {
        if (auth.currentUser?.uid === user.uid) onProfileChange(profile);
      })
      .catch(onError);
  }, onError);
}

export async function signInWithGoogle() {
  const { auth, sdk } = await getFirebaseAuth();
  const provider = new sdk.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return sdk.signInWithPopup(auth, provider);
}

export async function signInWithEmailPassword(email, password) {
  const { auth, sdk } = await getFirebaseAuth();
  return sdk.signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function createEmailAccount(email, password) {
  const { auth, sdk } = await getFirebaseAuth();
  return sdk.createUserWithEmailAndPassword(auth, email.trim(), password);
}

export async function signInAnonymously() {
  const { auth, sdk } = await getFirebaseAuth();
  return sdk.signInAnonymously(auth);
}

export async function sendPhoneVerification(phoneNumber, recaptchaContainer, onExpired) {
  const { auth, sdk } = await getFirebaseAuth();
  clearPhoneVerification();

  const container = typeof recaptchaContainer === "string"
    ? document.getElementById(recaptchaContainer)
    : recaptchaContainer;
  if (!container) {
    throw new Error("تعذّر العثور على مساحة reCAPTCHA للتحقق من رقم الهاتف.");
  }

  phoneRecaptchaVerifier = new sdk.RecaptchaVerifier(auth, container, {
    size: "normal",
    "expired-callback": () => {
      phoneConfirmationResult = null;
      if (onExpired) onExpired();
    }
  });

  try {
    await phoneRecaptchaVerifier.render();
    phoneConfirmationResult = await sdk.signInWithPhoneNumber(
      auth,
      phoneNumber.trim(),
      phoneRecaptchaVerifier
    );
  } catch (error) {
    clearPhoneVerification();
    throw error;
  }
}

export async function confirmPhoneVerification(code) {
  if (!phoneConfirmationResult) {
    throw new Error("اطلبي رمز تحقق جديدًا قبل إدخال الرمز.");
  }
  const result = await phoneConfirmationResult.confirm(code.trim());
  clearPhoneVerification();
  return toProfile(result.user);
}

export function clearPhoneVerification() {
  phoneConfirmationResult = null;
  if (phoneRecaptchaVerifier) {
    phoneRecaptchaVerifier.clear();
    phoneRecaptchaVerifier = null;
  }
}

export async function signOut() {
  clearPhoneVerification();
  const { auth, sdk } = await getFirebaseAuth();
  return sdk.signOut(auth);
}

export async function updateUserProfile(profileUpdates) {
  const { auth, sdk } = await getFirebaseAuth();
  if (!auth.currentUser) {
    throw new Error("لا يوجد مستخدم مسجّل الدخول لتحديث بياناته.");
  }
  await sdk.updateProfile(auth.currentUser, profileUpdates);
  return toProfile(auth.currentUser);
}

export async function updateUserPassword(currentPassword, newPassword) {
  const { auth, sdk } = await getFirebaseAuth();
  const user = auth.currentUser;
  if (!user?.email || !user.providerData.some(({ providerId }) => providerId === "password")) {
    throw new Error("تغيير كلمة المرور متاح للحسابات المسجلة بالبريد وكلمة المرور فقط.");
  }
  const credential = sdk.EmailAuthProvider.credential(user.email, currentPassword);
  await sdk.reauthenticateWithCredential(user, credential);
  await sdk.updatePassword(user, newPassword);
}

export async function uploadProfilePhoto(file) {
  const { auth } = await getFirebaseAuth();
  const user = auth.currentUser;
  if (!user) throw new Error("سجّلي الدخول قبل تغيير صورة الملف الشخصي.");
  if (!(file instanceof File) || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("اختاري صورة بصيغة JPG أو PNG أو WebP.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("حجم الصورة يجب ألا يتجاوز 5 ميغابايت.");
  }

  const profileBeforeUpload = await toProfile(user);
  let app;
  let storage;
  let bucket = firebaseConfig.storageBucket || "";
  try {
    const storageModule = await getFirebaseModule("firebase-storage");
    app = storageModule.app;
    const storageSdk = storageModule.sdk;
    storage = storageSdk.getStorage(app);
    bucket = storage?.app?.options?.storageBucket || app?.options?.storageBucket || bucket;
    const extension = file.type.split("/")[1];
    const photoRef = storageSdk.ref(storage, `profile-photos/${user.uid}/${Date.now()}.${extension}`);
    await storageSdk.uploadBytes(photoRef, file, {
      contentType: file.type,
      cacheControl: "public,max-age=3600"
    });
    const photoUrl = await storageSdk.getDownloadURL(photoRef);
    const { sdk: authSdk } = await getFirebaseModule("firebase-auth");
    await authSdk.updateProfile(user, { photoURL: photoUrl });
    return toProfile(user);
  } catch (error) {
    const errorCode = error?.code ?? "غير متاح";
    const serverResponse = error?.serverResponse ?? "غير متاح";
    const usedBucket = bucket || "غير متاح";
    console.error(
      `[نبض] فشل رفع/تحديث صورة الملف الشخصي في Firebase Storage — error.code: ${errorCode} — error.serverResponse: ${serverResponse} — bucket: ${usedBucket}`,
      { code: errorCode, serverResponse, bucket: usedBucket },
      error
    );
    return withAdminStatus(Object.freeze({
      ...profileBeforeUpload,
      photoUrl: DEFAULT_PROFILE_PHOTO_URL,
      photoUploadFallback: true,
      photoUploadErrorCode: error?.code || ""
    }));
  }
}
