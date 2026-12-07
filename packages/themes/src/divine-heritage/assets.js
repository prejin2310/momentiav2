/** Trusted template artwork; never customer-editable URLs. */
const base = "/invitations/divine-heritage";
export const assets = Object.freeze(
  Object.fromEntries(
    [
      "sky",
      "clouds",
      "temple",
      "greenery",
      "arch",
      "mandapam",
      "couple",
      "lamps",
      "banana",
      "lotus",
      "frame",
      "silhouette",
      "mountains",
      "mountains-front",
      "pattern",
      "petal",
      "mehendi",
      "haldi",
      "sangeet",
      "wedding",
    ].map((name) => [name, `${base}/${name}.webp`]),
  ),
);
export const eventArtwork = Object.freeze({
  mehendi: assets.mehendi,
  haldi: assets.haldi,
  sangeet: assets.sangeet,
  wedding: assets.wedding,
  reception: assets.sangeet,
  custom: assets.wedding,
});
