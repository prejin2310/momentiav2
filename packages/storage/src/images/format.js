/** Browser/worker/server-safe byte inspection. No SDK, network or DOM imports. */
export const imageFailure = () => {
  throw new Error("Unable to process photo");
};
const textAt = (bytes, at, value) =>
  [...value].every(
    (letter, index) => bytes[at + index] === letter.charCodeAt(0),
  );
export function webpChunks(bytes) {
  if (
    bytes.length < 20 ||
    !textAt(bytes, 0, "RIFF") ||
    !textAt(bytes, 8, "WEBP")
  )
    imageFailure();
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(4, true) + 8 !== bytes.length) imageFailure();
  const chunks = [];
  let at = 12;
  while (at < bytes.length) {
    if (at + 8 > bytes.length) imageFailure();
    const length = view.getUint32(at + 4, true),
      end = at + 8 + length + (length & 1);
    if (end > bytes.length) imageFailure();
    const type = String.fromCharCode(...bytes.subarray(at, at + 4));
    if (
      ["ANIM", "ANMF"].includes(type) ||
      (type === "VP8X" && bytes[at + 8] & 2)
    )
      imageFailure();
    chunks.push({ type, at, length, end });
    at = end;
  }
  if (
    chunks.filter(({ type }) => type === "VP8 " || type === "VP8L").length !== 1
  )
    imageFailure();
  return chunks;
}
export function hasPrivateMetadata(bytes) {
  return webpChunks(bytes).some(
    ({ type }) => !["VP8X", "ALPH", "VP8 ", "VP8L"].includes(type),
  );
}
export function stripWebpMetadata(bytes) {
  const chunks = webpChunks(bytes).filter(({ type }) =>
    ["VP8X", "ALPH", "VP8 ", "VP8L"].includes(type),
  );
  const output = new Uint8Array(
    12 + chunks.reduce((size, chunk) => size + chunk.end - chunk.at, 0),
  );
  output.set(bytes.subarray(0, 12));
  let at = 12;
  for (const chunk of chunks) {
    output.set(bytes.subarray(chunk.at, chunk.end), at);
    if (chunk.type === "VP8X") output[at + 8] &= ~(0x20 | 0x08 | 0x04);
    at += chunk.end - chunk.at;
  }
  new DataView(output.buffer).setUint32(4, output.length - 8, true);
  return output;
}
/** Extract declared dimensions before decoding, bounding decompression/memory. */
export function inspectRaster(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (
    [137, 80, 78, 71, 13, 10, 26, 10].every(
      (value, index) => bytes[index] === value,
    )
  ) {
    if (bytes.length < 33 || !textAt(bytes, 12, "IHDR")) imageFailure();
    let at = 8;
    while (at < bytes.length) {
      if (at + 12 > bytes.length) imageFailure();
      if (textAt(bytes, at + 4, "acTL")) imageFailure();
      at += view.getUint32(at) + 12;
      if (at > bytes.length) imageFailure();
    }
    return {
      mimeType: "image/png",
      width: view.getUint32(16),
      height: view.getUint32(20),
    };
  }
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) {
    let at = 2;
    while (at + 4 < bytes.length) {
      if (bytes[at++] !== 255) imageFailure();
      while (bytes[at] === 255) at++;
      const marker = bytes[at++];
      if (marker === 0xda || marker === 0xd9) break;
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      const length = view.getUint16(at);
      if (length < 2 || at + length > bytes.length) imageFailure();
      if (
        [
          0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd,
          0xce, 0xcf,
        ].includes(marker)
      ) {
        if (length < 8) imageFailure();
        return {
          mimeType: "image/jpeg",
          width: view.getUint16(at + 5),
          height: view.getUint16(at + 3),
        };
      }
      at += length;
    }
    imageFailure();
  }
  const chunks = webpChunks(bytes);
  const extended = chunks.find(({ type }) => type === "VP8X");
  const frame =
    extended ?? chunks.find(({ type }) => type === "VP8 " || type === "VP8L");
  const at = frame.at + 8;
  let width, height;
  if (extended) {
    if (frame.length !== 10) imageFailure();
    width = 1 + bytes[at + 4] + (bytes[at + 5] << 8) + (bytes[at + 6] << 16);
    height = 1 + bytes[at + 7] + (bytes[at + 8] << 8) + (bytes[at + 9] << 16);
  } else if (frame.type === "VP8L") {
    if (frame.length < 5 || bytes[at] !== 0x2f) imageFailure();
    const packed = view.getUint32(at + 1, true);
    width = 1 + (packed & 0x3fff);
    height = 1 + ((packed >>> 14) & 0x3fff);
  } else {
    if (frame.length < 10 || !textAt(bytes, at + 3, "\x9d\x01\x2a"))
      imageFailure();
    width = view.getUint16(at + 6, true) & 0x3fff;
    height = view.getUint16(at + 8, true) & 0x3fff;
  }
  return { mimeType: "image/webp", width, height };
}
