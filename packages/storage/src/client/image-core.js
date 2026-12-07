import { backendConfig, imageProcessingConfig as config } from "@repo/config";
import {
  inspectRaster,
  stripWebpMetadata,
  hasPrivateMetadata,
  imageFailure,
} from "../images/format.js";

const pause = () => new Promise((resolve) => setTimeout(resolve, 0));
const checkAbort = (signal) => {
  if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
};
function restrictions(input = {}) {
  const limits = {
    ...backendConfig.media.images,
    maxBytes: backendConfig.media.gallery.maxBytes,
    ...input,
  };
  for (const key of ["maxWidth", "maxHeight", "maxPixels", "maxBytes"]) {
    const ceiling =
      key === "maxBytes"
        ? backendConfig.media.gallery.maxBytes
        : backendConfig.media.images[key];
    if (
      !Number.isSafeInteger(limits[key]) ||
      limits[key] < 1 ||
      limits[key] > ceiling
    )
      imageFailure();
  }
  for (const key of ["minWidth", "minHeight"])
    if (
      !Number.isSafeInteger(limits[key]) ||
      limits[key] < 1 ||
      limits[key] > limits[key.replace("min", "max")]
    )
      imageFailure();
  return limits;
}
export async function validateLocalImage(file, { decodePixels = false } = {}) {
  if (
    !(file instanceof Blob) ||
    !file.size ||
    file.size > config.maxInputBytes ||
    (file.type && !config.inputTypes.includes(file.type))
  )
    imageFailure();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const info = inspectRaster(bytes);
  const declared = file.type === "image/jpg" ? "image/jpeg" : file.type;
  if (
    (declared && declared !== info.mimeType) ||
    !info.width ||
    !info.height ||
    info.width > config.maxInputWidth ||
    info.height > config.maxInputHeight ||
    info.width * info.height > config.maxInputPixels
  )
    imageFailure();
  if (decodePixels) {
    const decoded = await decode(new Blob([bytes], { type: info.mimeType }));
    try {
      if (
        !decoded.width ||
        !decoded.height ||
        Math.max(decoded.width, decoded.height) >
          Math.max(config.maxInputWidth, config.maxInputHeight) ||
        decoded.width * decoded.height > config.maxInputPixels
      )
        imageFailure();
    } finally {
      decoded.close();
    }
  }
  return { ...info, bytes };
}
async function decode(file) {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file, {
      imageOrientation: "from-image",
      premultiplyAlpha: "default",
    });
    return {
      image: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      close: () => bitmap.close(),
    };
  }
  if (typeof Image !== "function") imageFailure();
  const url = URL.createObjectURL(file);
  const image = new Image();
  try {
    image.src = url;
    await image.decode();
    return {
      image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      close: () => {
        image.src = "";
        URL.revokeObjectURL(url);
      },
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}
function canvasAt(width, height, worker) {
  const canvas = worker
    ? new OffscreenCanvas(width, height)
    : Object.assign(document.createElement("canvas"), { width, height });
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) imageFailure();
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  return { canvas, context };
}
async function encode(canvas, quality) {
  const blob =
    typeof canvas.convertToBlob === "function"
      ? await canvas.convertToBlob({ type: "image/webp", quality })
      : await new Promise((resolve) =>
          canvas.toBlob(resolve, "image/webp", quality),
        );
  if (!blob || blob.type !== "image/webp") {
    const error = new Error("WebP encoding unavailable");
    error.code = "webpUnsupported";
    throw error;
  }
  // Rebuild the RIFF container with codec/alpha chunks only. No EXIF/GPS/XMP/ICC.
  return new Blob(
    [stripWebpMetadata(new Uint8Array(await blob.arrayBuffer()))],
    { type: "image/webp" },
  );
}
/** Native local processing shared by a worker and yielding DOM-canvas fallback.
 * crop uses fractions of EXIF-oriented pixels; no crop preserves aspect ratio.
 */
