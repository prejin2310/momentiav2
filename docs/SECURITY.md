# Security foundation - Phase 05G

This phase prepares reusable controls and strengthens current server/rules code.
It is not a production security certification. No live cloud data was deleted,
no rules/indexes/IAM/buckets were deployed, and no scheduler was enabled. Tests,
lint and build/browser verification were explicitly skipped.

## Identity, authorization and sessions

Firebase Google Sign-In remains the only customer authentication provider. The
browser uses `@repo/auth`; server guards verify signed Firebase session cookies
with Firebase Admin revocation checking, require `google.com`, and load the current
managed UID-keyed active profile. Client roles/custom request permissions are never
authorization. Existing profile transactions preserve role/status on later logins.

`@repo/auth/server` now additionally exports:

- `authorizeSession(app, {admin})`: independently verify the app cookie and current
  profile, requiring stored admin role when requested. Raw actor/token stays server-side.
- `assertResourceOwner(actor, ownerUid)`: accept only server-read ownership matched
  to an already verified actor, with explicit admin permission. Never use body/query
  owner IDs as resource proof.
- `requireAdminSession(app, returnTo)`: page guard for a future admin app. A page
  guard does not authorize subsequent API calls; the owner must render safe denied UI.
- `withApiAuthorization(app, {admin, scope, ownerOf}, handler)`: protected API wrapper
  with fresh verification, optional server-loaded owner check, same-origin mutation
  guard, distributed UID rate limit, private headers and safe fixed-key failures.

Existing web/Studio protected account routes retain server guards. Music GET routes
now use the wrapper and validated query allowlists, while library services still
verify permission independently. There is no admin portal implementation to expose
or scaffold in this phase. Shared music mutations and cleanup administration check
the current server profile role, never a token/body role claim alone.

Session cookies retain HttpOnly, host-only Path=/, SameSite=Lax, Secure and the
`__Host-` prefix in production, with the centralized five-day duration. App cookie
names allow only web/editor/admin. Origins have independent cookies/storage; no
tokens are transferred in URLs. Safe return paths reject external/protocol-relative
URLs, backslashes, controls, ambiguous double encoding, auth/API loops and common
credential query keys, including unsafe fallbacks.

Session POST checks a bounded JSON body, verifies a recent revoked-aware Google ID
token, rate-limits the verified UID, synchronizes the profile and only then creates
the cookie. DELETE checks origin and rate-limits the verified UID before revocation.
No draft/media operation runs during either action. Clients receive the existing
friendly auth rate-limit message on 429. Missing/invalid/transient services fail
closed with safe availability messages, not raw SDK exceptions.

## Shared request and privacy utilities

`@repo/firebase/security` is server-only; `@repo/firebase/safe-data` contains only
pure browser/server text/redaction checks, with no SDK or credentials.

| Utility                         | Contract                                                                                                                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `assertSameOrigin`              | Exact configured AUTH_ORIGIN and request Origin, same-origin Fetch Metadata when present, custom X-Momentia-Auth header and JSON MIME; no permissive credentialed CORS                     |
| `readBoundedJSON`               | Stream-count bytes rather than trusting Content-Length; default 20,000 bytes/10 seconds, fatal UTF-8 decoding, plain top-level object and explicit key allowlist; reject compressed bodies |
| `validatedQuery`                | Required/optional key allowlists, no duplicates/unknown keys, bounded decoded values and no control characters                                                                             |
| `validateEnvironment`           | Required nonempty server values; control/newline rejection, with explicit multiline-secret opt-in; never echo values                                                                       |
| `validateServerURL`             | Protocol/origin/path/credential checks; HTTPS in production and no wildcard origins                                                                                                        |
| `secureJSON`, `securityFailure` | Private no-store/nosniff/no-referrer responses and fixed catalog error keys/statuses                                                                                                       |
| `limitServerRequests`           | Distributed transactional UID/trusted-ingress rate windows; no arbitrary forwarded-header identity                                                                                         |
| `safeCustomizationText`         | Reject HTML tags/control characters and executable/inline-data URL schemes; do not silently strip or execute text                                                                          |
| `redactSensitiveData`           | Deny unknown/free-text diagnostics; return only bounded numeric operational fields and a retryable boolean                                                                                 |
| `createContentSecurityPolicy`   | Prepared nonce/explicit-origin CSP builder, not a globally activated CSP                                                                                                                   |

