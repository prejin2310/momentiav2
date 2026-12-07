# Firestore database architecture — Phases 05C/05D

Phase 05C adds contracts and read repositories, plus verified Google profile
persistence. Phase 05D adds the current media/music contracts and server storage
services described below. Neither phase publishes invitations, creates orders/
payments, uploads customer media, schedules cleanup or seeds data. Firestore collections materialize on first
write; no empty collections or sample production records need to be created.

## Entry points and validation

`@repo/firebase/collections` exports the frozen eight-name `collections` map and
is browser-safe. `@repo/firebase/database` imports `server-only` and exports
`documentSchemas`, `validateDocument(collection, data, documentId)`,
`prepareDocument(collection, documentId, fields)`, `templateDocumentId`,
`invitationExpiration`, `synchronizeGoogleCustomer`,
`createDatabaseRepositories(sessionCookie)`, `verifyDatabaseSession` and `getPublicInvitation`.
The Firebase browser barrel never exports Admin/database code. Reuse the existing
Client/Auth initializer; no second Firebase app, credentials or storage provider
is introduced. There is no generic browser or server document-write API.

Schemas require all listed fields and reject unknown fields. IDs are bounded,
nonempty single path segments; versions are bounded URL-safe identifiers. Slugs
are 8–80 lowercase letters/digits/hyphens, beginning/ending with a letter/digit.
Prices are nonnegative safe integers in paise, always INR (never floating rupees).
Nullable fields must be present with `null` when unavailable. Booleans are actual
booleans; enumerations are closed. URL metadata permits HTTPS without credentials;
thumbnails also permit root-relative local asset paths. Actual template code,
components and design assets stay in `packages/themes` and `packages/theme-engine`.
Firestore metadata never supplies executable code or dynamic imports.

`createdAt`, `updatedAt`, `lastLoginAt`, `publishedAt` and future cleanup completion
times are generated with Admin `FieldValue.serverTimestamp()`, not client dates.
Validators accept either resolved Admin `Timestamp` values or the exact server
timestamp sentinel for generated fields. `prepareDocument` replaces creation/update
timestamps, and login/publication timestamps where relevant; it only prepares data
and grants no permission to write. Future updates must preserve `createdAt` and
set `updatedAt` with a server timestamp. Event dates, computed expiration, cleanup
run/lease times are domain values, stored as dates or absolute Admin timestamps.

## Collections and fields

All documents include `createdAt` and `updatedAt`. No cloud `drafts` collection, nested drafts or media blob documents
are allowed.

