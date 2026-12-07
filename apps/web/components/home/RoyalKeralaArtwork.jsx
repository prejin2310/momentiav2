import Image from "next/image";
import "./royal-kerala-artwork.css";

const base = "/invitations/royal-kerala";

/** Catalog-only composition of the real template assets, with editable HTML copy. */
export function RoyalKeralaArtwork({
  design,
  draft,
  priority = false,
  className = "",
}) {
  const details = draft ?? design.demo;
  return (
    <div
      className={`royal-kerala-artwork ${className}`}
      role="img"
      aria-label={`${design.name}: ${details.names}, ${design.demo.dateLabel}`}
    >
      <div className="royal-kerala-artwork-stage" aria-hidden="true">
        <Image
          src={`${base}/arch-sandalwood.webp`}
          alt=""
          fill
          sizes="(max-width: 768px) 80vw, 400px"
          priority={priority}
          className="royal-kerala-artwork-arch"
        />
        <div className="royal-kerala-artwork-copy">
          <span>{details.introduction}</span>
          <strong>{details.names}</strong>
          <em>{details.headline}</em>
          <span>{details.dateLabel}</span>
          <span>{details.venue}</span>
        </div>
        {["left", "right"].map((side) => (
          <div
            key={side}
            className={`royal-kerala-artwork-lamp royal-kerala-artwork-${side}`}
          >
            <Image src={`${base}/lamp.webp`} alt="" fill sizes="60px" />
          </div>
        ))}
        {["left", "right"].map((side) => (
          <div
            key={side}
            className={`royal-kerala-artwork-pot royal-kerala-artwork-${side}`}
          >
            <Image src={`${base}/pot.webp`} alt="" fill sizes="120px" />
          </div>
        ))}
      </div>
    </div>
  );
}
