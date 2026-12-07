/** Asset production only, not a test/build. Reads built-in image-generation outputs.
 * Run after creating output/divine-heritage/source-manifest.json. */
import { mkdir, readFile, copyFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
const require = createRequire(
  new URL("../packages/storage/package.json", import.meta.url),
);
const sharp = require("sharp");
const root = path.resolve(import.meta.dirname, "..");
const source = JSON.parse(
  (
    await readFile(
      path.join(root, "output/divine-heritage/source-manifest.json"),
      "utf8",
    )
  ).replace(/^\uFEFF/, ""),
);
const originals = path.join(root, "output/divine-heritage/originals");
const destinations = ["web", "editor"].map((app) =>
  path.join(root, "apps", app, "public/invitations/divine-heritage"),
);
await Promise.all(
  [originals, ...destinations].map((dir) => mkdir(dir, { recursive: true })),
);
const manifest = [];
for (const item of source) {
  if (!/^[a-z-]+$/.test(item.name) || typeof item.path !== "string")
    throw new Error("Invalid source manifest");
  await copyFile(item.path, path.join(originals, `${item.name}.png`));
  const small = ["petal", "pattern", "lotus", "clouds"].includes(item.name);
  const petal = item.name === "petal";
  const output = await sharp(item.path)
    .rotate()
    .resize({
      width: petal ? 128 : small ? 768 : 1400,
      height: petal ? 128 : small ? 1024 : 1800,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 86, alphaQuality: 95, effort: 6 })
    .toBuffer({ resolveWithObject: true });
  await Promise.all(
    destinations.map((dir) =>
      writeFile(path.join(dir, `${item.name}.webp`), output.data),
    ),
  );
  manifest.push({
    file: `${item.name}.webp`,
    width: output.info.width,
    height: output.info.height,
    bytes: output.info.size,
    source: "Original built-in image generation; no reference artwork copied",
  });
  console.log(
    `${item.name}.webp: ${output.info.width} × ${output.info.height}, ${output.info.size} bytes`,
  );
}
await writeFile(
  path.join(root, "packages/themes/src/divine-heritage/asset-manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
);
