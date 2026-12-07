import { imageProcessingConfig } from "@repo/config";
import { processImage, validateLocalImage } from "./image-core.js";

export { validateLocalImage };
let queue = Promise.resolve();
const completed = new WeakMap();
const cancelled = () => new DOMException("Cancelled", "AbortError");
async function run(file, options) {
  if (options.signal?.aborted) throw cancelled();
  if (typeof Worker !== "function") return processImage(file, options);
  return new Promise((resolve, reject) => {
    let worker;
    try {
      worker = new Worker(new URL("./image.worker.js", import.meta.url), {
        type: "module",
        name: "momentia-photo",
      });
    } catch {
      resolve(processImage(file, options));
      return;
    }
    let finished = false,
      started = false;
    const end = (callback) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      worker.terminate();
      options.signal?.removeEventListener("abort", abort);
      callback();
    };
    const abort = () => end(() => reject(cancelled()));
    const timer = setTimeout(
      () => end(() => reject(new Error("Unable to process photo"))),
      imageProcessingConfig.timeoutMs,
    );
    options.signal?.addEventListener("abort", abort, { once: true });
    worker.onmessage = ({ data }) => {
      if (data.ready) {
        started = true;
        return;
      }
      end(() => {
        if (data.unsupported) resolve(processImage(file, options));
        else if (data.result) resolve(data.result);
        else reject(new Error("Unable to process photo"));
      });
    };
    // Worker startup/CSP support can vary; fallback stays local and yields.
    worker.onerror = (event) => {
      event.preventDefault();
      end(() =>
        started
          ? reject(new Error("Unable to process photo"))
          : resolve(processImage(file, options)),
      );
    };
    worker.onmessageerror = () =>
      end(() => reject(new Error("Unable to process photo")));
    try {
      worker.postMessage({
        file,
        options: { limits: options.limits, crop: options.crop },
      });
    } catch {
      end(() => resolve(processImage(file, options)));
    }
    if (options.signal?.aborted) abort();
  });
}
/** Browser-only API. Serial decoding bounds mobile memory; no SDK/cloud calls.
 * Successful identical Blob/limits/crop work is reused, never shared object URLs.
 */
export function optimizeImage(file, options = {}) {
  const key = JSON.stringify({ limits: options.limits, crop: options.crop });
  const operation = queue.then(async () => {
    if (options.signal?.aborted) throw cancelled();
    const cached = completed.get(file)?.get(key);
    if (cached) return cached;
    const result = await run(file, options);
    if (options.signal?.aborted) throw cancelled();
    const cache = completed.get(file) ?? new Map();
    cache.set(key, result);
    completed.set(file, cache);
    return result;
  });
  queue = operation.then(
    () => {},
    () => {},
  );
  return operation;
}
