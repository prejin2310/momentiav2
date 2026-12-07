import "server-only";
import { Buffer } from "node:buffer";
import { randomUUID, createHash } from "node:crypto";
import { Client, Storage } from "node-appwrite";
import { InputFile } from "node-appwrite/file";
import { backendConfig } from "@repo/config";
import { MediaError, mediaFailure, temporaryStorageFailure } from "./errors.js";
import { retryStorage } from "./retry.js";
import { validateCustomerImage, validateMusic } from "./validation.js";

const validId = (value) =>
  typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/.test(value);
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** Low-level trusted server adapter. No browser exports, public URLs, file tokens,
 * enumeration, authorization or payment proof. Application services own access.
 * Resource contract: {provider, collection, bucketId, fileId, fileSize, mimeType}.
 */
export function createAppwriteStorage() {
  const endpoint = process.env.APPWRITE_ENDPOINT;
  const project = process.env.APPWRITE_PROJECT_ID;
  const key = process.env.APPWRITE_API_KEY;
  const buckets = {
    couple: process.env.APPWRITE_COUPLE_BUCKET_ID,
    gallery: process.env.APPWRITE_GALLERY_BUCKET_ID,
    music: process.env.APPWRITE_MUSIC_BUCKET_ID,
  };
  if (![endpoint, project, key, ...Object.values(buckets)].every(Boolean))
    mediaFailure("unavailable");
  let parsed;
  try {
    parsed = new URL(endpoint);
  } catch {
    mediaFailure("unavailable");
  }
  if (
    parsed.protocol !== "https:" ||
    parsed.username ||
    parsed.password ||
    parsed.search ||
    parsed.hash ||
    !Object.values(buckets).every(validId) ||
    new Set(Object.values(buckets)).size !== 3
  )
    mediaFailure("unavailable");
  const storage = new Storage(
    new Client().setEndpoint(endpoint).setProject(project).setKey(key),
  );
  function target({ collection, fileId, id, bucketId, provider }) {
    const actualId = fileId ?? id;
    if (
      !Object.hasOwn(buckets, collection) ||
      !validId(actualId) ||
      (provider && provider !== "appwrite") ||
      (bucketId && bucketId !== buckets[collection])
    )
      mediaFailure("invalid");
    return { bucketId: buckets[collection], fileId: actualId };
  }
  const describeTarget = (collection, fileId = randomUUID()) => {
    const locator = target({ collection, fileId });
    return { provider: "appwrite", collection, ...locator };
  };
  const resource = (collection, file) => ({
    ...describeTarget(collection, file.$id),
    fileSize: file.sizeOriginal,
    mimeType: file.mimeType,
  });
  const complete = (file) => file.chunksTotal === file.chunksUploaded;
  async function perform(operation) {
    try {
      return await retryStorage(operation);
    } catch (error) {
      if (error instanceof MediaError) throw error;
      if (Number(error?.code) === 404) mediaFailure("missing");
      mediaFailure("unavailable", {
        retryable: temporaryStorageFailure(error),
      });
    }
  }
  async function remove(reference) {
    const locator = target(reference);
    return perform(async () => {
      try {
        await storage.deleteFile(locator);
        return { deleted: true, alreadyDeleted: false };
      } catch (error) {
        if (Number(error?.code) === 404)
          return { deleted: true, alreadyDeleted: true };
        throw error;
      }
    });
  }
  async function metadata(reference) {
    const locator = target(reference);
    const file = await perform(() => storage.getFile(locator));
    if (!complete(file)) mediaFailure("unavailable", { retryable: true });
    return resource(reference.collection, file);
  }
  async function retrieve(reference) {
    const file = await metadata(reference);
    const maximum =
      reference.collection === "music"
        ? backendConfig.media.music.maxBytes
        : backendConfig.media.gallery.maxBytes;
    if (
      file.fileSize <= 0 ||
      (reference.collection === "music"
        ? file.fileSize > maximum
        : file.fileSize >= maximum) ||
      file.mimeType !==
        (reference.collection === "music" ? "audio/mpeg" : "image/webp")
    )
      mediaFailure("invalid");
    const bytes = Buffer.from(
      await perform(() => storage.getFileDownload(target(reference))),
    );
    if (
      bytes.byteLength !== file.fileSize ||
      (reference.collection === "music"
        ? bytes.byteLength > maximum
        : bytes.byteLength >= maximum)
    )
      mediaFailure("invalid");
    return { ...file, bytes };
  }
  async function upload({ collection, bytes: input, fileId = randomUUID() }) {
    const locator = describeTarget(collection, fileId);
    const validated =
      collection === "music"
        ? await validateMusic(input)
        : await validateCustomerImage(input, {
            ...backendConfig.media[
              collection === "gallery" ? "gallery" : "bride"
            ],
          });
    const digest = hash(validated.bytes);
    let mayOwnTarget = false;
    try {
      const file = await retryStorage(async () => {
        try {
          mayOwnTarget = true;
          return await storage.createFile({
            ...target(locator),
            file: InputFile.fromBuffer(
              validated.bytes,
              `${fileId}.${collection === "music" ? "mp3" : "webp"}`,
            ),
            permissions: [],
          });
        } catch (error) {
          if (Number(error?.code) !== 409) throw error;
          // Reconcile a timeout after a successful create, using the SAME file ID.
          const existing = await storage.getFile(target(locator));
          if (!complete(existing)) {
            const partial = new Error("Incomplete upload");
            partial.code = 503;
            throw partial;
          }
          const stored = Buffer.from(
            await storage.getFileDownload(target(locator)),
          );
          if (
            existing.sizeOriginal !== validated.fileSize ||
            stored.byteLength !== validated.fileSize ||
            hash(stored) !== digest
          ) {
            mayOwnTarget = false;
            mediaFailure("conflict");
          }
          return existing;
        }
      });
      if (
        !complete(file) ||
        file.sizeOriginal !== validated.fileSize ||
        file.mimeType !== validated.mimeType ||
        file.$permissions?.length
      )
        mediaFailure("invalid");
      return resource(collection, file);
    } catch (error) {
      if (mayOwnTarget) {
        try {
          await remove(locator);
        } catch {
          mediaFailure("cleanup", {
            retryable: true,
            cleanupTargets: [locator],
          });
        }
      }
      if (error instanceof MediaError) throw error;
      mediaFailure("unavailable", {
        retryable: temporaryStorageFailure(error),
      });
    }
  }
  async function uploadBatch(items) {
    if (!Array.isArray(items) || items.length > 7) mediaFailure("invalid");
    // Fresh private IDs per batch. A caller cannot make rollback target another file.
    const pending = items.map((item) => ({ ...item, fileId: randomUUID() }));
    const uploaded = [];
    try {
      for (const item of pending) uploaded.push(await upload(item));
      return uploaded;
    } catch (error) {
      const failed = [
        ...(error instanceof MediaError ? error.cleanupTargets : []),
      ];
      for (const reference of uploaded) {
        try {
          await remove(reference);
        } catch {
          failed.push(reference);
        }
      }
      if (failed.length)
        mediaFailure("cleanup", { retryable: true, cleanupTargets: failed });
      throw error;
    }
  }
  return Object.freeze({
    provider: "appwrite",
    describeTarget,
    upload,
    uploadBatch,
    retrieve,
    metadata,
    delete: remove,
  });
}
