/** Planned publishing constraints, not enforcement or workflow activation.
 * Decimal KB/MB; template policies may lower these ceilings, never increase them.
 */
import { retentionConfig } from "./retention.config.js";
import { securityConfig } from "./security.config.js";
export const backendConfig = Object.freeze({
  drafts: Object.freeze({ provider: "indexeddb", cloudSync: false }),
  publishing: Object.freeze({
    uploadsRequireVerifiedPayment: true,
    requireTemplateMediaPolicy: true,
  }),
  media: Object.freeze({
    images: Object.freeze({
      outputType: "image/webp",
      resizeLocally: true,
      compressLocally: true,
      minWidth: 1,
      minHeight: 1,
      maxWidth: 4096,
      maxHeight: 4096,
      maxPixels: 16_777_216,
    }),
    // Image byte ceilings are EXCLUSIVE: 400,000 bytes is rejected.
    bride: Object.freeze({ maxCount: 1, maxBytes: 400_000 }),
    groom: Object.freeze({ maxCount: 1, maxBytes: 400_000 }),
    gallery: Object.freeze({ maxCount: 4, maxBytes: 400_000 }),
    cover: Object.freeze({ maxCount: 1, maxBytes: 400_000 }),
    music: Object.freeze({
      shared: true,
      contentType: "audio/mpeg",
      maxBytes: 5_000_000,
      customerUploads: false,
    }),
  }),
  storage: Object.freeze({
    retryAttempts: 3,
    retryBaseDelayMs: 200,
    retryMaxDelayMs: 2000,
    rateWindowMs: securityConfig.rateWindowMs,
    readRequestsPerWindow: securityConfig.readLimit,
    mutationRequestsPerWindow: securityConfig.mutationLimit,
  }),
  retention: retentionConfig,
});
