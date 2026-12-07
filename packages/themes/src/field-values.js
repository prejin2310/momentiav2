import { mergeTemplateData } from "./merge-template-data.js";

const segments = (path) => {
  const keys = String(path).split(".");
  if (
    keys.some(
      (key) => !key || ["__proto__", "prototype", "constructor"].includes(key),
    )
  ) {
    throw new Error("Invalid invitation field path.");
  }
  return keys;
};

/** Read a schema path relative to content, appearance, or one repeatable item. */
export function getFieldValue(model, path) {
  return segments(path).reduce((value, key) => value?.[key], model);
}

/** Immutable field update; numeric path segments address collection items. */
export function setFieldValue(model, path, value) {
  const keys = segments(path);
  const update = (current, index) => {
    const key = keys[index];
    const next = Array.isArray(current) ? [...current] : { ...current };
    next[key] =
      index === keys.length - 1
        ? mergeTemplateData(value)
        : update(
            current?.[key] ?? (/^\d+$/.test(keys[index + 1]) ? [] : {}),
            index + 1,
          );
    return next;
  };
  return update(model, 0);
}

/** The caller supplies a unique ID (e.g. crypto.randomUUID()); no UI or storage dependency. */
export function createRepeatableItem(field, id) {
  const create = (node) => {
    if (node.fields)
      return Object.fromEntries(
        Object.entries(node.fields).map(([key, child]) => [key, create(child)]),
      );
    if (["repeatable", "gallery", "section-order"].includes(node.type))
      return [];
    if (node.type === "select")
      return node.default ?? node.options?.[0]?.value ?? "";
    if (node.type === "toggle") return false;
    if (node.type === "number") return node.min ?? 0;
    return "";
  };
  const item = field.itemDefaults
    ? mergeTemplateData(create(field.item), field.itemDefaults)
    : create(field.item);
  if (field.itemKey === "id") {
    if (!id) throw new Error("Repeatable items require a unique ID.");
    item.id = id;
  }
  return item;
}
