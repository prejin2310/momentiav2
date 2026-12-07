"use client";

import { useId } from "react";

/** @param {import('react').SelectHTMLAttributes<HTMLSelectElement> & { label: string }} props */
export function Select({ label, id, children, className = "", ...props }) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  return (
    <div className={`momentia-field ${className}`}>
      <label htmlFor={selectId}>{label}</label>
      <select {...props} id={selectId} className="momentia-input">
        {children}
      </select>
    </div>
  );
}
