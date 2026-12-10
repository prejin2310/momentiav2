import Image from "next/image";
import { FloralBeautyArtwork } from "./FloralBeautyArtwork.jsx";
import { RoyalKeralaArtwork } from "./RoyalKeralaArtwork.jsx";
import { DivineHeritageArtwork } from "./DivineHeritageArtwork.jsx";

/** A static product illustration with its own template palette, never app theme colors. */
export function InvitationArtwork({
  design,
  draft,
  landscape = false,
  priority = false,
  className = "",
}) {
  if (design.treatment === "bougainvillea-villa")
    return (
      <div
        className={`invitation-art ${className}`}
        style={{ position: "relative", overflow: "hidden" }}
      >
        <Image
          src={design.image}
          alt={`${design.name}: a Mediterranean villa entrance covered in bougainvillea`}
          fill
          sizes="(max-width: 768px) 90vw, 480px"
          priority={priority}
          style={{ objectFit: "cover" }}
        />
      </div>
    );
  if (design.treatment === "divine-heritage")
    return (
      <DivineHeritageArtwork
        design={design}
        draft={draft}
        priority={priority}
        className={className}
      />
    );
  if (design.treatment === "royal-kerala") {
    return (
      <RoyalKeralaArtwork
        design={design}
        draft={draft}
        priority={priority}
        className={className}
      />
    );
  }
  if (design.treatment === "floral-beauty") {
    return (
      <FloralBeautyArtwork
        design={design}
        draft={draft}
        className={className}
        priority={priority}
      />
    );
  }
  const details = draft ?? design.demo;
  const photo = details.photo ?? design.image;
  const date =
    details.date && details.date !== design.demo.date
      ? new Intl.DateTimeFormat("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }).format(new Date(`${details.date}T12:00:00Z`))
      : design.demo.dateLabel;
  return (
    <div
      className={`invitation-art ${landscape ? "invitation-art-landscape" : ""} ${className}`}
      data-treatment={design.treatment}
      style={
        details.accent ? { "--invitation-accent": details.accent } : undefined
      }
      role="img"
      aria-label={`${design.name}: ${details.names}, ${date}, ${details.venue}`}
    >
      <div className="invitation-art-inner" aria-hidden="true">
        <div className="invitation-art-copy">
          <span className="invitation-monogram">{design.demo.monogram}</span>
          <span className="invitation-introduction">
            {design.demo.introduction}
          </span>
          <span className="invitation-names">
            {details.names || design.demo.names}
          </span>
          <span className="invitation-rule" />
          <span className="invitation-date">{date}</span>
          <span className="invitation-venue">
            {details.venue || design.demo.venue}
          </span>
          <span className="invitation-action">{design.demo.action}</span>
        </div>
        <div className="invitation-photo">
          <Image
            src={photo}
            alt=""
            fill
            sizes={
              landscape
                ? "(max-width: 768px) 40vw, 340px"
                : "(max-width: 768px) 60vw, 300px"
            }
            priority={priority}
            unoptimized={photo.startsWith("blob:")}
          />
        </div>
        <span className="invitation-footer">{design.demo.footer}</span>
      </div>
    </div>
  );
}
