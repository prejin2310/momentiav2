"use client";

import { useEffect, useId, useRef } from "react";
import { X, ArrowLeft } from "lucide-react";
import "./primitives.css";

/** Native dialog supplies focus containment, Escape, and inert background behavior.
 * onBack/backLabel add a named header action; contentKey resets body and heading focus.
 * initialFocusRef optionally selects a safe first action, including nested confirmations. */
export function Modal({
  open,
  onClose,
  title,
  closeLabel,
  children,
  className = "",
  contentKey,
  onBack,
  backLabel,
  initialFocusRef,
}) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
    if (open) initialFocusRef?.current?.focus({ preventScroll: true });
  }, [open, initialFocusRef]);
  useEffect(() => {
    if (open && contentKey)
      ref.current
        ?.querySelector(".momentia-modal-header h2")
        ?.focus({ preventScroll: true });
  }, [contentKey, open]);
  return (
    <dialog
      ref={ref}
      className={`momentia-modal ${className}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      onClose={(event) => {
        event.stopPropagation();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const bounds = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          )
            onClose();
        }
      }}
    >
      <div className="momentia-modal-header">
        <div className="momentia-modal-heading">
          {onBack && (
            <button
              type="button"
              className="icon-button"
              onClick={onBack}
              aria-label={backLabel}
            >
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
          )}
          <h2 id={titleId} tabIndex={contentKey ? -1 : undefined}>
            {title}
          </h2>
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          aria-label={closeLabel}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div key={contentKey} className="momentia-modal-body">
        {children}
      </div>
    </dialog>
  );
}
