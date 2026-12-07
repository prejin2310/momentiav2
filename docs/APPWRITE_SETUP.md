# Appwrite media storage - Phases 05D/05F

Appwrite stores private published customer media and a shared licensed MP3 library.
Firebase Authentication owns identity; Firestore owns records and metadata.
Unpublished content/photos remain in browser IndexedDB. Firebase Storage is excluded.
The project, API key and three buckets already exist and are managed manually.
No sample files, cloud resources, schedules, permissions or indexes were deployed.

## Environment and manual configuration

Use the existing variables in ignored application-local environments:

- `APPWRITE_ENDPOINT`: regional HTTPS API endpoint including `/v1`.
- `APPWRITE_PROJECT_ID`, `APPWRITE_API_KEY`: server-only project/key.
- `APPWRITE_COUPLE_BUCKET_ID`, `APPWRITE_GALLERY_BUCKET_ID`,
  `APPWRITE_MUSIC_BUCKET_ID`: actual distinct bucket IDs from Console, never inferred names.

Locations: `apps/web/.env.local`, `apps/editor/.env.local`, and future
`apps/admin/.env.local`; optional production-local files are `.env.production.local`.
Shared packages read the owning application's environment. No package loads `.env`.
Never put any Appwrite key into `NEXT_PUBLIC_*`, client props, logs or URLs.
Studio now needs server credentials for authenticated shared-music reads. Hosting
must provide the same variables to the owning Node.js app. Keep preview/development
and production projects separate. Existing Firebase Admin credentials/origin settings
remain required for verified sessions.

Manually confirm the key has `files.read` and `files.write` scopes, bucket permissions
are empty (no Any/Guests/Users grants), file security is enabled, and existing file
permissions grant no public access. Created files use empty permissions, but that
cannot override an overly broad bucket grant. Keep scanning/encryption settings as
appropriate for the existing project. Appwrite identifiers and private keys were
not read from local secret files during this phase.

Check existing Console bucket restrictions against the new platform ceilings:

| Bucket                           | Allowed content | Maximum bytes per file |
| -------------------------------- | --------------- | ---------------------- |
| Couple photos                    | WebP            | 399,999                |
| Gallery / supported cover photos | WebP            | 399,999                |
| Shared music                     | MP3             | 5,000,000              |

These **supersede the earlier image ceilings**. KB/MB are decimal.
The photo limit is strictly below 400,000 bytes: a 400,000-byte image fails.
Counts are one bride, one groom, four gallery images and one cover when explicitly
supported by the template. Covers use the existing private gallery bucket. Image
width/height are 1 to 4096 pixels, with at most 16,777,216 pixels and one frame.
`backendConfig.media` owns ceilings; templates can lower, never raise them.
Phase 05F implements client compression/resizing. No current image-editing/autosave
path sends customer bytes to a server.

## Package and dependency boundaries

`@repo/storage` and `@repo/storage/server` both resolve to a `server-only` barrel.
The separate `@repo/storage/client` export contains native local image processing,
without provider SDKs, credentials or cloud operations. Use Node.js >=24 on servers;
never use Edge. music-metadata requires >=22 and Sharp requires >=20.9.
Dependencies: existing `node-appwrite ^32.6.0`, `server-only`, shared `@repo/config`
and `@repo/firebase`, `firebase-admin ^14.5.1`, plus `sharp ^0.35.6` and
`music-metadata ^13.0.5`. The lockfile records installed versions. Installation
used `--ignore-scripts`; no provider requests or verification builds were run.
Deployment must include Sharp's compatible platform binary; it must not depend on
Next.js's transitive Sharp installation alone.

The invitation engine never imports a vendor SDK. `provider.js` resolves the
provider discriminator. Additional adapters must implement the same operations,
be explicitly registered, and extend approved reference validation without changing
invitation renderers. Do not import server libraries through UI/client barrels.

## Low-level adapter

`createAppwriteStorage()` is a trusted primitive, **not authorization**. It lazily
validates the HTTPS configuration and bucket IDs. It returns:

