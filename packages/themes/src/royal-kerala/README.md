# Royal Kerala

Momentia's third registered wedding template. It renders through the existing
`InvitationRenderer`, in its isolated iframe. The application theme never enters
the invitation. JavaScript and JSX only; no editor or backend implementation.

Demo: `/demo/royal-kerala`. The catalog entry opens this route directly.

## Customization

```jsx
<InvitationRenderer
  templateId="royal-kerala"
  templateVersion={1}
  mode="preview"
  appearance={{
    locale: "ml-IN",
    paletteId: "heritage-green",
    nameOrder: "groom-first",
    sections: { gallery: false, music: false },
    decorations: { religiousSymbol: false, greeting: true },
    paletteOverrides: {
      background: "#F2F2E6",
      text: "#294B3D",
    },
  }}
  content={{
    wedding: {
      dateTime: "2027-02-14T11:30:00+05:30",
      timeZone: "Asia/Kolkata",
    },
    translations: {
      ml: { couple: { bride: { name: "ദേവിക" } } },
      en: { couple: { bride: { name: "Devika" } } },
    },
    images: { bride: { src: "/my-wedding/bride.webp", alt: "Bride portrait" } },
  }}
/>
```

`config.js` owns settings, fonts, visibility and motion. `palettes.js` owns the
Royal Sandalwood, Kasavu Gold, Temple Maroon and Heritage Green presets.
`content.en.js` and `content.ml.js` contain the complete editable wording,
including accessible labels. `defaultContent.js` owns the image URLs, canonical
wedding instant and music source. `schema.js` describes all these fields.
Objects merge recursively; arrays replace defaults, following the engine contract.
Edit the appropriate `translations.en` or `translations.ml` branch. Shared
photographs and the wedding instant apply to both languages. Dates are formatted
with `Intl` in the selected language and wedding time zone. The editable Muhurtham
range and time-zone caption should be changed together when changing the ceremony.

Each section can be hidden independently. Name ordering controls the names,
portraits, family details and closing signature. Religious symbols are off by
default and can contain editable text; greetings have a separate visibility flag.
Set a decoration's asset URL to `null` to remove that layer, or use the relevant
`decorations` flag. Fonts are configurable and loaded in the isolated document.
Gallery entries support an explicit `alt`, or a localized `altKey` from gallery copy.

The common Studio contract, schema field types, content section ordering, version
selection, and renderer modes are documented in
[INVITATION-TEMPLATES.md](../../../../docs/INVITATION-TEMPLATES.md). Artwork URL
overrides are trusted template configuration, separate from customer photo fields;
the customer appearance schema exposes colours and decoration visibility.

## Artwork

Production assets: `apps/web/public/invitations/royal-kerala/`.
Original generated PNGs and the exact prompt set:
`output/imagegen/royal-kerala/`.

The built-in `image_gen` tool generated twelve independent assets: carved arch,
paired doors, palace courtyard, hanging lamp, flame, flower urn, lotus, petal,
bride portrait, groom portrait, couple photograph and ritual detail photograph.
All decorative cutouts retain generated alpha. No SVG illustration is used.
Every word is rendered by React independently of the image layers.

`packages/themes/scripts/prepare-royal-kerala-assets.js` resizes originals into
WebP and creates separate photographic timber grades for each palette. These
preserve natural grain; no CSS hue filters are applied to wooden architecture.
The optional soundtrack reuses Momentia's original demo music. Music requires
an explicit play action and pauses when the document becomes hidden.

All names, venue details and photographs are fictional demo material. The
palace image is imagined architecture. Replace these before using this for an
actual event. The current map link shows the demo town; supply a complete venue
address and its matching URL to offer directions to a real venue.

Reference attachments were not available in the implementation conversation;
the visual direction follows the written brief.

## Motion and access

The two timber door leaves use separate transform origins. Lamps, flame cutouts,
petals and text reveals animate independently. Parallax is limited to decorative
artwork and uses the iframe's own scroll events. Gallery images have a subtle
hover treatment and open the shared native-dialog Modal with keyboard focus
containment, Escape and focus restoration. Independent motion switches are in
`config.motion`; reduced-motion preferences and a persistent pause control stop
decorative motion. Observer and animation-frame subscriptions are cleaned up.

Content is visible before scroll enhancement. The main region receives focus
after opening. Below-fold photographs load lazily. Demo-only options can change
language, palette and name order locally without storing data.

The doorway and hero copy size themselves within the artwork's own width, so
desktop page width cannot squeeze their text columns. Long names can increase
the composition height. Lamp and flame layers share the source artwork's aspect
ratio to stay aligned. Audio, animation and demo controls use one responsive
stack; a frame-local ResizeObserver reserves the stack's actual height at the
end of the page and beneath the opening action, including Malayalam labels.

Tests, lint, browser verification and production builds were deliberately skipped
at the user's request. This implementation has not been runtime verified.
