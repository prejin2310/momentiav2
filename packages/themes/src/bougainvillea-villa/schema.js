import { createTemplateSchema, createEventCollection } from "../schema.js";
import { config } from "./config.js";
import { defaultContent } from "./defaultContent.js";
import { palettes } from "./palettes.js";
const events = createEventCollection("artwork", [
  "none",
  "flowers",
  "pink-flowers",
  "lantern",
  "garden",
]);
const kinds = [
  "wedding",
  "reception",
  "engagement",
  "dinner",
  "haldi",
  "mehendi",
  "nikah",
  "church",
  "custom",
];
export const schema = createTemplateSchema({
  config,
  defaultContent,
  palettes,
  languages: [{ id: "en", locale: "en-GB", name: "English" }],
  contentFields: {
    metadata: { readOnly: true },
    controls: { readOnly: true },
    opening: { readOnly: true },
    ...Object.fromEntries(
      ["bride", "groom"].flatMap((person) => [
        [`couple.${person}.name`, { required: true, maxLength: 100 }],
        [`couple.${person}.fullName`, { required: true, maxLength: 200 }],
        [
          `couple.${person}.initial`,
          { label: "Initial on wax seal", maxLength: 3 },
        ],
      ]),
    ),
    "invitation.blessing": {
      type: "textarea",
      label: "Opening quote or optional blessing",
      maxLength: 1000,
    },
    "invitation.message": { type: "textarea", maxLength: 4000 },
    "story.description": { type: "textarea", maxLength: 5000 },
    "events.items": {
      ...events,
      maxItems: 12,
      itemDefaults: {
        ...defaultContent.events.items[0],
        id: "",
        kind: "custom",
        title: "",
        description: "",
        date: "",
        venue: "",
        address: "",
        artwork: "none",
      },
      itemOverrides: {
        ...events.itemOverrides,
        kind: {
          type: "select",
          options: kinds.map((value) => ({ value, label: value })),
        },
        hidden: { label: "Hide this event" },
        address: { type: "textarea", maxLength: 1000 },
        mapsUrl: { type: "url", optional: true },
      },
    },
    "images.gallery": {
      type: "gallery",
      itemKey: "src",
      maxItems: 4,
      item: {
        type: "image",
        label: "Photo",
        path: "",
        fields: {
          src: { type: "url", path: "src", media: true },
          alt: { type: "text", path: "alt", label: "Photo description" },
          caption: {
            type: "text",
            path: "caption",
            label: "Caption",
            maxLength: 240,
          },
          position: { type: "text", path: "position", default: "50% 50%" },
        },
      },
      itemDefaults: { src: "", alt: "", caption: "", position: "50% 50%" },
    },
    "venue.mapsUrl": { type: "url", optional: true },
    "venue.email": { optional: true },
    "venue.phone": { optional: true },
    "countdown.labels": { readOnly: true },
    music: { type: "music", options: [] },
  },
});
