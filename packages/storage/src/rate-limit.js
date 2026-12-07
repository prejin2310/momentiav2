import "server-only";
import { limitServerRequests, SecurityError } from "@repo/firebase/security";
import { mediaFailure } from "./errors.js";

/** Same distributed primitive as auth/API guards; identities must be server-derived. */
export async function limitMediaRequests(scope, identity, mutation = false) {
  if (
    ![
      "owner-read",
      "admin-mutation",
      "music-list",
      "music-preview",
      "published-media",
    ].includes(scope)
  )
    mediaFailure("forbidden");
  try {
    await limitServerRequests(scope, identity, { mutation });
  } catch (error) {
    if (error instanceof SecurityError && error.status === 429)
      mediaFailure("rateLimited");
    mediaFailure("unavailable");
  }
}
