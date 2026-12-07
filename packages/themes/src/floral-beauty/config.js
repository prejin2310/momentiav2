import { getPalette } from "./palettes.js";

export const config = {
  id: "floral-beauty",
  name: "Floral Beauty",
  version: 1,
  schemaVersion: 1,
  contentVersion: 1,
  sectionOrder: [
    "introduction",
    "invitation",
    "date",
    "venue",
    "events",
    "gallery",
    "closing",
  ],
  locale: "en-IN",
  paletteId: "lotus-pink",
  palette: { ivory: "#FCF7EE" },
  paletteOverrides: {},
  nameOrder: "bride-first",
  fonts: {
    display: '"Cormorant Garamond", Georgia, serif',
    script: '"Great Vibes", cursive',
    body: '"DM Sans", sans-serif',
    malayalam: '"Noto Serif Malayalam", serif',
    stylesheet:
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=DM+Sans:wght@400;500&family=Great+Vibes&family=Noto+Serif+Malayalam:wght@400&display=swap",
  },
  sections: {
    opening: true,
    introduction: true,
    invitation: true,
    date: true,
    venue: true,
    events: true,
    gallery: true,
    closing: true,
    music: true,
  },
  decorations: {
    lotus: true,
    corners: true,
    garlands: true,
    lamps: true,
    petals: true,
    paper: true,
    borders: true,
    mandala: true,
  },
  motion: {
    enabled: true,
    flowers: true,
    petals: true,
    garlands: true,
    parallax: true,
    textReveals: true,
    fast: 180,
    standard: 500,
    enter: 1100,
    ease: "cubic-bezier(0.22, 1, 0.36, 1)",
    petalCount: 9,
  },
};

/** A custom palette may override colours, opacities and asset URLs without touching content. */
export function getFloralVariables(
  settings,
  palette = getPalette(settings.paletteId),
) {
  const variables = {};
  for (const key of [
    "background",
    "arch",
    "text",
    "accent",
    "border",
    "paperText",
    "muted",
  ])
    variables[
      `--fb-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`
    ] = palette[key];
  for (const [key, value] of Object.entries(palette.assets))
    variables[`--fb-asset-${key}`] = value
      ? `url("${String(value).replace(/["\\\n\r]/g, "")}")`
      : "none";
  variables["--fb-paper-opacity"] = palette.decorative.paperOpacity;
  variables["--fb-mandala-opacity"] = palette.decorative.mandalaOpacity;
  variables["--fb-floral-opacity"] = palette.decorative.floralOpacity;
  variables["--fb-display"] = settings.fonts.display;
  variables["--fb-script"] = settings.fonts.script;
  variables["--fb-body"] = settings.fonts.body;
  variables["--fb-malayalam"] = settings.fonts.malayalam;
  variables["--motion-fast"] = `${settings.motion.fast}ms`;
  variables["--motion-standard"] = `${settings.motion.standard}ms`;
  variables["--motion-enter"] = `${settings.motion.enter}ms`;
  variables["--motion-ease"] = settings.motion.ease;
  variables["--motion-phrase-hold"] = "0ms";
  return variables;
}
