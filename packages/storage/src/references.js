import "server-only";
import { customerMediaReference } from "@repo/firebase/database";
import { mediaFailure } from "./errors.js";

/** Pure server-side preparation for FUTURE paid publication; does not upload or
 * persist. The publisher must bind ownership to verified identity, not body fields.
 * createdAt must be a RESOLVED serverTimestamp from its trusted publishing
 * reservation. Firestore cannot store timestamp transforms inside manifest arrays.
 */
export function prepareCustomerMediaReference({
  resource,
  ownerUid,
  invitationId,
  mediaType,
  width,
  height,
  createdAt,
}) {
  const reference = {
    ...resource,
    ownerUid,
    invitationId,
    mediaType,
    width,
    height,
    createdAt,
  };
  if (
    !customerMediaReference(reference) ||
    reference.collection !==
      (["bride", "groom"].includes(mediaType) ? "couple" : "gallery")
  )
    mediaFailure("invalid");
  return reference;
}
