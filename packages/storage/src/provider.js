import "server-only";
import { createAppwriteStorage } from "./appwrite.js";
import { mediaFailure } from "./errors.js";

/** Add a provider adapter here; invitation rendering never imports vendor code. */
export function storageProvider(provider = "appwrite") {
  if (provider !== "appwrite") mediaFailure("invalid");
  return createAppwriteStorage();
}
