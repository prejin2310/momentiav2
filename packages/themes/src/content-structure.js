/** Only collection identity affects observer subscriptions; typing does not replay reveals. */
export function getContentStructure(value) {
  if (Array.isArray(value))
    return value.map((item, index) => [
      item?.id ?? index,
      getContentStructure(item),
    ]);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, item]) => item && typeof item === "object")
        .map(([key, item]) => [key, getContentStructure(item)]),
    );
  return null;
}
