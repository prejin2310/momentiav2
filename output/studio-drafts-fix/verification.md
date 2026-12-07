GATE: FAIL 19 (round 2 of 3); existing full-page Studio findings.

# Draft deletion correction

Fix: the shared `activeDraft` setting is a last-opened preference, not a reliable live-tab lock. Delete now replaces a matching stale preference with the live workspace draft ID atomically, preserving reload recovery. Live documents are still protected in the editor, failed historical save queues do not block deletion, and deletion markers still prevent late autosaves recreating records.

The list is compact, privacy details expand on demand, and deletion uses a nested native modal. Shared Modal stops nested close/cancel propagation and supports an explicit initial focus ref. Keep draft receives focus; cancellation restores the triggering control.

## Verification

Focused ESLint: PASS. Studio production build: PASS. Real UI regression: PASS.

The regression used a newly generated isolated Chrome profile, not a customer browser. It seeded only local synthetic draft versions in that profile, reproduced a stale preference, clicked the actual delete/cancel controls, verified the results, removed its synthetic records and restored its original test preference. No source was served publicly and no cloud or customer data was changed.

- isolated browser has its own autosaved draft
- live draft delete remains protected
- confirmation is modal above the draft list
- safe action receives focus
- cancel keeps parent and saved version
- native cancel does not close the parent dialog
- successful deletion leaves draft list open
- stale last-opened preference no longer blocks deletion
- stale restore preference is cleared
- live draft remains intact
- deleted version cannot return through a delayed save
- privacy details start compact
- parent fits the mobile viewport
- parent has no sideways overflow
- confirmation fits the viewport
- confirmation has no sideways overflow

Visuals: `drafts-mobile.png` at 390px; `confirmation-mobile-dark.png` at 320px with dark/reduced-motion settings. Both are snapshots of actual rendered DOM and stylesheet rules. Native focus behavior was checked in the live app rather than inferred from snapshots.

## Files

- `apps/editor/lib/draft-storage.js`: clear stale restore preference during deletion.
- `apps/editor/store/editor-store.js`: protect live documents and tolerate failed historical saves.
- `apps/editor/components/studio/DraftManager.jsx`: nested confirmation and compact toolbar.
- `apps/editor/components/studio/DraftListItem.jsx`: compact rows and accessible delete button.
- `apps/editor/components/studio/DraftPrivacyNotice.jsx`: optional collapsed privacy details.
- `apps/editor/components/studio/drafts.css`: compact responsive list/dialog styling.
- `packages/ui/src/components/Modal.jsx`: nested event isolation and explicit initial focus.
- `packages/content/src/studio.content.js`: concise labels and accurate storage failure copy.

Software UI; existing Momentia paper/ink/yellow/mint palette, Jakarta/Inter type and shared controls retained. No hero, scenes, photographs, stand-ins, forms, contact data, new fonts or invented product claims. Voice: direct and specific. No waivers were created. Full-page marketing layout rules do not define the compact editor layout; existing full-page findings remain documented separately.

## Final 320px live regression

- isolated browser has its own autosaved draft
- live draft delete remains protected
- confirmation is modal above the draft list
- safe action receives focus
- cancel keeps parent and saved version
- cancel restores focus to delete trigger
- native cancel does not close the parent dialog
- successful deletion leaves draft list open
- stale last-opened preference no longer blocks deletion
- restore preference returns to the live draft
- live draft remains intact
- deleted version cannot return through a delayed save
- privacy details start compact
- parent fits the mobile viewport
- parent has no sideways overflow
- confirmation fits the viewport
- confirmation has no sideways overflow

Final focused lint and Studio production build both passed.

## Unchanged full-page gate findings

