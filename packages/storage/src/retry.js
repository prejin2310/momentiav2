import "server-only";
import { setTimeout as delay } from "node:timers/promises";
import { backendConfig } from "@repo/config";
import { temporaryStorageFailure } from "./errors.js";

/** Bounded retries; callers must use stable IDs/idempotent operations. */
export async function retryStorage(operation) {
  const { retryAttempts, retryBaseDelayMs, retryMaxDelayMs } =
    backendConfig.storage;
  for (let attempt = 0; attempt < retryAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (!temporaryStorageFailure(error) || attempt === retryAttempts - 1)
        throw error;
      await delay(
        Math.min(retryMaxDelayMs, retryBaseDelayMs * 2 ** attempt) +
          Math.floor(Math.random() * 100),
      );
    }
  }
}
