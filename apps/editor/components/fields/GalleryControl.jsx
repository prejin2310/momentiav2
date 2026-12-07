"use client";
import { useId } from "react";
import { Upload } from "lucide-react";
import { studioContent as copy } from "@repo/content";
import { RepeatableControl } from "./RepeatableControl.jsx";
/** Images keep the same item schema and store operations as other collections. */
export function GalleryControl(props) {
  const id = useId();
  return (
    <div>
      <label className="studio-file-button" htmlFor={id}>
        <Upload size={16} aria-hidden="true" />
        {props.pending ? copy.fields.processing : copy.fields.replaceGallery}
        <input
          id={id}
          className="studio-sr-only"
          type="file"
          multiple
          disabled={props.pending}
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            if (files.length) void props.onFiles(files);
          }}
        />
      </label>
      <p className="studio-field-hint" role="status">
        {props.pending ? copy.fields.processing : copy.fields.galleryHint}
      </p>
      <RepeatableControl
        {...props}
        field={{
          ...props.field,
          maxItems: Math.min(
            props.field.maxItems ?? props.mediaLimit,
            props.mediaLimit,
          ),
        }}
      />
    </div>
  );
}
