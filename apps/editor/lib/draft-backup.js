import { studioConfig, getImageRestrictions } from "@repo/config";
import { draftStorage, mapDraftValues } from "./draft-storage.js";
import {
  migrateDraft,
  assertDraftCompatible,
  failDraft,
  editableAppearance,
} from "./draft-schema.js";
import { createItemId } from "./item-id.js";
import { validateLocalImage, optimizeImage } from "@repo/storage/client";
import { safeCustomizationText } from "@repo/firebase/safe-data";

const magic = new TextEncoder().encode("MOMENTIA-DRAFT\n");
const limits = studioConfig.drafts;
const imageTypes = studioConfig.upload.imageTypes;
const audioTypes = studioConfig.upload.audioTypes;
async function validateAsset(asset, decodePixels = true) {
  const file = asset.file;
  const image = asset.kind === "image";
  if (
    !(file instanceof Blob) ||
    !["image", "music"].includes(asset.kind) ||
    !(image ? imageTypes : audioTypes).includes(file.type) ||
    !file.size ||
    file.size >
      (image
        ? studioConfig.upload.maxSourceImageBytes
        : studioConfig.upload.maxAudioBytes)
  )
    failDraft("invalid");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const matches = (offset, text) =>
    [...text].every(
      (character, index) => bytes[offset + index] === character.charCodeAt(0),
    );
  const signatures = {
    "image/jpg": bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
    "image/jpeg": bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
    "image/png": [137, 80, 78, 71, 13, 10, 26, 10].every(
      (byte, index) => bytes[index] === byte,
    ),
    "image/webp": matches(0, "RIFF") && matches(8, "WEBP"),
    "audio/mpeg":
      matches(0, "ID3") || (bytes[0] === 255 && (bytes[1] & 224) === 224),
    "audio/wav": matches(0, "RIFF") && matches(8, "WAVE"),
    "audio/x-wav": matches(0, "RIFF") && matches(8, "WAVE"),
    "audio/ogg": matches(0, "OggS"),
  };
  if (!signatures[file.type]) failDraft("invalid");
  if (image) {
    await validateLocalImage(file, { decodePixels });
  }
}
/** A bounded binary envelope: JSON manifest followed by original Blob bytes.
 * No ZIP dependencies, base64 inflation, network requests or executable imports.
 */
