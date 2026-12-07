<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

## Momentia UI work

Follow [DESIGN.md](DESIGN.md) and the project
[momentia-design skill](.agents/skills/momentia-design/SKILL.md) for application UI
and shared design foundations. Keep invitation template visual identities isolated
from the application brand.

Buttons may use the approved yellow, mint, pink, lavender, and blue paper tones
from the occasion labels, alongside the violet brand accent. Follow
[DESIGN.md: Approved paper-tone buttons](DESIGN.md#approved-paper-tone-buttons)
and extend the shared Button when implementing these tones; keep accessible
foreground pairings and existing invitation identities intact.

## Reusable component architecture

Follow the [momentia-components skill](.agents/skills/momentia-components/SKILL.md)
throughout the customer website (`apps/web`), Studio (`apps/editor`), and admin
portal (`apps/admin`).

- Check existing shared components, exports, and application usage before creating
  new UI. Reuse or extend matching components; avoid duplicate JSX, CSS, Tailwind
  class recipes, and business logic.
- Create reusable UI in separate `.jsx` files in `packages/ui/src/components`.
  Button, TextField, Textarea, Select, Checkbox, Card, Modal, BottomSheet, Badge,
  Typography, Skeleton, Loader, and Tooltip must be reusable when implemented.
  Add them incrementally when required; avoid speculative component inventories
  and unnecessarily complicated abstractions.
- Use documented JavaScript props for relevant variants, sizes, semantic colors, icons, labels,
  states, and event handlers. Preserve native element attributes and support
  `children` and composition where appropriate.
- Centralize styling in shared design tokens and reuse animation utilities and
  Motion configurations. Keep shared backgrounds, tokens, animations, UI hooks,
  and utilities in their respective `packages/ui/src` directories as they evolve.
- Export shared components and public prop documentation through category `index.js`
  files and `src/index.js`; keep package exports and consumers aligned. Evolve
  existing starter files and import paths incrementally without duplicate APIs.
- Keep pages minimal and focused on layout, data, and business logic. Extract
  meaningful sections into application-local components; promote them to shared
  UI only when a shared responsibility warrants it. Keep domain and backend logic
  in the owning application or package, outside generic UI primitives.
- Maintain accessibility, mobile-first responsiveness, consistent styling, and
  reduced-motion support. Preserve independent invitation template identities.

Documentation-only architecture requests do not authorize building pages or
scaffolding unused components.

## JavaScript architecture and shared data

Follow [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) throughout every Momentia app.

- Use JavaScript and React JSX only: `.jsx` for React components and pages, `.js`
  for configuration, utilities, hooks, and content. Do not create `.ts`, `.tsx`,
  declarations, TypeScript prop interfaces, or TypeScript compiler configuration.
  JSDoc may document props and provide editor autocomplete. Generated framework
  artifacts and third-party dependency internals are not authored project source.
- Support Light, Dark, and System with shared `ThemeProvider.jsx` and
  `ThemeToggle.jsx`. Persist validated preferences, initialize before first paint,
  and respond to OS changes in System mode. All UI and backgrounds use semantic
  tokens in `packages/ui/src/themes/tokens.css`; invitation templates remain
  independent. The Light brand palette is retained; Dark has paired accessible
  semantic values.
- Keep site identity, navigation, routes, social/contact details, and app settings
  in the named `.config.js` files in `packages/config/src`. Centralize friendly
  messages in `error-messages.js`, `success-messages.js`, and
  `validation-messages.js`. Map backend failures to safe message keys; never show
  raw backend errors, stack traces, credentials, or sensitive information.
- Keep home, about, contact, FAQ, privacy, terms, and refund copy in their named
  `.content.js` modules in `packages/content/src`. Store headings, descriptions,
  labels, and sections as structured objects; import and pass data into reusable
  components rather than hardcoding page copy in JSX. Do not invent contact
  information, company claims, or legal policies. Omit null contact details and
  do not publish draft or unapproved legal content.
- Use shared `index.js` exports. Separate presentation, configuration, content,
  and business logic. Keep secrets in server-side environment variables; never
  put secrets in public data modules or `NEXT_PUBLIC_*` variables.
- Preserve existing workspace structure and behavior during migrations. Add
  components incrementally, keep pages minimal, and reuse the shared motion
  adapter and reduced-motion configuration. Run `npm run lint` and
  `npm run build` after source conversions. Do not build the landing page until
  explicitly requested.

## Centralized notifications

- Use Momentia's shared ToastProvider from `@repo/ui/components` and `toast`
  utility from `@repo/ui/utils`. Mount the provider exactly once per application,
  inside ThemeProvider and the brand scope. Never mount it in pages or sections.
- `goey-toast` is the verified package name. Keep it and its required
  `framer-motion` peer in the shared UI workspace. Direct vendor and Sonner imports
  belong only in `ToastProvider.jsx` and the `toast.js` facade; shared lint rules
  enforce this boundary.
- Use centralized success/error/validation messages and app notification copy.
  Never display raw backend errors, stack traces, arbitrary error descriptions,
  or sensitive details. Add approved messages to catalogs instead of hardcoding
  notification copy in pages.
- Use the shared success, error, warning, information, validation, loading, and
  promise helpers. Keep duplicate suppression, use distinct IDs for concurrent
  operations, prefer factories for promise workflows, and handle original promise
  rejections in application logic. Dismiss manual loading notifications explicitly.
- Keep Light/Dark styling in semantic tokens, positioning responsive and safe-area
  aware, and preserve live announcements, visible close controls, Escape dismissal,
  and reduced-motion support. Keep notification sounds off and reuse the shared
  toast motion preset.
- Follow the [momentia-motion skill](.agents/skills/momentia-motion/SKILL.md) and
  [notification guide](docs/NOTIFICATIONS.md). Use JavaScript/JSX only, and verify
  notification lifecycle tests, lint, and production builds after changes.

## Phase 05A backend boundaries

Read [backend architecture](docs/ARCHITECTURE.md#phase-05a-backend-foundation),
[Firebase setup](docs/FIREBASE_SETUP.md) and [Appwrite setup](docs/APPWRITE_SETUP.md)
before backend work. Firebase Authentication owns identity and Firestore owns
users, published invitations, orders and payments. Appwrite owns private media;
never use Firebase Storage. Unpublished drafts and media remain entirely in
IndexedDB with no cloud sync. Firebase Admin and Appwrite must stay behind
`server-only` entry points and never enter browser barrels or public config.

Use `backendConfig` for planned limits and retention. Future publishing must
verify payment server-side before customer cloud uploads, apply explicit template
media restrictions, locally resize/compress WebP and independently validate media
on the server. Expire invitations seven days after the event date; automatically
delete personal invitation content and customer media while retaining required
accounting records and protecting shared MP3 library files. These complete
workflows are pending. Never treat the foundation adapter as authorization.

Credentials belong only in ignored app-local environments at the paths in the
setup guides. Use actual Appwrite bucket IDs, never inferred display names.
Cloud resources and provider settings are managed manually. Preserve the current
paper/scrapbook UI; do not restore the earlier violet-led theme or expose technical
stack details on public pages. Phase 05A explicitly skips tests and build verification.


## Phase 05B authentication

Use `@repo/auth` for Google-only browser auth and shared account controls; use
`@repo/auth/server` for Admin-verified sessions and authorization helpers. See
[AUTHENTICATION.md](docs/AUTHENTICATION.md). Web and Studio keep independent
origin sessions; never transfer tokens in URLs or assume shared browser storage.
Session mutations require same-origin CSRF checks. Protect backend operations
with server verification and ownership checks, regardless of client UI state.
Phase 05C supersedes the earlier profile restriction: synchronize the UID-keyed
customer profile only through the verified server session service. Save Studio drafts locally
before leaving for authentication; never upload drafts/media as part of auth.
Payments and publishing remain pending. Phase 05B explicitly skips tests and builds.

## Phase 05C database architecture

Read [database schema](docs/DATABASE_SCHEMA.md) and
[privacy architecture](docs/PRIVACY_ARCHITECTURE.md) before persistence work.
Reuse `@repo/firebase/collections` and server-only `@repo/firebase/database`.
The eight collections are users, templates, invitations, orders, payments, music,
settings and cleanupJobs. Never create cloud drafts. Server-generated timestamps
use Firebase serverTimestamp. Versioned template metadata contains data only;
rendering remains in themes/theme-engine.

Google profile creation/update belongs in the verified server session service,
with UID document IDs, transaction-based deduplication and preservation of existing
profile fields/privileges. Clients cannot write profiles, roles, prices, payment
or publication status. Repositories must verify sessions, active accounts and
ownership; Admin SDK bypasses rules. Public reads return an explicit allowlisted
DTO and enforce expiration; never return full snapshots or private media references.

Invitation ID equals its immutable unique public slug. Expiration is midnight in
the event timezone seven calendar days after the event date. Future cleanup must
delete personal content/customer media while preserving shared music and necessary
accounting records. IndexedDB drafts survive auth and failed publishing. Keep the
Studio privacy explanation, browser-clearing warning and local autosave indicator.
Do not enable payments, publishing, uploads, cleanup schedules or TTL yet. Rules,
indexes, IAM and provider settings require manual Console configuration; never
seed fake production records or deploy automatically. Phase 05C explicitly skips
tests and build verification and stops at this foundation.

## Phase 05D private media integration

Read [Appwrite services/setup](docs/APPWRITE_SETUP.md), current
[database contracts](docs/DATABASE_SCHEMA.md) and
[privacy architecture](docs/PRIVACY_ARCHITECTURE.md) before storage changes.
Reuse server-only `@repo/storage/server`; keep node-appwrite, Sharp,
music-metadata, credentials and private locators outside browser barrels.
Use the existing seven APPWRITE environment variables and private buckets.
No Firebase Storage, live sample uploads, automatic cloud configuration or deployment.

Phase 05D supersedes earlier image limits: bride/groom 1 each, gallery 4,
400,000 bytes per WebP; maximum dimensions 4096 by 4096. Shared MP3 max
5,000,000 bytes. `backendConfig` and versioned storage policies are authoritative;
templates can narrow restrictions, never widen them. Validate actual decoded
content/size/dimensions server-side. Phase 05F implements local compression.
Customer references include provider/bucket/file/owner/invitation/type/size/MIME/
dimensions/server timestamp. No customer names or emails in file IDs.
Manifest-array timestamps must be resolved values from a trusted future publishing
reservation created with serverTimestamp; Firestore transforms cannot nest in arrays.
Never use request timestamps or local clocks for media creation times.

Every protected service verifies Firebase sessions, active profiles and ownership;
music mutations require current admin role and documented licensing. Shared tracks
deduplicate by content hash and stay outside customer cleanup manifests. Use music
lifecycle/operation IDs for recovery; never delete a referenced/active shared track.
Studio's authenticated library GET routes are read-only; customer music uploads
are forbidden. Preserve existing local audio previews and local photo workflows.

Customer upload operations remain disabled until a future trusted publishing
service verifies captured payment/ownership/amount and orchestrates durable rollback.
Never enable them with a caller boolean, upload drafts during auth/edit/preview,
or expose a general customer upload endpoint. Preserve IndexedDB on all failures,
privacy copy and local autosave. No UI redesign is authorized by storage work.

Public media delivery is prepared only, with no public route: resolve approved
slots from active published unexpired invitations, recheck access, return safe
no-store bytes without private metadata. Derive public limiter keys from trusted
ingress only. Firestore HMAC rate counters are private operational subdocuments;
manual counter TTL/maintenance is separate from invitation retention. Keep safe
message keys and private rollback references; no raw provider errors in responses.
Retry transient failures with stable file IDs and bounded backoff; delete partial
uploads and treat already-missing files as successful deletion. Expired-media
deletion is an admin helper, not a scheduler/full personal-content cleanup.
Music index, rules/IAM review, caching and operational retention need manual setup.
Do not implement full publishing, payments or schedules in Phase 05D. Skip tests,
lint and builds for this phase and stop after this integration.

## Phase 05E local drafts

Read [LOCAL_DRAFTS.md](docs/LOCAL_DRAFTS.md) and current privacy architecture before
local persistence changes. Extend `apps/editor/lib/local-drafts.js`, the existing
`draft-storage.js` IndexedDB adapter and Zustand store; never create parallel
draft databases or cloud drafts. Keep photos as Blobs and runtime object URLs,
never large localStorage/sessionStorage values. Preserve history/URL cleanup.

Use local schema version 1 with explicit non-destructive migration and exact
template compatibility. Creation/modified timestamps are local ISO values, not
server audit claims. Persist revisions transactionally: stale tabs must fail,
never overwrite or resurrect deleted records. Only show saved state after commit.
Keep failed/quota/conflicting edits available for retry, duplication and in-memory
backup export. Never silently delete drafts. Prune media only after checking all
remaining records; retain files when future schemas cannot be interpreted.

Backup/import stays on-device: bounded `.momentia` binary envelope, plain-data and
actual-media validation, no executable content or arbitrary remote media fetches,
new draft/asset IDs and atomic creation. Warn backups contain personal data and
are unencrypted. Existing local JPEG/PNG/WebP limits differ from server publishing
limits; automatic WebP compression is implemented in Phase 05F. Shared music is a reference;
no new customer audio uploads, while legacy local preview/backup remains supported.

Guest drafts remain guest drafts on auth changes; no automatic association, upload
or sync. Filter future explicitly associated records by current identity, including
cached UI, and keep per-identity resume preferences. Local filtering is not an
encrypted vault: document shared-profile exposure, quota/eviction/browser-clearing
and best-effort exit flush limitations. Website account pages only navigate to
Studio's local-list intent; never transfer tokens, IDs or personal data across
origins. Use `getStudioDraftsUrl()` and preserve Studio as the canonical origin.

Keep the dismissible/reviewable privacy notice, device/browser warning and exact
local toolbar statuses. Use existing themed controls and shared Gooey Toast facade
with centralized safe copy. Privacy marketing refers specifically to unpublished
invitation data; account processing is separate. Update review-only legal copy
without changing approval gates. Full publishing/payments/cloud sync remain absent;
future uploads require trusted payment verification and preserve local drafts on
failure. Phase 05E explicitly skips tests and build verification and stops here.

## Phase 05F photo optimization

Read [MEDIA_OPTIMIZATION.md](docs/MEDIA_OPTIMIZATION.md) for current limits and
browser/server boundaries. All new photo selections, replacements/crops and image
imports use browser-only `@repo/storage/client`; never import server/root storage
exports into a client. Use native workers/canvas, decode orientation once, preserve
alpha/aspect ratio, strip ancillary EXIF/GPS/XMP/ICC and encode WebP. Source safety
limits are distinct from the strict output cap. No external compression services.

The image ceiling is now strictly below 400,000 bytes everywhere (400,000 fails).
Bride/groom/cover counts are 1 each, gallery 4; cover requires an explicit template
policy and uses the private gallery bucket. Shared MP3 max remains 5,000,000 bytes.
Use `backendConfig`, `imageProcessingConfig`, `templateMediaConfig` and
`getImageRestrictions`; template policies can narrow but never widen limits.
Keep provider-independent byte utilities separate from browser/server runtimes.
Server Sharp validation must check actual WebP/frame/dimensions/metadata/bytes and
batch counts, independently of client claims. Seven is the maximum customer manifest.

Reuse existing Studio image/gallery controls and themed crop dialog. Store optimized
Blobs in IndexedDB, keep previous images on failure, cancel stale jobs and release
bitmaps/canvases/object URLs. Saved status requires a completed draft transaction.
Maintain undo/redo and backup format; optimize imported copies, never mutate backup
files or silently rewrite/delete legacy drafts. Legacy photos remain local and
must be normalized/refused by future publishing. Preserve local notices, exact
privacy marketing, browser-clearing warning and safe shared Gooey Toast feedback.
The homepage demo uses the same optimizer without becoming another draft origin.

Customer uploads remain disabled until trusted payment/publishing coordination;
no editing/auth/autosave/preview uploads, new customer endpoint, Firebase Storage,
sample uploads or automatic Console changes. Image buckets need manual 399,999-byte
limits; music remains 5,000,000. No payments/publishing implementation in Phase 05F.
Skip tests/build verification and stop after this phase.

## Phase 05G security and retention

Read [SECURITY.md](docs/SECURITY.md), [DATA_RETENTION.md](docs/DATA_RETENTION.md)
and current database/privacy docs before server/persistence changes. Reuse
`@repo/auth/server` authorization middleware, server-only `@repo/firebase/security`
and pure `@repo/firebase/safe-data`. Google-only Admin-verified sessions, active
profiles and current stored roles authorize every protected operation. Ownership
must come from server-read records; no client role/owner/payment flags. Keep exact
origin/CSRF, streamed body/query limits, safe redirects/cookies/headers and UID rate
limits. No invitation content, photos, names, event details, tokens or raw errors
in analytics/logs/telemetry. Unknown/free-text diagnostics must be discarded.

All invitation browser reads and all client writes are denied by prepared rules;
only active Google owners can read their profile/bounded own orders. Use verified
owner/public DTOs: inactive/expired records expose no personal content, and media
checks expiry/status again after provider access. Keep Appwrite private and photo
constraints strictly below 400 KB; customer uploads remain disabled until trusted
captured-payment publishing. The generic ExpiredInvitation UI accepts only static
presentation copy, never customer records/photos/date/slug props. Use no-store and
noindex; future cache variants require coordinated purge/invalidation.

Retain local drafts/media/export/import, privacy marketing, notices and local
autosave. Local invalid raw text may survive for recovery but cannot become valid
preview/cloud HTML or script; reject unsafe backup imports. Never execute customer
HTML, functions or dynamic code. Rendering/schema infrastructure stays code-owned.

`retentionConfig` owns policy. Expiration uses the final scheduled event date and
configured timezone, plus seven calendar days at midnight. Schema eventDates must
match explicit server-approved event paths; unknown/inconsistent legacy schedules
fail closed without automatic extension/migration. Server lifecycle is publishing,
published, expired, cleanupPending, cleanupFailed, deleted; local drafts are separate.
Dates/manifests/slugs are immutable once publishing/expiry cleanup owns them.

Reuse createInvitationCleanup plans/scans and the durable fenced/checkpointed
coordinator. Execution is **hard-disabled**: both code cleanup.enabled and server
MOMENTIA_CLEANUP_ENABLED must be reviewed/enabled in Phase 09. The legacy media-only
entry delegates to the same gate. No scheduler, cleanup HTTP endpoint, invitation
TTL, destructive cloud operation or sample data. Delete only customer media and
personal invitation fields; preserve shared music/template art and necessary
accounting. Keep only opaque deleted markers/minimal retry/audit records. Legal,
accounting, backup/log/account/completed-audit durations require manual approval;
never invent them or advertise automatic deletion before activation. Rules,
indexes/IAM/buckets, CSP nonce integration and trusted-ingress limits remain manual.
Phase 05G skips tests/build verification and stops at this foundation.

## Phase 06 customer dashboard

Read [CUSTOMER_DASHBOARD.md](docs/CUSTOMER_DASHBOARD.md) before changing customer
account pages. Website /dashboard owns its protected sidebar/mobile workspace;
/profile and /invitations redirect into it. Reuse createCustomerDashboard from
server-only @repo/firebase/database and the auth/rate/private-response wrapper.
Every method verifies Google/current active UID. Customer dashboard queries remain
owner-only even for admins; never accept request ownership/role or expose snapshots.
Use real native aggregations and bounded cursor lists, safe metadata DTOs and
explicit errors/empty states. Inactive invitation metadata has no names, content,
event details or thumbnails. Do not simulate visitor statistics, receipts or links.

My Drafts hands off to Studio with getStudioDraftsUrl, without draft data/IDs/tokens.
Never duplicate its database or try to read IndexedDB across origins. Preserve
backup encouragement, browser-clearing warning, local autosave, privacy copy,
strict below-400,000-byte WebP and final-event seven-day timezone expiration.
Use shared opt-in Button appearance="paper", EmptyState, Modal, Accordion,
ProfileAvatar and existing theme/motion/toast providers. Keep page copy/config
centralized. Five additional indexes require manual setup (15 total); no rules
were deployed. Public URLs/publishing, paid editing, payments/receipts, history
analytics and cleanup remain pending/disabled. Phase 06 explicitly skips tests,
linters, builds and browser/gate verification and stops at the dashboard.

## Signature Premium 04 ? Divine Heritage

Read [DIVINE-HERITAGE.md](docs/DIVINE-HERITAGE.md) when extending template four.
ID divine-heritage is pinned to semantic version 1.0.0. Preserve all existing numeric
version entries and semantic-aware registry lookup. Reuse the isolated renderer,
generic Studio schema and OrderedSections, local draft/media services and shared
music library. Templates have their own palettes/fonts/motion; do not apply app
paper styling inside the invitation or redesign existing pages for a template.

Keep original complex artwork as PNG/WebP with separate transparent scene layers;
no generic SVG replacements. Event illustrations are curated code-owned artwork,
not extra customer uploads. Counts remain bride 1, groom 1, gallery 4, all customer
WebP strictly below 400,000 bytes. Preserve IndexedDB/autosave/privacy/backup and
seven-day final-event timezone expiration. No auth/edit/preview uploads, payments,
publishing, cloud seeds or cleanup activation. Shared-library soundtrack starts
unselected; never invent music licensing or a final price. This task explicitly
skips tests/builds/browser/skill gates and stops after the template.

