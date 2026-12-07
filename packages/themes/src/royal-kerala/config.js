export const config = {
  id: "royal-kerala",
  name: "Royal Kerala",
  version: 1,
  schemaVersion: 1,
  contentVersion: 1,
  sectionOrder: [
    "introduction",
    "portraits",
    "invitation",
    "date",
    "venue",
    "events",
    "gallery",
    "closing",
  ],
  tier: "premium",
  locale: "en-IN",
  paletteId: "royal-sandalwood",
  palette: { ivory: "#F7F0E1" },
  paletteOverrides: {},
  nameOrder: "bride-first",
  fonts: {
    display: '"Cormorant Garamond", Georgia, serif',
    body: '"EB Garamond", Georgia, serif',
    malayalam: '"Noto Serif Malayalam", serif',
    stylesheet:
      "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=EB+Garamond:wght@400;500&family=Noto+Serif+Malayalam:wght@400;500&display=swap",
  },
  sections: {
    opening: true,
    introduction: true,
    portraits: true,
    invitation: true,
    date: true,
    venue: true,
    events: true,
    gallery: true,
    closing: true,
    music: true,
  },
  decorations: {
    arch: true,
    palace: true,
    lamps: true,
    flames: true,
    pots: true,
    lotus: true,
    petals: true,
    greeting: true,
    religiousSymbol: false,
  },
  motion: {
    enabled: true,
    doors: true,
    lamps: true,
    flames: true,
    petals: true,
    textReveals: true,
    parallax: true,
    gallery: true,
    petalCount: 8,
    fast: 180,
    standard: 650,
    enter: 1500,
    ease: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
};

export function getRoyalVariables(settings, palette) {
  const variables = {};
  for (const key of ["background", "text", "accent", "muted", "border"])
    variables[`--rk-${key}`] = palette[key];
  variables["--rk-display"] = settings.fonts.display;
  variables["--rk-body"] = settings.fonts.body;
  variables["--rk-malayalam"] = settings.fonts.malayalam;
  for (const key of ["fast", "standard", "enter"])
    variables[`--motion-${key}`] = `${settings.motion[key]}ms`;
  variables["--motion-ease"] = settings.motion.ease;
  variables["--motion-phrase-hold"] = "0ms";
  return variables;
}
