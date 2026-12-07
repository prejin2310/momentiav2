export const fieldTypes = Object.freeze([
  "group",
  "text",
  "textarea",
  "image",
  "colour",
  "font",
  "date",
  "time",
  "toggle",
  "select",
  "gallery",
  "repeatable",
  "number",
  "url",
  "section-order",
  "palette",
  "music",
]);

const label = (key) =>
  key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (letter) => letter.toUpperCase());

/** Serializable schema tree. Paths are relative to content or appearance.
 * Repeatable item paths are relative to each item, never to a fixed index.
 * Template-owned infrastructure and artwork are deliberately not editable fields.
 */
function describe(value, path = "", overrides = {}) {
  const key = path.split(".").at(-1) || "content";
  const custom = overrides[path] ?? {};
  const base = { path, label: label(key), ...custom };
  if (Array.isArray(value)) {
    return {
      ...base,
      type: custom.type ?? "repeatable",
      default: value,
      reorderable: true,
      minItems: 0,
      item: describe(value[0] ?? "", "", custom.itemOverrides ?? {}),
      ...custom,
    };
  }
  if (value && typeof value === "object") {
    return {
      ...base,
      type:
        custom.type ?? ("src" in value && "alt" in value ? "image" : "group"),
      fields: Object.fromEntries(
        Object.entries(value)
          .filter(
            ([name]) =>
              !["__proto__", "prototype", "constructor"].includes(name),
          )
          .map(([name, item]) => [
            name,
            describe(item, path ? `${path}.${name}` : name, overrides),
          ]),
      ),
      ...custom,
    };
  }
  const type =
    typeof value === "boolean"
      ? "toggle"
      : typeof value === "number"
        ? "number"
        : /^#[\da-f]{6}$/i.test(value)
          ? "colour"
          : /^(description|message|introduction|request|note|closing)$/.test(
                key,
              ) || String(value).includes("\n")
            ? "textarea"
            : /^(src|.*Url)$/.test(key)
              ? "url"
              : "text";
  return {
    ...base,
    type,
    default: value,
    nullable: value === null,
    ...(type === "number" ? { required: true } : {}),
    ...(type === "url"
      ? {
          media: key === "src",
          allowRelative: typeof value === "string" && value.startsWith("/"),
        }
      : {}),
    ...custom,
  };
}

export const nameOrderOptions = [
  { value: "bride-first", label: "Bride first" },
  { value: "groom-first", label: "Groom first" },
];

/** Shared event semantics; each design supplies only its supported ornament choices. */
export function createEventCollection(ornamentField, ornaments = []) {
  return {
    type: "repeatable",
    role: "events",
    label: "Events",
    itemKey: "id",
    itemDefaults: { date: "", time: "12:00", title: "", description: "" },
    itemOverrides: {
      id: { readOnly: true },
      date: { type: "date", optional: true },
      time: { type: "time", required: true },
      title: { required: true, maxLength: 160 },
      ...(ornamentField
        ? {
            [ornamentField]: {
              type: "select",
              options: ornaments.map((value) => ({
                value,
                label: label(value),
              })),
            },
          }
        : {}),
    },
  };
}

