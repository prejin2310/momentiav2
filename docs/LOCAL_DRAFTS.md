# Local drafts - Phase 05E

Studio is the canonical origin for unpublished invitation content and customer
photos. They stay on the customer's device until an explicitly authorized future
publishing operation verifies payment server-side. Editing, autosave, preview,
Google sign-in and logout never upload or synchronize drafts. Authentication is
not required for local creation, saving, backup or restore. No cloud drafts exist.

## One service, one database

Phase 05E extends the Phase 04D adapter and Zustand editor rather than replacing
them. `apps/editor/lib/local-drafts.js` is the reusable lifecycle facade over the
existing `draft-storage.js`. Both use IndexedDB `momentia-studio`, database version
1, with its existing `drafts`, `assets`, and `settings` stores. No database reset,
duplicate persistence system, provider call or new dependency was introduced.

| Facade method                                  | Behavior                                                                          |
| ---------------------------------------------- | --------------------------------------------------------------------------------- |
| `create(draft, assets, uid)`                   | Commit a new opaque-ID draft and its Blobs                                        |
| `update(draft, assets, uid)`                   | Commit using its persisted storage revision                                       |
| `save(draft, assets, expectedRevision, uid)`   | Atomic compare-and-swap primitive                                                 |
| `load(id, uid)` / `resume(id, uid)`            | Read a validated draft and its complete local asset set                           |
| `list(uid)`                                    | List visible local records, newest modified first; retains unsupported records    |
| `duplicate(id, name, uid)`                     | New draft ID/timestamps; preserve binary media references                         |
| `rename(id, name, uid)`                        | Validate 1-120 non-control characters; revision-checked update                    |
| `remove(id, restoreId, uid, expectedRevision)` | Explicit deletion, tombstone and reference-aware media cleanup in one transaction |
| `export(id, uid)`                              | Prepare one portable backup of the saved draft/media                              |
| `exportSnapshot({draft, assets})`              | Prepare a backup from trusted in-memory editor data even if quota prevents saving |
| `import(file, uid)`                            | Validate backup and atomically create a new guest-local draft and fresh asset IDs |
| `active(uid)` / `setActive(id, uid)`           | Small origin-local resume preference; not a live-tab lock                         |

The editor store owns opening/resuming into the current template, unsaved changes,
history, status and notifications. Generic UI never accesses IndexedDB directly.
UID parameters filter visibility; they neither authenticate a server operation nor
associate guest drafts with accounts. They are not an encryption boundary.

## Draft and asset contracts

Draft records contain:

- `id`: unique opaque local ID, independent of invitation/publication IDs.
- `name`: customer label, or empty for the names-derived/untitled display fallback.
- `templateId`, `templateVersion`: exact installed rendering contract.
- `schemaVersion: 1`: application data format, separate from IndexedDB and template versions.
- `content`, `appearance`, `sectionVisibility`, `sectionOrder`: customization data.
- `validContent`, `validAppearance`: existing compatibility caches; never trusted
  when restoring. Current schema validation rebuilds previews from safe defaults.
- `assetReferences`: distinct local asset IDs; persisted field values use
  `studio-asset:{id}`, never runtime Blob URLs or base64 media.
- `selectedMusic`: selected music data/reference, also reflected in `content.music`.
- `createdAt`, `updatedAt`, `lastSavedAt`: local ISO timestamps. These describe a
  browser draft, not server payment/publication audit events.
- `storageRevision`: persisted integer used for cross-tab compare-and-swap.
- `ownerUid`: null for guest-local drafts. No sign-in operation changes it.
- `previewThumbnail`: optional local asset reference or null; no thumbnail is
  generated automatically in this phase.

Assets remain `{id, file: Blob | File, kind, name}` in the existing `assets` store.
No media or invitation content goes into localStorage/sessionStorage. Only small
theme/guide preferences use localStorage. New custom music selection is disabled;
legacy local draft audio is retained for preview/backup. Approved shared-library
music is a reference, not a per-draft downloaded duplicate.

`draft-schema.js` migrates records without schemaVersion (version 0) in memory by
adding current metadata/revision defaults. A later successful save persists that
migration. No destructive upgrade runs on database open. Unknown schema versions
fail closed and remain stored. Template ID/version must match installed code to
resume/import; incompatible records stay listed with an explanation and may be
backed up when their local schema is understood. Shipping new template versions
requires an explicit compatibility/migration strategy, never silent defaulting.

## Autosave, navigation and conflicts

The existing one-second debounce remains. Changes, undo and redo update the local
editing revision. Per-draft promise queues serialize this tab's saves. Content,
assets and persisted revision are written atomically; success is reported only
after the IndexedDB transaction's `complete` event. A stale completion cannot mark
newer edits saved. The toolbar always shows one of:

- Saving locally...
- All changes saved locally.
- Unsaved changes.
- Unable to save.

