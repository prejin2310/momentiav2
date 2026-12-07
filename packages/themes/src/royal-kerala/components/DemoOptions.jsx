"use client";

import { useState } from "react";
import { paletteOptions } from "../palettes.js";

/** Preview-only controls; never rendered in a real invitation. */
export function DemoOptions({
  copy,
  paletteId,
  onPalette,
  locale,
  onLocale,
  order,
  onOrder,
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <aside className="rk-demo" aria-label={copy.description}>
      <button
        type="button"
        className="rk-demo-toggle"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        aria-controls="rk-demo-options"
      >
        <span>{copy.title}</span>
        <span>{expanded ? copy.collapse : copy.expand}</span>
        <span aria-hidden="true">{expanded ? "−" : "+"}</span>
      </button>
      {expanded && (
        <div id="rk-demo-options" className="rk-demo-options">
          <fieldset>
            <legend>{copy.theme}</legend>
            <div className="rk-swatches">
              {paletteOptions.map((palette) => (
                <button
                  type="button"
                  key={palette.id}
                  onClick={() => onPalette(palette.id)}
                  aria-pressed={paletteId === palette.id}
                  title={palette.name}
                  aria-label={palette.name}
                >
                  <span
                    style={{ background: palette.color }}
                    aria-hidden="true"
                  />
                  <span>{palette.name}</span>
                  <span aria-hidden="true">
                    {paletteId === palette.id ? "✓" : ""}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
          <label>
            {copy.language}
            <select
              value={locale}
              onChange={(event) => onLocale(event.target.value)}
            >
              <option value="en-IN">{copy.english}</option>
              <option value="ml-IN">{copy.malayalam}</option>
            </select>
          </label>
          <label>
            {copy.order}
            <select
              value={order}
              onChange={(event) => onOrder(event.target.value)}
            >
              <option value="bride-first">{copy.brideFirst}</option>
              <option value="groom-first">{copy.groomFirst}</option>
            </select>
          </label>
        </div>
      )}
    </aside>
  );
}
