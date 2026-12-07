import "server-only";
import { backendConfig } from "@repo/config";
import { collections } from "./collections.js";
import {
  invitationExpiration,
  finalScheduledEventDate,
  scheduleFromInvitationContent,
} from "./expiration.js";
import {
  text,
  identifier,
  slug,
  choice,
  nullable,
  integer,
  boolean,
  timestamp,
  generatedTimestamp,
  httpsURL,
  assetPath,
  list,
  object,
  timezone,
  dateOnly,
  contentMap,
  invalid,
  version,
  templateDocumentId,
  emailAddress,
} from "./validation.js";

const audit = { createdAt: generatedTimestamp, updatedAt: generatedTimestamp };
const money = object({ amountPaise: integer, currency: choice("INR") });
const paymentStatus = choice(
  "pending",
  "authorized",
  "captured",
  "failed",
  "refunded",
  "partially_refunded",
);
const providerId = (value) =>
  typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/.test(value);
const positive = (value) => integer(value) && value > 0;
const resourceFields = {
  provider: choice("appwrite"),
  bucketId: providerId,
  fileId: providerId,
};
const libraryReference = object({
  ...resourceFields,
  collection: choice("music"),
  fileSize: (value) =>
    positive(value) && value <= backendConfig.media.music.maxBytes,
  mimeType: choice("audio/mpeg"),
});
export const customerMediaReference = object({
  ...resourceFields,
  collection: choice("couple", "gallery"),
  ownerUid: identifier,
  invitationId: slug,
  mediaType: choice("bride", "groom", "gallery", "cover"),
  fileSize: (value) =>
    positive(value) && value < backendConfig.media.gallery.maxBytes,
  mimeType: choice("image/webp"),
  // Manifest arrays cannot contain Firestore transforms. Copy a resolved
  // server-generated timestamp from the trusted future publication reservation.
  createdAt: timestamp,
  width: (value) =>
    positive(value) && value <= backendConfig.media.images.maxWidth,
  height: (value) =>
    positive(value) && value <= backendConfig.media.images.maxHeight,
});
const customerAsset = object({
  slot: choice("bride", "groom", "gallery", "cover"),
  reference: customerMediaReference,
});
export const mediaManifest = (value) =>
  list(customerAsset, 7)(value) &&
  ["bride", "groom", "gallery", "cover"].every(
    (slot) =>
      value.filter((asset) => asset.slot === slot).length <=
      backendConfig.media[slot].maxCount,
  ) &&
  value.every(
    (asset) =>
      asset.reference.mediaType === asset.slot &&
      asset.reference.collection ===
        (["bride", "groom"].includes(asset.slot) ? "couple" : "gallery") &&
      asset.reference.fileSize < backendConfig.media[asset.slot].maxBytes &&
      asset.reference.width * asset.reference.height <=
        backendConfig.media.images.maxPixels,
  ) &&
  new Set(
    value.map(
      (asset) =>
        `${asset.reference.provider}/${asset.reference.bucketId}/${asset.reference.fileId}`,
    ),
  ).size === value.length;

/** Strict required fields and allowlists. No executable code, secrets, drafts,
 * customer blobs, vendor errors, or arbitrary settings maps are accepted.
 * Generated fields allow Admin serverTimestamp sentinels before a trusted write.
 */
export const documentSchemas = Object.freeze({
  users: Object.freeze({
    uid: identifier,
    displayName: text(200, 0),
    email: nullable(emailAddress),
    photoURL: nullable(httpsURL),
    role: choice("customer", "admin"),
    accountStatus: choice("active", "suspended", "closed"),
    ...audit,
    lastLoginAt: generatedTimestamp,
  }),
  templates: Object.freeze({
    templateId: (value) => identifier(value) && text(80)(value),
    version,
    name: text(160),
    category: text(80),
    description: text(4000),
    thumbnail: assetPath,
    pricing: money,
    availability: choice("available", "unavailable", "archived"),
    featured: boolean,
    customizationFeatures: list(
      choice(
        "text",
        "photos",
        "gallery",
        "music",
        "colors",
        "fonts",
        "sections",
        "locale",
      ),
      8,
    ),
    ...audit,
  }),
  invitations: Object.freeze({
    invitationId: slug,
    ownerUid: identifier,
    publicSlug: slug,
    templateId: identifier,
    templateVersion: version,
    content: contentMap,
    appearance: contentMap,
    media: mediaManifest,
    musicTrackId: nullable(identifier),
    eventDate: dateOnly,
    eventDates: list(dateOnly, 100),
    eventTimezone: timezone,
    publicationStatus: choice(
      "publishing",
      "published",
      "expired",
      "cleanupPending",
      "cleanupFailed",
      "unlisted",
      "revoked",
    ),
    publishedAt: nullable(generatedTimestamp),
    expiresAt: timestamp,
    viewCount: integer,
    orderId: identifier,
    ...audit,
  }),
  orders: Object.freeze({
    orderId: identifier,
    customerUid: identifier,
    templateId: identifier,
    templateVersion: version,
    amountPaise: integer,
    currency: choice("INR"),
    orderStatus: choice(
      "created",
      "paid",
      "fulfilled",
      "cancelled",
      "refunded",
    ),
    paymentStatus,
    razorpayOrderId: nullable(text(128)),
    razorpayPaymentId: nullable(text(128)),
    ...audit,
  }),
  payments: Object.freeze({
    paymentId: identifier,
    orderId: identifier,
    customerUid: identifier,
    templateId: identifier,
    templateVersion: version,
    amountPaise: integer,
    currency: choice("INR"),
    paymentStatus,
    razorpayOrderId: text(128),
    razorpayPaymentId: nullable(text(128)),
    ...audit,
  }),
  music: Object.freeze({
    trackId: identifier,
    title: text(160),
    artist: nullable(text(160)),
    media: libraryReference,
    availability: choice("available", "unavailable"),
    shared: choice(true),
    contentHash: (value) =>
      typeof value === "string" && /^[a-f0-9]{64}$/.test(value),
    durationSeconds: (value) => Number.isFinite(value) && value > 0,
    status: choice(
      "uploading",
      "ready",
      "deleting",
      "failed",
      "cleanupPending",
      "deleted",
    ),
    operationId: identifier,
    license: object({
      name: text(160),
      sourceURL: httpsURL,
      rights: text(2000),
      attribution: text(1000, 0),
      approvedBy: identifier,
      approvedAt: generatedTimestamp,
    }),
    ...audit,
  }),
  settings: Object.freeze({
    settingsId: choice("catalog"),
    schemaVersion: choice(1),
    defaultCurrency: choice("INR"),
    catalogEnabled: boolean,
    ...audit,
  }),
  cleanupJobs: Object.freeze({
    jobId: slug,
    invitationId: slug,
    status: choice("pending", "running", "retry", "complete"),
    schemaVersion: choice(1),
    runAfter: timestamp,
    attempts: integer,
    leaseUntil: nullable(timestamp),
    leaseId: nullable(identifier),
    manifestHash: nullable(
      (value) => typeof value === "string" && /^[a-f0-9]{64}$/.test(value),
    ),
    lastErrorKey: nullable(
      choice("mediaDeleteFailed", "contentDeleteFailed", "cleanupUnavailable"),
    ),
    // Minimal retry manifest, never invitation content, names or shared music.
    remainingMedia: list(
      object({
        provider: choice("appwrite"),
        collection: choice("couple", "gallery"),
        bucketId: providerId,
        fileId: providerId,
      }),
      7,
    ),
    completedAt: nullable(generatedTimestamp),
    ...audit,
  }),
});

