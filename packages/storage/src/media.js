import "server-only";
import { getFirebaseAdmin } from "@repo/firebase/server";
import { validateDocument } from "@repo/firebase/database";
import { collections } from "@repo/firebase/collections";
import {
  mediaActor,
  invitationRecord,
  requireLiveInvitation,
  requireOwner,
  fileKey,
} from "./access.js";
import { storageProvider } from "./provider.js";
import { mediaFailure } from "./errors.js";
import { limitMediaRequests } from "./rate-limit.js";
import { getTemplateMediaPolicy, allowsMusic } from "./policies.js";
import { createInvitationCleanup } from "./cleanup.js";
import { privateResponseHeaders } from "@repo/config";

function customerAsset(invitation, fileId) {
  const asset = invitation.media.find(
    ({ reference }) => reference.fileId === fileId,
  );
  if (
    !asset ||
    asset.reference.ownerUid !== invitation.ownerUid ||
    asset.reference.invitationId !== invitation.invitationId ||
    asset.reference.collection === "music"
  )
    mediaFailure("missing");
  return asset;
}
async function download(reference) {
  const result = await storageProvider(reference.provider).retrieve(reference);
  if (
    result.fileSize !== reference.fileSize ||
    result.mimeType !== reference.mimeType
  )
    mediaFailure("invalid");
  return result;
}
export function mediaResponse({ bytes, mimeType }) {
  return new Response(bytes, {
    headers: {
      ...privateResponseHeaders,
      "Content-Type": mimeType,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "private, no-store, max-age=0",
      "CDN-Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Referrer-Policy": "no-referrer",
    },
  });
}

/** Protected server services. No general-purpose customer upload/delete route.
 * A boolean, client receipt or caller-provided payment flag cannot enable uploads.
 */
export function createMediaServices(sessionCookie) {
  return Object.freeze({
    async uploadCustomerMedia() {
      await mediaActor(sessionCookie);
      mediaFailure("disabled");
    },
    async getMetadata(invitationId, fileId) {
      const actor = await mediaActor(sessionCookie);
      await limitMediaRequests("owner-read", actor.profile.uid);
      const { invitation } = await invitationRecord(actor.db, invitationId);
      requireOwner(actor, invitation);
      requireLiveInvitation(invitation);
      const { reference } = customerAsset(invitation, fileId);
      const metadata = await storageProvider(reference.provider).metadata(
        reference,
      );
      if (
        metadata.fileSize !== reference.fileSize ||
        metadata.mimeType !== reference.mimeType
      )
        mediaFailure("invalid");
      const latest = (await invitationRecord(actor.db, invitationId))
        .invitation;
      requireOwner(actor, latest);
      requireLiveInvitation(latest);
      if (
        fileKey(customerAsset(latest, fileId).reference) !== fileKey(reference)
      )
        mediaFailure("missing");
      return {
        mediaType: reference.mediaType,
        fileSize: reference.fileSize,
        mimeType: reference.mimeType,
        width: reference.width,
        height: reference.height,
        createdAt: reference.createdAt.toDate().toISOString(),
      };
    },
    async retrieve(invitationId, fileId) {
      const actor = await mediaActor(sessionCookie);
      await limitMediaRequests("owner-read", actor.profile.uid);
      const { invitation } = await invitationRecord(actor.db, invitationId);
      requireOwner(actor, invitation);
      requireLiveInvitation(invitation);
      const asset = customerAsset(invitation, fileId);
      const result = await download(asset.reference);
      const latest = (await invitationRecord(actor.db, invitationId))
        .invitation;
      requireOwner(actor, latest);
      requireLiveInvitation(latest);
      if (
        fileKey(customerAsset(latest, fileId).reference) !==
        fileKey(asset.reference)
      )
        mediaFailure("missing");
      return mediaResponse(result);
    },
    /** Compatibility name; full personal-data cleanup is now deliberately gated. */
    async deleteExpiredInvitationMedia(invitationId) {
      return createInvitationCleanup(sessionCookie).run(invitationId);
    },
  });
}

/** Prepared public delivery boundary only; no HTTP route is exposed in 05D.
 * Resolve slot/index from an active invitation, never arbitrary bucket/file IDs.
 */
export async function getPublishedMedia({
  publicSlug,
  slot,
  index = 0,
  requestKey,
}) {
  await limitMediaRequests("published-media", requestKey);
  const db = getFirebaseAdmin().db;
  const { invitation } = await invitationRecord(db, publicSlug);
  requireLiveInvitation(invitation);
  let reference;
  let musicRef;
  if (slot === "music") {
    const policy = getTemplateMediaPolicy(
      invitation.templateId,
      invitation.templateVersion,
    );
    if (
      !invitation.musicTrackId ||
      !allowsMusic(policy, invitation.musicTrackId)
    )
      mediaFailure("missing");
    musicRef = db.collection(collections.music).doc(invitation.musicTrackId);
    const track = await musicRef.get();
    if (!track.exists) mediaFailure("missing");
    const data = validateDocument(collections.music, track.data(), track.id);
    if (data.status !== "ready" || data.availability !== "available")
      mediaFailure("missing");
    reference = data.media;
  } else {
    if (
      !["bride", "groom", "gallery", "cover"].includes(slot) ||
      !Number.isSafeInteger(index) ||
      index < 0 ||
      index > 3
    )
      mediaFailure("missing");
    const policy = getTemplateMediaPolicy(
      invitation.templateId,
      invitation.templateVersion,
    );
    if (!policy.fields[slot]) mediaFailure("missing");
    reference = invitation.media.filter((asset) => asset.slot === slot)[index]
      ?.reference;
    if (!reference) mediaFailure("missing");
  }
  const result = await download(reference);
  const latest = (await invitationRecord(db, publicSlug)).invitation;
  requireLiveInvitation(latest);
  if (slot === "music") {
    const track = await musicRef.get();
    if (
      !track.exists ||
      track.data().status !== "ready" ||
      track.data().availability !== "available" ||
      latest.musicTrackId !== invitation.musicTrackId
    )
      mediaFailure("missing");
  } else if (
    !latest.media.some(
      (asset) => fileKey(asset.reference) === fileKey(reference),
    )
  )
    mediaFailure("missing");
  return mediaResponse(result);
}
