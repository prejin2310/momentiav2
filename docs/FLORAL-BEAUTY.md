# Floral Beauty

Traditional Kerala wedding letter with an ornamental scalloped arch, pink lotus
arrangements, jasmine garlands, brass nilavilakku lamps and patterned ivory paper.
All guest-specific text remains editable HTML. Decorative artwork is separate
transparent WebP/PNG imagery; the invitation is never flattened into a picture.

Demo: `/demo/floral-beauty`. On the homepage, select the Wedding filter, then
Floral Beauty → Live Preview. The default collection also lists it on page two.

## Files and rendering

The template lives in `packages/themes/src/floral-beauty/`:

- `defaultContent.js`: all names, family details, headings, dates, Muhurtham,
  venue, map URL, event schedule, gallery URLs/alt text, closing copy and labels.
- `config.js`: default colour preset, name order, fonts, section switches,
  decorative visibility and motion options.
- `palettes.js`: the six predefined palettes, individual decorative asset URLs
  and paper, floral and mandala opacities. Each preset can select different artwork.
- `schema.js`: editable content tree, arrays, image fields, settings, preset
  selection, name-order options and decorative asset overrides. No editor is built.
- `components/`: named sections, letter typography, date layout, decoration
  composition and demo palette controls.
- `styles.js`: template-owned CSS sent into the shared renderer's isolated document.
- `useLetterMotion.js`: frame-local subscriptions for reduced motion, reveal
  observation and small decorative parallax offsets.

The existing `InvitationRenderer` is reused without changes. Registration only
adds `floralBeautyTemplate` to the existing registry. Eternal Vows' template files,
configuration, schema, styling and assets are unchanged.

The shared `RasterDecoration` and `RasterArch` components live in
`packages/themes/src/components/`. `InvitationAudio` supplies an optional
user-started soundtrack. Existing Button, Modal and InvitationPhoto components
are reused. The native dialog provides focus containment, Escape and close controls.

## Configuration

```jsx
import { InvitationRenderer } from "@repo/theme-engine";

export function WeddingLetter() {
  return (
    <InvitationRenderer
      templateId="floral-beauty"
      demo
      settings={{
        paletteId: "royal-emerald",
        nameOrder: "groom-first",
        sections: { music: false },
        motion: { parallax: true, petalCount: 7 },
      }}
      content={{
        couple: {
          bride: { name: "Meera", fullName: "Meera Menon" },
          groom: { name: "Adithyan", fullName: "Adithyan Nair" },
        },
        navigation: { monogram: "M & A" },
      }}
    />
  );
}
```

Partial objects merge with defaults; arrays replace as a whole. The demo's colour
and name-order controls update local state without persisting or reloading. Both
names and families follow the selected order, including the formal letter and
closing signature. A custom monogram remains a separate editable content field.
The template's `demo` controls are hidden when rendered with `demo={false}`.

| Preset ID       | Name          | Arch      |
| --------------- | ------------- | --------- |
| `lotus-pink`    | Lotus Pink    | `#98486F` |
| `royal-emerald` | Royal Emerald | `#064F49` |
| `royal-maroon`  | Royal Maroon  | `#782B35` |
| `midnight-blue` | Midnight Blue | `#243B60` |
| `sage-green`    | Sage Green    | `#526B4C` |
| `royal-purple`  | Royal Purple  | `#62406D` |

Every preset contains `background`, `arch`, `text`, `accent`, `border`, `paperText`,
`muted`, `assets` and `decorative` settings. CSS variables drive live transitions.
`arch-mask.png` contains only the transparent/opaque scalloped silhouette. CSS
colours the layer beneath its alpha mask; editable text sits in another HTML layer.
The image mask never contains names or an arch fill colour.

Override individual decorative files or colours through settings:

```jsx
settings={{
  paletteId: "royal-maroon",
  paletteOverrides: {
    accent: "#F7DA9B",
    assets: { lotus: "/my-wedding/ivory-lotus.webp" },
    decorative: { paperOpacity: 0.15 },
  },
  decorations: { lamps: false, petals: false },
}}
```

