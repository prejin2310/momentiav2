/** Prepare photographic WebP layers. Run from the repository root. No SVG sources. */
import sharp from "sharp";
import { resolve } from "node:path";
import { mkdir, copyFile, writeFile } from "node:fs/promises";

const source = resolve("output/imagegen/royal-kerala");
const target = resolve("apps/web/public/invitations/royal-kerala");
await mkdir(target, { recursive: true });
const sizes = {
  arch: 1000,
  doors: 1000,
  palace: 1200,
  lamp: 240,
  flame: 64,
  pot: 380,
  lotus: 360,
  petal: 48,
  bride: 720,
  groom: 720,
  together: 1100,
  ritual: 1100,
};

for (const [name, width] of Object.entries(sizes)) {
  const input = resolve(source, `${name}.png`);
  const metadata = await sharp(input).metadata();
  // Keep original generated alpha intact. The glow of the brass is part of that alpha.
  if (
    !["doors", "palace", "bride", "groom", "together", "ritual"].includes(
      name,
    ) &&
    !metadata.hasAlpha
  )
    throw new Error(`The ${name} artwork requires a transparent source.`);
  await sharp(input)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 100 })
    .toFile(resolve(target, `${name}.webp`));
  console.log(
    `${name}: ${metadata.width}x${metadata.height}, alpha=${Boolean(metadata.hasAlpha)}`,
  );
}

// Bake timber grades into distinct raster assets, never recolour wood with CSS.
// All preserve real photographic grain and original transparency.
for (const name of ["arch", "doors"]) {
  const input = resolve(target, `${name}.webp`);
  await copyFile(input, resolve(target, `${name}-sandalwood.webp`));
  for (const [finish, brightness, saturation, hue] of [
    ["gold", 1.12, 0.85, 4],
    ["maroon", 0.76, 0.75, -8],
    ["green", 0.85, 0.58, 0],
  ]) {
    await sharp(input)
      .modulate({ brightness, saturation, hue })
      .webp({ quality: 88, alphaQuality: 100 })
      .toFile(resolve(target, `${name}-${finish}.webp`));
  }
}

// Reuse Momentia's existing original demo composition; no external audio service.
await copyFile(
  resolve("apps/web/public/invitations/floral-beauty/wedding-prelude.wav"),
  resolve(target, "wedding-prelude.wav"),
);
await writeFile(
  resolve(target, "asset-origins.txt"),
  [
    "Royal Kerala artwork generated with the built-in image_gen tool for this template.",
    "All portraits, people and event details are fictional demonstration material.",
    "The palace is imagined heritage architecture, not a photograph of a booked venue.",
    "Original PNGs and generation prompts: output/imagegen/royal-kerala/.",
    "Wood finishes are photographic raster grades prepared with sharp; no CSS wood filters.",
    "Music: existing original Momentia wedding-prelude.wav; user-started, never autoplayed.",
  ].join("\n") + "\n",
);
