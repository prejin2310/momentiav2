/** Botanical palette presets, independent of customer content. */
export const palettes = {
  "botanical-sage": {
    id: "botanical-sage",
    name: "Botanical Sage",
    ivory: "#F8F6EF",
    paper: "#FFFEF9",
    sage: "#E5E9DE",
    sageDeep: "#788570",
    ink: "#344137",
    muted: "#626C60",
    gold: "#A58B55",
    line: "#CFCDBD",
    envelope: "#D5DDCB",
    envelopeShade: "#BEC9B2",
    onSage: "#FFFFFF",
    error: "#933D32",
  },
};
export const paletteOptions = Object.values(palettes).map(
  ({ id, name, sageDeep }) => ({ id, name, color: sageDeep }),
);
export function getPalette(id) {
  return Object.hasOwn(palettes, id)
    ? palettes[id]
    : palettes["botanical-sage"];
}
