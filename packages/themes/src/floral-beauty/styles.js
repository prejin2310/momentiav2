/** Template-owned, isolated styles. Decorative silhouettes are raster masks/images. */
export const styles = String.raw`
html { scroll-behavior: smooth; scroll-padding-top: 76px; }
body { margin: 0; }
.fb, .fb * { box-sizing: border-box; }
.fb {
  --fb-gutter: clamp(22px, 5vw, 72px);
  position: relative; isolation: isolate; overflow: clip; min-height: 100svh;
  color-scheme: light; color: var(--fb-paper-text); background: var(--fb-background);
  font-family: var(--fb-body); font-size: 15px; line-height: 1.8;
  -webkit-font-smoothing: antialiased;
  transition: color var(--motion-standard), background-color var(--motion-standard);
}
.fb h1, .fb h2, .fb h3, .fb p, .fb dl, .fb dd, .fb ol, .fb figure { margin: 0; }
.fb h1, .fb h2, .fb h3 { font-family: var(--fb-display); font-weight: 400; line-height: 1.12; text-wrap: balance; }
.fb h1, .fb h2 { font-size: clamp(38px, 5vw, 62px); letter-spacing: -.025em; }
.fb h3 { font-size: clamp(28px, 3.3vw, 40px); }
.fb a { color: inherit; text-decoration: none; }
.fb button { font: inherit; cursor: pointer; }
.fb button:disabled { cursor: wait; }
.fb button, .fb a { -webkit-tap-highlight-color: transparent; }
.fb :focus-visible { outline: 2px solid var(--fb-arch); outline-offset: 5px; }
.fb .fb-letter :focus-visible { outline-color: var(--fb-text); }
.fb [tabindex="-1"]:focus { outline: none; }
.fb img { display: block; max-width: 100%; }
.fb ::selection { color: var(--fb-background); background: var(--fb-arch); }
.fb-sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.fb-skip { position: fixed; z-index: 100; top: 12px; left: 12px; padding: 12px 20px; background: var(--fb-background); transform: translateY(-160%); }
.fb-skip:focus { transform: none; }
.fb-paper { position: absolute; z-index: -1; inset: 0; background-image: var(--fb-asset-paper); background-repeat: repeat; background-size: 580px auto; opacity: var(--fb-paper-opacity); pointer-events: none; }
.fb-section { position: relative; padding: clamp(72px, 9vw, 132px) 0; }
.fb-wrap { position: relative; width: min(980px, calc(100% - var(--fb-gutter) * 2)); margin-inline: auto; }
.fb-heading { text-align: center; max-width: 680px; margin: 0 auto 56px; }
.fb-heading h1, .fb-heading h2 { margin-top: 16px; color: var(--fb-arch); transition: color var(--motion-standard); }
.fb-description { color: var(--fb-muted); max-width: 48ch; margin: 24px auto 0 !important; }
.fb-eyebrow { font-family: var(--fb-body); font-size: 11px; font-weight: 500; letter-spacing: .17em; text-transform: uppercase; line-height: 1.7; }
.fb-fine { font-size: 12px; color: var(--fb-muted); }
.fb-ornamental-divider { display: block; width: min(360px, 100%); height: 24px; object-fit: contain; margin: 28px auto; }
.fb[data-borders=false] .fb-ornamental-divider { visibility: hidden; }
.fb[data-borders=false] .raster-arch-edge { background: var(--fb-arch); }
.fb .fb-button { display: inline-flex; justify-content: center; align-items: center; gap: 24px; min-height: 50px; padding: 13px 24px; background: transparent; color: var(--fb-arch); border: 1px solid var(--fb-arch); border-radius: 0; font-family: var(--fb-body); font-size: 12px; line-height: 1.5; letter-spacing: .035em; transition: transform var(--motion-fast) var(--motion-ease), background-color var(--motion-standard), color var(--motion-standard), border-color var(--motion-standard); }
.fb .fb-button:active { transform: translateY(1px) scale(.985); }
.fb .fb-button-letter { color: var(--fb-text); border-color: var(--fb-accent); }
.fb .fb-button-letter:disabled { opacity: .65; }
.fb .fb-button span { font-size: 19px; line-height: 1; }
.fb .raster-decoration { display: block; pointer-events: none; }
.fb .raster-decoration img { width: 100%; height: 100%; object-fit: contain; }
.fb .raster-decoration[data-parallax] { transform: translateY(var(--fb-parallax, 0px)); }
.fb-sheet { position: relative; width: min(800px, calc(100% - 48px)); margin: 0 auto; isolation: isolate; }
.fb .raster-arch { position: relative; }
.fb .raster-arch-edge, .fb .raster-arch-colour { position: absolute; inset: 0; -webkit-mask-image: var(--fb-asset-archMask); mask-image: var(--fb-asset-archMask); mask-mode: alpha; -webkit-mask-size: 100% 100%; mask-size: 100% 100%; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; pointer-events: none; transition: background-color var(--motion-standard); }
.fb .raster-arch-edge { background: var(--fb-border); }
.fb .raster-arch-colour { inset: 5px 4px 0; background: var(--fb-arch); }
.fb .raster-arch-content { position: relative; color: var(--fb-text); text-align: center; }
.fb-letter-body { position: relative; z-index: 2; padding: clamp(205px, 26vw, 265px) 112px 160px; }
.fb-letter .fb-eyebrow { color: var(--fb-accent); }
.fb-letter .fb-ornamental-divider { width: min(390px, 100%); }
.fb-mandala { position: absolute; z-index: 0; width: 88%; left: 6%; top: 28%; opacity: var(--fb-mandala-opacity); }
.fb-corner { position: absolute; z-index: 4; width: clamp(160px, 27vw, 280px); height: auto; top: -26px; opacity: var(--fb-floral-opacity); }
.fb-corner-left { left: -56px; }
.fb-corner-right { right: -56px; transform: scaleX(-1); }
.fb-garland { position: absolute; z-index: 3; width: 52px; height: 350px; top: 24px; }
.fb-garland-left { left: 68px; }
.fb-garland-right { right: 68px; }
.fb[data-motion=on][data-garlands=true] .fb-garland img { transform-origin: 50% 0; animation: fb-garland-sway 8s ease-in-out infinite alternate; }
.fb[data-motion=on][data-garlands=true] .fb-garland-right img { animation-delay: -4s; }
.fb-lotus { position: absolute; z-index: 4; width: clamp(165px, 29vw, 300px); height: auto; bottom: -16px; opacity: var(--fb-floral-opacity); }
.fb-lotus-left { left: -96px; }
.fb-lotus-right { right: -96px; }
.fb-lotus-right img { transform: scaleX(-1); }
.fb[data-motion=on][data-flowers=true] .fb-lotus-left img { transform-origin: 50% 100%; animation: fb-flower-sway 7s ease-in-out infinite alternate; }
.fb[data-motion=on][data-flowers=true] .fb-lotus-right img { transform-origin: 50% 100%; animation: fb-flower-sway-right 8.5s ease-in-out infinite alternate; animation-delay: -3s; }
.fb-sheet-lamp { position: absolute; width: 90px; height: 260px; z-index: 5; bottom: 26px; }
.fb-sheet-lamp-left { left: -58px; }
.fb-sheet-lamp-right { right: -58px; }
.fb-opening { position: relative; padding: 100px 0 210px; min-height: 100svh; transition: transform var(--motion-enter) var(--motion-ease), opacity var(--motion-enter) var(--motion-ease); }
.fb-opening[data-opening=true] { transform: translateY(-26px) scale(1.02); opacity: 0; pointer-events: none; }
.fb-topline { position: absolute; left: var(--fb-gutter); right: var(--fb-gutter); top: 26px; display: flex; justify-content: space-between; gap: 20px; font-size: 10px; letter-spacing: .13em; text-transform: uppercase; color: var(--fb-muted); }
.fb-opening-sheet .fb-letter-body { min-height: 1100px; }
.fb-blessing { font-family: var(--fb-malayalam); font-size: 20px; color: var(--fb-accent); line-height: 1.6; margin-bottom: 24px !important; }
.fb-opening-invitation { white-space: pre-line; max-width: 31ch; margin-inline: auto !important; font-size: 15px; line-height: 1.7; color: var(--fb-text); }
.fb-opening-eyebrow { max-width: 26ch; margin: 0 auto 18px !important; }
.fb .fb-couple-names { font-family: var(--fb-script); font-size: clamp(66px, 9vw, 108px); font-weight: 400; line-height: 1.15; letter-spacing: 0; margin: 30px auto 28px; color: var(--fb-accent); overflow-wrap: anywhere; }
.fb-name-line { display: block; }
.fb-name-line > span { display: block; }
.fb-name-line i { display: block; font-family: var(--fb-display); font-style: italic; font-size: .49em; line-height: 1.2; margin-block: 4px; }
.fb[data-motion=on] .fb-name-line { animation: fb-text-enter var(--motion-enter) var(--motion-ease) both; animation-delay: var(--fb-delay, 0ms); }
.fb-date-block { text-align: center; color: var(--fb-accent); font-family: var(--fb-display); }
.fb-date-month { display: block; font-size: 32px; letter-spacing: .08em; text-transform: uppercase; }
.fb-date-block > div { display: grid; grid-template-columns: 1fr .7fr 1fr; align-items: center; gap: 12px; }
.fb-date-block > div > span { font-size: 18px; line-height: 1.45; border-block: 1px solid var(--fb-border); padding-block: 10px; }
.fb-date-block strong { font-weight: 400; font-size: 84px; line-height: 1.15; }
.fb-date-year { display: block; font-size: 24px; letter-spacing: .14em; }
.fb-opening-location { color: var(--fb-accent); font-family: var(--fb-display); font-size: 24px; line-height: 1.5; margin: 28px auto !important; }
.fb-opening-location span { font-size: 21px; }
.fb-letter-note { color: var(--fb-text); font-family: var(--fb-display); font-style: italic; font-size: 19px; line-height: 1.6; margin-top: 24px !important; white-space: pre-line; }
.fb-opening-note { text-align: center; font-family: var(--fb-display); font-style: italic; color: var(--fb-muted); font-size: 21px; margin: 40px var(--fb-gutter) 0 !important; }
.fb-nav { position: sticky; top: 0; z-index: 30; display: flex; justify-content: space-between; align-items: center; height: 72px; padding-inline: var(--fb-gutter); border-bottom: 1px solid var(--fb-border); background: var(--fb-background); transition: background-color var(--motion-standard), border-color var(--motion-standard); }
.fb-nav > span { font-family: var(--fb-display); color: var(--fb-arch); font-size: 28px; }
.fb-nav > div { display: flex; gap: 32px; }
.fb-nav a { font-size: 12px; min-height: 44px; display: inline-flex; align-items: center; }
.fb-nav a:hover { text-decoration: underline; text-underline-offset: 5px; }
.fb-introduction { padding-block: 100px 144px; }
.fb-people { display: grid; grid-template-columns: 1fr 1fr; gap: 56px; text-align: center; padding-top: 16px; }
.fb-person + .fb-person { border-left: 1px solid var(--fb-border); padding-left: 40px; }
.fb-person-role { font-size: 11px; text-transform: uppercase; letter-spacing: .16em; color: var(--fb-muted); }
.fb-person h3 { font-family: var(--fb-script); font-size: clamp(44px, 5vw, 68px); margin-block: 18px 24px; color: var(--fb-arch); letter-spacing: 0; line-height: 1.25; }
.fb-person-family-label { font-size: 12px; color: var(--fb-muted); margin-bottom: 10px !important; }
.fb-person p:not(.fb-person-family-label) { font-family: var(--fb-display); font-size: 22px; line-height: 1.5; }
.fb-person .fb-person-home { font-size: 18px !important; font-style: italic; color: var(--fb-muted); margin-top: 6px; }
.fb-introduction .fb-ornamental-divider { margin-block: 48px 24px; }
.fb-couple-description { text-align: center; max-width: 38ch; color: var(--fb-muted); margin-inline: auto !important; }
.fb-intro-lotus { position: absolute; bottom: -100px; right: -80px; width: 150px; opacity: .65; }
.fb-formal-section { padding-top: 40px; }
.fb-formal-sheet .fb-letter-body { padding-top: 250px; padding-bottom: 190px; }
.fb-formal-heading { color: var(--fb-accent); font-size: clamp(34px, 4.2vw, 54px) !important; margin-top: 18px !important; }
.fb-formal-introduction { max-width: 37ch; font-family: var(--fb-display); font-size: 23px; line-height: 1.6; margin-inline: auto !important; }
.fb-formal-sheet .fb-couple-names { font-size: 80px; margin-block: 34px; }
.fb-family-heading { font-size: 12px; letter-spacing: .04em; margin: 32px 0 22px !important; }
.fb-letter-families { display: grid; gap: 22px; }
.fb-letter-families p { font-family: var(--fb-display); font-size: 24px; line-height: 1.4; color: var(--fb-accent); }
.fb-letter-families span { font-size: 12px; }
.fb-formal-request { font-family: var(--fb-display); font-size: 28px; line-height: 1.4; white-space: pre-line; }
.fb-wedding-day { background: color-mix(in srgb, var(--fb-background) 93%, var(--fb-arch)); border-block: 1px solid var(--fb-border); transition: background-color var(--motion-standard); }
.fb-date-paper { width: min(580px, 100%); margin-inline: auto; text-align: center; border: 1px solid var(--fb-border); background: var(--fb-background); position: relative; padding: 48px 64px; outline: 1px solid var(--fb-border); outline-offset: 8px; }
.fb-date-paper .fb-date-block { color: var(--fb-arch); }
.fb-date-paper .fb-date-block > div span { border-color: var(--fb-border); }
.fb-date-paper .fb-date-month { font-size: 36px; }
.fb-date-paper .fb-date-block strong { font-size: 116px; }
.fb-date-paper .fb-date-block > div > span { font-size: 20px; }
.fb-muhurtham-label { text-transform: uppercase; font-size: 11px; letter-spacing: .18em; color: var(--fb-muted); }
.fb-muhurtham-time { font-family: var(--fb-display); font-size: 36px; color: var(--fb-arch); margin-top: 8px !important; }
.fb-date-garland { position: absolute; width: 54px; height: 260px; right: -28px; top: -45px; }
.fb-countdown { text-align: center; margin-top: 72px; }
.fb-countdown h3 { font-size: 34px; color: var(--fb-arch); }
.fb-countdown dl { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; width: min(520px, 100%); margin: 32px auto 0; }
.fb-countdown dl > div { display: flex; flex-direction: column-reverse; align-items: center; border-right: 1px solid var(--fb-border); }
.fb-countdown dl > div:last-child { border: 0; }
.fb-countdown dt { font-size: 10px; letter-spacing: .09em; text-transform: uppercase; color: var(--fb-muted); }
.fb-countdown dd { font-family: var(--fb-display); font-size: 64px; font-variant-numeric: tabular-nums; line-height: 1.2; color: var(--fb-arch); }
.fb-venue-composition { display: grid; grid-template-columns: 130px minmax(0, 1fr) 130px; align-items: center; gap: 48px; }
.fb-venue-composition[data-lamps=false] { grid-template-columns: minmax(0, 1fr); max-width: 620px; margin-inline: auto; }
.fb-venue-copy { text-align: center; }
.fb-venue-copy h3 { font-size: 44px; color: var(--fb-arch); }
.fb-address { color: var(--fb-muted); font-size: 13px; margin-top: 16px !important; }
.fb-venue-copy > p:not(.fb-address):not(.fb-fine) { font-family: var(--fb-display); font-size: 24px; line-height: 1.6; }
.fb-venue-copy .fb-fine { margin-top: 24px; }
.fb-venue-copy .fb-button { margin-top: 32px; }
.fb-venue-lamp { height: 370px; }
.fb-events { background: color-mix(in srgb, var(--fb-background) 94%, var(--fb-arch)); transition: background-color var(--motion-standard); }
.fb-events-list { list-style: none; padding: 0; width: min(720px, 100%); margin-inline: auto !important; }
.fb-events-list li { display: grid; grid-template-columns: 100px 1fr; gap: 40px; align-items: center; padding-block: 36px; border-bottom: 1px solid var(--fb-border); }
.fb-events-list li:first-child { padding-top: 0; }
.fb-event-image { height: 130px; }
.fb-event-time { color: var(--fb-arch); font-size: 12px; letter-spacing: .12em; }
.fb-events-list h3 { font-size: 36px; color: var(--fb-arch); margin-top: 10px; }
.fb-events-list p { max-width: 42ch; color: var(--fb-muted); margin-top: 16px; }
.fb-events-footer { text-align: center; margin-top: 32px !important; }
.fb-gallery-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
.fb-gallery-image { position: relative; width: 100%; height: 540px; border: 1px solid var(--fb-border); background: var(--fb-background); padding: 10px; overflow: hidden; }
.fb-gallery-image:nth-child(even) { height: 440px; align-self: center; }
.fb-photo { width: 100%; height: 100%; object-fit: cover; display: block; }
.fb-gallery-image .fb-photo { transition: transform 700ms var(--motion-ease); }
.fb-gallery-image > span { position: absolute; right: 22px; bottom: 22px; width: 44px; height: 44px; display: grid; place-items: center; background: var(--fb-background); color: var(--fb-arch); font-size: 25px; }
.fb-gallery-dialog { color: var(--fb-paper-text); background: var(--fb-background); border: 1px solid var(--fb-border); padding: 24px; width: 1000px; max-width: calc(100vw - 32px); max-height: calc(100svh - 32px); margin: auto; }
.fb-gallery-dialog::backdrop { background: color-mix(in srgb, var(--fb-paper-text) 85%, transparent); }
.fb-gallery-dialog .momentia-modal-header { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 20px; }
.fb-gallery-dialog h2 { font-size: 32px; color: var(--fb-arch); }
.fb-gallery-dialog .icon-button { display: grid; place-items: center; width: 44px; height: 44px; flex-shrink: 0; padding: 8px; border: 1px solid var(--fb-border); color: var(--fb-arch); background: transparent; }
.fb-gallery-dialog .fb-photo { height: auto; max-height: calc(100svh - 160px); object-fit: contain; }
.fb-closing { padding-top: 40px; }
.fb-closing .fb-letter-body { padding-block: 245px 180px; }
.fb-closing h2 { white-space: pre-line; color: var(--fb-accent); font-size: clamp(40px, 5vw, 64px); margin-top: 20px; }
.fb-closing-message { font-family: var(--fb-display); font-size: 25px; line-height: 1.6; white-space: pre-line; }
.fb-signature { font-family: var(--fb-script); font-size: clamp(40px, 6vw, 68px); color: var(--fb-accent); line-height: 1.4; margin-top: 20px !important; }
.fb-closing .fb-button { margin-top: 28px; }
.fb-footer { text-align: center; padding: 32px 24px 230px; color: var(--fb-muted); font-size: 11px; }
.fb-footer a { display: inline-flex; align-items: center; min-height: 44px; text-decoration: underline; text-underline-offset: 4px; }
.fb-petals { position: fixed; inset: 0; z-index: 10; pointer-events: none; overflow: hidden; }
.fb-petals img { position: absolute; top: -60px; left: var(--petal-left); width: var(--petal-size); height: calc(var(--petal-size) * 1.7); object-fit: contain; opacity: 0; }
.fb[data-motion=on] .fb-petals img { animation: fb-petal-fall var(--petal-duration) linear infinite; animation-delay: var(--petal-delay); }
.fb-palette-tray { position: fixed; z-index: 60; right: max(24px, env(safe-area-inset-right)); bottom: max(20px, env(safe-area-inset-bottom)); width: 320px; padding: 14px 16px 12px; background: var(--fb-background); border: 1px solid var(--fb-border); box-shadow: 0 4px 24px color-mix(in srgb, var(--fb-paper-text) 10%, transparent); color: var(--fb-paper-text); transition: background-color var(--motion-standard), border-color var(--motion-standard); }
.fb-palette-heading { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.fb-palette-heading > span { font-size: 10px; text-transform: uppercase; letter-spacing: .08em; }
.fb-palette-heading > button { display: inline-flex; align-items: center; min-height: 44px; padding: 0; border: 0; background: transparent; color: var(--fb-muted); font-size: 10px; text-decoration: underline; text-underline-offset: 3px; }
.fb-swatches { display: grid; grid-template-columns: repeat(6, 1fr); }
.fb-swatches button { width: 44px; height: 44px; display: grid; place-items: center; border: 0; padding: 7px; background: transparent; }
.fb-swatches button > span { width: 25px; height: 25px; border-radius: 50%; box-shadow: 0 0 0 1px var(--fb-background), 0 0 0 2px transparent; }
.fb-swatches button[aria-pressed=true] > span { box-shadow: 0 0 0 3px var(--fb-background), 0 0 0 4px var(--fb-arch); }
.fb-palette-caption { font-family: var(--fb-display); font-size: 18px; text-align: center; color: var(--fb-arch); margin: 4px 0 8px; line-height: 1.2; }
.fb-name-order { display: grid; grid-template-columns: 1fr 1fr; border-top: 1px solid var(--fb-border); }
.fb-name-order button { min-height: 44px; border: 0; background: transparent; color: var(--fb-muted); font-size: 11px; }
.fb-name-order button[aria-pressed=true] { color: var(--fb-arch); text-decoration: underline; text-underline-offset: 4px; }
.fb-audio { position: fixed; left: max(24px, env(safe-area-inset-left)); bottom: max(24px, env(safe-area-inset-bottom)); z-index: 65; }
.fb-audio button, .fb-motion-button { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 48px; padding: 10px 16px; border: 1px solid var(--fb-border); background: var(--fb-background); color: var(--fb-arch); font-size: 11px; }
.fb-audio button > span:first-child { font-size: 21px; }
.fb-audio p { position: absolute; bottom: 60px; left: 0; width: 220px; padding: 14px; border: 1px solid var(--fb-border); background: var(--fb-background); font-size: 12px; }
.fb-motion-button { position: fixed; right: 24px; bottom: 24px; z-index: 60; }
.fb[data-motion=on] [data-reveal] { transition: opacity 800ms var(--motion-ease), transform 800ms var(--motion-ease); transition-delay: var(--fb-delay, 0ms); }
.fb[data-motion=on] [data-reveal][data-visible=false] { opacity: 0; transform: translateY(16px); }
@keyframes fb-flower-sway { from { transform: rotate(-1.2deg); } to { transform: rotate(1.2deg); } }
@keyframes fb-flower-sway-right { from { transform: scaleX(-1) rotate(-1deg); } to { transform: scaleX(-1) rotate(1.2deg); } }
@keyframes fb-garland-sway { from { transform: rotate(-1.8deg); } to { transform: rotate(1.8deg); } }
@keyframes fb-text-enter { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
@keyframes fb-petal-fall { 0% { opacity: 0; transform: translate3d(0, -20px, 0) rotate(0deg); } 10% { opacity: .65; } 85% { opacity: .65; } 100% { opacity: 0; transform: translate3d(var(--petal-drift), calc(100svh + 100px), 0) rotate(240deg); } }
@media (hover: hover) and (pointer: fine) {
  .fb .fb-button:hover { transform: translateY(-1px); background: color-mix(in srgb, var(--fb-arch) 8%, var(--fb-background)); }
  .fb .fb-button-letter:hover { background: color-mix(in srgb, var(--fb-text) 12%, transparent); }
  .fb-gallery-image:hover .fb-photo { transform: scale(1.025); }
  .fb-swatches button:hover > span { transform: scale(1.08); }
}
@media (min-width: 1500px) { .fb-palette-tray { right: 40px; bottom: 32px; } }
@media (max-width: 1050px) {
  .fb-sheet { width: min(720px, calc(100% - 64px)); }
  .fb-letter-body { padding-inline: 88px; }
  .fb-corner-left { left: -32px; }
  .fb-corner-right { right: -32px; }
  .fb-lotus-left { left: -70px; }
  .fb-lotus-right { right: -70px; }
  .fb-venue-composition { grid-template-columns: 90px minmax(0, 1fr) 90px; gap: 28px; }
  .fb-venue-lamp { height: 310px; }
  .fb-gallery-image { height: 460px; }
}
@media (max-width: 767px) {
  html { scroll-padding-top: 64px; }
  .fb { font-size: 14px; --fb-gutter: 26px; }
  .fb h1, .fb h2 { font-size: 40px; }
  .fb-heading { margin-bottom: 40px; }
  .fb-heading .fb-description { font-size: 14px; line-height: 1.8; }
  .fb-eyebrow { font-size: 10px; letter-spacing: .12em; }
  .fb-opening { padding-top: 76px; padding-bottom: 250px; }
  .fb-topline { top: 20px; font-size: 8px; letter-spacing: .1em; left: 22px; right: 22px; }
  .fb-sheet { width: calc(100% - 28px); }
  .fb-letter-body { padding: 190px 48px 124px; }
  .fb-opening-sheet .fb-letter-body { min-height: 940px; }
  .fb-blessing { font-size: 17px; margin-bottom: 20px !important; }
  .fb-opening-invitation { max-width: 25ch; font-size: 12px; line-height: 1.75; }
  .fb .fb-couple-names { font-size: clamp(60px, 16vw, 82px); margin-block: 24px; }
  .fb-couple-names i { font-size: .5em; }
  .fb-letter .fb-ornamental-divider { margin-block: 22px; height: 20px; }
  .fb-date-month { font-size: 23px; letter-spacing: .09em; }
  .fb-date-block > div { gap: 6px; grid-template-columns: 1fr .8fr 1fr; }
  .fb-date-block > div > span { font-size: 13px; }
  .fb-date-block strong { font-size: 68px; }
  .fb-date-year { font-size: 20px; }
  .fb-opening-location { font-size: 21px; margin-block: 22px !important; }
  .fb-opening-location span { font-size: 18px; }
  .fb .fb-button { min-height: 48px; padding: 12px 18px; font-size: 11px; gap: 16px; }
  .fb-opening .fb-button { width: 100%; }
  .fb-letter-note { font-size: 16px; }
  .fb-corner { top: -18px; width: 170px; }
  .fb-corner-left { left: -8px; }
  .fb-corner-right { right: -8px; }
  .fb-garland { width: 29px; height: 215px; top: 14px; }
  .fb-garland-left { left: 45px; }
  .fb-garland-right { right: 45px; }
  .fb-lotus { width: 155px; bottom: -8px; }
  .fb-lotus-left { left: -46px; }
  .fb-lotus-right { right: -46px; }
  .fb-sheet-lamp { width: 48px; height: 146px; bottom: 34px; }
  .fb-sheet-lamp-left { left: -6px; }
  .fb-sheet-lamp-right { right: -6px; }
  .fb-opening-note { font-size: 18px; margin-top: 28px !important; }
  .fb-nav { height: 64px; padding-inline: 22px; }
  .fb-nav > span { font-size: 24px; white-space: nowrap; }
  .fb-nav > div { gap: 16px; }
  .fb-nav a { font-size: 10px; }
  .fb-nav a:first-child { display: none; }
  .fb-introduction { padding-block: 72px 96px; }
  .fb-people { grid-template-columns: 1fr; gap: 36px; }
  .fb-person + .fb-person { border-left: 0; border-top: 1px solid var(--fb-border); padding-left: 0; padding-top: 36px; }
  .fb-person h3 { font-size: 54px; margin-block: 14px 20px; }
  .fb-person p:not(.fb-person-family-label) { font-size: 22px; }
  .fb-intro-lotus { width: 100px; right: -40px; bottom: -64px; opacity: .4; }
  .fb-formal-section { padding-top: 24px; }
  .fb-formal-sheet .fb-letter-body { padding: 205px 46px 160px; }
  .fb-formal-heading { font-size: 35px !important; }
  .fb-formal-introduction { font-size: 21px; }
  .fb-formal-sheet .fb-couple-names { font-size: 63px; }
  .fb-letter-families p { font-size: 24px; }
  .fb-letter-families span { font-size: 11px; }
  .fb-formal-request { font-size: 26px; }
  .fb-date-paper { padding: 36px 26px; width: calc(100% - 20px); }
  .fb-date-paper .fb-date-month { font-size: 30px; }
  .fb-date-paper .fb-date-block strong { font-size: 90px; }
  .fb-date-paper .fb-date-block > div > span { font-size: 15px; }
  .fb-date-garland { width: 34px; height: 175px; right: -21px; top: -24px; }
  .fb-muhurtham-time { font-size: 32px; }
  .fb-countdown { margin-top: 56px; }
  .fb-countdown h3 { font-size: 32px; }
  .fb-countdown dl { gap: 6px; }
  .fb-countdown dd { font-size: 45px; }
  .fb-countdown dt { font-size: 8px; }
  .fb-venue-composition { grid-template-columns: 1fr; gap: 0; position: relative; padding-bottom: 120px; }
  .fb-venue-copy h3 { font-size: 39px; }
  .fb-venue-copy > p:not(.fb-address):not(.fb-fine) { font-size: 23px; }
  .fb-venue-lamp { position: absolute; width: 54px; height: 150px; bottom: -30px; }
  .fb-venue-lamp-left { left: 20px; }
  .fb-venue-lamp-right { right: 20px; }
  .fb-events-list li { grid-template-columns: 64px 1fr; gap: 22px; padding-block: 28px; }
  .fb-event-image { height: 110px; }
  .fb-events-list h3 { font-size: 31px; }
  .fb-events-list p { font-size: 14px; margin-top: 12px; }
  .fb-event-time { font-size: 10px; }
  .fb-gallery-grid { grid-template-columns: 1fr; gap: 24px; }
  .fb-gallery-image, .fb-gallery-image:nth-child(even) { height: 440px; padding: 8px; }
  .fb-gallery-dialog { padding: 16px; }
  .fb-gallery-dialog h2 { font-size: 27px; }
  .fb-closing .fb-letter-body { padding: 210px 44px 150px; }
  .fb-closing h2 { font-size: 40px; }
  .fb-closing-message { font-size: 23px; }
  .fb-signature { font-size: 46px; }
  .fb-footer { padding-bottom: 270px; }
  .fb-palette-tray { width: min(320px, calc(100% - 28px)); left: 50%; right: auto; transform: translateX(-50%); bottom: max(12px, env(safe-area-inset-bottom)); padding: 8px 12px 6px; }
  .fb-palette-heading > span { font-size: 9px; }
  .fb-palette-heading > button { font-size: 9px; }
  .fb-swatches button { width: 100%; }
  .fb-swatches button > span { width: 24px; height: 24px; }
  .fb-palette-caption { font-size: 17px; margin-block: 0 6px; }
  .fb-name-order button { font-size: 10px; }
  .fb-audio { left: 14px; bottom: 205px; }
  .fb-audio button { min-height: 44px; padding: 7px 12px; }
  .fb-audio button > span:last-child { font-size: 10px; }
  .fb[data-demo=false] .fb-audio { bottom: max(16px, env(safe-area-inset-bottom)); }
  .fb-motion-button { right: 14px; bottom: max(16px, env(safe-area-inset-bottom)); font-size: 10px; padding-inline: 12px; }
}
@media (max-width: 359px) {
  .fb-letter-body { padding-inline: 39px; }
  .fb-opening-invitation { font-size: 11px; }
  .fb .fb-couple-names { font-size: 59px; }
  .fb-date-block > div > span { font-size: 11px; }
  .fb-lotus { width: 135px; }
  .fb-formal-sheet .fb-letter-body { padding-inline: 36px; }
  .fb-formal-heading { font-size: 31px !important; }
  .fb-closing .fb-letter-body { padding-inline: 36px; }
  .fb-closing h2 { font-size: 36px; }
}
.fb[data-motion=off] *, .fb[data-motion=off] *::before, .fb[data-motion=off] *::after { animation: none !important; transition: none !important; }
.fb[data-motion=off] [data-reveal] { opacity: 1 !important; transform: none !important; }
.fb[data-motion=off] [data-parallax] { transform: none !important; }
.fb[data-motion=off] .fb-petals { display: none; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .fb *, .fb *::before, .fb *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
  .fb [data-reveal] { opacity: 1 !important; transform: none !important; }
  .fb [data-parallax] { transform: none !important; }
  .fb .fb-petals { display: none; }
}
@media print {
  .fb-palette-tray, .fb-petals, .fb-audio, .fb-motion-button, .fb-nav { display: none !important; }
  .fb [data-reveal] { opacity: 1 !important; transform: none !important; }
  .fb-section { break-inside: avoid; }
}
`;
