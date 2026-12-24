/**
 * Width and height of a WebP file from its header, or [0, 0] when it is not one. Layout from the
 * WebP container specification: a RIFF header, then a VP8X, VP8L or VP8 chunk at byte 12.
 */
export function webpSize(b: Uint8Array): [number, number] {
  const text = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  if (b.length < 30 || text(0, 4) !== "RIFF" || text(8, 12) !== "WEBP") return [0, 0];
  const u24 = (i: number) => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16);
  switch (text(12, 16)) {
    case "VP8X":
      return [u24(24) + 1, u24(27) + 1];
    case "VP8L":
      return [(u24(21) & 0x3fff) + 1, ((u24(22) >> 6) & 0x3fff) + 1];
    case "VP8 ":
      return [(b[26] | (b[27] << 8)) & 0x3fff, (b[28] | (b[29] << 8)) & 0x3fff];
    default:
      return [0, 0];
  }
}
