import "server-only";
import { randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { collections } from "@repo/firebase/collections";
import { prepareDocument, validateDocument } from "@repo/firebase/database";
import { mediaActor, validDocumentId } from "./access.js";
import { getTemplateMediaPolicy, allowsMusic } from "./policies.js";
import { storageProvider } from "./provider.js";
import { validateMusic } from "./validation.js";
import { limitMediaRequests } from "./rate-limit.js";
import { mediaResponse } from "./media.js";
import { MediaError, mediaFailure } from "./errors.js";

const publicTrack = (data) => ({
  id: data.trackId,
  title: data.title,
  artist: data.artist,
  durationSeconds: data.durationSeconds,
  attribution: data.license.attribution,
});
function trackRef(db, id) {
  if (!validDocumentId(id)) mediaFailure("missing");
  return db.collection(collections.music).doc(id);
}
async function readTrack(ref) {
  const snapshot = await ref.get();
  if (!snapshot.exists) mediaFailure("missing");
  return validateDocument(collections.music, snapshot.data(), snapshot.id);
}
function available(data, policy) {
  if (
    data.status !== "ready" ||
    data.availability !== "available" ||
    !allowsMusic(policy, data.trackId)
  )
    mediaFailure("missing");
}

/** Shared licensed library. Every call rechecks the current verified account.
 * Administration has no HTTP endpoint in this phase; services remain server-only.
 */
export function createMusicLibrary(sessionCookie) {
  return Object.freeze({
    async list({ templateId, templateVersion, limit = 50, afterId = null }) {
      const actor = await mediaActor(sessionCookie);
      await limitMediaRequests("music-list", actor.profile.uid);
      const policy = getTemplateMediaPolicy(templateId, templateVersion);
      if (!policy.music.enabled) return { tracks: [], nextCursor: null };
      if (!Number.isSafeInteger(limit) || limit < 1 || limit > 50)
        mediaFailure("invalid");
      if (Array.isArray(policy.music.allowedTrackIds)) {
        if (!policy.music.allowedTrackIds.length)
          return { tracks: [], nextCursor: null };
        const snapshots = await actor.db.getAll(
          ...policy.music.allowedTrackIds.map((id) => trackRef(actor.db, id)),
        );
        const tracks = snapshots
          .filter((doc) => doc.exists)
          .map((doc) => validateDocument(collections.music, doc.data(), doc.id))
          .filter(
            (data) =>
              data.status === "ready" && data.availability === "available",
          )
          .sort(
            (a, b) =>
              a.title.localeCompare(b.title) ||
              a.trackId.localeCompare(b.trackId),
          );
        const cursorIndex =
          afterId === null
            ? -1
            : tracks.findIndex((data) => data.trackId === afterId);
        if (afterId !== null && cursorIndex < 0) mediaFailure("missing");
        const page = tracks.slice(cursorIndex + 1, cursorIndex + 1 + limit);
        return {
          tracks: page.map(publicTrack),
          nextCursor:
            tracks.length > cursorIndex + 1 + limit
              ? page.at(-1).trackId
              : null,
        };
      }
      let query = actor.db
        .collection(collections.music)
        .where("availability", "==", "available")
        .where("status", "==", "ready")
        .orderBy("title", "asc")
        .limit(limit);
      if (afterId !== null) {
        const cursor = await trackRef(actor.db, afterId).get();
        if (!cursor.exists) mediaFailure("missing");
        available(
          validateDocument(collections.music, cursor.data(), cursor.id),
          policy,
        );
        query = query.startAfter(cursor);
      }
      const snapshot = await query.get();
      const records = snapshot.docs.map((doc) =>
        validateDocument(collections.music, doc.data(), doc.id),
      );
      return {
        tracks: records
          .filter((data) => allowsMusic(policy, data.trackId))
          .map(publicTrack),
        nextCursor: snapshot.size === limit ? snapshot.docs.at(-1).id : null,
      };
    },
    async preview({ trackId, templateId, templateVersion }) {
      const actor = await mediaActor(sessionCookie);
      await limitMediaRequests("music-preview", actor.profile.uid);
      const policy = getTemplateMediaPolicy(templateId, templateVersion);
      const ref = trackRef(actor.db, trackId);
      const track = await readTrack(ref);
      available(track, policy);
      const result = await storageProvider(track.media.provider).retrieve(
        track.media,
      );
      if (
        result.fileSize !== track.media.fileSize ||
        result.mimeType !== "audio/mpeg"
      )
        mediaFailure("invalid");
      available(await readTrack(ref), policy);
      return mediaResponse(result);
    },
    async upload({ bytes, title, artist = null, license }) {
      const actor = await mediaActor(sessionCookie, true);
      await limitMediaRequests("admin-mutation", actor.profile.uid, true);
      if (license?.confirmed !== true) mediaFailure("invalid");
      const validation = await validateMusic(bytes);
      const adapter = storageProvider();
      const operationId = randomUUID();
      const target = adapter.describeTarget("music");
      const resource = {
        ...target,
        fileSize: validation.fileSize,
        mimeType: "audio/mpeg",
      };
      const ref = trackRef(actor.db, validation.contentHash);
      const document = prepareDocument(collections.music, ref.id, {
        trackId: ref.id,
        title,
        artist,
        media: resource,
        shared: true,
        availability: "unavailable",
        status: "uploading",
        operationId,
        contentHash: validation.contentHash,
        durationSeconds: validation.durationSeconds,
        license: {
          name: license.name,
          sourceURL: license.sourceURL,
          rights: license.rights,
          attribution: license.attribution ?? "",
          approvedBy: actor.profile.uid,
          approvedAt: FieldValue.serverTimestamp(),
        },
      });
      const existing = await actor.db.runTransaction(async (tx) => {
        const snapshot = await tx.get(ref);
        if (snapshot.exists) {
          const current = validateDocument(
            collections.music,
            snapshot.data(),
            ref.id,
          );
          if (current.status === "ready") return current;
          // Never take over an in-flight/failed upload. An admin must reconcile
          // or delete its reserved target first, preventing duplicate files.
          if (current.status !== "deleted") mediaFailure("conflict");
        }
        tx.set(ref, document);
        return null;
      });
      if (existing) return publicTrack(existing);
      try {
        const media = await adapter.upload({
          collection: "music",
          bytes: validation.bytes,
          fileId: target.fileId,
        });
        await actor.db.runTransaction(async (tx) => {
          const current = await tx.get(ref);
          if (
            current.data()?.operationId !== operationId ||
            current.data()?.status !== "uploading"
          )
            mediaFailure("conflict");
          tx.update(ref, {
            media,
            status: "ready",
            availability: "available",
            updatedAt: FieldValue.serverTimestamp(),
          });
        });
        return publicTrack(await readTrack(ref));
      } catch (error) {
        // A commit response can be lost. Reconcile before deleting anything.
        let current;
        try {
          current = await actor.db.runTransaction(async (tx) => {
            const snapshot = await tx.get(ref);
            if (!snapshot.exists) mediaFailure("conflict");
            const data = validateDocument(
              collections.music,
              snapshot.data(),
              ref.id,
            );
            if (data.operationId !== operationId) mediaFailure("conflict");
            if (data.status === "ready") return data;
            if (data.status !== "uploading") mediaFailure("conflict");
            // Claim compensation before deleting: a concurrent recovery cannot
            // turn the same file into an available track during rollback.
            tx.update(ref, {
              status: "cleanupPending",
              availability: "unavailable",
              updatedAt: FieldValue.serverTimestamp(),
            });
            return data;
          });
        } catch {
          mediaFailure("cleanup", {
            retryable: true,
            cleanupTargets: [target],
          });
        }
        if (current.operationId === operationId && current.status === "ready")
          return publicTrack(current);
        if (current.operationId !== operationId) mediaFailure("conflict");
        let cleanupPending = false;
        try {
          await adapter.delete(target);
        } catch {
          cleanupPending = true;
        }
        await actor.db.runTransaction(async (tx) => {
          const snapshot = await tx.get(ref);
          if (
            snapshot.data()?.operationId !== operationId ||
            snapshot.data()?.status !== "cleanupPending"
          )
            mediaFailure("conflict");
          tx.update(ref, {
            status: cleanupPending ? "cleanupPending" : "failed",
            availability: "unavailable",
            updatedAt: FieldValue.serverTimestamp(),
          });
        });
        if (cleanupPending)
          mediaFailure("cleanup", {
            retryable: true,
            cleanupTargets: [target],
          });
        if (error instanceof MediaError) throw error;
        mediaFailure("unavailable");
      }
    },
    async setAvailability(trackId, availability) {
      const actor = await mediaActor(sessionCookie, true);
      await limitMediaRequests("admin-mutation", actor.profile.uid, true);
      if (!["available", "unavailable"].includes(availability))
        mediaFailure("invalid");
      const ref = trackRef(actor.db, trackId);
      await actor.db.runTransaction(async (tx) => {
        const snapshot = await tx.get(ref);
        if (!snapshot.exists || snapshot.data().status !== "ready")
          mediaFailure("conflict");
        tx.update(ref, {
          availability,
          updatedAt: FieldValue.serverTimestamp(),
        });
      });
    },
    /** Salvage a complete upload after a process/response failure. No second
     * file is uploaded, and an incomplete/missing target stays reserved for
     * explicit operator reconciliation rather than risking duplicate ingestion.
     */
    async recoverUpload(trackId) {
      const actor = await mediaActor(sessionCookie, true);
      await limitMediaRequests("admin-mutation", actor.profile.uid, true);
      const ref = trackRef(actor.db, trackId);
      const track = await readTrack(ref);
      if (track.status === "ready") return publicTrack(track);
      if (track.status !== "uploading") mediaFailure("conflict");
      const downloaded = await storageProvider(track.media.provider).retrieve(
        track.media,
      );
      const verified = await validateMusic(downloaded.bytes);
      if (
        verified.contentHash !== track.contentHash ||
        verified.fileSize !== track.media.fileSize
      )
        mediaFailure("invalid");
      await actor.db.runTransaction(async (tx) => {
        const current = await tx.get(ref);
        if (
          current.data()?.operationId !== track.operationId ||
          current.data()?.status !== "uploading"
        )
          mediaFailure("conflict");
        tx.update(ref, {
          status: "ready",
          availability: "available",
          updatedAt: FieldValue.serverTimestamp(),
        });
      });
      return publicTrack(await readTrack(ref));
    },
    async delete(trackId) {
      const actor = await mediaActor(sessionCookie, true);
      await limitMediaRequests("admin-mutation", actor.profile.uid, true);
      const ref = trackRef(actor.db, trackId);
      const track = await actor.db.runTransaction(async (tx) => {
        const snapshot = await tx.get(ref);
        if (!snapshot.exists) return null;
        const current = validateDocument(
          collections.music,
          snapshot.data(),
          trackId,
        );
        if (current.status === "deleted") return null;
        if (
          current.status === "uploading" ||
          current.availability !== "unavailable"
        )
          mediaFailure("conflict");
        const references = await tx.get(
          actor.db
            .collection(collections.invitations)
            .where("musicTrackId", "==", trackId)
            .limit(1),
        );
        if (!references.empty) mediaFailure("conflict");
        tx.update(ref, {
          status: "deleting",
          updatedAt: FieldValue.serverTimestamp(),
        });
        return current;
      });
      if (!track) return { deleted: true };
      const finish = async (status) =>
        actor.db.runTransaction(async (tx) => {
          const current = await tx.get(ref);
          if (
            current.data()?.operationId === track.operationId &&
            current.data()?.status === "deleted"
          )
            return "deleted";
          if (
            current.data()?.operationId !== track.operationId ||
            current.data()?.status !== "deleting"
          )
            mediaFailure("conflict");
          tx.update(ref, {
            status,
            availability: "unavailable",
            updatedAt: FieldValue.serverTimestamp(),
          });
          return status;
        });
      try {
        await storageProvider(track.media.provider).delete(track.media);
      } catch {
        if ((await finish("cleanupPending")) === "deleted")
          return { deleted: true };
        mediaFailure("cleanup", {
          retryable: true,
          cleanupTargets: [track.media],
        });
      }
      await finish("deleted");
      return { deleted: true };
    },
  });
}
