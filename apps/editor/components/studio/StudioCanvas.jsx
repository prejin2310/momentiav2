"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Minus,
  Plus,
  Maximize2,
  RotateCcw,
  LayoutTemplate,
} from "lucide-react";
import { Button } from "@repo/ui/components";
import { DotGrid } from "@repo/ui/backgrounds";
import { InvitationRenderer } from "@repo/theme-engine";
import { studioConfig } from "@repo/config";
import { studioContent as copy } from "@repo/content";
import { getEditorAppearance } from "../../lib/studio-schema.js";
import { IconButton } from "./IconButton.jsx";
import { PreviewBoundary } from "./PreviewBoundary.jsx";

export function StudioCanvas({
  editor,
  device,
  zoom,
  onZoom,
  fullPreview = false,
}) {
  const area = useRef(null);
  const [bounds, setBounds] = useState({ width: 480, height: 720 });
  const [restart, setRestart] = useState(0);
  const dimensions = studioConfig.devices.find((item) => item.id === device);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setBounds({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    observer.observe(area.current);
    return () => observer.disconnect();
  }, []);
  const fit = Math.max(
    0.1,
    Math.min(
      1,
      (bounds.width - 64) / dimensions.width,
      (bounds.height - 52) / dimensions.height,
    ),
  );
  const scale = (fit * zoom) / 100;
  const appearance = useMemo(
    () =>
      fullPreview
        ? editor.previewAppearance
        : getEditorAppearance(editor.template, editor.previewAppearance),
    [editor.template, editor.previewAppearance, fullPreview],
  );
  return (
    <section
      className="studio-canvas"
      aria-label={copy.canvas.label}
      id={fullPreview ? undefined : "invitation-canvas"}
      tabIndex={-1}
    >
      <DotGrid />
      <div className="studio-canvas-heading">
        <span>
          <LayoutTemplate size={15} aria-hidden="true" />
          {editor.template.name}
        </span>
        <span className="studio-live-indicator">
          <i />
          {copy.canvas.live}
        </span>
      </div>
      <div className="studio-canvas-scroll" ref={area}>
        <div className="studio-canvas-stage">
          <div
            className="studio-preview-footprint"
            style={{
              width: dimensions.width * scale,
              height: dimensions.height * scale,
            }}
          >
            <div
              className="studio-preview-frame"
              style={{
                width: dimensions.width,
                height: dimensions.height,
                transform: `scale(${scale})`,
              }}
            >
              <PreviewBoundary
                content={editor.previewContent}
                appearance={appearance}
                restart={restart}
                onReset={() => editor.requestReset({ kind: "invitation" })}
              >
                <InvitationRenderer
                  key={`${editor.template.id}-${restart}-${fullPreview}`}
                  templateId={editor.template.id}
                  templateVersion={editor.template.version}
                  mode="preview"
                  content={editor.previewContent}
                  appearance={appearance}
                  title={copy.toolbar.previewLabel}
                  style={{ height: "100%" }}
                />
              </PreviewBoundary>
            </div>
          </div>
        </div>
      </div>
      <div className="studio-canvas-controls">
        <div
          className="studio-zoom-controls"
          role="group"
          aria-label={copy.canvas.zoom}
        >
          <IconButton
            label={copy.canvas.zoomOut}
            disabled={zoom <= studioConfig.zoom.min}
            onClick={() => onZoom(zoom - studioConfig.zoom.step)}
          >
            <Minus size={16} />
          </IconButton>
          <span aria-live="polite">{Math.round(scale * 100)}%</span>
          <IconButton
            label={copy.canvas.zoomIn}
            disabled={zoom >= studioConfig.zoom.max}
            onClick={() => onZoom(zoom + studioConfig.zoom.step)}
          >
            <Plus size={16} />
          </IconButton>
          <Button
            variant="ghost"
            onClick={() => onZoom(100)}
            icon={<Maximize2 size={15} />}
          >
            {copy.canvas.fit}
          </Button>
        </div>
        <IconButton
          label={copy.canvas.restart}
          onClick={() => setRestart((value) => value + 1)}
        >
          <RotateCcw size={17} />
        </IconButton>
      </div>
    </section>
  );
}
