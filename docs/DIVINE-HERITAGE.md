# Divine Heritage — Signature Premium 04

Template ID `divine-heritage`, version **1.0.0**, category Wedding, collection
Signature Premium. Live demo: `/demo/divine-heritage`. Studio:
`{NEXT_PUBLIC_STUDIO_URL}/?template=divine-heritage`.

The supplied contact-sheet reference informed the blue-sky temple opening,
ornamental invitation, illustrated events, wedding tableau and burgundy ending.
Its branding and artwork were not copied. This is an original imagined heritage
setting, not a representation of an actual booked temple or venue. Demonstration
names, families, events and venues are fictional.

## Experience and architecture

The existing `InvitationRenderer` renders the same template in demo, Studio
preview and future published modes. Its iframe contains all typography, palette,
CSS and motion. Momentia's Light/Dark/System application chrome remains separate.
No existing invitation implementation was changed.

1. A full-screen sticky sky scene: editable names/date, independently moving temple,
   foreground foliage, clouds and scroll cue. Progress is measured from the
   invitation iframe's scroll, not the host page. No click-to-enter delay.
2. An ivory formal letter below a naturally proportioned carved arch crown, optional blessing/symbol,
   family information and name ordering.
3. Editorial illustrated events: Mehendi, Haldi, Sangeet, Wedding, Reception and
   custom types. Each has date, time, venue, description, curated illustration and
   optional Google Maps link. Invalid/non-Google map destinations are not rendered.
4. A grand layered wedding scene: temple entrance, mandapam with floral garlands,
   illustrated couple, separate lamps, banana leaves and lotus foreground.
5. Burgundy story text, temple silhouettes, separate portraits and gold-framed
   gallery, with a maximum of four customer gallery photos.
6. A live countdown using the existing canonical offset-bearing wedding instant
   derived from the date/time/IANA timezone. The flower button starts 22 petals
   for less than five seconds. No persistent shower or automatic trigger.
7. A closing scene with a gold-graded temple, separate mountain images, embroidered
   ornament, editable names/date/message and optional email/phone. Brand link is
   subtle and comes from existing application URL configuration.

All main sections can be reordered or hidden through the existing schema-driven
Studio, using OrderedSections. No template-specific Studio form was introduced.
Events can be added, removed, reordered and hidden independently (up to 12).
Hidden scheduled events retain their dates in the authored schedule: hiding a
visual event does not silently shorten future expiration. Explicit server schedule
validation already supports `events.items` dates and the wedding date.

## Editable contract

`config.js`, `defaultContent.js`, `schema.js`, `palettes.js` and `index.js` follow
the existing template contract. Editable content includes names, full names,
parents, family details, blessing/symbol, invitation message, event details,
illustration selection, wedding date/time/timezone, story, bride/groom pictures,
gallery photos, shared music, closing copy and optional contact details.

Three presets are supplied:

- Royal Burgundy & Antique Gold.
- Emerald Green & Ivory.
- Deep Maroon & Champagne Gold.

Preset colours, loaded fonts, name display order, section visibility/order,
decorative visibility and independent motion toggles remain configurable. The
multicoloured temple carvings retain their own colours across presets; closing
architecture uses an antique-gold grade. No arbitrary decoration URLs or customer
code are editable. Event illustration selection chooses code-owned artwork; it
does not add customer photo slots or a remote image input.

The registry now resolves numeric **and semantic** version keys without converting
`1.0.0` into NaN. Existing version-1 registrations and pinned lookup behaviour remain
intact. Unknown ID/version still fails closed. No saved draft migration was made.

## Assets, provenance and production

21 original images were generated with the built-in image-generation tool.
No external generation API or compression service was used. Original PNGs are in
`output/divine-heritage/originals/`. Final WebP copies are in both:

- `apps/web/public/invitations/divine-heritage/`
- `apps/editor/public/invitations/divine-heritage/`

| Asset                               | Use                                                         |
| ----------------------------------- | ----------------------------------------------------------- |
| sky                                 | Opening azure sky                                           |
| clouds                              | Transparent moving cloud bank                               |
| temple                              | Detailed gopuram/entrance, reused across independent scenes |
| greenery                            | Transparent foreground trees                                |
| arch                                | Transparent ornamental invitation surround                  |
| mandapam                            | Independent pavilion, steps and floral decorations          |
| couple                              | Independent illustrated wedding couple                      |
| lamps                               | Independent pair of brass lamps                             |
| banana                              | Independent banana-leaf arrangements                        |
| lotus                               | Transparent lotus foreground                                |
| frame                               | Transparent gold photo frame with separate customer image   |
| silhouette                          | Temple skyline ornament                                     |
| mountains                           | Distant burgundy ridges                                     |
| mountains-front                     | Separate foreground ridge                                   |
| pattern                             | Transparent gold embroidered ornament                       |
| petal                               | Single transparent rose petal, optimized to 128 pixels      |
| mehendi / haldi / sangeet / wedding | Four original ceremony illustrations                        |
| thumbnail                           | Separate cinematic catalog/social preview image             |

`asset-manifest.json` records actual output dimensions and byte sizes. Alpha is
preserved for foreground cutouts. `scripts/prepare-divine-heritage-assets.mjs`
uses the already-installed storage workspace Sharp dependency to resize/encode,
remove metadata, retain original PNGs and synchronize the two existing public
asset trees. It is an asset-production script, not a build/test command.
`output/divine-heritage/source-manifest.json` is a local source-location manifest.
`output/divine-heritage/PROMPTS.md` records the generation brief/prompt set.

