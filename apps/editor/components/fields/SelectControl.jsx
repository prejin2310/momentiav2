"use client";
import { StyledSelect as Select } from "@repo/ui/components";
export function SelectControl({ value, onChange, field, inputProps }) {
  return (
    <Select
      {...inputProps}
      value={value ?? field.default ?? ""}
      onChange={(event) => onChange(event.target.value)}
    >
      {field.options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Select>
  );
}
