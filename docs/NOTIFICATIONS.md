# Momentia notifications

Momentia uses [`goey-toast`](https://www.npmjs.com/package/goey-toast), verified
against its [official repository](https://github.com/anl331/goey-toast) and npm
registry before installation. The installed 0.6.0 package declares React and
React DOM >=18 and Framer Motion >=10, compatible with this workspace's React 19.
It is installed in `@repo/ui` with its motion peer, not separately in applications.

## Integration boundary

`packages/ui/src/components/ToastProvider.jsx` owns the third-party component,
required stylesheet, scoped theme CSS, positioning, and motion configuration.
`packages/ui/src/utils/toast.js` owns the vendor API; `create-toast.js` applies
central message and deduplication policy. Use shared exports:

```jsx
import { ToastProvider } from "@repo/ui/components";
import { toast } from "@repo/ui/utils";
```

Mount ToastProvider exactly once inside the application's ThemeProvider and brand
scope. Both existing root layouts do this. Future editor/admin roots must use the
same arrangement; never mount a provider in a page or section. Shared ESLint rules
restrict direct Gooey Toast and Sonner imports to the provider and facade.

## Supported notifications

```js
toast.success("changesSaved");
toast.error("saveFailed");
toast.warning("invalidDetails");
toast.validation("invalidEmail"); // warning presentation, validation catalog
toast.info("information");

const id = toast.loading("working");
// For manual workflows, dismiss explicitly when the work finishes.
toast.dismiss(id);

const operation = toast.promise(() => saveChanges(), {
  id: "save-invitation",
  loading: "working",
  success: "changesSaved",
  error: "saveFailed",
});
const result = await operation.promise;
```

`saveChanges` represents application-owned business logic, not a shared UI API.
Promise calls return `{ id, promise }`; the promise retains the original result
or rejection for the caller. Handle rejection in the application's workflow.
Pass a factory to prevent duplicate work from starting; an already-running promise
cannot be stopped by notification deduplication. A loading toast stays until it is
resolved by the promise flow or explicitly dismissed in manual flows.

Success messages resolve from `success-messages.js`, errors from
`error-messages.js`, and warnings/validation from `validation-messages.js` in
`@repo/config`. Information/loading copy, short status headings, default duration, and visible
count live in `appConfig.notifications`. Safe catalog messages render as expandable
bodies under the short headings so long messages remain readable on mobile. Pass catalog keys or exact catalogued
message values. Add new approved copy to the catalog before using it. Unknown
errors, Error objects, unrecognized strings, and unsupported rich-content options
fall back to safe catalog messages; backend text and arbitrary descriptions are
never forwarded to the renderer.

Notifications with the same type and resolved message are deduplicated while
active or queued. Supply an `id` to identify a distinct operation; callers with
the same type and explicit ID share a notification even if their message changes.
Promise operations with the same explicit ID share `{ id, promise }`. Use separate
IDs for distinct concurrent operations. Dismiss using the returned notification ID,
or call `toast.dismiss()` to dismiss all. Lifecycle cleanup permits future messages
after dismissal or auto-close. `duration` and `onDismiss` are supported for ordinary
notifications; promise settlement uses the shared display duration.

## Themes, accessibility, and motion

The provider follows Momentia's resolved Light/Dark theme, including live System
changes. Its CSS maps public `--gooey-*` variables to semantic design tokens;
existing visible notifications update without being recreated. Invitation themes
are unaffected. Success, error, and warning colors are paired semantic tokens,
with accompanying icons and text rather than color alone.

Use bottom-center positioning with responsive width and safe-area offset. The
close button remains visible with a 44px target; Escape and mobile swipe dismissal
are enabled. The library supplies polite status and assertive error/warning live
announcements. Keep important form errors inline as well; a toast is supplemental.

`src/animations/toast-motion.js` centralizes the subtle preset and disabled spring
bounce. The library owns morph timing and watches reduced motion; MotionConfig
and shared scoped CSS also respect reduced motion. Notification sounds and
timestamps are disabled. Avoid per-page animation overrides and per-toast styling
that bypasses semantic tokens.

## Verification

```sh
npm run test --workspace=@repo/ui
npm run lint
npm run build
```

Lifecycle tests cover deduplication, catalog mapping, safe fallback, original
promise results/errors, loading, and late dismissal callbacks. Browser checks
should cover rendering, live theme updates, mobile bounds, visible keyboard
dismissal, loading/settlement, auto-close, and reduced motion. Do not add permanent
demo pages or expose test hooks on application globals to verify notifications.
