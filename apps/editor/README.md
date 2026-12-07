# Momentia Studio

Phase 04D provides persistent, schema-driven editing for all three invitation
designs, using JavaScript/JSX, shared Momentia controls, and the Phase 04A renderer.

Run `npm run dev --workspace=editor` from the repository root, then open
`http://localhost:3002`. The website's Customize actions link to Studio with
`?template=the-eternal-vows`, `?template=floral-beauty`, or
`?template=royal-kerala`. Set `NEXT_PUBLIC_STUDIO_URL` on the web app and
`NEXT_PUBLIC_WEB_URL` on Studio when using hosted origins.

The predev/prebuild script copies existing images, artwork, music and credits from
`apps/web/public` into Studio's ignored `public` directory. The web app retains
one canonical asset source; Studio serves the same URLs independently.

## Editing architecture

- `store/editor-store.js` creates a provider-owned Zustand store per Studio
  instance. No module singleton or persistence middleware is used.
- Each template document keeps content, appearance, section visibility, and
  section order separately. Switching templates retains their in-memory drafts.
- Raw form values and the last valid preview models are separate. Inline errors
  use centralized message keys. Invalid values never replace accepted preview
  values; wedding clock errors retain the entire last valid wedding clock.
- `components/fields/DynamicFieldRenderer.jsx` dispatches by schema type. Each
  control has its own JSX file. Numeric collection indices resolve through item
  schemas; object items have stable local IDs for editing, resets, and reordering.
- `lib/field-validation.js` owns required/type/range/URL/date checks and
  declarative conditions. All edits, collection operations, and resets go through
  one store update path. Schemas remain the source of field semantics.
- `lib/wedding-time.js` resolves wedding dates/times in the chosen IANA zone,
  derives the UTC offset, rejects nonexistent DST wall times, and preserves the
  ceremony duration when the start changes. Ambiguous fall-back times use the
  resolver's deterministic offset choice; there is no separate fold selector.

Supported controls include text, textarea, number, select, toggle, colour, palette,
font, image, gallery, date, time, URL, music and repeatable fields. Supported custom
colours and loaded font choices come from the schemas. Royal Kerala's active
language and religious/greeting fields use schema conditions, without template-ID
branches in the editor. Desktop and mobile share the same controls and store.

## Media and resets

Local JPEG/PNG/WebP files are limited to 5 MB and decoded before preview. MP3,
WAV and OGG files are limited to 10 MB; the music control provides native audio
playback and reports unsupported/corrupt playback with safe error copy. Files persist in IndexedDB as Blobs, referenced by stable asset IDs. Runtime
object URLs are recreated during recovery. Stale selections are ignored after replacement,
collection changes, resets, or template switches. History retains URLs needed by undo/redo. Unused URLs are revoked; all
owned URLs are released when Studio unmounts. Remote media URLs may still fail to
load; image/audio controls report failures without crashing the invitation.

Scalar reset actions restore individual defaults. Compound fields, sections, and
the whole invitation use one confirmation dialog. Section resets restore that
section's content and visibility; section order is changed separately. An entire
reset restores all content, appearance, ordering and visibility. Editing never
mutates the frozen template defaults.

## Preview and scope

InvitationRenderer remains mounted across ordinary edits. Content and appearance
resolve independently; collection observers use structural identity instead of
all text values, and existing reveals are not re-hidden on each edit. Gallery
selection follows stable image IDs. A preview error boundary provides a safe
recovery action for unexpected rendering failures.

The canvas bypasses opening sections only in its presentation configuration.
Guest preview retains the original opening experience. Invitation styles remain
inside the iframe, independent of the editor's Light/Dark/System theme. No
invitation artwork, palette preset, layout, or motion design has been replaced.

ThemeProvider, ThemeScript, MotionProvider and ToastProvider remain mounted once
at the application root.

## History and local drafts

The existing store owns per-draft history (50 entries), grouping continuous input
on one field until a one-second pause or focus change. Collection changes,
palette choices and section/invitation resets are meaningful undo actions.
Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z and Ctrl+Y operate outside native text controls.
History is session-local; recovery starts a fresh history.

`lib/draft-storage.js` is the reusable IndexedDB repository boundary (`save`,
`load`, `list`, `active`, `setActive`). Drafts include independent IDs, template
versions, raw and last-valid content/appearance, section settings, stable asset
references and timestamps. Draft and Blob writes are atomic. No Blob URLs are
persisted. Unpublished drafts and media remain entirely in IndexedDB; no Firebase or other cloud draft synchronization is permitted.

Autosave runs after one second of inactivity, with ordered writes per draft and
revision checks so a late save cannot mark newer edits as saved. Manual save and
retry use the same path. The toolbar shows Unsaved, Saving, Saved locally, or Save
failed and the last saved time. Autosave does not emit toasts. Unsaved edits and
pending uploads trigger the browser leave warning.

Drafts opens the local draft picker; New draft starts another invitation in the
current design after saving the current one. Opening a saved draft first saves
unsaved session documents. Each draft has a `?draft=` URL for refresh recovery;
reopening Studio without a template or draft parameter recovers the last active
draft. Explicit `?template=` links start that design. Recovery rejects unsupported
template versions and missing assets with safe copy and a recovery retry. Storage
failures keep the current document editable in memory.

The full-screen guest preview uses InvitationRenderer with the complete opening,
music and interactions, three device sizes, replay, Back to editing and Continue.
The preview has independent device/zoom controls. Continue validates the schema,
lists incomplete sections with direct field navigation, and opens a frontend-only
completion dialog only when all current errors and pending uploads are resolved.

No Firebase, payments, publishing or customer dashboard is implemented.
Tests and build verification were skipped for this phase as requested.

## Editing guidance and mobile panels

Studio's first-visit walkthrough is optional and can be restarted from
Settings > Workspace > Show editor guide. Its seen preference is separate from
invitation drafts. Customers can edit the real controls during the tour.

Mobile customization sheets use the shared BottomSheet fixedHeight mode with a
stationary header and an internally scrolling body. Changing tools or sections
resets the body scroll position. Section rows include edit icons, chevrons and
separate visibility controls; dragging starts only in reorder mode.

Settings and nested field groups use the shared Accordion settings variant with
composed content. Switch rows reserve separate columns for the switch and reset.
Music sources stay behind the track picker/upload controls, and music volume uses
the shared Slider with a percentage readout. Slider updates also set the sample
player's volume. The template schema remains numeric for validation and history.


The mobile sheet header is the single tool/section title. When editing content,
its back action returns to the section list without closing the sheet. Inspector
headings remain on desktop; mobile bodies omit the repeated heading and eyebrow.

TextField, Textarea and StyledSelect share FieldFrame's compact variant. Schema
scalar controls pass their reset as endAction, keeping the label above a single
bordered control row. Reset buttons retain a 44px target without reserving another
header row. Photo detail fields use the same compact input styling.