Generic customization maps remain bounded plain JSON: no functions, special
objects, unsafe prototype keys or executable imports. Server schema validation
rejects markup/schemes, and Studio's valid-preview field layer rejects them too.
React escapes customer text; no customer string reaches dangerouslySetInnerHTML,
eval, Function or dynamic template code loading. Native text inputs may retain
invalid raw edits locally for recovery, but they do not become valid previews or
cloud content. Existing local drafts remain recoverable/exportable; new backup
imports reject unsafe customization text before the atomic local write.
Template rendering code/assets remain installed code. Phase 05F limits imported
appearance to editable schema fields, protecting font stylesheet/design infrastructure.
These generic checks do not replace exact template/field validation or a URL policy
in a future paid publisher. Do not add rich HTML support without an explicit review.

No invitation content, names, event details, media bytes, backup payloads, tokens,
private locators or raw provider errors belong in analytics, telemetry or logs.
No invitation analytics/telemetry integration was added. Existing auth diagnostics
are development-only coded events/state flags/allowlisted error codes; the session
warning contains a fixed category. Keep event labels hardcoded and use redaction
for future operational metadata. Never log MediaError cleanupTargets or full errors.

## Rate limiting and headers

Auth, protected API and media helpers reuse the same Firestore primitive. Counters
live under private `settings/securityRateLimits/windows/{HMAC}`. Scope/identity is
keyed with server-only SECURITY_RATE_LIMIT_SECRET, otherwise the existing Firebase
private key, otherwise Appwrite API key. Secrets must be at least 32 characters;
a dedicated random secret of at least 32 bytes is recommended. No new secret is
required when the existing server credential is present. No raw UID/IP is stored.
Rotating the secret resets the effective windows; never expose it as NEXT_PUBLIC_*.

Defaults are 60 reads or 10 mutations per verified identity/scope per minute,
centralized in securityConfig. Counters contain count, resetAt, expireAt and
server-generated updatedAt. ExpireAt marks 24-hour operational retention; it does
not automatically delete rows. Old `settings/mediaRateLimits/windows` rows are no
longer written and require the same approved maintenance/optional windows TTL.
No counter TTL was enabled in this phase. Additional wrapper/domain checks may
consume separate scopes for the same request.

Invalid unauthenticated requests have no trusted UID and are **not** protected by
these per-UID windows. Before production, configure trusted-ingress/hosting abuse
limits, bounded concurrency and provider quotas. Never invent an IP from an
untrusted X-Forwarded-For header. The prepared public media helper requires an
ingress-derived identity before a public delivery route may be connected.

Both current apps apply nosniff, no-referrer, SAMEORIGIN framing and disabled
camera/microphone/geolocation headers. Production adds HTTPS HSTS without assuming
all subdomains are controlled. Private APIs/media use no-store/CDN no-store, Cookie
variance and noindex/noarchive. Same-origin framing preserves Studio's isolated
preview iframe. The generic expired page is dynamic, no-store and noindex.

A strict nonce CSP is prepared but deliberately **not active globally**: Next/theme
inline scripts, Firebase auth and template/font origins need a complete nonce and
explicit-origin integration before enforcement. The helper has no unsafe-eval,
allows inline styles needed by current UI and only same-origin workers. Integrate
and verify it before production; do not claim enforced CSP based on the helper.
Provider/hosting configuration and broad DDoS protections remain manual.

## Firestore rules and server DTOs

Source rules remain deny-by-default and are **not deployed automatically**:

- All browser writes are denied, including customer roles/status, profile creation,
  pricing, payment status, order updates and publication/date/expiration changes.
- Only Google-authenticated active owners may get their own profile and bounded
  own-order reads. Order list queries need the matching owner filter and limit 1-50.
- All invitation browser reads are now denied, including owners. Rule snapshots
  cannot redact fields after expiration; owners use verified server DTOs instead.
- Payments, cleanup jobs, templates/pricing, music, settings, unknown paths and
  subcollections remain denied. Admin browser auth has no rules bypass.

