export const config = {
  id: "divine-heritage",
  name: "Divine Heritage",
  version: "1.0.0",
  schemaVersion: 1,
  contentVersion: 1,
  category: "Wedding",
  collection: "Signature Premium",
  description:
    "A cinematic South Indian temple wedding, told in blue sky, ivory and antique gold.",
  locale: "en-IN",
  nameOrder: "bride-first",
  paletteId: "royal-burgundy",
  paletteOverrides: {},
  palette: { ivory: "#FAF5E9" },
  fonts: {
    display: '"Cormorant Garamond", Georgia, serif',
    script: '"Great Vibes", cursive',
    body: '"DM Sans", sans-serif',
    stylesheet:
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=DM+Sans:wght@400;500&family=Great+Vibes&display=swap",
  },
  sections: {
    introduction: true,
    invitation: true,
    events: true,
    ceremony: true,
    story: true,
    portraits: true,
    gallery: true,
    countdown: true,
    closing: true,
    music: true,
  },
  sectionOrder: [
    "introduction",
    "invitation",
    "events",
    "ceremony",
    "story",
    "portraits",
    "gallery",
    "countdown",
    "closing",
  ],
  decorations: {
    blessing: true,
    religiousSymbol: false,
    clouds: true,
    greenery: true,
    lamps: true,
    bananaLeaves: true,
    lotus: true,
    embroidery: true,
  },
  motion: {
    enabled: true,
    parallax: true,
    textReveals: true,
    clouds: true,
    photos: true,
    petals: true,
  },
};
export function getHeritageVariables(settings, palette) {
  return {
    ...Object.fromEntries(
      ["background", "ink", "accent", "wine", "champagne", "sky"].map((key) => [
        `--dh-${key}`,
        palette[key],
      ]),
    ),
    "--dh-display": settings.fonts.display,
    "--dh-script": settings.fonts.script,
    "--dh-body": settings.fonts.body,
  };
}
