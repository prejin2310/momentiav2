"use client";
import { TextField, Slider } from "@repo/ui/components";
export function NumberControl({ value, onChange, field, inputProps }) {
  if (field.control === "slider")
    return (
      <Slider
        {...inputProps}
        value={typeof value === "number" ? value : (field.min ?? 0)}
        min={field.min}
        max={field.max}
        step={field.step}
        formatValue={
          field.display === "percent"
            ? (number) => `${Math.round(number * 100)}%`
            : String
        }
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    );
  return (
    <TextField
      {...inputProps}
      type="number"
      min={field.min}
      max={field.max}
      step={field.step ?? "any"}
      value={value ?? ""}
      onChange={(event) =>
        onChange(event.target.value === "" ? "" : Number(event.target.value))
      }
    />
  );
}
