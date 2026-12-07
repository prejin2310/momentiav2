# The Eternal Vows

A botanical wedding invitation design, separate from the Momentia application brand.

Demo route: `/demo/the-eternal-vows`.

## Rendering and configuration

`@repo/theme-engine` exports `InvitationRenderer`. It selects a registered template
from `@repo/themes` and mounts React content in a same-origin iframe. The iframe is
a CSS/font isolation boundary for trusted project templates, not a security sandbox
for arbitrary code. No application stylesheet or `.momentia-ui` scope enters it.
Its own document scrolls, so envelope focus, anchor links, sticky story photographs,
gallery dialogs and music stay within the invitation. Guest content is rendered by
React, never interpolated into the HTML shell.

```jsx
import { InvitationRenderer } from "@repo/theme-engine";

export function WeddingPreview() {
  return (
    <InvitationRenderer
      templateId="the-eternal-vows"
      demo
      content={{
        couple: {
          firstName: "Amelia",
          secondName: "Henry",
          firstFullName: "Amelia Morgan",
          secondFullName: "Henry Ellis",
          monogram: "A & H",
        },
        closing: { signature: "Amelia & Henry" },
      }}
      settings={{
        palette: { ivory: "#F8F6EF", sage: "#E5E9DE" },
        sections: { gallery: false, music: false },
      }}
    />
  );
}
```

- `packages/themes/src/the-eternal-vows/defaultContent.js`: all visible copy,
  accessible labels, customer names, families, dates, stories, event details,
  images/crops, destinations and music.
- `config.js`: the independent palette, font families and stylesheet, motion
  tokens, decorative artwork overrides and section visibility.
- `schema.js`: serializable field definitions generated from every default leaf,
  array item schemas, image groups and section order. This describes future
  editing controls; it is not a backend validation layer.
- `styles.js`: scoped invitation styling carried into the iframe with the template.
- `components/`: invitation sections; `../components/` contains reusable botanical
  art, event illustrations, section headings, photographs and invitation layouts.
- `@repo/ui/components`: the existing Button, TextField, Select, Modal and the
  incrementally added Textarea supply reusable native semantics and event props.
  The invitation styles these controls with its own tokens in its isolated document.

Overrides merge recursively without mutating defaults. Arrays replace as a whole;
`null` clears nullable asset slots. Use `settings.sections` booleans to hide sections.
Changing names should also update full names, monogram, closing signature and
calendar title/filename; these are intentionally separate editable fields.
Use ISO 8601 timestamps with UTC offsets, an IANA time zone, and matching editable
date/time display labels. Countdown and calendar timestamps use the same absolute
wedding instant. Display labels remain editable for different languages and styles.

Custom fonts use `settings.fonts.display`, `body` and `stylesheet`. Supply licensed,
host-approved stylesheet URLs. Photographs have `src`, `alt` and `position` fields.
Decorative `floralAsset`, `sealAsset` and `paperTextureAsset` can replace the original
vectors without changing text or section composition. A null music source omits
the control. No music plays until a guest explicitly starts it.

## Interactions and motion

- A keyboard-operable wax seal and a labelled button open the envelope, raise its
  letter and hand focus to the invitation heading. The closing action replays it.
- The hero enters once after opening. The desktop story uses native scrolling,
  a sticky photograph and chapter-based photo crossfades; phones show all chapters
  and images in order. The closing heading develops from muted ink to primary ink
  where CSS view timelines are supported.
- Motion durations resolve from template-owned tokens through the shared
  `getMotionConfig` adapter. `MotionConfig` and CSS respect reduced motion,
  including hero entrance, envelope, photo transitions and music indicators.
- Countdown uses the event's timestamp, stops at zero and uses reserved numeric
  widths. It does not announce ticking seconds through a live region.
- Save the date downloads an iCalendar file with escaped content and folded lines.
- Gallery images open the shared native-dialog Modal, with keyboard focus and
  Escape handling. Directions open a map search in a separate tab.
- The original demo audio cue starts only on an explicit click, pauses through its
  control, and pauses when the invitation document becomes hidden.

## RSVP boundary

The dedicated route always uses `demo`. The form validates name, email and guest
count, then previews the response in memory. It explicitly states that nothing is
sent or saved. No local storage, API, email or database write takes place.

A later host may pass `demo={false}` and an async `onRsvp(response)` callback. That
callback must resolve only after the host has successfully delivered the response;
failures should reject. Without a callback the form remains a local demo. This task
does not implement that host integration, authentication, an editor or a backend.

## Assets and source notes

All people, family names, love-story chapters, celebration dates and arrangements
are fictional design content. All photos are supporting stand-ins. The garden
pavilion photo is not Villa del Balbianello. Replace photos and details together
before publishing a customer's invitation.

Canva was unavailable in this session. No Canva assets or Canva usage rights are
claimed. The botanical branches/flowers, event illustrations, envelope, wax seal,
borders and paper-texture SVG are original code/vector artwork made for this design.
Envelope, seal, names and invitation remain live elements, not a flattened image.

New demo files under `apps/web/public/invitations/the-eternal-vows/`:

| File                   | Source / role                                                                                  |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| `together.webp`        | https://images.unsplash.com/photo-1537633552985-df8429e8048b — hero couple stand-in            |
| `couple-portrait.webp` | https://images.unsplash.com/photo-1511285560929-80b456fea0bc — gallery celebration stand-in    |
| `wedding-flowers.webp` | https://images.unsplash.com/photo-1525310072745-f49212b5ac6d — RSVP flower detail              |
| `paper-texture.svg`    | Original SVG paper texture                                                                     |
| `garden-prelude.wav`   | Original synthesized arpeggio cue, generated by `packages/themes/scripts/create-demo-music.js` |

Reused local Unsplash files: `wedding-couple.webp` (bouquet/story/gallery),
`blossoms.webp` (story), `garden.webp` (story), `floral-table.webp` (garden pavilion
venue stand-in), `couple.webp` (gallery floral arch), `wedding-table.webp` (gallery
reception). Their existing provenance remains in `apps/web/public/image-credits.txt`.

Unsplash reference: https://unsplash.com/license. The free-photo licence supports
commercial uses; separate rights for identifiable people/property can still apply.
These files are demonstration imagery, not a collection of customer-downloadable
photo assets. Replace with customer-supplied/licensed wedding photography for sale
or publication. Fonts: Cormorant Garamond and Jost via Google Fonts.

The venue is a real map destination used for demonstration, with no booking claimed:
https://fondoambiente.it/villa-del-balbianello-eng. No contact details were invented.

## Design-phase status

Tests, lint, browser checks, performance checks, screenshots and production builds
were intentionally skipped at the user's request. No verification pass is claimed.
The demo needs a normal visual/accessibility review before release.
