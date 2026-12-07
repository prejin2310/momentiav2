# Momentia design system

Momentia's current visual identity comes from its paper and scrapbook homepage:
warm off-white surfaces, dark ink, pastel paper accents, square controls, thin
rules, and restrained handwritten details. Apply this identity to the customer
website, Studio chrome, and admin portal with layouts appropriate to each task.
Use real invitation previews and readable, considered typography.

This direction supersedes the earlier white-and-violet SaaS visual brief.
Individual invitation templates retain independent palettes, typography, spacing,
ornament, and motion. The Momentia brand applies to the surrounding application,
not to the invitation itself.

## Palette

The executable source of truth is
[`packages/ui/src/themes/tokens.css`](packages/ui/src/themes/tokens.css). Consume semantic custom
properties instead of repeating raw values in application components.

| Role                  | Token                    | Light     | Dark      |
| --------------------- | ------------------------ | --------- | --------- |
| Main paper            | `--scrap-paper`          | `#FAFAF7` | `#1D201D` |
| Main ink              | `--scrap-ink`            | `#191B17` | `#F3F3E9` |
| Paper rules           | `--scrap-rule`           | `#E4E5DF` | `#343834` |
| Inverse ink           | `--scrap-ink-inverse`    | `#FFFFFF` | `#191B17` |
| Secondary text        | `--color-text-secondary` | `#737373` | `#A3A3A3` |
| Retained focus/accent | `--color-accent`         | `#6941C6` | `#B69AF0` |
| Retained soft accent  | `--color-accent-soft`    | `#F3EEFF` | `#282035` |

Paper and ink lead; pastel tones support selected tabs, labels, and suitable
actions. Violet remains available for focus and existing selection details, but
is not required for every primary action or surface. Support Light, Dark, and
System using paired tokens; do not enforce white surfaces in Dark mode.

The base neutral tokens remain available. The homepage paper skin is implemented
partly in [notebook.css](apps/web/app/notebook.css), including its later overrides.
Studio now adapts the same paper identity to white Light-mode editing panels;
individual shared primitives may retain earlier defaults. Those defaults are not
a competing approved identity. When UI changes are authorized, share
the needed recipes incrementally through `packages/ui`; do not import the whole
homepage stylesheet into another app or silently restyle apps during doc updates.

Use primary text for important content and secondary text for supporting copy.
Check contrast on the actual surface: normal text needs at least 4.5:1, large text
3:1, and essential control boundaries and state indicators 3:1. Pale border and
grid tokens are decorative; do not use them as the sole control boundary or state
indicator. Add a sufficiently contrasting outline or indicator where required.
Never communicate state through color alone.

## Approved paper-tone buttons

The occasion labels and selected navigation tabs establish the approved paper
palette for buttons and compact action labels. These tones are part of the main
homepage identity; violet remains a supported focus and interaction accent.

| Tone     | Existing background token | Colour    | Text and icons        |
| -------- | ------------------------- | --------- | --------------------- |
| Yellow   | `--scrap-yellow`          | `#F1CA4D` | `--scrap-sticker-ink` |
| Mint     | `--scrap-mint`            | `#A8D8C3` | `--scrap-sticker-ink` |
| Pink     | `--scrap-pink`            | `#ED91B1` | `--scrap-sticker-ink` |
| Lavender | `--scrap-lavender`        | `#C1C5E8` | `--scrap-sticker-ink` |
| Blue     | `--scrap-blue`            | `#3458CF` | White                 |

`--scrap-sticker-ink` is `#21241D`. Retain these foreground/background pairings
in Light and Dark themes; the pale papers keep dark ink and blue keeps white ink.
Centralize any new foreground token alongside the existing palette when implementing
button tones. The theme-dependent `--color-on-accent` is for the brand accent,
not the fixed blue paper surface.

Use a coherent tone for a repeated action within a section. Different categories
may retain different tones, as in the occasion labels. Keep most of the page
neutral and distinguish actions through labels, icons, and hierarchy as well as
colour. Compact square tabs and torn-paper edges are approved treatments when
appropriate; the torn edge is optional. Preserve visible focus, readable labels,
44px touch targets, and clear hover, pressed, loading, and disabled states.

