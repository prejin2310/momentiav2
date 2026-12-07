# Momentia architecture

Momentia uses JavaScript, React JSX, Next.js, npm workspaces, and Turborepo.
React components and pages use `.jsx`; configuration, utilities, hooks, content,
and exports use `.js`. Use JSDoc for useful prop documentation and autocomplete.
Do not introduce TypeScript source, declarations, or compiler configuration.
Framework-generated build artifacts and dependency internals are not project source.

## Responsibilities

| Location                 | Responsibility                                                                |
| ------------------------ | ----------------------------------------------------------------------------- |
| `apps/web`               | Customer website; currently the converted starter                             |
| `apps/editor`            | Schema-driven Momentia Studio with Zustand history and IndexedDB local drafts |
| `apps/admin`             | Future admin portal                                                           |
| `apps/docs`              | Existing starter documentation application                                    |
| `packages/ui`            | Reusable presentation, semantic tokens, themes, backgrounds, motion helpers   |
| `packages/config`        | Public site/app settings, routes, menus, social/contact data, safe messages   |
| `packages/content`       | Structured page copy and approval status                                      |
| `packages/themes`        | Independent invitation template definitions                                   |
| `packages/theme-engine`  | Invitation rendering                                                          |
| `packages/firebase`      | Firebase browser and server initialization                                    |
| `packages/eslint-config` | Shared JavaScript, JSX, React, and Next.js lint rules                         |

The existing `@repo/*` package names remain stable. Source packages are consumed
directly by Next.js; they do not need a separate compilation step. The obsolete
starter TypeScript configuration package and authored TypeScript files have been
removed. App-local `jsconfig.json` files provide editor path aliases without a
TypeScript build pipeline.

## Shared UI

```text
packages/ui/src/
  components/       Button.jsx, TextField.jsx, Select.jsx, Card.jsx, Code.jsx, Loader.jsx
  backgrounds/      DotGrid.jsx, LineGrid.jsx, FadedGrid.jsx, shared layer and CSS
  themes/           ThemeProvider.jsx, ThemeToggle.jsx, theme store, bootstrap, tokens.css
  animations/       motion.js, index.js
  hooks/            index.js; add UI hooks when needed
  utils/            index.js; add small shared helpers when needed
  index.js
```

Inspect existing components before adding anything. Use separate JSX files and
props for relevant variants, sizes, colors, icons, labels, states, event handlers,
and children. Keep native attributes and accessible behavior intact. Avoid duplicate
JSX, CSS recipes, motion objects, and business logic. Keep pages focused on layout
and application logic; extract meaningful sections locally before promoting them
to shared UI. Modal, BottomSheet, Typography, Checkbox, Badge, Skeleton, Tooltip,
and other primitives are added as real features need them, not as empty stubs.

Use named `index.js` exports. Public entry points include `@repo/ui`,
`@repo/ui/components`, `@repo/ui/backgrounds`, `@repo/ui/themes`,
`@repo/ui/animations`, and `@repo/ui/tokens.css`. Existing `@repo/ui/button`,
`card`, `code`, and `grids` imports remain compatible. Internal files import
siblings directly to avoid barrel cycles. Keep client boundaries on interactive UI.

## Light, Dark, and System

Import `@repo/ui/tokens.css` once per application. Theme preferences are validated
against `appConfig.theme.options`, stored under `momentia-theme`, and default to
System. The provider follows live OS changes in System mode and storage changes
from other tabs. If storage is blocked, the current tab still works in memory.

Render the initialization script in the document head before body content, then
wrap application chrome with ThemeProvider and `.momentia-ui`. Suppress hydration
warnings only on the HTML element whose theme attribute is initialized early.
The current apps demonstrate this setup in their root `layout.jsx` files:

