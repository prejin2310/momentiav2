/** No secrets. Conservative headers shared by app configs and server responses. */
export const securityConfig = Object.freeze({
  sessionSeconds: 5 * 24 * 60 * 60,
  maxJSONBytes: 20_000,
  jsonReadTimeoutMs: 10_000,
  rateWindowMs: 60_000,
  readLimit: 60,
  mutationLimit: 10,
});
export const applicationSecurityHeaders = Object.freeze([
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
]);
export const privateResponseHeaders = Object.freeze({
  "Cache-Control": "private, no-store, max-age=0",
  "CDN-Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Cross-Origin-Resource-Policy": "same-origin",
  Vary: "Cookie",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
});
export const invitationStatuses = Object.freeze({
  publishing: "publishing",
  published: "published",
  expired: "expired",
  cleanupPending: "cleanupPending",
  cleanupFailed: "cleanupFailed",
  deleted: "deleted",
});
