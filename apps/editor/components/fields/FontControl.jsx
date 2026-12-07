"use client";
import { StyledSelect as Select } from "@repo/ui/components";
export function FontControl({ value, safeValue, onChange, field, inputProps }) {
  return (
    <Select
      {...inputProps}
      value={value ?? field.default}
      style={{ fontFamily: safeValue }}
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