export function validateDocument(collection, value, documentId) {
  if (collection === "invitations" && value?.publicationStatus === "deleted") {
    if (
      !object({
        invitationId: slug,
        publicSlug: slug,
        publicationStatus: choice("deleted"),
        deletedAt: generatedTimestamp,
        updatedAt: generatedTimestamp,
      })(value) ||
      value.invitationId !== value.publicSlug ||
      (documentId !== undefined && value.invitationId !== documentId)
    )
      invalid();
    return value;
  }
  // Read compatibility only. Legacy final schedules still fail closed if content
  // contains later events; no silent cloud migration or expiration extension.
  if (
    collection === "invitations" &&
    value &&
    !Object.hasOwn(value, "eventDates")
  )
    value = { ...value, eventDates: [value.eventDate] };
  if (
    !Object.hasOwn(collections, collection) ||
    !object(documentSchemas[collection])(value)
  )
    invalid();
  const idField = {
    users: "uid",
    templates: "templateId",
    invitations: "invitationId",
    orders: "orderId",
    payments: "paymentId",
    music: "trackId",
    settings: "settingsId",
    cleanupJobs: "jobId",
  }[collection];
  const expectedId =
    collection === "templates"
      ? templateDocumentId(value.templateId, value.version)
      : value[idField];
  if (documentId !== undefined && expectedId !== documentId) invalid();
  if (
    collection === "invitations" &&
    (value.invitationId !== value.publicSlug ||
      !value.expiresAt.isEqual(
        invitationExpiration(value.eventDate, value.eventTimezone),
      ))
  )
    invalid();
  if (collection === "invitations") {
    if (
      !value.eventDates.length ||
      value.eventDate !==
        finalScheduledEventDate(value.eventDate, value.eventDates) ||
      !value.eventDates.includes(value.eventDate) ||
      new Set(value.eventDates).size !== value.eventDates.length ||
      (["published", "unlisted", "revoked"].includes(value.publicationStatus) &&
        value.publishedAt === null)
    )
      invalid();
    const derived = scheduleFromInvitationContent(
      value.content,
      value.eventTimezone,
      value.eventDate,
    );
    if (
      derived.eventDate !== value.eventDate ||
      derived.eventDates.length !== value.eventDates.length ||
      derived.eventDates.some((date) => !value.eventDates.includes(date))
    )
      invalid();
  }
  if (
    collection === "invitations" &&
    value.media.some(
      ({ reference }) =>
        reference.ownerUid !== value.ownerUid ||
        reference.invitationId !== value.invitationId,
    )
  )
    invalid();
  if (collection === "music" && value.trackId !== value.contentHash) invalid();
  if (
    collection === "cleanupJobs" &&
    (value.jobId !== value.invitationId ||
      new Set(
        value.remainingMedia.map(
          (ref) => `${ref.provider}/${ref.bucketId}/${ref.fileId}`,
        ),
      ).size !== value.remainingMedia.length ||
      (value.status === "running"
        ? !value.leaseId || !value.leaseUntil
        : value.leaseId !== null || value.leaseUntil !== null) ||
      (value.status === "complete"
        ? value.remainingMedia.length !== 0 ||
          value.completedAt === null ||
          value.manifestHash !== null
        : value.completedAt !== null || !value.manifestHash))
  )
    invalid();
  return value;
}
