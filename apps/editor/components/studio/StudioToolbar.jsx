import { AccountControl } from "@repo/auth";
import { ArrowLeft, ArrowRight, Eye, Undo2, Redo2, Circle } from "lucide-react";
import { Button } from "@repo/ui/components";
import { ThemeToggle } from "@repo/ui/themes";
import { siteConfig, studioConfig } from "@repo/config";
import { studioContent as copy } from "@repo/content";
import { DeviceControls } from "./DeviceControls.jsx";
import { IconButton } from "./IconButton.jsx";
import { ToolbarTools } from "./ToolbarTools.jsx";
export function StudioToolbar({
  editor,
  onDrafts,
  device,
  onDevice,
  onPreview,
  onContinue,
}) {
  async function leaveStudio(event) {
    event.preventDefault();
    if (await editor.flush()) window.location.assign(studioConfig.webHome);
  }
  const historyControls = (
    <>
      <IconButton
        label={copy.toolbar.undo}
        disabled={!editor.past.length}
        onClick={editor.undo}
      >
        <Undo2 size={18} />
      </IconButton>
      <IconButton
        label={copy.toolbar.redo}
        disabled={!editor.future.length}
        onClick={editor.redo}
      >
        <Redo2 size={18} />
      </IconButton>
      <ThemeToggle variant="compact" label={copy.inspector.theme} />
    </>
  );
  return (
    <header className="studio-toolbar">
      <div className="studio-toolbar-brand">
        <IconButton
          label={copy.back}
          href={studioConfig.webHome}
          onClick={leaveStudio}
        >
          <ArrowLeft size={18} />
        </IconButton>
        <div className="studio-toolbar-identity">
          <a
            className="studio-brand"
            href={studioConfig.webHome}
            onClick={leaveStudio}
            aria-label={siteConfig.name}
          >
            <span>
              <span className="studio-brand-wordmark">
                {siteConfig.name.toLowerCase()}{" "}
              </span>
              <span className="studio-brand-label">
                {copy.studio.toLowerCase()}
              </span>
              <i className="studio-brand-stop" aria-hidden="true" />
            </span>
          </a>
          <div className="studio-save-status" data-status={editor.saveStatus}>
            <span
              className="studio-draft"
              role="status"
              title={copy.toolbar.saveHint}
            >
              <Circle size={7} fill="currentColor" aria-hidden="true" />
              {copy.persistence[editor.saveStatus]}
            </span>
            {editor.lastSavedAt && (
              <small>
                {copy.persistence.savedAt}{" "}
                <time dateTime={editor.lastSavedAt}>
                  {new Date(editor.lastSavedAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                    hourCycle: "h23",
                  })}
                </time>
              </small>
            )}
          </div>
        </div>
      </div>
      <div className="studio-document">
        <AccountControl beforeNavigate={editor.flush} />
      </div>
      <div className="studio-toolbar-history">{historyControls}</div>
      <ToolbarTools>{historyControls}</ToolbarTools>
      <div className="studio-toolbar-devices">
        <DeviceControls device={device} onChange={onDevice} />
      </div>
      <div className="studio-toolbar-actions">
        <Button variant="outline" onClick={onDrafts}>
          {copy.persistence.drafts}
        </Button>
        <Button
          variant="outline"
          aria-label={
            editor.saveStatus === "failed"
              ? copy.persistence.retry
              : copy.persistence.save
          }
          disabled={editor.saveStatus === "saving"}
          onClick={editor.save}
        >
          {editor.saveStatus === "failed"
            ? copy.persistence.retry
            : copy.persistence.save}
        </Button>
        <Button
          variant="outline"
          aria-label={copy.toolbar.preview}
          className="studio-preview-button"
          onClick={onPreview}
          icon={<Eye size={17} />}
        >
          <span>{copy.toolbar.preview}</span>
        </Button>
        <Button onClick={onContinue} tone="yellow" className="studio-continue">
          {copy.toolbar.continue}
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </header>
  );
}
