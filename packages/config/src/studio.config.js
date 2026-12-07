import { backendConfig } from "./backend.config.js";
import { imageProcessingConfig } from "./media.config.js";
/** Studio settings, independent of invitation appearance. */
export const studioConfig = {
  home: process.env.NEXT_PUBLIC_STUDIO_URL ?? "http://localhost:3002",
  webHome: process.env.NEXT_PUBLIC_WEB_URL ?? "http://localhost:3000",
  defaultTemplateId: "the-eternal-vows",
  defaultSection: "couple",
  defaultDevice: "mobile",
  defaultZoom: 100,
  guideStorageKey: "momentia-studio-guide-v2",
  drafts: {
    maxBackupBytes: 100_000_000,
    maxHeaderBytes: 2_000_000,
    maxAssets: 32,
  },
  zoom: { min: 50, max: 200, step: 10 },
  devices: [
    {
      id: "mobile",
      label: "Mobile",
      width: 390,
      height: 780,
      icon: "Smartphone",
    },
    { id: "tablet", label: "Tablet", width: 768, height: 1024, icon: "Tablet" },
    {
      id: "desktop",
      label: "Desktop",
      width: 1440,
      height: 900,
      icon: "Monitor",
    },
  ],
  tools: [
    { id: "content", label: "Content", icon: "Type" },
    { id: "appearance", label: "Appearance", icon: "Palette" },
    { id: "photos", label: "Photos", icon: "Image" },
    { id: "music", label: "Music", icon: "Music2" },
    { id: "settings", label: "Settings", icon: "Settings2" },
  ],
  upload: {
    audioTypes: ["audio/mpeg", "audio/wav", "audio/x-wav", "audio/ogg"],
    maxAudioBytes: 10 * 1024 * 1024,
    imageTypes: imageProcessingConfig.inputTypes,
    maxImageBytes: backendConfig.media.gallery.maxBytes,
    maxSourceImageBytes: imageProcessingConfig.maxInputBytes,
    maxImageWidth: backendConfig.media.images.maxWidth,
    maxImageHeight: backendConfig.media.images.maxHeight,
    maxImagePixels: backendConfig.media.images.maxPixels,
  },
};

/** Link the website to the standalone editor with the chosen template. */
export function getStudioUrl(templateId) {
  const url = new URL(studioConfig.home);
  url.searchParams.set("template", templateId);
  return url.href;
}

/** Navigation only: local content, IDs and auth tokens never cross origins. */
export function getStudioDraftsUrl() {
  const url = new URL(studioConfig.home);
  url.searchParams.set("drafts", "local");
  return url.href;
}
