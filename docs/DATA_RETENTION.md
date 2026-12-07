# Data retention and invitation lifecycle - Phase 05G

This is an implementation/operational contract, not an approved public legal
policy. Cleanup execution is hard-disabled; its actual scheduler is Phase 09.
No destructive cloud operation, schedule, TTL or data migration was run here.

## Central policy

`retentionConfig` in `packages/config/src/retention.config.js` is authoritative.
Existing `backendConfig.retention` aliases that same frozen object.

| Data                                  | Current/future treatment                                                                                                                                        |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local Studio drafts/photos            | Retained on the device until explicit customer deletion, browser site-data clearing/eviction or loss of browser access; no cloud sync or automatic age deletion |
| Published invitation access           | Denied at midnight seven calendar days after the final scheduled event date, in the configured event timezone                                                   |
| Customer Appwrite photos              | Future expiration cleanup deletes only associated private customer files, with retry/checkpointing                                                              |
| Personal Firestore invitation content | Future cleanup replaces the complete document with a minimal deleted marker after media deletion                                                                |
| Shared licensed music                 | Retained independently; no individual invitation cleanup deletes it                                                                                             |
| Template code/shared art              | Retained in code-owned theme assets; never a customer deletion target                                                                                           |
| Orders/payments/accounting            | Kept separately; no invitation cleanup mutation/deletion; applicable legal/operational duration requires approval                                               |
| Cleanup audit                         | Minimal operational marker/counters/timestamps only; completed-audit purge duration requires approval                                                           |
| Rate windows                          | One-minute limits and a 24-hour expiry marker; manual maintenance/optional counter TTL still required                                                           |
| Accounts, backups and error logs      | Exact retention remains unapproved; do not invent a duration or promise erasure without implementation                                                          |

`accountingRetentionDays`, `accountRetentionDays`, `completedCleanupAuditDays`,
`backupRetentionDays` and `errorLogRetentionDays` remain null. This intentionally
blocks any claim of a finalized legal schedule. The operator must approve criteria,
legal holds, access rights and backup/log handling before launch. Do not copy
invitation names/content/photos into transaction records or operational logs.

## Final-event expiration

`invitationExpiration(eventDate, eventTimezone)` retains the calendar-aware
midnight calculation. It adds seven to the local calendar date, not 168 UTC hours.
IANA zones and real dates are validated; a nonexistent target local midnight is
rejected rather than silently shifted. For example, a final event on 2026-12-06
in Asia/Kolkata expires at 2026-12-13T00:00:00+05:30.

`deriveInvitationSchedule({eventDate, eventDates, eventTimezone})` prepares a
unique bounded schedule and chooses the latest date. `scheduleFromInvitationContent`
extracts only known approved paths: wedding date/start/end datetime, root event
items, and English/Malayalam localized event items, including explicit end dates/
datetimes. Datetimes must carry an offset and are converted to calendar dates in
the configured invitation timezone. It never recursively treats personal dates,
such as birthdays/family history, as event scheduling fields. New template event
paths/languages require an explicit server extraction update before publishing.

Current invitation contracts add `eventDates` (1-100 unique dates). `eventDate` is
the final date and must equal the maximum. `expiresAt` must equal the timezone-aware
computed cutoff; schedule dates must match the approved content-derived dates.
Missing legacy eventDates can read as a single-date schedule only when consistent;
records with later content events or mismatched expiry fail closed. No expiration
was extended and no legacy cloud data was migrated in this phase.

Customers may edit dates in **local drafts**. There is no server date-update API
and all browser publication/date/expiration writes are denied. Future paid
publishing must validate the exact template, derive the complete final schedule
server-side and freeze dates/expiry/asset identity. It must never accept an arbitrary
client expiresAt or revive/reuse an expired/deleted invitation identity. Admin SDK
changes remain privileged, with operational controls outside client rules.

## Lifecycle states

The centralized invitationStatuses/invitationLifecycle values are:

