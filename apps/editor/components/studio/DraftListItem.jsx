import { ArrowUpRight, FileText, Trash2, MoreHorizontal } from "lucide-react";
import { Button } from "@repo/ui/components";
import { studioContent as copy } from "@repo/content";
import { getInvitationTemplate } from "@repo/themes";

/** Saved draft presentation; all persistence stays in the editor store. */
export function DraftListItem({
  draft,
  current,
  inUse,
  busy,
  onOpen,
  onDelete,
  onRename,
  onDuplicate,
  onExport,
}) {
  const name =
    draft.name ||
    [draft.content?.couple?.firstName, draft.content?.couple?.secondName]
      .filter(Boolean)
      .join(" & ") ||
    copy.persistence.untitled;
  const templateName =
    getInvitationTemplate(draft.templateId)?.name ?? draft.templateId;
  const compatible =
    String(getInvitationTemplate(draft.templateId)?.version) ===
    String(draft.templateVersion);
  const saved = new Date(draft.lastSavedAt ?? draft.updatedAt);
  const validDate = !draft.localUnsaved && Number.isFinite(saved.getTime());
  return (
    <li className="studio-draft-row" data-current={current || undefined}>
      <div className="studio-draft-details">
        <span className="studio-draft-paper" aria-hidden="true">
          <FileText size={20} strokeWidth={1.5} />
        </span>
        <div className="studio-draft-copy">
          <div className="studio-draft-name">
            <h3>{name}</h3>
            {inUse && (
              <span className="studio-draft-badge">
                {current ? copy.persistence.current : copy.persistence.inUse}
              </span>
            )}
          </div>
          <p>
            {templateName} <span aria-hidden="true">·</span>{" "}
            {copy.persistence.version} {draft.templateVersion}
          </p>
          <small>{copy.persistence.localLabel}</small>
          {!compatible && <p>{copy.persistence.incompatible}</p>}
          {validDate ? (
            <time dateTime={saved.toISOString()}>
              {saved.toLocaleString(undefined, {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </time>
          ) : (
            <small>
              {draft.localUnsaved
                ? copy.persistence.unsaved
                : copy.persistence.unknownDate}
            </small>
          )}
        </div>
      </div>
      <div className="studio-draft-actions">
        <Button
          variant="outline"
          disabled={busy || current || !compatible}
          onClick={onOpen}
          aria-label={`${copy.persistence.open}: ${name}`}
        >
          {copy.persistence.openShort}
          <ArrowUpRight size={15} aria-hidden="true" />
        </Button>
        <details className="studio-draft-menu">
          <summary aria-label={`${copy.persistence.manage}: ${name}`}>
            <MoreHorizontal size={18} aria-hidden="true" />
          </summary>
          <div className="studio-draft-menu-actions">
            {[
              [copy.persistence.rename, onRename],
              [copy.persistence.duplicate, onDuplicate],
              [copy.persistence.export, onExport],
            ].map(([label, action]) => (
              <Button
                key={label}
                variant="ghost"
                disabled={busy}
                onClick={(event) => {
                  event.currentTarget.closest("details").open = false;
                  action(name);
                }}
              >
                {label}
              </Button>
            ))}
          </div>
        </details>
        <Button
          className="studio-draft-delete"
          variant="ghost"
          disabled={busy || inUse}
          title={
            inUse ? copy.persistence.protected : copy.persistence.deleteConfirm
          }
          onClick={() => onDelete(name)}
          aria-label={`${copy.persistence.deleteConfirm}: ${name}`}
          icon={<Trash2 size={17} />}
        />
      </div>
    </li>
  );
}
