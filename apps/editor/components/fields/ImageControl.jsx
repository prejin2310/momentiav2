"use client";
import { ImageField } from "../studio/ImageField.jsx";
export function ImageControl({
  value,
  safeValue,
  onChange,
  onUpload,
  pending,
  inputProps,
  onCrop,
  saved,
  field,
  renderFields,
}) {
  return (
    <>
      <ImageField
        label={inputProps.label}
        value={value ?? {}}
        safeValue={safeValue ?? {}}
        onChange={onChange}
        onUpload={onUpload}
        pending={pending}
        onCrop={onCrop}
        saved={saved}
        describedBy={inputProps["aria-describedby"]}
        invalid={inputProps["aria-invalid"]}
      />
      {renderFields?.({
        exclude: ["src", "alt", "position"]
          .map((key) => field?.fields?.[key]?.path)
          .filter(Boolean),
      })}
    </>
  );
}
