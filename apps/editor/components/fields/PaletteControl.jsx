"use client";
import { PalettePicker } from "../studio/PalettePicker.jsx";
export function PaletteControl({ value, onChange, field }) {
  return (
    <PalettePicker
      selected={value}
      onChange={onChange}
      options={field.options}
      label={field.label}
    />
  );
}
