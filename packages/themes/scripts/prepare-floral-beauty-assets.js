/** Resize generated artwork and rasterize original masks/borders. No SVG sources. */
import sharp from "sharp";
import { resolve } from "node:path";
import { writeFile } from "node:fs/promises";

const folder = resolve("apps/web/public/invitations/floral-beauty");
for (const [name, width] of [
  ["lotus", 720],
  ["corner", 840],
  ["garland", 260],
  ["lamp", 360],
  ["petal", 80],
  ["paper", 720],
]) {
  await sharp(resolve(folder, "source", `${name}.png`))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 88, alphaQuality: 100 })
    .toFile(resolve(folder, `${name}.webp`));
}

// A smooth pointed Kerala-inspired scalloped arch, filled by scanline rasterization.
const points = [[600, 42]];
function curve(control1, control2, end) {
  const start = points.at(-1);
  for (let step = 1; step <= 36; step++) {
    const t = step / 36,
      s = 1 - t;
    points.push([
      s ** 3 * start[0] +
        3 * s ** 2 * t * control1[0] +
        3 * s * t ** 2 * control2[0] +
        t ** 3 * end[0],
      s ** 3 * start[1] +
        3 * s ** 2 * t * control1[1] +
        3 * s * t ** 2 * control2[1] +
        t ** 3 * end[1],
    ]);
  }
}
curve([556, 114], [518, 164], [437, 187]);
curve([383, 202], [349, 218], [350, 260]);
curve([321, 211], [259, 231], [256, 279]);
curve([199, 252], [152, 293], [168, 341]);
curve([111, 325], [76, 372], [98, 414]);
curve([42, 421], [23, 477], [57, 515]);
curve([8, 545], [9, 598], [46, 624]);
points.push([46, 827]);
curve([95, 844], [95, 912], [46, 931]);
points.push([46, 1800], [1154, 1800]);
const left = points.slice(0, -2);
for (let index = left.length - 1; index >= 0; index--)
  points.push([1200 - left[index][0], left[index][1]]);
const width = 1200,
  height = 1800;
const pixels = Buffer.alloc(width * height * 4);
for (let y = 0; y < height; y++) {
  const crossings = [];
  for (let index = 0; index < points.length; index++) {
    const a = points[index],
      b = points[(index + 1) % points.length];
    if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y))
      crossings.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
  }
  crossings.sort((a, b) => a - b);
  for (let pair = 0; pair + 1 < crossings.length; pair += 2) {
    for (
      let x = Math.max(0, Math.ceil(crossings[pair]));
      x < Math.min(width, crossings[pair + 1]);
      x++
    ) {
      const offset = (y * width + x) * 4;
      pixels[offset] = 255;
      pixels[offset + 1] = 255;
      pixels[offset + 2] = 255;
      pixels[offset + 3] = 255;
    }
  }
}
await sharp(pixels, { raw: { width, height, channels: 4 } })
  .resize(1000, 1500)
  .png()
  .toFile(resolve(folder, "arch-mask.png"));

// Standalone gold bead-and-diamond divider with an actual transparent alpha channel.
const borderWidth = 960,
  borderHeight = 64;
const border = Buffer.alloc(borderWidth * borderHeight * 4);
for (let y = 0; y < borderHeight; y++)
  for (let x = 0; x < borderWidth; x++) {
    const diamond = Math.abs(x - 480) + Math.abs(y - 32);
    const line =
      Math.abs(y - 32) < 1.4 && (x < 451 || x > 509) && x > 12 && x < 948;
    const beads = [18, 942].some((cx) => Math.hypot(x - cx, y - 32) < 5);
    if (line || beads || diamond < 17 || (diamond > 24 && diamond < 26)) {
      const offset = (y * borderWidth + x) * 4;
      border[offset] = 219;
      border[offset + 1] = 190;
      border[offset + 2] = 115;
      border[offset + 3] = 255;
    }
  }
await sharp(border, {
  raw: { width: borderWidth, height: borderHeight, channels: 4 },
})
  .png()
  .toFile(resolve(folder, "ornamental-border.png"));

// A separate fine mandala rosette in raster form for the quiet arch watermark.
const size = 720,
  medallion = Buffer.alloc(size * size * 4);
for (let y = 0; y < size; y++)
  for (let x = 0; x < size; x++) {
    const dx = x - size / 2,
      dy = y - size / 2;
    const radius = Math.hypot(dx, dy),
      angle = Math.atan2(dy, dx);
    const petals = [
      150 + 20 * Math.cos(angle * 12),
      230 + 30 * Math.cos(angle * 16),
      295 + 25 * Math.cos(angle * 20),
    ];
    const ring = [65, 80, 112, 190, 200, 270, 335].some(
      (r) => Math.abs(radius - r) < 1.15,
    );
    if (ring || petals.some((r) => Math.abs(radius - r) < 1.3)) {
      const offset = (y * size + x) * 4;
      medallion[offset] = 230;
      medallion[offset + 1] = 207;
      medallion[offset + 2] = 149;
      medallion[offset + 3] = 220;
    }
  }
await sharp(medallion, { raw: { width: size, height: size, channels: 4 } })
  .png()
  .toFile(resolve(folder, "mandala.png"));
await writeFile(
  resolve(folder, "asset-origins.txt"),
  "Decorative illustrations: original assets generated with the built-in image_gen tool for Floral Beauty.\nArch mask, ornamental border and mandala: original deterministic raster artwork.\nPhotography: Unsplash demonstration images, not portraits of the fictional couple.\nhttps://unsplash.com/photos/a-close-up-of-two-people-holding-hands-lAze38kfdAs\nhttps://images.unsplash.com/photo-1654156577076-e0350ba86cc1\nhttps://unsplash.com/photos/couple-in-traditional-indian-wedding-attire-holding-hands-2XXQkrL0k-Q\nhttps://images.unsplash.com/photo-1756190564669-215843660e93\nhttps://unsplash.com/license\n",
);
process.stdout.write("Prepared Floral Beauty raster assets.\n");
