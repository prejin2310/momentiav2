"use client";
import { useId } from "react";
import { RotateCcw } from "lucide-react";
import { Accordion } from "@repo/ui/components";
import { getFieldValue, createRepeatableItem } from "@repo/themes";
import { validationMessages, getImageRestrictions } from "@repo/config";
import { studioContent as copy } from "@repo/content";
import { useStudioEditor } from "../../store/EditorProvider.jsx";
import { createItemId } from "../../lib/item-id.js";
import {
  fieldKey,
  joinPath,
  isFieldVisible,
} from "../../lib/field-validation.js";
import { IconButton } from "../studio/IconButton.jsx";
import { TextControl } from "./TextControl.jsx";
import { TextareaControl } from "./TextareaControl.jsx";
import { NumberControl } from "./NumberControl.jsx";
import { SelectControl } from "./SelectControl.jsx";
import { ToggleControl } from "./ToggleControl.jsx";
import { ColourControl } from "./ColourControl.jsx";
import { PaletteControl } from "./PaletteControl.jsx";
import { FontControl } from "./FontControl.jsx";
import { ImageControl } from "./ImageControl.jsx";
import { GalleryControl } from "./GalleryControl.jsx";
import { DateControl } from "./DateControl.jsx";
import { TimeControl } from "./TimeControl.jsx";
import { UrlControl } from "./UrlControl.jsx";
import { MusicControl } from "./MusicControl.jsx";
import { RepeatableControl } from "./RepeatableControl.jsx";
import { SectionOrderControl } from "./SectionOrderControl.jsx";

const controls = {
  text: TextControl,
  textarea: TextareaControl,
  number: NumberControl,
  select: SelectControl,
  toggle: ToggleControl,
  colour: ColourControl,
  color: ColourControl,
  palette: PaletteControl,
  font: FontControl,
  image: ImageControl,
  gallery: GalleryControl,
  date: DateControl,
  time: TimeControl,
  url: UrlControl,
  music: MusicControl,
  repeatable: RepeatableControl,
  "section-order": SectionOrderControl,
};

/** Template-independent control dispatcher. Paths in repeatable items are relative. */
export function DynamicFieldRenderer({
  field,
  scope = "content",
  prefix = "",
}) {
  const editor = useStudioEditor();
  const errorId = useId();
  if (!field || field.readOnly || !isFieldVisible(field, editor, prefix))
    return null;
  const path = joinPath(prefix, field.path);
  const key = fieldKey(scope, path);
  const raw = getFieldValue(editor[scope], path);
  const accepted = getFieldValue(
    scope === "content" ? editor.previewContent : editor.previewAppearance,
    path,
  );
  const paletteColour = path.startsWith("paletteOverrides.")
    ? editor.template.palettes[editor.appearance.paletteId]?.[
        path.split(".").at(-1)
      ]
    : undefined;
  const value = raw ?? paletteColour ?? field.default;
  const safeValue = accepted ?? paletteColour ?? field.default;
  const errorKey =
    editor.errors[key] ??
    (["image", "music"].includes(field.type)
      ? Object.entries(editor.errors).find(([name]) =>
          name.startsWith(`${key}.`),
        )?.[1]
      : null);
  const error = validationMessages[errorKey];
  const pending = Object.keys(editor.pending).some(
    (name) => name === key || name.startsWith(`${key}.`),
  );
  const inputProps = {
    label: field.required ? `${field.label} *` : field.label,
    required: field.required,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? errorId : undefined,
  };
  const onChange = (next) =>
    field.type === "palette"
      ? editor.choosePalette(next)
      : editor.change(scope, path, next);
  const onReset = () =>
    field.fields || field.item
      ? editor.requestReset({ kind: "field", scope, path })
      : editor.resetField(scope, path);
  const resetAction = (
    <IconButton
      label={`${copy.fields.reset}: ${field.label}`}
      onClick={onReset}
    >
      <RotateCcw size={14} />
    </IconButton>
  );
  const integrated =
    [
      "text",
      "textarea",
      "number",
      "date",
      "time",
      "url",
      "select",
      "font",
      "colour",
      "color",
    ].includes(field.type) && field.control !== "slider";
  if (integrated) {
    inputProps.endAction = resetAction;
    inputProps.variant = "compact";
  }
  const renderFields = ({ exclude = [] } = {}) => (
    <DynamicFields
      field={field}
      scope={scope}
      prefix={prefix}
      exclude={exclude}
    />
  );
  const Control = controls[field.type];
  return (
    <div
      className="studio-dynamic-field"
      data-field-key={key}
      data-field-type={field.type}
      data-field-control={field.control}
      data-invalid={Boolean(error)}
    >
      {field.type === "group" ? (
        <Accordion
          variant="settings"
          className="studio-field-accordion"
          items={[{ id: key, question: field.label, content: renderFields() }]}
        />
      ) : (
        Control && (
          <Control
            field={field}
            value={value}
            safeValue={safeValue}
            inputProps={inputProps}
            onChange={onChange}
            pending={pending}
            saved={editor.saveStatus === "saved"}
            onCrop={(crop) =>
              editor.cropMedia(scope, joinPath(path, "src"), crop)
            }
            onFiles={(files) => editor.uploadGallery(scope, path, files)}
            mediaLimit={
              getImageRestrictions(
                editor.templateId,
                editor.template.version,
                path,
              ).maxCount
            }
            onUpload={(file, child = "src", kind = "image") =>
              editor.uploadMedia(scope, joinPath(path, child), file, kind)
            }
            renderFields={renderFields}
            onAdd={() => {
              const item = createRepeatableItem(field, createItemId());
              if (item && typeof item === "object" && !item.id)
                item.id = createItemId();
              onChange([...(value ?? []), item]);
            }}
            renderItem={(index) => (
              <DynamicFieldRenderer
                field={field.item}
                scope={scope}
                prefix={`${path}.${index}`}
              />
            )}
          />
        )
      )}
      {error && (
        <p id={errorId} className="studio-inline-error" role="status">
          {error}
        </p>
      )}
      {!integrated && <div className="studio-field-reset">{resetAction}</div>}
    </div>
  );
}

export function DynamicFields({
  field,
  scope = "content",
  prefix = "",
  exclude = [],
}) {
  return (
    <div className="studio-fields">
      {Object.values(field?.fields ?? {})
        .filter((child) => !child.readOnly && !exclude.includes(child.path))
        .map((child) => (
          <DynamicFieldRenderer
            key={child.path}
            field={child}
            scope={scope}
            prefix={prefix}
          />
        ))}
    </div>
  );
}
