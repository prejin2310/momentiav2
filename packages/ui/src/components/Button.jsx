"use client";

import { Loader } from "./Loader.jsx";
import "./button.css";

/**
 * @param {import('react').ButtonHTMLAttributes<HTMLButtonElement> & {
 * variant?: 'primary' | 'outline' | 'ghost', size?: 'sm' | 'md' | 'lg',
 * loading?: boolean, icon?: import('react').ReactNode, appName?: string,
 * tone?: 'yellow',
 * appearance?: 'default' | 'paper',
 * href?: string
 * }} props
 */
export function Button({
  children,
  className = "",
  variant = "primary",
  size = "md",
  tone,
  appearance = "default",
  loading = false,
  disabled,
  icon,
  appName,
  onClick,
  type = "button",
  href,
  ...props
}) {
  // Retain the existing starter demo until the page is replaced.
  const handleClick =
    onClick ??
    (appName ? () => alert(`Hello from your ${appName} app!`) : undefined);
  const Element = href ? "a" : "button";
  const inactive = disabled || loading;
  return (
    <Element
      {...props}
      {...(href
        ? {
            href: inactive ? undefined : href,
            "aria-disabled": inactive || undefined,
          }
        : { type, disabled: inactive })}
      className={`momentia-button ${className}`}
      data-variant={variant}
      data-size={size}
      data-tone={tone}
      data-appearance={appearance}
      aria-busy={loading || undefined}
      onClick={handleClick}
    >
      {loading ? <Loader /> : icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </Element>
  );
}
