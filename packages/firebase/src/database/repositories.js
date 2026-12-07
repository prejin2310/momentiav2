import "server-only";
import { isActivePublishedInvitation, invitationSummary } from "./lifecycle.js";
import { getFirebaseAdmin } from "../server.js";
import { collections } from "./collections.js";
import { documentSchemas, validateDocument } from "./schemas.js";
import { identifier, slug, invalid, templateDocumentId } from "./validation.js";

function forbidden() {
  const error = new Error("Database access denied");
  error.code = "permission-denied";
  throw error;
}
function reference(db, collection, id) {
  if (!identifier(id)) invalid();
  return db.collection(collection).doc(id);
}
async function read(db, collection, id) {
  const snapshot = await reference(db, collection, id).get();
  if (!snapshot.exists) return null;
  const data = snapshot.data();
  // Old profile fields remain private and are never returned by repositories.
  const managed =
    collection === collections.users
      ? Object.fromEntries(
          Object.keys(documentSchemas.users).map((key) => [key, data[key]]),
        )
      : data;
  return validateDocument(collection, managed, id);
}

export async function verifyDatabaseSession(sessionCookie) {
  if (typeof sessionCookie !== "string" || !sessionCookie) forbidden();
  const { auth, db } = getFirebaseAdmin();
  const token = await auth.verifySessionCookie(sessionCookie, true);
  if (token.firebase?.sign_in_provider !== "google.com") forbidden();
  const profile = await read(db, collections.users, token.uid);
  if (!profile || profile.accountStatus !== "active") forbidden();
  return { db, token, profile };
}
function invitationOwnerDTO(data) {
  if (!isActivePublishedInvitation(data)) return invitationSummary(data);
  return {
    ...invitationSummary(data),
    templateId: data.templateId,
    templateVersion: data.templateVersion,
    content: data.content,
    appearance: data.appearance,
    eventDate: data.eventDate,
    eventDates: data.eventDates,
    eventTimezone: data.eventTimezone,
  };
}

/** Verify the raw server cookie on EVERY operation, including revocation and
 * current profile status/role. Never authorize from browser user objects/flags.
 * Read-only foundation: payment/publication/catalog mutations are not exposed.
 */
export function createDatabaseRepositories(sessionCookie) {
  const actor = () => verifyDatabaseSession(sessionCookie);
  async function owned(collection, id, ownerField) {
    const { db, profile } = await actor();
    const data = await read(db, collection, id);
    if (data && data[ownerField] !== profile.uid && profile.role !== "admin")
      forbidden();
    return data && collection === collections.invitations
      ? invitationOwnerDTO(data)
      : data;
  }
  async function admin(collection, id) {
    const { db, profile } = await actor();
    if (profile.role !== "admin") forbidden();
    return read(db, collection, id);
  }
  async function listOwned(
    collection,
    ownerField,
    sortField,
    { limit = 20, afterId = null } = {},
  ) {
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 50) invalid();
    const { db, profile } = await actor();
    let query = db
      .collection(collection)
      .where(ownerField, "==", profile.uid)
      .orderBy(sortField, "desc")
      .limit(limit);
    if (afterId !== null) {
      const cursor = await reference(db, collection, afterId).get();
      if (!cursor.exists || cursor.data()[ownerField] !== profile.uid)
        forbidden();
      query = query.startAfter(cursor);
    }
    const snapshot = await query.get();
    return {
      items: snapshot.docs.map((doc) => {
        const data = validateDocument(collection, doc.data(), doc.id);
        return collection === collections.invitations
          ? invitationOwnerDTO(data)
          : data;
      }),
      nextCursor: snapshot.size === limit ? snapshot.docs.at(-1).id : null,
    };
  }
  return Object.freeze({
    users: Object.freeze({
      get: (uid) => owned(collections.users, uid, "uid"),
    }),
    templates: Object.freeze({
      get: (id, version) =>
        admin(collections.templates, templateDocumentId(id, version)),
    }),
    invitations: Object.freeze({
      get: (id) => owned(collections.invitations, id, "ownerUid"),
      list: (options) =>
        listOwned(collections.invitations, "ownerUid", "updatedAt", options),
    }),
    orders: Object.freeze({
      get: (id) => owned(collections.orders, id, "customerUid"),
      list: (options) =>
        listOwned(collections.orders, "customerUid", "createdAt", options),
    }),
    payments: Object.freeze({ get: (id) => admin(collections.payments, id) }),
    music: Object.freeze({ get: (id) => admin(collections.music, id) }),
    settings: Object.freeze({ get: (id) => admin(collections.settings, id) }),
    cleanupJobs: Object.freeze({
      get: (id) => admin(collections.cleanupJobs, id),
    }),
  });
}

/** Prepared public DTO, no HTTP endpoint. No owner, order, counters, private
 * Appwrite identifiers or account data can cross this allowlist. Media delivery
 * remains pending and must independently check the live invitation and expiry.
 */
export async function getPublicInvitation(publicSlug) {
  if (!slug(publicSlug)) return null;
  let data;
  try {
    data = await read(
      getFirebaseAdmin().db,
      collections.invitations,
      publicSlug,
    );
  } catch (error) {
    if (error.code === "momentia/invalid-document") return null;
    throw error;
  }
  if (!isActivePublishedInvitation(data)) return null;
  return {
    publicSlug: data.publicSlug,
    templateId: data.templateId,
    templateVersion: data.templateVersion,
    content: data.content,
    appearance: data.appearance,
    eventDate: data.eventDate,
    eventDates: data.eventDates,
    eventTimezone: data.eventTimezone,
    expiresAt: data.expiresAt.toDate().toISOString(),
  };
}
