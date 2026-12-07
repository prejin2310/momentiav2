import { studioConfig } from "@repo/config";
import { optimizeImage } from "@repo/storage/client";

/** Selection always optimizes locally. Originals never enter IndexedDB or cloud storage. */
export async function prepareLocalMedia(file, kind, options = {}) {
  if (kind === "music") {
    if (
      !file ||
      !studioConfig.upload.audioTypes.includes(file.type) ||
      !file.size ||
      file.size > studioConfig.upload.maxAudioBytes
    )
      return { error: "invalidStudioAudio" };
    return { url: URL.createObjectURL(file), file };
  }
  try {
    const result = await optimizeImage(file, options);
    return {
      ...result,
      file: result.blob,
      url: URL.createObjectURL(result.blob),
    };
  } catch (error) {
    return error.name === "AbortError"
      ? { cancelled: true }
      : { error: "photoProcessingFailed" };
  }
}
