import "./empty-state.css";
/** Presentation only. icon is decorative; children contains native action controls.
 * headingAs is h2 by default; use h3 under a labelled section. */
export function EmptyState({
  title,
  description,
  icon,
  children,
  className = "",
  headingAs = "h2",
}) {
  const Heading = headingAs === "h3" ? "h3" : "h2";
  return (
    <div className={`momentia-empty-state ${className}`}>
      {icon && (
        <span className="momentia-empty-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <Heading>{title}</Heading>
      <p>{description}</p>
      {children && <div className="momentia-empty-actions">{children}</div>}
    </div>
  );
}
