"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { resolveTemplateContent } from "@repo/themes";
import { resolveInvitationAppearance } from "./resolve-invitation.js";

// Only this trusted shell is HTML. Customer content is rendered and escaped by React.
const frameDocument =
  '<!doctype html><html lang="en" data-type="service"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="page-type" content="service"><meta name="site-kind" content="other"><style>html,body{margin:0;min-height:100%;}</style></head><body><div id="invitation-root"></div></body></html>';

/**
 * Shared renderer for trusted, registered invitation templates.
 * An iframe is the styling boundary: no Momentia brand classes or styles enter it.
 *
 * @param {{ templateId?: string, templateVersion?: number, content?: object,
 * appearance?: object, settings?: object, mode?: 'demo'|'preview'|'published',
 * demo?: boolean, onRsvp?: (response: object) => Promise<void>,
 * title?: string, className?: string, style?: object }} props
 * Font stylesheets and assets are template/host-managed URLs. Arrays replace defaults.
 */
export function InvitationRenderer({
  templateId = "the-eternal-vows",
  templateVersion,
  content,
  appearance,
  settings,
  mode = "demo",
  demo,
  onRsvp,
  title,
  className = "",
  style,
}) {
  const [frame, setFrame] = useState(null);
  const { template, appearance: resolvedSettings } = useMemo(
    () =>
      resolveInvitationAppearance({
        templateId,
        templateVersion,
        appearance,
        settings,
      }),
    [templateId, templateVersion, appearance, settings],
  );
  const resolvedContent = useMemo(
    () =>
      resolveTemplateContent(
        template.defaultContent,
        content,
        resolvedSettings.locale,
      ),
    [template, content, resolvedSettings.locale],
  );
  // Preview mode exercises the design without exposing public-demo controls or
  // sending RSVP responses. Explicit mode takes precedence over the legacy flag.
  const showDemoControls = mode === "demo" && (demo ?? true);
  const previewResponse = mode !== "published";
  useEffect(() => {
    if (frame)
      frame.root.ownerDocument.documentElement.lang =
        resolvedSettings?.locale ?? "en";
  }, [frame, resolvedSettings?.locale]);

  const mountFrame = useCallback((element) => {
    if (!element) return;
    const syncDocument = () => {
      const document = element.contentDocument;
      const root = document?.getElementById("invitation-root");
      if (!root || !document.head) return;
      setFrame((previous) =>
        previous?.root === root ? previous : { head: document.head, root },
      );
    };
    // srcDoc can finish loading before hydration attaches React's onLoad handler.
    // Subscribe first, then read the current document so both timing orders work.
    element.addEventListener("load", syncDocument);
    syncDocument();
    return () => element.removeEventListener("load", syncDocument);
  }, []);

  const Template = template.Component;
  const frameTitle = title ?? resolvedContent.metadata.frameTitle;
  return (
    <>
      <iframe
        key={`${template.id}:${template.version}`}
        title={frameTitle}
        className={className}
        srcDoc={frameDocument}
        ref={mountFrame}
        referrerPolicy="strict-origin-when-cross-origin"
        style={{
          display: "block",
          width: "100%",
          height: "100svh",
          border: 0,
          background:
            resolvedSettings.paletteOverrides?.background ??
            resolvedSettings.paletteOverrides?.ivory ??
            template.palettes[resolvedSettings.paletteId]?.background ??
            resolvedSettings.palette.ivory,
          ...style,
        }}
      />
      {frame &&
        createPortal(
          <>
            <title>{resolvedContent.metadata.title}</title>
            <meta
              name="description"
              content={resolvedContent.metadata.description}
            />
            {resolvedSettings.fonts.stylesheet && (
              <link rel="stylesheet" href={resolvedSettings.fonts.stylesheet} />
            )}
            <style>{template.styles}</style>
          </>,
          frame.head,
        )}
      {frame &&
        createPortal(
          <Template
            key={`${template.id}:${template.version}:${mode}`}
            content={resolvedContent}
            settings={resolvedSettings}
            demo={showDemoControls}
            preview={previewResponse}
            onRsvp={onRsvp}
          />,
          frame.root,
        )}
    </>
  );
}
