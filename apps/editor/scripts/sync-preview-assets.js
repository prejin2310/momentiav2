import { cp, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

/** Serve the original template assets at their existing URLs in either app.
 * Generated public copies are ignored; apps/web/public remains the source.
 * No image processing, downloads, or changes to invitation artwork.
 */
const editorRoot = fileURLToPath(new URL("../", import.meta.url));
const webPublic = path.resolve(editorRoot, "../web/public");
const destination = path.join(editorRoot, "public");
await mkdir(destination, { recursive: true });
for (const directory of ["brand", "images", "invitations"]) {
  await cp(path.join(webPublic, directory), path.join(destination, directory), {
    recursive: true,
    filter: (source) => !source.split(path.sep).includes("source"),
  });
}
await cp(
  path.join(webPublic, "image-credits.txt"),
  path.join(destination, "image-credits.txt"),
);