Verified owner repositories expose invitation content only while status is
published and the final-event expiry is in the future. Other states expose only
ID/status/expiry summaries. Owner DTOs no longer return raw media/provider/order/
account snapshots. Public reads use the explicit approved DTO and return null for
expired, publishing, cleanup, deleted, unlisted, revoked or invalid records. Full
private reads required for cleanup remain internal, admin-verified and non-HTTP.

Admin SDK bypasses rules, so IAM and these server checks are mandatory. Existing
ten composite indexes remain prepared, including cleanupJobs status/runAfter.
Expiration scans use the normal expiresAt index. No index/rule change was deployed.
Server timestamp fields remain Firebase serverTimestamp; event/expiry/lease times
are derived domain timestamps, not browser-generated audit data.

## Private Appwrite storage

Existing buckets remain private and API keys stay server-only. Actual WebP bytes,
codec-only metadata, full decoded dimensions and strict size below 400,000 bytes
are enforced independently on the server. Gallery max four and supported bride/
groom/cover counts remain 1/1/1; exact template slot/version policy is mandatory.
Shared licensed MP3 remains separate, at most 5,000,000 bytes. No Firebase Storage.

Protected retrieval/metadata require active verified accounts and ownership/admin.
Both recheck live status/expiry after provider reads. Prepared public delivery
resolves only approved active published slot references, never arbitrary bucket/
file paths; no public media route was enabled. Media responses are private/no-store
and never return owner/account/payment metadata or storage credentials. Customer
uploads always refuse until trusted captured-payment/publishing coordination exists.

The old `deleteExpiredInvitationMedia` entry now delegates to the hard-disabled
full cleanup coordinator; it is not an alternate ungated deletion path. See
[DATA_RETENTION.md](DATA_RETENTION.md) for durable checkpoints, leases, minimal audit
records and the Phase 09 activation requirements. Never treat a raw SDK adapter,
client receipt or admin UI flag as payment/publication permission.

## Expiration, caches and unavailable UI

Central helpers derive the final scheduled date from approved explicit event
paths, then compute midnight seven calendar days later in the configured IANA
timezone. Date changes are server-only; future publishing must derive and freeze
the schedule from template-validated content. Read-time expiration is independent
of persisted lifecycle status or cleanup progress. See [DATA_RETENTION.md](DATA_RETENTION.md).

`ExpiredInvitation` is reusable presentation-only UI at `/invitation-expired`.
It shows the requested generic copy and accepts no customer record/slug/media.
There is no guest invitation route or complete publishing workflow yet. Future
guest handlers must use active DTO/media guards and return this view without
fetching personal expired content. No-store is the current cache strategy; future
CDN/service-worker/derived-image caches need coordinated purge/invalidation on
expiry/revoke/delete, including all variants. Already downloaded copies cannot
be recalled. Do not expose private celebrations through indexing or public listing.

## Pending manual production configuration

1. Publish reviewed Firestore rules manually, including the invitation-read closure;
   review the ten indexes/exemptions and wait for readiness. Old deployed rules are
   not changed by this source update. No seeded production records.
2. Confirm Google is the only enabled Firebase user provider, authorized domains,
   per-app exact AUTH_ORIGIN, HTTPS/host-only cookies and reverse-proxy behaviour.
3. Review least-privilege Firebase/Auth/Firestore IAM and private Appwrite bucket/file
   grants. Images max 399,999 bytes; music max 5,000,000. Keep keys out of clients/logs.
4. Configure a dedicated server-only rate secret if desired, trusted-ingress abuse
   limits and approved counter/log retention. Never enable invitation TTL as cleanup.
5. Complete CSP nonce/origin integration and hosting header/cache checks before launch.
6. Keep MOMENTIA_CLEANUP_ENABLED=false/unset and code cleanup.enabled=false. Phase 09
   must review/verify durable cleanup, privileged workload identity, provider failures,
   cache invalidation, immutable schedules/manifests and operational/legal retention.
7. Review legacy schemas/schedules manually; unknown/inconsistent data fails closed,
   without automatic cloud migration or silent expiration extension. Keep legal
   policy approval gates; do not claim currently automated server deletion.

