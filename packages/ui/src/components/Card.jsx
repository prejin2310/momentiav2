/** Content container; pass href for a linked card. */
export function Card({
  className = "",
  title,
  children,
  href,
  target = "_blank",
  rel = "noopener noreferrer",
  ...props
}) {
  const Tag = href ? "a" : "div";
  return (
    <Tag
      {...props}
      href={href}
      target={href ? target : undefined}
      rel={href ? rel : undefined}
      className={`momentia-card ${className}`}
    >
      {title && <h2>{title}</h2>}
      {children}
    </Tag>
  );
}
