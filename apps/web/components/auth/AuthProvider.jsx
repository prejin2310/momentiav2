"use client";
import { AuthProvider as SharedAuthProvider } from "@repo/auth";
import { firebaseConfig } from "../../lib/firebase.config.js";
export { useAuth } from "@repo/auth";
export function AuthProvider({ children }) {
  return (
    <SharedAuthProvider config={firebaseConfig}>{children}</SharedAuthProvider>
  );
}