Reuse the shared Button for interactive actions and extend its props when a
requested implementation needs paper tones. PaperSticker supplies the visual
reference, not button semantics. Palette approval does not require replacing
existing buttons or recolouring invitation templates.

## Typography and space

The homepage's default primary buttons are square and ink-filled, with
ink-outlined alternatives and yellow hover fills. Inspect the current shared
Button before using a tone prop. It now supports `tone="yellow"` with paired
ink and hover colours; other paper tones remain guidance until required by a consumer.

The homepage's [Brand.jsx](apps/web/components/home/Brand.jsx) uses a lowercase
`momentia` wordmark with a square terminal dot. Existing wordmark ink cycling uses
`--color-wordmark-*` tokens, a pause state, and reduced-motion rules. Reuse this
identity when matching the homepage instead of inventing another logo.

Tape, torn edges, and short annotations are optional decorative details. Studio
and admin share the materials, colours, and typography while retaining usable
workspace density; do not copy large marketing compositions into dense forms.

- **Plus Jakarta Sans** for headings, usually weight 600; use 700 selectively.
- **Inter** for body copy, navigation, labels, and controls, usually 400 or 500.
- **Caveat** for short handwritten annotations and eyebrows, using `--font-hand`.
- **Instrument Serif** for occasional editorial accents, not general interface copy.

Use `--font-heading`, `--font-body`, `--font-hand`, and `--font-editorial`. The shared stylesheet
defines font stacks; it does not download font files. When implementing each
Next.js application, load fonts once in its layout with `next/font/google` or
licensed local files using `next/font/local`. Bind the loaded variables to
`--font-plus-jakarta-sans`, `--font-inter`, `--font-caveat`, and `--font-instrument-serif` on the
brand shell or an ancestor. Use Latin subsets where appropriate, `display: swap`,
and only required weights. Avoid CSS imports from remote font services.

Use the shared 4px spacing scale, fluid heading sizes, `--layout-gutter`,
`--layout-max-width`, and `--layout-section-space`. Body text starts at 16px with
a 1.6 line height. Keep reading widths comfortable, align section edges, and give
each section one clear purpose. Start with a single mobile column, introducing
columns as content allows. Use 48rem and 64rem as shared breakpoint conventions;
CSS variables cannot be used directly in media query conditions.

Prefer whitespace and thin separators to boxed sections. Square buttons and tabs
match the homepage; reserve rounded shapes for controls or containers that need
them. Keep dense forms and essential instructions in Inter. Default to no
shadow; `--shadow-subtle` is available for necessary elevation. Avoid generic
card mosaics, excessive gradients, glassmorphism, and unnecessary rounded cards.

## Shared backgrounds

Import `DotGrid`, `LineGrid`, and `FadedGrid` from `@repo/ui/grids`. `FadedGrid`
accepts `variant="dots"` (default) or `variant="lines"`. They use CSS backgrounds
and a radial mask for fades, with no canvas, JavaScript animation, or client-only
runtime. Gradients here draw grid geometry or masking, rather than colored washes.

Import the tokens stylesheet once in the application layout and scope the brand:

```jsx
import "@repo/ui/tokens.css";
import { FadedGrid } from "@repo/ui/grids";

export function BrandSection() {
  return (
    <section className="momentia-ui brand-section">
      <FadedGrid />
      <div className="brand-section-content">{/* Section content */}</div>
    </section>
  );
}
```

```css
.brand-section {
  position: relative;
  isolation: isolate;
  padding: var(--layout-section-space) var(--layout-gutter);
}

.brand-section-content {
  position: relative;
  max-width: var(--layout-max-width);
  margin-inline: auto;
}
```

Grid elements are decorative, hidden from assistive technology, and ignore
pointer events. Keep content after the grid with its own positioned layer, as
above. Control density and strength through the shared `--grid-*` tokens; keep
patterns subtle and away from dense text. Use one background treatment per area.

## Components and motion

