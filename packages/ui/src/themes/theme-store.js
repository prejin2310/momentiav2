import { appConfig } from "@repo/config";

export const themeSettings = appConfig.theme;
export const systemQuery = "(prefers-color-scheme: dark)";
const listeners = new Set();
let preference;

export function isThemePreference(value) {
  return themeSettings.options.some((option) => option.value === value);
}

export function getThemePreference() {
  if (preference !== undefined) return preference;
  try {
    const stored = localStorage.getItem(themeSettings.storageKey);
    return isThemePreference(stored) ? stored : themeSettings.defaultPreference;
  } catch {
    return themeSettings.defaultPreference;
  }
}

export function getServerThemePreference() {
  return themeSettings.defaultPreference;
}

export function applyTheme(value) {
  const resolved =
    value === "system"
      ? matchMedia(systemQuery).matches
        ? "dark"
        : "light"
      : value;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
}

export function setThemePreference(value) {
  if (!isThemePreference(value)) return;
  preference = value;
  try {
    localStorage.setItem(themeSettings.storageKey, value);
  } catch {
    // Continue with an in-memory preference when storage is unavailable.
  }
  applyTheme(value);
  listeners.forEach((listener) => listener());
}

export function subscribeTheme(listener) {
  listeners.add(listener);
  const handleStorage = (event) => {
    if (event.key !== themeSettings.storageKey && event.key !== null) return;
    preference = undefined;
    applyTheme(getThemePreference());
    listeners.forEach((notify) => notify());
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function subscribeSystemTheme(listener) {
  const media = matchMedia(systemQuery);
  const handleChange = () => {
    if (getThemePreference() === "system") applyTheme("system");
    listener();
  };
  media.addEventListener("change", handleChange);
  return () => media.removeEventListener("change", handleChange);
}

export function getSystemDark() {
  return matchMedia(systemQuery).matches;
}

export function getServerSystemDark() {
  return false;
}
