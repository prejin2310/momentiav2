# Firebase setup ? Phase 05A

Firebase Authentication owns user identity. Cloud Firestore owns users, published
invitations, orders and payment records. Firebase Storage is not used.

## Manual Console setup

Create separate development and production Firebase projects, register a web app
in each, configure required authentication providers and authorized domains, and
create Firestore manually. Do not enable test-mode rules. Copy
`packages/firebase/firestore.rules` into the Console rules editor and publish
manually. No resources or rules are deployed by repository code.

Phase 05C replaces the old profile-write rules. All browser writes are denied.
Owners may get their own profile; active owners may get/query their own invitations
and orders with bounded owner-filtered queries. Catalog, settings, payments,
cleanup jobs and unknown collections are denied. Public invitation reads require
the prepared server DTO. Admin bypasses rules, so repositories verify identity,
current account status, role and ownership. See [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)
for fields, nine composite indexes, field exemptions and manual deployment steps.

## Exact environment locations

Copy the root `.env.example` into the application that will own the integration:

| Application        | Local development        | Optional local production configuration |
| ------------------ | ------------------------ | --------------------------------------- |
| Website            | `apps/web/.env.local`    | `apps/web/.env.production.local`        |
| Studio             | `apps/editor/.env.local` | `apps/editor/.env.production.local`     |
| Admin (future app) | `apps/admin/.env.local`  | `apps/admin/.env.production.local`      |

These are paths relative to `D:/Dev Space/momentiav2`. `apps/docs` needs no backend
credentials. The root `.env.example` is a template, not an automatically loaded
Next.js environment file. Packages read the owning application's environment;
do not place secrets in packages. Studio and admin are prepared locations, not
newly activated Firebase consumers. Only give credentials to apps that need them.

Set all five `NEXT_PUBLIC_FIREBASE_*` values from the registered web app:
API_KEY, AUTH_DOMAIN, PROJECT_ID, MESSAGING_SENDER_ID and APP_ID. These are public
identifiers. Never put a service account into public variables.

Set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY`
from a server service account for the same project. Keep the PEM private key
quoted with escaped `\n` line breaks; the adapter restores newlines. Keep downloaded
service-account JSON outside the repository. No credentials are supplied here.

Use development credentials in `.env.local`; for a local production build use
production credentials in `.env.production.local`. Next.js gives the environment
specific local file priority over `.env.local`. For future Vercel deployment set
Development/Preview to the development projects and Production to the production
projects in each app's project settings. Public identifiers are embedded at build
time: rebuild when changing environments. Never use production secrets for previews.
All `.env*` files are ignored except blank examples; never force-add secret files.

## Entry points

- `@repo/firebase` keeps browser authentication and legacy validation helpers;
  profile persistence is server-only through `@repo/firebase/database`.
- `@repo/firebase/client` also exposes `getFirebaseClientApp(config)`; pass explicit
  `process.env.NEXT_PUBLIC_FIREBASE_*` references as in `apps/web/lib/firebase.config.js`.
- `@repo/firebase/server` exposes lazy `getFirebaseAdmin()` returning `{ app, auth, db }`.
  Import only in Node.js server modules. It imports `server-only`, has a separate
  export, and is never re-exported by the browser barrel. Next.js rejects client
  imports of this entry point. Do not use it in Edge runtime or shared client config.

Initializers reuse named apps scoped to the configured project (and web app for
clients). Missing configuration fails when called, not at module import/build.
Phase 05B adds authentication/sessions and Phase 05C adds verified profile writes.
Publishing handlers and payments remain deferred.
Map failures to the existing safe message catalogs; never render SDK exceptions.

Reference: [Firebase Admin setup](https://firebase.google.com/docs/admin/setup).

Phase 05B now implements Google authentication and verified server sessions. Follow
[AUTHENTICATION.md](AUTHENTICATION.md) for AUTH_ORIGIN, both app environments,
authorized domains, redirect helper proxy and Google OAuth handler URLs. Profile
persistence is added by Phase 05C through the verified UID-keyed server service;
browser clients cannot create/update customer privileges.

Phase 05D adds the music availability/status/title index in
`packages/firebase/firestore.indexes.json` (ten total), plus private server-only
rate counters under `settings/mediaRateLimits/windows`. Existing deny-by-default
rules protect that subcollection without widening browser access. Review server
IAM for library/rate-counter transactions and create the index manually; no
configuration was deployed. Counter expiry/optional `windows` TTL needs an explicit
manual maintenance policy, separate from invitation cleanup. See
[Appwrite setup](APPWRITE_SETUP.md) and [database schema](DATABASE_SCHEMA.md).

Phase 05G source rules close **all invitation client reads** and require a current
active Google owner for allowed profile/order reads. Server DTOs redact expired
content. Review and publish rules manually before relying on this changed policy;
no deployment was performed. Existing ten indexes still cover prepared queries.
The shared limiter now writes private settings/securityRateLimits/windows counters;
old mediaRateLimits rows need approved maintenance/optional operational TTL.
No invitation TTL or cleanup schedule should be enabled. Verify server IAM for
authenticated profile/rate/job transactions, Google-only providers and per-app
origins. Optional SECURITY_RATE_LIMIT_SECRET stays server-only; existing Firebase
private key is the fallback. Cleanup code/flag remain disabled until Phase 09.
See [SECURITY.md](SECURITY.md) and [DATA_RETENTION.md](DATA_RETENTION.md).

## Phase 06 dashboard indexes (manual)

Review the five additional invitation composite indexes in firestore.indexes.json,
then deploy/configure them manually and wait for readiness (15 source indexes total).
See [CUSTOMER_DASHBOARD.md](CUSTOMER_DASHBOARD.md) for field orders and query/DTO
contracts. Missing indexes show a safe dashboard error, never fabricated totals.
The Node.js website requires the existing Admin/session environment and exact
AUTH_ORIGIN. Customer SDK invitation snapshots remain denied; verified server
operations provide metadata. No rules change, deployment, seeds or cloud writes
were performed in this phase. Native aggregation and server API rate windows need
normal Firestore IAM/quota/billing configuration; no new cloud service is required.