Place reusable presentation components in `packages/ui` and consume them across
`apps/web`, `apps/editor`, and `apps/admin`. Preserve the current `@repo/*` package
names and workspace conventions. Theme definitions belong in `packages/themes`,
rendering in `packages/theme-engine`, and backend integration in `packages/firebase`.
Keep page composition and application behavior in the owning application.

Use Lucide icons consistently, normally 20px with a 1.5 or 2px stroke. Import only
the icons used. Hide decorative icons from assistive technology; give icon-only
controls accessible names and at least 44px touch targets. Do not mix icon sets.

Use CSS transitions for simple feedback and Motion for coordinated entrances,
layout changes, or state transitions that benefit from it. Animate transform and
opacity, with short travel and no continuous decorative loops. Timing and easing
come from `--motion-fast`, `--motion-standard`, `--motion-enter`,
`--motion-ease`, and `--motion-distance` in the shared stylesheet.

For Motion, use `getMotionConfig` from `@repo/ui/animations` after mount to read
resolved token durations in seconds and easing values. Re-read when the reduced
motion preference changes; do not duplicate this adapter in consumers.
Keep meaningful content visible before JavaScript runs. Use `MotionConfig`
with `reducedMotion="user"` and `useReducedMotion` to remove entrance, layout,
scroll, and looping animation when requested, including opacity animation.
The shared CSS reduced-motion rule disables CSS animation, transitions, and smooth
scrolling within the brand scope. Do not introduce Motion or Lucide dependencies
until a component actually consumes them.

## Invitation isolation

Do not wrap invitation renderers in `.momentia-ui`: inherited CSS variables and
heading rules would leak into templates. Use sibling scopes for application
chrome and invitation content, or an isolated preview document/iframe when the
editor requires a surrounding brand shell. Each invitation establishes its own
fonts, colors, and motion rules. Never replace a template color simply because it
resembles a previous application brand color. Template accessibility and reduced
motion still apply independently.

## Current implementation and verification

The homepage is implemented with the paper skin in `apps/web/app/notebook.css`,
the `.scrapbook-site` scope, and fonts loaded in `apps/web/app/layout.jsx`.
Studio has its own editor layout, homepage-inspired accents and white Light-mode panels.
Future UI work should follow this guide and the
[`momentia-design` skill](.agents/skills/momentia-design/SKILL.md), sharing required
presentation incrementally. Documentation changes do not migrate either app.

About and legal pages reuse the homepage header, footer, square grid, fonts and
paper components. Storytelling can use taped photographs and handwritten notes;
legal reading surfaces use restrained decoration, thin dividers and yellow contents
highlights. Do not impose marketing-screen heights on long policy text. Unapproved
legal drafts are for local review only and must not render as active production policies.

Before shipping UI, verify keyboard operation and visible focus, semantic
structure, contrast, zoom, reduced motion, and layouts at 320px, 768px, 1024px,
and 1440px. Avoid horizontal overflow, reserve media dimensions, lazy-load below
the fold, and keep decorative backgrounds inexpensive. Run the affected package's
lint checks and production builds and verify visual changes in a browser.

## JavaScript architecture and themes

Use `.jsx` for React pages/components and `.js` for configuration, hooks, utilities,
content, and `index.js` exports. Use JSDoc when it improves prop documentation or
editor autocomplete. Follow [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and the
[momentia-components skill](.agents/skills/momentia-components/SKILL.md).

ThemeProvider and ThemeToggle live in `packages/ui/src/themes`. Persist validated
Light, Dark, or System preferences; include the shared initialization script before
body paint. Dark uses paired paper surfaces and legible ink, retaining the existing accessible
focus accent. All grids and UI read semantic
variables, with CSS System fallback and live OS changes. Keep template color
schemes independent. The current token implementation uses modern CSS `light-dark()`.

Import site settings, menus, routes, social/contact details, and safe messages from
`@repo/config`. Import structured page copy from `@repo/content`, then pass it into
reusable components. Do not hardcode new page content in JSX, expose backend error
strings, invent contact details, or publish unapproved legal text. Secrets remain
in server-side environment variables.