| Collection / document ID           | Required fields beyond audit timestamps                                                                                                                                                                                                                                            |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users/{uid}`                      | `uid`, `displayName` (0–200 chars), `email` (nullable, max 320), `photoURL` (nullable HTTPS), `role`, `accountStatus`, `lastLoginAt`                                                                                                                                               |
| `templates/{templateId}@{version}` | `templateId` (max 80), `version` (max 40), `name` (max 160), `category` (max 80), `description` (max 4000), `thumbnail`, `pricing: {amountPaise, currency}`, `availability`, `featured`, `customizationFeatures`                                                                   |
| `invitations/{publicSlug}`         | `invitationId`, `ownerUid`, `publicSlug`, `templateId`, `templateVersion`, `content`, `appearance`, `media`, `musicTrackId` (nullable), `eventDate` (final scheduled date), `eventDates`, `eventTimezone`, `publicationStatus`, `publishedAt`, `expiresAt`, `viewCount`, `orderId` |
| `orders/{orderId}`                 | `orderId`, `customerUid`, `templateId`, `templateVersion`, `amountPaise`, `currency`, `orderStatus`, `paymentStatus`, `razorpayOrderId` (nullable), `razorpayPaymentId` (nullable)                                                                                                 |
| `payments/{paymentId}`             | `paymentId`, `orderId`, `customerUid`, `templateId`, `templateVersion`, `amountPaise`, `currency`, `paymentStatus`, `razorpayOrderId`, `razorpayPaymentId` (nullable)                                                                                                              |
| `music/{trackId}`                  | `trackId` (SHA-256 content hash), `title` (max 160), `artist` (nullable, max 160), `media`, `availability`, `shared: true`, `contentHash`, `durationSeconds`, `status`, `operationId`, `license`                                                                                   |
| `settings/catalog`                 | `settingsId: "catalog"`, `schemaVersion: 1`, `defaultCurrency: "INR"`, `catalogEnabled`                                                                                                                                                                                            |
| `cleanupJobs/{invitationId}`       | `jobId`, `invitationId`, `status`, `runAfter`, `schemaVersion: 1`, `attempts`, `leaseId` (nullable), `leaseUntil` (nullable), `manifestHash` (nullable), `lastErrorKey` (nullable), `remainingMedia`, `completedAt` (nullable)                                                     |

Document IDs must match their embedded IDs. Invitation ID and public slug are the
same immutable identifier, so a single document path guarantees slug uniqueness
without a check-then-write query. Future publishing must use transactional
`create`, never overwrite an occupied slug. Generate an unguessable random suffix
without customer names; handle collisions with retry. Order/payment IDs must be
opaque random IDs; provider references are separate fields. Versions use separate
metadata documents, preserving older invitations' references. Never mutate an
already-published version's rendering contract; ship a new version instead.

### Enumerations

- User roles: `customer`, `admin`. Account status: `active`, `suspended`, `closed`.
- Template availability: `available`, `unavailable`, `archived`. Features:
  `text`, `photos`, `gallery`, `music`, `colors`, `fonts`, `sections`, `locale`.
  Feature flags describe metadata, not an upload permission or media policy.
- Invitation lifecycle: `publishing`, `published`, `expired`, `cleanupPending`,
  `cleanupFailed`, `deleted`. Legacy `unlisted`/`revoked` remain private. Publishing
  is a future verified-paid reservation, never a local draft or preview. No
  publishing workflow is implemented. Only active published records return content;
  other owner reads return ID/status/expiry summaries. Deleted records use a minimal
  marker rather than the full invitation schema.
- Order status: `created`, `paid`, `fulfilled`, `cancelled`, `refunded`.
- Payment status: `pending`, `authorized`, `captured`, `failed`, `refunded`,
  `partially_refunded`. Only trusted future server operations may transition it.
- Music availability: `available`, `unavailable`.
- Music lifecycle: `uploading`, `ready`, `deleting`, `failed`, `cleanupPending`,
  `deleted`. Only ready/available tracks are delivered. These are admin operations,
  separate from payment and invitation publication status.
- Cleanup status: `pending`, `running`, `retry`, `complete`. Safe error keys:
  `mediaDeleteFailed`, `contentDeleteFailed`, `cleanupUnavailable`; never SDK text.

### Content, media and relationships

`content` and `appearance` are bounded plain JSON maps (max 200,000 UTF-8 bytes
each, depth 16, 10,000 nodes, arrays max 200, individual strings max 20,000).
Functions, special objects, unsafe prototype keys, blob/data URL values and
nonfinite numbers are rejected. These are structural limits, not HTML sanitization
or template validation. Before publication, validate against the exact installed
template ID/version schema and server media allowlist; enforce a combined document
size below Firestore's limit. Render text safely and validate any template URL
fields. Never persist account/private metadata in public content maps.

`invitations.media` is an array of `{slot, reference}`. Cleanup job remainingMedia
uses minimal provider locators instead, as described in DATA_RETENTION.md. Slots: bride,
groom, gallery, and cover when explicitly supported. Phase 05D replaces the earlier compact reference with:

```js
{
  provider: "appwrite", collection: "couple" /* or "gallery" */,
  bucketId, fileId, ownerUid, invitationId,
  mediaType: "bride" /* or "groom" / "gallery" / "cover" */,
  fileSize, mimeType: "image/webp", width, height, createdAt
}
```

`bucketId`/`fileId` are bounded Appwrite identifiers (up to 36 characters), and
generated file IDs are random UUIDs without names/emails. `createdAt` is a resolved
Admin server timestamp copied from a trusted future publishing reservation created
with `FieldValue.serverTimestamp()`. Firestore transforms cannot be nested in arrays;
the media reference validator rejects unresolved sentinels. Never accept creation
time from request data or replace it with a local clock. Manifest owner/invitation IDs must match the containing invitation;
cleanup targets are derived only from that verified invitation manifest. Type must match slot and bucket
group. Each image is strictly below 400,000 bytes, with at most one bride, one groom and
four gallery images and one supported cover. Bride/groom use the couple bucket;
gallery/cover use the gallery bucket. Customer manifests have at most seven files.
Width/height are positive integers at most 4096, with at most
16,777,216 pixels. Duplicate provider/bucket/file references are rejected. These
limits supersede the earlier image ceilings. No customer URLs, tokens,
original filenames, bytes or signed URLs are stored. Storage services independently
validate decoded WebP bytes, dimensions and code-owned template restrictions.

`music.media` is `{provider: "appwrite", collection: "music", bucketId, fileId,
fileSize, mimeType: "audio/mpeg"}`, at most 5,000,000 bytes. Invitation `musicTrackId`
refers to `music`, outside the customer manifest. Shared music must never enter
cleanup manifests. No customer custom-music uploads are allowed.

`music.trackId` equals its 64-character lowercase SHA-256 `contentHash`; a transaction
reserves this document before upload to deduplicate exact file bytes. `operationId`
binds lifecycle transitions to the upload reservation and its random file ID.
`durationSeconds` is a finite positive number from actual MPEG Layer 3 parsing.
`license` requires `{name, sourceURL, rights, attribution, approvedBy, approvedAt}`:
HTTPS source, nonempty rights, nullable artist but present attribution (may be empty),
verified admin approver UID and server-generated approval timestamp. Existing
title/artist/shared/availability/audit fields remain required. Failed operations
retain private locators for recovery; deletion leaves a minimal metadata tombstone,
with no customer content. License/lifecycle retention requires operational policy.
No sample tracks or production records were inserted.

Legacy compact references/music documents fail current validation. If any real
records predate this contract, operators must explicitly migrate and verify them
before enabling reads; no inferred ownership, automatic migration or broad client
compatibility writes are provided. No customer upload endpoint is enabled.

`ownerUid`/`customerUid` refer to `users/{uid}` (Firebase identity UID).
Invitations and orders refer to the matching versioned template metadata;
invitation `orderId` refers to the paid order. Payments refer to an order and its
same customer/template/amount/currency. Firestore does not enforce foreign keys:
future trusted transactional services must enforce existence, matching ownership,
authoritative pricing, captured payment, provider-reference uniqueness, replay
protection and idempotency. Schemas and Admin access do not prove payment.
No Razorpay signature, secret, card data or full provider payload is stored here.

Settings intentionally have a narrow catalog contract, not arbitrary secret or
business-policy maps. `backendConfig` remains authoritative for retention and
upload ceilings. Phase 05D additionally defines a private operational subcollection
`settings/securityRateLimits/windows/{HMAC}` outside the catalog document schema.
The limiter alone writes `{count, resetAt, expireAt, updatedAt}`. Count is a bounded
nonnegative integer, resetAt/expireAt are server-computed Admin timestamps, and
updatedAt uses serverTimestamp. HMAC keys use a server secret and verified UID or
future trusted-ingress identity; raw IDs/IPs are not stored. Windows enforce 60
reads or 10 admin mutations per scope/identity per minute. ExpireAt marks a 24-hour
retention target, not automatic deletion. Configure an optional collection-group
`windows` TTL/maintenance policy manually; invitation TTL remains disabled.
No parent settings document or new top-level collection is needed. All client
subcollection access remains denied. New settings contracts require explicit review.

## Google customer profile lifecycle

Both apps share the same session POST implementation in `@repo/auth/server`.
Popup and completed redirect sign-ins both exchange a session, including a
redirect returning to an existing same-UID cookie, so profile login timestamps refresh.
After CSRF checks, `synchronizeGoogleCustomer(idToken)` independently verifies the
Google token, revocation and recent authentication before touching Firestore.
A transaction reads `users/{verifiedUid}` and creates it exactly once with role
`customer`, status `active`, verified identity fields and server timestamps.
Concurrent logins on web/Studio retry against that same UID document.

Later logins update `updatedAt`/`lastLoginAt`, fill missing identity fields, and
preserve existing nonempty profile information, role, status and `createdAt`.
Known required fields missing from legacy profiles are backfilled; existing
legacy extra fields (for example WhatsApp) are left intact but excluded from the
managed repository API. Malformed required fields/UIDs fail closed rather than
silently changing privileges. No email-based duplicate profiles are created.
There is no client profile editing API. Customer claims/body fields cannot set
role or status. Admin promotion/status changes remain controlled manual operations.
If profile synchronization fails, no new server session cookie is set; the user
gets the existing safe auth availability error and can retry. Nothing uploads.

Verified server session access also checks current profile status. Suspended or
closed profiles cannot create or use application sessions; role changes are read
afresh by repositories. Login timestamps reflect successful session exchanges,
including retries; they are not an audit ledger of distinct Google interactions.
The existing profile UI continues displaying verified Google identity.

## Repository access

`getSessionRepositories(app)` from `@repo/auth/server` reads the owning app's
HttpOnly cookie and returns repositories. Every method verifies the cookie with
revocation checking, Google provider and an active current profile. No caller
passes an arbitrary actor object or client role as proof of authorization.

- Users: owner/admin get; returns only the managed fields.
- Invitations: owner/admin get; owner-scoped `list({limit = 20, afterId = null})`.
- Orders: owner/admin get; owner-scoped list with the same pagination contract.
- Templates: admin `get(templateId, version)`.
- Payments, music, settings, cleanup jobs: admin get only.

Phase 05D adds separate `@repo/storage/server` services for authorized library
reads/admin writes and media access/recovery. These do not widen generic database
repository permissions. See [Appwrite services](APPWRITE_SETUP.md).

Lists are capped at 50, return `{items, nextCursor}`, and use document snapshot
cursors plus stable ordered queries. Cursors must belong to the same customer.
No unbounded scans, generic writes, payment transitions, cloud draft operations,
publication endpoints, counter updates or cleanup execution are provided.

`getPublicInvitation(slug)` is a prepared Node.js read function, not a route.
It returns null unless the record is published and unexpired. Its explicit DTO is
limited to `publicSlug`, `templateId`, `templateVersion`, `content`, `appearance`,
`eventDate` (final date), `eventDates`, `eventTimezone`, `expiresAt` (ISO). It excludes UID, order/payment IDs,
private Appwrite references, account data, timestamps other than expiry and view
counters. Future media delivery must independently authorize live references;
future public routes must use no-store or expiry-bounded caching and avoid search
indexing private celebrations. There is no public collection listing.

## Expiration and retention

`invitationExpiration(eventDate, eventTimezone)` resolves midnight on the date
seven calendar days after the final scheduled `eventDate`, in the explicit IANA timezone. Example:
2026-12-06 in Asia/Kolkata expires at 2026-12-13T00:00:00+05:30. This is a local
date rule, not event time plus 168 hours; DST can change the elapsed hours.
The helper rejects invalid dates/zones or nonexistent local midnight boundaries.
Invitation validation requires `expiresAt` to equal this computed timestamp.
Expiry does not depend on eventual cleanup execution. Calendar dates are bounded
to 2000-01-01 through 9999-12-24 to leave room for the seven-day offset.

Future idempotent cleanup uses one job per invitation, leases/retries with a
minimal customer-media manifest, deletes Appwrite files and personal invitation
content, then drops retry references. The minimal job marker must not retain
names/content/photos. `remainingMedia` now accepts only minimal couple/gallery locators, never shared music. Do not enable
Firestore TTL as a substitute: deleting the invitation first would lose the media
manifest and cannot remove Appwrite assets. No TTL or scheduler is enabled here.
Keep necessary order/payment accounting records separate from personal invitation
content. Accounting, account, completed-job, backup and log retention periods
require manual policy/legal approval; no statutory duration is invented.

## Security rules

`packages/firebase/firestore.rules` denies all client writes, including profile
creation, roles, prices, payment status, counters and publication status. An
Google-authenticated active owner may get their own profile. Active owners may get their own
orders and query only their own orders with an explicit limit 1-50. All
invitation client reads are denied; verified server DTOs redact expired content.
Queries must include the matching owner UID filter: rules are not filters.
All payments, cleanup jobs, catalog metadata, settings, unknown paths and
subcollections are denied. Admin browser sessions have no rules bypass.
Public invitation documents are never directly readable from the browser.

Admin SDK bypasses Firestore rules; server verification, ownership and business
policy remain mandatory. Restrict service-account IAM and keep credentials out of
client entry points. Rules cannot redact document fields, hence the explicit
server DTO. See Firebase's [field access guidance](https://firebase.google.com/docs/firestore/security/rules-fields)
and [transaction contract](https://firebase.google.com/docs/firestore/manage-data/transactions).

## Indexes and manual Firebase Console setup

`packages/firebase/firestore.indexes.json` prepares these collection-scope queries:

| Collection  | Fields in index order                               |
| ----------- | --------------------------------------------------- |
| templates   | availability ASC, category ASC, name ASC            |
| templates   | availability ASC, featured ASC, name ASC            |
| invitations | ownerUid ASC, updatedAt DESC                        |
| invitations | ownerUid ASC, publicationStatus ASC, updatedAt DESC |
| invitations | publicationStatus ASC, expiresAt ASC                |
| orders      | customerUid ASC, createdAt DESC                     |
| payments    | orderId ASC, createdAt DESC                         |
| music       | availability ASC, title ASC                         |
| music       | availability ASC, status ASC, title ASC             |
| cleanupJobs | status ASC, runAfter ASC                            |

Unfiltered owner lists and the Phase 05D ready/available music library are wired;
catalog/status/expiry/payment/cleanup
queries are future query contracts, not active workflows. Equality lookups on
Razorpay references use normal single-field indexes; those indexes are not unique.
ID/slug/version reads use document paths. User/settings gets need no composite.
Index exemptions remove all indexing on invitation content/appearance/media,
cleanup retry manifests/errors and user displayName/email/photoURL. Avoid indexing
large maps, arrays and personal fields that no query needs.

Manual operator steps, separately in development and production:

1. Create/confirm Firestore Native mode/default database, location and billing in
   the existing Firebase project. Do not create fake records or a cloud draft collection.
2. Review and publish the new rules in Console; these replace the old client profile
   write rules. Leaving old rules deployed would leave the old profile write path open.
3. Create the ten composite indexes above and matching single-field exemptions;
   wait for indexes to become ready before enabling future list screens.
4. Give the app server identity least-privilege Firestore read/write IAM required
   for profile transactions, alongside its existing Firebase Auth permissions.
   Confirm both app environments point at the same environment-specific project.
5. Keep Appwrite buckets private, Google domains/origins configured and shared
   music protected as described in the setup guides. No Firebase Storage setup.
6. Define backup/log/accounting retention, privileged role management and future
   cleanup scheduling operationally before publishing. Keep TTL/schedules disabled
   until cleanup coordination exists.

No rules, indexes, IAM, provider configuration or cloud data were deployed by this
phase. Tests and build verification were intentionally skipped as requested.

Phase 05D leaves Firestore rules unchanged: all direct music, settings and cleanup
access remains denied; the authenticated music routes return safe DTOs/bytes through
Admin-verified services. Manually review service-account permissions for real music
and rate-window transactions. No rules, indexes, TTL or IAM were deployed.

## Phase 05C file inventory

| Files created or modified                              | Responsibility                                                                             |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `packages/firebase/src/database/collections.js`        | Eight collection constants; browser-safe entry point                                       |
| `packages/firebase/src/database/validation.js`         | Reusable bounded field, JSON, URL, date and ID validation                                  |
| `packages/firebase/src/database/schemas.js`            | Eight required document schemas and cross-field checks                                     |
| `packages/firebase/src/database/documents.js`          | Server-timestamp document preparation without writes                                       |
| `packages/firebase/src/database/expiration.js`         | Timezone-aware seven-calendar-day expiration                                               |
| `packages/firebase/src/database/profiles.js`           | Verified Google UID transaction; preserve existing profile data                            |
| `packages/firebase/src/database/repositories.js`       | Verified server reads, owner pagination and public DTO                                     |
| `packages/firebase/src/database/index.js`              | Explicit server-only database exports                                                      |
| `packages/firebase/package.json`                       | Separate database and collection export paths                                              |
| `packages/firebase/firestore.rules`                    | Deny-by-default rules; owner reads, no client writes                                       |
| `packages/firebase/firestore.indexes.json`             | Nine composite indexes and eight field exemptions                                          |
| `packages/auth/src/server.js`                          | Profile synchronization before session cookie; active-profile checks and repository access |
| `packages/auth/src/AuthProvider.jsx`                   | Completed redirect logins exchange a session even with an existing same-UID cookie         |
| `packages/content/src/studio.content.js`               | Privacy statements, deletion warning and local-save hint                                   |
| `packages/content/src/faq.content.js`                  | Privacy-first creation marketing explanation                                               |
| `apps/editor/components/studio/DraftPrivacyNotice.jsx` | Reused Studio privacy explanation                                                          |
| `apps/editor/components/studio/DraftManager.jsx`       | Privacy notice in local drafts dialog                                                      |
| `apps/editor/components/studio/StudioGuide.jsx`        | Privacy notice in welcome guide                                                            |
| `apps/editor/components/studio/StudioInspector.jsx`    | Privacy notice in workspace Settings                                                       |
| `docs/DATABASE_SCHEMA.md`                              | Schemas, relationships, repositories, rules, indexes and manual steps                      |
| `docs/PRIVACY_ARCHITECTURE.md`                         | Core product/privacy requirements and future retention workflow                            |
| `docs/ARCHITECTURE.md`                                 | Phase 05C ownership and superseded foundation boundaries                                   |
| `docs/AUTHENTICATION.md`                               | Server profile persistence and current account checks                                      |
| `docs/FIREBASE_SETUP.md`                               | Updated rules, IAM and index setup references                                              |
| `AGENTS.md`                                            | Phase 05C persistence/privacy requirements; superseded profile restriction                 |
| `.agents/skills/momentia-components/SKILL.md`          | Server persistence and UI/privacy boundaries                                               |
| `.agents/skills/momentia-design/SKILL.md`              | Preserve privacy messaging and existing scrapbook UI                                       |

Focused ESLint was run on changed JavaScript/JSX with no errors. Existing auth
environment, effect-cleanup and navigation warnings remain, along with the Next
root-directory configuration notice. No Turbo configuration changes were made.
Tests and builds were not run.

## Phase 05G current schema and access changes

This section supersedes historical Phase 05C/05D lifecycle/cleanup assumptions.
See [SECURITY.md](SECURITY.md) and [DATA_RETENTION.md](DATA_RETENTION.md) for the
complete current contract and file inventory. No data/rules/indexes were deployed.

- Invitations require `eventDates` (1-100 unique real dates), with `eventDate`
  equal to the final content-derived scheduled date. Expiry is its timezone-aware
  midnight plus seven calendar dates. Known primary/event/localized/end-date paths
  are checked; client expiresAt is never authoritative. Missing legacy eventDates
  can read as one date only if content/schedule/expiry are consistent; no automatic
  cloud migration or extension occurs.
- Lifecycle values are publishing/published/expired/cleanupPending/cleanupFailed/
  deleted, with legacy private unlisted/revoked. Publishing is future paid-server
  state, never a draft. PublishedAt may be null before publication; actual audit
  timestamps still use serverTimestamp. State transition validation is centralized.
- Deleted invitation documents use exactly `{invitationId, publicSlug,
publicationStatus: "deleted", deletedAt, updatedAt}`. They contain no UID,
  content, appearance, media, music, order, template or event data. Their opaque
  path reserves the slug. They cannot be republished through allowed transitions.
- Cleanup jobs additionally require `schemaVersion: 1`, `leaseId` and
  `manifestHash`. RemainingMedia is now only up to seven `{provider, collection,
bucketId, fileId}` couple/gallery locators, not the rich invitation media shape.
  Hash/runAfter bind the immutable original manifest/expiry; leased execution is
  fenced. Complete jobs have no locators/hash/lease/error, only operational fields.
  Legacy rich job schemas fail closed for manual reconciliation.
- Private counters now use `settings/securityRateLimits/windows/{HMAC}`. Old media
  rate-window rows are no longer written. Optional windows TTL/maintenance remains
  a manual decision and does not apply to invitations or cleanup manifests.
- Source rules require Google-authenticated active profile owners for own profile/
  bounded own-order reads. All direct invitation reads and all browser writes are
  denied. Owner APIs return active approved content or minimal inactive summaries;
  public reads/media reject all expired/non-published states. Admin SDK still needs
  current server authentication, role/ownership checks and least-privilege IAM.

The existing ten composite indexes are sufficient: expiry scans use the normal
expiresAt index and job retries use status/runAfter. Existing content/media/PII
index exemptions remain. No new index or invitation TTL was enabled. Cleanup is
hard-disabled until Phase 09; no live customer/transaction/shared-library deletion
was performed. Exact accounting/backup/log/audit retention remains unapproved.

## Phase 06 read-only dashboard contracts and indexes

[Customer dashboard](CUSTOMER_DASHBOARD.md) adds createCustomerDashboard through
@repo/firebase/database. Its per-operation verified Google/active-profile queries
are always scoped to the session UID, including administrators. It exposes no
writes. Active invitation metadata is a narrow allowlist; inactive records expose
only ID/status/expiry plus non-content publication timestamp and view count.
Existing generic repository summary contracts are unchanged. No cloud drafts or
payment record access were added. Orders are read from trusted owner order records.

Firestore native count/sum aggregations return retained previously published count,
active count, expired count and sum(viewCount); deleted ownerless markers are excluded.
Five additional invitation indexes support dashboard aggregates/active and expired
cursor lists, bringing source composites to 15. Their exact field ordering and
manual setup are listed in CUSTOMER_DASHBOARD.md. No deployment or rules change
occurred; direct invitation browser reads and all privilege/payment/publication
writes remain denied. Existing strict schemas, server timestamps and final-event
seven-day timezone expiration remain in force.

