# Bougainvillea Villa

Signature Premium wedding template 06, ID `bougainvillea-villa`, pinned to semantic
version `1.0.0`. It uses the existing isolated `InvitationRenderer` for demos,
Studio previews and any future authorized published host. Existing template
versions are retained. Demo route: `/demo/bougainvillea-villa`.

## Experience

1. Full-screen villa entrance with editable initials/names, independently hinged
   wooden doors, textured stucco archway, lanterns, flowers, pointer parallax and
   a small floating-petal effect. Guests can read details without opening the doors.
2. A five-second user-triggered entrance rotates both doors and moves the camera
   through the arch on desktop and mobile. Its progress follows elapsed time so a
   slower phone does not stretch the animation. The layered fallback also opens
   its doors and moves into the garden. The final view settles before navigation.
   Skip works immediately; replay restores the entrance. Normal browser scrolling
   remains available throughout.
3. The invitation words sit within the villa scene and travel through the viewport
   as guests scroll. Names, date, time and every editable word remain accessible HTML.
4. Couple/family introductions support optional portraits in architectural frames,
   parents, family details and personal quotes. The story has its own optional section.
5. Ordered garden celebration cards support dates, local times, addresses, directions,
   descriptions, visibility, event kinds and curated original artwork.
   Story, event and venue copy use translucent garden surfaces without paper texture.
6. Up to four local gallery images have architectural frames, perspective movement,
   optional captions and a shared native-dialog viewer with Escape and focus handling.
7. Countdown and venue use the configured wedding instant/timezone. Completed events
   show a fixed celebration message; contact and directions are omitted when unset.
8. Golden-hour closing includes fairy lights, editable thanks, names, Momentia attribution
   and a bounded 28-petal shower. Its timer unmounts the effect within 4.8 seconds.

The fictional demo starts with no customer portraits/gallery photographs, no map/contact
details and no selected music. These are editable slots, not missing decorative artwork.
Only the neutral Wedding Ceremony and Reception events are enabled by default. Other
supported kinds include engagement, dinner, haldi, mehendi, nikah, church and custom;
there are no mandatory religious symbols or prayers.

## Rendering and performance

`VillaScene.jsx` is a lazy module; Three.js, React Three Fiber and Drei do not load
until this template opts into WebGL. Installed dependencies are `three ^0.185.0`,
`@react-three/fiber ^9.8.2`, and `@react-three/drei ^10.7.9`, owned by `@repo/themes`.
The existing `framer-motion` package handles HTML motion. The dependency choice follows
the [Fiber installation guidance](https://r3f.docs.pmnd.rs/getting-started/installation).

Major architecture is real box/extruded/torus/cylinder geometry: walls, semicircular
openings, arch trim, doors, floor, balconies, courtyard walls and planters. Transparent
floral planes are instanced. Textures are cached within the mounted scene, reused across
architecture and disposed when it unmounts; R3F owns disposal of declarative geometry
and materials. A palette change fetches only uncached maps and keeps the current scene
visible. No GLB/glTF download is necessary for this procedural architecture.

The perspective camera follows bounded normalized iframe scroll progress with damping;
The same scroll parallax is enabled at mobile widths. Passive primary-touch and pen
events also provide the subtle pointer depth, releasing to neutral without capturing
gestures or preventing native scrolling. Visual-viewport and content-resize observers
refresh progress when the mobile browser chrome or loaded content changes size.
Section text follows its own local scroll progress on mobile and desktop. The mobile
backdrop uses a sticky viewport layer so its architectural planes stay visible while
the invitation scrolls inside the iframe. The separate envelope and wax-seal
presentation has been removed.
foreground flowers, intermediate architecture and distant courtyard have different depths.
Lighting warms near the closing section. DPR caps at 1.5; performance decline reduces it
to 1 and removes shadows. Shadows use a single 512px map; no real-time reflections or
postprocessing pipeline is introduced. Later courtyard geometry mounts after entering.
The render loop pauses when the invitation is not visible, and the motion control freezes
scroll/pointer changes. CSS/HTML remain available while 3D loads or if it fails.

Reduced-motion users receive a static CSS architectural composition and immediate opening.
The WebGL fallback uses independent door, arch, floral, lantern and courtyard layers, not
one composite image. In normal motion mode it retains restrained 2.5D parallax. Text
content is always outside the canvas. Music uses existing `InvitationAudio` and begins
only through its explicit user control.

## Editing and integration

The versioned schema exposes names, initials, name order, invitation/optional blessing,
family information, story, quotes, event ordering/visibility/details, venue, local portraits,
gallery captions, four palettes, color overrides, section ordering/visibility, animation
switches and approved-library music. No per-template editor forms or draft database exist.
`ImageControl` now renders schema-declared extra metadata after the existing image control,
so captions use the same generic validation and local draft path as other fields.

Palettes: Pink Bougainvillea, White Romance, Peach Blossom and Lavender Garden. Architecture,
typography and invitation colors remain separate from the application paper/scrapbook UI.
The catalog uses its generated entrance thumbnail; price remains `null` under existing
pricing behavior. The registry automatically supplies Studio's template selector.

The media policy permits one bride image, one groom image and four gallery images at
`images.bride`, `images.groom`, `images.gallery`. Studio's existing browser optimizer,
IndexedDB transactions, crop/replace, undo/redo and backups remain authoritative. New
customer images are WebP strictly below 400,000 bytes. No cloud upload occurs during
editing, preview or authentication. Music uses the existing approved shared library.

Dates retain the established `wedding` and `events.items` paths recognized by the
server schedule extractor. Final-event plus seven calendar days in the configured
timezone remains the retention contract. No publishing/payment code, cleanup activation,
cloud configuration, deployment or production data was introduced.

## Original artwork

Twenty original assets were generated using the built-in image-generation tool: entrance
thumbnail; stucco, sandstone and wood textures; door handle; arch detail; pink, magenta and
white branches; hanging flowers; petal; foliage; garden; lantern; fairy lights; paper;
envelope; seal; floral photo frame; sunset sky. Thirteen have alpha transparency.

Optimized WebP assets live in both `apps/web/public/invitations/bougainvillea-villa/`
and `apps/editor/public/invitations/bougainvillea-villa/`. Total encoded payload is
2,567,594 bytes per host for the entire set, including the catalog-only thumbnail and
optional artwork. Source PNGs are preserved in `output/bougainvillea-villa/originals/`.
The [asset manifest](../packages/themes/src/bougainvillea-villa/asset-manifest.json)
records sizes, dimensions, alpha and provenance. The
[prompt set](../output/bougainvillea-villa/PROMPTS.md) records generation direction.
`scripts/prepare-bougainvillea-villa-assets.mjs` reproduces the WebP preparation from
the generated source directory; it handles only code-owned decorative artwork.

No requested decorative assets are missing. Production visual quality, real-device
performance and WebGL compatibility still require runtime review: tests and production
builds were deliberately not run for this phase. Source formatting and inspection do
not establish runtime or accessibility test results.
