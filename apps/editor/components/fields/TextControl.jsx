"use client";
import { TextField } from "@repo/ui/components";
export function TextControl({ value, onChange, field, inputProps }) {
  return (
    <TextField
      {...inputProps}
      value={value ?? ""}
      maxLength={field.maxLength}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
