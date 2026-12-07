"use client";
import { useId, useState } from "react";
import { ImagePlus, Upload, Trash2 } from "lucide-react";
import { TextField, Button } from "@repo/ui/components";
import { toast } from "@repo/ui/utils";
import { studioContent as copy } from "@repo/content";
import { ImageCropDialog } from "./ImageCropDialog.jsx";

/** Local file selection demonstrates the upload interaction without a server. */
export function ImageField({
  label,
  value = {},
  safeValue = {},
  onChange,
  onUpload,
  pending,
  describedBy,
  invalid,
  onCrop,
  saved,
}) {
  const id = useId();
  const [failedSource, setFailedSource] = useState(null);
  const [cropOpen, setCropOpen] = useState(false);
  return (
    <fieldset
      className="studio-image-field"
      aria-describedby={describedBy}
      aria-busy={pending || undefined}
      aria-invalid={invalid || undefined}
    >
      <legend>{label}</legend>
      <div className="studio-image-preview">
        {safeValue.src && failedSource !== safeValue.src ? (
          <img
            src={safeValue.src}
            alt={safeValue.alt || ""}
            decoding="async"
            loading="lazy"
            style={{ objectPosition: safeValue.position ?? "50% 50%" }}
            onError={() => setFailedSource(safeValue.src)}
          />
        ) : (
          <span>
            <ImagePlus size={28} strokeWidth={1.3} />
            <small>
              {value.src ? copy.fields.failedImage : copy.fields.noImage}
            </small>
          </span>
        )}
      </div>
      <label className="studio-file-button" htmlFor={id}>
        <Upload size={16} aria-hidden="true" />
        {pending
          ? copy.fields.processing
          : value.src
            ? copy.fields.replace
            : copy.fields.upload}
        <input
          id={id}
          className="studio-sr-only"
          type="file"
          disabled={pending}
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onUpload(file);
            event.target.value = "";
          }}
        />
      </label>
      {value.src && (
        <Button
          variant="ghost"
          icon={<Trash2 size={15} />}
          onClick={() => {
            onChange({ ...value, src: "" });
            toast.success("studioItemRemoved");
          }}
        >
          {copy.fields.removeImage}
        </Button>
      )}
      <p className="studio-field-hint">{copy.fields.imageHint}</p>
      <p className="studio-field-hint" role="status">
        {pending
          ? copy.fields.processing
          : safeValue.src?.startsWith("blob:")
            ? saved
              ? copy.fields.savedLocally
              : copy.fields.photoReady
            : ""}
      </p>
      {onCrop && safeValue.src?.startsWith("blob:") && (
        <>
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => setCropOpen(true)}
          >
            {copy.fields.crop}
          </Button>
          {cropOpen && (
            <ImageCropDialog
              key={safeValue.src}
              open
              src={safeValue.src}
              onClose={() => setCropOpen(false)}
              onCrop={onCrop}
            />
          )}
        </>
      )}
      <TextField
        variant="compact"
        label={copy.fields.alt}
        value={value.alt ?? ""}
        onChange={(event) => onChange({ ...value, alt: event.target.value })}
      />
      <details className="studio-field-details">
        <summary>{copy.fields.position}</summary>
        <TextField
          variant="compact"
          label={copy.fields.position}
          value={value.position ?? "50% 50%"}
          onChange={(event) =>
            onChange({ ...value, position: event.target.value })
          }
        />
      </details>
    </fieldset>
  );
}
