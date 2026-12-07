"use client";

import { useId } from "react";
import { FieldFrame } from "./FieldFrame.jsx";

/** @param {import('react').TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string, error?: string, description?: string, endAction?: import("react").ReactNode, variant?: "default"|"compact" }} props */
export function Textarea({
  label,
  endAction,
  variant,
  error,
  description,
  id,
  className = "",
  "aria-describedby": describedBy,
  ...props
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  return (
    <FieldFrame
      label={label}
      htmlFor={inputId}
      endAction={endAction}
      variant={variant}
      className={className}
      hint={(error || description) && <p id={hintId}>{error || description}</p>}
    >
      <textarea
        {...props}
        id={inputId}
        className="momentia-input"
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={
          [describedBy, (error || description) && hintId]
            .filter(Boolean)
            .join(" ") || undefined
        }
      />
    </FieldFrame>
  );
}
