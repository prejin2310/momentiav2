---
name: momentia-components
description: Create, extend, or refactor reusable Momentia UI components and page sections across the customer website, Studio editor, and admin portal. Use for component APIs, shared UI organization, styling reuse, and animation utilities; keep application business logic outside shared presentation components.
---

# Momentia components

Read [AGENTS.md](../../../AGENTS.md), [DESIGN.md](../../../DESIGN.md), and the
[momentia-design skill](../momentia-design/SKILL.md) for architecture and visual
constraints. Apply this approach across `apps/web`, `apps/editor`, and `apps/admin`.

## Reuse before creation

Before creating a component, inspect `packages/ui/src`, its exports, and existing
application usage. Reuse or extend an existing component when its responsibility
matches. Avoid duplicate JSX, CSS, Tailwind class recipes, and business logic.
Keep shared variant styling in the component or a shared recipe rather than
copying class strings into consumers. Do not create speculative abstractions:
extract a clear presentation responsibility or repeated pattern, and add only the
variants needed by actual consumers.

Create reusable components incrementally, in separate `.jsx` files under
`packages/ui/src/components`. This applies to Button, TextField, Textarea, Select,
Checkbox, Card, Modal, BottomSheet, Badge, Typography, Skeleton, Loader, and Tooltip
when required. Do not scaffold the whole inventory merely because it is listed.

## Target organization

```text
packages/ui/
├── src/
│   ├── components/
│   │   ├── Button.jsx
│   │   ├── TextField.jsx
│   │   ├── Card.jsx
│   │   ├── Select.jsx
│   │   ├── Modal.jsx
│   │   ├── BottomSheet.jsx
│   │   ├── Typography.jsx
│   │   └── index.js
│   ├── backgrounds/
│   │   ├── DotGrid.jsx
│   │   ├── LineGrid.jsx
│   │   ├── FadedGrid.jsx
│   │   └── index.js
│   ├── tokens/
│   ├── animations/
│   ├── hooks/
│   ├── utils/
│   └── index.js
└── package.json
```

This tree is the destination for incremental development, not a requirement to
create unused components. Components and backgrounds now live in their named
folders; semantic tokens live in `src/themes/tokens.css`, with the stable public
`@repo/ui/tokens.css` entry point. Do not create competing token sources.

Export shared components through category `index.js` files and `src/index.js`.
Use explicit named exports, keep `package.json` exports aligned, and preserve
compatibility entry points such as `@repo/ui/button` when moving implementations.
Avoid barrel dependency cycles: internal components import sibling files directly.
Keep client boundaries at interactive components so static UI stays server-capable.
Use JavaScript only: `.jsx` for React and `.js` for hooks, utilities, configuration,
and content. Do not add TypeScript source, declarations, or compiler configuration.

## Documented, composable APIs

