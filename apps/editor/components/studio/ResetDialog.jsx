"use client";
import { Button, Modal } from "@repo/ui/components";
import { studioContent as copy } from "@repo/content";
import { useStudioEditor } from "../../store/EditorProvider.jsx";

/** Shared confirmation for destructive resets; scalar resets remain immediate. */
export function ResetDialog() {
  const editor = useStudioEditor();
  const request = editor.resetRequest;
  return (
    <Modal
      open={Boolean(request)}
      onClose={editor.cancelReset}
      title={copy.reset.title}
      closeLabel={copy.reset.cancel}
      className="studio-reset-dialog"
    >
      <p>{copy.reset[request?.kind ?? "field"]}</p>
      <div className="studio-reset-actions">
        <Button variant="outline" onClick={editor.cancelReset}>
          {copy.reset.cancel}
        </Button>
        <Button onClick={editor.confirmReset}>{copy.reset.confirm}</Button>
      </div>
    </Modal>
  );
}
