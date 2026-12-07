"use client";
import { useState } from "react";
/** Resolve a selected photo from the current collection so replacements and removals stay live. */
export function useGallerySelection(images) {
  const [selectedId, setSelectedId] = useState(null);
  return {
    selected: images.find((image) => (image.id ?? image.src) === selectedId),
    select: (image) => setSelectedId(image.id ?? image.src),
    clear: () => setSelectedId(null),
  };
}
