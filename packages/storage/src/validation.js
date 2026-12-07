import "server-only";
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { parseBuffer } from "music-metadata";
import { backendConfig } from "@repo/config";
import { mediaFailure } from "./errors.js";
import { getTemplateMediaPolicy } from "./policies.js";
import { hasPrivateMetadata } from "./images/format.js";

const bytesOf = (input, maxBytes) => {
  if (
    !(input instanceof Uint8Array) ||
    !input.byteLength ||
    input.byteLength > maxBytes
  )
    mediaFailure("invalid");
  return Buffer.from(input);
};
export async function validateCustomerImage(input, restrictions) {
  const limits = { ...backendConfig.media.images, ...restrictions };
  if (
    !Number.isSafeInteger(limits.maxBytes) ||
    limits.maxBytes < 1 ||
    limits.maxBytes > backendConfig.media.gallery.maxBytes
  )
    mediaFailure("invalid");
  for (const key of ["maxWidth", "maxHeight", "maxPixels"]) {
    if (
      !Number.isSafeInteger(limits[key]) ||
      limits[key] < 1 ||
      limits[key] > backendConfig.media.images[key]
    )
      mediaFailure("invalid");
  }
  for (const key of ["minWidth", "minHeight"]) {
    if (
      !Number.isSafeInteger(limits[key]) ||
      limits[key] < 1 ||
      limits[key] > limits[key.replace("min", "max")]
    )
      mediaFailure("invalid");
  }
  const bytes = bytesOf(input, limits.maxBytes);
  if (bytes.byteLength >= limits.maxBytes) mediaFailure("invalid");
  if (
    bytes.toString("ascii", 0, 4) !== "RIFF" ||
    bytes.toString("ascii", 8, 12) !== "WEBP" ||
    bytes.readUInt32LE(4) + 8 !== bytes.byteLength
  )
    mediaFailure("invalid");
  try {
    if (hasPrivateMetadata(bytes)) mediaFailure("invalid");
    const image = sharp(bytes, {
      failOn: "warning",
      limitInputPixels: limits.maxPixels,
      animated: true,
    });
    const metadata = await image.metadata();
    if (
      metadata.format !== "webp" ||
      (metadata.pages ?? 1) !== 1 ||
      !metadata.width ||
      !metadata.height ||
      metadata.width < limits.minWidth ||
      metadata.height < limits.minHeight ||
      metadata.width > limits.maxWidth ||
      metadata.height > limits.maxHeight ||
      metadata.width * metadata.height > limits.maxPixels
    )
      mediaFailure("invalid");
    // Header metadata alone is insufficient: force complete decoding.
    await image.raw().toBuffer();
    return {
      bytes,
      fileSize: bytes.byteLength,
      mimeType: "image/webp",
      width: metadata.width,
      height: metadata.height,
    };
  } catch {
    mediaFailure("invalid");
  }
}
export async function validateMusic(input) {
  const bytes = bytesOf(input, backendConfig.media.music.maxBytes);
  try {
    const parsed = await parseBuffer(
      bytes,
      { mimeType: "audio/mpeg", size: bytes.byteLength },
      { duration: true, skipCovers: true },
    );
    if (
      parsed.format.container !== "MPEG" ||
      !/layer\s*3/i.test(parsed.format.codec ?? "") ||
      !Number.isFinite(parsed.format.duration) ||
      parsed.format.duration <= 0 ||
      !parsed.format.sampleRate ||
      !parsed.format.numberOfChannels ||
      parsed.quality.warnings.length
    )
      mediaFailure("invalid");
    return {
      bytes,
      fileSize: bytes.byteLength,
      mimeType: "audio/mpeg",
      durationSeconds: parsed.format.duration,
      contentHash: createHash("sha256").update(bytes).digest("hex"),
    };
  } catch {
    mediaFailure("invalid");
  }
}
/** Preflight only: no upload or Firestore write. Publishing must verify payment
 * before accepting/validating customer bytes. Editing must never call this.
 */
export async function validateCustomerMediaBatch({
  templateId,
  templateVersion,
  files,
}) {
  const policy = getTemplateMediaPolicy(templateId, templateVersion);
  if (!Array.isArray(files) || files.length > 7) mediaFailure("invalid");
  const counts = Object.create(null);
  const result = [];
  for (const file of files) {
    const rule =
      file && Object.hasOwn(policy.fields, file.slot)
        ? policy.fields[file.slot]
        : null;
    if (
      !rule ||
      file.fieldPath !== rule.path ||
      (counts[file.slot] = (counts[file.slot] ?? 0) + 1) > rule.maxCount
    )
      mediaFailure("invalid");
    result.push({
      slot: file.slot,
      fieldPath: rule.path,
      ...(await validateCustomerImage(file.bytes, rule)),
    });
  }
  return result;
}
