import { createTemplateSchema, createEventCollection } from "../schema.js";
import { config } from "./config.js";
import { defaultContent } from "./defaultContent.js";
import { palettes } from "./palettes.js";

export const schema = createTemplateSchema({
  config,
  defaultContent,
  palettes,
  contentFields: {
    "couple.firstName": {
      label: "Bride given name",
      required: true,
      maxLength: 100,
    },
    "couple.firstFullName": {
      label: "Bride full name",
      required: true,
      maxLength: 200,
    },
    "couple.secondName": {
      label: "Groom given name",
      required: true,
      maxLength: 100,
    },
    "couple.secondFullName": {
      label: "Groom full name",
      required: true,
      maxLength: 200,
    },
    "couple.monogram": { readOnly: true },
    "closing.signature": { readOnly: true },
    "rsvp.maxGuests": { min: 1, max: 20, required: true },
    "gallery.images": { type: "gallery", itemKey: "src" },
    "events.items": createEventCollection("illustration", [
      "ceremony",
      "glasses",
      "dinner",
    ]),
    "invitation.families": {
      type: "repeatable",
      itemOverrides: {
        names: { required: true, maxLength: 200 },
        side: {
          type: "select",
          options: [
            { value: "bride", label: "Bride family" },
            { value: "groom", label: "Groom family" },
          ],
        },
      },
    },
  },
});
