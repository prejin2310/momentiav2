"use client";
import { TextField } from "@repo/ui/components";
export function UrlControl({ value, onChange, inputProps }) {
  return (
    <TextField
      {...inputProps}
      type="url"
      inputMode="url"
      autoCapitalize="none"
      spellCheck={false}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
