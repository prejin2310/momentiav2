"use client";

import { useId, useState } from "react";
import { Plus, ChevronDown } from "lucide-react";
import "./primitives.css";
import "./accordion-paper.css";

/** Collapsible sections. Items accept question + answer text or composed content.
 * variant: default | paper | settings; defaultOpen is an item ID. */
export function Accordion({
  items,
  defaultOpen = null,
  className = "",
  variant = "default",
}) {
  const [openItem, setOpenItem] = useState(defaultOpen);
  const baseId = useId();
  const Icon = variant === "settings" ? ChevronDown : Plus;
  return (
    <div className={`momentia-accordion ${className}`} data-variant={variant}>
      {items.map((item, index) => {
        const open = openItem === item.id;
        const trigger = `${baseId}-${item.id}-trigger`;
        const panel = `${baseId}-${item.id}-panel`;
        return (
          <div key={item.id} className="accordion-item" data-open={open}>
            <h3>
              <button
                type="button"
                id={trigger}
                aria-expanded={open}
                aria-controls={panel}
                onClick={() => setOpenItem(open ? null : item.id)}
              >
                {variant === "paper" && (
                  <span className="accordion-number" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                )}
                <span className="accordion-question">{item.question}</span>
                <Icon size={19} aria-hidden="true" />
              </button>
            </h3>
            <div
              id={panel}
              className="accordion-panel"
              role="region"
              aria-labelledby={trigger}
              aria-hidden={!open}
              inert={!open}
            >
              <div>
                {item.content !== undefined ? (
                  <div className="accordion-content">{item.content}</div>
                ) : (
                  <p>{item.answer}</p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
