import "server-only";
import { createHmac } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getFirebaseAdmin } from "../server.js";
import { securityConfig, retentionConfig } from "@repo/config";
import { deny } from "./http.js";

/** Caller identity must be server-verified UID or trusted ingress identity.
 * No IP/identity is accepted from an arbitrary forwarded/query header.
 */
export async function limitServerRequests(
  scope,
  identity,
  { mutation = false } = {},
) {
  if (
    !/^[a-z][a-z-]{0,39}$/.test(scope) ||
    typeof identity !== "string" ||
    !identity ||
    identity.length > 512
  )
    deny();
  const secret =
    process.env.SECURITY_RATE_LIMIT_SECRET ||
    process.env.FIREBASE_PRIVATE_KEY ||
    process.env.APPWRITE_API_KEY;
  if (!secret || secret.length < 32) deny("configuration", 503);
  const key = createHmac("sha256", secret)
    .update(`${scope}:${identity}`)
    .digest("hex");
  const db = getFirebaseAdmin().db;
  const ref = db
    .collection("settings")
    .doc("securityRateLimits")
    .collection("windows")
    .doc(key);
  const limit = mutation
    ? securityConfig.mutationLimit
    : securityConfig.readLimit;
  await db.runTransaction(async (tx) => {
    const snapshot = await tx.get(ref),
      data = snapshot.data(),
      now = Date.now();
    if (
      data &&
      (!(data.resetAt instanceof Timestamp) ||
        !Number.isSafeInteger(data.count) ||
        data.count < 0)
    )
      deny("configuration", 503);
    const fresh = !data || !data.resetAt || data.resetAt.toMillis() <= now;
    const count = fresh ? 0 : data.count;
    if (!Number.isSafeInteger(count) || count < 0 || count >= limit)
      deny("rateLimited", 429);
    tx.set(ref, {
      count: count + 1,
      resetAt: fresh
        ? Timestamp.fromMillis(now + securityConfig.rateWindowMs)
        : data.resetAt,
      expireAt: Timestamp.fromMillis(
        now + retentionConfig.rateCounterRetentionHours * 3600000,
      ),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
}