| Stored value   | Meaning                                                                           |
| -------------- | --------------------------------------------------------------------------------- |
| publishing     | Future verified-paid publication reservation; not a local draft or public content |
| published      | Approved publication, public only before expiresAt                                |
| expired        | Access expired; customer data awaits cleanup                                      |
| cleanupPending | A future cleanup worker has claimed the expired invitation                        |
| cleanupFailed  | A partial/failed cleanup needs retry; access stays denied                         |
| deleted        | Minimal non-public marker remains, with no personal content or media              |

Legacy unlisted/revoked remain recognized as non-public states and can expire into
cleanup; they cannot re-enter published through the provided transition validator.
There is no generic lifecycle-write endpoint or implemented publisher. The allowed
transition helper validates publishing -> published/expired, published -> expired
(or legacy hiding), expired -> cleanupPending, cleanupPending -> cleanupFailed/
deleted, and cleanupFailed -> cleanupPending. Deleted is terminal. Cleanup/expired
transitions require the cutoff to have passed; publishing cannot finalize after it.
PublishedAt can be null before actual publication; generated audit timestamps use
Firebase serverTimestamp. No server status is synchronized into IndexedDB drafts.

`isActivePublishedInvitation` and `isExpiredInvitation` govern read-time access.
Even when a stored status still says published because the scheduler has not run,
the clock cutoff denies content/media immediately. Owner repositories return only
ID/status/expiry summaries outside active publication; public helpers return null.
Private media checks status/time again after the provider download/metadata read.

## Reusable cleanup services - disabled

`createInvitationCleanup(sessionCookie)` is a server-only admin-verified service
in `@repo/storage/server`. It exposes:

- `findExpired({limit, afterId})`: bounded expiresAt query, returning only IDs,
  statuses and expiry timestamps. No customer content/media is returned.
- `findDueJobs({limit, afterId})`: bounded cursor-paginated pending/retry/running query and safe lease flags,
  also covering durable jobs whose original invitation is missing.
- `plan(invitationId)`: read-only eligibility/file-count/status plan without private
  provider locators or personal content.
- `run(invitationId)`: fully implemented retryable coordinator behind **both**
  `retentionConfig.cleanup.enabled === true` and server
  `MOMENTIA_CLEANUP_ENABLED === "true"`.

The code flag is false. Setting an environment variable or request flag alone
cannot enable execution. No HTTP cleanup endpoint, cron, queue runner or schedule
is mounted. The old deleteExpiredInvitationMedia entry delegates to this gated
coordinator, so it is not an alternate live deletion path. Non-destructive plans/
scans still require a current active admin session and rate limits. None were run
against live records as part of this phase.

When reviewed/enabled in Phase 09, the coordinator:

1. Verifies admin identity and expired schema/timezone schedule. A Firestore
   transaction reads the invitation/job, rejects active leases/unexpired data and
   claims a random lease ID with a 120-second deadline and attempt counter.
2. Marks the expired invitation cleanupPending before any provider deletion.
   Publication cannot become visible while cleanup is pending/failed.
3. Captures an immutable hash of the customer manifest and minimal retry locators.
   Before each file it verifies the lease, status, expiration and unchanged manifest,
   then renews the lease. Provider collection/bucket checks refuse shared music.
4. Deletes one private couple/gallery file with the existing bounded transient
   retry/backoff adapter. File 404 is success. A fenced transaction checkpoints
   removal of that locator only after deletion succeeds.
5. Retries safely after partial deletion or process loss. If a provider deletion
   succeeded but checkpointing failed, the next attempt sees 404 and continues.
   Expired leases may be reclaimed; stale workers cannot overwrite a newer lease.
   File IDs must stay immutable and never be reused, making late duplicate deletes
   harmless. A lost final commit response is reconciled against completed state.
6. Once remainingMedia is empty, one transaction replaces the entire invitation
   with the deleted marker and completes the job, clearing locators/hash/lease/error.
   Orders, payments, users, shared music and template assets are never deletion targets.