- FAIL **cta** ? `section#invitation-canvas`: the hero has no button (the nav's does not count)
- FAIL **copy-headline** ? `(the page)`: the page has no visible h1
- FAIL **off-grid** ? `header.studio-toolbar > div.studio-toolbar-brand > a.studio-brand > span`: left edge at 68px, 24px off a common edge of its section at 92px (13 elements, like label)
- FAIL **contrast** ? `section#invitation-canvas > div.studio-canvas-heading > span:nth-of-type(1)`: body text over a effect reads at 1.4:1 at its worst tenth (needs 4.5:1)
- FAIL **focus-ring** ? `.gooey-actionButton:focus:not(:focus-visible)`: ".gooey-actionButton:focus:not(:focus-visible)" in %5Broot-of-the-server%5D__1xsj_sf._.css removes the focus outline and sets nothing in its place
- WARN **copy-buttons** ? `div.studio-app > header.studio-toolbar > div.studio-toolbar-actions > button.momentia-button.studio-preview-button`: "Preview" does not start with a verb (book, buy, try, start, get, see...) (and 2 more like it: "Continue", "Reset section")
- WARN **heading-scale** ? `(the page)`: the page has no visible h1
- WARN **off-grid** ? `aside.studio-left-sidebar > div.studio-section-navigation > div.studio-panel-intro > span.studio-eyebrow`: two common left edges of one section 6px apart: 98px (3 elements, like this one) and 92px (13)
- WARN **moment-none** ? `(the page)`: a software page (--type) deals no moment: every kind carries one, two on a long page (moments.md)
- WARN **empty-area** ? `section#invitation-canvas`: 40% of the section is empty: 40% beside content that covers under half the container, in its 798px of rows (WARN over 35%, FAIL over 50%)
- WARN **skip-link** ? `dialog.momentia-modal.studio-guide-welcome:nth-of-type(6) > div.momentia-modal-body:nth-of-type(2) > div.studio-guide-actions > button.momentia-button:nth-of-type(1)`: the first Tab stop is "Explore on my own", not a skip link: a keyboard user tabs through the whole nav on every visit
- WARN **share-meta** ? `head`: the head lacks og:title, og:description, og:image, twitter:card, theme-color: a shared link shows no picture or title of its own
- FAIL **hero-screen** ? `section#invitation-canvas`: the hero ends at 870px on a 900px screen, 30px above the fold: it ends at the fold, 1px either way (SR-1)
- FAIL **hero-screen** ? `div.studio-app > footer.studio-status-bar`: 30px of the next section shows on the first screen (from 870px on a 900px screen): nothing below the hero shows at load (SR-1)
- FAIL **section-height** ? `div.studio-app > footer.studio-status-bar`: the section is 30px tall (0 screens), 870px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)
- FAIL **section-height** ? `section#invitation-canvas`: the section starts at 72px, 72px below the screen grid (0 x 900px): sections start on whole screens (SR-2)
- FAIL **section-height** ? `div.studio-app > footer.studio-status-bar`: the section starts at 870px, 30px above the screen grid (1 x 900px): sections start on whole screens (SR-2)
- FAIL **section-height** ? `div.studio-app > footer.studio-status-bar`: the section's content does not fit it: its lowest content ends 22px below its top, past -42px (the section less 72px of bottom padding) (SR-2)
- FAIL **one-section** ? `div.studio-app > footer.studio-status-bar`: the screen at scroll 0px (stride 0) shows 30px of section 2 beside section 1: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)
- FAIL **container-edges** ? `section#invitation-canvas`: the content of section 1 runs 322px from the left and 370px from the right (read from its outermost blocks: no .wrap): the page's container starts at 20px; 322 and 370px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
- FAIL **container-edges** ? `div.studio-app > header.studio-toolbar`: the nav's content runs 12px from the left and 20px from the right (read from its outermost blocks: no .wrap): the page's container starts at 20px; 12 and 20px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
- FAIL **container-edges** ? `div.studio-app > footer.studio-status-bar`: the content of section 2 runs 20px from the left and 20px from the right (read from its outermost blocks: no .wrap): the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
- FAIL **container-edges** ? `div.studio-app`: a <div> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
- FAIL **container-edges** ? `section#invitation-canvas`: the section needs exactly one in-flow child .wrap (it has 3 in-flow children, 0 .wrap) (SR-6)
- FAIL **container-edges** ? `section#invitation-canvas > div.grids-module__LSP5xG__grid.grids-module__LSP5xG__dots`: a child of section 1 beside its .wrap is no valid background layer: not img, picture, video or canvas; does not span the screen from 0 to 1440px; z-index auto, not 0 (and 1 more like it: "Drafts stay on this devi") (SR-6)
- FAIL **container-edges** ? `div.studio-app > header.studio-toolbar > div.studio-toolbar-brand > a.momentia-button.studio-icon-button`: "Back to Momentia" runs 12-56px, outside the container lines of the nav at 20-1420px: full width is for background layers and grounds only (SR-6)
- FAIL **text-contrast** ? `div.studio-app > dialog.momentia-modal.studio-guide-welcome > div.momentia-modal-body > p`: body text in #737373 on #ffffff reads 4.74:1 (needs 7:1); 3 like it, like "Your invitation drafts", "Clearing your browser'"
- FAIL **menu-toggle** ? `div.studio-app:nth-of-type(2) > header.studio-toolbar > div.studio-toolbar-history:nth-of-type(3) > button.icon-button.theme-toggle-compact:nth-of-type(3)`: the menu button ("Studio theme: System. Light") has no aria-expanded: a screen reader cannot tell the menu is open or shut
- WARN **body-size** ? `div.studio-app > dialog.momentia-modal.studio-guide-welcome > div.momentia-modal-body > p`: 3 of 3 paragraphs of running text are set under 16px (13px)

The separate layout subcheck could not locate Chrome. No waivers were added; full-page gate findings were not suppressed. The scoped regression and screenshots were run through the skill browser scripts successfully.
