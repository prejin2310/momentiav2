import { Button } from "@repo/ui/components";
/** Named icon control, preserving Button's native attributes and handlers. */
export function IconButton({ label, children, className = "", ...props }) {
  return (
    <Button
      variant="ghost"
      {...props}
      title={label}
      aria-label={label}
      className={`studio-icon-button ${className}`}
    >
      <span aria-hidden="true">{children}</span>
    </Button>
  );
}
