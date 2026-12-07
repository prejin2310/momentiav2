import { getApps, initializeApp } from "firebase/app";

/** Public identifiers only. Caller supplies explicit NEXT_PUBLIC_* references. */
export function getFirebaseClientApp(config) {
  if (
    ![
      config?.apiKey,
      config?.authDomain,
      config?.projectId,
      config?.appId,
    ].every(Boolean)
  ) {
    const error = new Error("Firebase browser configuration is missing");
    error.code = "auth/configuration-not-found";
    throw error;
  }
  const name = `momentia-client-${config.projectId}-${config.appId}`;
  return (
    getApps().find((entry) => entry.name === name) ??
    initializeApp(config, name)
  );
}
