import "./paper.css";

/** Composable photograph or invitation frame, with CSS stationery tape. */
export function TapePhoto({
  children,
  note,
  tone = "lavender",
  className = "",
  decorative = false,
  showTape = true,
}) {
  return (
    <figure
      className={`tape-photo ${className}`}
      data-tape={tone}
      aria-hidden={decorative || undefined}
    >
      {showTape && (
        <>
          <span className="paper-tape paper-tape-start" aria-hidden="true" />
          <span className="paper-tape paper-tape-end" aria-hidden="true" />
        </>
      )}
      <div className="tape-photo-image">{children}</div>
      {note && <figcaption>{note}</figcaption>}
    </figure>
  );
}
