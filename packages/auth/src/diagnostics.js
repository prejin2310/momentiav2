/** Development-only diagnostics. Never pass SDK objects, messages, tokens or identity data. */
const codes = new Set([
  "auth/popup-closed-by-user",
  "auth/cancelled-popup-request",
  "auth/popup-blocked",
  "auth/operation-not-supported-in-this-environment",
  "auth/network-request-failed",
  "auth/unauthorized-domain",
  "auth/operation-not-allowed",
  "auth/invalid-api-key",
  "auth/web-storage-unsupported",
  "auth/invalid-user-token",
  "auth/user-token-expired",
  "auth/configuration-not-found",
  "auth/session-failed",
  "auth/sign-out-failed",
  "auth/too-many-requests",
  "auth/user-disabled",
  "auth/account-exists-with-different-credential",
  "auth/id-token-expired",
  "auth/id-token-revoked",
  "auth/invalid-id-token",
  "auth/user-not-found",
  "auth/argument-error",
  "app/invalid-credential",
  "auth/invalid-credential",
  "auth/insufficient-permission",
  "momentia/admin-configuration-missing",
  "momentia/admin-project-mismatch",
]);
export function safeAuthCode(error) {
  return codes.has(error?.code) ? error.code : "unclassified";
}
const fields = new Set([
  "mode",
  "method",
  "status",
  "stage",
  "code",
  "durationMs",
  "signedIn",
  "resultPresent",
  "currentUserPresent",
  "inIframe",
  "secureContext",
  "userGesture",
  "sameOriginAuthDomain",
  "busy",
  "redirectRetry",
  "reused",
  "flow",
]);
export function traceAuth(event, details = {}) {
  if (process.env.NODE_ENV !== "development") return;
  const safe = Object.fromEntries(
    Object.entries(details).filter(
      ([key, value]) =>
        fields.has(key) &&
        ["string", "number", "boolean"].includes(typeof value),
    ),
  );
  console.info(`[Momentia auth] ${event} ${JSON.stringify(safe)}`);
}
