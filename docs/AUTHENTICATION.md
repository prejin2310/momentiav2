# Google authentication ? Phase 05B

`@repo/auth` owns the reusable AuthProvider, useAuth, Google services and account
controls. Both web and Studio mount it inside the existing Theme/Toast providers.
The sign-in page has one Google action. Firebase Authentication automatically
creates an identity on first Google sign-in. UID, name, email and picture come
from verified Firebase claims. Phase 05C now synchronizes the minimal UID-keyed
Firestore customer profile in the verified server session POST, before setting
the cookie. See [database architecture](DATABASE_SCHEMA.md).
The old mandatory WhatsApp/profile form has been removed from this phase.

## Console and environment setup

Use the same Firebase project/web app credentials for web and Studio within each
environment; keep development and production projects separate. Fill the five
NEXT_PUBLIC_FIREBASE_* values and three FIREBASE_* Admin secrets in:

- `apps/web/.env.local` (production-local: `.env.production.local`)
- `apps/editor/.env.local` (production-local: `.env.production.local`)

Set server-only `AUTH_ORIGIN` to the exact current app origin without a trailing
slash (local web `http://localhost:3000`, Studio `http://localhost:3002`). It is
mandatory in production. Vercel projects must each set their own origin and
server credentials. No cookie Domain attribute is used. The docs/admin apps
are not authentication consumers in this phase. Never commit credentials.

Manually enable Google only under Firebase Authentication, set the support email,
add both application hostnames (and localhost for development) as authorized
domains, and disable email/password providers. Do not deploy cloud resources from
this repository. The restricted service account needs Firebase Authentication
session/user access and, from Phase 05C, Firestore profile transaction access; never expose its private key to browser code.

Popup is preferred; blocked/unsupported popups fall back to redirect. A cancelled
popup stays cancelled and does not trigger an unexpected redirect. Errors map to
central safe catalogs and Gooey Toast; inline sign-in errors remain visible.
For browsers restricting third-party storage, use each app's own hostname as its
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN and authorize
`https://<that-host>/__/auth/handler` in the Google OAuth client. Both Next configs
proxy `/__/auth/*` to the configured project's `firebaseapp.com` helper, without
redirecting the helper requests. Only trusted project-ID characters are accepted
in that proxy destination. For local HTTP development prefer popup with the
Console-provided firebaseapp.com domain. Redirect fallback on a deployed custom
domain requires the matching authDomain, OAuth redirect URI and authorized domain;
these remain manual Console settings. Rebuild after changing public variables.

## Sessions and authorization

Client persistence is explicitly local and maintained by Firebase, including
redirect-result handling. Do not manually store tokens in localStorage or URLs.
Each origin signs in independently with Google when needed; no localStorage,
IndexedDB, cross-origin token transfer or shared-domain cookie is assumed.
Google may reuse its own login, but web login does not silently log into Studio.
Likewise drafts created on Studio remain on Studio's origin.

`/api/auth/session` exists on both apps with GET, POST and DELETE handlers from
`@repo/auth/server`. POST accepts a verified Google ID token only when sign-in
is recent (five minutes), then creates a five-day HttpOnly, SameSite=Lax cookie.
Production uses Secure and __Host- cookie names. Per-app cookie names prevent
collisions on localhost's different ports. Production always requires HTTPS.
No CORS access is granted. Mutations require exact configured Origin, JSON and a
custom header to prevent cross-site form/session-login requests. Session responses
are no-store and expose only public user fields. No SDK credentials are returned.

All session verification uses Admin `verifySessionCookie(cookie, true)` to check
expiry/revocation and enforce Google as the sign-in provider. Protected pages use
`requireSession`; future protected backend handlers must call `requireApiSession`
and return 401 for null, then enforce ownership/role/business rules themselves.
Page guards or client context alone never authorize a backend operation.
Client focus checks catch revoked/expired sessions; token observer synchronization
never grants UI access without a verified server session. Expired cookies require
fresh Google sign-in rather than accepting an old authentication time indefinitely.

Logout revokes Firebase refresh tokens/server sessions for that identity, clears
the local host cookie, then signs out this origin's client. Transient revocation
failures retain the cookie so logout can be retried; expired/revoked cookies are
simply cleared. Other origins/tabs
check revocation on their next verified request/focus; their browser persistence
is not assumed cleared remotely. If the network prevents logout, failure is shown
and the user can retry; success is never reported for an incomplete operation.

## Customer flow

