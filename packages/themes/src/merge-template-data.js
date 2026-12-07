/** Merge plain content/settings objects; arrays replace and inputs remain untouched. */
export function mergeTemplateData(defaults, overrides) {
  if (overrides === undefined) {
    if (Array.isArray(defaults))
      return defaults.map((value) => mergeTemplateData(value));
    if (defaults && typeof defaults === "object")
      return mergeTemplateData({}, defaults);
    return defaults;
  }
  if (
    overrides === null ||
    typeof overrides !== "object" ||
    Array.isArray(overrides)
  )
    return Array.isArray(overrides)
      ? overrides.map((value) => mergeTemplateData(value))
      : overrides;
  const result = Object.fromEntries(
    Object.entries(defaults ?? {})
      .filter(
        ([key]) => !["__proto__", "prototype", "constructor"].includes(key),
      )
      .map(([key, value]) => [key, mergeTemplateData(value)]),
  );
  for (const [key, value] of Object.entries(overrides)) {
    if (["__proto__", "prototype", "constructor"].includes(key)) continue;
    if (value === undefined) continue;
    result[key] =
      value && typeof value === "object" && !Array.isArray(value)
        ? mergeTemplateData(defaults?.[key], value)
        : mergeTemplateData(value);
  }
  return result;
}
