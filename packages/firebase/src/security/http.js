import "server-only";
import { privateResponseHeaders, securityConfig } from "@repo/config";
export class SecurityError extends Error {
  constructor(code = "invalid", status = 400) {
    super("Request could not be completed");
    this.code = code;
    this.status = status;
  }
}
export const deny = (code = "forbidden", status = 403) => {
  throw new SecurityError(code, status);
};
export function validateEnvironment(
  required,
  values = process.env,
  { multiline = [] } = {},
) {
  const result = {};
  for (const name of required) {
    const value = values[name];
    if (
      typeof value !== "string" ||
      !value.trim() ||
      /\u0000/.test(value) ||
      (!multiline.includes(name) && /[\r\n]/.test(value))
    )
      deny("configuration", 503);
    result[name] = value;
  }
  return result;
}
export function validateServerURL(
  value,
  {
    originOnly = false,
    production = process.env.NODE_ENV === "production",
  } = {},
) {
  let url;
  try {
    url = new URL(value);
  } catch {
    deny("configuration", 503);
  }
  if (
    url.username ||
    url.password ||
    url.hash ||
    url.search ||
    (url.protocol !== "https:" && (production || url.protocol !== "http:")) ||
    url.hostname.includes("*") ||
    (originOnly && url.pathname !== "/")
  )
    deny("configuration", 503);
  return originOnly ? url.origin : url.href;
}
export function assertSameOrigin(
  request,
  { header = "x-momentia-auth", value = "1" } = {},
) {
  const configured =
    process.env.AUTH_ORIGIN ||
    (process.env.NODE_ENV !== "production"
      ? new URL(request.url).origin
      : null);
  const origin = validateServerURL(configured, { originOnly: true });
  const fetchSite = request.headers.get("sec-fetch-site");
  if (
    new URL(request.url).origin !== origin ||
    request.headers.get("origin") !== origin ||
    (fetchSite && !["same-origin", "none"].includes(fetchSite)) ||
    request.headers.get(header) !== value ||
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
      "application/json"
  )
    deny();
}
/** Enforce the streamed byte count; Content-Length alone is not trustworthy. */
export async function readBoundedJSON(
  request,
  { maxBytes = securityConfig.maxJSONBytes, keys = [] } = {},
) {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1 || maxBytes > 1_000_000)
    deny("configuration", 503);
  if (
    !request.body ||
    (request.headers.get("content-encoding") &&
      request.headers.get("content-encoding") !== "identity")
  )
    deny("invalid", 400);
  const length = request.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > maxBytes))
    deny("tooLarge", 413);
  const reader = request.body.getReader();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    void reader.cancel().catch(() => {});
  }, securityConfig.jsonReadTimeoutMs);
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (timedOut) deny("timeout", 408);
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        deny("tooLarge", 413);
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    let body;
    try {
      body = JSON.parse(
        new TextDecoder("utf-8", { fatal: true }).decode(bytes),
      );
    } catch {
      deny("invalid", 400);
    }
    if (
      !body ||
      Object.getPrototypeOf(body) !== Object.prototype ||
      Object.keys(body).some((key) => !keys.includes(key))
    )
      deny("invalid", 400);
    return body;
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
}
export function validatedQuery(
  request,
  { required = [], optional = [], maxLength = 160 } = {},
) {
  const params = new URL(request.url).searchParams,
    result = {};
  for (const [key, value] of params) {
    if (
      ![...required, ...optional].includes(key) ||
      Object.hasOwn(result, key) ||
      value.length > maxLength ||
      /[\u0000-\u001f]/.test(value)
    )
      deny("invalid", 400);
    result[key] = value;
  }
  if (required.some((key) => !result[key])) deny("invalid", 400);
  return result;
}
export function secureJSON(body, { status = 200, headers = {} } = {}) {
  return Response.json(body, {
    status,
    headers: { ...headers, ...privateResponseHeaders },
  });
}
export function securityFailure(error) {
  return secureJSON(
    {
      error:
        error instanceof SecurityError && error.status === 429
          ? "securityRateLimited"
          : error instanceof SecurityError && error.status < 500
            ? "permissionDenied"
            : "securityUnavailable",
    },
    { status: error instanceof SecurityError ? error.status : 503 },
  );
}
