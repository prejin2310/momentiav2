import { createTemplateSchema, createEventCollection } from "../schema.js";
import { config } from "./config.js";
import { defaultContent } from "./defaultContent.js";
import { palettes } from "./palettes.js";

export const schema = createTemplateSchema({
  config,
  defaultContent,
  palettes,
  contentFields: {
    ...Object.fromEntries(
      ["en", "ml"].flatMap((language) =>
        ["bride", "groom"].flatMap((person) =>
          ["name", "fullName"].map((key) => [
            `translations.${language}.couple.${person}.${key}`,
            { required: true, maxLength: 200 },
          ]),
        ),
      ),
    ),
    ...Object.fromEntries(
      ["en", "ml"].map((language) => [
        `translations.${language}.religiousSymbol`,
        {
          required: true,
          visibleWhen: {
            scope: "appearance",
            path: "decorations.religiousSymbol",
            equals: true,
          },
        },
      ]),
    ),
    ...Object.fromEntries(
      ["en", "ml"].map((language) => [
        `translations.${language}.greeting`,
        {
          visibleWhen: {
            scope: "appearance",
            path: "decorations.greeting",
            equals: true,
          },
        },
      ]),
    ),
    "images.gallery": { type: "gallery", itemKey: "src" },
    "translations.en.events.items": createEventCollection(),
    "translations.ml.events.items": createEventCollection(),
  },
  languages: [
    { id: "en", locale: "en-IN", name: "English" },
    { id: "ml", locale: "ml-IN", name: "\u0d2e\u0d32\u0d2f\u0d3e\u0d33\u0d02" },
  ],
});
