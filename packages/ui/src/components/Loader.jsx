export function Loader({ label, className = "" }) {
  return (
    <span
      className={`momentia-loader ${className}`}
      role={label ? "status" : undefined}
      aria-hidden={label ? undefined : true}
    >
      <span className="momentia-loader-indicator" />
      {label && <span>{label}</span>}
    </span>
  );
}
