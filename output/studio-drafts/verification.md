# Studio drafts verification

GATE: FAIL 19 (round 1 of 3). No waivers.

The gate checks the entire pre-existing editor, including its invitation preview and welcome dialog. Most findings concern marketing-page hero/section rules that do not fit a dense editor, plus existing focus/contrast and navigation findings. The layout subcheck could not locate Chrome. These findings were left visible and were not suppressed or used to expand the requested modal redesign.

## Scope and design

Software: existing Momentia Studio draft dialog. Retained website paper/ink palette, yellow actions, mint file markers, Jakarta/Inter type and shared Modal/Button. No new page, hero, effect, scene, photographs, stand-ins, contacts, forms or invented product claims. Voice: plain, calm, specific. Motion: shared modal/button feedback and existing reduced-motion rules.

## Results

- Focused ESLint passed without warnings.
- Studio production build passed.
- Live modal probes passed at 1440, 1024, 768, 390 and 320 pixels: viewport fit, no horizontal overflow, privacy copy, clearing warning, native dialog, protected active deletion and 44px controls.
- Eight storage assertions passed using the real adapter in a disposable random scratch database, which was removed after the run: active protection, deletion, absent record, shared asset retention, unused asset deletion, delayed autosave rejection, concurrent save/delete and retained drafts. No customer database was seeded or deleted.
- Desktop and mobile snapshots were exported from the real rendered DOM/CSS for visual inspection. Dark/reduced-motion snapshot is included. Snapshots demonstrate presentation; they are not additional end-to-end workflow tests.
- Initial test proposal was rejected by automatic approval review for public source exposure and fixture writes. The replacement served no source publicly and used only a disposable scratch database.

## Open full-page findings

- **cta** ? `section#invitation-canvas`: the hero has no button (the nav's does not count)
- **copy-headline** ? `(the page)`: the page has no visible h1
- **off-grid** ? `header.studio-toolbar > div.studio-toolbar-brand > a.studio-brand > span`: left edge at 68px, 24px off a common edge of its section at 92px (13 elements, like label)
- **contrast** ? `section#invitation-canvas > div.studio-canvas-heading > span:nth-of-type(1)`: body text over a effect reads at 1.4:1 at its worst tenth (needs 4.5:1)
- **focus-ring** ? `.gooey-actionButton:focus:not(:focus-visible)`: ".gooey-actionButton:focus:not(:focus-visible)" in %5Broot-of-the-server%5D__1xsj_sf._.css removes the focus outline and sets nothing in its place
- **hero-screen** ? `section#invitation-canvas`: the hero ends at 870px on a 900px screen, 30px above the fold: it ends at the fold, 1px either way (SR-1)
- **hero-screen** ? `div.studio-app > footer.studio-status-bar`: 30px of the next section shows on the first screen (from 870px on a 900px screen): nothing below the hero shows at load (SR-1)
- **section-height** ? `div.studio-app > footer.studio-status-bar`: the section is 30px tall (0 screens), 870px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)
- **section-height** ? `section#invitation-canvas`: the section starts at 72px, 72px below the screen grid (0 x 900px): sections start on whole screens (SR-2)
- **section-height** ? `div.studio-app > footer.studio-status-bar`: the section starts at 870px, 30px above the screen grid (1 x 900px): sections start on whole screens (SR-2)
- **section-height** ? `div.studio-app > footer.studio-status-bar`: the section's content does not fit it: its lowest content ends 22px below its top, past -42px (the section less 72px of bottom padding) (SR-2)
- **one-section** ? `div.studio-app > footer.studio-status-bar`: the screen at scroll 0px (stride 0) shows 30px of section 2 beside section 1: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)
- **container-edges** ? `section#invitation-canvas`: the content of section 1 runs 322px from the left and 370px from the right (read from its outermost blocks: no .wrap): the page's container starts at 20px; 322 and 370px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
- **container-edges** ? `div.studio-app > header.studio-toolbar`: the nav's content runs 12px from the left and 20px from the right (read from its outermost blocks: no .wrap): the page's container starts at 20px; 12 and 20px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
- **container-edges** ? `div.studio-app > footer.studio-status-bar`: the content of section 2 runs 20px from the left and 20px from the right (read from its outermost blocks: no .wrap): the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
- **container-edges** ? `div.studio-app`: a <div> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
- **container-edges** ? `section#invitation-canvas`: the section needs exactly one in-flow child .wrap (it has 3 in-flow children, 0 .wrap) (SR-6)
- **container-edges** ? `section#invitation-canvas > div.grids-module__LSP5xG__grid.grids-module__LSP5xG__dots`: a child of section 1 beside its .wrap is no valid background layer: not img, picture, video or canvas; does not span the screen from 0 to 1440px; z-index auto, not 0 (and 1 more like it: "Drafts stay on this devi") (SR-6)
- **container-edges** ? `div.studio-app > header.studio-toolbar > div.studio-toolbar-brand > a.momentia-button.studio-icon-button`: "Back to Momentia" runs 12-56px, outside the container lines of the nav at 20-1420px: full width is for background layers and grounds only (SR-6)
- **text-contrast** ? `div.studio-app > dialog.momentia-modal.studio-guide-welcome > div.momentia-modal-body > p`: body text in #737373 on #ffffff reads 4.74:1 (needs 7:1); 3 like it, like "Your invitation drafts", "Clearing your browser'"
- **menu-toggle** ? `div.studio-app:nth-of-type(2) > header.studio-toolbar > div.studio-toolbar-history:nth-of-type(3) > button.icon-button.theme-toggle-compact:nth-of-type(3)`: the menu button ("Studio theme: System. Light") has no aria-expanded: a screen reader cannot tell the menu is open or shut

