---
name: momentia-motion
description: Implement or update purposeful Momentia UI motion, including shared animation utilities and notification animations across web, Studio, and admin. Use for transitions and reduced-motion behavior while keeping invitation animation identities independent.
---

# Momentia motion

Read [DESIGN.md](../../../DESIGN.md) and the
[component skill](../momentia-components/SKILL.md). Use JavaScript `.js` utilities
and React `.jsx` components only.

Use CSS transitions for simple feedback and `framer-motion` for coordinated state
or layout changes. It is the installed Motion dependency required by Gooey Toast;
avoid introducing another motion package for the same purpose. Reuse
`getMotionConfig` from `@repo/ui/animations` for token-derived transition settings.
Read it after mount and when reduced-motion preferences change. Keep movement
short, animate transform/opacity, and preserve content before JavaScript runs.

Honor reduced motion in CSS and JavaScript, including entrances, layout movement,
spinners, and decorative loops. Use `MotionConfig reducedMotion="user"` and
explicitly remove any remaining movement as appropriate. Keep invitation template
motion independent from application chrome.

## Notifications

Momentia uses `goey-toast` through shared ToastProvider and `toast` exports. Never
create per-page toasters or import Gooey Toast/Sonner in pages or feature code.
Mount ToastProvider once per application inside ThemeProvider and the brand scope.

The reusable library preset lives in
[`toast-motion.js`](../../../packages/ui/src/animations/toast-motion.js). It uses
the subtle preset without spring bounce. The package owns its internal morph
geometry and timing; do not reproduce those animations or add unsupported timing
options. It observes OS reduced-motion changes live. The provider also uses
MotionConfig, and scoped CSS removes spinner and transition animation when reduced
motion is requested. Keep notification sounds off.

Use semantic CSS token mappings for both themes. Preserve live announcements,
keyboard and visible close-button dismissal, mobile safe-area positioning, and
duplicate suppression. Prefer `toast.promise` with a factory for operation
lifecycles; loading remains until settlement or explicit dismissal. Use only
catalogued safe messages and never animate or render raw backend errors.

Run focused toast tests, lint, and production builds after notification changes.
Verify reduced motion and theme updates in a browser. See
[notifications guidance](../../../docs/NOTIFICATIONS.md) for supported API and
verification commands.

## Customer dashboard (Phase 06)

Dashboard filter changes reuse AnimatedSwap and the existing root MotionProvider;
first content remains visible and reduced-motion is respected. Paper buttons use
token-timed hover/press feedback, template artwork has restrained framed hover zoom,
and shared Modal owns dialog entrance/focus behaviour. No scroll reveals, decorative
loops or charts implying unavailable visitor history. Preserve the root toast and
theme providers; do not mount feature-specific providers. Phase 06 explicitly skips
tests/builds/browser/gate verification. See CUSTOMER_DASHBOARD.md for limitations.

## Divine Heritage invitation motion

Its iframe-local useHeritageMotion/useSceneProgress owns passive scroll/rAF cleanup;
MotionValues/useTransform move independent gopuram, greenery and ceremony layers.
Read token timing with shared getMotionConfig, retain visible initial content and
respect OS reduced motion. Pause stops decorative animation without collapsing
scenes; reduced motion uses static scene lengths. Clouds have a visible pause
control, and user-triggered petals stop within five seconds. No host-window scroll
subscription, automatic shower, music autoplay or blocking opening loader. Templates
remain independent from application motion recipes. See DIVINE-HERITAGE.md.

