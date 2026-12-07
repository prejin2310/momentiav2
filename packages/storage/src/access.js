import "server-only";
import {
  verifyDatabaseSession,
  validateDocument,
  isActivePublishedInvitation,
} from "@repo/firebase/database";
import { collections } from "@repo/firebase/collections";
import { mediaFailure } from "./errors.js";

export async function mediaActor(sessionCookie, admin = false) {
  let actor;
  try {
    actor = await verifyDatabaseSession(sessionCookie);
  } catch {
    mediaFailure("forbidden");
  }
  if (admin && actor.profile.role !== "admin") mediaFailure("forbidden");
  return actor;
}
export const validDocumentId = (id) =>
  typeof id === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(id);
export async function invitationRecord(db, id) {
  if (typeof id !== "string" || !/^[a-z0-9][a-z0-9-]{6,78}[a-z0-9]$/.test(id))
    mediaFailure("missing");
  const ref = db.collection(collections.invitations).doc(id);
  const snapshot = await ref.get();
  if (!snapshot.exists) mediaFailure("missing");
  let invitation;
  try {
    invitation = validateDocument(collections.invitations, snapshot.data(), id);
  } catch {
    mediaFailure("missing");
  }
  return { ref, invitation };
}
export function requireLiveInvitation(invitation) {
  if (!isActivePublishedInvitation(invitation)) mediaFailure("missing");
}
export function requireOwner(actor, invitation) {
  if (
    actor.profile.uid !== invitation.ownerUid &&
    actor.profile.role !== "admin"
  )
    mediaFailure("forbidden");
}
export const fileKey = (ref) => `${ref.provider}/${ref.bucketId}/${ref.fileId}`;
