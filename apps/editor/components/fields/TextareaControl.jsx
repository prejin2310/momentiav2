"use client";
import { Textarea } from "@repo/ui/components";
export function TextareaControl({ value, onChange, field, inputProps }) {
  return (
    <Textarea
      {...inputProps}
      rows={field.rows ?? 3}
      maxLength={field.maxLength}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