If a step fails, the job becomes retry with a fixed error key and the invitation
becomes cleanupFailed. If Firestore is unavailable even for failure recording,
the durable running lease/manifest remains recoverable after lease expiry. There
is no raw exception/content in audit data. Retryable errors expose only safe keys.
An intentionally deleted/minimal invitation with a still-pending trusted job can
finish orphan media cleanup from the protected locators. Unknown schemas, changed
manifests or inconsistent dates block deletion for manual reconciliation.

### Minimal persisted records

Deleted invitation marker:

```js
{ invitationId, publicSlug, publicationStatus: "deleted", deletedAt, updatedAt }
```

There is no owner UID, name, event date, template, content, appearance, photo,
musicTrackId or order reference. Keeping the opaque slug path prevents accidental
republication/reuse. The accounting relationship stays in necessary order/payment
records, not a retained copy of the invitation.

Cleanup jobs retain required operational fields: jobId/invitationId, schemaVersion
1, pending/running/retry/complete status, runAfter, attempts, leaseId/leaseUntil,
manifestHash, fixed lastErrorKey, remainingMedia, completedAt and audit timestamps.
RemainingMedia is at most seven `{provider, collection, bucketId, fileId}` locators
for couple/gallery only, with no UID, dimensions, content, names, original filenames,
credentials or shared music. Its purpose is deletion retry, not customer preview.
ManifestHash must match the original immutable manifest while cleanup runs. On
completion it is null, locators empty and lease cleared. runAfter/completedAt allow
operational deletion-lag review; final purge criteria still need approval.

Legacy rich cleanup manifests do not silently migrate to this contract. Operators
must verify ownership/bucket/expiration before any approved migration. Current
source schema changes do not mutate cloud records or seed sample jobs.

## Public experience and caches

`/invitation-expired` renders shared ExpiredInvitation with exactly:

> This moment has been celebrated.

> This invitation is no longer available. Thank you for being part of the celebration.

The page is generic, dynamic/no-store/noindex and fetches no customer record.
Future guest routes must check active DTO/media helpers before returning content,
use this view without embedding expired names/photos and avoid public listing or
indexing. There is no complete guest/publishing route yet. Current private/no-store
responses do not rely on a cleanup worker to invalidate access.

Before introducing CDN, service-worker or transformed-image caching, add explicit
purge/invalidation for every invitation/variant on expiry, revoke and deletion.
Storage deletion alone is not cache invalidation. Do not cache authorization or
content past the cutoff. Bytes already downloaded by guests cannot be recalled.
Backup/log deletion is a separate approved operational workflow; do not claim
that replacing one document deletes copies in provider backups or recipients' files.

## Phase 09 and pending operator decisions

- Review and deploy rules/indexes/IAM manually, Google-only auth, private Appwrite
  grants, strict photo/MP3 limits, trusted ingress and safe logging. No change was
  deployed here. Existing cleanup status/runAfter index supports due-job scans.
- Keep both execution gates disabled now. Phase 09 must add trusted workload
  authorization and scheduling; do not put human Google session cookies in cron
  URLs or use request/body role flags as service identity.
- Validate failure/lease/transaction/provider scenarios and choose scheduler
  backoff, workload budgets, concurrency, alerts and missing-record reconciliation
  before activation. Scans are bounded and not a bulk-delete command.
- Inventory every personal-data location, replica, backup and future subcollection
  before promising complete retention enforcement. There are currently no cloud
  drafts or customer-content subcollections; adding them is forbidden without review.
- Approve jurisdiction/operator-specific accounting, account, backup/log and
  completed-audit policies, legal holds and public legal text. Existing privacy
  copy stays accurate: automatic cloud deletion is prepared, not running.
- Preserve local drafts/photos/backup/export and the browser-clearing warning.
  Future failed publishing must not remove the customer's local copy. Sign-in and
  logout never upload or claim guest drafts. Shared music is retained independently.

See [SECURITY.md](SECURITY.md) for the complete Phase 05G file inventory and security
limitations, [PRIVACY_ARCHITECTURE.md](PRIVACY_ARCHITECTURE.md) for product commitments
and [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) for the current schema/index contract.
No external dependency was added. Tests, lint and builds were skipped as requested.
