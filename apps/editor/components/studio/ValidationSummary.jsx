import { Button } from "@repo/ui/components";
import { validationMessages } from "@repo/config";
import { studioContent as copy } from "@repo/content";
import { findField } from "../../lib/field-validation.js";

export function ValidationSummary({ editor, onSelect }) {
  const errors = Object.entries(editor.errors);
  if (!errors.length && !Object.keys(editor.pending).length) return null;
  return (
    <section
      className="studio-validation-summary"
      aria-label={copy.persistence.invalid}
    >
      <p>{copy.persistence.invalid}</p>
      {Object.keys(editor.pending).length > 0 && (
        <p role="status">{copy.persistence.pending}</p>
      )}
      <ul>
        {errors.map(([key, error]) => {
          const [scope, path] = key.split(":");
          const field = findField(editor.template.schema, scope, path);
          const group = path.startsWith("translations.")
            ? path.split(".")[2]
            : path.split(".")[0];
          return (
            <li key={key}>
              <Button variant="ghost" onClick={() => onSelect(key)}>
                {copy.inspector.sectionLabels[group] ?? group}:{" "}
                {field?.label ?? path} - {validationMessages[error]}
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
