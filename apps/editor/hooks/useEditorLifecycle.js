"use client";
import { useEffect } from "react";

/** Keep browser lifecycle behavior outside presentation. React keyboard events also
 * bubble through InvitationRenderer's iframe portals, unlike window listeners. */
export function useEditorLifecycle({
  documents,
  undo,
  redo,
  breakHistoryGroup,
  flush,
}) {
  useEffect(() => {
    const leave = (event) => {
      if (
        Object.values(documents).some(
          (doc) => doc.dirty || Object.keys(doc.pending).length,
        )
      ) {
        event.preventDefault();
        event.returnValue = "";
        void flush();
      }
    };
    const hidden = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    const pageHide = () => {
      void flush();
    };
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("pagehide", pageHide);
    window.addEventListener("beforeunload", leave);
    window.addEventListener("focusout", breakHistoryGroup);
    return () => {
      window.removeEventListener("beforeunload", leave);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("pagehide", pageHide);
      window.removeEventListener("focusout", breakHistoryGroup);
    };
  }, [documents, breakHistoryGroup, flush]);
  return (event) => {
    if (
      event.defaultPrevented ||
      !(event.ctrlKey || event.metaKey) ||
      event.altKey ||
      event.nativeEvent.isComposing
    )
      return;
    if (
      event.target.closest?.(
        "input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='textbox']",
      )
    )
      return;
    const key = event.key.toLowerCase();
    if (key === "z" || key === "y") {
      event.preventDefault();
      if (key === "y" || event.shiftKey) redo();
      else undo();
    }
  };
}
