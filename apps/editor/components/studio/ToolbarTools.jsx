"use client";

import { useEffect, useRef } from "react";
import { MoreHorizontal } from "lucide-react";
import { studioContent as copy } from "@repo/content";

/** Mobile disclosure keeps secondary editing controls out of the main action row. */
export function ToolbarTools({ children }) {
  const root = useRef(null);
  useEffect(() => {
    const outside = (event) => {
      if (!root.current?.contains(event.target) && root.current)
        root.current.open = false;
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  return (
    <details
      ref={root}
      className="studio-toolbar-tools"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          event.currentTarget.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label={copy.toolbar.tools} title={copy.toolbar.tools}>
        <MoreHorizontal size={20} aria-hidden="true" />
      </summary>
      <div
        className="studio-toolbar-tools-panel"
        role="group"
        aria-label={copy.toolbar.tools}
      >
        {children}
      </div>
    </details>
  );
}
