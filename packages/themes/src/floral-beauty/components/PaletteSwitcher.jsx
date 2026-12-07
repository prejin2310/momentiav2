import { paletteOptions } from "../palettes.js";

/** Demo-only presentation controls update props/state without persisting preferences. */
export function PaletteSwitcher({
  copy,
  paletteId,
  nameOrder,
  onPaletteChange,
  onOrderChange,
  paused,
  onToggleMotion,
}) {
  return (
    <aside className="fb-palette-tray" aria-label={copy.choosePalette}>
      <div className="fb-palette-heading">
        <span>{copy.paletteLabel}</span>
        <button type="button" onClick={onToggleMotion} aria-pressed={paused}>
          {paused ? copy.resumeMotion : copy.pauseMotion}
        </button>
      </div>
      <div className="fb-swatches" role="group" aria-label={copy.choosePalette}>
        {paletteOptions.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onPaletteChange(option.id)}
            aria-pressed={paletteId === option.id}
            aria-label={option.name}
            title={option.name}
          >
            <span style={{ backgroundColor: option.color }} />
          </button>
        ))}
      </div>
      <div className="fb-palette-caption" role="status">
        {paletteOptions.find((option) => option.id === paletteId)?.name}
      </div>
      <div className="fb-name-order" role="group" aria-label={copy.orderLabel}>
        <button
          type="button"
          aria-pressed={nameOrder === "bride-first"}
          onClick={() => onOrderChange("bride-first")}
        >
          {copy.brideFirst}
        </button>
        <button
          type="button"
          aria-pressed={nameOrder === "groom-first"}
          onClick={() => onOrderChange("groom-first")}
        >
          {copy.groomFirst}
        </button>
      </div>
    </aside>
  );
}
