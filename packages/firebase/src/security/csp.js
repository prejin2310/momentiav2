import "server-only";
import { validateServerURL, deny } from "./http.js";
/** Prepared nonce policy. Do not enable until the owning app passes the nonce
 * to Next/theme scripts and explicitly inventories Firebase/template origins.
 */
export function createContentSecurityPolicy({
  nonce,
  connectOrigins = [],
  fontOrigins = [],
  styleOrigins = [],
  imageOrigins = [],
  frameOrigins = [],
}) {
  if (typeof nonce !== "string" || !/^[a-zA-Z0-9+/_=-]{16,128}$/.test(nonce))
    deny("configuration", 503);
  const sources = (origins) => {
    if (!Array.isArray(origins) || origins.length > 30)
      deny("configuration", 503);
    return [
      ...new Set(
        origins.map((origin) =>
          validateServerURL(origin, { originOnly: true, production: true }),
        ),
      ),
    ].join(" ");
  };
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'self'",
    "form-action 'self'",
    `script-src 'self' 'nonce-${nonce}'`,
    `style-src 'self' 'unsafe-inline' ${sources(styleOrigins)}`,
    `font-src 'self' ${sources(fontOrigins)}`,
    `img-src 'self' blob: data: ${sources(imageOrigins)}`,
    `connect-src 'self' ${sources(connectOrigins)}`,
    `frame-src 'self' ${sources(frameOrigins)}`,
    "worker-src 'self'",
    "media-src 'self' blob:",
  ].join("; ");
}
