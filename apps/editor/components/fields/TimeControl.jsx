"use client";
import { TextField } from "@repo/ui/components";
export function TimeControl({ value, onChange, inputProps }) {
  return (
    <TextField
      {...inputProps}
      type="time"
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}