export async function processImage(
  file,
  { limits: supplied, crop, signal, worker = false } = {},
) {
  const limits = restrictions(supplied);
  checkAbort(signal);
  const info = await validateLocalImage(file);
  await pause();
  checkAbort(signal);
  const source = await decode(new Blob([info.bytes], { type: info.mimeType }));
  let canvas;
  try {
    if (
      !source.width ||
      !source.height ||
      Math.max(source.width, source.height) >
        Math.max(config.maxInputWidth, config.maxInputHeight) ||
      source.width * source.height > config.maxInputPixels
    )
      imageFailure();
    let rect = { x: 0, y: 0, width: 1, height: 1 };
    if (crop) {
      if (
        ![crop.x, crop.y, crop.width, crop.height].every(Number.isFinite) ||
        crop.x < 0 ||
        crop.y < 0 ||
        crop.width <= 0 ||
        crop.height <= 0 ||
        crop.x + crop.width > 1.000001 ||
        crop.y + crop.height > 1.000001
      )
        imageFailure();
      rect = crop;
    }
    const sw = source.width * rect.width,
      sh = source.height * rect.height;
    let scale = Math.min(
      1,
      Math.max(
        config.preferredMaxEdge / Math.max(sw, sh),
        limits.minWidth / sw,
        limits.minHeight / sh,
      ),
      limits.maxWidth / sw,
      limits.maxHeight / sh,
      Math.sqrt(limits.maxPixels / (sw * sh)),
    );
    if (
      !crop &&
      info.mimeType === "image/webp" &&
      file.size < limits.maxBytes &&
      source.width <= limits.maxWidth &&
      source.height <= limits.maxHeight &&
      source.width * source.height <= limits.maxPixels &&
      source.width >= limits.minWidth &&
      source.height >= limits.minHeight &&
      !hasPrivateMetadata(info.bytes)
    ) {
      return {
        blob: new Blob([info.bytes], { type: "image/webp" }),
        width: source.width,
        height: source.height,
        quality: null,
      };
    }
    let lastDimensions = "";
    for (let step = 0; step < config.resizeSteps; step++) {
      checkAbort(signal);
      await pause();
      const width = Math.max(1, Math.floor(sw * scale)),
        height = Math.max(1, Math.floor(sh * scale));
      if (
        width < limits.minWidth ||
        height < limits.minHeight ||
        `${width}:${height}` === lastDimensions
      )
        break;
      lastDimensions = `${width}:${height}`;
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
      const surface = canvasAt(width, height, worker);
      canvas = surface.canvas;
      surface.context.drawImage(
        source.image,
        rect.x * source.width,
        rect.y * source.height,
        sw,
        sh,
        0,
        0,
        width,
        height,
      );
      let quality = config.maxQuality,
        blob = await encode(canvas, quality);
      checkAbort(signal);
      if (blob.size >= limits.maxBytes) {
        const smaller = await encode(canvas, config.minQuality);
        if (smaller.size >= limits.maxBytes) {
          scale *= config.resizeFactor;
          continue;
        }
        blob = smaller;
        quality = config.minQuality;
        let low = config.minQuality,
          high = config.maxQuality;
        for (let attempt = 0; attempt < config.qualitySteps; attempt++) {
          checkAbort(signal);
          await pause();
          const candidateQuality = (low + high) / 2,
            candidate = await encode(canvas, candidateQuality);
          if (candidate.size < limits.maxBytes) {
            low = candidateQuality;
            blob = candidate;
            quality = candidateQuality;
          } else high = candidateQuality;
        }
      }
      const final = inspectRaster(new Uint8Array(await blob.arrayBuffer()));
      if (
        !blob.size ||
        blob.size >= limits.maxBytes ||
        final.mimeType !== "image/webp" ||
        final.width !== width ||
        final.height !== height
      )
        imageFailure();
      checkAbort(signal);
      return { blob, width, height, quality };
    }
    imageFailure();
  } finally {
    source.close();
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}
