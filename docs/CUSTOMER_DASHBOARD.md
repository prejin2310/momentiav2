# Customer dashboard — Phase 06

Momentia's customer dashboard is a compact working notebook, using the existing
paper/ink design, yellow actions, pastel labels, shared grids, fonts and both
themes. It is implemented in the existing Next.js website. Studio remains the
canonical origin for local creation. No external dependency or service was added.

## Pages and navigation

| Route                      | Purpose                                                                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `/dashboard`               | Google-profile welcome, actual retained publication counts/view totals, three recent invitations and orders, creation and Studio links |
| `/dashboard/drafts`        | Privacy explanation and direct handoff to Studio's existing local draft manager                                                        |
| `/dashboard/invitations`   | Active/expired/all-record groups, cursor pagination, owner-only details and simple analytics                                           |
| `/dashboard/orders`        | Paginated real order history, integer-paise INR formatting, statuses and transaction reference in details                              |
| `/dashboard/profile`       | Read-only managed Google profile, email, picture, creation date and sign out                                                           |
| `/dashboard/help`          | Shared accordion with draft, backup, expiration and pending-workflow explanations; existing homepage FAQ link                          |
| `/invitations`, `/profile` | Compatibility redirects into the dashboard                                                                                             |

The desktop sidebar and compact mobile dialog use the same navigation records.
The mobile dialog reuses native shared Modal focus containment/Escape behaviour,
closes on navigation and when switching to desktop, and retains a named trigger.
ThemeToggle supports Light, Dark and System. The shared account menu now also
links to My dashboard. No extra auth context or toast provider is mounted.

## Server boundaries and data contracts

The dynamic Node.js dashboard layout uses `requireSession('web')`. It requires a
revocation-checked Google session and active managed profile; unauthenticated
customers return through the existing sign-in flow. Next.js pages and responses
are private/no-store/noindex; no application-wide cache holds customer records.

Server-only `createCustomerDashboard(cookie)` is exported through
`@repo/firebase/database`. **Every method** independently verifies the session,
revocation, Google provider and active UID profile. Even an administrator sees
only their own records in this customer service. No client owner/role is accepted.

- `profile()` returns UID, displayName, email, approved Google avatar URL input
  and account creation ISO timestamp. Shared ProfileAvatar restricts image hosts
  to Googleusercontent and has an existing deterministic fallback. No privileges
  or profile mutation API are exposed.
- `overview()` uses native Firestore aggregate queries, rather than reading every
  invitation into memory: retained records with resolved publishedAt after epoch
  for publication count and sum(viewCount); published/unexpired count for active;
  previously published/expired count for expired. A failed aggregation is an error,
  never a fabricated zero. These are independent query snapshots, not an atomic
  reporting ledger. The UI labels the snapshot and excludes deleted records.
- `invitations({limit,afterId,group})` defaults to 12, caps at 50, checks cursor
  ownership and returns `{items,nextCursor,asOf}`. Groups are active, expired and
  all. All includes publishing/unlisted/revoked states as private summaries.
  Active order is expiry descending; expired is expiry/publication descending;
  all uses updatedAt descending. The same timestamp can be resolved safely by the
  document snapshot cursor's implicit document-ID tie-breaker.
- Active invitation DTO: invitationId, derived publicationStatus, expiresAt,
  publishedAt, viewCount, bounded safe couple-name title (metadata-title fallback), templateId/version,
  final eventDate and eventTimezone. No customization maps, customer media,
  provider identifiers, UID, order IDs or raw snapshots cross into components.
- Inactive/expired invitation DTO: ID/status/expiry plus non-content publication
  timestamp and stored view count. Names, event details and template/customer
  thumbnails are omitted. Deleted tombstones have no owner and leave owner queries.
  Generic existing repositories retain their earlier narrower summary contract.
- `orders({limit,afterId})` verifies customer ownership and returns only order ID,
  pinned template ID/version, paise/INR, trusted order/payment statuses, payment
  transaction reference and ISO audit dates. It does not query admin-only payment
  records or expose customer UID/provider order payloads. No status writes occur.

`apps/web/lib/dashboard.server.js` adds **code-owned** catalog template names and
artwork. Artwork is visibly marked as template artwork, not a customer preview.
Unknown templates use a neutral fallback; expired records have no image. It never
retrieves Appwrite files. All exceptions become fixed safe errors before React.

## API and browser lifecycle

Read-only `GET /api/dashboard/{invitations|orders|overview}` uses the existing
`withApiAuthorization` wrapper with customer-dashboard distributed rate limits,
current verified auth and private response headers. Invitation queries accept only
`group` and `afterId`; orders only `afterId`; overview accepts no query parameters.
Unknown/duplicate parameters are rejected; page size is controlled by the server.
The server service verifies the session again. No mutations or upload endpoint exist.

Navigation disables speculative link prefetching to avoid extra account reads.
Lists use Load more, abort superseded requests, discard stale responses and dedupe
IDs when records move between pages. Errors preserve loaded pages during a failed
Load more, show safe Gooey Toast messages, and offer retry/refresh. HTTP 401 sends
the customer through sign-in. Skeleton-like empty/loading status, explicit empty
states, route loading/error boundaries and invalid-section 404 are provided.

