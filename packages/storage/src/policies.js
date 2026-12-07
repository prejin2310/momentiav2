import "server-only";
import { backendConfig, templateMediaConfig } from "@repo/config";
import { mediaFailure } from "./errors.js";
const freeze = (value) => {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
};
/** Normalize code-owned policies against platform ceilings; never accept request policies. */
export function defineTemplateMediaPolicy({ fields, music }) {
  if (
    !fields ||
    !music ||
    typeof music.enabled !== "boolean" ||
    !(
      music.allowedTrackIds === "approved-library" ||
      (Array.isArray(music.allowedTrackIds) &&
        music.allowedTrackIds.length <= 50 &&
        music.allowedTrackIds.every(
          (id) => typeof id === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(id),
        ))
    )
  )
    mediaFailure("invalid");
  const normalized = {};
  for (const [slot, rule] of Object.entries(fields)) {
    if (
      !["bride", "groom", "gallery", "cover"].includes(slot) ||
      !rule ||
      typeof rule.path !== "string" ||
      !/^[a-zA-Z][a-zA-Z0-9.]*$/.test(rule.path)
    )
      mediaFailure("invalid");
    const ceiling = backendConfig.media[slot];
    const limits = { ...ceiling, ...backendConfig.media.images, ...rule };
    for (const key of [
      "maxCount",
      "maxBytes",
      "maxWidth",
      "maxHeight",
      "maxPixels",
    ]) {
      const maximum = ceiling[key] ?? backendConfig.media.images[key];
      if (
        !Number.isSafeInteger(limits[key]) ||
        limits[key] < 1 ||
        limits[key] > maximum
      )
        mediaFailure("invalid");
    }
    for (const key of ["minWidth", "minHeight"])
      if (
        !Number.isSafeInteger(limits[key]) ||
        limits[key] < 1 ||
        limits[key] > limits[key.replace("min", "max")]
      )
        mediaFailure("invalid");
    normalized[slot] = limits;
  }
  return freeze({ fields: normalized, music, customerMusicUploads: false });
}
export const templateMediaPolicies = freeze(
  Object.fromEntries(
    Object.entries(templateMediaConfig).map(([id, versions]) => [
      id,
      Object.fromEntries(
        Object.entries(versions).map(([version, policy]) => [
          version,
          defineTemplateMediaPolicy(policy),
        ]),
      ),
    ]),
  ),
);
export function getTemplateMediaPolicy(templateId, version) {
  if (
    typeof templateId !== "string" ||
    !Object.hasOwn(templateMediaPolicies, templateId) ||
    !Object.hasOwn(templateMediaPolicies[templateId], String(version))
  )
    mediaFailure("invalid");
  return templateMediaPolicies[templateId][String(version)];
}
export function allowsMusic(policy, trackId) {
  return (
    policy.music.enabled &&
    (policy.music.allowedTrackIds === "approved-library" ||
      policy.music.allowedTrackIds.includes(trackId))
  );
}
