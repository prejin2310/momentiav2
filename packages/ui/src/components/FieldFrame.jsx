"use client";
import "./field-frame.css";

/** Shared label, control and trailing-action layout for input primitives.
 * endAction accepts a named button; compact keeps it in the control's border.
 * Native div attributes and ref are forwarded; htmlFor connects the native label.
 */
export function FieldFrame({
  label,
  htmlFor,
  labelId,
  endAction,
  variant = "default",
  hint,
  children,
  className = "",
  ...props
}) {
  const compact = variant === "compact" || Boolean(endAction);
  return (
    <div
      {...props}
      className={`momentia-field ${className}`}
      data-layout={compact ? "compact" : undefined}
    >
      <label id={labelId} htmlFor={htmlFor}>
        {label}
      </label>
      {compact ? (
        <div className="momentia-field-control">
          <div className="momentia-field-value">{children}</div>
          {endAction && (
            <div className="momentia-field-action">{endAction}</div>
          )}
        </div>
      ) : (
        children
      )}
      {hint}
    </div>
  );
}
