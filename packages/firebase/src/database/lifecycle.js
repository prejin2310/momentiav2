import "server-only";
import { invitationStatuses as statuses } from "@repo/config";
import { invalid } from "./validation.js";
export const invitationLifecycle = statuses;
export const isExpiredInvitation = (data, now = Date.now()) =>
  data?.publicationStatus === statuses.deleted ||
  !data?.expiresAt ||
  data.expiresAt.toMillis() <= now;
export const isActivePublishedInvitation = (data, now = Date.now()) =>
  data?.publicationStatus === statuses.published &&
  !isExpiredInvitation(data, now);
const transitions = Object.freeze({
  publishing: ["published", "expired"],
  published: ["expired", "unlisted", "revoked"],
  unlisted: ["expired"],
  revoked: ["expired"],
  expired: ["cleanupPending"],
  cleanupPending: ["cleanupFailed", "deleted"],
  cleanupFailed: ["cleanupPending"],
  deleted: [],
});
/** Validate transitions without granting write permission or publishing anything. */
export function assertInvitationTransition(data, next, now = Date.now()) {
  if (
    !Object.hasOwn(transitions, data.publicationStatus) ||
    !transitions[data.publicationStatus].includes(next)
  )
    invalid();
  if (
    ["expired", "cleanupPending", "cleanupFailed", "deleted"].includes(next) &&
    !isExpiredInvitation(data, now)
  )
    invalid();
  if (next === "published" && isExpiredInvitation(data, now)) invalid();
  return next;
}
export function invitationSummary(data) {
  return {
    invitationId: data.invitationId,
    publicationStatus:
      data.publicationStatus === "published" && isExpiredInvitation(data)
        ? "expired"
        : data.publicationStatus,
    expiresAt: data.expiresAt?.toDate().toISOString() ?? null,
  };
}
