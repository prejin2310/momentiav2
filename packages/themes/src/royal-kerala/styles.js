/** Injected only into the template engine's isolated invitation document. */
export const styles = String.raw`
html { scroll-behavior: smooth; scroll-padding-top: 76px; color-scheme: light; }
body { margin: 0; }
.rk, .rk * { box-sizing: border-box; }
.rk {
  min-height: 100svh; isolation: isolate; position: relative; overflow: clip;
  color: var(--rk-text); background: var(--rk-background); font-family: var(--rk-body);
  font-size: 19px; line-height: 1.65; -webkit-font-smoothing: antialiased;
}
.rk h1, .rk h2, .rk h3, .rk p, .rk figure, .rk dl, .rk dd { margin: 0; }
.rk h1, .rk h2, .rk h3 { font-family: var(--rk-display); font-weight: 400; line-height: 1.12; text-wrap: balance; overflow-wrap: anywhere; }
.rk p { white-space: pre-line; }
.rk img { display: block; width: 100%; height: 100%; object-fit: contain; }
.rk a { color: inherit; text-decoration: none; }
.rk button, .rk select { font: inherit; color: inherit; }
.rk button, .rk a, .rk select { -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
.rk button { cursor: pointer; }
.rk button:disabled { cursor: wait; }
.rk :focus-visible { outline: 2px solid var(--rk-accent); outline-offset: 5px; }
.rk main:focus { outline: none; }
.rk .raster-decoration { display: block; pointer-events: none; user-select: none; }
.rk .raster-decoration[data-parallax] { transform: translateY(var(--rk-parallax, 0px)); }
.rk .rk-palace-background { position: absolute; top: 0; left: 0; width: 100%; height: 1050px; z-index: -1; opacity: .13; }
.rk .rk-palace-background img { object-fit: cover; object-position: center 40%; }
.rk-sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.rk-skip { position: fixed; top: 8px; left: 8px; z-index: 100; padding: 12px 20px; background: var(--rk-background); transform: translateY(-200%); }
.rk-skip:focus { transform: none; }
.rk-wrap { width: min(100% - 40px, 1060px); margin-inline: auto; position: relative; }
.rk-reading { max-width: 720px; }
.rk-section { position: relative; padding-block: 84px; text-align: center; }
.rk-eyebrow, .rk-edition { font-size: 12px; letter-spacing: .16em; text-transform: uppercase; line-height: 1.8; }
.rk-eyebrow { color: var(--rk-accent); }
.rk-edition { letter-spacing: .28em; }
.rk-section-heading { margin-bottom: 36px; }
.rk-section-heading h2 { font-size: clamp(36px, 7vw, 62px); margin-top: 14px; white-space: pre-line; }
.rk-ornament { display: block; margin: 22px auto 0; color: var(--rk-accent); font-size: 17px; width: 128px; position: relative; }
.rk-ornament::before, .rk-ornament::after { content: ''; position: absolute; top: 50%; width: 42px; height: 1px; background: var(--rk-border); }
.rk-ornament::before { left: 0; } .rk-ornament::after { right: 0; }
.rk-prose { max-width: 590px; margin-inline: auto !important; font-size: clamp(20px, 3vw, 24px); line-height: 1.8; }
.rk-fine { font-size: 16px; line-height: 1.7; color: var(--rk-muted); }
.rk-greeting { font-family: var(--rk-malayalam); font-size: 16px; line-height: 1.9; color: var(--rk-accent); }
.rk-symbol { font-family: Georgia, serif; font-size: 30px; color: var(--rk-accent); }
.rk-names { display: flex; flex-direction: column; align-items: center; gap: 0; font-size: clamp(58px, 12vw, 90px); letter-spacing: -.025em; }
.rk-names span { max-width: 100%; }
.rk-names i { font-size: .42em; font-weight: 400; line-height: 1.3; color: var(--rk-accent); }
.rk-button { display: inline-flex; align-items: center; justify-content: center; gap: 14px; min-height: 48px; padding: 12px 25px; border: 1px solid var(--rk-accent); background: var(--rk-background); font-size: 17px; letter-spacing: .035em; transition: background var(--motion-fast), color var(--motion-fast); }
.rk-button:hover { background: var(--rk-text); color: var(--rk-background); }
.rk-text-button { display: inline-flex; align-items: center; min-height: 44px; padding: 8px 0; gap: 12px; border: 0; background: none; border-bottom: 1px solid var(--rk-border); font-size: 17px; }
.rk-text-button:hover { color: var(--rk-accent); border-color: currentColor; }

/* The actual timber leaves sit behind a separate photographic arch. */
.rk-opening { min-height: 100svh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 22px 12px calc(var(--rk-controls-height, 128px) + 28px); text-align: center; }
.rk-opening-header { display: grid; gap: 8px; margin-bottom: 22px; padding-inline: 16px; }
.rk-opening-header .rk-edition { font-size: 14px; }
.rk-opening-header .rk-eyebrow { font-size: 11px; }
.rk-doorway, .rk-hero-stage { position: relative; width: min(100%, 580px); aspect-ratio: 2 / 3; }
.rk-doorway { perspective: 1400px; display: grid; place-items: center; padding: 145px 0 90px; }
.rk-door-interior, .rk-doors { position: absolute; inset: 12% 12% 1.5%; overflow: hidden; border-radius: 43% 43% 0 0 / 24% 24% 0 0; }
.rk-door-interior .raster-decoration { width: 100%; height: 100%; }
.rk-door-interior img { object-fit: cover; }
.rk-doors { display: flex; perspective: 1200px; overflow: visible; clip-path: inset(0 round 43% 43% 0 0 / 24% 24% 0 0); }
.rk-door { position: relative; width: 50%; height: 100%; overflow: hidden; backface-visibility: hidden; transition: transform var(--motion-enter) var(--motion-ease), opacity var(--motion-enter); }
.rk-door img { position: absolute; width: 200%; max-width: none; height: 100%; object-fit: fill; }
.rk-door-left { transform-origin: left center; } .rk-door-right { transform-origin: right center; }
.rk-door-left img { left: 0; } .rk-door-right img { right: 0; }
.rk-opening[data-opening=true] .rk-door-left { transform: rotateY(-102deg); opacity: .4; }
.rk-opening[data-opening=true] .rk-door-right { transform: rotateY(102deg); opacity: .4; }
.rk-opening-copy { position: relative; min-width: 0; width: 60%; z-index: 3; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; color: #fff7df; pointer-events: none; text-shadow: 0 2px 8px #201006; transition: opacity var(--motion-standard); }
.rk-opening-copy .rk-greeting, .rk-opening-copy .rk-names i, .rk-opening-copy .rk-symbol { color: #fff0bc; }
.rk-opening-copy .rk-names { font-size: clamp(48px, 11vw, 80px); }
.rk-opening-copy > p:last-child { font-size: 16px; line-height: 1.5; max-width: 210px; }
.rk-opening[data-opening=true] .rk-opening-copy { opacity: 0; }
.rk-open-button { position: relative; margin-top: 24px; }
.rk-open-button:disabled { opacity: .7; }
.rk-palace-layers { position: absolute; inset: 0; pointer-events: none; z-index: 2; }
.rk .rk-wood-arch { position: absolute; inset: 0; }
.rk .rk-wood-arch img { object-fit: fill; }
.rk-lamp { position: absolute; width: 14%; aspect-ratio: 2 / 3; top: 12%; transform-origin: center top; animation: rk-lamp-sway 6s ease-in-out infinite alternate; }
.rk-lamp > .raster-decoration:first-child { height: 100%; }
.rk-lamp-left { left: 13%; } .rk-lamp-right { right: 13%; animation-delay: -3s; }
.rk .rk-flame { position: absolute; width: 9%; height: 12%; top: 74%; transform-origin: center bottom; animation: rk-flame 1.8s ease-in-out infinite alternate; }
.rk-flame-left { left: 22%; } .rk-flame-right { right: 22%; animation-delay: -.8s; }
.rk .rk-pot { position: absolute; width: 26%; height: 23%; bottom: -3%; }
.rk-pot-left { left: -3%; } .rk-pot-right { right: -3%; }
.rk-introduction { display: flex; flex-direction: column; align-items: center; padding: 28px 16px 60px; min-height: calc(100svh - 60px); text-align: center; }
.rk-hero-stage { margin-block: 12px 22px; min-height: 620px; display: grid; place-items: center; padding: 160px 0 95px; }
.rk-hero-copy { position: relative; min-width: 0; width: 58%; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 12px; }
.rk-hero-copy .rk-names { font-size: clamp(48px, 12vw, 80px); }
.rk-hero-copy .rk-eyebrow { max-width: 180px; font-size: 11px; }
.rk-hero-invitation { font-size: 17px; line-height: 1.5; }
.rk-hero-date { border-block: 1px solid var(--rk-border); padding-block: 10px; font-size: 18px; }
.rk-scroll-link { display: inline-flex; flex-direction: column; align-items: center; padding: 12px; font-size: 15px; gap: 4px; }
.rk-scroll-link:hover { color: var(--rk-accent); }
.rk-nav { display: flex; position: relative; z-index: 4; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px 18px; min-height: 64px; padding: 8px 16px; border-bottom: 1px solid var(--rk-border); background: var(--rk-background); }
.rk-nav a { display: inline-flex; align-items: center; min-height: 44px; font-size: 15px; }
.rk-nav a:hover { color: var(--rk-accent); text-decoration: underline; text-underline-offset: 6px; }

.rk-portrait-pair { display: grid; grid-template-columns: 1fr; gap: 52px; max-width: 780px; margin-inline: auto; }
.rk-portrait-pair figure { width: min(100%, 320px); margin-inline: auto; }
.rk-portrait-frame { aspect-ratio: 3 / 4; padding: 7px; border: 1px solid var(--rk-border); border-radius: 48% 48% 0 0 / 35% 35% 0 0; }
.rk-portrait-frame .ev-photo { object-fit: cover; border-radius: inherit; }
.rk-portrait-pair figcaption { padding-top: 24px; }
.rk-portrait-pair h3 { font-size: 34px; margin-block: 8px 10px; }
.rk-person-home { font-size: 17px; }
.rk-formal { border-block: 1px solid var(--rk-border); }
.rk-formal .rk-section-heading { margin-top: 24px; }
.rk-formal .rk-names { margin: 36px auto; font-size: clamp(48px, 9vw, 72px); }
.rk-family-label { margin-bottom: 28px !important; }
.rk-families { display: grid; gap: 30px; }
.rk-families h3 { font-size: 30px; margin-bottom: 8px; }
.rk-families p:not(.rk-fine) { font-size: 21px; margin-block: 6px; }
.rk-formal-request { margin-top: 40px !important; font-size: 25px; font-style: italic; }
.rk .rk-lotus-divider { width: 150px; height: 110px; margin: 34px auto -18px; }
.rk-date-inscription { border-block: 3px double var(--rk-border); padding-block: 30px 34px; }
.rk-date-weekday { font-size: 24px; font-style: italic; margin-bottom: 10px !important; }
.rk-date-inscription time { display: block; font-family: var(--rk-display); font-size: clamp(38px, 8vw, 60px); line-height: 1.2; }
.rk-date-inscription h3 { font-size: 28px; margin-top: 26px; }
.rk-muhurtham { font-size: clamp(22px, 5vw, 30px); margin-block: 10px !important; }
.rk-countdown { margin-top: 42px; }
.rk-countdown h3 { font-size: 25px; }
.rk-countdown dl { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top: 24px; }
.rk-countdown dl > div { display: flex; flex-direction: column-reverse; padding-inline: 4px; }
.rk-countdown dl > div + div { border-left: 1px solid var(--rk-border); }
.rk-countdown dd { font-family: var(--rk-display); font-size: clamp(38px, 8vw, 62px); line-height: 1.25; font-variant-numeric: tabular-nums; }
.rk-countdown dt { font-size: 13px; overflow-wrap: anywhere; }
.rk-venue { border-top: 1px solid var(--rk-border); }
.rk-venue-layout { display: grid; gap: 40px; align-items: center; }
.rk-venue-image { position: relative; width: min(100%, 380px); margin-inline: auto; aspect-ratio: 4 / 5; }
.rk-venue-image > .ev-photo { object-fit: cover; border-radius: 48% 48% 0 0 / 35% 35% 0 0; padding: 7px; border: 1px solid var(--rk-border); }
.rk .rk-venue-lotus { position: absolute; width: 42%; height: 30%; bottom: -5%; right: -3%; }
.rk-venue-copy h3 { font-size: 40px; }
.rk-venue-copy address { font-style: normal; font-size: 21px; margin-top: 12px; }
.rk-venue-copy .rk-prose { margin-top: 22px !important; font-size: 22px; }
.rk-venue-copy .rk-button { margin-block: 28px; }
.rk-venue-copy .rk-fine { max-width: 390px; margin-inline: auto; }
.rk-schedule { list-style: none; padding: 0; margin: 0 0 28px; text-align: left; }
.rk-schedule li { position: relative; padding: 28px 0 28px 24px; border-left: 1px solid var(--rk-border); }
.rk-schedule li::before { content: ''; position: absolute; left: -4px; top: 38px; width: 7px; height: 7px; background: var(--rk-accent); transform: rotate(45deg); }
.rk-event-time { font-size: 15px; color: var(--rk-accent); margin-bottom: 10px !important; }
.rk-schedule h3 { font-size: 31px; margin-bottom: 10px; }
.rk-schedule li > div > p { font-size: 20px; }
.rk-gallery { border-block: 1px solid var(--rk-border); }
.rk-gallery-grid { display: grid; gap: 24px; grid-template-columns: 1fr; }
.rk-gallery-photo { display: block; border: 1px solid var(--rk-border); padding: 7px; background: transparent; position: relative; overflow: hidden; aspect-ratio: 4 / 5; }
.rk-gallery-photo .ev-photo { object-fit: cover; transition: transform var(--motion-standard) var(--motion-ease); }
.rk-gallery-photo > span { position: absolute; bottom: 18px; right: 18px; width: 44px; height: 44px; display: grid; place-items: center; background: var(--rk-background); color: var(--rk-text); font-size: 27px; }
.rk[data-gallery-motion=true] .rk-gallery-photo:hover .ev-photo { transform: scale(1.025); }
.rk[data-gallery-motion=false] .rk-gallery [data-reveal] { transition: none; opacity: 1; transform: none; }
.rk-gallery-dialog { color: var(--rk-text); background: var(--rk-background); border: 1px solid var(--rk-border); padding: 20px; width: min(900px, calc(100vw - 24px)); max-height: 92svh; }
.rk-gallery-dialog::backdrop { background: #21170fce; }
.rk-gallery-dialog .momentia-modal-header { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding-bottom: 16px; }
.rk-gallery-dialog h2 { font-size: 28px; }
.rk-gallery-dialog .icon-button { display: grid; place-items: center; width: 44px; height: 44px; flex-shrink: 0; border: 1px solid var(--rk-border); background: transparent; }
.rk-gallery-dialog .ev-photo { height: auto; max-height: 72svh; width: 100%; object-fit: contain; }
.rk .rk-closing-lotus { width: 180px; height: 140px; margin: 0 auto 30px; }
.rk-closing { padding-bottom: 200px; }
.rk-signoff { margin-top: 40px !important; }
.rk .rk-signature { font-size: 48px; flex-direction: row; flex-wrap: wrap; justify-content: center; gap: 16px; margin-top: 14px; }
.rk .rk-signature i { flex: 0 0 auto; }
.rk-closing .rk-text-button { margin-top: 36px; }
.rk-credit { font-size: 13px; margin-top: 64px !important; letter-spacing: .06em; }

/* One measured stack prevents audio, motion and demo options from covering each other. */
.rk-controls { position: fixed; z-index: 20; bottom: max(12px, env(safe-area-inset-bottom)); left: 50%; transform: translateX(-50%); width: min(440px, calc(100% - 24px)); display: flex; flex-direction: column; gap: 8px; max-height: calc(100svh - 24px - env(safe-area-inset-bottom)); overflow-y: auto; pointer-events: none; }
.rk-controls > * { pointer-events: auto; }
.rk-controls:empty { display: none; }
.rk-utility { position: relative; display: flex; flex-wrap: wrap; justify-content: center; align-items: start; gap: 8px; width: 100%; }
.rk-utility:empty { display: none; }
.rk main { padding-bottom: calc(var(--rk-controls-height, 128px) + 28px); }
.rk-audio button, .rk-motion-button { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 44px; padding: 8px 16px; border: 1px solid var(--rk-border); background: var(--rk-background); font-size: 14px; }
.rk-audio button:hover, .rk-motion-button:hover { border-color: var(--rk-accent); }
.rk-audio p { max-width: 280px; font-size: 14px; padding: 10px; background: var(--rk-background); }
.rk-demo { width: 100%; background: var(--rk-background); border: 1px solid var(--rk-border); box-shadow: 0 4px 24px #34200d16; }
.rk-demo-toggle { display: flex; align-items: center; gap: 12px; justify-content: space-between; width: 100%; min-height: 52px; padding: 10px 14px; background: transparent; border: 0; text-align: left; }
.rk-demo-toggle > span:first-child { font-family: var(--rk-display); font-size: 22px; white-space: nowrap; }
.rk-demo-toggle > span:nth-child(2) { font-size: 13px; line-height: 1.35; }
.rk-demo-options { padding: 12px 16px 18px; max-height: min(60svh, 470px); overflow-y: auto; border-top: 1px solid var(--rk-border); }
.rk-demo-options fieldset { border: 0; margin: 0; padding: 0 0 14px; }
.rk-demo-options legend { font-size: 15px; margin-bottom: 10px; }
.rk-swatches { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.rk-swatches button { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 7px; background: none; border: 1px solid transparent; font-size: 12px; text-align: left; }
.rk-swatches button[aria-pressed=true] { border-color: var(--rk-accent); }
.rk-swatches button > span:first-child { width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0; }
.rk-swatches button > span:last-child { margin-left: auto; }
.rk-demo-options label { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 10px; font-size: 15px; }
.rk-demo-options select { max-width: 100%; min-height: 44px; min-width: 155px; padding: 6px 10px; border: 1px solid var(--rk-border); border-radius: 0; background: var(--rk-background); }
.rk-petals { pointer-events: none; position: fixed; z-index: 6; inset: 0; overflow: hidden; }
.rk-petals .raster-decoration { position: absolute; top: -10%; left: var(--petal-x); width: var(--petal-size); height: calc(var(--petal-size) * 1.5); opacity: 0; animation: rk-petal-fall var(--petal-duration) linear infinite; animation-delay: var(--petal-delay); }
[data-reveal][data-visible=false] { opacity: 0; transform: translateY(16px); }
.rk [data-reveal] { transition: opacity var(--motion-standard) var(--motion-ease), transform var(--motion-standard) var(--motion-ease); transition-delay: var(--rk-stagger, 0ms); }
@keyframes rk-lamp-sway { from { transform: rotate(-1.8deg); } to { transform: rotate(1.8deg); } }
@keyframes rk-flame { 0% { opacity: .75; transform: scale(.94, .94) rotate(-2deg); } 55% { opacity: 1; transform: scale(1.03, 1.07) rotate(2deg); } 100% { opacity: .88; transform: scale(.97, 1.02); } }
@keyframes rk-petal-fall { 0% { opacity: 0; transform: translate3d(0, -5svh, 0) rotate(0); } 12% { opacity: .65; } 85% { opacity: .5; } 100% { opacity: 0; transform: translate3d(32px, 120svh, 0) rotate(240deg); } }
.rk[data-lamps=false] .rk-lamp, .rk[data-flames=false] .rk-flame { animation: none; }

/* Malayalam has its own measured line-height and name scale, without Latin tracking. */
.rk[data-language=ml] { font-family: var(--rk-malayalam); font-size: 17px; line-height: 1.95; }
.rk[data-language=ml] h1, .rk[data-language=ml] h2, .rk[data-language=ml] h3 { font-family: var(--rk-malayalam); line-height: 1.65; letter-spacing: 0; }
.rk[data-language=ml] .rk-eyebrow, .rk[data-language=ml] .rk-edition { letter-spacing: 0; text-transform: none; }
.rk[data-language=ml] .rk-names { font-size: clamp(34px, 8vw, 53px); gap: 5px; }
.rk[data-language=ml] .rk-signature { font-size: clamp(28px, 6vw, 42px); gap: 14px; }
.rk[data-language=ml] .rk-names i { font-family: Georgia, serif; }
.rk[data-language=ml] .rk-section-heading h2 { font-size: clamp(28px, 5.5vw, 42px); }
.rk[data-language=ml] .rk-hero-copy { gap: 13px; }
.rk[data-language=ml] .rk-hero-invitation, .rk[data-language=ml] .rk-opening-copy > p:last-child { font-size: 14px; line-height: 1.8; }
.rk[data-language=ml] .rk-hero-date { font-size: 14px; }
.rk[data-language=ml] .rk-prose { font-size: 18px; }
.rk[data-language=ml] .rk-portrait-pair h3, .rk[data-language=ml] .rk-families h3, .rk[data-language=ml] .rk-schedule h3 { font-size: 25px; }
.rk[data-language=ml] .rk-venue-copy h3 { font-size: 30px; }
.rk[data-language=ml] .rk-families p:not(.rk-fine), .rk[data-language=ml] .rk-formal-request { font-size: 18px; }
.rk[data-language=ml] .rk-date-inscription time { font-family: var(--rk-malayalam); font-size: 28px; line-height: 1.8; }
.rk[data-language=ml] .rk-countdown h3 { font-size: 20px; }
.rk[data-language=ml] .rk-countdown dt { font-size: 11px; }
.rk[data-language=ml] .rk-nav { gap: 4px 14px; }
.rk[data-language=ml] .rk-nav a { font-size: 13px; }
.rk[data-language=ml] .rk-demo-toggle > span:first-child { font-family: var(--rk-malayalam); font-size: 16px; }

@media (min-width: 640px) {
  .rk-wrap { width: min(100% - 80px, 1060px); }
  .rk-section { padding-block: 112px; }
  .rk-opening-header { margin-bottom: 28px; }
  .rk-doorway { width: min(580px, 60svh); min-width: 380px; }
  .rk-portrait-pair { grid-template-columns: 1fr 1fr; gap: 64px; }
  .rk-families { grid-template-columns: 1fr 1fr; gap: 34px; }
  .rk-families > div + div { border-left: 1px solid var(--rk-border); padding-left: 34px; }
  .rk-venue-layout { grid-template-columns: 1fr 1fr; gap: 64px; }
  .rk-venue-copy { text-align: left; }
  .rk-venue-copy .rk-fine { margin-left: 0; }
  .rk-schedule li { display: grid; grid-template-columns: 140px 1fr; gap: 28px; padding-left: 30px; }
  .rk-schedule li + li { margin-top: 8px; }
  .rk-gallery-grid { grid-template-columns: 1.15fr 1fr; align-items: center; gap: 40px; }
  .rk-gallery-photo:nth-child(even) { aspect-ratio: 4 / 5; }
  .rk-gallery-photo:nth-child(odd) { aspect-ratio: 3 / 4; }
  .rk-closing { padding-bottom: 190px; }
}
@media (max-width: 359px) {
  .rk-wrap { width: calc(100% - 32px); }
  .rk-opening { padding-inline: 6px; }
  .rk-opening-copy { gap: 12px; }
  .rk-opening-copy .rk-names { font-size: 44px; }
  .rk-hero-copy { gap: 12px; }
  .rk-hero-copy .rk-names { font-size: 48px; }
  .rk-hero-invitation { font-size: 16px; }
  .rk-hero-date { font-size: 16px; }
  .rk-hero-copy .rk-eyebrow { font-size: 10px; }
  .rk[data-language=ml] .rk-hero-copy .rk-names, .rk[data-language=ml] .rk-opening-copy .rk-names { font-size: 30px; }
  .rk[data-language=ml] .rk-hero-copy { gap: 7px; }
  .rk[data-language=ml] .rk-greeting { font-size: 13px; }
  .rk[data-language=ml] .rk-hero-invitation { font-size: 12px; }
}
.rk[data-motion=off] *, .rk[data-motion=off] *::before, .rk[data-motion=off] *::after { animation: none !important; transition: none !important; }
.rk[data-motion=off] [data-reveal], .rk[data-motion=off] [data-parallax] { opacity: 1 !important; transform: none !important; }
.rk[data-motion=off] .rk-petals { display: none; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .rk *, .rk *::before, .rk *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
  .rk [data-reveal], .rk [data-parallax] { opacity: 1 !important; transform: none !important; }
  .rk .rk-petals { display: none; }
}
@media print {
  .rk-controls, .rk-nav, .rk-petals, .rk-scroll-link, .rk-text-button { display: none !important; }
  .rk main { padding-bottom: 0; }
  .rk [data-reveal] { opacity: 1 !important; transform: none !important; }
  .rk-section { break-inside: avoid; padding-block: 40px; }
}
`;