| Method                                 | Contract                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------ |
| `describeTarget(collection, fileId?)`  | Private `{provider, collection, bucketId, fileId}`; default ID is a UUID |
| `upload({collection, bytes, fileId?})` | Validate actual bytes, create privately, return resource metadata        |
| `uploadBatch(items)`                   | Up to seven uploads with fresh IDs; roll back this batch on failure      |
| `metadata(reference)`                  | File size, MIME and opaque locator; no original filename or SDK object   |
| `retrieve(reference)`                  | Same metadata plus bounded bytes, after metadata checks                  |
| `delete(reference)`                    | Idempotent deletion; 404 counts as already deleted                       |

Resource references use `{provider, collection, bucketId, fileId, fileSize,
mimeType}`. Collections `couple`, `gallery`, `music` map to server env bucket IDs.
Bucket IDs in supplied references must match that mapping. Retrieval accepts the
legacy `id` alias only at the raw adapter boundary; new stored metadata uses
`fileId`. Caller filenames are not used: files are named from UUID and verified
extension, with no customer name/email. No enumeration, signed URLs, public bucket
URLs or file tokens are exposed.

Transient transport errors, 408/429 and selected 5xx responses get at most three
attempts with capped exponential delay and jitter. Authentication/configuration,
format and ownership failures are not retried. Upload retries retain a stable file
ID. A 409 is reconciled using completed chunk metadata, byte length and SHA-256
comparison, so a lost successful response does not create a second file. Returned
MIME, size, completion and permissions are checked before accepting an upload.

On failure, partially created files are deleted with retries. Batch rollback deletes
only targets generated for that batch, preserving unrelated/shared files. If the
provider is still unavailable, `MediaError.cleanupTargets` carries private recovery
locators; it must never be serialized/logged. Music operations already retain those
targets in their reserved Firestore record. Future customer publishing must durably
record unresolved rollback targets before reporting failure. No service can promise
immediate physical deletion while a provider is unavailable.

## Actual file validation and template policies

`validateCustomerImage(bytes, restrictions)` checks bounded bytes, RIFF/WebP
signature and exact RIFF length, then uses Sharp metadata **and full pixel decoding**.
It rejects non-WebP, animated/multi-frame images, malformed/truncated data and
out-of-policy dimensions. Browser MIME types/extensions are not proof. No image
compression is performed here. `validateMusic(bytes)` parses actual MPEG Layer 3
content using music-metadata, requires positive duration/sample rate/channels,
rejects parsing warnings and non-MP3, and returns a SHA-256 content hash. Audio is
parsed, not re-encoded. Uploaded customer images can never be treated as music.

`policies.js` is the centralized, code-owned, versioned allowlist:

| Template version     | Customer photo fields                                                   | Shared music                      |
| -------------------- | ----------------------------------------------------------------------- | --------------------------------- |
| the-eternal-vows / 1 | gallery: `gallery.images`                                               | Approved available library tracks |
| floral-beauty / 1    | gallery: `gallery.images`                                               | Approved available library tracks |
| royal-kerala / 1     | bride: `images.bride`; groom: `images.groom`; gallery: `images.gallery` | Approved available library tracks |

Other built-in art, venue and story images are not upload slots merely because the
local editor can preview a field. Unknown templates/versions/slots fail closed.
`defineTemplateMediaPolicy` bounds counts, byte limits and dimensions by platform
ceilings. Each template can restrict music to an explicit list of up to 50 track
IDs, disable it, or allow the approved library. Customers cannot supply policies.
`validateCustomerMediaBatch` validates slot counts, exact configured field paths and
content before any future upload. It is preflight only, never payment authorization.

## Customer metadata in Firestore

New invitation manifests remain `[{slot, reference}]` in `invitations.media`.
Each customer reference contains:

- `provider`, `bucketId`, `fileId`, `collection` (opaque, private locator).
- `ownerUid`, `invitationId`, `mediaType` (`bride`, `groom`, `gallery`).
- `fileSize`, `mimeType: image/webp`, `width`, `height`.
- `createdAt`: resolved Firestore server timestamp from a trusted publishing reservation.

`prepareCustomerMediaReference` requires that resolved `createdAt` from a future
server-owned publishing reservation written with `FieldValue.serverTimestamp()`.
Never accept it from request data or substitute a client/server clock. Firestore
does not support timestamp transforms nested inside arrays, so resolve the trusted
reservation timestamp before composing the final manifest. The helper prepares/
validates this shape; it does not upload,
authorize or persist anything. Schema checks bind references to the invitation's
owner/ID and correct media slot/bucket group. The actual Appwrite bucket must also
match server configuration before access. There is no cloud drafts/media-upload
collection. Future paid publication writes the manifest with invitation content
only after all server checks and upload compensation are coordinated.

