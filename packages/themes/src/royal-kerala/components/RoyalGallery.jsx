"use client";

import { useGallerySelection } from "../../hooks/useGallerySelection.js";
import { Modal } from "@repo/ui/components";
import { InvitationPhoto } from "../../components/InvitationSection.jsx";
import { RoyalHeading } from "./PalaceLayers.jsx";

export function RoyalGallery({ copy, images }) {
  const { selected, select, clear } = useGallerySelection(images);
  const resolveImage = (image) => ({
    ...image,
    alt: image.alt || copy[image.altKey] || "",
  });
  return (
    <section id="gallery" className="rk-section rk-gallery">
      <div className="rk-wrap">
        <RoyalHeading copy={copy} />
        <div className="rk-gallery-grid">
          {images.map((image, index) => (
            <button
              key={image.id ?? `${image.src}-${index}`}
              type="button"
              className="rk-gallery-photo"
              onClick={() => select(image)}
              aria-label={`${copy.openLabel}: ${resolveImage(image).alt}`}
              data-reveal
              style={{ "--rk-stagger": `${(index % 3) * 100}ms` }}
            >
              <InvitationPhoto image={resolveImage(image)} />
              <span aria-hidden="true">+</span>
            </button>
          ))}
        </div>
        <Modal
          open={Boolean(selected)}
          onClose={clear}
          title={copy.dialogTitle}
          closeLabel={copy.closeLabel}
          className="rk-gallery-dialog"
        >
          {selected && <InvitationPhoto image={resolveImage(selected)} eager />}
        </Modal>
      </div>
    </section>
  );
}
