import { createTemplateSchema, createEventCollection } from "../schema.js";
import { config } from "./config.js";
import { defaultContent } from "./defaultContent.js";
import { palettes } from "./palettes.js";
const eventKinds = [
  "mehendi",
  "haldi",
  "sangeet",
  "wedding",
  "reception",
  "custom",
];
const events = createEventCollection("artwork", eventKinds);
export const schema = createTemplateSchema({
  config,
  defaultContent,
  palettes,
  contentFields: {
    metadata: { readOnly: true },
    "couple.bride.name": { required: true, maxLength: 100 },
    "couple.groom.name": { required: true, maxLength: 100 },
    "couple.bride.fullName": { required: true, maxLength: 200 },
    "couple.groom.fullName": { required: true, maxLength: 200 },
    "invitation.symbol": {
      visibleWhen: {
        scope: "appearance",
        path: "decorations.religiousSymbol",
        equals: true,
      },
      maxLength: 40,
    },
    "invitation.blessing": {
      type: "textarea",
      maxLength: 1000,
      visibleWhen: {
        scope: "appearance",
        path: "decorations.blessing",
        equals: true,
      },
    },
    "invitation.message": { type: "textarea", maxLength: 4000 },
    "story.description": { type: "textarea", maxLength: 5000 },
    "events.items": {
      ...events,
      maxItems: 12,
      itemDefaults: {
        ...defaultContent.events.items[0],
        id: "",
        title: "",
        description: "",
        date: "",
        time: "12:00",
        venue: "",
        mapsUrl: "",
        kind: "custom",
        artwork: "custom",
      },
      itemOverrides: {
        ...events.itemOverrides,
        kind: {
          type: "select",
          options: eventKinds.map((value) => ({ value, label: value })),
        },
        hidden: { label: "Hide this event" },
        mapsUrl: { type: "url", optional: true, maxLength: 2048 },
      },
    },
    "images.gallery": { type: "gallery", itemKey: "src", maxItems: 4 },
    music: { type: "music", options: [] },
    "closing.email": { optional: true, maxLength: 320 },
    "closing.phone": { optional: true, maxLength: 40 },
    "countdown.labels": { readOnly: true },
    controls: { readOnly: true },
  },
  languages: [{ id: "en", locale: "en-IN", name: "English" }],
});
