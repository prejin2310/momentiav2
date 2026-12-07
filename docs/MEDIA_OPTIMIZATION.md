# Automatic WebP optimization - Phase 05F

All new customer photo selections, replacements, crops and imported image copies
are optimized **on the customer's device**. They are never sent to an external
compression service, Appwrite, Firebase or an upload endpoint during creation.
Customer cloud uploads remain disabled pending authorized paid publishing.

## Current limits and configuration

| Media slot   | Maximum count                     | Stored/delivered format | Size                              |
| ------------ | --------------------------------- | ----------------------- | --------------------------------- |
| Bride        | 1                                 | WebP                    | Strictly below 400,000 bytes      |
| Groom        | 1                                 | WebP                    | Strictly below 400,000 bytes      |
| Gallery      | 4                                 | WebP                    | Strictly below 400,000 bytes each |
| Cover        | 1, only when explicitly supported | WebP                    | Strictly below 400,000 bytes      |
| Shared music | One shared record per exact track | MP3                     | At most 5,000,000 bytes           |

KB/MB are decimal for output/server limits. Image `maxBytes: 400_000` is an
**exclusive** ceiling: 400,000 bytes fails; 399,999 is the largest allowed size.
Music's maximum remains inclusive. `backend.config.js` owns platform ceilings;
`media.config.js` owns the browser processing settings and data-only versioned
template policies. Server `defineTemplateMediaPolicy` validates every policy.
Client `getImageRestrictions` narrows slot limits against platform ceilings.
Templates can lower counts/bytes/dimensions, not raise them.

Current policies retain the installed supported fields: Eternal Vows and Floral
Beauty galleries, and Royal Kerala bride/groom/gallery. No existing design was
assigned a speculative cover slot. A future explicitly configured cover uses the
existing private gallery bucket; no new Appwrite bucket/environment variable.
Other existing editable preview images still optimize locally under platform
limits; their existence does not grant a publishing upload slot. Unknown server
template policies/fields fail closed.

Source safety limits are separate: JPEG/JPG, PNG and WebP up to 5 MiB, 8192 pixels
per dimension, 40 million pixels. These bound reading/decoding memory, not output
file size. Actual byte headers and declared dimensions are inspected before decode;
decoded dimensions are checked again. File extensions/MIME alone are insufficient.
SVG, HEIC, GIF, animated PNG and animated WebP are unsupported. Still PNG/WebP
transparency is retained. Ordinary JPG files decode as JPEG; `image/jpg` is also
accepted. Sources over a safety limit fail without replacing the existing photo.

## Reusable browser API

```js
import { optimizeImage, validateLocalImage } from "@repo/storage/client";
import { getImageRestrictions } from "@repo/config";

const result = await optimizeImage(file, {
  limits: getImageRestrictions(templateId, templateVersion, fieldPath),
  signal: abortController.signal,
  // Optional fractions of the EXIF-oriented source, each between zero and one.
  // crop: { x: 0.1, y: 0, width: 0.8, height: 1 },
});
// {blob: Blob(image/webp), width, height, quality}
```

This explicit subpath imports only native browser processing, pure byte utilities
and public configuration. Root `@repo/storage` and `/server` remain server-only;
node-appwrite, Firebase Admin, Sharp, credentials and cloud APIs cannot enter the
browser through the client export. `validateLocalImage(file, {decodePixels: true})`
validates legacy local image bytes for backup without altering them.

The processing sequence:

1. Check bounded source bytes, actual signature, MIME consistency and dimensions.
2. Decode using `createImageBitmap` with `imageOrientation: "from-image"`. A
   modern browser's oriented Image decoder is the DOM fallback. No manual second
   EXIF rotation is applied. Crop coordinates refer to already-oriented pixels.
3. Keep aspect ratio unless the customer explicitly crops. Never upscale. Reduce
   unnecessary resolution to a preferred 2048-pixel long edge, within server
   dimensions/pixel bounds and template minimums. Platform maximum is 4096 per
   dimension and 16,777,216 pixels.
4. Draw to an alpha-enabled canvas, preserving transparency and normal browser
   colour conversion. Try the highest native WebP quality first. If over budget,
   check quality 0.72 and perform six bounded binary-search steps for the highest
   fitting quality. If quality 0.72 cannot fit, reduce dimensions by 0.82 and retry
   from the highest quality. At most 16 resolution passes; do not fall below
   template minimum dimensions. Failure keeps the old image.
5. Rebuild the encoded RIFF container using only VP8X/ALPH/VP8/VP8L codec/alpha
   chunks, repairing sizes/flags. EXIF (including GPS), XMP, ICC and unknown
   ancillary chunks are excluded. Recheck actual WebP dimensions and strict bytes.
6. If an existing selected WebP already fits all limits, needs no resizing/crop
   and contains no ancillary metadata, retain its bytes to avoid generation loss.