Phase 05C's `{provider, collection, id, size, contentType}` stored shapes are
superseded. New-schema reads fail closed for those incomplete records. If any
operator-created records exist, migrate them manually with verified ownership,
real bucket IDs, dimensions and timestamps; do not fabricate or auto-publish data.
No production customer/music records were inserted or migrated in this phase.

## Verified services and privacy gate

`createMediaServices(sessionCookie)` verifies a revoked-aware Google session and
current active profile on each protected call. Owner reads require matching UID
(or an authorized admin), and a live published, unexpired invitation. `getMetadata`
returns a safe metadata subset; `retrieve` returns controlled bytes and rechecks
publication/ownership after the provider read. It never accepts an arbitrary
bucket as authority. `uploadCustomerMedia` always rejects with
`publishingUnavailable`, even if a caller supplies a payment flag. No HTTP customer
upload endpoint exists. Direct low-level adapter use is restricted to trusted
server code; it is not a substitute for the disabled customer publishing service.

`getPublishedMedia({publicSlug, slot, index, requestKey})` prepares controlled public
delivery but has **no public HTTP route**. It resolves an image slot/index or shared
music from a published invitation's manifest and exact template policy, verifies
expiration, reads through the adapter and rechecks status/references before sending.
It never returns owner UID, bucket/file locators or account/payment metadata.
Unknown, expired, revoked and unlisted invitations do not deliver public media.

All bytes are same-origin, `nosniff`, no-referrer and `private, no-store`, with a
separate CDN no-store header. No unbounded cache/signed URLs can outlive expiration.
If a future deployment introduces caching, it must bound cache lifetime by expiry
and add explicit invitation-tag invalidation/purge on revoke/delete/expire. Never
assume deleting an Appwrite file invalidates CDN/browser copies.

Firestore-transaction rate limits apply across server instances: 60 reads/minute
and 10 mutations/minute per verified identity/scope, from shared `securityConfig` (also aliased in `backendConfig.storage`).
Private counters live under `settings/securityRateLimits/windows/{HMAC}`; the existing
catch-all rules deny browser access. Keys are HMAC-SHA256 with a dedicated server secret or the existing
Firebase private key/Appwrite API key fallback; raw UIDs/IPs are not stored. Rows contain only count,
resetAt, expireAt and server updatedAt. For future public delivery, ingress must
derive `requestKey` from a trustworthy server request identity, not a caller-chosen
query or spoofable forwarded header. Configure trusted proxy handling before
exposing that route. Counter expiry is 24 hours; optional Console TTL on that
operational subcollection is a manual decision, separate from invitation cleanup.
No counter records are created until a real service request runs.

Only fixed `MediaError` codes/message keys cross route boundaries. Never return an
SDK message, stack, error object, cleanupTargets, original filename or credential.
Catalogued messages are in `packages/config/src/error-messages.js`.

## Shared music library

`createMusicLibrary(sessionCookie)` supports authenticated selection/preview and
admin-only upload, availability changes, recovery and deletion:

- `list({templateId, templateVersion, limit, afterId})`: safe title/artist/duration/
  attribution DTOs, available/ready/licensed records only, bounded pagination.
- `preview({trackId, templateId, templateVersion})`: authorized same-origin MP3
  delivery, template allowlist, current availability and post-download recheck.
- `upload({bytes, title, artist, license})`: active admin only, MP3 validation,
  license attestation and transaction-based content-hash reservation before upload.
- `recoverUpload(trackId)`: verifies a complete reserved file by MP3 parse/hash and
  promotes that same operation to ready after a response/process failure. It never
  uploads another copy. Missing/incomplete targets remain reserved for operator
  reconciliation; do not blindly steal an in-flight upload.
- `setAvailability(trackId, availability)` and `delete(trackId)`: admin only.
  Disable first; deletion checks all invitation references and refuses an in-use
  track. Missing/already-deleted files are handled safely. Deletion state updates
  are bound to the original operation ID so a concurrent re-ingest is protected.

