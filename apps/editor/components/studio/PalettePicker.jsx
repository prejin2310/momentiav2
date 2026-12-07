"use client";
import { Check } from "lucide-react";
import { studioContent as copy } from "@repo/content";

export function PalettePicker({
  palettes = {},
  options,
  label = copy.inspector.palette,
  selected,
  onChange,
}) {
  return (
    <fieldset className="studio-palette-picker">
      <legend>{label}</legend>
      <div>
        {(options
          ? options.map((option) => ({
              id: option.value,
              name: option.label,
              colours: option.colours,
            }))
          : Object.values(palettes)
        ).map((palette) => {
          const colours =
            palette.colours ??
            [
              ...new Set(
                Object.entries(palette)
                  .filter(
                    ([, value]) =>
                      typeof value === "string" && /^#[\da-f]{6}$/i.test(value),
                  )
                  .map(([, value]) => value),
              ),
            ].slice(0, 4);
          return (
            <button
              key={palette.id}
              type="button"
              aria-pressed={selected === palette.id}
              onClick={() => onChange(palette.id)}
            >
              <span className="studio-palette-colours" aria-hidden="true">
                {colours.map((colour) => (
                  <i key={colour} style={{ background: colour }} />
                ))}
              </span>
              <span className="studio-palette-label">
                {palette.name}
                {selected === palette.id && (
                  <Check size={14} aria-hidden="true" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
