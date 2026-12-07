"use client";
import { useState } from "react";
import {
  Search,
  ChevronRight,
  GripVertical,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  PanelTop,
  Heart,
  CalendarDays,
} from "lucide-react";
import { TextField } from "@repo/ui/components";
import { studioContent as copy } from "@repo/content";
import { IconButton } from "./IconButton.jsx";
import { getNavigation } from "../../lib/studio-schema.js";

export function SectionNavigation({
  template,
  appearance,
  selected,
  onSelect,
  onToggle,
  onReorder,
  compact = false,
}) {
  const [query, setQuery] = useState("");
  const [dragging, setDragging] = useState(null);
  const [reordering, setReordering] = useState(false);
  const sections = getNavigation(template, appearance);
  const title = (id) =>
    copy.inspector.sectionLabels[id] ??
    sections.find((section) => section.id === id)?.label ??
    id;
  const matches = (id) => title(id).toLowerCase().includes(query.toLowerCase());
  return (
    <div className="studio-section-navigation">
      <div className="studio-panel-intro">
        {!compact && (
          <>
            <span className="studio-eyebrow">{copy.studio}</span>
            <h2>{copy.navigation.title}</h2>
          </>
        )}
        <p>{copy.navigation.subtitle}</p>
      </div>
      <div className="studio-section-search">
        <Search size={16} aria-hidden="true" />
        <TextField
          className="studio-search-input"
          label={copy.navigation.search}
          placeholder={copy.navigation.search}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <p className="studio-list-label">{copy.navigation.shared}</p>
      <div className="studio-essentials">
        {["couple", "wedding"].filter(matches).map((id) => {
          const Icon = id === "couple" ? Heart : CalendarDays;
          return (
            <button
              type="button"
              key={id}
              data-selected={selected === id}
              aria-pressed={selected === id}
              aria-label={`${copy.navigation.edit}: ${title(id)}`}
              onClick={() => onSelect(id)}
            >
              <Icon size={17} strokeWidth={1.6} aria-hidden="true" />
              <span>{title(id)}</span>
              <ChevronRight
                className="studio-section-edit-cue"
                size={16}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
      <div className="studio-list-heading">
        <p className="studio-list-label">{copy.navigation.sections}</p>
        <IconButton
          label={copy.navigation.reorder}
          aria-pressed={reordering}
          onClick={() => setReordering((value) => !value)}
        >
          <ArrowUpDown size={15} />
        </IconButton>
      </div>
      <ol className="studio-section-list">
        {sections
          .filter((section) => matches(section.id))
          .map((section) => {
            const visible = appearance.sections[section.id] !== false;
            const order = appearance.sectionOrder;
            const position = order.indexOf(section.id);
            return (
              <li
                key={section.id}
                data-selected={selected === section.id}
                data-hidden={!visible}
                data-dragging={dragging === section.id}
                draggable={section.reorderable && reordering}
                onDragStart={(event) => {
                  if (!section.reorderable) return;
                  event.dataTransfer.setData("text/plain", section.id);
                  event.dataTransfer.effectAllowed = "move";
                  setDragging(section.id);
                }}
                onDragEnd={() => setDragging(null)}
                onDragOver={(event) => {
                  if (section.reorderable && dragging) event.preventDefault();
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  if (section.reorderable && dragging)
                    onReorder(dragging, section.id);
                  setDragging(null);
                }}
              >
                <button
                  className="studio-section-select"
                  type="button"
                  aria-pressed={selected === section.id}
                  aria-label={`${copy.navigation.edit}: ${title(section.id)}`}
                  onClick={() => onSelect(section.id)}
                >
                  <span className="studio-section-glyph" aria-hidden="true">
                    {section.role === "opening" ? (
                      <PanelTop size={17} strokeWidth={1.6} />
                    ) : (
                      <GripVertical size={15} />
                    )}
                  </span>
                  <span>{title(section.id)}</span>
                  <ChevronRight
                    className="studio-section-edit-cue"
                    size={16}
                    aria-hidden="true"
                  />
                </button>
                <IconButton
                  className="studio-visibility"
                  label={`${visible ? copy.navigation.hide : copy.navigation.show}: ${title(section.id)}`}
                  aria-pressed={visible}
                  onClick={() => onToggle(section.id)}
                >
                  {visible ? <Eye size={15} /> : <EyeOff size={15} />}
                </IconButton>
                {section.reorderable &&
                  (selected === section.id || reordering) && (
                    <div className="studio-section-reorder">
                      <IconButton
                        label={copy.navigation.up}
                        disabled={position <= 0}
                        onClick={() =>
                          onReorder(section.id, order[position - 1])
                        }
                      >
                        <ArrowUp size={14} />
                      </IconButton>
                      <IconButton
                        label={copy.navigation.down}
                        disabled={position === order.length - 1}
                        onClick={() =>
                          onReorder(section.id, order[position + 1])
                        }
                      >
                        <ArrowDown size={14} />
                      </IconButton>
                    </div>
                  )}
              </li>
            );
          })}
      </ol>
      {!["couple", "wedding", ...sections.map((section) => section.id)].some(
        matches,
      ) && <p className="studio-field-hint">{copy.navigation.empty}</p>}
    </div>
  );
}
