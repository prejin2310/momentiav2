"use client";
import { Checkbox } from "@repo/ui/components";
export function ToggleControl({ value, onChange, inputProps }) {
  return (
    <Checkbox
      {...inputProps}
      variant="switch"
      checked={Boolean(value)}
      onChange={(event) => onChange(event.target.checked)}
    />
  );
}
