# Privacy-first creation

Privacy-first creation is a core product requirement and marketing feature:
**Your moments. Your privacy.** It is not an optional account setting.

Studio communicates:

> Create freely, customize privately. Your invitation drafts and photos are saved locally in your browser. Your invitation content is uploaded to our servers only when you publish.

It also warns that clearing browser site data may permanently delete drafts and
photos, and signing in does not back them up. This copy appears in the welcome
guide, Drafts dialog and workspace Settings. The existing local autosave indicator,
manual save/retry and recovery behavior remain in place. Marketing FAQ copy
explains local creation and warns that publishing is still unavailable.

## Data boundaries

| Data                                                | Location                                               | Allowed trigger                                                                                                 |
| --------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Unpublished content, appearance, local photos/audio | Studio origin's browser IndexedDB (`drafts`, `assets`) | Local editing/autosave only                                                                                     |
| Google identity and minimal customer profile        | Firebase Auth and `users/{uid}`                        | Verified recent Google sign-in/session exchange                                                                 |
| Published invitation content                        | Firestore invitations                                  | Future authorized publication, after server-verified payment                                                    |
| Customer published media                            | Private Appwrite image buckets                         | Same future verified publishing operation                                                                       |
| Shared music files and metadata                     | Private Appwrite music library and Firestore music     | Verified administrator with documented music rights; authenticated customers may select/preview approved tracks |
| Orders/payment accounting                           | Firestore orders/payments                              | Future trusted server transaction operations                                                                    |

Authentication stores only the minimal profile contract. It never reads local
drafts/assets or calls Appwrite. No Firestore draft collection, cloud autosave,
background synchronization or account-triggered backup is allowed. Web and Studio
origins have independent sessions and storage. Signing out does not delete drafts;
customers using a shared browser should understand that local drafts remain there.
Browser storage is subject to quota, eviction, private-mode limitations and manual
clearing. Do not market it as a guaranteed or cross-device backup.

## Future publish contract (not implemented)

1. Keep the complete local draft/assets and save before navigating to authentication.
2. Authenticate and authorize the owner on the server, validate the exact installed
   template/version and its explicit media restrictions, compute authoritative INR
   pricing, and verify captured Razorpay payment, amount, signature and ownership.
3. Only then accept invitation content and locally processed/compressed WebP media.
   Independently validate decoded files, limits and ownership on the server.
4. Coordinate Appwrite references, a unique slug and Firestore publication with
   idempotent retries and compensation for partial failures. Never treat a browser
   payment-success flag or a foundation repository as payment authorization.
5. Preserve the IndexedDB draft/assets on every failure. Do not delete local drafts
   merely because a request started, an account signed in, or a partial upload succeeded.

Phase 05D adds server storage services and shared-library reads, with no customer
media upload route, payments, publication or cleanup scheduler. The customer upload
service always refuses access until future server payment/publishing coordination
exists. Adapter functions alone do not authorize uploads. New custom-audio selection
is disabled; audio already in IndexedDB can still preview locally. Shared-library
preview requests retrieve approved music and do not send invitation content/photos.

## Public delivery and private information

Firestore is deny-by-default. All client writes are blocked. Owners can read
only their own allowed profile/invitation/order records; payments and cleanup jobs
are protected. Public delivery is a prepared allowlisted server DTO, with no HTTP
route yet. Never return an entire Admin snapshot or expose owner UID, account
information, order/payment IDs, private Appwrite identifiers or credentials.
Published template content must contain only information deliberately approved
for guests. Future rendering must safely handle text/URLs and never execute code
from Firestore. Media delivery must resolve approved references from a live,
unexpired invitation, with caching bounded by expiry and immediate denial after
revocation/expiration. Avoid public search indexing and unbounded public listing.

## Deletion and retention

Expiration is midnight in the event's explicit timezone seven calendar days after
the configured event date. Public access stops then even if deletion is delayed.
A future scheduled process must delete personal invitation content and all
customer-owned media, with idempotent retries and minimal job markers. Never
include shared music in a customer deletion manifest. Keep only necessary
transaction/accounting data separately; do not copy invitation content or photos
into orders, payments, logs, error messages or job tombstones.

Firestore TTL alone cannot orchestrate Appwrite deletion. Do not turn it on before
the cleanup workflow protects its manifest. Backup/log retention, completed-job
purging, account deletion, failed-upload compensation and exact accounting
retention need approved operational policies and implementation before launch.
No claim of currently automated server deletion is made. Legal page approval
states remain unchanged; product architecture is not a published legal policy.

## Phase 05D storage safeguards