The bride/groom and two initial gallery portraits reuse **existing generated**
Royal Kerala demonstration imagery, with its existing provenance at
`apps/web/public/invitations/royal-kerala/asset-origins.txt`. They are not real
customers, people associated with the fictional names, or booked venue photographs.
Customer replacements remain separate from decorative artwork. All visual asset
categories are present; Reception currently shares the Sangeet illustration and
custom events can select from the curated set. Additional event art can be added
later without opening arbitrary media uploads.

## Motion, access and performance

Motion is the existing framer-motion dependency: scene MotionValues/useTransform,
iframe-local passive scroll subscriptions batched through requestAnimationFrame,
small text/photo reveals and a bounded user-triggered petal effect. Clouds drift
gently. A persistent pause button stops decorative animation; live countdown still
represents the event time. Subscriptions, timers and observers are cleaned up.
Shared `getMotionConfig` reads template-scoped timing tokens. Reduced motion stops
clouds/parallax/reveals/petals and shows a brief textual celebration response.
Content remains readable before enhancement. Main content has a skip link; controls
are named, keyboard accessible and at least 44px tall. A ResizeObserver reserves
space for the responsive fixed control stack at the end of the invitation.

Only the sky and gopuram are eager/high-priority. Below-fold art/photos are lazy,
use reserved scene/frame geometry and reuse stable local asset URLs. Decorative
art is not customer media; some high-detail art files exceed the customer photo
ceiling. There is no remote gallery feed, canvas/WebGL scene or new dependency.
Mobile/tablet/desktop styles use the template's own breakpoints and remain isolated
from the application theme. Browser and performance verification were skipped;
visual alignment and device behaviour still need runtime review.

## Privacy, music and pending workflows

The public versioned media policy declares bride 1, groom 1, gallery 4, all WebP
strictly below **400,000 bytes**. Existing local optimizer, IndexedDB, autosave,
object URLs, backups, restore and privacy notice are reused unchanged. No editing,
preview, Google sign-in or autosave uploads occur. Event artwork is trusted shared
template art, never per-customer uploaded media. No cover slot is introduced.

Music uses the existing approved-library selection/preview service, requiring the
Studio's independent Google session where applicable. No customer custom upload,
new music file or unlicensed soundtrack was added. Default src is empty; the demo
keeps the music control hidden until a licensed shared track is chosen. Playback is
user-started, never autoplayed. Future anonymous guest music delivery still belongs
to trusted publishing integration. No public publishing route is enabled here.

Final-event timezone expiration remains seven calendar days later at midnight.
Customer uploads still require future verified payment/publishing authorization.
Payments, publishing, cleanup gates, Firestore rules/indexes and live cloud records
were not changed. Catalog price is null, following existing live-template pricing;
no final price or production metadata record was invented.

## Integration and changed files

- `packages/themes/src/divine-heritage/`: definition, default content, schema,
  palettes, assets/manifest, renderer, motion hook, scoped styles and scene/section components.
- `packages/themes/src/{registry,index}.js`, `packages/themes/package.json`:
  registration, public subpaths, semantic version handling, existing config workspace dependency.
- `packages/config/src/{media.config,routes.config}.js`: policy and demo route.
- `packages/content/src/home.content.js`: Wedding/Signature Premium catalog metadata.
- `apps/web/components/home/{DivineHeritageArtwork.jsx,divine-heritage-artwork.css,InvitationArtwork.jsx,filter-designs.js,FeaturedSection.jsx}`:
  catalog preview, search and a Premium choice in the existing filter row.
- `apps/web/app/demo/divine-heritage/page.jsx`: existing demo wrapper and same renderer.
- Both public asset trees, `scripts/prepare-divine-heritage-assets.mjs`, local output
  originals/source manifest/prompt notes, and `package-lock.json`.
- `docs/{DIVINE-HERITAGE,INVITATION-TEMPLATES,ARCHITECTURE,MEDIA_OPTIMIZATION}.md`,
  template README, AGENTS.md and the three Momentia project skills.

Only an existing internal `@repo/config` dependency was declared in themes. The
lockfile was synchronized with lifecycle scripts disabled; no external dependency
was added. Tests, lint, production builds and browser/skill-gate verification were
skipped per this task. Asset generation, optimization and source formatting were
performed; these do not constitute runtime verification.

## Mobile composition refinement

The opening now has a dark-blue upper gradient, subdued clouds below the names,
and a shallow, faded foreground crop that removes the foliage image's rectangular
upper edge. Names remain readable throughout the scene rather than fading with
scroll. The scroll cue reserves space above the measured control dock. On mobile,
pause uses a labelled 44px icon; the empty soundtrack button is omitted.

The arch crown retains its native aspect ratio instead of stretching over the
entire letter. Primary names, parents, invitation message and date remain visible.
Secondary family wording and the closing sentence move into a native Family
blessings disclosure on phones; all saved content remains intact. The closing
artwork has its own responsive-height stage followed by flowing text, with no
fixed 600px text offset or 1150px minimum. Event/story/gallery spacing is reduced
on phones. Existing artwork, local draft/media data and palettes are retained.

This refinement used the supplied mobile screenshot and local asset inspection.
Source was formatted; tests, builds and browser verification remain skipped under
the task's existing verification constraint.


The subsequent arch refinement restores both full side columns and the crown.
The existing raster is displayed as three clipped regions: a proportionate crown
and independent left/right pillars. The full arch surrounds the compact letter;
text uses an inner inset and the mobile Family blessings disclosure remains.
No artwork files or saved invitation data were changed. Verification remains skipped.
