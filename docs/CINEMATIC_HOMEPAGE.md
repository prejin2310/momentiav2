# Cinematic homepage

The homepage uses the existing `apps/web/public/hero.mp4` at `/hero.mp4`.
No remote video is fetched or duplicated. `packages/config/src/home.config.js`
owns the URL, optional poster, preferred template IDs, links and playback timing:

- `REVEAL_AT: 6.0`: reveal the editorial interface at six video seconds.
- `FAN_OPEN: 7.0`: fade the large wordmark at seven video seconds.
- `FALLBACK_TIMEOUT: 12000`: reveal everything if initialization stalls.

Adjust these values to match future footage. Choreography styling is scoped to
`apps/web/app/cinematic.css`; entrance duration is 0.9 seconds with 90ms stagger.
Wordmark entrance lasts 1.6 seconds, tracking settles over 2.4 seconds, and the
feather-opening fade lasts 1.4 seconds. Copy is in `homeContent.cinematic`.

`CinematicHero` composes the existing Header, PeacockVideo,
HeroBackgroundTypography, HeroContent, HeroActions, FeaturedTemplateCard and HeroReplayControl.
The heading is “Made for your moments.” in softened deep green-grey, using the
application's heading font at a lighter weight. HeroActions uses the default square
website buttons in the right column.
The hero eyebrow, description, bottom information strip and Momentia Experience
section have been removed from the homepage.
`use-peacock-intro.js` owns media listeners, background sampling, replay, visibility,
reduced-motion and timeout handling. FeatureHighlightStrip and
CinematicClosingCTA add the feature summary and closing
action. Shared Reveal adds optional distance, viewport amount, fade and delay;
existing consumers retain their defaults. Fonts use the existing Next.js loader.

Featured templates are composed on the server from the installed invitation
registry and the existing homepage catalog's thumbnails/demo route keys. Missing
preferred templates fall back to available Signature Premium templates. Sacred
Vows is not registered; the current second selection is Divine Heritage. No
renderer, template metadata or application route is duplicated.

At 1200px and above, the heading and right action column share a top alignment,
with an open central column for the peacock. Both preview cards use matching
horizontal layouts and aligned edges; no card is offset. Header and content share
the same container and gutters. Playback controls sit directly below the main
actions, in normal flow, so pause remains accessible before the mobile previews.
The header wordmark uses steady dark ink over the footage for readable contrast.
Below 1200px, the video fills the first viewport behind the navigation and content
using cover and a centered crop. The scenery layer spans the hero; a vertical
gradient fades the footage into its sampled background beneath longer content,
without a separate video rectangle. Space above the copy preserves the cinematic
opening. The heading and buttons form two columns, followed by a full row of two
previews. Below 600px,
everything becomes one column with full-width default buttons, compact previews,
20px gutters and natural height. The feature strip retains its existing two-column
mobile layout. The scene stays light in either
theme and fades into the active application paper surface. Remaining homepage
sections, Google account controls, search, mobile navigation and footer are reused.

Navigation and playback controls stay available throughout the intro. Focusing
any hero control immediately reveals copy. Server-rendered copy is visible before
JavaScript; only an initialized intro temporarily hides decorative entrances.
Errors, blocked autoplay, early video completion and timeout reveal content without
stagger delays. Blocked playback offers Play Intro. Replay resets timing, footage
and wordmark; pause/resume is also available. Visibility changes pause playback,
and only previously playing footage resumes. Listeners/timers are cleaned up.

Reduced motion avoids autoplay, reveals content and seeks to the final frame once
video metadata is available. Normal playback does not loop and retains its final
frame. Sampling failures retain the scoped fallback colours. The current footage
has no separately supplied poster (`poster: null`); if video decoding or final-frame
seeking fails, the static scene background, real template previews and full content
remain usable. A dedicated peacock poster can be configured later. Replacing the
local URL with an external source requires that host to allow media access; canvas
sampling additionally requires CORS permission.

Payments and publishing remain unavailable, as stated in the existing Studio demo.
Editing, preview, authentication and drafts have no new upload or backend behavior.
Tests and production builds remain intentionally skipped. The alignment follow-up
uses the design-taste-frontend skill's headless browser screenshots against the
running development site; its generic layout checker may require the skill's
standalone markup and is not treated as proof of Next.js compatibility.

Alignment review: desktop 1440×900, tablet 768×1024 and mobile 390×844
screenshots were inspected. CSS compilation and diff whitespace checks passed.
The full-page skill gate reported `GATE: FAIL 74 (round 2 of 3)`, covering retained
homepage sections, copy and kit-specific expectations as well as hero findings.
The hero wordmark contrast and playback-control placement were corrected afterward;
the gate reused its earlier result for the development URL, so these final fixes
are not represented by a new gate pass. No waivers were added. Detailed review
results are preserved in `.taste-skill/hero-review/consistency-report.json`.