Quota/storage failures leave in-memory edits available and show safe inline/Gooey
Toast feedback. Retry, free space, explicitly delete an unwanted older draft, or
export an in-memory backup. Export requires pending image preparation to finish.
It does not require a successful IndexedDB write.
The Drafts dialog includes current in-memory drafts even before their first save,
so this backup option remains reachable during storage failures.

Each transaction compares the expected persisted `storageRevision` with the stored
value. Another tab's successful save/rename makes stale writes fail instead of
overwriting it. No last-write-wins merge or forced takeover exists. The losing tab
keeps its edits and can duplicate its current document to a fresh saved ID, then
reopen the latest original. Explicit deletion also writes an ID-only tombstone so
queued/stale saves cannot resurrect it. Deletion confirmation carries the displayed
revision and fails if the record changed meanwhile. Loaded drafts cannot be deleted
from the current workspace; open/create another version first.

Known Studio exit/auth/account controls await `flush()` for all loaded documents.
Visibility-hidden, pagehide, beforeunload and mounted-editor disposal also attempt
to flush pending changes; beforeunload requests the browser's standard warning
while dirty changes/media preparation remain. Browsers do not guarantee time for
asynchronous writes on termination, crashes or mobile process killing. Recovery
means the last successfully committed snapshot, not an uncommitted keystroke.
Undo/redo remains in memory with its existing 50-entry limit; refresh does not
restore undo history.

## Binary media and safe cleanup

Preview rendering uses local object URLs resolved from stored Blobs. Runtime
cleanup retains URLs referenced by current/valid content, appearance, thumbnail,
and undo/redo history, then revokes unused URLs. Editor disposal releases them.
Download URLs are released after allowing the browser to start the download.

Replacing/removing a photo creates a new local reference. Save/delete transactions
remove superseded media only when no remaining draft references it; duplication
can safely share immutable local Blobs. If another record has an unknown schema or
unreadable reference manifest, cleanup leaves candidate files in place. There is
no broad age-based garbage collector and no silent draft deletion. Undo can save
its retained in-memory Blob again after persisted media cleanup.

Phase 05F accepts JPEG/JPG, PNG and WebP sources up to 5 MiB, max 8192 per dimension
and 40 million pixels before decoding. These are source safety limits; every
newly selected/replaced/cropped image is stored as metadata-free WebP strictly below
400,000 bytes, matching the server ceiling. Default output long edge is at most
2048; template policies can narrow platform bounds. Full decoding, orientation,
transparency and adaptive quality/resizing happen locally. Legacy audio backups
retain the existing 10 MiB limit. No Appwrite/Firebase Storage upload is called.
See [MEDIA_OPTIMIZATION.md](MEDIA_OPTIMIZATION.md).

## Portable backup format

Export confirmation warns that backups contain personal details and photos. A
`.momentia` file is a binary envelope: UTF-8 `MOMENTIA-DRAFT\n`, a four-byte
big-endian JSON-header length, the versioned JSON manifest, then original Blob
bytes in manifest order. It contains template ID/version, schema version,
customizations, selected music reference and associated local media. Private
account association is removed. There is no ZIP extraction, executable import,
network transport, automatic cloud backup, encryption or digital signature.

Limits in `studioConfig.drafts` are 100,000,000 bytes total, a 2,000,000-byte header,
and 32 assets. JSON has bounded depth/nodes/strings/collections and rejects unsafe
prototype keys, executable schemes, inline data and persisted Blob URLs. Import
checks magic/version, exact envelope lengths, matching distinct asset IDs, MIME,
per-file size, image signatures/decoding and legacy-audio signatures. Imported
media fields permit local references, bundled template resources or the exact
approved-library URL form; arbitrary remote resource URLs are refused.

Import verifies installed template compatibility, assigns fresh draft/asset IDs,
rewrites all references and commits the draft/Blobs in one transaction. Failure or
quota aborts the whole transaction and leaves existing drafts untouched. Imported
data is never evaluated, loaded as code, or trusted as a valid preview cache.
Preview caches are revalidated before reuse. Only schema-editable appearance
fields are restored; font stylesheets, design assets and timing infrastructure
come from installed template code rather than imported configuration.
Restoring a backup is a deliberate creation of a guest-local draft, even if its
source was account-associated. Imported drafts appear in the list; the customer
chooses when to open them. Export preserves stored local bytes; import optimizes image copies to metadata-free WebP without changing the original backup; selection of a
shared music reference still depends on that library's availability and access.
Keep the original backup privately until the restored invitation is satisfactory.

## Accounts, origins and shared browsers

New drafts remain `ownerUid: null` before and after Google sign-in. Existing guest
work is never automatically claimed by an account or uploaded on login/logout.
For future explicitly associated local records, load/list/save/remove check the
matching UID and preserve immutable association. The editor removes other-account
documents from its visible workspace on identity changes; cached lists are also
filtered against current identity. Anonymous and per-account resume pointers are
separate. This phase exposes no guest-claim/account-association API.