Date/time labels are intentionally editable. Keep them consistent with
`wedding.dateTime`, which must be an ISO timestamp with an explicit offset.
Countdown values use the absolute timestamp; the default labels use Indian
Standard Time. The Muhurtham range is its own editable text field.

## Motion and access

Opening the letter transitions to its sections and moves focus into the invitation.
Lotus flowers sway subtly, jasmine garlands move from their hanging points, petals
fall, and decorative layers have small scroll-driven parallax offsets. Text enters
with a gentle stagger. Colours transition through palette variables.

A visible pause/resume action stops continuous movement. Reduced-motion preference
changes are observed in the iframe's own window; CSS and MotionConfig also respect
the preference. Under reduced motion, petals disappear, parallax is removed, text
is visible and transitions rest. Content is visible before reveal enhancement and
when IntersectionObserver is unavailable. Music requires an explicit play action,
has a pause control and pauses when the document is hidden. No autoplay is used.

The demo's controls stay outside the letter composition. The opening and footer
reserve extra space for them on narrow screens. Customer publishing can omit the
demo tray and use only the small motion and music controls.

## Artwork and provenance

Runtime assets are in `apps/web/public/invitations/floral-beauty/`:

| File                    | Purpose                                                  |
| ----------------------- | -------------------------------------------------------- |
| `lotus.webp`            | Separate pink lotus and jade leaf arrangement            |
| `corner.webp`           | Separate floral/gold filigree corner, mirrored in layout |
| `garland.webp`          | Separate ivory jasmine hanging string                    |
| `lamp.webp`             | Separate brass nilavilakku lamp                          |
| `petal.webp`            | Individual transparent falling lotus petal               |
| `paper.webp`            | Low-contrast paisley cotton-paper background             |
| `arch-mask.png`         | Transparent ornamental scalloped alpha mask              |
| `ornamental-border.png` | Separate transparent gold bead/diamond divider           |
| `mandala.png`           | Separate fine raster rosette watermark                   |
| `wedding-moment.webp`   | South Indian wedding ritual gallery stand-in             |
| `wedding-detail.webp`   | Traditional Indian couple gallery stand-in               |
| `wedding-prelude.wav`   | Original synthesized instrumental demo cue               |

The six decorative source PNGs were generated separately with the built-in
`image_gen.imagegen` tool. Originals and their exact prompts are preserved in
`source/`, including `source/prompts.json`. No SVG illustration or full-invitation
image is used. The small close glyph in the existing shared Modal is a UI control.
The alpha mask, divider and watermark are original deterministic raster artwork.
`packages/themes/scripts/prepare-floral-beauty-assets.js` prepares optimized files
with the already-installed Sharp package and can reproduce the raster shapes.

Gallery sources:

- https://unsplash.com/photos/a-close-up-of-two-people-holding-hands-lAze38kfdAs
- https://unsplash.com/photos/couple-in-traditional-indian-wedding-attire-holding-hands-2XXQkrL0k-Q

These are demonstration photographs, not portraits of Devika and Arjun. The couple,
families, event arrangements and Lotus Courtyard venue are fictional design data.
The map action is deliberately labelled “View the area” and searches Guruvayur;
replace the venue, address, map URL and button label together before publication.
No event reservation or endorsement is implied. Supply customer-owned/licensed
photos for a customer's invitation. Sources are recorded in `asset-origins.txt`.

Fonts are loaded through the configured stylesheet: Cormorant Garamond,
Great Vibes, DM Sans and Noto Serif Malayalam. Any replacement font must include
the required character set and its own suitable licence.

## Design-phase status

No editor, backend or RSVP workflow was implemented. Tests, lint, browser checks
and build verification were skipped as requested. No verification pass or exact
visual-match claim is made; the reference supplied the arch/lotus/paper composition.
