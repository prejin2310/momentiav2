import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(
  new URL("../packages/storage/package.json", import.meta.url),
);
const sharp = require("sharp");
const root = path.resolve(import.meta.dirname, "..");
const sourceDirectory = process.argv[2];
if (!sourceDirectory) throw new Error("Supply the generated_images directory.");
const files = {
  thumbnail: "a0338381-ce16-4c96-8dfa-f8e2c5e63280",
  "pink-branch": "14c3047b-755f-4171-902c-bc59a26fa128",
  "magenta-branch": "b90813ad-36c9-4433-983e-5cff85a69338",
  "white-branch": "f70b70b9-1934-4dc1-bcb1-72a6d28135c0",
  foliage: "63825c8e-f296-49f9-abc9-c8942ca765a9",
  wall: "cb19d5d5-6069-4bbc-bba4-45c206adcdfa",
  floor: "8dc4b47d-0cb4-499c-b18f-987587a78862",
  door: "44fb9ea7-3499-45b7-a545-3cf7440411cc",
  petal: "29bc51ba-0ab9-4a0f-94de-e0bcbd11baa9",
  handle: "83c2ea1f-73c7-452b-a9b8-125e911fba95",
  arch: "bcdd16bf-d6b0-4bbb-9356-2485be0b938b",
  hanging: "a583a04d-37d4-4917-9b6d-674bce6b7800",
  garden: "7352bdb7-1f0b-4678-9ef0-78a066a2f23a",
  lantern: "87fdddf5-f1cd-437b-a413-1c6ad8ca13ba",
  lights: "57992a8e-7c4f-46d1-83f0-907ef03024c0",
  paper: "6568540d-733c-41be-a3de-10bc2c6622f7",
  envelope: "ea379103-228a-447e-bc05-8f0155d9e30a",
  seal: "677225c6-f8ee-4858-b241-dc66d5df5963",
  frame: "9dbdb8a9-219c-4a95-b6c4-c3cfbeaf5618",
  sunset: "5a9047e8-9366-4099-bc36-5c3209fc0854",
};
const originals = path.join(root, "output/bougainvillea-villa/originals");
const destinations = ["web", "editor"].map((app) =>
  path.join(root, `apps/${app}/public/invitations/bougainvillea-villa`),
);
await fs.mkdir(originals, { recursive: true });
for (const destination of destinations)
  await fs.mkdir(destination, { recursive: true });
const manifest = [];
for (const [name, id] of Object.entries(files)) {
  const source = path.join(sourceDirectory, `exec-${id}.png`);
  await fs.copyFile(source, path.join(originals, `${name}.png`));
  const edge =
    name === "petal"
      ? 128
      : ["handle", "seal", "lantern"].includes(name)
        ? 512
        : name === "thumbnail"
          ? 1200
          : 1024;
  const { data, info } = await sharp(source)
    .resize(edge, edge, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 83, alphaQuality: 92, effort: 6 })
    .toBuffer({ resolveWithObject: true });
  for (const destination of destinations)
    await fs.writeFile(path.join(destination, `${name}.webp`), data);
  const metadata = await sharp(data).metadata();
  manifest.push({
    name,
    path: `/invitations/bougainvillea-villa/${name}.webp`,
    width: info.width,
    height: info.height,
    bytes: info.size,
    alpha: metadata.hasAlpha,
    source: `output/bougainvillea-villa/originals/${name}.png`,
    provenance: "Original OpenAI built-in image_gen generation",
  });
}
await fs.writeFile(
  path.join(
    root,
    "packages/themes/src/bougainvillea-villa/asset-manifest.json",
  ),
  JSON.stringify(manifest, null, 2) + "\n",
);
for (const destination of destinations)
  await fs.writeFile(
    path.join(destination, "asset-origins.txt"),
    "Original artwork generated with OpenAI built-in image_gen for Bougainvillea Villa.\nSource PNGs: output/bougainvillea-villa/originals/\nPrompt set: output/bougainvillea-villa/PROMPTS.md\nMetadata: packages/themes/src/bougainvillea-villa/asset-manifest.json\nNo customer photographs are included.\n",
  );
console.log(
  JSON.stringify({
    assets: manifest.length,
    bytesPerHost: manifest.reduce((sum, asset) => sum + asset.bytes, 0),
    transparent: manifest.filter((asset) => asset.alpha).length,
  }),
);
