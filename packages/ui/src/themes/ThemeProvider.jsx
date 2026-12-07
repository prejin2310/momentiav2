"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import {
  applyTheme,
  getThemePreference,
  getServerThemePreference,
  setThemePreference,
  subscribeTheme,
  subscribeSystemTheme,
  getSystemDark,
  getServerSystemDark,
} from "./theme-store.js";

const ThemeContext = createContext(null);

/** Wrap application chrome; invitation previews must use an independent scope. */
export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemePreference,
    getServerThemePreference,
  );
  const systemDark = useSyncExternalStore(
    subscribeSystemTheme,
    getSystemDark,
    getServerSystemDark,
  );
  const resolvedTheme =
    theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useEffect(() => {
    // Hydration initially uses the server snapshot; keep the persisted theme.
    applyTheme(getThemePreference());
  }, [theme, systemDark]);

  return (
    <ThemeContext.Provider
      value={{ theme, resolvedTheme, setTheme: setThemePreference }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme requires a ThemeProvider.");
  return context;
}