Track documents use SHA-256 file content as `trackId`/`contentHash`. The same bytes
are stored once, not once per invitation. Concurrent ingestion sees the reservation
and cannot create duplicate files. This is byte-based deduplication, not acoustic
fingerprinting. Never delete shared music during invitation cleanup.

Firestore music fields add `durationSeconds`, `contentHash`, `operationId`,
`status` (`uploading`, `ready`, `deleting`, `failed`, `cleanupPending`, `deleted`),
and `license: {name, sourceURL, rights, attribution, approvedBy, approvedAt}` to the
previous title/artist/media/availability/shared/audit fields. Approval and audit
creation/update timestamps use server timestamps. License approval must be an
explicit administrator attestation (`confirmed: true`) with evidence/rights and
public attribution. No license is invented or automatically approved. Only tracks
whose license permits the intended invitation use may be ingested. No sample
tracks were uploaded or seeded, and no WAV demo was promoted to the MP3 library.

An unavailable provider/ambiguous Firestore response can leave a reservation or
cleanupPending record. Keep that private target, retry deletion/recovery, and
reconcile provider/process state manually for incomplete uploads before changing
the record. Do not delete the last target record or take over its operation while
its original process may still be running.

Studio has read-only Node routes `GET /api/music` and `GET /api/music/{trackId}`,
requiring its own verified session, template ID/version and rate checks. These
return no storage credentials/private file locators and accept no uploads.
The existing selector/previews remain visually unchanged; signed-in users can
choose available shared tracks. Guest users see a sign-in hint. Existing local
built-in demo music and legacy draft audio may still be previewed, but new custom
audio selection is removed and the editor upload handler rejects music. The live
library can be empty until administrators add appropriately licensed MP3 files.
Future paid publishing must validate the selected track ID again; a stored src or
client trackId is never authorization. Large libraries expose pagination in the
service; the current compact Studio selector fetches the first 50 available tracks.

## Expiration and reusable deletion

Phase 05G replaces the former media-only helper with the full, hard-disabled
`createInvitationCleanup(sessionCookie)` coordinator. The compatibility method
`deleteExpiredInvitationMedia` delegates to its gated run. No scheduler or HTTP
cleanup endpoint is mounted; no live deletion was run. Plans/scans are admin-only.

Future enabled execution uses verified final-event expiry, immutable manifests,
leases and per-file checkpoints. After all customer files are deleted, one
transaction removes personal Firestore content/references and writes a minimal
deleted marker plus completed audit. Missing files are successful retries; shared
music, code-owned assets and financial records are not deletion targets. Both the
code flag and MOMENTIA_CLEANUP_ENABLED must be deliberately enabled in Phase 09.
See [DATA_RETENTION.md](DATA_RETENTION.md). Invitation TTL remains disabled.

Unpublished IndexedDB drafts, photos, autosave, Google auth and local preview paths
never call customer cloud upload services. Failed future publication must retain
local drafts/assets. Library reads are reads of approved shared MP3s, not customer
media synchronization. Preserve the current Studio privacy notice and local-save
indicator. Backup/accounting retention approval remains pending.

## Pending operator / future-phase work

1. Confirm existing env values, private bucket/file permissions, scopes, WebP/MP3
   allowlists and the 399,999-byte image / 5,000,000-byte music limits in each environment.
2. Manually create the additional music composite index: availability ASC,
   status ASC, title ASC. The existing nine Phase 05C indexes remain; none deployed.
3. Confirm server IAM permits Firestore profile/library/rate-window transactions
   and backend storage credentials remain server-only.
4. Supply reviewed license evidence/attribution and use trusted admin tooling for
   real music ingestion. There is no new admin HTTP upload/delete endpoint.
5. Define operator recovery, rate-window retention/optional TTL, trusted proxy
   identity, CDN invalidation and cleanup scheduling before public publishing.
6. Implement payment verification and publication coordination in later phases;
   client WebP processing is implemented in Phase 05F. Customer uploads stay
   disabled until trusted paid publication exists.

Tests, lint and build verification were intentionally skipped for this phase.

## Phase 05D file inventory

