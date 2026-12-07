"use client";
import { ArrowUp, ArrowDown } from "lucide-react";
import { studioContent as copy } from "@repo/content";
import { IconButton } from "../studio/IconButton.jsx";
import { moveItem } from "../../lib/studio-schema.js";
export function SectionOrderControl({ value = [], onChange, field }) {
  return (
    <fieldset className="studio-order-control">
      <legend>{field.label}</legend>
      {value.map((id, index) => (
        <div key={id}>
          <span>
            {field.options.find((option) => option.value === id)?.label ?? id}
          </span>
          <IconButton
            label={copy.fields.moveUp}
            disabled={index === 0}
            onClick={() => onChange(moveItem(value, index, index - 1))}
          >
            <ArrowUp size={15} />
          </IconButton>
          <IconButton
            label={copy.fields.moveDown}
            disabled={index === value.length - 1}
            onClick={() => onChange(moveItem(value, index, index + 1))}
          >
            <ArrowDown size={15} />
          </IconButton>
        </div>
      ))}
    </fieldset>
  );
}
