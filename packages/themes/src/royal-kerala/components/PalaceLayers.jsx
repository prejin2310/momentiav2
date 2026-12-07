import { RasterDecoration } from "../../components/RasterDecoration.jsx";

export function HangingLamp({ assets, flames, side }) {
  return (
    <div className={`rk-lamp rk-lamp-${side}`} aria-hidden="true">
      <RasterDecoration src={assets.lamp} eager />
      {flames &&
        assets.flame &&
        ["left", "right"].map((position) => (
          <RasterDecoration
            key={position}
            src={assets.flame}
            className={`rk-flame rk-flame-${position}`}
            eager
          />
        ))}
    </div>
  );
}

/** Each decoration remains independently replaceable and independently animated. */
export function PalaceLayers({ assets, decorations, opening = false }) {
  return (
    <div className="rk-palace-layers" aria-hidden="true">
      {decorations.arch && (
        <RasterDecoration src={assets.arch} className="rk-wood-arch" eager />
      )}
      {decorations.lamps &&
        ["left", "right"].map((side) => (
          <HangingLamp
            key={side}
            assets={assets}
            flames={decorations.flames}
            side={side}
          />
        ))}
      {decorations.pots &&
        ["left", "right"].map((side) => (
          <RasterDecoration
            key={side}
            src={assets.pot}
            className={`rk-pot rk-pot-${side}`}
            eager={opening}
            parallax={!opening}
          />
        ))}
    </div>
  );
}

export function Petals({ src, count }) {
  if (!src) return null;
  return (
    <div className="rk-petals" aria-hidden="true">
      {Array.from(
        { length: Math.max(0, Math.min(14, Math.floor(Number(count) || 0))) },
        (_, index) => (
          <RasterDecoration
            key={index}
            src={src}
            style={{
              "--petal-x": `${(index * 31 + 9) % 100}%`,
              "--petal-delay": `${-index * 2.7}s`,
              "--petal-duration": `${15 + (index % 5) * 2}s`,
              "--petal-size": `${12 + (index % 3) * 4}px`,
            }}
          />
        ),
      )}
    </div>
  );
}

export function Greeting({ copy, decorations }) {
  return (
    <>
      {decorations.religiousSymbol && copy.religiousSymbol && (
        <p className="rk-symbol">{copy.religiousSymbol}</p>
      )}
      {decorations.greeting && copy.greeting && (
        <p className="rk-greeting" lang={copy.greetingLanguage}>
          {copy.greeting}
        </p>
      )}
    </>
  );
}

export function CoupleNames({
  people,
  conjunction,
  as: Tag = "h2",
  className = "",
}) {
  return (
    <Tag className={`rk-names ${className}`}>
      <span>{people[0].name}</span>
      <i>{conjunction}</i>
      <span>{people[1].name}</span>
    </Tag>
  );
}

export function RoyalHeading({ copy }) {
  return (
    <header className="rk-section-heading" data-reveal>
      <p className="rk-eyebrow">{copy.eyebrow}</p>
      <h2>{copy.title}</h2>
      <span className="rk-ornament" aria-hidden="true">
        ✦
      </span>
    </header>
  );
}
