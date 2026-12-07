"use client";

import { Modal } from "./Modal.jsx";
import "./bottom-sheet.css";

/** Accessible mobile sheet with native dialog focus, Escape, and backdrop handling.
 * @param {{open: boolean, onClose: Function, title: string, closeLabel: string,
 * children: import('react').ReactNode, className?: string, fixedHeight?: boolean, contentKey?: string, onBack?: Function, backLabel?: string}} props
 */
export function BottomSheet({ className = "", fixedHeight = false, ...props }) {
  return (
    <Modal
      {...props}
      className={`momentia-bottom-sheet ${fixedHeight ? "momentia-bottom-sheet-fixed" : ""} ${className}`}
    />
  );
}
