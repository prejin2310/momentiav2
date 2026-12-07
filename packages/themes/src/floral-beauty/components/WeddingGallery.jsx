"use client";

import { useGallerySelection } from "../../hooks/useGallerySelection.js";
import { Modal } from "@repo/ui/components";
import { InvitationPhoto } from "../../components/InvitationSection.jsx";
import { LetterHeading } from "./LetterTypography.jsx";

export function WeddingGallery({ copy }) {
  const { selected, select, clear } = useGallerySelection(copy.images);
  return (
    <section id="gallery" className="fb-section fb-gallery">
      <div className="fb-wrap">
        <LetterHeading
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.description}
        />
        <div className="fb-gallery-grid">
          {copy.images.map((image, index) => (
            <button
              type="button"
              key={image.id ?? `${image.src}-${index}`}
              className="fb-gallery-image"
              aria-label={`${copy.openLabel}: ${image.alt}`}
              onClick={() => select(image)}
              data-reveal
            >
              <InvitationPhoto image={image} className="fb-photo" />
              <span aria-hidden="true">+</span>
            </button>
          ))}
        </div>
        <Modal
          open={Boolean(selected)}
          onClose={clear}
          title={copy.dialogTitle}
          closeLabel={copy.closeLabel}
          className="fb-gallery-dialog"
        >
          {selected && (
            <InvitationPhoto image={selected} className="fb-photo" eager />
          )}
        </Modal>
      </div>
    </section>
  );
}