The quality search is a bounded native-encoder heuristic, not a guarantee of the
mathematically optimal perceptual result. Dense/noisy photos may need smaller
dimensions. Browser encoders/colour management can produce different bytes.

## Responsiveness, cancellation and previews

Processing prefers a lazily created module Web Worker with OffscreenCanvas. Jobs
are serialized per app runtime to limit simultaneous full-image decoding on phones;
successful work for the same Blob and options is reused through a WeakMap cache.
Workers terminate after success/failure/cancellation, with a 60-second worker
timeout. Startup/CSP/capability failure falls back to a yielding local DOM canvas.
A worker crash after processing starts fails safely instead of repeating a large
decode on the main thread. If native WebP encoding is unavailable in both paths,
show the friendly failure; never silently save PNG or upload the original.

The fallback yields between drawing/encoding attempts and awaits native asynchronous
encoding. A canvas draw can still briefly occupy the main thread. Browsers without
the necessary APIs, memory or canvas support cannot process every photo. Native
decoding/encoding, worker bundling, CSP and device behaviour were not runtime-tested
in this phase because tests/build verification were explicitly excluded.

Preview images use local object URLs. Existing store cleanup retains current,
valid-preview and undo/redo references, revokes discarded URLs and releases them on
editor disposal. Worker bitmaps/canvases and temporary decode URLs are released.
No media GET/upload request is used for processing. InvitationPhoto already lazy
loads gallery images with asynchronous decoding and keeps eager hero loading;
no new published route or caching integration was added.

## Studio flow and local persistence

The existing ImageField/ImageControl handle selection, replacement, removal, alt
text and focal position. Direct external-photo URL entry is removed to prevent
bypassing local processing. The crop dialog reuses the shared themed Modal,
StyledSelect and Button: original, square, portrait and landscape ratios, plus
horizontal/vertical position. Only local photos can be cropped; no remote fetch.
Cropping creates another optimized Blob and supports the existing undo history.

Gallery supports selecting multiple files to **replace** the gallery deliberately.
The label explains this. The store enforces the lower of four/platform/template
counts. Existing items remain until every selected photo finishes successfully;
any processing failure revokes prepared URLs and retains the old gallery. Existing
per-photo replacement/removal/reordering and add-item controls remain. Changing
the gallery while work is pending cancels stale processing. No silent truncation.

Loading/status copy uses centralized catalogs: "Optimizing photo...", "Photo
ready.", "Saved locally." and "Unable to process photo." Shared Gooey Toast
loading is dismissed explicitly; inline errors remain available. No new provider
or animation system was mounted. Existing Light/Dark paper controls and mobile
modals remain; no page redesign or template identity changes.

Only optimized Blobs enter the store's media map for new images, using generic
`photo.webp` names and opaque asset IDs. The original source stays transient during
processing. The existing IndexedDB transaction stores the Blob and draft reference
together. Preview updates optimistically, then an immediate save is attempted;
"Saved locally" appears only after commit. Storage/quota failure retains the
optimized in-memory draft for retry/export and keeps the existing saved snapshot.
Processing failure leaves the previous image untouched. Pending-job completion or
failure resumes the normal autosave debounce for other dirty edits.

Backup format/schema and fresh-ID import remain unchanged. Export preserves stored
bytes, including legacy originals; imported image copies are optimized before the
new atomic IndexedDB write, using the strictest applicable referenced-slot limits.
Over-limit gallery imports fail without modifying existing drafts or the backup.
Legacy photos already in IndexedDB are not silently rewritten or deleted on resume.
They can retain original metadata/format/size until explicitly replaced/cropped or
imported as a new optimized copy. Future publishing must normalize or refuse them.
Undo may also restore legacy local bytes; it does not authorize cloud publication.

The homepage demonstration shares the optimizer but remains a transient preview,
not a second draft database. Studio remains the canonical IndexedDB origin.

## Server validation and future publishing

Appwrite adapter image operations independently require bytes below 400,000,
actual RIFF/WebP content, codec-only metadata policy, one still frame, valid
dimensions and full Sharp decoding. Manifest schemas use the strict byte limit,
matching owner/invitation IDs, correct bucket group, counts 1/1/4/1, distinct files
and a seven-file maximum. `validateCustomerMediaBatch` enforces exact template ID/
version, allowed field paths and narrower counts/dimensions. MIME/size/client
success flags never establish authorization.

Protected media services continue to verify Firebase sessions, active accounts
and ownership. `uploadCustomerMedia` always refuses access: no customer endpoint,
receipt flag or admin role can enable publication uploads in this phase. Future
publication must verify captured payment, ownership, amount/currency and replay
protection server-side before accepting content/bytes, then coordinate durable
uploads, rollback and Firestore publication. Preserve local drafts on every failure.
Low-level server adapters are trusted infrastructure, not authorization services.
No payments, publication, cleanup schedule or Firebase Storage integration exists.

