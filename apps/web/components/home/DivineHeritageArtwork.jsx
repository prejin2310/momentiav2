import Image from "next/image";
import "./divine-heritage-artwork.css";
/** Static catalog preview uses the actual scene layers and live editable text. */
export function DivineHeritageArtwork({
  design,
  draft,
  priority = false,
  className = "",
}) {
  const details = draft ?? design.demo;
  return (
    <div
      className={`divine-heritage-artwork ${className}`}
      role="img"
      aria-label={`${design.name}: ${details.names}, ${details.dateLabel ?? design.demo.dateLabel}`}
    >
      <div className="divine-heritage-artwork-stage" aria-hidden="true">
        <Image
          src="/invitations/divine-heritage/sky.webp"
          alt=""
          fill
          sizes="(max-width:768px) 80vw,400px"
          priority={priority}
          className="divine-heritage-artwork-sky"
        />
        <div className="divine-heritage-artwork-copy">
          <span>{details.introduction}</span>
          <strong>{details.names}</strong>
          <span>{details.dateLabel ?? design.demo.dateLabel}</span>
        </div>
        <Image
          src="/invitations/divine-heritage/temple.webp"
          alt=""
          fill
          sizes="(max-width:768px) 80vw,400px"
          priority={priority}
          className="divine-heritage-artwork-temple"
        />
        <Image
          src="/invitations/divine-heritage/greenery.webp"
          alt=""
          fill
          sizes="(max-width:768px) 80vw,400px"
          className="divine-heritage-artwork-greenery"
        />
      </div>
    </div>
  );
}
