/** Shared invitation-domain layout, independent from application brand components. */
export function InvitationSection({ id, className = "", children, ...props }) {
  return (
    <section id={id} className={`ev-section ${className}`} {...props}>
      <div className="ev-wrap">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}) {
  return (
    <header className={`ev-section-heading ev-align-${align}`}>
      {eyebrow && <p className="ev-eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
      {description && <p className="ev-description">{description}</p>}
    </header>
  );
}

/** Plain img preserves user-supplied URLs and renders inside the isolated document. */
export function InvitationPhoto({
  image,
  className = "",
  eager = false,
  ...props
}) {
  if (!image?.src) return null;
  return (
    <img
      {...props}
      className={`ev-photo ${className}`}
      src={image.src}
      alt={image.alt ?? ""}
      style={{ objectPosition: image.position ?? "50% 50%" }}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      data-source="stand-in"
    />
  );
}
