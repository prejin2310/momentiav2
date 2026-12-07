"use client";

import "./theme-toggle.css";
import { appConfig } from "@repo/config";
import { Select } from "../components/Select.jsx";
import { useTheme } from "./ThemeProvider.jsx";
import { Sun, Moon, Monitor } from "lucide-react";

export function ThemeToggle({
  label = appConfig.theme.toggleLabel,
  variant = "select",
  ...props
}) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const icons = { light: Sun, dark: Moon, system: Monitor };
  if (variant === "toggle") {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    const choice = appConfig.theme.options.find(
      (option) => option.value === next,
    );
    const Icon = icons[next];
    return (
      <button
        {...props}
        type="button"
        className="icon-button theme-toggle-direct"
        aria-label={`${label}: ${choice.label}`}
        title={`${label}: ${choice.label}`}
        onClick={() => setTheme(next)}
      >
        <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
      </button>
    );
  }
  if (variant === "menu") {
    const ActiveIcon = icons[resolvedTheme];
    return (
      <details
        className="theme-menu"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            event.currentTarget.open = false;
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }
        }}
      >
        <summary className="icon-button" aria-label={label} title={label}>
          <ActiveIcon size={20} aria-hidden="true" />
        </summary>
        <div className="theme-menu-options" role="group" aria-label={label}>
          {appConfig.theme.options.map((option) => {
            const Icon = icons[option.value];
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={theme === option.value}
                onClick={(event) => {
                  setTheme(option.value);
                  const details = event.currentTarget.closest("details");
                  details.open = false;
                  details.querySelector("summary")?.focus();
                }}
              >
                <Icon size={18} aria-hidden="true" />
                {option.label}
              </button>
            );
          })}
        </div>
      </details>
    );
  }
  if (variant === "compact") {
    const choices = appConfig.theme.options;
    const current = choices.findIndex((choice) => choice.value === theme);
    const next = choices[(current + 1) % choices.length];
    const Icon = { light: Sun, dark: Moon, system: Monitor }[theme];
    return (
      <button
        {...props}
        type="button"
        className="icon-button theme-toggle-compact"
        aria-label={`${label}: ${choices[current].label}. ${next.label}`}
        title={`${label}: ${choices[current].label}`}
        onClick={() => setTheme(next.value)}
      >
        <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
      </button>
    );
  }
  return (
    <Select
      {...props}
      label={label}
      value={theme}
      onChange={(event) => setTheme(event.target.value)}
    >
      {appConfig.theme.options.map(({ value, label: optionLabel }) => (
        <option key={value} value={value}>
          {optionLabel}
        </option>
      ))}
    </Select>
  );
}
