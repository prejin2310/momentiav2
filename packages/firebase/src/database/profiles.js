import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdmin } from "../server.js";
import { collections } from "./collections.js";
import { validateDocument, documentSchemas } from "./schemas.js";

/** Verify inside the service: never accept profile/role/UID from a request body.
 * No local draft or media storage is imported or accessed by this operation.
 */
export async function synchronizeGoogleCustomer(idToken) {
  const { auth, db } = getFirebaseAdmin();
  const token = await auth.verifyIdToken(idToken, true);
  if (token.firebase?.sign_in_provider !== "google.com" ||
    !Number.isFinite(token.auth_time) || Date.now() / 1000 - token.auth_time > 300) {
    const error = new Error("Recent Google authentication required");
    error.code = "auth/invalid-id-token";
    throw error;
  }
  const ref = db.collection(collections.users).doc(token.uid);
  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const existing = snapshot.data() ?? {};
    if (existing.accountStatus && existing.accountStatus !== "active") {
      const error = new Error("Account unavailable");
      error.code = "auth/user-disabled";
      throw error;
    }
    const now = FieldValue.serverTimestamp();
    const defaults = {
      uid: token.uid, displayName: token.name ?? "", email: token.email ?? null,
      photoURL: token.picture ?? null, role: "customer", accountStatus: "active",
      createdAt: now,
    };
    const patch = { updatedAt: now, lastLoginAt: now };
    for (const [key, value] of Object.entries(defaults)) {
      // Roles, privileges and creation date are never reset on a later login.
      if (!Object.hasOwn(existing, key) ||
        (["displayName", "email", "photoURL"].includes(key) && !existing[key])) patch[key] = value;
    }
    const merged = { ...existing, ...patch };
    // Preserve legacy fields without copying them into the managed profile API.
    const managed = Object.fromEntries(Object.keys(documentSchemas.users).map((key) => [key, merged[key]]));
    validateDocument(collections.users, managed, token.uid);
    if (snapshot.exists) transaction.update(ref, patch);
    else transaction.create(ref, managed);
  });
  return token;
}
