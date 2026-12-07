---
name: momentia-design
description: Build or update Momentia application UI using the current homepage's paper and scrapbook identity, pastel accents, dark ink, and Light, Dark, and System themes. Use for the customer website, Studio chrome, admin portal, and shared design foundations; keep invitation template identities independent.
---

# Momentia design

Read [DESIGN.md](../../../DESIGN.md) before changing Momentia UI. The executable
token source is [tokens.css](../../../packages/ui/src/themes/tokens.css); reusable grid
components live in [backgrounds](../../../packages/ui/src/backgrounds/index.js).
Follow the [momentia-components skill](../momentia-components/SKILL.md) for shared
component organization, documented prop APIs, composition, exports, and incremental reuse.

## Visual decisions

The current homepage is the visual reference: warm paper, dark ink, thin rules,
square controls, pastel paper accents, restrained handwritten details, and real
invitation previews. This replaces the earlier white-and-violet SaaS direction.
Adapt density to the task: Studio remains an efficient editor and admin remains
a usable workspace. Do not copy landing-page compositions or large decorative
stickers into dense forms.

| Role          | Existing token        | Light / Dark          |
| ------------- | --------------------- | --------------------- |
| Paper surface | `--scrap-paper`       | `#FAFAF7` / `#1D201D` |
| Main ink      | `--scrap-ink`         | `#191B17` / `#F3F3E9` |
| Rules         | `--scrap-rule`        | `#E4E5DF` / `#343834` |
| Inverse ink   | `--scrap-ink-inverse` | `#FFFFFF` / `#191B17` |

Use the existing tokens rather than copying raw values. The earlier neutral
primitive tokens remain available. Violet `--color-accent` is retained for focus
and existing interaction details, not required for every primary action,
selected tab, or surface.

### Implementation reference

Read [notebook.css](../../../apps/web/app/notebook.css), including relevant later
overrides, for the current homepage skin. Its [Brand](../../../apps/web/components/home/Brand.jsx)
uses the lowercase `momentia` wordmark with a square terminal dot; its
[layout](../../../apps/web/app/layout.jsx) loads the fonts. Existing wordmark ink
cycling uses `--color-wordmark-*` tokens, a pause state, and reduced-motion rules.
Do not invent a new logo or introduce extra looping decoration.

The homepage skin is still partly app-local. Studio now uses its paper identity
with white Light-mode editing panels. Some shared primitives retain older defaults;
that does not make the violet-led look the current design direction. Shared Button
supports `tone="yellow"`; inspect exports before assuming other tones or a shared
Wordmark component exist. When UI changes are authorized,
share needed recipes through `packages/ui` instead of duplicating notebook.css or
importing the entire marketing layout into Studio.

About and legal pages continue the homepage square grid, typography and navigation.
Use taped photographs and handwritten notes for the brand story; keep policies
readable with thin rules, numbered sections and yellow active contents links.
Do not add marketing-screen heights or decorative animation to long legal text.
Unconfirmed policy copy is a local review draft and must not be exposed as an
approved policy in production.

### Approved button colours

