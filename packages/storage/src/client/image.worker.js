import { processImage } from "./image-core.js";

globalThis.onmessage = async ({ data }) => {
  if (
    typeof OffscreenCanvas !== "function" ||
    typeof createImageBitmap !== "function" ||
    typeof OffscreenCanvas.prototype.convertToBlob !== "function"
  ) {
    globalThis.postMessage({ unsupported: true });
    return;
  }
  globalThis.postMessage({ ready: true });
  try {
    globalThis.postMessage({
      result: await processImage(data.file, { ...data.options, worker: true }),
    });
  } catch (error) {
    globalThis.postMessage(
      error.code === "webpUnsupported"
        ? { unsupported: true }
        : { failed: true },
    );
  }
};
