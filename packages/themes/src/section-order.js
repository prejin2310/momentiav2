/** Ignore unknown/duplicate IDs and append omitted sections in template order. */
export function getSectionOrder(
  settings,
  available = Object.keys(settings.sections),
) {
  const requested = Array.isArray(settings.sectionOrder)
    ? settings.sectionOrder
    : [];
  return [...new Set([...requested, ...available])].filter(
    (id) => available.includes(id) && settings.sections[id] !== false,
  );
}
