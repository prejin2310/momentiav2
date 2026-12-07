import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { retentionConfig } from "@repo/config";
import { collections } from "@repo/firebase/collections";
import {
  validateDocument,
  isExpiredInvitation,
  assertInvitationTransition,
} from "@repo/firebase/database";
import { mediaActor, fileKey } from "./access.js";
import { storageProvider } from "./provider.js";
import { mediaFailure } from "./errors.js";
import { limitServerRequests } from "@repo/firebase/security";

const nowStamp = () => FieldValue.serverTimestamp();
const locator = (ref) => ({
  provider: ref.provider,
  collection: ref.collection,
  bucketId: ref.bucketId,
  fileId: ref.fileId,
});
const fingerprint = (media) =>
  createHash("sha256")
    .update(media.map(fileKey).sort().join("\n"))
    .digest("hex");
function refs(db, id) {
  if (typeof id !== "string" || !/^[a-z0-9][a-z0-9-]{6,78}[a-z0-9]$/.test(id))
    mediaFailure("missing");
  return {
    invitation: db.collection(collections.invitations).doc(id),
    job: db.collection(collections.cleanupJobs).doc(id),
  };
}
const parsed = (collection, snapshot) =>
  snapshot.exists
    ? validateDocument(collection, snapshot.data(), snapshot.id)
    : null;
function enabled() {
  // Two deliberate gates: neither a request flag nor environment alone enables it.
  if (
    !retentionConfig.cleanup.enabled ||
    process.env.MOMENTIA_CLEANUP_ENABLED !== "true"
  )
    mediaFailure("cleanupDisabled");
}
function assertLease(job, leaseId) {
  if (
    !job ||
    job.status !== "running" ||
    job.leaseId !== leaseId ||
    job.leaseUntil.toMillis() <= Date.now()
  )
    mediaFailure("conflict");
}
function frozenInvitation(invitation, job) {
  if (!invitation || invitation.publicationStatus === "deleted") return;
  if (
    !isExpiredInvitation(invitation) ||
    invitation.publicationStatus !== "cleanupPending" ||
    !invitation.expiresAt.isEqual(job.runAfter) ||
    fingerprint(invitation.media.map(({ reference }) => locator(reference))) !==
      job.manifestHash
  )
    mediaFailure("conflict");
}
function listLimit(limit) {
  if (
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > retentionConfig.cleanup.maxBatchSize
  )
    mediaFailure("invalid");
}

/** Admin-only foundation, not an endpoint or scheduler. No calls are made at
 * import time. run() is hard-disabled for this phase; Phase 09 must review/enable.
 */
