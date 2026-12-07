"use client";
import { Children, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import "./styled-select.css";
import { FieldFrame } from "./FieldFrame.jsx";

/** Controlled single selection with native keyboard activation.
 * endAction accepts a trailing control; variant=compact shares FieldFrame input styling. */
export function StyledSelect({
  label,
  endAction,
  variant,
  value,
  onChange,
  children,
  id,
  className = "",
  disabled,
  style,
  required,
  ...props
}) {
  const generated = useId();
  const root = useRef(null);
  const [open, setOpen] = useState(false);
  const options = Children.toArray(children).filter((child) => child?.props);
  const selected = options.find(
    (option) => String(option.props.value) === String(value),
  );
  const controlId = id ?? generated;
  const close = () => {
    setOpen(false);
    root.current?.querySelector(".styled-select-trigger")?.focus();
  };
  return (
    <FieldFrame
      ref={root}
      label={label}
      htmlFor={controlId}
      labelId={`${controlId}-label`}
      endAction={endAction}
      variant={variant}
      className={`momentia-styled-select ${className}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }
        if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
          event.preventDefault();
          setOpen(true);
          requestAnimationFrame(() => {
            const buttons = [
              ...root.current.querySelectorAll(
                '[role="option"]:not(:disabled)',
              ),
            ];
            const current = buttons.indexOf(document.activeElement);
            const index =
              event.key === "Home"
                ? 0
                : event.key === "End"
                  ? buttons.length - 1
                  : (current +
                      (event.key === "ArrowUp" ? -1 : 1) +
                      buttons.length) %
                    buttons.length;
            buttons[index]?.focus();
          });
        }
      }}
    >
      <button
        {...props}
        id={controlId}
        type="button"
        className="momentia-input styled-select-trigger"
        disabled={disabled}
        style={style}
        aria-labelledby={`${controlId}-label ${controlId}-value`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${controlId}-options`}
        onClick={() => setOpen((current) => !current)}
      >
        <span id={`${controlId}-value`}>
          {selected?.props.children ?? value}
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <div
          id={`${controlId}-options`}
          role="listbox"
          aria-required={required || undefined}
          aria-labelledby={`${controlId}-label`}
          className="styled-select-options"
        >
          {options.map((option) => (
            <button
              key={option.key}
              type="button"
              role="option"
              aria-selected={String(option.props.value) === String(value)}
              disabled={option.props.disabled}
              onClick={() => {
                onChange?.({
                  target: { value: option.props.value },
                  currentTarget: { value: option.props.value },
                });
                close();
              }}
            >
              {option.props.children}
              {String(option.props.value) === String(value) && (
                <Check size={15} aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      )}
    </FieldFrame>
  );
}
