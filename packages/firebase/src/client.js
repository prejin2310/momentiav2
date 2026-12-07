import { getFirebaseClientApp } from "./initialize-client.js";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
export { getFirebaseClientApp } from "./initialize-client.js";
/** Compatibility browser adapter. Authentication does not persist Firestore profiles. */
export function createFirebaseClient(config) {
  const auth = getAuth(getFirebaseClientApp(config));
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const publicUser = (user) =>
    user
      ? {
          uid: user.uid,
          displayName: user.displayName ?? "",
          email: user.email ?? "",
          photoURL: user.photoURL ?? null,
        }
      : null;
  return {
    observeUser: (callback, onError) =>
      onAuthStateChanged(auth, (user) => callback(publicUser(user)), onError),
    signInGoogle: () =>
      signInWithPopup(auth, provider).then((result) => publicUser(result.user)),
    signOut: () => signOut(auth),
  };
}
