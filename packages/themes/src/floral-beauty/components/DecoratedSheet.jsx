import {
  RasterDecoration,
  RasterArch,
} from "../../components/RasterDecoration.jsx";

export function DecorativeBorder({ assets, className = "" }) {
  if (!assets.border) return null;
  return (
    <img
      className={`fb-ornamental-divider ${className}`}
      src={assets.border}
      alt=""
      aria-hidden="true"
      loading="lazy"
    />
  );
}

/** Layered stationery shared by the opening letter, invitation and closing. */
export function DecoratedSheet({
  children,
  assets,
  decorations,
  className = "",
  lamps = false,
  ...props
}) {
  return (
    <div className={`fb-sheet ${className}`} {...props}>
      {decorations.corners && (
        <>
          <RasterDecoration
            src={assets.corner}
            className="fb-corner fb-corner-left"
            eager
          />
          <RasterDecoration
            src={assets.corner}
            className="fb-corner fb-corner-right"
            eager
          />
        </>
      )}
      {decorations.garlands && (
        <>
          <RasterDecoration
            src={assets.garland}
            className="fb-garland fb-garland-left"
            eager
          />
          <RasterDecoration
            src={assets.garland}
            className="fb-garland fb-garland-right"
            eager
          />
        </>
      )}
      <RasterArch className="fb-letter">
        {decorations.mandala && (
          <RasterDecoration src={assets.mandala} className="fb-mandala" />
        )}
        <div className="fb-letter-body">{children}</div>
      </RasterArch>
      {decorations.lotus && (
        <>
          <RasterDecoration
            src={assets.lotus}
            className="fb-lotus fb-lotus-left"
            parallax
          />
          <RasterDecoration
            src={assets.lotus}
            className="fb-lotus fb-lotus-right"
            parallax
          />
        </>
      )}
      {lamps && decorations.lamps && (
        <>
          <RasterDecoration
            src={assets.lamp}
            className="fb-sheet-lamp fb-sheet-lamp-left"
          />
          <RasterDecoration
            src={assets.lamp}
            className="fb-sheet-lamp fb-sheet-lamp-right"
          />
        </>
      )}
    </div>
  );
}

export function FlowerPetals({ src, count = 9 }) {
  if (!src) return null;
  const safeCount = Math.max(0, Math.min(16, Math.floor(Number(count) || 0)));
  return (
    <div className="fb-petals" aria-hidden="true">
      {Array.from({ length: safeCount }, (_, index) => (
        <img
          key={index}
          src={src}
          alt=""
          style={{
            "--petal-left": `${(index * 37 + 9) % 100}%`,
            "--petal-delay": `${-index * 2.3}s`,
            "--petal-duration": `${15 + (index % 5) * 2}s`,
            "--petal-size": `${12 + (index % 4) * 4}px`,
            "--petal-drift": `${index % 2 ? -44 : 44}px`,
          }}
        />
      ))}
    </div>
  );
}
