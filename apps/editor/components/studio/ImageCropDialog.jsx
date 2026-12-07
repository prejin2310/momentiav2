"use client";
import { useState } from "react";
import { Button, Modal, StyledSelect } from "@repo/ui/components";
import { studioContent as copy } from "@repo/content";

/** Crop normalized oriented pixels. Processing/persistence stay in the store. */
export function ImageCropDialog({ open, src, onClose, onCrop }) {
  const [dimensions, setDimensions] = useState(null);
  const [ratio, setRatio] = useState("original");
  const [x, setX] = useState(50),
    [y, setY] = useState(50);
  const [busy, setBusy] = useState(false);
  const sourceRatio = dimensions ? dimensions.width / dimensions.height : 1;
  const targetRatio = ratio === "original" ? sourceRatio : Number(ratio);
  const width = Math.min(1, targetRatio / sourceRatio),
    height = Math.min(1, sourceRatio / targetRatio);
  return (
    <Modal
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      title={copy.fields.cropTitle}
      closeLabel={copy.persistence.cancel}
      className="studio-photo-crop-modal"
    >
      <div
        className="studio-photo-crop-preview"
        style={{
          aspectRatio: targetRatio,
          width: `min(100%, ${38 * targetRatio}dvh)`,
        }}
      >
        <img
          src={src}
          alt={copy.fields.cropPreview}
          style={{ objectPosition: `${x}% ${y}%` }}
          decoding="async"
          onLoad={(event) =>
            setDimensions({
              width: event.currentTarget.naturalWidth,
              height: event.currentTarget.naturalHeight,
            })
          }
        />
      </div>
      <StyledSelect
        label={copy.fields.cropRatio}
        value={ratio}
        disabled={busy}
        onChange={(event) => setRatio(event.target.value)}
      >
        <option value="original">{copy.fields.originalRatio}</option>
        <option value="1">{copy.fields.squareRatio}</option>
        <option value="0.8">{copy.fields.portraitRatio}</option>
        <option value="1.7777777777777777">{copy.fields.landscapeRatio}</option>
      </StyledSelect>
      <label className="studio-photo-crop-range">
        {copy.fields.horizontal}
        <input
          type="range"
          min="0"
          max="100"
          value={x}
          disabled={busy}
          onChange={(event) => setX(Number(event.target.value))}
        />
      </label>
      <label className="studio-photo-crop-range">
        {copy.fields.vertical}
        <input
          type="range"
          min="0"
          max="100"
          value={y}
          disabled={busy}
          onChange={(event) => setY(Number(event.target.value))}
        />
      </label>
      <p className="studio-field-hint">{copy.fields.cropHint}</p>
      <div className="studio-guide-actions">
        <Button variant="outline" disabled={busy} onClick={onClose}>
          {copy.persistence.cancel}
        </Button>
        <Button
          tone="yellow"
          loading={busy}
          disabled={!dimensions}
          onClick={async () => {
            setBusy(true);
            try {
              if (
                await onCrop({
                  x: ((1 - width) * x) / 100,
                  y: ((1 - height) * y) / 100,
                  width,
                  height,
                })
              )
                onClose();
            } finally {
              setBusy(false);
            }
          }}
        >
          {copy.fields.applyCrop}
        </Button>
      </div>
    </Modal>
  );
}
