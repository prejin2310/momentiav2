"use client";
import { TextField } from "@repo/ui/components";
import { studioContent as copy } from "@repo/content";
export function ColourControl({
  value,
  safeValue,
  onChange,
  field,
  inputProps,
}) {
  const colour = /^#[\da-f]{6}$/i.test(safeValue) ? safeValue : field.default;
  return (
    <div className="studio-colour-field">
      <input
        type="color"
        value={colour}
        aria-label={`${copy.fields.color}: ${field.label}`}
        onChange={(event) => onChange(event.target.value)}
      />
      <TextField
        {...inputProps}
        value={value ?? ""}
        maxLength={7}
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
