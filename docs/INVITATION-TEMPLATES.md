# Invitation template contract

Signature Premium 06 adds `bougainvillea-villa` at semantic version `1.0.0`.
See [Bougainvillea Villa](BOUGAINVILLEA-VILLA.md) for its isolated 3D architecture,
fallbacks, editing contract, original assets and deliberately skipped verification.

The registered templates are `the-eternal-vows`, `floral-beauty` (the template
previously called Kerala Heritage), `royal-kerala`, and `divine-heritage`. Existing IDs, asset paths,
and demo URLs remain stable. Templates keep their own markup, colours, fonts,
artwork, opening sequences, and reduced-motion behaviour.

`@repo/themes` owns definitions, schemas, palettes, content, and invitation-domain
utilities. `@repo/theme-engine` owns the isolated renderer. Generic presentation
such as `OrderedSections` belongs to `@repo/ui`. Phase 04C Studio controls are documented in
[the editor guide](../apps/editor/README.md). Persistence, Firebase, publishing
infrastructure, and payments remain outside this phase.

## Template files and registry

Every template has `config.js`, `schema.js`, `palettes.js`, `defaultContent.js`,
and `index.js`. Config includes `id`, `name`, `version`, `schemaVersion`,
`contentVersion`, `paletteId`, `paletteOverrides`, `fonts`, `nameOrder`, `sections`,
`sectionOrder`, `decorations`, and `motion`. The retained `palette.ivory` also
supports existing host metadata. Eternal Vows' legacy `palette` colour overrides
remain compatible; new consumers should use `paletteOverrides` for every template.

The registry exposes immutable `invitationTemplateVersions` and latest-version
`invitationTemplates`, plus `getInvitationTemplate(id, version)` and
`listInvitationTemplates()`. All three initial configurations are version **1**.
An unknown ID/version returns `null`; the renderer rejects it with a fixed error.
There is no silent fallback to a different version.

When revising a published template, preserve the old config, schema, defaults,
palettes, styles, and component implementation as a separate version entry.
Increment `version`; increment `schemaVersion` or `contentVersion` when their
contracts change. Register the new entry alongside the old one. Saved documents
must pin `templateVersion`; omitting it is suitable only for new drafts or demos.
This phase introduces no persistence layer or automatic migrations.

## Renderer

Use the same component in every host:

```jsx
import { InvitationRenderer } from "@repo/theme-engine";

<InvitationRenderer
  templateId="royal-kerala"
  templateVersion={1}
  mode="preview"
  content={invitation.content}
  appearance={invitation.appearance}
/>;
```

The renderer uses an iframe and portals to isolate invitation styles and fonts
from Momentia's Light/Dark/System application chrome. Updates to content and
appearance flow into the mounted template without recreating its opening state.
Switching template, version, or mode resets the template instance.

- `mode="demo"` shows the template's existing demo options and previews RSVP locally.
- `mode="preview"` hides demo options and previews RSVP locally.
- `mode="published"` hides demo options and allows Eternal Vows to call the
  supplied `onRsvp` callback. No backend is provided here.

`settings` remains a compatibility alias; `appearance` takes precedence when both
are supplied. The legacy `demo` flag controls demo options only; use `mode` to
select RSVP behaviour. Partial objects merge; arrays replace, including empty
arrays. Inputs and registry defaults are never mutated. Use `resolveInvitation`
when a host needs the same resolved model without rendering it.

The future stored document shape is:

```js
{
  templateId: "royal-kerala",
  templateVersion: 1,
  content: { /* customer text, photos, dates, and events */ },
  appearance: {
    paletteId: "heritage-green",
    paletteOverrides: { accent: "#41603A" },
    nameOrder: "groom-first",
    sections: { gallery: false },
    sectionOrder: ["introduction", "invitation", "date", "events", "venue", "closing"],
  },
}
```

## Schema-driven editing

Read `template.schema.content` and `template.schema.appearance`. `schema.settings`
aliases appearance for compatibility. Schemas are serializable field trees with
`type`, `label`, `path`, defaults, and type-specific metadata. Supported controls:

| Type               | Value / semantics                                              |
| ------------------ | -------------------------------------------------------------- |
| `text`, `textarea` | Plain strings, rendered as escaped React text                  |
| `image`            | Compound `{src, alt, position}` with child fields              |
| `colour`           | Hex colour string at the declared override path                |
| `font`             | Font stack selected from fonts already loaded by that template |
| `date`             | `YYYY-MM-DD`                                                   |
| `time`             | `HH:mm`, independent of the viewer's timezone                  |
| `toggle`           | Boolean                                                        |
| `select`           | Value from `{value, label}` options                            |
| `gallery`          | Ordered array of image objects                                 |
| `repeatable`       | Ordered collection with an `item` field tree                   |
| `group`            | Nested fields, without a control of its own                    |
| `number`, `url`    | Numeric values or URL strings                                  |
| `section-order`    | Ordered section IDs from declared options                      |