/** Each template declares semantics here; Studio only traverses the returned tree. */
export function createTemplateSchema({
  config,
  defaultContent,
  palettes,
  contentFields = {},
  languages = [],
}) {
  const preset = palettes[config.paletteId];
  const colourValues = preset;
  const colourFields = Object.fromEntries(
    Object.entries(colourValues)
      .filter(
        ([, value]) =>
          typeof value === "string" && /^#[\da-f]{6}$/i.test(value),
      )
      .map(([key, value]) => [
        key,
        {
          path: `paletteOverrides.${key}`,
          type: "colour",
          label: label(key),
          default: value,
          optional: true,
        },
      ]),
  );
  const editable = {
    locale: config.locale,
    paletteId: config.paletteId,
    nameOrder: config.nameOrder,
    fonts: Object.fromEntries(
      Object.entries(config.fonts).filter(([key]) => key !== "stylesheet"),
    ),
    sections: config.sections,
    sectionOrder: config.sectionOrder,
    motion: Object.fromEntries(
      Object.entries(config.motion).filter(
        ([, value]) => typeof value === "boolean",
      ),
    ),
    decorations: Object.fromEntries(
      Object.entries(config.decorations).filter(
        ([, value]) => typeof value === "boolean",
      ),
    ),
  };
  const appearance = describe(editable, "", {
    locale: {
      required: true,
      format: "locale",
      type: languages.length ? "select" : "text",
      ...(languages.length
        ? {
            options: languages.map(({ locale, name }) => ({
              value: locale,
              label: name,
            })),
          }
        : {}),
    },
    paletteId: {
      type: "palette",
      label: "Colour theme",
      options: Object.values(palettes).map((palette) => ({
        value: palette.id,
        label: palette.name,
        colours: [
          ...new Set(
            Object.values(palette).filter(
              (value) =>
                typeof value === "string" && /^#[\da-f]{6}$/i.test(value),
            ),
          ),
        ].slice(0, 4),
      })),
    },
    nameOrder: { type: "select", options: nameOrderOptions },
    sectionOrder: {
      type: "section-order",
      label: "Section order",
      options: config.sectionOrder.map((id) => ({
        value: id,
        label: label(id),
      })),
    },
    ...Object.fromEntries(
      Object.entries(editable.fonts).map(([key, value]) => [
        `fonts.${key}`,
        {
          type: "font",
          options: [
            ...new Set([value, config.fonts.display, config.fonts.body]),
          ].map((font) => ({
            value: font,
            label: font.split(",")[0].replaceAll('"', ""),
          })),
        },
      ]),
    ),
  });
  appearance.label = "Appearance";
  appearance.fields.paletteOverrides = {
    path: "paletteOverrides",
    type: "group",
    label: "Custom colours",
    fields: colourFields,
  };
  const schema = {
    id: config.id,
    name: config.name,
    version: config.version,
    schemaVersion: config.schemaVersion,
    contentVersion: config.contentVersion,
    content: describe(defaultContent, "", {
      "wedding.date": { type: "date", required: true },
      "wedding.time": { type: "time", required: true },
      "wedding.utcOffset": {
        format: "utc-offset",
        required: true,
        readOnly: true,
      },
      "wedding.timeZone": { format: "time-zone", required: true },
      "wedding.dateTime": { readOnly: true, format: "date-time-offset" },
      "wedding.endDateTime": { format: "date-time-offset" },
      music: {
        type: "music",
        options: [
          {
            value: defaultContent.music.src,
            label: defaultContent.music.title ?? "Wedding music",
          },
        ],
      },
      "music.src": { type: "url", media: true },
      "music.volume": {
        type: "number",
        control: "slider",
        display: "percent",
        min: 0,
        max: 1,
        step: 0.05,
        required: true,
      },
      ...Object.fromEntries(
        languages.map(({ id, locale }) => [
          `translations.${id}`,
          {
            visibleWhen: {
              scope: "appearance",
              path: "locale",
              equals: locale,
            },
          },
        ]),
      ),
      ...contentFields,
    }),
    appearance,
    sectionOrder: [...config.sectionOrder],
    sections: Object.keys(config.sections).map((id) => ({
      id,
      label: label(id),
      visibilityPath: `sections.${id}`,
      reorderable: config.sectionOrder.includes(id),
      role: config.sectionOrder.includes(id)
        ? "content"
        : id === "music"
          ? "utility"
          : "opening",
    })),
    languages,
    formats: {
      date: "YYYY-MM-DD",
      time: "HH:mm",
      utcOffset: "±HH:mm",
      dateTime: "ISO 8601 with explicit UTC offset",
      timeZone: "IANA time zone",
    },
  };
  // Compatibility entry point for existing schema consumers.
  schema.settings = appearance;
  return schema;
}

/** Flatten groups for generic control discovery; preserve compound image/list fields. */
export function getEditableFields(schema, scope = "content") {
  const collect = (field) =>
    field.readOnly
      ? []
      : field.type === "group"
        ? Object.values(field.fields).flatMap(collect)
        : [field];
  return collect(schema[scope]);
}