```jsx
import {
  ThemeProvider,
  ThemeToggle,
  themeInitializationScript,
} from "@repo/ui/themes";
import "@repo/ui/tokens.css";

export default function Layout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: themeInitializationScript }}
        />
      </head>
      <body className="momentia-ui">
        <ThemeProvider>
          <ThemeToggle />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

If an application adopts a Content Security Policy, authorize this fixed script
with a nonce or hash; do not disable it without replacing pre-paint initialization.
Semantic color tokens use CSS `light-dark()` and `color-scheme`, supported by
current browsers. Without JavaScript, CSS follows the OS theme. Explicit Light
and Dark selections override System. Components, control borders, focus, loaders,
and grid colors consume the same semantic values. Keep the Light identity from
DESIGN.md and use the paired accessible Dark palette.

Invitation renderers must not inherit `.momentia-ui` or app theme selectors.
Use sibling scopes or an isolated preview document/iframe. A body-wide brand scope,
as used by the starter apps, requires an isolated document for future invitation
previews. Each template owns its colors, typography, color scheme, and motion.

Use CSS for simple feedback. `getMotionConfig(element)` from
`@repo/ui/animations` reads token timing/easing for Motion and returns zero
durations under reduced motion. Read it after mount and again if the media
preference changes. Also disable movement and layout animations under reduced
motion. The shared stylesheet handles CSS animation, transitions, and scrolling.

## Configuration, messages, and content

`@repo/config` exports `siteConfig`, `navigationConfig`, `routesConfig`,
`socialConfig`, `appConfig`, `errorMessages`, `successMessages`, and
`validationMessages`. Each lives in the correspondingly named JavaScript file in
`packages/config/src`. Routes describe planned destinations; they do not create
pages. Menus should link only to destinations that actually exist.

`@repo/content` exports `homeContent`, `aboutContent`, `contactContent`,
`faqContent`, `privacyContent`, `termsContent`, and `refundContent`. Each lives in
its own `.content.js` module with headings, descriptions, labels, and sections.
New pages import these objects and pass copy into reusable components. Existing
starter demo copy remains for migration parity and is replaced when those pages
are implemented. Do not add new page copy or application links directly to JSX.

Ordinary copy is explicitly draft content. Legal documents use
`status: "awaiting-approved-policy"` with empty approved `sections` and no effective date.
Phase 04E stores review copy separately in `reviewSections`, with `draftUpdated`
as a review timestamp. `LegalPageLayout` displays that draft only under
`NODE_ENV=development`, with a review notice and section-level review notes.
Production renders a preparation notice, never the unapproved draft. Legal routes
are noindex until `status: "approved"`, a real effective date and populated
approved `sections` are supplied. Approval is a manual content-review step;
do not change the status just to remove the production notice. Dates, operator,
support channel, retention and payment/refund conditions still require confirmation.
Unknown contact
details and logo paths are `null`; omit unavailable details and use the site name
as a text identity until an approved logo is available. Never invent legal terms,
refund conditions, contact information, or unsupported company claims.

Map known backend failures to meaningful message keys and use
`errorMessages.unexpected` for unknown failures. Never render backend exception
strings, stack traces, internal identifiers, or credentials. Do not embed business
logic in public content/configuration modules or generic UI. Keep secrets in
server-side environment variables; anything in public data modules or
`NEXT_PUBLIC_*` is available to the browser.

## Verification

Invitation definitions and the shared demo/preview/published rendering contract
are documented in [INVITATION-TEMPLATES.md](INVITATION-TEMPLATES.md).

Notifications use the shared ToastProvider and `toast` facade. Mount once per
application inside ThemeProvider. See [NOTIFICATIONS.md](NOTIFICATIONS.md) for
catalog keys, duplicate suppression, promise behavior, and accessibility/motion
standards. Do not import the third-party library in pages or feature code.

From the repository root:

```sh
npm install
npm run lint
npm run build
```

On Windows PowerShell with script shims disabled, use `npm.cmd` instead of `npm`.
Build verifies both existing Next.js apps. Check keyboard focus, form labels,
contrast, theme persistence, no-flash startup, System updates, reduced motion,
and mobile layouts when touching UI. Preserve the project structure and add
components incrementally. Landing page development remains a separate task.

## Phase 05A backend foundation

The finalized services are Firebase Authentication for identity, Firestore for
users/published invitations/orders/payment records, Appwrite Storage for customer
photos and shared music, and IndexedDB for unpublished drafts and their local
media. Razorpay is the future payment provider and Vercel the future hosting
platform. Firebase Storage is excluded. `packages/storage` owns the server-only
provider adapter; `packages/firebase` has separate browser and Admin exports.
Backend domain logic never belongs in generic UI or public copy modules.

Setup and exact per-app environment paths are in [FIREBASE_SETUP.md](FIREBASE_SETUP.md)
and [APPWRITE_SETUP.md](APPWRITE_SETUP.md). Shared packages consume the owning app's
environment. Never barrel-export server code through a browser entry point.
Development and production use separate manually configured projects and secrets.
No cloud resources, security rule deployment or schedules are created automatically.

### Planned boundaries; workflows remain pending

`@repo/config` exports immutable `backendConfig` from `backend.config.js`. It records
publishing and retention requirements, not proof of enforcement. Existing local
Studio upload validation remains unchanged in this phase; resizing/compression,
publishing validation and library selection still need implementation.

- Unpublished drafts, original/processed local media and autosave stay entirely in
  browser IndexedDB. No account login, autosave or draft switch may upload or sync
  these records to Firestore/Appwrite. Browser clearing can remove drafts.
- Before publishing, resize locally and automatically encode images as WebP.
  Select dimensions/quality against each template's intended slots and reject
  images that cannot meet byte limits. Keep processing local. Server validation
  must independently check decoded content, format, size, counts and template ID/version.
- Phase 05D supersedes the earlier byte ceilings: permit at most one bride image
  and one groom image, each 400 KB; at most four gallery images, each 400 KB.
  The shared MP3 library allows 5 MB per track. Units are decimal bytes:
  400,000 / 5,000,000. Library tracks are shared
  references, never duplicated per invitation. Customer music uploads are not the
  planned publishing contract; existing local preview support remains intact.
- Template-specific allowlists must be explicitly defined and versioned alongside
  template schemas before publishing is enabled. Global ceilings never grant a
  slot a template does not support; unknown policies fail closed. No speculative
  capability matrix has been assigned to current templates in this foundation.
- Cloud uploads occur only as part of publishing after server-side Razorpay
  signature/payment verification, checking captured status, order ownership,
  amount/currency and replay/idempotency. Never trust browser payment success.
  A future server service coordinates upload references and Firestore publication,
  with retry/compensation for partial uploads; the raw adapter does not enforce this.
- Store only published invitation data in Firestore, with owner ID, template
  ID/version, minimal personal content, event date/timezone, server-computed
  `expiresAt`, status and a manifest of customer-owned media references. Keep
  `musicTrackId` separate from the customer asset manifest. Phase 05C now provides
  the schemas and read repositories; publication writes remain deferred.
- Invitations expire seven days after the event date. Future publishing must
  resolve the event date in its explicit event timezone and persist an absolute
  expiry timestamp. Phase 05C defines the cutoff as midnight in the event timezone
  seven calendar days after the configured event date.
  All future reads and media delivery must enforce expiry immediately.
- A future automatic, idempotent cleanup job deletes expired personal invitation
  content and customer-owned photos, retrying failures with a minimal operational
  marker. Firestore TTL alone cannot orchestrate Appwrite deletion. Never delete
  shared music or retain personal content in tombstones/logs/backups by accident;
  backup retention also needs an explicit operational policy.
- Keep required order/payment/accounting records separate from expiring invitation
  content. Preserve necessary transaction identifiers, amounts, currency, status
  and timestamps; minimize embedded personal content. Statutory retention periods
  and legal policy approval remain manual decisions, not invented durations.

Foundation adapters have no public endpoints, cleanup scheduler, full authentication,
payment verification or publishing workflow. Existing website sign-in/profile and
Studio behavior are preserved. No UI skin or public stack descriptions are added.
Tests, lint and build verification were intentionally skipped for Phase 05A at the
user's request; the normal verification guidance above applies to later phases.

## Phase 05B authentication

See [AUTHENTICATION.md](AUTHENTICATION.md) for shared `packages/auth` entry points,
Google-only sign-in, per-origin HttpOnly sessions, Admin verification, protected
routes, draft-preserving return paths and manual domain/credential setup. This
supersedes Phase 05A's deferred-auth status. Phase 05C adds profile persistence;
payments, publishing and cleanup remain deferred.

## Phase 05C Firestore database architecture

[DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) specifies all eight collection schemas,
relationships, validation, security rules, query indexes and manual configuration.
[PRIVACY_ARCHITECTURE.md](PRIVACY_ARCHITECTURE.md) makes local-only creation a core
product requirement and marketing feature, including Studio copy and retention.
`packages/firebase/src/database` owns collection constants, strict server-only
schemas/preparation, timezone-aware expiration and verified read repositories.
Its browser-safe constants export is separate from its server-only database export.
No cloud drafts or executable template data are allowed.

The shared auth session POST now verifies a recent Google token and transactionally
creates/backfills `users/{uid}` before issuing its cookie. New users are customers;
existing profile values, roles and privileges survive later sign-ins. Current
account status is checked for server sessions and repository operations. The
repository layer is read-only apart from this explicit profile service; every
private read verifies a revoked-aware Google session and ownership/admin role.
Owner invitation/order lists use bounded pagination. Public invitation data uses
an explicit DTO with immediate expiry checks; no public route has been added.

Invitation ID and slug share one unique document path. Versioned template metadata
uses `templateId@version` documents while rendering/assets remain code-owned.
Expiration is midnight in the event timezone seven calendar days after the event
date. All generated database timestamps use server timestamps. Rules deny all
browser writes; only bounded owner reads are allowed for profiles/invitations/orders.
Payments, pricing, settings and cleanup markers stay behind server authorization.
Nine composite indexes and personal/map field exemptions are prepared for manual
Console configuration, without deployment, seed records, TTL or resource creation.

This supersedes Phase 05A/05B's deferred schemas/profile persistence only.
Payments, publication, media uploads/delivery, scheduled deletion and approved
accounting/backup retention policies remain future work. No auth action uploads
drafts, and Studio keeps IndexedDB autosave/recovery and its existing visual skin.
Tests and builds were intentionally skipped for this phase.

## Phase 05D Appwrite media integration

The current storage contract is documented in [APPWRITE_SETUP.md](APPWRITE_SETUP.md).
`@repo/storage/server` remains server-only and provider-independent at the service
boundary. `appwrite.js` implements private file upload/download/metadata/deletion
using the existing node-appwrite SDK and seven existing environment variables.
`provider.js` resolves the provider; invitation rendering never imports its SDK.
Bounded retries reuse reserved random file IDs, reconcile lost responses and
compensate partial uploads. Missing files are successful idempotent deletions.
Recovery references stay internal; responses use centralized safe message keys.

`validation.js` uses Sharp for full WebP decoding/dimension checks and
music-metadata for actual MPEG Layer 3 validation. `policies.js` defines versioned
template slots and music allowlists, bounded by `backendConfig`: 1 bride, 1 groom,
4 gallery photos, each below 400,000 bytes, 4096 by 4096 maximum; MP3 tracks 5,000,000
bytes. Unsupported templates/fields fail closed. Phase 05F implements local conversion/compression. No customer audio picker or custom music upload is supported;
legacy IndexedDB audio remains available for local preview.

`references.js` prepares strict provider/bucket/file/owner/invitation/type/size/MIME/
dimension/server-timestamp references. Database schemas enforce manifest ownership,
slot counts and distinct files. Existing compact references require deliberate
manual migration before use; no production data has been migrated or seeded.
`media.js` checks verified active sessions and ownership for private reads. Its
customer upload method always denies access: neither a client payment flag nor
an admin role enables it. No customer upload or public delivery endpoint exists.
Prepared public delivery resolves only slots from active, unexpired published
invitations, rechecks status before returning bytes, and sends no-store headers.
Future routes must derive rate-limit identities from trusted ingress and support
revocation/cache invalidation; never accept arbitrary bucket/file paths.

`music.js` provides verified library listing/preview and admin-only licensed
ingestion, availability, recovery and deletion. SHA-256 track IDs reserve one
Firestore record per exact MP3, with a random Appwrite file ID, preventing duplicate
uploads. Lifecycle/operation IDs coordinate retry/recovery and compensation.
License rights, source and approval are required; software cannot verify ownership
of those rights. Administrative services have no HTTP endpoints in this phase.
The existing Studio music control can select/preview approved library tracks via
authenticated GET-only `/api/music` and `/api/music/[trackId]`; these send no draft
content or customer media. No UI redesign was made.

`rate-limit.js` prepares distributed Firestore transactional limits under private
`settings/mediaRateLimits/windows/{HMAC}`: 60 reads or 10 admin mutations per
60-second window per scope/identity. Counters contain no raw UID/IP. Admin SDK
operations still require app authorization; deny-by-default Firestore rules remain
unchanged. The additional music availability/status/title composite index requires
manual Console configuration (ten total). Rate-counter expiry is a separate,
optional manual TTL policy; no TTL or scheduler is enabled automatically.

An admin-only expired-invitation media deletion helper retries missing/failed files
while retaining manifests on partial failure. It preserves shared music, accounting
records and local drafts. The future scheduler must additionally delete personal
content and coordinate durable cleanup jobs. Publishing, payment verification,
customer uploads, full cleanup, cache/CDN integration and operational retention
policies remain pending. Existing privacy messaging and local autosave are preserved.
Dependencies added: Sharp and music-metadata in storage, explicit shared
config/Firebase/Admin dependencies and the editor's storage dependency. Tests,
lint and builds were intentionally skipped; no live files or records were uploaded.

## Phase 05E local drafts and privacy experience

[LOCAL_DRAFTS.md](LOCAL_DRAFTS.md) is the current local lifecycle contract and file
inventory. This phase extends the existing Phase 04D IndexedDB database, Zustand
store, one-second autosave, object URL lifecycle and undo/redo rather than creating
a second draft system. `local-drafts.js` presents create/update/load/list/resume,
rename/duplicate/delete and device-only portable backup operations over
`draft-storage.js`. No new dependencies, server endpoint or cloud persistence exist.

Local schema version 1 adds names, music reference, optional thumbnail, immutable
optional account association and persisted storage revisions. Version-0 records
migrate in memory; unknown schema/template versions are retained and fail closed.
Restored preview caches are rebuilt through installed template validation.
Atomic compare-and-swap prevents stale tabs overwriting newer commits, and
deletion tombstones prevent resurrection. Saved status is emitted only after an
IndexedDB transaction completes. Quota failures keep edits; the user can retry,
duplicate a conflict or export directly from memory. Media cleanup checks all
remaining draft references and retains history URLs for undo/redo.

The `.momentia` backup contains a bounded JSON header plus original binary Blobs,
with no upload or base64 localStorage. Import validates structure, limits, actual
media signatures/decoded images and template compatibility, then atomically creates
new draft/asset IDs. Imported caches never authorize rendering. Backups contain
personal data and are unencrypted; export confirmation explains private handling.
Phase 05F implements local WebP compression with the same strict photo output byte ceiling as the server; source safety limits remain separate. Shared music stays a reference, with legacy local audio retained.

Guest drafts never acquire an owner automatically on Google sign-in/logout. Optional
associated records are filtered by current UID; this is accidental-disclosure
protection, not encryption against another user of the same browser profile.
Studio owns local storage. Website dashboard/account pages navigate with
`getStudioDraftsUrl()` and `drafts=local`; no personal data/tokens/IDs cross origins.
Separate browser/device/origin storage is connected only by deliberate backups.

The first-visit dismissible privacy explanation, settings replay, local toolbar
states and not-published labels distinguish local creation from publication.
Homepage/FAQ and review-only Privacy Policy copy explain unpublished content stays
local while account information is handled separately. Existing legal approval
gates remain. Navigation/auth controls await all-document flush where possible;
browser termination still cannot guarantee uncommitted writes. The last committed
snapshot is recoverable subject to storage availability/eviction/site-data clearing.
Publishing/payment verification and cloud sync remain absent; future publishing
must preserve drafts/media on every failure. Tests, lint and builds were skipped.

## Phase 05F photo optimization

[MEDIA_OPTIMIZATION.md](MEDIA_OPTIMIZATION.md) is the current photo contract and
file inventory. The browser-safe `@repo/storage/client` entry is deliberately
separate from server-only storage exports. Native workers/canvas perform bounded
orientation-aware WebP encoding, adaptive quality/resolution and local crop,
strip ancillary metadata and enforce strictly below 400,000 bytes. Source safety
limits remain separate; no cloud compression or provider SDK is used in browsers.
Shared config owns versioned template data; server normalization/Sharp validation
independently enforce allowed slots, counts, dimensions and bytes. The optional
cover slot uses the existing gallery bucket, only when a template declares it.

Studio extends existing image/gallery components, Zustand, IndexedDB and history.
Gallery batches retain old items until all processing succeeds. Optimized previews
are followed by immediate transactional saving, with successful status only after
commit. Existing private backup/restore remains; import optimizes image copies,
while legacy stored photos and exported backups are not silently rewritten.
The homepage demonstration reuses the optimizer without creating another draft
database. No external dependency, sample upload, cloud configuration, payment or
publishing workflow was added. Customer uploads remain disabled; future publishing
must verify captured payment/ownership and preserve local drafts on every failure.
Tests, lint and build verification were skipped.

## Phase 05G security, final-event expiration and retention

[SECURITY.md](SECURITY.md) and [DATA_RETENTION.md](DATA_RETENTION.md) define the
current controls, contracts, file inventory and pending manual setup. This phase
extends existing auth/Firebase/storage packages rather than introducing cloud
services. New server-only `@repo/firebase/security` provides bounded request/query
validation, CSRF/origin checks, distributed rate limiting, private response headers,
environment checks, redaction and a prepared nonce CSP builder. Its pure safe-data
subpath is separate for Studio valid-preview/import validation. Current page/API
guards use verified Google sessions, active profiles and stored server roles;
middleware services never trust caller role/owner/payment flags.

All invitation browser snapshots are now denied by source rules. Owner repositories
return content only during active publication and minimal summaries otherwise.
Public DTO/media helpers enforce status and clock expiry; metadata/file reads
recheck after provider access. The generic dynamic/noindex `/invitation-expired`
page is shared presentation-only UI with no customer lookup or personal props.
Existing ten indexes support bounded owner/cleanup queries; none were deployed.

`eventDates` records the bounded content-derived schedule; `eventDate` is its final
date. Expiry is midnight seven calendar days later in the configured IANA timezone.
Schema validation cross-checks known template event paths and rejects inconsistent
legacy schedules without automatic extension/migration. Central statuses cover
publishing, published, expired, cleanupPending, cleanupFailed and deleted; local
drafts never participate. Legacy unlisted/revoked remain private. There is no date
mutation/publishing endpoint, and client writes remain denied.

`retentionConfig` centralizes policy and aliases backendConfig.retention. Shared
music and financial records are independent. Legal/accounting/log/backup/audit
durations stay unset until approval. `createInvitationCleanup` provides admin-only
plans/scans and a **hard-disabled** coordinator with immutable manifest hashes,
fenced leases, per-file checkpoints, retry/404 handling and atomic personal-content
replacement by a minimal deleted marker. It never targets orders/payments/music/
template assets or IndexedDB. The old media-only helper delegates to the same gate.
Both code and environment must be reviewed/enabled in Phase 09; no scheduler,
destructive live operation, invitation TTL or cleanup endpoint was activated.

Private no-store, no-referrer and other basic headers are applied to current apps/
APIs. Strict nonce CSP and trusted-ingress unauthenticated abuse controls remain
pending integration. Rate windows use private HMAC IDs and a manual-retention
marker; no raw UID/IP/content is logged. Raw invalid local edits can remain for
recovery/export but are not accepted as valid previews or cloud customization.
Unpublished photos/drafts and local backups/autosave/privacy copy remain unchanged;
no auth/edit/preview operation uploads them. Payments/publishing remain pending.
No external dependency was added. Tests, lint and build verification were skipped.

## Phase 06 customer dashboard

See [CUSTOMER_DASHBOARD.md](CUSTOMER_DASHBOARD.md) for routes, DTOs, indexes, file
inventory and pending integrations. The website dashboard replaces account
placeholders with a protected dynamic notebook workspace. Server-only
createCustomerDashboard verifies Google/current active UID on every method,
returns narrow owner DTOs, aggregates retained publication/view totals and provides
bounded cursor pagination. Read-only API handlers reuse the existing auth/rate/
private-response wrapper. Even admin accounts stay owner-scoped in this service.

My Drafts navigates to the existing Studio manager using getStudioDraftsUrl;
website IndexedDB access/cloud draft synchronization is absent. Inactive records
omit personal names/content/thumbnails; client clock checks also redact already
open views at expiry. Orders expose trusted owner record statuses/references only;
payment records remain admin-only. Public link/view/share, paid editing,
payment/receipt and analytics-history services remain pending with honest disabled
controls. No publishing, upload, cleanup or visitor collection was enabled.

Shared Button gains opt-in appearance="paper"; EmptyState is shared presentation.
Application copy/config and domain services remain separate. Five more invitation
indexes (15 total) require manual deployment. No dependency, cloud configuration,
seed record, tests/build/browser verification or live destructive operation was added.

## Signature Premium 04 ? Divine Heritage

See [DIVINE-HERITAGE.md](DIVINE-HERITAGE.md). The fourth template is registered as
divine-heritage version 1.0.0 and remains isolated from Momentia application themes.
Its config/schema/content/palettes/styles and scene components live in @repo/themes;
existing InvitationRenderer hosts its demo and schema-driven Studio preview.
No per-template editor, draft database or publication workflow was created.

The shared registry supports semantic keys without Number('1.0.0') coercion; older
numeric IDs and pinned lookups remain intact. Versioned media config supports the
new key through existing string lookup. Local bride/groom/gallery optimization,
backups and autosave remain shared. Curated event illustrations are trusted assets,
not customer uploads. Shared music starts empty until an approved track is selected.
Original transparent raster layers and WebP production copies live in both existing
public asset trees. No complex SVG substitution, new external dependency, cloud
mutation, final selling price, test/build or browser verification was introduced.