Paper-tone button colours are approved in
[DESIGN.md](../../../DESIGN.md#approved-paper-tone-buttons). When implementing
them, extend the existing Button with a constrained tone prop for yellow, mint,
pink, lavender, and blue, keeping tone separate from action variant and size.
The current Button supports `tone="yellow"`; add remaining tones incrementally
when a requested component change needs them. Reuse the existing palette tokens and centralize the
foreground pairings and interaction states in shared styling. PaperSticker is
a non-interactive label; retain native button/link semantics, visible focus,
and 44px touch targets for actions. Do not restyle unrelated buttons just because
the palette is available.

- Document props with JSDoc where useful for editor autocomplete, including native
  React element attributes. Forward standard attributes, accessible names, refs,
  and event handlers. Do not introduce TypeScript syntax or prop interfaces.
- Use constrained variant, size, and semantic color props where relevant. Cover
  icons, labels, disabled, loading, invalid, selected, and open states as required
  by the component; do not force irrelevant options onto every component.
- Support `children` and composition for content-bearing components. Avoid a
  large collection of flags or a schema that attempts to describe every layout.
- Use native `onClick`, `onChange`, and related event signatures where appropriate;
  define explicit callbacks such as `onOpenChange` for compound interactions.
  Keep controlled and uncontrolled behavior clear and consistent.
- Resolve variants, colors, typography, spacing, and motion through shared design
  tokens. Allow documented composition hooks without repeating base styling in
  pages. Use Lucide icons consistently.
- Keep API calls, Firebase operations, routing decisions, publishing workflows,
  and domain validation out of generic UI primitives. Pass state and callbacks
  from the application. Extract genuinely shared domain logic into its owning
  package or application module, rather than duplicating it or placing it in UI.

Expected consumer ergonomics when these components are implemented:

```jsx
<Button variant="primary" size="lg">Explore Designs</Button>
<Button variant="outline" size="md">Preview</Button>
<Button variant="primary" loading={true}>Publishing</Button>

<TextField label="Full Name" placeholder="Enter your name" required />
<TextField label="Email" type="email" placeholder="Enter your email" />
```

Choose practical defaults. A loading Button retains an accessible label, exposes
busy state, and prevents duplicate activation. A TextField associates its label
with a stable input ID, forwards native input props, and connects helper or error
text through `aria-describedby`; expose invalid state without relying on color.

## Pages, motion, and accessibility

Keep page files minimal and focused on layout, data, and business logic. Split
large pages into meaningful named sections in the owning application's component
directory. Keep sections local until they serve a shared need; shared UI primitives
belong in `packages/ui`.

Reuse animation helpers and Motion configurations from `src/animations` as real
needs arise. Use `getMotionConfig` from `@repo/ui/animations` to read centralized timing and
easing tokens when Motion needs numeric values; do not repeat token parsing or animation objects
across components. Put reusable UI hooks and small utilities in their respective
directories. Follow DESIGN.md for reduced-motion behavior in CSS and Motion.

Maintain mobile-first layouts, consistent styling, semantic HTML, visible focus,
keyboard operation, contrast, and comfortable touch targets. Modals and bottom
sheets need accessible names, focus containment and restoration, Escape dismissal,
and appropriate background interaction handling. Tooltips must work on focus as
well as hover and must not hold essential information only available on hover.
Skeletons are decorative; loaders announce useful status without repeated noise.
Keep application brand styles isolated from independent invitation templates.

For implementation work, run affected lint checks and production builds and verify relevant
interaction and responsive behavior. For a guidelines-only task, update skills
and documentation without creating components, restructuring source, or building
pages unless separately requested.

## Themes and content boundaries

Every shared component and background must use semantic CSS variables for Light
and Dark themes. Use ThemeProvider and ThemeToggle for Light, Dark, and System
preferences, with the pre-paint script in the root layout. Do not implement local
storage or OS-theme listeners per component. Keep template themes independent.

Use `@repo/config` for site settings, routes, navigation, contact and social details,
and shared error, success, and validation messages. Use `@repo/content` for page
headings, descriptions, labels, and structured sections. Import content and pass it
into reusable components rather than embedding page copy or links in JSX. Keep
business logic outside UI and public data modules. Never expose backend error
strings or secrets to users, and never invent contact details or legal policies.
See [architecture guidance](../../../docs/ARCHITECTURE.md) for current entry points,
content approval states, and verification commands.

## Centralized notifications

Use `ToastProvider` from `@repo/ui/components` and `toast` from `@repo/ui/utils`.
Mount the provider once in each root application layout, inside ThemeProvider and
the application brand scope. Do not import `goey-toast`, its stylesheet, or Sonner
in pages or feature code; those are owned by the shared provider/facade.

Use success/error/warning/information/loading and promise helpers rather than
building local notifications. Use centralized success, error, validation, and
app notification message keys. Unknown errors must fall back to friendly messages;
never pass raw backend errors or sensitive descriptions to a renderer. Respect
active-message deduplication and use explicit operation IDs for distinct concurrent
work. Prefer promise factories so duplicate calls do not start duplicate work.

Keep toast colors tied to Light/Dark semantic tokens, preserve accessible live
announcements and close controls, and keep positioning responsive. Follow the
[motion skill](../momentia-motion/SKILL.md) and
[notification API guide](../../../docs/NOTIFICATIONS.md). Use only JavaScript and
JSX; run focused lifecycle tests, lint, and builds when modifying the integration.


## Backend integration boundary (Phase 05A)

Read [backend architecture](../../../docs/ARCHITECTURE.md#phase-05a-backend-foundation)
when connecting UI to persistence. Unpublished drafts and local media stay in
IndexedDB with no cloud sync. Keep `@repo/firebase/server` and `@repo/storage/server`
out of client components and browser barrels; only the owning application's server
service may call them. The adapter provides no authorization or payment verification.
Future publish uploads require server-verified payment and explicit template media
policies; use `backendConfig` for ceilings and retention. Setup guides document the
ignored per-app environment files; never pass secrets as UI props or public config.


Phase 05B provides `@repo/auth` AuthProvider/useAuth and Google/account controls.
Reuse `AccountMenu`, `AccountDetails` and `ProfileAvatar` presentation components
from shared UI. Do not recreate per-app authentication contexts or cloud profile
forms. Read [authentication architecture](../../../docs/AUTHENTICATION.md) for
server session guards, per-origin persistence and draft-preserving navigation.

## Phase 05C persistence and privacy

Read [database contracts](../../../docs/DATABASE_SCHEMA.md) and
[privacy requirements](../../../docs/PRIVACY_ARCHITECTURE.md). Reuse server-only
`@repo/firebase/database` and `getSessionRepositories` from `@repo/auth/server`.
Keep schema/repository/auth operations outside presentation components. Customers
cannot write profile privileges, pricing, payment or publication fields. The shared
verified session service alone synchronizes UID-keyed profiles during sign-in.
Never sync drafts/media during auth or autosave. Keep the Studio privacy notice,
site-data-clearing warning, IndexedDB drafts and local autosave indicator. Public
reads must use an explicit DTO; never pass Admin snapshots or private references
to client UI. Database contracts do not authorize payments, publishing, uploads or
cleanup. Phase 05C skips tests and builds as explicitly requested.

## Phase 05D media services

Read [Appwrite integration](../../../docs/APPWRITE_SETUP.md) before media work.
Reuse server-only `@repo/storage/server`; provider adapters, validation, Firebase
authorization, rollback/recovery and rate limits belong outside shared UI.
Current image ceilings are 400,000 bytes per WebP (1 bride, 1 groom, 4 gallery),
4096 by 4096 maximum; shared MP3 ceiling is 5,000,000 bytes. Templates narrow
code-owned/versioned policies. Do not expose SDKs, bucket/file IDs or keys to UI.

Studio's existing music control uses read-only authenticated library routes and
centralized copy. No custom customer music uploads; preserve legacy local audio
preview. Customer cloud uploads are disabled pending verified paid publication.
Never connect editing, local upload controls, preview, auth or autosave to them.
Preserve IndexedDB after failures, privacy messages and the local-save indicator.
Use allowlisted DTOs and safe errors. Prepared public delivery must resolve active
published references and expire immediately; no general-purpose file endpoint.
Admin-only expired-media deletion is not full cleanup and never deletes shared
music/accounting records. Phase 05D skips tests/lint/builds and does not redesign UI.

## Phase 05E local lifecycle

Reuse [local draft services](../../../docs/LOCAL_DRAFTS.md), the existing IndexedDB
adapter and Zustand store. Draft UI passes callbacks; it never implements separate
persistence or reaches into provider SDKs. Keep shared TextField/Button/Modal,
compact mobile confirmations, safe centralized toast feedback and local save state
visible. Preserve history and binary Blob/object URL management. Saved requires a
committed transaction; conflicts/quota failures must retain edits and offer backup
or separate-copy recovery. Never silently remove drafts or other drafts' media.

Backup/import stays local and bounded; warn about personal unencrypted files and
assign fresh IDs atomically. Auth changes do not claim/upload guest work. Filter
explicit account associations and explain shared-browser limits. Navigate website
users to Studio's local list without data/tokens/IDs crossing origins. Publishing
remains disabled. Phase 05E skips tests/builds; do not add speculative UI or systems.

## Phase 05F image optimization

Reuse [MEDIA_OPTIMIZATION.md](../../../docs/MEDIA_OPTIMIZATION.md) and browser-only
`@repo/storage/client`; never expose server SDKs through browser imports. Public
config owns slot policies/processing limits. Optimized WebP is strictly below
400,000 bytes; bride/groom/cover 1 each, gallery 4, cover only when declared.
Source input safety limits differ from the final byte limit. Shared music remains
MP3 max 5,000,000 bytes, with no new customer audio upload.

Image controls delegate workers, native orientation/resize/crop, metadata removal,
batch rollback, IndexedDB and authorization to domain services/store. Reuse existing
fields/Modal/Button, localized status/error catalogs and the shared toast facade.
Preserve previous photos on processing failure, optimized memory on storage failure,
undo/redo, backup/restore and object URL cleanup. No arbitrary remote photo URL entry
or cloud compression/upload during creation. Existing legacy drafts remain intact;
imported image copies are optimized. Future publication remains disabled and must
verify payment/owner/actual bytes server-side. Phase 05F skips tests/builds.

## Phase 05G security and unavailable invitations

Read [SECURITY.md](../../../docs/SECURITY.md) and
[DATA_RETENTION.md](../../../docs/DATA_RETENTION.md). Generic UI never owns auth,
Firestore, provider deletion or lifecycle operations. Reuse verified server guards
and explicit DTOs; inactive/expired invitations must not pass personal content,
media locators or customer records into components. Shared ExpiredInvitation uses
only static centralized copy and a public home link, preserving both themes and
mobile layout. No expired names/photos/date thumbnails, even blurred previews.

Local draft/autosave/backup features stay private. Reject executable customization
in valid previews/import/cloud contracts while retaining local raw edits for recovery.
No invitation content or raw failures in logs/toasts/analytics. Cleanup execution
is hard-disabled until Phase 09; UI/request flags cannot enable it. Do not claim
automated deletion or approved legal retention. Phase 05G skips tests/builds.

## Customer dashboard (Phase 06)

Use [CUSTOMER_DASHBOARD.md](../../../docs/CUSTOMER_DASHBOARD.md). Reuse shared
Button appearance="paper" (square ink/outline/ghost, optional yellow tone),
EmptyState (headingAs h2/h3, decorative icon and composed actions), Modal,
Accordion, ProfileAvatar and existing providers. Keep DashboardShell/record/detail/
account/overview composition app-local; Firebase, cursor validation and safe DTOs
belong in server domain services. Dashboard never creates another draft store;
getStudioDraftsUrl hands off to Studio's existing manager without data/IDs/tokens.
No fake totals/graphs/receipts/links, customer payment writes, cloud draft sync or
new publishing/upload/cleanup endpoints. Phase 06 skips verification per the brief.

## Divine Heritage integration

Keep template-specific SceneLayers/HeritageSections in @repo/themes/divine-heritage;
reuse OrderedSections, InvitationAudio and the same InvitationRenderer across hosts.
Its schema drives generic Studio controls, including curated event art selection,
optional symbols, event/section ordering and local photos. Do not introduce another
editor, upload endpoint or provider into UI. Version 1.0.0 remains a semantic key;
never coerce it with Number. Shared media policy is bride/groom/gallery 1/1/4 below
400,000 bytes. See DIVINE-HERITAGE.md for assets, pending music/publishing and the
explicit verification skip for this template task.

