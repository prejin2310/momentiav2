import "server-only";
import { AggregateField, Timestamp } from "firebase-admin/firestore";
import { dashboardConfig } from "@repo/config";
import { verifyDatabaseSession } from "./repositories.js";
import { collections } from "./collections.js";
import { validateDocument } from "./schemas.js";
import { identifier, invalid } from "./validation.js";
import { isActivePublishedInvitation, invitationSummary } from "./lifecycle.js";
import { safeCustomizationText } from "../security/data.js";

const iso = (value) => value?.toDate().toISOString() ?? null;
function invitationDTO(data) {
  const summary = {
    ...invitationSummary(data),
    publishedAt: iso(data.publishedAt),
    viewCount: data.viewCount,
  };
  if (!isActivePublishedInvitation(data)) return summary;
  const couple =
    data.content.couple ??
    data.content.translations?.en?.couple ??
    data.content.translations?.ml?.couple;
  const names = [
    couple?.firstName ?? couple?.bride?.name,
    couple?.secondName ?? couple?.groom?.name,
  ];
  const title = names.every(
    (name) =>
      typeof name === "string" && name.trim() && safeCustomizationText(name),
  )
    ? names.map((name) => name.trim()).join(" & ")
    : data.content.metadata?.title;
  return {
    ...summary,
    name:
      typeof title === "string" && safeCustomizationText(title)
        ? title.slice(0, 160)
        : null,
    templateId: data.templateId,
    templateVersion: data.templateVersion,
    eventDate: data.eventDate,
    eventTimezone: data.eventTimezone,
    // No customization map, customer image, storage locator, owner or order ID.
  };
}
function orderDTO(data) {
  return {
    orderId: data.orderId,
    templateId: data.templateId,
    templateVersion: data.templateVersion,
    amountPaise: data.amountPaise,
    currency: data.currency,
    orderStatus: data.orderStatus,
    paymentStatus: data.paymentStatus,
    transactionReference: data.razorpayPaymentId,
    createdAt: iso(data.createdAt),
    updatedAt: iso(data.updatedAt),
  };
}
const mapDocument = (collection, snapshot) =>
  validateDocument(collection, snapshot.data(), snapshot.id);

/** Read-only owner dashboard. Each method re-verifies Google, revocation and the
 * active UID profile. Admin role does not broaden these customer queries. */
export function createCustomerDashboard(sessionCookie) {
  async function ownerPage(
    collection,
    ownerField,
    { limit = dashboardConfig.pageSize, afterId = null, group = "all" } = {},
  ) {
    if (
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      limit > 50 ||
      (collection === collections.orders && group !== "all") ||
      !["all", "active", "expired"].includes(group)
    )
      invalid();
    const actor = await verifyDatabaseSession(sessionCookie);
    const base = actor.db.collection(collection);
    let query = base.where(ownerField, "==", actor.profile.uid);
    let sort = collection === collections.orders ? "createdAt" : "updatedAt";
    if (collection === collections.invitations && group !== "all") {
      sort = "expiresAt";
      if (group === "active")
        query = query
          .where("publicationStatus", "==", "published")
          .where("expiresAt", ">", Timestamp.now());
      else
        query = query
          .where("expiresAt", "<=", Timestamp.now())
          .where("publishedAt", ">", Timestamp.fromMillis(0));
    }
    query = query.orderBy(sort, "desc");
    if (group === "expired") query = query.orderBy("publishedAt", "desc");
    query = query.limit(limit);
    if (afterId !== null) {
      if (!identifier(afterId)) invalid();
      const cursor = await base.doc(afterId).get();
      if (!cursor.exists || cursor.data()[ownerField] !== actor.profile.uid)
        invalid();
      query = query.startAfter(cursor);
    }
    const snapshot = await query.get();
    return {
      asOf: new Date().toISOString(),
      items: snapshot.docs.map((doc) => {
        const data = mapDocument(collection, doc);
        return collection === collections.invitations
          ? invitationDTO(data)
          : orderDTO(data);
      }),
      nextCursor: snapshot.size === limit ? snapshot.docs.at(-1).id : null,
    };
  }
  return Object.freeze({
    invitations: (options) =>
      ownerPage(collections.invitations, "ownerUid", options),
    orders: (options) => ownerPage(collections.orders, "customerUid", options),
    async profile() {
      const { profile } = await verifyDatabaseSession(sessionCookie);
      return {
        uid: profile.uid,
        displayName: profile.displayName,
        email: profile.email,
        photoURL: profile.photoURL,
        createdAt: iso(profile.createdAt),
      };
    },
    async overview() {
      const { db, profile } = await verifyDatabaseSession(sessionCookie);
      const now = Timestamp.now();
      const owned = db
        .collection(collections.invitations)
        .where("ownerUid", "==", profile.uid);
      const published = owned.where(
        "publishedAt",
        ">",
        Timestamp.fromMillis(0),
      );
      const [totals, active, expired] = await Promise.all([
        published
          .aggregate({
            published: AggregateField.count(),
            views: AggregateField.sum("viewCount"),
          })
          .get(),
        owned
          .where("publicationStatus", "==", "published")
          .where("expiresAt", ">", now)
          .count()
          .get(),
        published
          .where("expiresAt", "<=", now)
          .orderBy("publishedAt", "asc")
          .orderBy("expiresAt", "asc")
          .count()
          .get(),
      ]);
      const result = {
        published: totals.data().published,
        active: active.data().count,
        expired: expired.data().count,
        views: totals.data().views,
      };
      if (
        !Object.values(result).every(
          (value) => Number.isSafeInteger(value) && value >= 0,
        )
      )
        invalid();
      return { ...result, measuredAt: now.toDate().toISOString() };
    },
  });
}
