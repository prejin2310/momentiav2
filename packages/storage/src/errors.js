import "server-only";

const messages = Object.freeze({
  unavailable: "mediaUnavailable",
  invalid: "mediaInvalid",
  missing: "mediaNotFound",
  forbidden: "permissionDenied",
  disabled: "publishingUnavailable",
  rateLimited: "mediaRateLimited",
  conflict: "mediaBusy",
  cleanup: "mediaCleanupPending",
  cleanupDisabled: "cleanupDisabled",
});
/** Only a fixed message key crosses an application boundary, never an SDK error. */
export class MediaError extends Error {
  constructor(kind, { retryable = false, cleanupTargets = [] } = {}) {
    super("Media operation could not be completed");
    this.name = "MediaError";
    this.code = `media/${Object.hasOwn(messages, kind) ? kind : "unavailable"}`;
    this.messageKey = messages[kind] ?? messages.unavailable;
    this.retryable = retryable;
    // Server-only rollback instructions. Never serialize/log this error object.
    this.cleanupTargets = cleanupTargets;
  }
}
export function mediaFailure(kind, details) {
  throw new MediaError(kind, details);
}
export function getMediaErrorKey(error) {
  return error instanceof MediaError ? error.messageKey : messages.unavailable;
}
export const temporaryStorageFailure = (error) =>
  (error?.name === "AppwriteException" && Number(error?.code) === 0) ||
  [408, 429, 500, 502, 503, 504].includes(Number(error?.code)) ||
  [
    "ECONNRESET",
    "ETIMEDOUT",
    "EAI_AGAIN",
    "ECONNREFUSED",
    "UND_ERR_CONNECT_TIMEOUT",
  ].includes(error?.code) ||
  error?.name === "AbortError" ||
  error?.name === "TimeoutError" ||
  (error instanceof TypeError && error.message === "fetch failed");
