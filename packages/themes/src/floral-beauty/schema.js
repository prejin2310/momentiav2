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
      ["bride", "groom"].flatMap((person) =>
        ["name", "fullName"].map((key) => [
          `couple.${person}.${key}`,
          { required: true, maxLength: 200 },
        ]),
      ),
    ),
    "gallery.images": { type: "gallery", itemKey: "src" },
    "events.items": createEventCollection("ornament", [
      "garland",
      "lotus",
      "lamp",
    ]),
  },
});