## Retained checker warnings

- **copy-buttons** ? `div.studio-app > header.studio-toolbar > div.studio-toolbar-actions > button.momentia-button.studio-preview-button`: "Preview" does not start with a verb (book, buy, try, start, get, see...) (and 2 more like it: "Continue", "Reset section")
- **heading-scale** ? `(the page)`: the page has no visible h1
- **off-grid** ? `aside.studio-left-sidebar > div.studio-section-navigation > div.studio-panel-intro > span.studio-eyebrow`: two common left edges of one section 6px apart: 98px (3 elements, like this one) and 92px (13)
- **moment-none** ? `(the page)`: a software page (--type) deals no moment: every kind carries one, two on a long page (moments.md)
- **empty-area** ? `section#invitation-canvas`: 40% of the section is empty: 40% beside content that covers under half the container, in its 798px of rows (WARN over 35%, FAIL over 50%)
- **skip-link** ? `dialog.momentia-modal.studio-guide-welcome:nth-of-type(6) > div.momentia-modal-body:nth-of-type(2) > div.studio-guide-actions > button.momentia-button:nth-of-type(1)`: the first Tab stop is "Explore on my own", not a skip link: a keyboard user tabs through the whole nav on every visit
- **share-meta** ? `head`: the head lacks og:title, og:description, og:image, twitter:card, theme-color: a shared link shows no picture or title of its own
- **body-size** ? `div.studio-app > dialog.momentia-modal.studio-guide-welcome > div.momentia-modal-body > p`: 3 of 3 paragraphs of running text are set under 16px (13px)

No copy-lint waivers were created. Full-page checks are not claimed to pass. The modal keeps all user-supplied privacy copy.

## Changed source files

- `apps/editor/components/studio/DraftManager.jsx` ? themed modal, status/errors, draft actions and deletion flow.
- `apps/editor/components/studio/DraftListItem.jsx` ? draft metadata/actions and inline confirmation with focus handling.
- `apps/editor/components/studio/drafts.css` ? responsive paper styling for this dialog.
- `apps/editor/app/studio.css` ? removes superseded draft-list styling.
- `apps/editor/lib/draft-storage.js` ? atomic local deletion, shared-asset retention and deletion markers.
- `apps/editor/store/editor-store.js` ? guarded delete lifecycle.
- `packages/content/src/studio.content.js` ? centralized labels and deletion explanations.
