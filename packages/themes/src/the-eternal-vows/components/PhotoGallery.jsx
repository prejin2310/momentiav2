"use client";

import { useGallerySelection } from "../../hooks/useGallerySelection.js";
import { Modal } from "@repo/ui/components";
import { Plus } from "lucide-react";
import {
  InvitationSection,
  SectionHeading,
  InvitationPhoto,
} from "../../components/InvitationSection.jsx";

export function PhotoGallery({ copy }) {
  const { selected, select, clear } = useGallerySelection(copy.images);
  return (
    <InvitationSection id="gallery" className="ev-gallery">
      <SectionHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />
      <div className="ev-gallery-grid">
        {copy.images.map((image, index) => (
          <button
            key={image.id ?? `${image.src}-${index}`}
            type="button"
            className="ev-gallery-photo"
            onClick={() => select(image)}
            aria-label={`${copy.openLabel}: ${image.alt}`}
          >
            <InvitationPhoto image={image} />
            <span className="ev-gallery-plus">
              <Plus size={20} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
      <Modal
        open={Boolean(selected)}
        onClose={clear}
        title={copy.dialogTitle}
        closeLabel={copy.closeLabel}
        className="ev-gallery-dialog"
      >
        {selected && <InvitationPhoto image={selected} eager />}
      </Modal>
    </InvitationSection>
  );
}
