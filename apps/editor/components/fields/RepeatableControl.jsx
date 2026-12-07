"use client";
import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@repo/ui/components";
import { studioContent as copy } from "@repo/content";
import { toast } from "@repo/ui/utils";
import { IconButton } from "../studio/IconButton.jsx";
import { moveItem } from "../../lib/studio-schema.js";

/** Collection operations go through the same validated field update as scalars. */
export function RepeatableControl({
  value,
  onChange,
  onAdd,
  field,
  renderItem,
}) {
  const items = Array.isArray(value) ? value : [];
  const noun =
    field.role === "events"
      ? copy.fields.events
      : field.type === "gallery"
        ? copy.fields.photo
        : copy.fields.item;
  return (
    <fieldset className="studio-collection">
      <legend>
        {field.label}
        <span>{items.length}</span>
      </legend>
      {!items.length && (
        <p className="studio-field-hint">{copy.fields.empty}</p>
      )}
      {items.map((item, index) => (
        <details
          key={item?.id ?? `${field.path}-${index}`}
          className="studio-collection-item"
        >
          <summary>{item?.title || `${noun} ${index + 1}`}</summary>
          <div className="studio-collection-actions">
            <IconButton
              label={copy.fields.moveUp}
              disabled={index === 0}
              onClick={() => {
                onChange(moveItem(items, index, index - 1));
                toast.success("studioOrderUpdated");
              }}
            >
              <ArrowUp size={15} />
            </IconButton>
            <IconButton
              label={copy.fields.moveDown}
              disabled={index === items.length - 1}
              onClick={() => {
                onChange(moveItem(items, index, index + 1));
                toast.success("studioOrderUpdated");
              }}
            >
              <ArrowDown size={15} />
            </IconButton>
            <IconButton
              label={copy.fields.remove}
              disabled={items.length <= (field.minItems ?? 0)}
              onClick={() => {
                onChange(items.filter((_, position) => position !== index));
                toast.success("studioItemRemoved");
              }}
            >
              <Trash2 size={15} />
            </IconButton>
          </div>
          {renderItem(index)}
        </details>
      ))}
      <Button
        variant="outline"
        className="studio-add-item"
        disabled={
          field.maxItems !== undefined && items.length >= field.maxItems
        }
        icon={<Plus size={16} />}
        onClick={onAdd}
      >
        {copy.fields.add}
      </Button>
    </fieldset>
  );
}
