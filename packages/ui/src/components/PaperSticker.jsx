import "./paper.css";

/** A small stationery label; colour is a semantic paper tone, not a page override. */
export function PaperSticker({
  tone = "yellow",
  torn = false,
  className = "",
  children,
}) {
  return (
    <span
      className={`paper-sticker ${torn ? "paper-sticker-torn" : ""} ${className}`}
      data-tone={tone}
    >
      {children}
    </span>
  );
}