| Files added or updated                                                                                                                | Responsibility                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `packages/storage/src/appwrite.js`                                                                                                    | Private provider adapter, stable IDs, validation, retries and partial-upload compensation       |
| `packages/storage/src/provider.js`, `index.js`                                                                                        | Provider resolution and explicit server-only API                                                |
| `packages/storage/src/validation.js`, `policies.js`                                                                                   | Actual WebP/MP3 validation and versioned template restrictions                                  |
| `packages/storage/src/errors.js`, `retry.js`, `rate-limit.js`                                                                         | Safe failures, bounded retry and distributed request limits                                     |
| `packages/storage/src/access.js`, `references.js`                                                                                     | Verified authorization and strict customer metadata preparation                                 |
| `packages/storage/src/media.js`                                                                                                       | Protected reads, prepared public delivery, disabled customer uploads and expired-media deletion |
| `packages/storage/src/music.js`                                                                                                       | Shared licensed library, deduplicated admin ingestion and recovery/deletion                     |
| `packages/storage/package.json`, `package-lock.json`                                                                                  | Direct runtime/workspace dependencies and resolved lockfile                                     |
| `packages/firebase/src/database/schemas.js`, `index.js`                                                                               | Rich references, ownership checks and music lifecycle/license schemas                           |
| `packages/firebase/firestore.indexes.json`                                                                                            | Additional ready/available music query index; not deployed                                      |
| `packages/auth/src/server.js`                                                                                                         | Server-only session-cookie accessor for independently verified storage services                 |
| `packages/config/src/backend.config.js`, `error-messages.js`                                                                          | Current limits/retry/rate configuration and safe messages                                       |
| `packages/content/src/studio.content.js`                                                                                              | Shared-library selection, availability and legacy-audio copy                                    |
| `apps/editor/lib/music-library.server.js`                                                                                             | Safe authenticated library request adapter                                                      |
| `apps/editor/app/api/music/route.js`, `apps/editor/app/api/music/[trackId]/route.js`                                                  | Read-only Node library listing and preview routes                                               |
| `apps/editor/components/fields/MusicControl.jsx`, `apps/editor/store/editor-store.js`                                                 | Existing styled library selector; block new custom audio while preserving local previews        |
| `apps/editor/package.json`, `apps/editor/next.config.js`                                                                              | Storage dependency and server package transpilation                                             |
| `docs/APPWRITE_SETUP.md`, `docs/DATABASE_SCHEMA.md`, `docs/ARCHITECTURE.md`, `docs/PRIVACY_ARCHITECTURE.md`, `docs/FIREBASE_SETUP.md` | Services, references, security, retention and manual configuration                              |
| `AGENTS.md`, `.agents/skills/momentia-components/SKILL.md`, `.agents/skills/momentia-design/SKILL.md`                                 | Future contribution boundaries and privacy/design preservation                                  |

References: [Appwrite uploads/downloads](https://appwrite.io/docs/products/storage/upload-download),
[Sharp input validation](https://sharp.pixelplumbing.com/api-input/),
[Sharp constructor limits](https://sharp.pixelplumbing.com/api-constructor/),
[music-metadata API](https://www.npmjs.com/package/music-metadata).

## Phase 05F enforcement

See [MEDIA_OPTIMIZATION.md](MEDIA_OPTIMIZATION.md) for the current API and full
file inventory. The image ceiling is exclusive; set private Appwrite image buckets
to 399,999 bytes manually. There is no settings deployment in this phase.
Server image validation now additionally rejects ancillary metadata chunks, using
the same pure RIFF inspector as the client, then independently performs full Sharp
decode and dimensions/frame checks. Template policy data moved to public
`packages/config/src/media.config.js`; the server normalizer still validates all
counts/bytes/dimensions and rejects unsupported slots. A supported cover is one
additional gallery-bucket image, giving a maximum seven-file customer manifest.
Current installed template policies do not expose a cover slot.

The client subpath contains no cloud adapter or secrets. Editing, autosave, auth,
preview, crop, backup and restore cannot call Appwrite through it. The authenticated
customer upload method remains disabled for everyone; future paid publishing must
verify server-side payment/ownership before using prepared batch validation and
trusted infrastructure. No original or compressed samples were uploaded, and no
new customer/public media endpoint, payments or publishing workflow was introduced.