Source guidance: [Firebase query rules are not filters](https://firebase.google.com/docs/firestore/security/rules-query),
[OWASP CSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).

## Phase 05G file inventory and dependencies

| Files added/updated                                                                                                                                                        | Responsibility                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `packages/config/src/retention.config.js`, `security.config.js`, `backend.config.js`, `index.js`                                                                           | Central retention, lifecycle constants, limits, response headers and disabled cleanup policy                         |
| `packages/firebase/src/security/data.js`, `http.js`, `rate-limit.js`, `csp.js`, `index.js`, `packages/firebase/package.json`                                               | Pure safe text/redaction, server request/env/rate/header/CSP utilities and explicit exports                          |
| `packages/firebase/src/database/expiration.js`, `lifecycle.js`, `schemas.js`, `documents.js`, `repositories.js`, `index.js`                                                | Final-event scheduling, lifecycle transitions, minimal tombstone/job schemas and expired-content DTO redaction       |
| `packages/firebase/firestore.rules`                                                                                                                                        | Google/active owner conditions, explicit query bounds and deny all invitation snapshots/client writes                |
| `packages/auth/src/server.js`, `navigation.js`, `service.js`                                                                                                               | Verified authorization middleware, streamed session validation/rate limits, safe redirects and friendly 429 handling |
| `packages/storage/src/cleanup.js`, `access.js`, `media.js`, `rate-limit.js`, `errors.js`, `index.js`                                                                       | Hard-disabled durable cleanup, shared expiry checks, metadata recheck and reused distributed limiter                 |
| `apps/editor/lib/music-library.server.js`                                                                                                                                  | Protected wrapper, query allowlists and safe private responses                                                       |
| `apps/editor/lib/field-validation.js`, `draft-backup.js`, `apps/editor/package.json`, `package-lock.json`                                                                  | Safe valid-preview/import text with local raw-draft/export preservation; existing Firebase workspace dependency      |
| `apps/web/next.config.js`, `apps/editor/next.config.js`                                                                                                                    | Shared response headers and production HSTS                                                                          |
| `packages/content/src/invitation.content.js`, `privacy.content.js`, `index.js`, `packages/config/src/error-messages.js`                                                    | Generic expired copy, review-only retention disclosure and centralized safe errors                                   |
| `packages/ui/src/components/ExpiredInvitation.jsx`, `expired-invitation.css`, `components/index.js`, `src/index.js`                                                        | Reusable themed unavailable view and public component API                                                            |
| `apps/web/app/invitation-expired/page.jsx`                                                                                                                                 | Generic dynamic/noindex unavailable page, with no customer lookup                                                    |
| `.env.example`, `apps/web/.env.example`                                                                                                                                    | Optional server rate secret and explicitly disabled cleanup flag examples                                            |
| `docs/SECURITY.md`, `DATA_RETENTION.md`, `PRIVACY_ARCHITECTURE.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `APPWRITE_SETUP.md`, `AUTHENTICATION.md`, `FIREBASE_SETUP.md` | Current controls, contracts, retention, compatibility and pending setup                                              |
| `AGENTS.md`, `.agents/skills/momentia-components/SKILL.md`, `.agents/skills/momentia-design/SKILL.md`                                                                      | Contribution/privacy/lifecycle guidance                                                                              |

No external dependency or cloud service was added. Editor explicitly lists the
existing Firebase workspace for its pure safe-data import; lockfile sync used
scripts disabled. Tests, lint and build verification were skipped.

## Phase 06 dashboard addition

The dynamic website dashboard reuses server Google/current-profile verification.
createCustomerDashboard independently verifies every operation and scopes lists,
counts and cursors to the verified UID even for administrators. API handlers add
existing distributed auth/rate/header guards. No caller owner/role is accepted.
Allowlisted DTOs omit credentials, storage locators and raw content. Inactive
records retain only ID/status/expiry plus non-content publishedAt/viewCount; generic
repositories keep their earlier narrower summaries. There is no payment-record
customer endpoint, upload, mutation, publication or cleanup operation. Owner order
status/reference presentation does not authorize payment transitions.

Dashboard routes are dynamic/private/no-store/noindex; browser pagination discards
stale requests and offers safe errors. Known expiry also removes active UI data
while the tab remains open. Server checks remain authoritative and downloaded
copies cannot be recalled. Existing Firestore rules remain unchanged. Five prepared
indexes need manual review/deployment (15 total). No verification or live cloud
operation was performed. See CUSTOMER_DASHBOARD.md for the full current inventory.

