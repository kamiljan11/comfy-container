import { expect, it } from "vitest";
import { webpSize } from "./webpSize";

const file = (kind: string, bytes: Record<number, number>): Uint8Array => {
  const b = new Uint8Array(40);
  b.set(new TextEncoder().encode("RIFF"), 0);
  b.set(new TextEncoder().encode(`WEBP${kind}`), 8);
  for (const [at, value] of Object.entries(bytes)) b[Number(at)] = value;
  return b;
};

it("reads the three kinds of WebP", () => {
  // 1600 = 0x640, 900 = 0x384; VP8X and VP8L store the size minus one
  expect(webpSize(file("VP8 ", { 26: 0x40, 27: 0x06, 28: 0x84, 29: 0x03 }))).toEqual([1600, 900]);
  expect(webpSize(file("VP8X", { 24: 0x3f, 25: 0x06, 27: 0x83, 28: 0x03 }))).toEqual([1600, 900]);
  // 14 bits of 1599, then 14 bits of 899
  const bits = 1599 | (899 << 14);
  const at = { 21: bits & 255, 22: (bits >> 8) & 255, 23: (bits >> 16) & 255, 24: bits >>> 24 };
  expect(webpSize(file("VP8L", at))).toEqual([1600, 900]);
});

it("says [0, 0] for anything else", () => {
  expect(webpSize(new Uint8Array(4))).toEqual([0, 0]);
  expect(webpSize(file("ANIM", {}))).toEqual([0, 0]);
});