export async function exportLocalDraft(id, uid = null) {
  const loaded = await draftStorage.load(id, uid);
  if (!loaded) failDraft("deleted");
  return createDraftBackup(loaded);
}
/** Also supports in-memory recovery when quota prevents another IndexedDB save. */
export async function createDraftBackup(loaded) {
  loaded = { ...loaded, draft: migrateDraft(loaded.draft) };
  if (loaded.assets.length > limits.maxAssets) failDraft("invalid");
  for (const asset of loaded.assets) await validateAsset(asset);
  const header = new TextEncoder().encode(
    JSON.stringify({
      format: "momentia-draft",
      version: 1,
      draft: { ...loaded.draft, ownerUid: null, storageRevision: 0 },
      assets: loaded.assets.map((asset) => ({
        id: asset.id,
        kind: asset.kind,
        name: String(asset.name ?? "").slice(0, 255),
        mimeType: asset.file.type,
        size: asset.file.size,
      })),
    }),
  );
  if (header.byteLength > limits.maxHeaderBytes) failDraft("invalid");
  const size = new Uint8Array(4);
  new DataView(size.buffer).setUint32(0, header.byteLength);
  const file = new Blob(
    [magic, size, header, ...loaded.assets.map((asset) => asset.file)],
    { type: "application/octet-stream" },
  );
  if (file.size > limits.maxBackupBytes) failDraft("invalid");
  return { file, name: `momentia-${loaded.draft.id}.momentia` };
}
export async function importLocalDraft(file, uid = null) {
  if (
    !(file instanceof Blob) ||
    file.size < magic.length + 4 ||
    file.size > limits.maxBackupBytes
  )
    failDraft("invalid");
  const prefix = new Uint8Array(
    await file.slice(0, magic.length + 4).arrayBuffer(),
  );
  if (!magic.every((byte, index) => prefix[index] === byte))
    failDraft("invalid");
  const headerLength = new DataView(prefix.buffer).getUint32(magic.length);
  let offset = magic.length + 4;
  if (
    headerLength < 1 ||
    headerLength > limits.maxHeaderBytes ||
    offset + headerLength > file.size
  )
    failDraft("invalid");
  let manifest;
  try {
    manifest = JSON.parse(
      await file.slice(offset, offset + headerLength).text(),
    );
  } catch {
    failDraft("invalid");
  }
  offset += headerLength;
  if (
    manifest?.format !== "momentia-draft" ||
    manifest.version !== 1 ||
    !Array.isArray(manifest.assets) ||
    manifest.assets.length > limits.maxAssets
  )
    failDraft("invalid");
  const original = migrateDraft(manifest.draft);
  const safeText = (value) => {
    if (typeof value === "string" && !safeCustomizationText(value))
      failDraft("invalid");
    if (value && typeof value === "object")
      Object.values(value).forEach(safeText);
  };
  safeText(original.content);
  safeText(original.appearance);
  safeText(original.validContent);
  safeText(original.validAppearance);
  const template = assertDraftCompatible(original);
  const assetLimits = new Map();
  const collectLimits = (value, path = "") => {
    if (typeof value === "string" && value.startsWith("studio-asset:")) {
      const id = value.slice(13),
        limits = getImageRestrictions(template.id, template.version, path);
      const previous = assetLimits.get(id);
      if (previous) {
        for (const key of ["maxBytes", "maxWidth", "maxHeight", "maxPixels"])
          limits[key] = Math.min(limits[key], previous[key]);
        for (const key of ["minWidth", "minHeight"])
          limits[key] = Math.max(limits[key], previous[key]);
      }
      assetLimits.set(id, limits);
    } else if (value && typeof value === "object")
      for (const [key, child] of Object.entries(value))
        collectLimits(child, path ? `${path}.${key}` : key);
  };
  collectLimits(original.content);
  collectLimits(original.validContent);
  collectLimits(original.appearance);
  collectLimits(original.validAppearance);
  const checkGallery = (field, value) => {
    if (
      field?.type === "gallery" &&
      Array.isArray(value) &&
      value.length >
        Math.min(
          field.maxItems ?? Infinity,
          getImageRestrictions(template.id, template.version, field.path)
            .maxCount,
        )
    )
      failDraft("invalid");
    if (field?.item && Array.isArray(value))
      value.forEach((child) => checkGallery(field.item, child));
    if (field?.fields && value && typeof value === "object")
      for (const [key, child] of Object.entries(field.fields))
        checkGallery(child, value[key]);
  };
  checkGallery(template.schema.content, original.content);
  const replacements = new Map(),
    assets = [];
  for (const descriptor of manifest.assets) {
    if (
      !descriptor ||
      !original.assetReferences.includes(descriptor.id) ||
      replacements.has(descriptor.id) ||
      !Number.isSafeInteger(descriptor.size) ||
      descriptor.size <= 0 ||
      offset + descriptor.size > file.size ||
      typeof descriptor.mimeType !== "string" ||
      typeof descriptor.name !== "string" ||
      descriptor.name.length > 255
    )
      failDraft("invalid");
    const asset = {
      id: createItemId(),
      kind: descriptor.kind,
      name: descriptor.name,
      file: file.slice(offset, offset + descriptor.size, descriptor.mimeType),
    };
    offset += descriptor.size;
    await validateAsset(asset, false);
    // New imported copies use metadata-free WebP; original backup stays intact.
    if (asset.kind === "image")
      asset.file = (
        await optimizeImage(asset.file, {
          limits: assetLimits.get(descriptor.id),
        })
      ).blob;
    replacements.set(descriptor.id, asset.id);
    assets.push(asset);
  }
  if (
    offset !== file.size ||
    replacements.size !== original.assetReferences.length
  )
    failDraft("invalid");
  const draft = mapDraftValues(original, (value) =>
    value.startsWith("studio-asset:")
      ? `studio-asset:${replacements.get(value.slice(13)) ?? failDraft("invalid")}`
      : value,
  );
  const defaults = new Set();
  const collect = (value) => {
    if (typeof value === "string") defaults.add(value);
    else if (value && typeof value === "object")
      Object.values(value).forEach(collect);
  };
  collect(template.defaultContent);
  collect(template.config);
  // Imported remote resource URLs must not trigger requests. Permit bundled
  // template resources, local asset references and exact approved-library URLs.
  const inspect = (field, value) => {
    if (field?.media && typeof value === "string" && value) {
      const prefix = "/api/music/";
      const suffix = `?${new URLSearchParams({ templateId: template.id, templateVersion: String(template.version) })}`;
      const library =
        value.startsWith(prefix) &&
        value.endsWith(suffix) &&
        /^[a-f0-9]{64}$/.test(value.slice(prefix.length, -suffix.length));
      if (
        !defaults.has(value) &&
        !value.startsWith("studio-asset:") &&
        !library
      )
        failDraft("invalid");
    }
    if (field?.item && Array.isArray(value))
      value.forEach((child) => inspect(field.item, child));
    if (field?.fields && value && typeof value === "object")
      for (const [name, child] of Object.entries(field.fields))
        inspect(child, value[name]);
  };
  inspect(template.schema.content, draft.content);
  inspect(template.schema.appearance, draft.appearance);
  inspect(template.schema.content, draft.validContent);
  inspect(template.schema.appearance, draft.validAppearance);
  const now = new Date().toISOString();
  const imported = {
    ...draft,
    id: createItemId(),
    ownerUid: null,
    storageRevision: 0,
    assetReferences: assets.map((asset) => asset.id),
    appearance: editableAppearance(
      template.schema.appearance,
      draft.appearance,
    ),
    validAppearance: editableAppearance(
      template.schema.appearance,
      draft.validAppearance,
    ),
    createdAt: now,
    updatedAt: now,
    lastSavedAt: now,
  };
  const storageRevision = await draftStorage.create(imported, assets, uid);
  return { ...imported, storageRevision };
}
