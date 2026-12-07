"use client";
import { TextField } from "@repo/ui/components";
export function DateControl({ value, onChange, field, inputProps }) {
  return (
    <TextField
      {...inputProps}
      type="date"
      min={field.min}
      max={field.max}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