The occasion-label palette is also approved for buttons: yellow, mint, pink,
lavender, and blue, using the existing `--scrap-*` tokens. Follow
[DESIGN.md: Approved paper-tone buttons](../../../DESIGN.md#approved-paper-tone-buttons)
for exact colours, foreground pairings, theme behaviour, and optional paper edges.
These tones are part of the homepage identity. Keep
repeated actions consistent within a section and extend shared Button styling
instead of copying occasion-label markup into interactive controls. Apply the
palette incrementally when a UI task calls for it; preserve template identities.

The homepage's default primary buttons are square and ink-filled; alternatives
are ink-outlined with yellow hover fills. Paper-tone actions are also approved.
Keep violet available for focus and existing selections, without making every
action violet. Extend the shared Button when adding paper tones; do not copy
non-interactive sticker markup into buttons.

Use Plus Jakarta Sans headings and Inter body/control text. Use Caveat through
`--font-hand` / `--font-caveat` for short handwritten annotations and eyebrows;
keep dense controls and essential instructions in Inter. Instrument Serif remains
available for occasional editorial accents. Load needed fonts once at the app
boundary using the bindings in DESIGN.md. Prefer square buttons and tabs, thin
rules, and minimal shadows. Tape, torn edges, and small annotations are optional
details, not requirements for every panel.
Avoid generic AI compositions, excessive gradients, glassmorphism, and unnecessary
rounded cards. Use shared DotGrid, LineGrid, or FadedGrid for subtle decorative
backgrounds; do not recreate them per page.

## Implementation boundaries

- Inspect the owning application, repository instructions, and existing components
  before editing. Preserve the current architecture and `@repo/*` workspace names.
- Keep shared UI in `packages/ui`, consume centralized color, typography, spacing,
  and motion tokens, and reuse components across web, editor, and admin.
- Import `@repo/ui/tokens.css` once and opt application chrome into `.momentia-ui`.
  Keep invitation rendering outside this scope or in an isolated document. Never
  recolor invitation templates or replace their fonts with the application brand.
- Design mobile first. Use responsive content-driven layouts and the shared layout
  conventions. Check small screens, zoom, and horizontal overflow.
- Use Lucide consistently. Give icon-only controls accessible names, keep visible
  keyboard focus, and maintain at least 44px touch targets.
- Use semantic markup and verify contrast on actual surfaces. Decorative borders
  and grids do not provide sufficient essential control or state contrast alone.
- Use CSS for simple transitions and Motion for purposeful coordinated animation.
  Consume shared timing tokens and respect reduced motion in both systems. Keep
  content usable before animation or JavaScript runs.
- Keep decorations inexpensive, import only needed assets, and reserve media space.
  Add dependencies only when used by the requested implementation.

For a foundations-only request, prepare shared primitives and documentation without
building pages or changing unrelated behavior. For a page implementation, wire font
loading and tokens into the application, run affected lint checks and production builds, and
inspect responsive and reduced-motion behavior in a browser before finishing.
Honor any explicit user exclusions for verification. A documentation or skill
update does not authorize restyling apps, changing tokens, or building components.

## JavaScript, themes, and content

Use React `.jsx` components and pages with `.js` hooks, utilities, configuration,
and content. Use JSDoc when helpful; do not add TypeScript files or tooling.
Light uses the paper palette above. Dark uses the paired paper and semantic values in
`src/themes/tokens.css`; System follows OS changes. All shared UI, grids, focus
styles, and backgrounds must work in both resolved themes. Never hardcode light
surfaces into components or apply application theme settings to invitations.
Fixed pastel papers retain their approved foregrounds in both modes; pale rules
alone are not sufficient interactive control boundaries.

Use the shared ThemeProvider and ThemeToggle. Include the shared initialization
script in the document head before body paint, preserve persisted preferences,
and keep the server and initial client markup hydration-safe. Follow the
[architecture guide](../../../docs/ARCHITECTURE.md) for setup and exports.

Page copy belongs in `@repo/content`; settings, routes, navigation, contact details,
and user-facing messages belong in `@repo/config`. Omit unset contact details and
unapproved legal content. Keep secrets in server-side environment variables.


Backend foundation phases do not authorize UI changes or stack descriptions on
public-facing pages. Preserve the current yellow/pastel scrapbook identity. Follow
[backend architecture](../../../docs/ARCHITECTURE.md#phase-05a-backend-foundation)
for local-only drafts, private media and future publishing boundaries; do not add
cloud-save or payment-success affordances before those workflows exist.

## Privacy-first creation (Phase 05C)

Privacy is a core product/marketing feature. Preserve "Your moments. Your privacy."
and the Studio explanation that drafts/photos stay in the browser until publication,
plus the browser-site-data deletion warning and local autosave status. Reuse the
application-local DraftPrivacyNotice in guide, Drafts and Settings; keep copy in
`@repo/content`, not duplicated JSX. Do not imply cloud backups, cross-device sync,
available publishing, or automatic server cleanup before implementation. Preserve
existing scrapbook styling. See [privacy architecture](../../../docs/PRIVACY_ARCHITECTURE.md)
and [database schema](../../../docs/DATABASE_SCHEMA.md). Profile synchronization
is the sole new cloud write on verified sign-in; invitation content/media stays local.

## Phase 05D media integration

Storage integration preserves the existing scrapbook design, privacy explanation,
browser-clearing warning and local autosave indicator. Do not imply available
publishing, customer cloud uploads, automatic cleanup or cloud draft backup.
Approved shared-library selection/preview may use existing Studio controls and
centralized content; it never uploads a customer's photos or invitation content.
No new customer audio upload control. Keep legacy local audio preview intact.
Credentials, private media references and provider details never belong in visible
product UI. See [Appwrite setup](../../../docs/APPWRITE_SETUP.md) and
[privacy architecture](../../../docs/PRIVACY_ARCHITECTURE.md). Backend Phase 05D
does not authorize page redesigns; tests and builds are explicitly skipped.

## Phase 05E local/privacy experience

Use existing paper controls, semantic tokens and mobile-sized confirmations for
local draft rename/duplicate/delete/export/import. Keep meaningful local save
status visible and distinguish local drafts from publication. The dismissible
privacy notice and Settings replay explain browser/device storage and clearing
risk. Backups contain personal data; export confirmation must explain private
handling without implying encryption. Guest drafts are not claimed/backed up by
sign-in and remain visible in the same browser profile after logout.

Homepage/FAQ messaging describes unpublished invitation content specifically;
account information is handled separately. Preserve review-only Privacy Policy
approval gates. Do not suggest available publishing, automatic cleanup, cloud
sync or cross-device storage. See [LOCAL_DRAFTS.md](../../../docs/LOCAL_DRAFTS.md).
Phase 05E preserves current page layouts and skips tests/builds.

## Phase 05F photo controls

Preserve the existing Studio paper UI and independent invitation styles. Extend
ImageField/GalleryControl and the shared themed Modal/StyledSelect/Button for local
crop and batch selection; no page redesign. Show optimizing/ready/saved/error states
without implying a cloud upload. Keep full local autosave status, privacy notice,
browser-clearing warning and exact marketing message. Crop previews and controls
must fit small viewports, use accessible native controls and semantic Light/Dark
colours. Follow [MEDIA_OPTIMIZATION.md](../../../docs/MEDIA_OPTIMIZATION.md): new
photos are metadata-free WebP strictly below 400 KB, processed entirely on-device.
Keep old photos on failure and private backup handling; no cloud-sync/publishing
claims. Phase 05F explicitly skips tests/build verification.

## Phase 05G expired experience

Reuse shared ExpiredInvitation and centralized invitationContent for the generic
unavailable page. Keep the paper/grid/dark ink/pastel treatment, semantic Light/Dark
tokens, readable mobile spacing and accessible home action. Never show expired
customer names, photographs, venue/date details or identifying decorations.
The page uses no customer lookup and must remain noindex/no-store.

Keep local privacy marketing/notices, browser-clearing warnings, autosave and private
backup controls unchanged. Automatic cloud deletion is prepared but disabled until
Phase 09; public legal approval gates remain. Do not imply available payments,
publishing, cloud draft sync or an approved accounting retention duration. See
[SECURITY.md](../../../docs/SECURITY.md) and [DATA_RETENTION.md](../../../docs/DATA_RETENTION.md).
Phase 05G skips tests/build verification; no unrelated page redesign is authorized.

## Customer dashboard (Phase 06)

Follow [CUSTOMER_DASHBOARD.md](../../../docs/CUSTOMER_DASHBOARD.md). The dashboard
is a working notebook: compact density, paper/ink, thin rules, a yellow metric
cell and primary action, restrained handwritten support, and shared grid accents.
Use desktop sidebar/mobile dialog navigation; do not impose marketing-screen
heights or decorative scenes. Support both themes and 320px layouts. Mark static
catalog artwork as template artwork; expired cards show no names or photos.
Keep unavailable public/publishing/payment/receipt actions honest and explanatory.
The phase brief explicitly skips tests, builds and browser/skill gate verification.

## Divine Heritage template boundary

[Divine Heritage](../../../docs/DIVINE-HERITAGE.md) is an independent signature
wedding identity: azure sky, carved temple architecture, ivory, burgundy and antique
gold. Application paper/ink remains on the catalog toolbar and Studio chrome only.
Use actual original raster layers and the existing isolated renderer. Catalog
preview composes its real layers; do not redesign the website around this design.
Demo portraits are generated stand-ins, not real customers. Preserve all three
coordinated palettes and the existing customer photo/IndexedDB boundaries.