Operators must manually set private image buckets to at most 399,999 bytes and
WebP-only; music stays private MP3, max 5,000,000 bytes. Confirm existing file/bucket
permissions and least-privilege API scopes. No bucket settings, IAM, indexes or
rules were deployed, and no sample files were uploaded. Existing deployment CSP
must permit bundled same-origin module workers or use the local fallback.

## Privacy commitments

**Your moments. Your privacy.**

**Create freely, customize privately. Your invitation stays on your device until
you're ready to publish.**

These describe unpublished invitation content, not separate account/session
processing. Editing, autosave, preview, Google sign-in and logout do not upload
original/compressed photos or synchronize drafts. Browser clearing/eviction can
permanently remove drafts; the existing notice and local autosave indicator stay.
Backups contain personal information and are unencrypted. Shared music and
transaction records remain outside personal invitation cleanup.

## Phase 05F file inventory and dependencies

| Files added/updated                                                                                                                      | Responsibility                                                                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `packages/config/src/backend.config.js`, `media.config.js`, `studio.config.js`, `index.js`                                               | Strict platform limits, public versioned policies, processing/source bounds and exports           |
| `packages/storage/src/client/image-core.js`, `image.worker.js`, `index.js`                                                               | Native orientation/resize/WebP/crop pipeline, worker/fallback, queue and cache                    |
| `packages/storage/src/images/format.js`                                                                                                  | Shared byte/header inspection and metadata stripping                                              |
| `packages/storage/package.json`                                                                                                          | Separate browser-safe client subpath; server exports remain protected                             |
| `packages/storage/src/policies.js`, `validation.js`, `appwrite.js`, `media.js`, `references.js`                                          | Shared policy normalization, strict server validation and optional cover support                  |
| `packages/firebase/src/database/schemas.js`                                                                                              | Strict image references, cover slot and seven-file customer manifest                              |
| `apps/editor/lib/local-media.js`, `draft-backup.js`                                                                                      | Local optimizer adapter, legacy backup validation and optimized imports                           |
| `apps/editor/store/editor-store.js`                                                                                                      | Optimized Blob storage, immediate saves, batch rollback, crop, cancellation and autosave recovery |
| `apps/editor/components/fields/DynamicFieldRenderer.jsx`, `ImageControl.jsx`, `GalleryControl.jsx`                                       | Reuse domain actions, lower gallery count and multiple selection                                  |
| `apps/editor/components/studio/ImageField.jsx`, `ImageCropDialog.jsx`, `apps/editor/app/studio.css`                                      | Existing styled image controls, statuses and responsive local cropping                            |
| `packages/config/src/app.config.js`, `success-messages.js`, `validation-messages.js`, `packages/content/src/studio.content.js`           | Centralized progress/success/validation copy                                                      |
| `apps/web/components/home/HomeProvider.jsx`, `apps/web/package.json`, `apps/web/next.config.js`, `package-lock.json`                     | Same optimizer for the transient homepage demo and existing workspace dependency                  |
| `packages/content/src/home.content.js`                                                                                                   | Exact requested marketing line with existing unpublished/account clarification                    |
| `docs/MEDIA_OPTIMIZATION.md`, `APPWRITE_SETUP.md`, `LOCAL_DRAFTS.md`, `PRIVACY_ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `ARCHITECTURE.md` | Current limits, source/output distinction, privacy, operations and compatibility                  |
| `AGENTS.md`, `.agents/skills/momentia-components/SKILL.md`, `.agents/skills/momentia-design/SKILL.md`                                    | Contribution requirements and reuse/privacy guidance                                              |

No external processing dependency was added. Web now explicitly depends on the
existing `@repo/storage` workspace; the lockfile was synchronized with scripts
disabled. Existing server node-appwrite/Sharp/music-metadata remain server-side.
Source review/formatting only; tests, lint and builds were skipped as requested.

Native API references: [EXIF-oriented bitmap decoding](https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap),
[OffscreenCanvas encoding and format fallback](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas/convertToBlob),
[WebP RIFF container/chunks](https://developers.google.com/speed/webp/docs/riff_container).

## Divine Heritage media policy

Signature Premium 04 (divine-heritage, version 1.0.0) declares images.bride,
images.groom and images.gallery through existing centralized policy. The strict
customer WebP ceiling remains below 400,000 bytes, counts 1/1/4. Gallery schema also
caps four. No event-image customer slot or cover was added: event artwork selects
trusted original illustrations. All local media/backup/worker processing is reused.
Generated decorative images are separate trusted template assets; their file sizes
are not the customer upload ceiling. They are optimized offline with the installed
Sharp dependency, synchronized to web/Studio public folders and loaded lazily below
the fold. No remote compression, customer upload or runtime verification occurred.
See [DIVINE-HERITAGE.md](DIVINE-HERITAGE.md) and its asset manifest for provenance.

