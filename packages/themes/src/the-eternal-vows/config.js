import { getPalette } from "./palettes.js";

/** Template-owned tokens. These never inherit the Momentia application palette. */
export const config = {
  id: "the-eternal-vows",
  name: "The Eternal Vows",
  version: 1,
  schemaVersion: 1,
  contentVersion: 1,
  sectionOrder: [
    "hero",
    "countdown",
    "invitation",
    "story",
    "events",
    "venue",
    "gallery",
    "rsvp",
    "closing",
  ],
  locale: "en-GB",
  paletteId: "botanical-sage",
  paletteOverrides: {},
  palette: Object.fromEntries(
    Object.entries(getPalette("botanical-sage")).filter(
      ([key]) => !["id", "name"].includes(key),
    ),
  ),
  nameOrder: "bride-first",
  fonts: {
    display: '"Cormorant Garamond", Georgia, serif',
    body: '"Jost", sans-serif',
    stylesheet:
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Jost:wght@400;500&display=swap",
  },
  motion: {
    enabled: true,
    fast: 160,
    standard: 360,
    enter: 1100,
    ease: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  decorations: {
    botanicals: true,
    borders: true,
    paperTexture: true,
    eventIllustrations: true,
    floralAsset: null,
    paperTextureAsset: "/invitations/the-eternal-vows/paper-texture.svg",
    sealAsset: null,
  },
  sections: {
    envelope: true,
    hero: true,
    countdown: true,
    invitation: true,
    story: true,
    events: true,
    venue: true,
    gallery: true,
    rsvp: true,
    music: true,
    closing: true,
  },
};

/** Map settings into an isolated, template-specific CSS namespace. */
export function getTemplateVariables(settings) {
  const variables = {};
  const legacyColours = Object.fromEntries(
    Object.entries(settings.palette).filter(
      ([key, value]) => value !== config.palette[key],
    ),
  );
  const colours = Object.fromEntries(
    Object.entries(getPalette(settings.paletteId)).filter(
      ([key]) => !["id", "name"].includes(key),
    ),
  );
  for (const [key, value] of Object.entries({
    ...colours,
    ...legacyColours,
    ...settings.paletteOverrides,
  })) {
    variables[
      `--ev-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`
    ] = value;
  }
  variables["--ev-display"] = settings.fonts.display;
  variables["--ev-body"] = settings.fonts.body;
  variables["--motion-fast"] = `${settings.motion.fast}ms`;
  variables["--motion-standard"] = `${settings.motion.standard}ms`;
  variables["--motion-enter"] = `${settings.motion.enter}ms`;
  variables["--motion-ease"] = settings.motion.ease;
  variables["--motion-phrase-hold"] = "0ms";
  return variables;
}
