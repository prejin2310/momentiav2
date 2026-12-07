"use client";
import { useId } from "react";
import "./checkbox.css";

/** Native controlled checkbox; switch styling retains keyboard and label semantics.
 * @param {import('react').InputHTMLAttributes<HTMLInputElement> & {label: string, description?: string, variant?: 'checkbox'|'switch'}} props
 */
export function Checkbox({
  label,
  description,
  variant = "checkbox",
  id,
  className = "",
  ...props
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <label
      htmlFor={inputId}
      className={`momentia-checkbox ${className}`}
      data-variant={variant}
    >
      <span>
        <span className="momentia-checkbox-label">{label}</span>
        {description && <small id={`${inputId}-hint`}>{description}</small>}
      </span>
      <input
        {...props}
        id={inputId}
        type="checkbox"
        role={variant === "switch" ? "switch" : undefined}
        aria-describedby={description ? `${inputId}-hint` : undefined}
      />
    </label>
  );
}
