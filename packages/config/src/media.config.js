import { backendConfig } from "./backend.config.js";

const freeze = (value) => {
  if (value && typeof value === "object") {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};
/** Public data-only policies. They never authorize publishing or customer uploads. */
export const templateMediaConfig = freeze({
  "bougainvillea-villa": {
    "1.0.0": {
      fields: {
        bride: { path: "images.bride", maxCount: 1 },
        groom: { path: "images.groom", maxCount: 1 },
        gallery: { path: "images.gallery", maxCount: 4 },
      },
      music: { enabled: true, allowedTrackIds: "approved-library" },
    },
  },
  "divine-heritage": {
    "1.0.0": {
      fields: {
        bride: { path: "images.bride" },
        groom: { path: "images.groom" },
        gallery: { path: "images.gallery", maxCount: 4 },
      },
      music: { enabled: true, allowedTrackIds: "approved-library" },
    },
  },
  "the-eternal-vows": {
    1: {
      fields: { gallery: { path: "gallery.images" } },
      music: { enabled: true, allowedTrackIds: "approved-library" },
    },
  },
  "floral-beauty": {
    1: {
      fields: { gallery: { path: "gallery.images" } },
      music: { enabled: true, allowedTrackIds: "approved-library" },
    },
  },
  "royal-kerala": {
    1: {
      fields: {
        bride: { path: "images.bride" },
        groom: { path: "images.groom" },
        gallery: { path: "images.gallery" },
      },
      music: { enabled: true, allowedTrackIds: "approved-library" },
    },
  },
});
export const imageProcessingConfig = freeze({
  inputTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
  maxInputBytes: 5 * 1024 * 1024,
  maxInputWidth: 8192,
  maxInputHeight: 8192,
  maxInputPixels: 40_000_000,
  preferredMaxEdge: 2048,
  maxQuality: 1,
  minQuality: 0.72,
  qualitySteps: 6,
  resizeFactor: 0.82,
  resizeSteps: 16,
  timeoutMs: 60000,
});
/** Preview-only fields still receive platform optimization, without gaining a
 * publishing slot. Only the future server publisher may authorize cloud media.
 */
export function getImageRestrictions(templateId, version, path = "") {
  const versions = Object.hasOwn(templateMediaConfig, templateId)
    ? templateMediaConfig[templateId]
    : null;
  const policy =
    versions && Object.hasOwn(versions, String(version))
      ? versions[String(version)]
      : null;
  for (const [slot, rule] of Object.entries(policy?.fields ?? {})) {
    if (path !== rule.path && !path.startsWith(`${rule.path}.`)) continue;
    const ceiling = backendConfig.media[slot];
    const limits = { ...backendConfig.media.images, ...ceiling };
    for (const key of [
      "maxBytes",
      "maxCount",
      "maxWidth",
      "maxHeight",
      "maxPixels",
    ])
      limits[key] = Math.min(limits[key], rule[key] ?? limits[key]);
    for (const key of ["minWidth", "minHeight"])
      limits[key] = Math.max(limits[key], rule[key] ?? limits[key]);
    return { ...limits, slot, fieldPath: rule.path };
  }
  return { ...backendConfig.media.images, ...backendConfig.media.gallery };
}
