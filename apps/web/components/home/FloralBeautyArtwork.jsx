import Image from "next/image";
import { getPalette } from "@repo/themes/floral-beauty/palettes";
import "./floral-beauty-artwork.css";

/** Layered HTML thumbnail, using the same independently swappable raster artwork. */
export function FloralBeautyArtwork({
  design,
  draft,
  className = "",
  priority = false,
}) {
  const details = draft ?? design.demo;
  const palette = getPalette(design.paletteId);
  return (
    <div
      className={`invitation-art floral-artwork ${className}`}
      role="img"
      aria-label={`${design.name}: ${details.names}, ${details.dateLabel ?? design.demo.dateLabel}`}
      style={{
        "--floral-arch": palette.arch,
        "--floral-text": palette.text,
        "--floral-accent": palette.accent,
        "--floral-paper": palette.background,
        "--floral-mask": `url("${palette.assets.archMask}")`,
        "--floral-pattern": `url("${palette.assets.paper}")`,
      }}
    >
      <div className="floral-artwork-layers" aria-hidden="true">
        <span className="floral-artwork-arch" />
        <Image
          className="floral-artwork-corner floral-artwork-left"
          src={palette.assets.corner}
          alt=""
          width={240}
          height={240}
          priority={priority}
        />
        <Image
          className="floral-artwork-corner floral-artwork-right"
          src={palette.assets.corner}
          alt=""
          width={240}
          height={240}
          priority={priority}
        />
        <div className="floral-artwork-copy">
          <span>{design.demo.introduction}</span>
          <strong>{details.names}</strong>
          <i />
          <span>{details.dateLabel ?? design.demo.dateLabel}</span>
          <small>{details.venue}</small>
        </div>
        <Image
          className="floral-artwork-lotus floral-artwork-left"
          src={palette.assets.lotus}
          alt=""
          width={220}
          height={330}
          priority={priority}
        />
        <Image
          className="floral-artwork-lotus floral-artwork-right"
          src={palette.assets.lotus}
          alt=""
          width={220}
          height={330}
          priority={priority}
        />
      </div>
    </div>
  );
}