All three Appwrite buckets remain private. API keys stay in server environments;
no browser Appwrite client, file tokens, public URLs or file-list endpoint is added.
Verified private reads require the owner/admin and an active published invitation.
Prepared public delivery resolves only published slots or selected shared tracks
and rechecks expiration/status before returning no-store bytes. It has no public
route yet. Future CDN/service-worker caching must honor revocation/expiration;
purge all derived variants and do not cache beyond the authorization boundary.
Bytes already received by guests cannot be recalled.

Media references use opaque random file IDs, never names/emails, and include owner
and invitation linkage only in private server metadata. Actual WebP decoding,
dimensions, file sizes, slot counts and template policies are server validated.
Customer manifests cannot include shared music. Failed uploads attempt immediate
rollback with bounded retries; failed compensation retains private recovery
references and music lifecycle state. Process crashes require operator reconciliation
until the durable publishing/cleanup coordinator is implemented. Never discard a
manifest before associated files have been deleted.

Shared music is stored once per exact file content hash, with documented licensing
and admin approval. Disable a track before administrative deletion; referenced
tracks cannot be deleted. Individual invitation deletion never deletes music.
The reusable admin expired-media helper marks access expired and deletes customer
files, but does not itself delete personal content or run on a schedule. Necessary
transaction records stay separate; complete retention orchestration is future work.

Rate counters under `settings/mediaRateLimits/windows` use keyed HMAC identifiers
and server-generated update timestamps, with a one-minute limit and 24-hour expiry
marker. They contain no raw UID/IP, draft data or photos. The expiry marker does
not automatically purge documents; operators must configure separate counter TTL
or an approved maintenance policy before production use. Never enable invitation
TTL as a substitute for coordinated deletion. Do not log credentials, media bytes,
raw provider failures or private recovery locators. See [Appwrite operations](APPWRITE_SETUP.md)
for limits, recovery procedures and pending manual configuration.

## Phase 05E local management and backups

See [LOCAL_DRAFTS.md](LOCAL_DRAFTS.md) for the reusable service, versioned schema,
atomic revision checks, media lifecycle and file inventory. Local drafts can be
created, renamed, duplicated, resumed, explicitly deleted and backed up without
authentication. There is one existing Studio IndexedDB database, not a parallel
store. Only explicit deletion removes a draft. Reference-aware cleanup removes
unused local media while retaining other drafts' assets and in-memory undo data.
Conflicting tabs cannot silently overwrite saved versions; losing edits remain
available for a separate copy or export. Quota failures also permit memory export.

The first-visit dismissible notice now explains browser/device isolation and warns:
"Clearing browser site data may permanently delete your drafts. Your drafts are
only available in the browser and device where you created them." It is available
again in Settings and Drafts. Persistent autosave labels explicitly say local;
successful save state requires the IndexedDB commit, not merely starting a request.
Known navigation/auth actions flush all loaded drafts, with best-effort lifecycle
flush. Crashes/termination, quota and eviction still limit recovery guarantees.

Backups run entirely on-device and contain personal invitation details/photos as a
single unencrypted `.momentia` file. Confirmation warns the customer to store/share
it privately. Imports enforce bounded JSON/byte/media/template validation and new
IDs, never execute content, fetch arbitrary remote media or overwrite existing
drafts. File names use opaque local IDs rather than names/emails. Customers choose
their download location and are responsible for downloaded copies. No cloud backup
or cross-device synchronization is implied.

Guest drafts stay unassociated with accounts after sign-in/logout. Future explicitly
associated records are filtered by matching current UID; guest work remains visible
in the same browser profile. This is not an encrypted vault or protection against
someone controlling that profile/device. Recommend separate browser profiles on
shared devices. Imported backups deliberately become new guest-local drafts and
do not adopt an exported account identity. No claim/association API is introduced.

The website dashboard navigates to Studio with only a local-list intent, not draft
contents/IDs or tokens. Different origins, ports, profiles and devices have separate
IndexedDB. Account/session data is still processed server-side; privacy marketing
specifically describes **unpublished invitation content**. Homepage/FAQ copy reflects
this boundary; Privacy Policy review sections were updated without approving or
publishing an unreviewed policy. Payments, publication, customer cloud uploads and
automatic server cleanup remain unavailable. Future paid publication must retain
all local content/assets when it fails. No new cloud settings or dependencies were
introduced; tests and builds were skipped for this phase.

## Phase 05F local photo optimization

The browser-only `@repo/storage/client` subpath decodes, orients, resizes, crops
and encodes photos as WebP strictly below 400,000 bytes. It has no Appwrite/Firebase
SDK, credentials or cloud API. Original selected photos stay transient during
processing; only optimized Blobs enter new Studio asset records. Codec-only RIFF
reconstruction excludes EXIF/GPS, XMP, ICC and other ancillary chunks. This strips
file metadata; it does not redact personal information visible in the photograph.