These controls prevent accidental UI disclosure, not access by someone controlling
the same browser profile, DevTools or operating system. Guest drafts intentionally
remain visible in that profile after logout. Use separate browser profiles/OS
accounts on shared devices. Local storage can be blocked, quota-limited, evicted,
cleared or unavailable in private browsing; it is not a guaranteed backup.

`apps/web` and `apps/editor` have separate origins (including different localhost
ports), so the website dashboard cannot enumerate Studio IndexedDB. The prepared
account/dashboard action uses `getStudioDraftsUrl()` to navigate to Studio with only
`drafts=local`; Studio itself opens its local list. No tokens, draft IDs, personal
data, iframe storage bridge or cross-origin sync are transferred. Different browsers,
devices and production/preview origins require deliberate backup export/import.

## Privacy experience and future publication

The first-visit dismissible guide shows **Your moments. Your privacy.** with the
requested creation explanation and browser-clearing/device warning. Its small
seen preference is versioned; it can be reopened from Settings. The same notice
remains available in Settings and the Drafts dialog. The toolbar's local save state
and canvas's not-published label remain persistent. Draft rows explicitly say
local draft, not published. Marketing homepage/FAQ copy distinguishes unpublished
content from server-processed account information. Privacy Policy review copy adds
these facts while keeping approval/effective-date gates unchanged.

Payment, publication and cloud sync are absent. Future publication must verify the
active Firebase customer and captured payment/ownership/amount server-side before
accepting content or customer media. It must independently enforce exact template
restrictions and retain the full local draft/assets on every failure. Never remove
local media because an upload started or part of an operation succeeded. Shared
music and transaction records remain outside personal invitation cleanup.

## Phase 05E file inventory and verification

| Files added/updated                                                                                                    | Responsibility                                                                                           |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `apps/editor/lib/draft-storage.js`                                                                                     | Existing adapter: atomic revisions, access filtering, rename/duplicate and reference-aware media cleanup |
| `apps/editor/lib/local-drafts.js`                                                                                      | Reusable lifecycle facade over the existing adapter                                                      |
| `apps/editor/lib/draft-schema.js`                                                                                      | Local contract, bounded validation, migration and template compatibility                                 |
| `apps/editor/lib/draft-backup.js`                                                                                      | Device-only binary backup/export/import and validation                                                   |
| `apps/editor/lib/local-media.js`                                                                                       | Local decoded-image dimension bounds                                                                     |
| `apps/editor/store/editor-store.js`                                                                                    | Metadata, recovery, revision-aware autosave, flush and draft/backup actions                              |
| `apps/editor/store/EditorProvider.jsx`                                                                                 | Local identity filtering before paint; no draft association/sync                                         |
| `apps/editor/hooks/useEditorLifecycle.js`                                                                              | Best-effort browser lifecycle flush and existing unload/history behavior                                 |
| `apps/editor/components/studio/DraftManager.jsx`, `DraftListItem.jsx`, `drafts.css`                                    | Compact themed management, rename/export confirmations, import and local/version labels                  |
| `apps/editor/components/studio/DraftPrivacyNotice.jsx`, `StudioGuide.jsx`                                              | Updated dismissible/reviewable privacy explanation                                                       |
| `apps/editor/components/studio/Studio.jsx`, `StudioToolbar.jsx`, `apps/editor/app/studio.css`                          | Draft navigation entry, save errors, awaited navigation and full responsive save status                  |
| `packages/config/src/studio.config.js`, `index.js`                                                                     | Backup/local media limits, versioned guide preference and Studio navigation helper                       |
| `packages/config/src/error-messages.js`, `success-messages.js`                                                         | Safe centralized Gooey Toast feedback                                                                    |
| `packages/content/src/studio.content.js`, `auth.content.js`, `home.content.js`, `faq.content.js`, `privacy.content.js` | Local privacy, backup and browser-isolation copy; legal approval remains pending                         |
| `packages/auth/src/ProtectedAccountPage.jsx`                                                                           | Account/dashboard link to the canonical Studio draft list                                                |
| `apps/web/components/home/CustomizationSection.jsx`, `apps/web/app/notebook.css`                                       | Privacy explanation within the existing homepage section                                                 |
| `docs/LOCAL_DRAFTS.md`, `docs/ARCHITECTURE.md`, `docs/PRIVACY_ARCHITECTURE.md`, `AGENTS.md`                            | Current contracts, limitations and contributor requirements                                              |
| `.agents/skills/momentia-components/SKILL.md`, `.agents/skills/momentia-design/SKILL.md`                               | Reuse/privacy guidance for future work                                                                   |

No dependencies or cloud configuration were added. Source formatting/review only;
tests, lint and build verification were skipped. No claims of runtime or browser
verification are made for this phase.
