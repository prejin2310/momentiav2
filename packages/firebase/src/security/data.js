/** Pure browser/server data checks. Never evaluate or repair executable input. */
export function safeCustomizationText(value) {
  return (
    typeof value === "string" &&
    !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value) &&
    !/<\s*\/?\s*[a-z!][^>]*>/i.test(value) &&
    !/^\s*(?:javascript|vbscript|data|blob)\s*:/i.test(value)
  );
}
/** Deny unknown/free-text diagnostics; never serialize names, content or errors. */
export function redactSensitiveData(input) {
  if (!input || typeof input !== "object") return {};
  const safe = {};
  const ranges = {
    status: [100, 599],
    attempts: [0, 100000],
    durationMs: [0, 86400000],
    count: [0, 100000],
    remaining: [0, 7],
  };
  for (const [key, [min, max]] of Object.entries(ranges))
    if (
      Number.isSafeInteger(input[key]) &&
      input[key] >= min &&
      input[key] <= max
    )
      safe[key] = input[key];
  if (typeof input.retryable === "boolean") safe.retryable = input.retryable;
  return safe;
}
