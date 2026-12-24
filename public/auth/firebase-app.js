import { firebaseConfig } from "./firebase-config.js";

const firebaseVersion = "10.14.1";
const supportedModules = new Set([
  "firebase-auth",
  "firebase-firestore",
  "firebase-storage",
  "firebase-functions"
]);
let firebaseAppPromise;
const modulePromises = new Map();

export async function getFirebaseApp() {
  if (!firebaseAppPromise) {
    firebaseAppPromise = import(`https://www.gstatic.com/firebasejs/${firebaseVersion}/firebase-app.js`)
      .then((sdk) => sdk.getApps().length ? sdk.getApp() : sdk.initializeApp(firebaseConfig));
  }
  return firebaseAppPromise;
}

export async function getFirebaseModule(moduleName) {
  if (!supportedModules.has(moduleName)) {
    throw new Error(`وحدة Firebase غير مدعومة: ${moduleName}`);
  }
  if (!modulePromises.has(moduleName)) {
    modulePromises.set(moduleName, Promise.all([
      getFirebaseApp(),
      import(`https://www.gstatic.com/firebasejs/${firebaseVersion}/${moduleName}.js`)
    ]).then(([app, sdk]) => ({ app, sdk })));
  }
  return modulePromises.get(moduleName);
}