Selection/replacement/removal, multi-photo gallery replacement and cropping stay
on the device. Processing failures retain the prior photo/gallery; persistence
failures retain optimized in-memory work for backup/retry. Google sign-in/logout,
preview and autosave never upload either version. Native workers are preferred;
the yielding DOM-canvas fallback is also fully local. The homepage demo uses the
same optimizer as a transient preview, with Studio still owning persistent drafts.

Legacy photos already stored in older drafts are retained rather than silently
rewritten. Their original metadata/format can remain in existing records and
exports. Importing a backup creates optimized image copies; the backup is unchanged.
Future paid publishing must normalize/refuse legacy photos and independently
validate owner/payment, allowed slots, actual WebP bytes, dimensions and strict
size. Customer cloud uploads remain unavailable. Shared MP3 music is unchanged.

Keep **Your moments. Your privacy.** and **Create freely, customize privately.
Your invitation stays on your device until you're ready to publish.** These apply
to unpublished invitation data; account/session information is processed separately.
The Studio browser-clearing warning, dismissible/reviewable privacy explanation,
local autosave status, shared-browser limits and private-backup warning remain.
See [MEDIA_OPTIMIZATION.md](MEDIA_OPTIMIZATION.md) for current limits, API, file
inventory and browser/quality limitations. No files or cloud configuration were
uploaded/deployed; tests and builds were skipped.

See [database schemas and rules](DATABASE_SCHEMA.md), [architecture](ARCHITECTURE.md),
[authentication](AUTHENTICATION.md) and [Appwrite setup](APPWRITE_SETUP.md).

## Phase 05G access and deletion foundation

[DATA_RETENTION.md](DATA_RETENTION.md) centralizes current retention requirements.
Public access expires seven calendar days after the **final scheduled event date**,
at midnight in the configured event timezone. The schedule is derived/validated
server-side from explicit approved event paths; clients cannot modify published
dates or expiresAt. All direct invitation browser reads are denied in the prepared
rules. Server owner/public/media helpers never return expired personal content;
non-active owner views receive minimal ID/status/expiry summaries only. Actual rule
deployment remains a manual operator task; no cloud configuration was changed.

The generic expired page shows no names, photos, event details or account data.
Controlled responses use private no-store and no-referrer; future CDN/service-worker
variants require coordinated invalidation before introduction. Already downloaded
copies cannot be recalled. The cleanup clock does not determine the access cutoff.

Full retryable personal-data cleanup is implemented behind a code flag fixed false
and a separate environment flag. Neither a request nor an environment flag alone
activates it. Admin plans/scans are prepared, but no live cloud cleanup was run and
no scheduler/endpoint/TTL is enabled. Phase 09 will connect approved execution.
Leases/manifest hashes/checkpoints preserve retry targets on partial failure.
Completion removes all personal invitation fields and customer media references,
retaining only a non-public opaque deleted marker and minimal operational audit.
Shared music, template art, accounts and necessary transactions are not targeted.

Accounting, account, backup/log and completed-cleanup retention criteria require
manual legal/operational approval; no duration or guarantee of automated deletion
is invented. Public policy review copy now states cleanup is prepared, not running,
while preserving the existing approval gate. Backup/provider/recipient copies need
separate handling. No customer invitation data belongs in analytics, telemetry or
error logs; new safe utilities reject unknown/free-text diagnostic payloads.

Local Studio drafts/photos remain in IndexedDB, with existing export/import,
private backups, first-visit/reviewable notice and local autosave status. Raw invalid
local text may be retained to avoid losing edits, but cannot become valid preview
or cloud content. New backup imports reject unsafe customization markup/schemes.
Google sign-in/logout do not upload or claim drafts. Future publication still
requires server-verified captured payment/ownership and must preserve local copies
on failure. Keep **Your moments. Your privacy.** and **Create freely, customize
privately. Your invitation stays on your device until you're ready to publish.**
See [SECURITY.md](SECURITY.md) for controls, limitations and the file inventory.

## Phase 06 dashboard

The customer dashboard keeps local drafts separate from retained published records.
It sends no local draft metadata/photos/thumbnails/IDs to the server and never
opens Studio IndexedDB across origins. My Drafts/Continue editing navigate to the
existing Studio manager with only drafts=local. No sign-in operation claims or
uploads drafts. Backup encouragement and the browser-clearing warning are visible.
The strict WebP limit, autosave and Studio privacy notice remain unchanged.

Owner-only server queries return allowlisted metadata. Active records may include
a bounded safe invitation title; expired/inactive responses omit personal names,
event details and thumbnails, returning ID/status/expiry/publication time/view
count only. Already open views are redacted as known expiry passes. No visitor
identities or new analytics collection exist. Code-owned template artwork is labelled
and never passed off as a customer photo. Totals cover retained records; future
minimal deletion markers remove them from owner totals. Cleanup is still disabled.
See [CUSTOMER_DASHBOARD.md](CUSTOMER_DASHBOARD.md) for the current contracts.