`getEditableFields(schema, scope)` flattens groups while keeping image, gallery,
and repeatable controls intact. It omits `readOnly` fields. Paths are relative to
the selected content/appearance root. Inside a repeatable item, paths are relative
to that item; combine the collection path, numeric index, and item path to update
the document. `getFieldValue` and `setFieldValue` support this without mutation.
`createRepeatableItem(field, uniqueId)` creates an empty item from its schema;
the host supplies a unique ID when `itemKey` is `id`.

Studio should map field **types** to reusable controls and traverse these trees.
It should never branch on template IDs or duplicate per-template editing forms.
The schemas describe editing; they are not server-side security or publishing
validation. Validate customer data and media in the future publishing/backend layer.

## Dates, events, ordering, and assets

Wedding `date`, `time`, `utcOffset`, and IANA `timeZone` make the intended instant
explicit. The resolver composes the offset-bearing `dateTime` used by countdowns
and calendar links. Legacy `dateTime` overrides remain supported. The host must
keep `utcOffset` correct for the chosen date/timezone, including daylight saving;
the resolver never guesses an offset from the viewer's machine. Studio now derives
the offset from the chosen IANA zone before passing the model to the renderer.

Existing hand-written date/time labels remain intact for the default design.
When the wedding instant changes, labels that still match the template defaults
are regenerated; custom wording remains editable. Muhurtham ranges, event dates,
event times, and calendar end times are independently authored details. English
and Malayalam event collections in Royal Kerala are independently editable.

Event collections carry IDs, optional dates, 24-hour times, text, and any
template-specific ornament selections. Empty event/gallery arrays are supported.
Repeatable arrays replace the entire default collection; they are not merged by
index. Existing localized display-time strings remain renderable for older data.

`sections` controls visibility. `sectionOrder` orders the main content sections;
unknown IDs and duplicates are ignored, and omitted sections append in template
order. Hiding uses `sections[id] = false`, not omission from the ordering array.
Opening experiences (envelope, folded letter, palace doors) and music retain their
fixed roles and have visibility toggles, rather than appearing in the reorder list.
Both bride-first and groom-first work across the three designs. Eternal Vows keeps
its legacy first/second name fields as bride/groom storage and derives its display
order, monogram, family ordering, and signature without swapping persisted values.

Customer photos live under content (`hero.image`, `gallery.images`, `images`, etc.).
Decorative artwork belongs to trusted palette assets or config decorations.
The appearance editing schema exposes decorative visibility toggles and colours,
not artwork URLs, stylesheet URLs, template identity, version numbers, or raw
animation timing. A venue photo may initially use the same demo asset as a
background, but changing the customer photo never replaces that background.

No tests, lint runs, or build verification were performed for this phase, as
requested. Runtime, visual, and accessibility verification remain for a later phase.

## Phase 04C editing metadata

Studio dispatches controls through `DynamicFieldRenderer.jsx`. In addition to the
field types above, `palette` uses schema options and swatches, and `music` owns
the soundtrack selection, temporary file input, playback and nested text/volume
fields. Existing `settings` aliases remain compatible.

Fields may declare `required`, `min`, `max`, `step`, `maxLength`,
`minItems`, `maxItems`, `default`, and `readOnly`. Collections may declare
`itemDefaults`. Optional colour overrides remain absent until selected, so changing
a preset does not accidentally reapply another preset's default colours.

`visibleWhen` conditions declare `scope` (content or appearance) and `path`,
with `equals`, `notEquals`, `in` or `exists`. Conditions compose through
`all`, `any` and `not`; a `$item.` path is relative to the current
repeatable item. Hidden values are retained; hidden-field errors are suppressed.
Royal Kerala uses conditions for its active language, religious symbol and greeting.

Zustand keeps raw editing values and validated preview values separately. Required,
URL, date, time, colour, range, locale and time-zone errors use centralized inline
messages. Bad values do not replace the last valid preview model. Canonical wedding
offsets are read-only in Studio, derived from the wedding's IANA zone.

Content and appearance resolve independently in InvitationRenderer. Typing does not
remount the invitation or restart its opening sequence. Collection observers react
to structural identity; gallery selection follows the current image record.
The original template artwork, layout, palette presets, and motion remain independent.

This phase remains entirely in memory. No backend validation, upload service,
history, persistent auto-save, payment or publishing workflow is provided.

## Signature Premium 04 ? Divine Heritage

Registered ID divine-heritage uses semantic version **1.0.0**, alongside the three
existing version-1 designs. See [DIVINE-HERITAGE.md](DIVINE-HERITAGE.md) for editable
fields, scenes, original assets, independent palettes and limitations. The shared
registry now preserves semantic version keys and resolves current entries with
numeric-aware version ordering; numeric versions continue to work. No pinned
legacy entry or existing renderer implementation changed. Use the same isolated
InvitationRenderer in demo, Studio preview and future published hosts.

Media policy version 1.0.0 has bride/groom one each and gallery four at paths
images.bride, images.groom and images.gallery. Curated event art is code-owned,
not additional customer upload fields. Shared music uses the approved library and
starts unselected. Default faces are existing generated demonstration portraits.
The website has a real demo route and uses the same art in its catalog preview;
Wedding and Premium filters include this entry. Its final price remains unset.
No tests/builds/browser verification, cloud upload, payments or publishing occurred.

