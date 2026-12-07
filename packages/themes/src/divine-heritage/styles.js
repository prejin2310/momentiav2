/** Only injected inside this invitation's iframe. No application brand overrides. */
export const styles = String.raw`
html {
  scroll-behavior: smooth;
  color-scheme: light;
  background: #faf5e9;
}
body {
  margin: 0;
}
.dh,
.dh * {
  box-sizing: border-box;
}
.dh {
  position: relative;
  isolation: isolate;
  overflow: clip;
  background: var(--dh-background);
  color: var(--dh-ink);
  font: 16px/1.8 var(--dh-body);
  --motion-fast: 150ms;
  --motion-standard: 350ms;
  --motion-enter: 750ms;
  --motion-ease: cubic-bezier(0.2, 0, 0, 1);
}
.dh h1,
.dh h2,
.dh h3,
.dh p,
.dh dl,
.dh dd,
.dh figure {
  margin: 0;
}
.dh h1,
.dh h2,
.dh h3 {
  font-family: var(--dh-display);
  font-weight: 400;
  line-height: 1.1;
  text-wrap: balance;
  overflow-wrap: anywhere;
}
.dh h2 {
  font-size: clamp(38px, 7vw, 70px);
}
.dh h3 {
  font-size: clamp(30px, 5vw, 48px);
}
.dh p {
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.dh img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
}
.dh button,
.dh select {
  font: inherit;
  color: inherit;
}
.dh a {
  color: inherit;
}
.dh :is(button, a, select) {
  touch-action: manipulation;
}
.dh button {
  cursor: pointer;
}
.dh :focus-visible {
  outline: 3px solid var(--dh-accent);
  outline-offset: 6px;
}
.dh main:focus {
  outline: none;
}
.dh-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.dh-skip {
  position: fixed;
  left: 16px;
  top: 16px;
  z-index: 50;
  padding: 12px 18px;
  background: var(--dh-background);
  color: var(--dh-ink);
  transform: translateY(-200%);
}
.dh-skip:focus {
  transform: none;
}
.dh-eyebrow {
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  line-height: 1.8;
}
.dh-script {
  font-family: var(--dh-script) !important;
  font-weight: 400 !important;
}
.dh-section-heading {
  text-align: center;
  max-width: 760px;
  margin: 0 auto 56px;
  padding-inline: 24px;
}
.dh-section-heading .dh-eyebrow {
  margin-bottom: 16px;
}
.dh-opening {
  height: 150svh;
  position: relative;
  background: var(--dh-sky);
}
.dh-opening-sticky {
  height: 100svh;
  position: sticky;
  top: 0;
  overflow: hidden;
  isolation: isolate;
  color: #fff9e9;
}
.dh-sky {
  position: absolute;
  inset: 0;
  z-index: -3;
  object-fit: cover !important;
}
.dh-clouds {
  position: absolute;
  left: -12%;
  top: 38%;
  width: 125% !important;
  height: 18% !important;
  opacity: 0.18;
  z-index: 0;
}
.dh-opening-copy {
  position: absolute;
  z-index: 4;
  top: 8%;
  left: 8%;
  width: 84%;
  text-align: center;
  color: #fff9e9;
  text-shadow: 0 2px 18px #062b4db3;
}
.dh-opening-copy > .dh-eyebrow:first-child {
  font-size: 9px;
  letter-spacing: 0.12em;
  max-width: 32ch;
  margin: 0 auto 22px;
}
.dh-opening-copy h1 {
  font-size: clamp(28px, var(--dh-name-size, 13vw), 100px);
  text-transform: uppercase;
  letter-spacing: 0.025em;
  line-height: 1.05;
  text-shadow: 0 2px 20px #062b4db3;
}
.dh-opening-copy h1 span {
  display: block;
  min-width: 0;
  max-width: 100%;
}
.dh-opening-copy h1 em {
  font: 22px/1.7 var(--dh-script);
  text-transform: none;
  display: block;
}
.dh-opening-date {
  font-size: 10px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  margin: 20px auto 8px !important;
}
.dh-opening-copy > .dh-eyebrow:last-child {
  font-size: 8px;
  letter-spacing: 0.2em;
}
.dh-gopuram {
  position: absolute;
  width: 112%;
  height: 70%;
  left: -6%;
  bottom: -8%;
  z-index: 1;
  transform-origin: center bottom;
}
.dh-greenery {
  position: absolute;
  left: -20%;
  bottom: -8%;
  height: 20%;
  width: 140%;
  z-index: 2;
  opacity: 0.8;
  mask-image: linear-gradient(to bottom, transparent 0%, #000 65%);
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 65%);
}
.dh-scroll {
  position: absolute;
  z-index: 5;
  bottom: calc(var(--dh-controls-height, 44px) + 28px);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 44px;
  padding: 8px 16px;
  max-width: 90%;
  width: max-content;
  background: #173e44e8;
  color: #ffffff !important;
  text-decoration: none;
  font-size: 11px;
  letter-spacing: 0.04em;
  border: 1px solid #ffffff80;
}
.dh-scroll span {
  font-size: 22px;
}
.dh-letter {
  position: relative;
  isolation: isolate;
  container-type: inline-size;
  max-width: 900px;
  margin: 0 auto;
  padding: 0 0 70px;
  text-align: center;
  min-height: 0;
}
.dh-letter-arch {
  position: absolute;
  top: 0;
  left: 0;
  width: 100% !important;
  height: auto !important;
  object-fit: contain !important;
}
.dh-letter-content {
  position: relative;
  z-index: 1;
  max-width:none;
  margin:0 auto;
  padding:calc(47cqw + 16px) 23% 0;
}
.dh-blessing {
  font: italic 17px/1.6 var(--dh-display);
  margin: 12px auto 20px !important;
  max-width: 34ch;
}
.dh-religious-symbol {
  font-size: 32px;
  color: var(--dh-accent);
}
.dh-letter h2 {
  font-size: clamp(38px, 9vw, 62px);
  color: var(--dh-accent);
  margin: 18px 0 !important;
}
.dh-letter-message {
  font-size: 14px;
  line-height: 1.8;
  max-width: 44ch;
  margin: auto !important;
}
.dh-family {
  margin-top: 24px;
}
.dh-family h3 {
  font-size: clamp(28px, 6vw, 42px);
  color: var(--dh-accent);
}
.dh-family > .dh-eyebrow {
  margin: 10px 0 4px !important;
  font-size: 9px;
}
.dh-family > p:not(.dh-and):not(.dh-eyebrow) {
  font-size: 14px;
  line-height: 1.6;
}
.dh-family-detail {
  margin-top: 6px !important;
}
.dh-and {
  font: 26px/1 var(--dh-script);
  margin: 0 0 18px !important;
}
.dh-letter-date {
  margin: 24px auto 12px !important;
  font: 500 19px/1.5 var(--dh-display);
}
.dh-letter-content > p:last-child {
  font-size: 12px;
}
.dh-events {
  padding: 80px 0 40px;
  background: var(--dh-background);
}
.dh-event {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 28px;
  max-width: 1080px;
  margin: 0 auto;
  padding: 40px 24px 64px;
}
.dh-event-art {
  position: relative;
  aspect-ratio: 4/5;
  max-width: 410px;
  width: 100%;
  margin: auto;
  overflow: hidden;
  border-radius: 48% 48% 0 0;
  border: 1px solid var(--dh-accent);
}
.dh-event-art img {
  object-fit: cover;
}
.dh-event-number {
  position: absolute;
  bottom: 14px;
  left: 14px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--dh-wine);
  color: var(--dh-champagne);
  font: 16px var(--dh-display);
}
.dh-event-copy {
  align-self: center;
  max-width: 480px;
}
.dh-event-copy h3 {
  margin-bottom: 20px;
}
.dh-event-copy > p {
  font-size: 14px;
  line-height: 1.9;
}
.dh-event-copy dl {
  margin: 24px 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.dh-event-copy dl > div:last-child {
  grid-column: 1/-1;
}
.dh-event-copy dt {
  font-size: 9px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--dh-accent);
}
.dh-event-copy dd {
  font-size: 13px;
  margin-top: 4px;
  overflow-wrap: anywhere;
}
.dh-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 48px;
  padding: 12px 24px;
  border: 1px solid var(--dh-accent);
  border-radius: 2px;
  background: var(--dh-wine);
  color: var(--dh-champagne) !important;
  text-decoration: none;
  font-size: 12px;
  transition:
    transform 0.2s,
    background 0.2s;
}
.dh-button:not(:disabled):hover {
  transform: translateY(-2px);
  background: var(--dh-ink);
}
.dh-button:active {
  transform: translateY(1px);
}
.dh-button:disabled {
  opacity: 0.6;
  cursor: default;
}
.dh-grand-scene {
  height: 150svh;
  background: var(--dh-sky);
  position: relative;
}
.dh-grand-sticky {
  position: sticky;
  top: 0;
  height: 100svh;
  overflow: hidden;
  background: var(--dh-background);
  isolation: isolate;
}
.dh-grand-copy {
  position: absolute;
  top: 5%;
  left: 6%;
  width: 88%;
  z-index: 7;
  text-align: center;
}
.dh-grand-copy h2 {
  font-size: clamp(30px, 6vw, 54px);
  margin: 14px auto !important;
  max-width: 22ch;
}
.dh-grand-copy > p:last-child {
  font-size: 12px;
  max-width: 40ch;
  margin: auto !important;
}
.dh-grand-temple {
  position: absolute;
  width: 110%;
  left: -5%;
  height: 80%;
  bottom: 0;
  z-index: -1;
  opacity: 0.5;
}
.dh-mandapam {
  position: absolute;
  width: 115%;
  height: 70%;
  bottom: 0;
  left: -7.5%;
  z-index: 1;
}
.dh-wedding-couple {
  position: absolute;
  height: 36%;
  width: 48%;
  bottom: 10%;
  left: 26%;
  z-index: 3;
}
.dh-banana {
  position: absolute;
  left: -16%;
  width: 132%;
  height: 60%;
  bottom: 0;
  z-index: 4;
}
.dh-lamps {
  position: absolute;
  width: 90%;
  height: 39%;
  left: 5%;
  bottom: 8%;
  z-index: 5;
}
.dh-lotus {
  position: absolute;
  width: 145%;
  height: 22%;
  left: -22.5%;
  bottom: -2%;
  z-index: 6;
}
.dh-story {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  text-align: center;
  background: var(--dh-wine);
  color: var(--dh-champagne);
  padding: 110px 32px 220px;
  min-height: 85svh;
}
.dh-story > div {
  position: relative;
  z-index: 2;
  max-width: 760px;
  margin: auto;
}
.dh-story h2 {
  margin: 24px 0 36px;
}
.dh-story-text {
  font-size: 16px;
  line-height: 2;
  max-width: 50ch;
  margin: auto !important;
}
.dh-story-pattern {
  position: absolute;
  top: 0;
  left: 0;
  width: 48% !important;
  height: 48% !important;
  opacity: 0.32;
  z-index: 0;
}
.dh-temple-silhouette {
  position: absolute;
  bottom: -5px;
  left: -8%;
  width: 116% !important;
  height: 210px !important;
  object-fit: cover !important;
  object-position: center bottom;
}
.dh-portraits,
.dh-gallery {
  padding: 80px 24px;
  background: var(--dh-background);
  position: relative;
}
.dh-portrait-pair {
  display: grid;
  gap: 56px;
  max-width: 800px;
  margin: auto;
  text-align: center;
}
.dh-portrait-pair > div {
  min-width: 0;
}
.dh-portrait-pair h3 {
  margin: 24px 0 10px;
}
.dh-framed-photo {
  position: relative;
  aspect-ratio: 3/4;
  max-width: 350px;
  margin: auto;
  width: 100%;
  isolation: isolate;
}
.dh-photo {
  position: absolute;
  left: 19%;
  top: 21%;
  width: 62% !important;
  height: 68% !important;
  object-fit: cover !important;
  z-index: 0;
}
.dh-photo-frame {
  position: absolute;
  inset: 0;
  z-index: 1;
  object-fit: fill !important;
}
.dh-gallery {
  background: var(--dh-wine);
  color: var(--dh-champagne);
  padding-block: 100px;
}
.dh-gallery-grid {
  display: grid;
  gap: 40px;
  max-width: 1000px;
  margin: auto;
}
.dh-gallery-grid .dh-framed-photo {
  max-width: 370px;
}
.dh-countdown {
  padding: 100px 20px;
  text-align: center;
  position: relative;
}
.dh-countdown h2 {
  margin: 16px 0 40px;
}
.dh-countdown-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  max-width: 650px;
  margin: 0 auto 40px;
}
.dh-countdown-grid > div {
  border-block: 1px solid var(--dh-accent);
  padding: 20px 4px;
}
.dh-countdown-grid strong {
  font: 400 clamp(30px, 8vw, 64px)/1.2 var(--dh-display);
  display: block;
  color: var(--dh-accent);
  font-variant-numeric: tabular-nums;
}
.dh-countdown-grid span {
  font-size: 8px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.dh-celebrate-status {
  min-height: 32px;
  font: 22px var(--dh-script);
  padding-top: 14px;
}
.dh-petal-shower {
  position: fixed;
  inset: 0;
  z-index: 20;
  pointer-events: none;
  overflow: hidden;
}
.dh-petal-shower img {
  position: absolute;
  top: 0;
  left: 0;
  width: 28px;
  height: 40px;
  object-fit: contain;
}
.dh-closing {
  position: relative;
  isolation: isolate;
  padding: 0 0 max(40px, calc(var(--dh-controls-height, 44px) + 28px));
  background: var(--dh-wine);
  color: var(--dh-champagne);
  overflow: hidden;
  text-align: center;
  min-height: 0;
}
.dh-mountains {
  position: absolute;
  inset: 0;
  width: 100% !important;
  height: 100% !important;
  object-fit: cover !important;
  opacity: 0.75;
}
.dh-closing-temple {
  position: absolute;
  left: 10%;
  width: 80% !important;
  height: 94% !important;
  top: 0;
  filter: sepia(0.9) saturate(0.75);
  z-index: 1;
  object-position: center bottom;
}
.dh-closing-pattern {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 40% !important;
  height: 220px !important;
  opacity: 0.12;
}
.dh-mountains-front {
  position: absolute;
  left: -5%;
  bottom: -6%;
  width: 110% !important;
  height: 42% !important;
  object-fit: cover !important;
  object-position: center top;
  z-index: 2;
}
.dh-closing-copy {
  position: relative;
  z-index: 3;
  max-width: 660px;
  margin: auto;
  padding: 12px 28px 0;
}
.dh-closing h2 {
  font-size: clamp(30px, 6vw, 50px);
  line-height: 1.2;
  margin: 16px auto 24px;
  max-width: 19ch;
}
.dh-signature {
  font: clamp(34px, 8vw, 48px)/1.3 var(--dh-script);
  margin: 18px 0 !important;
  overflow-wrap: anywhere;
}
.dh-closing-copy > p:not(.dh-signature):not(.dh-eyebrow) {
  font-size: 14px;
  margin-top: 20px;
  line-height: 1.9;
}
.dh-closing-copy > a {
  display: block;
  min-height: 44px;
  width: fit-content;
  margin: 16px auto 0;
  text-underline-offset: 5px;
  font-size: 13px;
}
.dh-brand {
  font-size: 10px !important;
  letter-spacing: 0.08em;
  margin-top: 30px !important;
  opacity: 0.9;
}
.dh-controls {
  position: fixed;
  right: 12px;
  bottom: max(12px, env(safe-area-inset-bottom));
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 6px;
  max-width: calc(100% - 24px);
  flex-wrap: wrap;
  justify-content: flex-end;
  pointer-events: none;
}
.dh-controls > * {
  pointer-events: auto;
}
.dh-controls button,
.dh-controls select {
  border: 1px solid var(--dh-champagne);
  border-radius: 2px;
  background: var(--dh-wine);
  color: var(--dh-champagne);
  min-height: 44px;
  max-width: 180px;
  padding: 8px 12px;
  font-size: 10px;
}
.dh-controls select {
  max-width: 150px;
}
.dh-audio button {
  display: flex;
  gap: 8px;
  align-items: center;
}
.dh-audio p {
  background: var(--dh-background);
  color: var(--dh-ink);
  max-width: 200px;
  font-size: 11px;
  padding: 8px;
}
.dh-controls button:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.dh[data-motion="on"][data-clouds="true"] .dh-clouds {
  animation: dh-cloud-drift 30s ease-in-out infinite alternate;
}
.dh[data-motion="on"] .dh-opening-copy > p {
  animation: dh-enter 0.8s both;
}
@keyframes dh-enter {
  from {
    opacity: 0;
    translate: 0 10px;
  }
  to {
    opacity: 1;
    translate: 0 0;
  }
}
@keyframes dh-cloud-drift {
  from {
    translate: -2% 0;
  }
  to {
    translate: 5% 0;
  }
}
.dh[data-reduced="true"] .dh-opening,
.dh[data-reduced="true"] .dh-grand-scene {
  height: auto;
}
.dh[data-reduced="true"] .dh-opening-sticky,
.dh[data-reduced="true"] .dh-grand-sticky {
  position: relative;
  min-height: 100svh;
}
.dh[data-motion="off"] * {
  animation: none !important;
  transition: none !important;
}
@media (min-width: 700px) {
  .dh-opening-copy h1 {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 20px;
    font-size: clamp(24px, var(--dh-name-desktop-size, 8vw), 110px);
  }
  .dh-opening-copy h1 em {
    font-size: 34px;
  }
  .dh-opening-copy > .dh-eyebrow:first-child {
    max-width: none;
  }
  .dh-opening-copy {
    top: 9%;
  }
  .dh-gopuram {
    width: 80%;
    left: 10%;
    height: 80%;
    bottom: -12%;
  }
  .dh-greenery {
    height: 24%;
    bottom: -10%;
  }
  .dh-letter {
    padding: 0 0 90px;
  }
  .dh-letter-message {
    font-size: 15px;
  }
  .dh-family > p:not(.dh-and):not(.dh-eyebrow) {
    font-size: 14px;
  }
  .dh-letter-content > p:last-child {
    font-size: 14px;
  }
  .dh-event {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 60px;
    padding: 50px 48px 80px;
  }
  .dh-event-copy > p {
    font-size: 15px;
  }
  .dh-portrait-pair,
  .dh-gallery-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 40px;
  }
  .dh-grand-copy h2 {
    max-width: none;
  }
  .dh-grand-temple {
    width: 90%;
    left: 5%;
    height: 90%;
    opacity: 0.65;
  }
  .dh-mandapam {
    width: 80%;
    left: 10%;
    height: 76%;
  }
  .dh-wedding-couple {
    width: 28%;
    left: 36%;
    height: 38%;
    bottom: 9%;
  }
  .dh-banana {
    width: 110%;
    left: -5%;
    height: 80%;
  }
  .dh-lamps {
    width: 76%;
    left: 12%;
    height: 48%;
  }
  .dh-lotus {
    width: 110%;
    left: -5%;
    height: 30%;
    bottom: -4%;
  }
  .dh-closing-copy {
    padding-top: 24px;
  }
  .dh-closing-temple {
    width: 60% !important;
    left: 20%;
    height: 100% !important;
  }
  .dh-closing-pattern {
    width: 35% !important;
  }
  .dh-controls {
    right: 20px;
    bottom: max(20px, env(safe-area-inset-bottom));
  }
}
@media (min-width: 1200px) {
  .dh-letter {
    max-width: 900px;
  }
  .dh-event {
    gap: 100px;
  }
  .dh-grand-copy {
    top: 7%;
  }
  .dh-grand-copy > p:last-child {
    max-width: none;
  }
  .dh-opening-copy h1 {
    font-size: clamp(24px, var(--dh-name-desktop-size, 8vw), 110px);
  }
  .dh-gopuram {
    height: 86%;
    bottom: -15%;
  }
  .dh-portraits,
  .dh-gallery {
    padding-inline: 8%;
  }
  .dh-story {
    padding-top: 140px;
  }
}
@media (max-width: 359px) {
  .dh-opening-copy h1 {
    font-size: clamp(24px, var(--dh-name-size, 13vw), 42px);
  }
  .dh-letter {
    padding-inline:0;
  }
  .dh-letter h2 {
    font-size: 30px;
  }
  .dh-countdown-grid {
    gap: 4px;
  }
  .dh-controls button {
    font-size: 9px;
    padding-inline: 9px;
  }
}
@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  .dh * {
    animation: none !important;
    transition: none !important;
  }
  .dh-opening,
  .dh-grand-scene {
    height: auto;
  }
  .dh-opening-sticky,
  .dh-grand-sticky {
    position: relative;
    min-height: 100svh;
  }
  .dh-petal-shower {
    display: none;
  }
}

/* Mobile composition: contrast first, natural artwork proportions, flowing copy. */
.dh-opening-shade {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background: linear-gradient(
    180deg,
    #042b50d9 0%,
    #063b689e 30%,
    #07538a38 58%,
    transparent 76%,
    #102f3b80 100%
  );
}
.dh-greenery img {
  object-fit: cover;
  object-position: center bottom;
}
.dh-letter-frame {
  position: absolute;
  inset: 0;
  pointer-events: none;
  container-type: inline-size;
}
.dh-letter-crown {
  position: absolute;
  inset: 0 0 auto;
  height: 47cqw;
  overflow: hidden;
  margin: 0;
}
.dh-arch-pillar {
  position: absolute;
  top: 47cqw;
  bottom: 0;
  width: 21%;
  overflow: hidden;
}
.dh-arch-left {
  left: 0;
}
.dh-arch-right {
  right: 0;
}
.dh .dh-arch-pillar img {
  position: absolute;
  bottom: 0;
  width: 476.191% !important;
  max-width: none;
  height: 150% !important;
  object-fit: fill;
}
.dh-arch-left img {
  left: 0;
}
.dh-arch-right img {
  right: 0;
}

.dh-letter-more {
  display: none;
}
.dh-closing-art {
  position: relative;
  isolation: isolate;
  height: clamp(300px, 54svh, 540px);
  overflow: hidden;
  mask-image: linear-gradient(#000 78%, transparent 100%);
  -webkit-mask-image: linear-gradient(#000 78%, transparent 100%);
}
.dh-motion-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.dh-controls button,
.dh-controls select {
  min-width: 44px;
}

@media (max-width: 699px) {
  .dh-letter h2 {
    font-size: clamp(30px, 8vw, 42px);
  }
  .dh-letter .dh-family h3 {
    font-size: clamp(24px, 6vw, 32px);
  }
  .dh-letter-message,
  .dh-family > p:not(.dh-and):not(.dh-eyebrow) {
    font-size: 13px;
    line-height: 1.65;
  }
  .dh-letter .dh-blessing {
    font-size: 16px;
    line-height: 1.5;
  }
  .dh-letter .dh-family {
    margin-top: 20px;
  }
  .dh-letter .dh-letter-date {
    font-size: 17px;
  }

  .dh-family-detail,
  .dh-letter-closing {
    display: none;
  }
  .dh-letter-more {
    display: block;
    margin: 20px auto 0;
    border-top: 1px solid var(--dh-accent);
    max-width: 36ch;
    font-size: 13px;
  }
  .dh-letter-more summary {
    min-height: 44px;
    align-content: center;
    cursor: pointer;
    font-size: 12px;
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .dh-letter-more p {
    margin: 12px 0;
    line-height: 1.7;
  }
  .dh-letter-content > .dh-eyebrow {
    display: none;
  }
  .dh-letter-content .dh-family-detail {
    display: none;
  }
  .dh-controls .dh-motion-toggle {
    width: 44px;
    padding: 0;
  }
  .dh-motion-toggle > span {
    display: none;
  }
  .dh-controls .dh-audio button {
    width: 44px;
    padding: 0;
    justify-content: center;
  }
  .dh-audio button > span:last-child {
    display: none;
  }
  .dh-controls select {
    max-width: 155px;
  }
  .dh-section-heading {
    margin-bottom: 32px;
  }
  .dh-event {
    padding: 24px 24px 44px;
  }
  .dh-event-art {
    max-width: 310px;
    aspect-ratio: 1;
  }
  .dh-grand-copy h2 {
    font-size: 30px;
  }
  .dh-grand-copy > p:last-child {
    font-size: 13px;
  }
  .dh-story {
    padding: 72px 24px 160px;
    min-height: 0;
  }
  .dh-story h2 {
    font-size: 36px;
    margin: 20px 0 24px;
  }
  .dh-temple-silhouette {
    height: 130px !important;
  }
  .dh-portraits,
  .dh-gallery,
  .dh-countdown {
    padding: 60px 24px;
  }
  .dh-closing-copy > .dh-eyebrow {
    font-size: 9px;
    letter-spacing: 0.1em;
  }
}
@media (max-height: 600px) {
  .dh-opening {
    height: auto;
  }
  .dh-opening-sticky {
    position: relative;
    height: 620px;
    min-height: 620px;
  }
  .dh-opening-copy {
    top: 36px;
  }
  .dh-gopuram {
    height: 66%;
  }
}
`;