The invitation UI checks the clock on focus, visibility changes, the nearest known
expiry and at most every minute otherwise. It removes names/artwork and active
details when expiry passes, including an open details dialog. This is a UX guard;
server reads and media delivery remain authoritative. Device clocks can be wrong,
and already delivered copies cannot be recalled. An overview's aggregates are a
labelled snapshot; revisiting/reloading obtains fresh totals. No background analytics
polling or visitor data collection was introduced. The existing seven-calendar-day
post-final-event timezone calculation is unchanged.

## Local drafts and privacy

The website never opens a second draft database or tries to read Studio IndexedDB.
It does not claim a draft count, thumbnail or most-recent draft it cannot inspect.
My Drafts and Continue editing use `getStudioDraftsUrl()` (`drafts=local` only).
No draft ID, metadata, tokens, names, photos or ownership data cross this handoff.
This same-origin-independent flow also works when origins happen to match.

Studio's existing local manager handles preview/resume, names and last modified
dates, rename, duplicate, revision-checked confirmed deletion, export/import and
new drafts. No duplicate lifecycle implementation was created. Backups remain
local, personal and unencrypted; users are encouraged to export privately before
clearing browser data. Separate origin sessions remain independent.

The dashboard shows:

> Your moments. Your privacy.

> Your unpublished invitation content and photos stay on your device until you're ready to publish.

The browser-clearing warning is visible in relevant sections. Existing Studio
autosave, notices, backups, image optimization and strict below-400,000-byte WebP
policy remain intact. No editing/auth/preview/autosave cloud upload is introduced.

## Prepared actions and pending integrations

Guest invitation delivery and publishing are not implemented. No URL is invented
from a slug. View/Copy/WhatsApp controls are disabled with an explicit explanation;
the clipboard facade and safe copy feedback are prepared. Invitation details,
publication/expiry dates, stored total views and remaining active days work from
real records. No invented views-over-time graph or visitor identities are shown.
Paid editing/republishing is explained as unavailable. Order details are real;
receipt download is disabled and no receipt is generated. Shared support email is
shown only if configured; no address is invented. Google-only profile is read-only.

Before production, manually deploy/review the five additional invitation composite
indexes in `packages/firebase/firestore.indexes.json` (15 total), and wait until
ready. Existing owner orders/all-invitation indexes are reused. Added field orders:

1. ownerUid ASC, publishedAt ASC, viewCount ASC — count and sum aggregation.
2. ownerUid ASC, publishedAt ASC, expiresAt ASC — expired aggregate.
3. ownerUid ASC, publicationStatus ASC, expiresAt ASC — active aggregate.
4. ownerUid ASC, publicationStatus ASC, expiresAt DESC — active list.
5. ownerUid ASC, expiresAt DESC, publishedAt DESC — expired list.

Rules remain deny-by-default, with all invitation browser snapshots/client writes
denied and payment/cleanup collections protected. No rules change or automatic
index deployment occurred. Confirm existing exact AUTH_ORIGIN, Firebase/Google
setup, private cache headers and rate secret/ingress protections. Publishing,
public URLs, paid editing, payments/receipts, analytics history and Phase 09 cleanup
remain pending. Cleanup gates remain disabled and no live records were seeded.

## Files and verification

- `apps/web/app/dashboard/{layout.jsx,page.jsx,[section]/page.jsx,loading.jsx,error.jsx,dashboard.css}`
- `apps/web/components/dashboard/{DashboardShell,DashboardParts,DashboardOverview,DashboardRecords,DashboardAccount}.jsx`
- `apps/web/lib/dashboard.server.js`, `apps/web/app/api/dashboard/[resource]/route.js`
- `apps/web/app/{profile,invitations}/page.jsx`, `apps/web/next.config.js`
- `packages/firebase/src/database/dashboard.js`, `database/index.js`, `firestore.indexes.json`
- `packages/ui/src/components/{EmptyState.jsx,empty-state.css,Button.jsx,button.css,index.js}`, `packages/ui/src/index.js`
- `packages/config/src/{dashboard.config.js,routes.config.js,error-messages.js,success-messages.js,index.js}`
- `packages/content/src/{dashboard.content.js,auth.content.js,index.js}`, `packages/auth/src/AccountControl.jsx`
- `docs/{CUSTOMER_DASHBOARD,ARCHITECTURE,PRIVACY_ARCHITECTURE,DATABASE_SCHEMA,FIREBASE_SETUP,SECURITY}.md`, `AGENTS.md`
- `.agents/skills/{momentia-design,momentia-components,momentia-motion}/SKILL.md`

Dependencies: existing Next.js/React, Firebase Admin, shared auth/UI/config/content,
Lucide and shared Motion/Gooey Toast only. No packages or lockfile changes were
needed. Tests, lint, build and browser/skill gate verification were skipped as
explicitly requested; responsive/themed behaviour has not been runtime verified.
