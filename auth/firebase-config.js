export const firebaseConfig = {
  apiKey: "AIzaSyCkp8pzavqFHCL3CsMiF99_oF7T0X4XnK0",
  authDomain: "lingo-kids-e4c07.firebaseapp.com",
  projectId: "lingo-kids-e4c07",
  storageBucket: "lingo-kids-e4c07.firebasestorage.app",
  messagingSenderId: "499672788671",
  appId: "1:499672788671:web:a975480b0ff4a809e3600a",
  measurementId: "G-E7P4QTJ4TK"
};

export function hasFirebaseConfig() {
  return Object.values(firebaseConfig).every((value) => value.trim().length > 0);
}
