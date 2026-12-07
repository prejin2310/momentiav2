import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

/** Lazy Node.js-only initialization. Never re-export through the browser barrel. */
export function getFirebaseAdmin() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (![projectId, clientEmail, privateKey].every(Boolean)) {
    const error = new Error("Firebase Admin configuration is missing");
    error.code = "momentia/admin-configuration-missing";
    throw error;
  }
  const publicProject = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (publicProject && publicProject !== projectId) {
    const error = new Error("Firebase client and server projects must match");
    error.code = "momentia/admin-project-mismatch";
    throw error;
  }
  const name = `momentia-admin-${projectId}`;
  const app =
    getApps().find((entry) => entry.name === name) ??
    initializeApp(
      {
        projectId,
        credential: cert({ projectId, clientEmail, privateKey }),
      },
      name,
    );
  return { app, auth: getAuth(app), db: getFirestore(app) };
}
