const base = "/invitations/royal-kerala";

/** Real wood is kept photographic; each preset selects a separately prepared raster finish. */
function preset(id, name, background, text, accent, wood) {
  return {
    id,
    name,
    background,
    text,
    accent,
    muted: text,
    border: "#B69A68",
    assets: {
      arch: `${base}/arch-${wood}.webp`,
      doors: `${base}/doors-${wood}.webp`,
      palace: `${base}/palace.webp`,
      lamp: `${base}/lamp.webp`,
      flame: `${base}/flame.webp`,
      pot: `${base}/pot.webp`,
      lotus: `${base}/lotus.webp`,
      petal: `${base}/petal.webp`,
    },
  };
}

export const palettes = {
  "royal-sandalwood": preset(
    "royal-sandalwood",
    "Royal Sandalwood",
    "#F7F0E1",
    "#493021",
    "#80571E",
    "sandalwood",
  ),
  "kasavu-gold": preset(
    "kasavu-gold",
    "Kasavu Gold",
    "#FFF9EA",
    "#513D21",
    "#856116",
    "gold",
  ),
  "temple-maroon": preset(
    "temple-maroon",
    "Temple Maroon",
    "#FBF1E8",
    "#662D35",
    "#8C3C36",
    "maroon",
  ),
  "heritage-green": preset(
    "heritage-green",
    "Heritage Green",
    "#F2F2E6",
    "#294B3D",
    "#41603A",
    "green",
  ),
};

export const paletteOptions = Object.values(palettes).map(
  ({ id, name, accent }) => ({ id, name, color: accent }),
);
export function getPalette(id) {
  return Object.hasOwn(palettes, id)
    ? palettes[id]
    : palettes["royal-sandalwood"];
}
