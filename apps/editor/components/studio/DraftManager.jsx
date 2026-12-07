"use client";
import { useRef, useState } from "react";
import { Plus, ShieldCheck, Trash2 } from "lucide-react";
import { Button, Modal, TextField } from "@repo/ui/components";
import { toast } from "@repo/ui/utils";
import { studioContent as copy } from "@repo/content";
import { DraftPrivacyNotice } from "./DraftPrivacyNotice.jsx";
import { DraftListItem } from "./DraftListItem.jsx";
import "./drafts.css";

/** Draft actions delegate storage and unsaved-change handling to the editor store. */
export function DraftManager({ open, onClose, editor, drafts, onRefresh }) {
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState("");
  const [action, setAction] = useState(null);
  const [name, setName] = useState("");
  const importInput = useRef(null);
  const headingRef = useRef(null);
  const listRef = useRef(null);
  const operation = useRef(false);
  const deleteTrigger = useRef(null);
  const keepDraftRef = useRef(null);
  // Include an unsaved in-memory draft so quota/storage failures still allow a
  // private backup even when this draft has never committed to IndexedDB.
  const loaded = Object.values(editor.documents);
  const rows = drafts.map((draft) => {
    const doc = loaded.find((item) => item.draftId === draft.id);
    return doc
      ? {
          ...draft,
          name: doc.name,
          content: doc.content,
          localUnsaved: doc.dirty,
        }
      : draft;
  });
  for (const doc of loaded)
    if (!rows.some((draft) => draft.id === doc.draftId))
      rows.push({
        id: doc.draftId,
        name: doc.name,
        content: doc.content,
        templateId: doc.templateId,
        templateVersion: doc.templateVersion,
        storageRevision: doc.storageRevision,
        updatedAt: doc.updatedAt,
        lastSavedAt: doc.lastSavedAt,
        localUnsaved: doc.dirty,
      });
  function close() {
    if (operation.current || deleting || action) return;
    setDeleting(null);
    setError(null);
    setNotice("");
    onClose();
  }
  function cancelDelete() {
    if (operation.current) return;
    setDeleting(null);
    setError(null);
    requestAnimationFrame(() => {
      if (deleteTrigger.current?.isConnected) deleteTrigger.current.focus();
    });
  }
  async function perform(action, remove = false, keepOpen = false) {
    if (operation.current) return;
    operation.current = true;
    setBusy(true);
    setError(null);
    setNotice("");
    try {
      if (await action()) {
        if (remove || keepOpen) {
          setDeleting(null);
          setAction(null);
          await onRefresh();
          setNotice(
            remove ? copy.persistence.deleted : copy.persistence.updated,
          );
          if (remove) toast.success("draftDeleted");
          requestAnimationFrame(() => {
            (
              listRef.current?.querySelector("button:not(:disabled)") ??
              headingRef.current
            )?.focus();
          });
        } else {
          setDeleting(null);
          onClose();
        }
      } else {
        setError(
          remove
            ? "deleteFailed"
            : Object.values(editor.documents).some(
                  (doc) => Object.keys(doc.pending).length,
                )
              ? "pending"
              : "failed",
        );
        await onRefresh();
      }
    } catch {
      setError(remove ? "deleteFailed" : "failed");
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }
  return (
    <Modal
      open={open}
      onClose={close}
      title={copy.persistence.title}
      closeLabel={copy.navigation.close}
      className="studio-drafts-modal"
    >
      <div className="studio-drafts-intro">
        <div ref={headingRef} tabIndex={-1}>
          <p className="studio-drafts-eyebrow">{copy.persistence.eyebrow}</p>
          <p>
            {rows.length}{" "}
            {rows.length === 1
              ? copy.persistence.savedDraft
              : copy.persistence.savedDrafts}
          </p>
        </div>
        <Button
          tone="yellow"
          disabled={busy || Boolean(deleting) || Boolean(action)}
          onClick={() => perform(editor.newDraft)}
          aria-label={copy.persistence.create}
          icon={<Plus size={16} />}
        >
          {copy.persistence.newDraft}
        </Button>
      </div>
      <div className="studio-drafts-backup">
        <Button
          variant="outline"
          disabled={busy || Boolean(deleting) || Boolean(action)}
          onClick={() => importInput.current?.click()}
        >
          {copy.persistence.import}
        </Button>
        <input
          ref={importInput}
          type="file"
          accept=".momentia"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void perform(() => editor.importDraft(file), false, true);
          }}
        />
        <p>{copy.persistence.importHint}</p>
        <p>{copy.persistence.backupWarning}</p>
      </div>
      {editor.storageError && (
        <p className="studio-drafts-error" role="alert">
          {copy.persistence.unavailable}
        </p>
      )}
      {error && !deleting && (
        <p className="studio-drafts-error" role="alert">
          {copy.persistence[error]}
        </p>
      )}
      <p className="studio-drafts-notice" role="status">
        {notice}
      </p>
      {!rows.length && (
        <p className="studio-drafts-empty">{copy.persistence.empty}</p>
      )}
      <ul
        className="studio-draft-list"
        ref={listRef}
        aria-label={copy.persistence.drafts}
        aria-busy={busy}
      >
        {rows.map((draft) => (
          <DraftListItem
            key={draft.id}
            draft={draft}
            busy={busy || Boolean(action) || Boolean(deleting)}
            current={draft.id === editor.draftId}
            inUse={Object.values(editor.documents).some(
              (doc) => doc.draftId === draft.id,
            )}
            onOpen={() => perform(() => editor.openDraft(draft.id))}
            onDelete={(name) => {
              deleteTrigger.current = document.activeElement;
              setDeleting({
                id: draft.id,
                name,
                revision: draft.storageRevision ?? 0,
              });
              setError(null);
              setNotice("");
            }}
            onRename={(name) => {
              setName(name);
              setError(null);
              setAction({ type: "rename", draft });
            }}
            onDuplicate={() =>
              perform(() => editor.duplicateDraft(draft.id), false, true)
            }
            onExport={() => {
              setError(null);
              setAction({ type: "export", draft });
            }}
          />
        ))}
      </ul>
      <div className="studio-drafts-privacy">
        <ShieldCheck size={21} strokeWidth={1.5} aria-hidden="true" />
        <DraftPrivacyNotice collapsible />
      </div>
      <Modal
        open={open && Boolean(deleting)}
        onClose={cancelDelete}
        title={copy.persistence.deleteTitle}
        closeLabel={copy.persistence.deleteCancel}
        className="studio-drafts-modal studio-draft-delete-modal"
        initialFocusRef={keepDraftRef}
      >
        <div className="studio-draft-delete-content">
          <p className="studio-draft-delete-name">{deleting?.name}</p>
          <p>{copy.persistence.deleteDescription}</p>
          {error && (
            <p className="studio-drafts-error" role="alert">
              {copy.persistence[editor.draftDeleteError ?? error]}
            </p>
          )}
          <div className="studio-draft-actions">
            <Button
              ref={keepDraftRef}
              variant="outline"
              disabled={busy}
              onClick={cancelDelete}
            >
              {copy.persistence.deleteCancel}
            </Button>
            <Button
              className="studio-draft-delete"
              variant="outline"
              loading={busy}
              onClick={() =>
                perform(
                  () => editor.deleteDraft(deleting.id, deleting.revision),
                  true,
                )
              }
              icon={<Trash2 size={16} />}
            >
              {copy.persistence.deleteConfirm}
            </Button>
          </div>
        </div>
      </Modal>
      <Modal
        open={open && Boolean(action)}
        onClose={() => {
          if (!busy) {
            setAction(null);
            setError(null);
          }
        }}
        title={
          action?.type === "rename"
            ? copy.persistence.renameTitle
            : copy.persistence.exportTitle
        }
        closeLabel={copy.persistence.cancel}
        className="studio-drafts-modal studio-draft-delete-modal"
      >
        <form
          className="studio-draft-delete-content"
          onSubmit={(event) => {
            event.preventDefault();
            void perform(
              async () => {
                if (action.type === "export")
                  return editor.exportDraft(action.draft.id);
                const result = await editor.renameDraft(action.draft.id, name);
                if (result) toast.success("draftRenamed");
                return result;
              },
              false,
              true,
            );
          }}
        >
          {action?.type === "rename" ? (
            <TextField
              label={copy.persistence.nameLabel}
              description={copy.persistence.nameHint}
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={120}
              required
              disabled={busy}
            />
          ) : (
            <p>{copy.persistence.backupWarning}</p>
          )}
          {error && (
            <p className="studio-drafts-error" role="alert">
              {copy.persistence.failed}
            </p>
          )}
          <div className="studio-draft-actions">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => {
                setAction(null);
                setError(null);
              }}
            >
              {copy.persistence.cancel}
            </Button>
            <Button type="submit" tone="yellow" loading={busy}>
              {action?.type === "rename"
                ? copy.persistence.renameConfirm
                : copy.persistence.exportConfirm}
            </Button>
          </div>
        </form>
      </Modal>
    </Modal>
  );
}
