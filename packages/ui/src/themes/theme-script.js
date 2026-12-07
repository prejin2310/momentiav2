import { appConfig } from "@repo/config";

// Self-contained so the exact code can run before React and the first paint.
function initializeTheme(settings) {
  let value = settings.defaultPreference;
  try {
    const saved = localStorage.getItem(settings.storageKey);
    if (settings.options.some((option) => option.value === saved))
      value = saved;
  } catch {
    // System preference remains available when persistent storage is blocked.
  }
  const resolved =
    value === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : value;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
}

export const themeInitializationScript = `(${initializeTheme.toString()})(${JSON.stringify(appConfig.theme).replace(/</g, "\\u003c")});`;
