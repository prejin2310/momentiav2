import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { validateDocument } from "./schemas.js";

/** Data preparation only, NEVER a write or authorization. Trusted future
 * services must verify identity, ownership, price/payment and template policy
 * before any publication/media operation. There is no generic write repository.
 */
export function prepareDocument(collection, documentId, fields) {
  const now = FieldValue.serverTimestamp();
  const document = { ...fields, createdAt: now, updatedAt: now };
  if (collection === "users") document.lastLoginAt = now;
  if (collection === "invitations")
    document.publishedAt =
      fields.publicationStatus === "publishing" ? null : now;
  return validateDocument(collection, document, documentId);
}
