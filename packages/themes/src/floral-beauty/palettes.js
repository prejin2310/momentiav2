const base = "/invitations/floral-beauty";

/** Assets are independent raster layers; a preset can replace any individual URL. */
export const decorativeAssets = {
  lotus: `${base}/lotus.webp`,
  corner: `${base}/corner.webp`,
  garland: `${base}/garland.webp`,
  lamp: `${base}/lamp.webp`,
  petal: `${base}/petal.webp`,
  paper: `${base}/paper.webp`,
  border: `${base}/ornamental-border.png`,
  archMask: `${base}/arch-mask.png`,
  mandala: `${base}/mandala.png`,
};

function preset(id, name, arch, background, accent, border) {
  return {
    id,
    name,
    background,
    arch,
    text: "#FFF7E3",
    accent,
    border,
    paperText: "#493D35",
    muted: "#75685B",
    assets: { ...decorativeAssets },
    decorative: { paperOpacity: 0.22, mandalaOpacity: 0.13, floralOpacity: 1 },
  };
}

export const palettes = {
  "lotus-pink": preset(
    "lotus-pink",
    "Lotus Pink",
    "#98486F",
    "#FCF7EE",
    "#F3D894",
    "#D8B975",
  ),
  "royal-emerald": preset(
    "royal-emerald",
    "Royal Emerald",
    "#064F49",
    "#F5F5E9",
    "#F0D58C",
    "#D3B66F",
  ),
  "royal-maroon": preset(
    "royal-maroon",
    "Royal Maroon",
    "#782B35",
    "#FCF3E9",
    "#F7DA9B",
    "#D7B477",
  ),
  "midnight-blue": preset(
    "midnight-blue",
    "Midnight Blue",
    "#243B60",
    "#F5F5F1",
    "#F3DCA7",
    "#C7AE7A",
  ),
  "sage-green": preset(
    "sage-green",
    "Sage Green",
    "#526B4C",
    "#F7F7ED",
    "#F9E5B4",
    "#D4BE87",
  ),
  "royal-purple": preset(
    "royal-purple",
    "Royal Purple",
    "#62406D",
    "#FAF5F0",
    "#F4D99E",
    "#CDB07B",
  ),
};

export const paletteOptions = Object.values(palettes).map(
  ({ id, name, arch }) => ({ id, name, color: arch }),
);
export function getPalette(id) {
  return Object.hasOwn(palettes, id) ? palettes[id] : palettes["lotus-pink"];
}