Guests may browse, customize and preview. Studio saves its draft before leaving
for authentication/account navigation. Continue requires authentication, returns
to the same validated local path with draft query/hash and leaves publishing as
the existing future-work notice. Sign-in return paths reject other origins,
protocol-relative URLs, controls, backslashes and authentication/API loops.
Navigation uses full reloads after logout/return to clear stale protected page UI.

`/profile` shows read-only Google identity. `/invitations` and `/dashboard` are
protected placeholders. `/checkout` and `/publish` are protected availability
notices, not payment/publishing implementations. They exist in both apps and
recheck sessions on the server. Authentication persists only the minimal customer profile. No draft/media
uploads, cloud draft sync, payment or publication are performed by authentication.
Google pictures are restricted to HTTPS googleusercontent.com hosts, use no-referrer
and fall back to the existing brand icon if unavailable.

Tests, lint and build verification were skipped at the user's request for Phase 05B.
Manual Google sign-in remains pending actual Console configuration and credentials.

References: [Firebase session cookies](https://firebase.google.com/docs/auth/admin/manage-cookies),
[redirect best practices](https://firebase.google.com/docs/auth/web/redirect-best-practices).

## Local sign-in troubleshooting

A successful Google account selection still requires all three Admin environment
variables to create the server session. In particular, `FIREBASE_PRIVATE_KEY`
must contain the actual service-account PEM key (quoted with escaped newlines),
not a file path or the browser API key. Obtain it manually from Firebase Console
Project settings > Service accounts, keep it private, and restart the app server
after updating its `.env.local`. Do not paste the private key into chat or logs.
Missing Admin configuration is a 503 availability error, not rejected identity.
Development-only diagnostics report a fixed failure category without SDK messages.
Popup diagnostics separately report allowlisted Firebase codes; a popup cancellation
and an Admin session failure are separate stages and may require separate fixes.

Popup recovery: after Firebase reports `auth/popup-closed-by-user`, the next
explicit Continue with Google click uses redirect rather than opening another
popup. Closing a popup never starts a redirect automatically. The existing
returnTo URL remains intact. Redirect still requires the domain/helper setup
described above and may be affected by third-party storage restrictions.
The auth service caches initialization per Firebase Auth instance, so Strict
Mode remounts do not independently consume redirect results. Session focus
checks and observer writes are suppressed during explicit sign-in/logout; a
revision counter prevents older checks overwriting the operation's result.

## Phase 05C profile and database authorization

`synchronizeGoogleCustomer` verifies the token independently and upserts only
`users/{uid}` in a transaction. Existing nonempty identity fields, creation date,
role and privileges are preserved; only missing identity fields and server login/
update timestamps are refreshed. Legacy extra fields remain private and untouched.
Profile failures prevent setting a new cookie; no draft/media operations run.

## Phase 05G authorization and request hardening

`@repo/auth/server` now exposes authorizeSession, assertResourceOwner,
requireAdminSession and withApiAuthorization. Reuse these for protected routes/APIs;
every service still verifies Firebase Google identity, current active profile and
ownership/admin permission independently. Never accept client roles/owner IDs as
proof. Existing web/Studio account guards remain; music APIs use the new wrapper.
No unused admin portal routes were scaffolded.

Session POST uses streamed bounded JSON (20,000 bytes, 10 seconds), explicit keys,
recent/revoked-aware token verification and per-UID rate limits before profile and
cookie mutations. Origin/custom-header/JSON/Fetch Metadata checks protect session
POST/DELETE. Secure host-only cookie attributes and the five-day duration remain.
Safe redirects reject encoded ambiguities, external/auth/API loops and credential
query keys. Frontend 429 responses map to the centralized friendly rate-limit copy.
Private responses are no-store/no-referrer/nosniff/noindex. No draft/media reads,
association or uploads run during auth. See [SECURITY.md](SECURITY.md) for shared
utilities, optional secret, trusted-ingress/CSP limitations and manual configuration.
Both popup and completed redirect logins perform the session exchange, even when
a redirect returns to a still-valid same-UID cookie, refreshing profile login timestamps.
Suspended/closed profiles cannot obtain or use application sessions. Server session
checks now require Firestore availability and a valid active profile, including
for cookies issued before Phase 05C; those users may need to sign in again.

`getSessionRepositories(app)` exposes the server read repositories using the
existing host cookie. Each repository operation independently checks revocation,
Google provider, current profile status, role and ownership. `requireApiSession`
continues to supply identity, not payment/publication authorization. Backend handlers
must still enforce operation-specific policy. See [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)
for the public DTO boundary, schema details and manual rules/index/IAM updates.
