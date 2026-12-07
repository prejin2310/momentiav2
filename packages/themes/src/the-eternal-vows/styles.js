/** Styles travel with the template into InvitationRenderer's isolated document. */
export const styles = String.raw`
html { margin: 0; scroll-behavior: smooth; scroll-padding-top: 88px; }
body { margin: 0; }
.ev, .ev * { box-sizing: border-box; }
.ev {
  --ev-gutter: clamp(24px, 6vw, 88px);
  --ev-section-space: clamp(80px, 9vw, 144px);
  color-scheme: light;
  position: relative;
  overflow: clip;
  min-height: 100svh;
  background: var(--ev-ivory);
  color: var(--ev-ink);
  font-family: var(--ev-body);
  font-size: 16px;
  font-weight: 400;
  line-height: 1.75;
  -webkit-font-smoothing: antialiased;
}
.ev h1, .ev h2, .ev h3, .ev p, .ev figure, .ev dl, .ev dd { margin: 0; }
.ev h1, .ev h2, .ev h3 { font-family: var(--ev-display); font-weight: 400; line-height: 1.08; }
.ev h2 { font-size: clamp(42px, 4.7vw, 68px); letter-spacing: -.035em; text-wrap: balance; }
.ev h3 { font-size: clamp(28px, 2.6vw, 38px); letter-spacing: -.02em; }
.ev a { color: inherit; text-decoration: none; }
.ev button, .ev input, .ev select, .ev textarea { font: inherit; }
.ev button { color: inherit; cursor: pointer; }
.ev button:disabled { cursor: wait; opacity: .65; }
.ev [hidden] { display: none !important; }
.ev :focus-visible { outline: 2px solid var(--ev-ink); outline-offset: 5px; }
.ev h1:focus, .ev h3[tabindex]:focus { outline: none; }
.ev ::selection { background: var(--ev-sage); color: var(--ev-ink); }
.ev img { display: block; max-width: 100%; }
.ev svg { flex-shrink: 0; }
.ev-sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.ev-skip { position: fixed; left: 16px; top: 12px; z-index: 50; padding: 12px 20px; background: var(--ev-paper); transform: translateY(-150%); }
.ev-skip:focus { transform: none; }
.ev-wrap { position: relative; width: min(1120px, calc(100% - var(--ev-gutter) * 2)); margin-inline: auto; }
.ev-section { position: relative; padding-block: var(--ev-section-space); scroll-margin-top: 0; }
.ev-section-heading { margin-bottom: 64px; }
.ev-section-heading h2 { margin-top: 16px; }
.ev-section-heading .ev-description { max-width: 45ch; margin: 24px auto 0; }
.ev-align-center { text-align: center; }
.ev-align-left { text-align: left; }
.ev-eyebrow { font-size: 12px; font-weight: 500; letter-spacing: .19em; text-transform: uppercase; color: var(--ev-muted); line-height: 1.5; }
.ev-description { color: var(--ev-muted); }
.ev-fine { font-size: 13px; color: var(--ev-muted); line-height: 1.7; }
.ev-photo { width: 100%; height: 100%; object-fit: cover; }
.ev-botanical { display: block; color: var(--ev-sage-deep); pointer-events: none; }
.ev-divider { display: block; width: 130px; height: 32px; margin: 28px auto; color: var(--ev-gold); }
.ev-texture { position: absolute; inset: 0; z-index: 0; width: 100%; height: 100%; pointer-events: none; object-fit: cover; opacity: .18; }
.ev > :not(.ev-texture) { position: relative; }
.ev .momentia-button { font-family: var(--ev-body); font-size: 13px; font-weight: 400; }
.ev .ev-button { display: inline-flex; align-items: center; justify-content: center; gap: 20px; min-height: 52px; padding: 14px 26px; border: 1px solid var(--ev-ink); border-radius: 0; background: transparent; color: var(--ev-ink); letter-spacing: .035em; line-height: 1.4; text-decoration: none; transition: transform var(--motion-fast) var(--motion-ease), background var(--motion-fast), color var(--motion-fast); }
.ev .ev-button-filled { background: var(--ev-ink); color: var(--ev-on-sage); }
.ev .ev-button svg { transition: transform var(--motion-fast) var(--motion-ease); }
.ev .ev-button:active { transform: translateY(1px) scale(.985); }
.ev .ev-button:disabled { opacity: .6; }
@media (hover: hover) and (pointer: fine) {
  .ev .ev-button:hover { transform: translateY(-1px); background: var(--ev-sage); }
  .ev .ev-button-filled:hover { background: color-mix(in srgb, var(--ev-ink) 88%, var(--ev-paper)); }
  .ev .ev-button:hover svg { transform: translateX(3px); }
}
.ev-envelope-screen { min-height: 100svh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 90px 24px 48px; background: var(--ev-ivory); isolation: isolate; }
.ev-envelope-screen::before { content: ''; position: absolute; inset: 20px; border: 1px solid var(--ev-line); pointer-events: none; z-index: -1; }
.ev-envelope-topline { position: absolute; inset: 38px 48px auto; display: flex; justify-content: space-between; gap: 20px; font-size: 11px; text-transform: uppercase; letter-spacing: .18em; color: var(--ev-muted); }
.ev-envelope-intro { text-align: center; }
.ev-envelope-intro h1 { font-size: clamp(38px, 4.2vw, 60px); letter-spacing: -.03em; white-space: pre-line; margin-top: 16px; }
.ev-envelope-scene { position: relative; width: min(480px, 100%); aspect-ratio: 1.53; margin-block: 68px 56px; perspective: 1200px; }
.ev-envelope-sprig { position: absolute; width: 230px; height: 345px; left: -115px; top: -45px; transform: rotate(-28deg); color: var(--ev-sage-deep); z-index: -1; }
.ev-envelope-object { position: absolute; inset: 0; filter: drop-shadow(0 20px 22px color-mix(in srgb, var(--ev-ink) 12%, transparent)); }
.ev-envelope-back { position: absolute; inset: 0; background: var(--ev-envelope-shade); border-radius: 3px; }
.ev-envelope-letter { position: absolute; inset: 16px 22px; background: var(--ev-paper); padding: 32px; text-align: center; display: flex; align-items: center; justify-content: center; flex-direction: column; border: 1px solid var(--ev-line); transition: transform var(--motion-enter) var(--motion-ease) .3s; }
.ev-envelope-letter > span { font-size: 9px; text-transform: uppercase; letter-spacing: .15em; }
.ev-envelope-letter strong { display: flex; align-items: center; gap: 8px; font-family: var(--ev-display); font-weight: 400; font-size: clamp(20px, 3vw, 36px); line-height: 1.1; margin-block: 16px; }
.ev-envelope-letter small { font-size: 11px; letter-spacing: .04em; }
.ev-envelope-letter i { color: var(--ev-gold); }
.ev-envelope-front { position: absolute; inset: 0; background: var(--ev-envelope); clip-path: polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%); z-index: 3; }
.ev-envelope-front::before, .ev-envelope-front::after { content: ''; position: absolute; inset: 0; pointer-events: none; }
.ev-envelope-front::before { background: var(--ev-envelope-shade); opacity: .45; clip-path: polygon(0 0, 50% 54%, 0 100%); }
.ev-envelope-front::after { border-bottom: 1px solid color-mix(in srgb, var(--ev-ink) 18%, transparent); transform: rotate(-33deg) translateY(-44%); }
.ev-envelope-flap { position: absolute; inset: 0; z-index: 4; transform-origin: top; background: var(--ev-envelope); clip-path: polygon(0 0, 100% 0, 50% 55%); transition: transform calc(var(--motion-enter) * .7) var(--motion-ease); backface-visibility: hidden; }
.ev .ev-wax-seal { position: absolute; z-index: 6; left: 50%; top: 51%; transform: translate(-50%, -50%); width: 76px; height: 76px; min-height: 76px; padding: 5px; border-radius: 47% 51% 46% 49%; border: 2px solid color-mix(in srgb, var(--ev-gold) 50%, var(--ev-paper)); background: var(--ev-gold); color: var(--ev-paper); box-shadow: inset 1px 2px 4px color-mix(in srgb, var(--ev-paper) 30%, transparent), inset -2px -2px 5px color-mix(in srgb, var(--ev-ink) 25%, transparent), 0 4px 10px color-mix(in srgb, var(--ev-ink) 17%, transparent); transition: opacity var(--motion-standard), transform var(--motion-standard); }
.ev-wax-seal span { display: grid; place-items: center; width: 100%; height: 100%; border: 1px solid color-mix(in srgb, var(--ev-paper) 60%, transparent); border-radius: 50%; font-family: var(--ev-display); font-style: italic; font-size: 23px; white-space: nowrap; }
.ev-wax-seal img { width: 100%; height: 100%; object-fit: contain; }
.ev-envelope-dedication { position: absolute; z-index: 5; bottom: 32px; left: 0; right: 0; text-align: center; font-family: var(--ev-display); font-style: italic; font-size: 23px; pointer-events: none; }
.ev-envelope-action { text-align: center; }
.ev-envelope-action .ev-fine { margin-top: 16px; }
.ev-envelope-screen[data-opening=true] .ev-envelope-flap { transform: rotateX(-180deg); }
.ev-envelope-screen[data-opening=true] .ev-envelope-letter { transform: translateY(-45%); }
.ev-envelope-screen[data-opening=true] .ev-wax-seal { opacity: 0; transform: translate(-50%, -50%) scale(.85); pointer-events: none; }
.ev-main { padding-top: 80px; }
.ev-main[data-open=false] { display: none; }
.ev-nav { position: fixed !important; inset: 0 0 auto; z-index: 20; display: flex; align-items: center; justify-content: space-between; height: 80px; padding-inline: var(--ev-gutter); border-bottom: 1px solid var(--ev-line); background: var(--ev-ivory); }
.ev-nav-brand { font-family: var(--ev-display); font-size: 27px; letter-spacing: -.05em; white-space: nowrap; }
.ev-nav-links { display: flex; align-items: center; gap: 36px; }
.ev-nav a { min-height: 44px; display: inline-flex; align-items: center; font-size: 13px; position: relative; }
.ev-nav a:not(.ev-button)::after { content: ''; position: absolute; bottom: 7px; height: 1px; background: currentColor; left: 0; right: 0; transform: scaleX(0); transform-origin: left; transition: transform var(--motion-fast); }
.ev-nav a:hover::after { transform: scaleX(1); }
.ev-nav .ev-button { min-height: 44px; margin-left: 12px; padding: 10px 22px; }
.ev-hero { position: relative; min-height: calc(100svh - 80px); display: grid; grid-template-columns: 1fr 1fr; }
.ev-hero-paper { min-width: 0; position: relative; display: flex; align-items: center; justify-content: center; padding: 80px 40px 110px; overflow: hidden; }
.ev-hero-paper::before { content: ''; position: absolute; inset: 24px; border: 1px solid var(--ev-line); pointer-events: none; }
.ev-hero-copy { position: relative; z-index: 1; text-align: center; width: 100%; }
.ev-hero-botanical { position: absolute; width: 230px; height: 350px; left: -65px; top: -55px; opacity: .6; transform: rotate(32deg); }
.ev-hero h1 { font-size: clamp(68px, 7.7vw, 118px); line-height: .9; letter-spacing: -.055em; margin: 32px 0 24px; overflow-wrap: anywhere; }
.ev-hero h1 span { display: block; }
.ev-hero h1 i { display: block; font-size: .62em; color: var(--ev-gold); line-height: 1; margin: 8px 0 12px; }
.ev-hero-announcement { font-size: 14px; letter-spacing: .06em; color: var(--ev-muted); }
.ev-hero .ev-divider { margin-block: 20px; }
.ev-hero-date { display: flex; flex-direction: column; gap: 5px; font-size: 13px; color: var(--ev-muted); }
.ev-hero-date strong { font-weight: 400; color: var(--ev-ink); font-size: 20px; font-family: var(--ev-display); letter-spacing: .02em; }
.ev-hero .ev-button { margin-top: 28px; }
.ev-hero-margin { position: absolute; left: 40px; right: 40px; bottom: 46px; text-align: center; font-family: var(--ev-display); font-style: italic; color: var(--ev-muted); font-size: 18px; }
.ev-hero-photo { position: relative; overflow: hidden; min-height: 700px; }
.ev-hero-photo img { position: absolute; inset: 0; animation: ev-photo-settle var(--motion-enter) var(--motion-ease) both; }
.ev-hero-copy h1 span { animation: ev-name-enter calc(var(--motion-enter) * .7) var(--motion-ease) both; }
.ev-hero-copy h1 span:last-child { animation-delay: 100ms; }
.ev-scroll-cue { position: absolute; bottom: 22px; left: calc(50% + 24px); display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 10px 16px; background: var(--ev-paper); font-size: 11px; letter-spacing: .04em; }
.ev-countdown { background: var(--ev-sage); padding-block: 72px; }
.ev-countdown .ev-wrap { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 64px; }
.ev-countdown h2 { font-size: clamp(34px, 3.8vw, 54px); margin-top: 12px; }
.ev-countdown .ev-divider { margin: 16px 0 0; width: 110px; }
.ev-countdown-digits { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
.ev-countdown-digits > div { display: flex; flex-direction: column-reverse; align-items: center; padding: 8px; border-left: 1px solid color-mix(in srgb, var(--ev-ink) 20%, transparent); }
.ev-countdown-digits dt { font-size: 10px; text-transform: uppercase; letter-spacing: .12em; }
.ev-countdown-digits dd { font-family: var(--ev-display); font-size: clamp(36px, 4vw, 60px); line-height: 1.1; font-variant-numeric: tabular-nums; }
.ev-formal { min-height: 100svh; display: flex; align-items: center; }
.ev-formal > .ev-wrap { max-width: 980px; }
.ev-formal-border { position: relative; padding: 64px 88px; text-align: center; }
.ev[data-borders=true] .ev-formal-border { border: 1px solid var(--ev-line); outline: 1px solid var(--ev-line); outline-offset: 10px; }
.ev-formal h2 { font-size: clamp(38px, 4vw, 56px); margin-top: 20px; }
.ev-formal p:not(.ev-eyebrow) { color: var(--ev-muted); font-size: 14px; }
.ev-families { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-block: 24px; }
.ev-families h3 { font-size: clamp(24px, 2.2vw, 30px); line-height: 1.2; }
.ev-families .ev-fine { font-size: 11px; }
.ev-formal .ev-formal-names { font-family: var(--ev-display); font-size: clamp(28px, 3.3vw, 46px); line-height: 1.15; color: var(--ev-ink); margin-block: 32px; }
.ev-formal-names i { display: block; color: var(--ev-gold); font-size: .8em; margin-block: 6px; }
.ev-formal .ev-formal-date { color: var(--ev-ink); }
.ev-formal-venue { margin-top: 12px !important; letter-spacing: .025em; }
.ev-formal-closing { white-space: pre-line; margin-top: 28px !important; font-family: var(--ev-display); font-style: italic; font-size: 21px !important; line-height: 1.5; }
.ev-formal-flower { position: absolute; width: 240px; height: 360px; z-index: 2; background: var(--ev-ivory); }
.ev-flower-left { left: -120px; bottom: -12px; transform: rotate(-15deg); }
.ev-flower-right { right: -120px; top: -12px; transform: rotate(165deg); }
.ev-story { background: var(--ev-paper); }
.ev-story-layout { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: clamp(64px, 10vw, 160px); }
.ev-story-chapter { min-height: 48svh; padding-block: 48px 72px; position: relative; border-left: 1px solid var(--ev-line); padding-left: 36px; }
.ev-story-chapter::before { content: ''; position: absolute; left: -4px; top: 60px; width: 7px; height: 7px; background: var(--ev-gold); border-radius: 50%; }
.ev-chapter-year { color: var(--ev-muted); font-size: 12px; letter-spacing: .12em; }
.ev-story-chapter h3 { margin-block: 16px 24px; }
.ev-story-chapter p { color: var(--ev-muted); max-width: 34ch; }
.ev-story-visual { height: 62svh; min-height: 420px; max-height: 700px; position: sticky; top: 130px; overflow: hidden; border-radius: 50% 50% 0 0; margin-top: 32px; }
.ev-story-image { position: absolute; inset: 0; opacity: 0; transition: opacity 650ms var(--motion-ease); }
.ev-story-image[data-active=true] { opacity: 1; }
.ev-story-frame { position: absolute; inset: 14px; border: 1px solid var(--ev-paper); border-radius: inherit; pointer-events: none; }
.ev-story-inline-photo { display: none; }
.ev-story-layout[data-still=true] .ev-story-visual { display: none; }
.ev-story-layout[data-still=true] { display: block; }
.ev-story-layout[data-still=true] .ev-story-chapter { min-height: auto; }
.ev-story-layout[data-still=true] .ev-story-inline-photo { display: block; width: min(100%, 400px); height: 400px; margin-top: 32px; }
.ev-events { min-height: 100svh; display: flex; align-items: center; }
.ev-event-date { text-align: center; color: var(--ev-muted); font-size: 14px; margin-top: -32px !important; margin-bottom: 64px !important; }
.ev-events-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
.ev-event { padding-inline: 36px; text-align: center; }
.ev-event + .ev-event { border-left: 1px solid var(--ev-line); }
.ev-event-art { width: 150px; height: 130px; color: var(--ev-gold); margin: 0 auto 24px; overflow: visible; }
.ev-event-time { font-size: 12px; letter-spacing: .12em; color: var(--ev-muted); margin-bottom: 16px !important; }
.ev-event h3 { margin-bottom: 16px; }
.ev-event-location { color: var(--ev-ink); font-size: 14px; }
.ev-event p:not(.ev-event-time):not(.ev-event-location) { color: var(--ev-muted); font-size: 15px; margin-top: 16px; }
.ev-event .ev-fine { display: block; margin-top: 24px; font-style: italic; font-family: var(--ev-display); font-size: 18px; }
.ev-events-footer { text-align: center; margin-top: 56px; }
.ev-events-footer .ev-button { margin-top: 20px; }
.ev-venue { background: var(--ev-sage); }
.ev-venue-layout { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: clamp(48px, 8vw, 112px); }
.ev-venue-photo { height: 650px; max-height: 75svh; position: relative; }
.ev-venue-photo::after { content: ''; position: absolute; inset: 16px; border: 1px solid var(--ev-paper); pointer-events: none; }
.ev-venue-copy h2 { margin-top: 20px; }
.ev-venue-copy .ev-divider { margin-inline: 0; }
.ev-venue-copy h3 { font-size: 32px; }
.ev-venue-address { display: flex; align-items: flex-start; gap: 10px; font-size: 14px; margin-block: 24px !important; color: var(--ev-muted); }
.ev-venue-address svg { margin-top: 5px; }
.ev-venue-copy > p:not(.ev-eyebrow):not(.ev-venue-address) { color: var(--ev-muted); }
.ev-venue-copy > .ev-fine { margin-top: 20px; }
.ev-venue-copy .ev-button { margin-top: 32px; }
.ev-gallery { background: var(--ev-paper); }
.ev-gallery-grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 24px; align-items: stretch; }
.ev-gallery-photo { grid-column: span 5; height: 460px; position: relative; border: 0; padding: 0; background: var(--ev-sage); overflow: hidden; }
.ev-gallery-photo:nth-child(4n+2), .ev-gallery-photo:nth-child(4n+3) { grid-column: span 7; }
.ev-gallery-photo img { transition: transform 700ms var(--motion-ease); }
.ev-gallery-plus { position: absolute; bottom: 16px; right: 16px; width: 44px; height: 44px; display: grid; place-items: center; background: var(--ev-paper); }
.ev-gallery-dialog { padding: 24px; border: 1px solid var(--ev-line); background: var(--ev-ivory); color: var(--ev-ink); max-width: min(1000px, calc(100vw - 32px)); width: 1000px; max-height: calc(100svh - 32px); margin: auto; }
.ev-gallery-dialog::backdrop { background: color-mix(in srgb, var(--ev-ink) 80%, transparent); }
.ev-gallery-dialog .momentia-modal-header { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 16px; }
.ev-gallery-dialog h2 { font-size: 30px; }
.ev-gallery-dialog .icon-button { display: grid; place-items: center; width: 44px; height: 44px; padding: 8px; border: 1px solid var(--ev-line); background: var(--ev-paper); flex-shrink: 0; }
.ev-gallery-dialog .ev-photo { max-height: calc(100svh - 150px); height: auto; object-fit: contain; }
.ev-rsvp-layout { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(56px, 10vw, 144px); }
.ev-rsvp-aside h2 { margin-top: 20px; }
.ev-rsvp-aside .ev-divider { margin-inline: 0; }
.ev-rsvp-aside > p:not(.ev-eyebrow) { color: var(--ev-muted); max-width: 35ch; }
.ev-rsvp-photo { width: 180px; height: 220px; margin-top: 40px; overflow: hidden; border-radius: 50% 50% 0 0; }
.ev-rsvp-form-wrap { padding: 36px 0 0; }
.ev-demo-note { padding-bottom: 24px; margin-bottom: 28px !important; border-bottom: 1px solid var(--ev-line); color: var(--ev-muted); font-size: 13px; }
.ev-rsvp-form { display: grid; gap: 24px; }
.ev .momentia-field { display: grid; gap: 8px; }
.ev .momentia-field label { font-size: 13px; color: var(--ev-ink); }
.ev .momentia-input { width: 100%; min-height: 52px; padding: 12px 14px; border: 1px solid var(--ev-sage-deep); border-radius: 0; background: var(--ev-paper); color: var(--ev-ink); font-family: var(--ev-body); font-size: 16px; line-height: 1.6; }
.ev textarea.momentia-input { resize: vertical; min-height: 110px; }
.ev .momentia-input:focus { outline: 2px solid var(--ev-sage-deep); outline-offset: 2px; }
.ev .momentia-input[aria-invalid=true] { border-color: var(--ev-error); }
.ev .momentia-field > p, .ev-field-error { font-size: 13px; color: var(--ev-error); }
.ev-rsvp-form .ev-button { margin-top: 8px; width: 100%; justify-content: space-between; }
.ev-form-status { font-size: 13px; color: var(--ev-muted); margin-top: 20px !important; }
.ev-response-preview > svg { margin-bottom: 24px; }
.ev-response-preview h3 { font-size: 36px; margin-bottom: 32px; }
.ev-response-preview dl { display: grid; gap: 20px; margin-bottom: 32px; }
.ev-response-preview dt { font-size: 12px; color: var(--ev-muted); }
.ev-response-preview dd { overflow-wrap: anywhere; }
.ev-closing { min-height: 90svh; display: flex; align-items: center; text-align: center; background: var(--ev-sage); overflow: hidden; }
.ev-closing > .ev-wrap { z-index: 1; }
.ev-closing h2 { max-width: 17ch; margin: 20px auto 0; white-space: pre-line; font-size: clamp(46px, 6vw, 88px); }
.ev-closing-message { white-space: pre-line; margin-top: 20px !important; color: var(--ev-muted); }
.ev-signature { font-family: var(--ev-display); font-style: italic; font-size: clamp(36px, 4.5vw, 60px); line-height: 1.2; margin-block: 32px 20px !important; }
.ev-closing .ev-fine { display: block; }
.ev .ev-replay { display: inline-block; margin-top: 28px; border: 0; border-bottom: 1px solid var(--ev-muted); min-height: 44px; padding: 8px 0; background: transparent; color: var(--ev-muted); font-size: 12px; }
.ev-closing-botanical { position: absolute; width: 330px; height: 500px; right: -60px; bottom: -150px; transform: rotate(-35deg); opacity: .55; }
.ev-closing-monogram { position: relative; font-family: var(--ev-display); font-size: clamp(140px, 23vw, 300px); color: var(--ev-sage-deep); opacity: .14; line-height: 1; margin: 64px auto -100px !important; pointer-events: none; letter-spacing: -.06em; }
.ev-footer { padding: 32px var(--ev-gutter) 100px; border-top: 1px solid var(--ev-line); background: var(--ev-ivory); color: var(--ev-muted); font-size: 11px; }
.ev-footer > div { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
.ev-footer > div + div { margin-top: 8px; }
.ev-footer a { min-height: 44px; display: inline-flex; align-items: center; text-decoration: underline; text-underline-offset: 4px; }
.ev-replay-footer { padding: 40px var(--ev-gutter) 100px; text-align: center; }
.ev .ev-music-wrap { position: fixed; right: max(24px, env(safe-area-inset-right)); bottom: max(24px, env(safe-area-inset-bottom)); z-index: 30; }
.ev-music-control { display: flex; align-items: center; justify-content: center; gap: 12px; height: 48px; padding: 12px 18px; border: 1px solid var(--ev-line); border-radius: 0; background: var(--ev-paper); box-shadow: 0 3px 14px color-mix(in srgb, var(--ev-ink) 8%, transparent); }
.ev-music-control > span { font-size: 11px; }
.ev-music-bars { display: flex; align-items: center; gap: 2px; height: 16px; }
.ev-music-bars i { display: block; background: var(--ev-sage-deep); width: 2px; height: 9px; }
.ev-music-bars i:nth-child(2) { height: 15px; }
.ev-music-bars i:nth-child(4) { height: 12px; }
.ev-music-bars[data-playing=true] i { animation: ev-equalizer 1.4s ease-in-out infinite alternate; }
.ev-music-bars[data-playing=true] i:nth-child(2) { animation-delay: -.6s; }
.ev-music-bars[data-playing=true] i:nth-child(3) { animation-delay: -.3s; }
.ev-music-error { position: absolute; right: 0; bottom: 60px; width: 230px; padding: 16px; background: var(--ev-paper); border: 1px solid var(--ev-line); font-size: 13px; }
.ev[data-borders=false] .ev-hero-paper::before, .ev[data-borders=false] .ev-envelope-screen::before, .ev[data-borders=false] .ev-story-frame, .ev[data-borders=false] .ev-venue-photo::after { display: none; }
@keyframes ev-name-enter { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: none; } }
@keyframes ev-photo-settle { from { transform: scale(1.05); } to { transform: scale(1); } }
@keyframes ev-equalizer { from { transform: scaleY(.45); } to { transform: scaleY(1); } }
@supports (animation-timeline: view()) {
  .ev[data-motion=on] .ev-closing h2 { animation: ev-ink-develop linear both; animation-timeline: view(); animation-range: entry 20% cover 45%; }
  @keyframes ev-ink-develop { from { color: var(--ev-muted); } to { color: var(--ev-ink); } }
}
@media (hover: hover) and (pointer: fine) {
  .ev-gallery-photo:hover img { transform: scale(1.03); }
  .ev-nav a:hover, .ev-footer a:hover, .ev-replay:hover { color: var(--ev-sage-deep); }
  .ev-wax-seal:hover { transform: translate(-50%, -50%) scale(1.04); }
  .ev-music-control:hover { background: var(--ev-sage); }
}
@media (min-width: 1600px) { .ev-hero-paper { padding-block: 110px 140px; } }
@media (max-width: 1100px) {
  .ev { --ev-gutter: 40px; }
  .ev-nav-links { gap: 24px; }
  .ev-hero-paper { padding: 64px 32px 90px; }
  .ev-hero h1 { font-size: clamp(62px, 8.5vw, 92px); }
  .ev-hero-botanical { width: 170px; left: -75px; }
  .ev-hero-photo { min-height: 720px; }
  .ev-families { gap: 20px; }
  .ev-formal-border { padding-inline: 56px; }
  .ev-event { padding-inline: 24px; }
  .ev-venue-layout { gap: 48px; }
  .ev-gallery-photo { height: 360px; }
}
@media (max-width: 767px) {
  html { scroll-padding-top: 64px; }
  .ev { --ev-gutter: 24px; --ev-section-space: 80px; }
  .ev-nav { height: 64px; }
  .ev-nav-brand { font-size: 24px; }
  .ev-nav-links > a:not(.ev-button) { display: none; }
  .ev-nav .ev-button { font-size: 11px; padding: 10px 18px; margin: 0; }
  .ev-main { padding-top: 64px; }
  .ev-envelope-screen { padding: 90px 32px 56px; }
  .ev-envelope-screen::before { inset: 12px; }
  .ev-envelope-topline { inset: 30px 28px auto; font-size: 9px; letter-spacing: .1em; }
  .ev-envelope-intro .ev-eyebrow { font-size: 10px; }
  .ev-envelope-intro h1 { font-size: clamp(32px, 7.8vw, 48px); }
  .ev-envelope-scene { margin-block: 76px 40px; }
  .ev-envelope-sprig { width: 160px; height: 240px; left: -55px; top: -55px; }
  .ev-envelope-letter { padding: 18px 8px; inset: 10px 14px; }
  .ev-envelope-letter > span { font-size: 7px; }
  .ev-envelope-letter strong { font-size: 22px; margin-block: 12px; }
  .ev-envelope-dedication { font-size: 19px; bottom: 22px; }
  .ev .ev-wax-seal { width: 62px; height: 62px; min-height: 62px; }
  .ev-wax-seal span { font-size: 20px; }
  .ev-hero { grid-template-columns: 1fr; min-height: calc(100svh - 64px); }
  .ev-hero-paper { padding: 64px 32px 72px; min-height: 610px; }
  .ev-hero-paper::before { inset: 16px; }
  .ev-hero h1 { font-size: clamp(76px, 15vw, 116px); }
  .ev-hero .ev-eyebrow { font-size: 10px; }
  .ev-hero-date { gap: 2px; }
  .ev-hero-margin { bottom: 28px; font-size: 15px; left: 24px; right: 24px; }
  .ev-hero-photo { min-height: 0; height: 70svh; max-height: 700px; }
  .ev-scroll-cue { left: 24px; bottom: 24px; }
  .ev-countdown { padding-block: 56px; }
  .ev-countdown .ev-wrap { grid-template-columns: 1fr; text-align: center; gap: 32px; }
  .ev-countdown .ev-divider { margin-inline: auto; }
  .ev-countdown-digits > div:first-child { border-left: 0; }
  .ev-countdown-digits dd { font-size: 48px; }
  .ev-countdown-digits dt { font-size: 9px; }
  .ev-formal-border { padding: 48px 22px; }
  .ev-formal h2 { font-size: 38px; }
  .ev-families { grid-template-columns: 1fr; gap: 24px; }
  .ev-families h3 { font-size: 28px; }
  .ev-formal .ev-formal-names { font-size: 34px; }
  .ev-formal-flower { width: 110px; height: 175px; }
  .ev-flower-left { left: -36px; bottom: -30px; }
  .ev-flower-right { right: -36px; top: -35px; }
  .ev-section-heading { margin-bottom: 40px; }
  .ev-section-heading .ev-description { margin-top: 16px; }
  .ev-story-layout { display: block; }
  .ev-story-visual { display: none; }
  .ev-story-inline-photo { display: block; width: 100%; height: 380px; margin-top: 28px; }
  .ev-story-chapter { min-height: auto; padding: 32px 0 40px 24px; }
  .ev-story-chapter::before { top: 44px; }
  .ev-story-chapter p { max-width: none; }
  .ev-story-chapter h3 { font-size: 34px; margin-bottom: 16px; }
  .ev-events-grid { grid-template-columns: 1fr; gap: 48px; }
  .ev-event { padding: 0 24px 40px; }
  .ev-event + .ev-event { border-left: 0; border-top: 1px solid var(--ev-line); padding-top: 40px; }
  .ev-event h3 { font-size: 36px; }
  .ev-event p:not(.ev-event-time):not(.ev-event-location) { max-width: 32ch; margin-inline: auto; }
  .ev-event-date { margin-top: -16px !important; margin-bottom: 48px !important; }
  .ev-events-footer { margin-top: 16px; }
  .ev-venue-layout, .ev-rsvp-layout { grid-template-columns: 1fr; gap: 48px; }
  .ev-venue-copy { grid-row: 1; }
  .ev-venue-photo { height: 520px; max-height: none; }
  .ev-gallery-grid { grid-template-columns: 1fr; gap: 16px; }
  .ev-gallery-photo, .ev-gallery-photo:nth-child(n) { grid-column: 1; height: 420px; }
  .ev-gallery-photo:nth-child(2) { height: 300px; }
  .ev-gallery-dialog { padding: 16px; }
  .ev-gallery-dialog h2 { font-size: 25px; }
  .ev-rsvp-photo { display: none; }
  .ev-rsvp-form-wrap { padding: 0; }
  .ev-closing { min-height: 100svh; }
  .ev-closing h2 { font-size: clamp(42px, 9.6vw, 68px); }
  .ev-closing-botanical { width: 180px; right: -60px; bottom: -180px; opacity: .3; }
  .ev-closing-monogram { font-size: 150px; margin-block: 48px -48px !important; }
  .ev-footer { font-size: 10px; padding-bottom: 100px; }
  .ev-footer > div { align-items: flex-start; }
  .ev-footer > div + div { flex-wrap: wrap; gap: 0 16px; }
  .ev .ev-music-wrap { right: 16px; bottom: max(16px, env(safe-area-inset-bottom)); }
  .ev-music-control { padding: 12px 14px; }
  .ev-music-control > span:not(.ev-music-bars) { display: none; }
}
@media (max-width: 359px) {
  .ev { --ev-gutter: 20px; }
  .ev-envelope-topline span:last-child { display: none; }
  .ev-envelope-letter strong { font-size: 19px; }
  .ev-envelope-dedication { bottom: 16px; font-size: 17px; }
  .ev-hero h1 { font-size: 64px; }
  .ev-countdown-digits dd { font-size: 40px; }
  .ev-countdown-digits dt { font-size: 8px; letter-spacing: .04em; }
}
.ev[data-motion=off] *, .ev[data-motion=off] *::before, .ev[data-motion=off] *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .ev *, .ev *::before, .ev *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
  .ev-story-visual { display: none; }
  .ev-story-layout { display: block; }
  .ev-story-chapter { min-height: auto; }
  .ev-story-inline-photo { display: block; width: 100%; height: 400px; margin-top: 28px; }
}
`;
