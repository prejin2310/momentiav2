import { AlertCircle, RotateCcw } from "lucide-react";
import { errorMessages } from "@repo/config";
import { authContent } from "@repo/content";
import { Button } from "@repo/ui/components";

export function AuthError({ messageKey, onRetry }) {
  if (!messageKey) return null;
  return (
    <div className="auth-error">
      <div role="alert">
        <AlertCircle size={18} aria-hidden="true" />
        <p>{errorMessages[messageKey] ?? errorMessages.authFailed}</p>
      </div>
      {onRetry && (
        <Button variant="ghost" size="sm" onClick={onRetry}>
          <RotateCcw size={15} aria-hidden="true" />
          {authContent.retry}
        </Button>
      )}
    </div>
  );
}
