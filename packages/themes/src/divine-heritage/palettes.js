export const palettes = {
  "royal-burgundy": {
    id: "royal-burgundy",
    name: "Royal Burgundy & Antique Gold",
    background: "#FAF5E9",
    ink: "#422A22",
    accent: "#8B642E",
    wine: "#500F22",
    champagne: "#E7CC94",
    sky: "#0877D9",
  },
  "emerald-ivory": {
    id: "emerald-ivory",
    name: "Emerald Green & Ivory",
    background: "#FAF8EE",
    ink: "#253A2D",
    accent: "#806126",
    wine: "#123F35",
    champagne: "#E2CF9D",
    sky: "#137EB4",
  },
  "maroon-champagne": {
    id: "maroon-champagne",
    name: "Deep Maroon & Champagne Gold",
    background: "#F8EFDE",
    ink: "#482B2A",
    accent: "#896333",
    wine: "#3C1524",
    champagne: "#EAD4AB",
    sky: "#227BB7",
  },
};
export const getPalette = (id) => palettes[id] ?? palettes["royal-burgundy"];
