/** Only same-origin absolute paths; never accept protocol-relative or auth/API loops. */
export function safeReturnTo(value, fallback = "/") {
  if (fallback !== "/") fallback = safeReturnTo(fallback);
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\u0000-\u0020]/u.test(value) ||
    /%25|%0[0-9a-f]|%1[0-9a-f]/iu.test(value)
  )
    return fallback;
  try {
    const url = new URL(value, "https://momentia.invalid");
    const path = decodeURIComponent(url.pathname);
    if (
      [...url.searchParams.keys()].some((key) =>
        /^(?:idtoken|token|access_token|refresh_token|session|authorization)$/i.test(
          key,
        ),
      )
    )
      return fallback;
    if (/[\u0000-\u0020]/u.test(path)) return fallback;
    if (
      url.origin !== "https://momentia.invalid" ||
      path.startsWith("//") ||
      path.includes("\\") ||
      /^\/(sign-in|api)(\/|$)/.test(path)
    )
      return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
export function signInPath(returnTo) {
  return `/sign-in?returnTo=${encodeURIComponent(safeReturnTo(returnTo))}`;
}
