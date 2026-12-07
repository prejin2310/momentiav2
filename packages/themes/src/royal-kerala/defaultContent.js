import { englishContent } from "./content.en.js";
import { malayalamContent } from "./content.ml.js";

const base = "/invitations/royal-kerala";
export const defaultContent = {
  metadata: {
    title: "Royal Kerala · Devika & Arjun",
    description:
      "An invitation in sandalwood, ivory and lamplight. A traditional Kerala wedding celebration by Momentia.",
    frameTitle: "Royal Kerala wedding invitation",
  },
  translations: { en: englishContent, ml: malayalamContent },
  wedding: {
    date: "2027-02-14",
    time: "11:30",
    utcOffset: "+05:30",
    dateTime: "2027-02-14T11:30:00+05:30",
    timeZone: "Asia/Kolkata",
  },
  images: {
    bride: { src: `${base}/bride.webp`, alt: "", position: "50% 35%" },
    groom: { src: `${base}/groom.webp`, alt: "", position: "50% 35%" },
    venue: { src: `${base}/palace.webp`, alt: "", position: "50% 55%" },
    gallery: [
      {
        src: `${base}/together.webp`,
        altKey: "togetherAlt",
        alt: "",
        position: "50% 50%",
      },
      {
        src: `${base}/ritual.webp`,
        altKey: "ritualAlt",
        alt: "",
        position: "50% 50%",
      },
    ],
  },
  music: { src: `${base}/wedding-prelude.wav`, volume: 0.2 },
};
