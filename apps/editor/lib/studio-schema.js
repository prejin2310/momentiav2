import { getFieldValue } from "@repo/themes";

/** Unwrap the active language using schema metadata, without template ID checks. */
export function getContentGroups(template, locale) {
  const fields = template.schema.content.fields;
  const language = template.schema.languages.find(
    (item) => item.locale === locale,
  )?.id;
  return {
    ...fields,
    ...(language ? fields.translations?.fields[language]?.fields : {}),
  };
}

export function getPhotoFields(template, locale, content) {
  const language = template.schema.languages.find(
    (item) => item.locale === locale,
  )?.id;
  const visit = (field, prefix = "") => {
    const path = [prefix, field.path].filter(Boolean).join(".");
    if (
      field.readOnly ||
      (path.startsWith("translations.") &&
        !path.startsWith(`translations.${language}.`))
    )
      return [];
    if (["image", "gallery"].includes(field.type)) return [{ ...field, path }];
    if (field.type === "group")
      return Object.values(field.fields).flatMap((child) =>
        visit(child, prefix),
      );
    if (field.type === "repeatable")
      return (getFieldValue(content, path) ?? []).flatMap((_, index) =>
        visit(field.item, `${path}.${index}`),
      );
    return [];
  };
  return visit(template.schema.content);
}

export function getNavigation(template, appearance) {
  const definitions = template.schema.sections.filter(
    (section) => section.role !== "utility",
  );
  const main = [
    ...new Set([
      ...(appearance.sectionOrder ?? []),
      ...template.config.sectionOrder,
    ]),
  ];
  const position = (section) =>
    section.role === "opening" ? -1 : main.indexOf(section.id);
  return [...definitions].sort((a, b) => position(a) - position(b));
}

export function moveItem(items, from, to) {
  if (from < 0 || to < 0 || from >= items.length || to >= items.length)
    return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function getEditorAppearance(template, appearance) {
  const sections = { ...appearance.sections };
  for (const section of template.schema.sections)
    if (section.role === "opening") sections[section.id] = false;
  return { ...appearance, sections };
}