export function createInvitationCleanup(sessionCookie) {
  return Object.freeze({
    async findExpired({
      limit = retentionConfig.cleanup.batchSize,
      afterId = null,
    } = {}) {
      const actor = await mediaActor(sessionCookie, true);
      listLimit(limit);
      await limitServerRequests("cleanup-scan", actor.profile.uid);
      let query = actor.db
        .collection(collections.invitations)
        .where("expiresAt", "<=", Timestamp.now())
        .orderBy("expiresAt")
        .limit(limit);
      if (afterId) {
        const cursor = await refs(actor.db, afterId).invitation.get();
        if (!cursor.exists) mediaFailure("missing");
        query = query.startAfter(cursor);
      }
      const snapshot = await query.get();
      return {
        items: snapshot.docs
          .map((doc) => parsed(collections.invitations, doc))
          .filter((data) => isExpiredInvitation(data))
          .map((data) => ({
            invitationId: data.invitationId,
            status: data.publicationStatus,
            expiresAt: data.expiresAt.toDate().toISOString(),
          })),
        nextCursor: snapshot.size === limit ? snapshot.docs.at(-1).id : null,
      };
    },
    async findDueJobs({
      limit = retentionConfig.cleanup.batchSize,
      afterId = null,
    } = {}) {
      const actor = await mediaActor(sessionCookie, true);
      listLimit(limit);
      await limitServerRequests("cleanup-scan", actor.profile.uid);
      let query = actor.db
        .collection(collections.cleanupJobs)
        .where("status", "in", ["pending", "retry", "running"])
        .where("runAfter", "<=", Timestamp.now())
        .orderBy("runAfter")
        .limit(limit);
      if (afterId) {
        const cursor = await refs(actor.db, afterId).job.get();
        if (!cursor.exists) mediaFailure("missing");
        query = query.startAfter(cursor);
      }
      const snapshot = await query.get();
      return {
        items: snapshot.docs
          .map((doc) => parsed(collections.cleanupJobs, doc))
          .map((job) => ({
            invitationId: job.invitationId,
            status: job.status,
            leased:
              job.leaseUntil !== null && job.leaseUntil.toMillis() > Date.now(),
          })),
        nextCursor: snapshot.size === limit ? snapshot.docs.at(-1).id : null,
      };
    },
    async plan(invitationId) {
      const actor = await mediaActor(sessionCookie, true);
      await limitServerRequests("cleanup-scan", actor.profile.uid);
      const target = refs(actor.db, invitationId),
        snapshot = await target.invitation.get();
      const data = parsed(collections.invitations, snapshot);
      if (!data) mediaFailure("missing");
      return {
        invitationId,
        status: data.publicationStatus,
        eligible: isExpiredInvitation(data),
        customerFiles: data.media?.length ?? 0,
        executionEnabled:
          retentionConfig.cleanup.enabled &&
          process.env.MOMENTIA_CLEANUP_ENABLED === "true",
      };
    },
    async run(invitationId) {
      const actor = await mediaActor(sessionCookie, true);
      enabled();
      await limitServerRequests("cleanup-run", actor.profile.uid, {
        mutation: true,
      });
      const target = refs(actor.db, invitationId),
        leaseId = randomUUID();
      const claim = await actor.db.runTransaction(async (tx) => {
        const invitation = parsed(
          collections.invitations,
          await tx.get(target.invitation),
        );
        const job = parsed(collections.cleanupJobs, await tx.get(target.job));
        if (job?.status === "complete") {
          if (invitation && invitation.publicationStatus !== "deleted")
            mediaFailure("conflict");
          if (!invitation)
            tx.set(target.invitation, {
              invitationId,
              publicSlug: invitationId,
              publicationStatus: "deleted",
              deletedAt: nowStamp(),
              updatedAt: nowStamp(),
            });
          return null;
        }
        if (invitation?.publicationStatus === "deleted" && !job) return null;
        if (!invitation && !job) mediaFailure("missing");
        if (invitation && !isExpiredInvitation(invitation))
          mediaFailure("forbidden");
        if (
          job &&
          (job.runAfter.toMillis() > Date.now() ||
            job.leaseUntil?.toMillis() > Date.now())
        )
          mediaFailure("conflict");
        const media = invitation?.media?.map(({ reference }) =>
          locator(reference),
        );
        if (
          job &&
          media &&
          (fingerprint(media) !== job.manifestHash ||
            !invitation.expiresAt.isEqual(job.runAfter))
        )
          mediaFailure("conflict");
        if (invitation && invitation.publicationStatus !== "deleted") {
          let state = invitation;
          if (
            !["expired", "cleanupPending", "cleanupFailed"].includes(
              state.publicationStatus,
            )
          ) {
            assertInvitationTransition(state, "expired");
            state = { ...state, publicationStatus: "expired" };
          }
          if (state.publicationStatus !== "cleanupPending")
            assertInvitationTransition(state, "cleanupPending");
          tx.update(target.invitation, {
            publicationStatus: "cleanupPending",
            updatedAt: nowStamp(),
          });
        }
        const record = {
          jobId: invitationId,
          invitationId,
          schemaVersion: 1,
          status: "running",
          runAfter: job?.runAfter ?? invitation.expiresAt,
          attempts: (job?.attempts ?? 0) + 1,
          leaseId,
          leaseUntil: Timestamp.fromMillis(
            Date.now() + retentionConfig.cleanup.leaseSeconds * 1000,
          ),
          manifestHash: job?.manifestHash ?? fingerprint(media),
          lastErrorKey: null,
          remainingMedia: job?.remainingMedia ?? media,
          completedAt: null,
          createdAt: job?.createdAt ?? nowStamp(),
          updatedAt: nowStamp(),
        };
        validateDocument(collections.cleanupJobs, record, invitationId);
        tx.set(target.job, record);
        return record;
      });
      if (!claim) return { status: "deleted", remaining: 0 };
      try {
        for (const resource of claim.remainingMedia) {
          await actor.db.runTransaction(async (tx) => {
            const job = parsed(
              collections.cleanupJobs,
              await tx.get(target.job),
            );
            const invitation = parsed(
              collections.invitations,
              await tx.get(target.invitation),
            );
            assertLease(job, leaseId);
            frozenInvitation(invitation, job);
            if (
              !job.remainingMedia.some(
                (ref) => fileKey(ref) === fileKey(resource),
              )
            )
              mediaFailure("conflict");
            tx.update(target.job, {
              leaseUntil: Timestamp.fromMillis(
                Date.now() + retentionConfig.cleanup.leaseSeconds * 1000,
              ),
              updatedAt: nowStamp(),
            });
          });
          // Only couple/gallery locators accepted by the protected job schema.
          // Provider validates the configured bucket; missing files are success.
          await storageProvider(resource.provider).delete(resource);
          await actor.db.runTransaction(async (tx) => {
            const job = parsed(
              collections.cleanupJobs,
              await tx.get(target.job),
            );
            assertLease(job, leaseId);
            tx.update(target.job, {
              remainingMedia: job.remainingMedia.filter(
                (ref) => fileKey(ref) !== fileKey(resource),
              ),
              updatedAt: nowStamp(),
            });
          });
        }
        await actor.db.runTransaction(async (tx) => {
          const job = parsed(collections.cleanupJobs, await tx.get(target.job));
          const invitation = parsed(
            collections.invitations,
            await tx.get(target.invitation),
          );
          assertLease(job, leaseId);
          frozenInvitation(invitation, job);
          if (job.remainingMedia.length) mediaFailure("conflict");
          const tombstone = {
            invitationId,
            publicSlug: invitationId,
            publicationStatus: "deleted",
            deletedAt: invitation?.deletedAt ?? nowStamp(),
            updatedAt: nowStamp(),
          };
          validateDocument(collections.invitations, tombstone, invitationId);
          // Replace the entire document: no content, UID, photos, dates, music or order references.
          tx.set(target.invitation, tombstone);
          tx.update(target.job, {
            status: "complete",
            remainingMedia: [],
            manifestHash: null,
            leaseId: null,
            leaseUntil: null,
            lastErrorKey: null,
            completedAt: nowStamp(),
            updatedAt: nowStamp(),
          });
        });
        return { status: "deleted", remaining: 0 };
      } catch {
        // Fence failures cannot overwrite a new worker's lease or a completed job.
        const recovered = await actor.db
          .runTransaction(async (tx) => {
            const job = parsed(
              collections.cleanupJobs,
              await tx.get(target.job),
            );
            const invitation = parsed(
              collections.invitations,
              await tx.get(target.invitation),
            );
            if (
              job?.status === "complete" &&
              invitation?.publicationStatus === "deleted"
            )
              return true;
            if (!job || job.leaseId !== leaseId || job.status !== "running")
              return;
            tx.update(target.job, {
              status: "retry",
              leaseId: null,
              leaseUntil: null,
              lastErrorKey: "mediaDeleteFailed",
              updatedAt: nowStamp(),
            });
            if (
              invitation &&
              invitation.publicationStatus === "cleanupPending" &&
              isExpiredInvitation(invitation)
            )
              tx.update(target.invitation, {
                publicationStatus: "cleanupFailed",
                updatedAt: nowStamp(),
              });
          })
          .catch(() => {}); // Durable running lease/manifest remains recoverable if Firestore is unavailable.
        if (recovered === true) return { status: "deleted", remaining: 0 };
        mediaFailure("cleanup", { retryable: true });
      }
    },
  });
}
