// What the pictures of an EPUB look like without colour: on a six-inch screen of 600x800 with 16 greys.
//   node scripts/books/epub/grey.mjs [--sheet out.png] [--screen 1072x1448] public/books/*.epub
// Exit 1 when a picture is mud (nearly all dark), flat (all of one grey), or when a drawing or a sign
// cannot be told from its ground. --sheet draws all of them as such a screen shows them, to look at:
// the numbers find a bad picture, they do not say that a picture is good.
// The files themselves (kind of JPEG, size, manifest) are the matter of check.py.
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { pathToFileURL } from "node:url";
import { inflateRawSync } from "node:zlib";
import sharp from "sharp";

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const linear = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const luminance = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);

/** Contrast of two colours (WCAG 2): 1 for the same, 21 for black on white. */
export function contrast(a, b) {
  const [low, high] = [luminance(rgb(a)), luminance(rgb(b))].toSorted((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

/** The place a picture gets on the page: the text width, and 55 % of the height (style.css). */
const box = ([width, height], cover) => ({
  width: Math.round(width * 0.88),
  height: Math.round(height * (cover ? 0.9 : 0.55)),
  fit: "inside",
});
const SMALL = [600, 800];
const isCover = (name) => basename(name).startsWith("cover");
const isSign = (name) => basename(name).startsWith("sign-");

/** A picture as the screen shows it on a page of `ground`: one of 16 greys for each dot. */
async function onScreen(data, name, screen = SMALL, ground = "#ffffff") {
  const { data: dots, info } = await sharp(data)
    .flatten({ background: ground })
    .resize(isSign(name) ? { width: 40 } : box(screen, isCover(name)))
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const greys = dots.map((v) => Math.round(v / 17));
  return { greys, width: info.width, height: info.height };
}

const at = (sorted, share) =>
  sorted[Math.min(sorted.length - 1, Math.floor(share * sorted.length))];

/** Faults of one picture without colour; empty when it can be read. Greys go from 0 to 15.
 *  @param {Buffer} data @param {string} name @returns {Promise<string[]>} */
export async function greyFaults(data, name) {
  if (isSign(name)) {
    const faults = [];
    for (const [page, ground] of [
      ["white", "#ffffff"],
      ["black", "#000000"],
    ]) {
      const { greys } = await onScreen(data, name, SMALL, ground);
      const paper = page === "white" ? 15 : 0;
      const line = Math.max(...greys.map((v) => Math.abs(v - paper)));
      if (line < 6) faults.push(`sign hardly seen on a ${page} page (${line} of 15 greys apart)`);
    }
    return faults;
  }
  const sorted = (await onScreen(data, name)).greys.toSorted();
  const [dark, middle, light, lightest] = [0.05, 0.5, 0.95, 0.99].map((s) => at(sorted, s));
  if (name.endsWith(".png"))
    return lightest - middle < 5
      ? [`lines too faint: ${lightest - middle} greys from the ground`]
      : [];
  if (isCover(name)) return light - dark < 9 ? ["cover without contrast"] : [];
  return [
    ...(middle < 4 ? [`mud: half of it is darker than grey ${middle + 1} of 15`] : []),
    ...(light - dark < 6 ? [`flat: only ${light - dark} greys between dark and light`] : []),
  ];
}

/** The files inside an EPUB. @param {string} file @returns {{ name: string, data: Buffer }[]} */
export function entries(file) {
  const zip = readFileSync(file);
  const end = zip.lastIndexOf(Buffer.from("PK\x05\x06", "latin1"));
  let at = zip.readUInt32LE(end + 16);
  return Array.from({ length: zip.readUInt16LE(end + 10) }, () => {
    const [method, size, names] = [
      zip.readUInt16LE(at + 10),
      zip.readUInt32LE(at + 20),
      zip.readUInt16LE(at + 28),
    ];
    const local = zip.readUInt32LE(at + 42);
    const name = zip.toString("utf8", at + 46, at + 46 + names);
    at += 46 + names + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
    const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const body = zip.subarray(start, start + size);
    return { name, data: method ? inflateRawSync(body) : body };
  });
}

/** The pictures of an EPUB. @param {string} file */
export const pictures = (file) =>
  entries(file).filter((f) => /\.(jpe?g|png|svg|gif|webp|avif)$/.test(f.name));

/** All pictures side by side in 16 greys, dot for dot as on the screen. */
async function sheet(all, screen, out) {
  const columns = 5;
  const wide = box(screen).width + 20;
  const label = 34;
  const layers = [];
  let top = 0;
  for (let i = 0; i < all.length; i += columns) {
    let tallest = 0;
    for (const [x, { name, data }] of all.slice(i, i + columns).entries()) {
      const { greys, width, height } = await onScreen(data, name, screen);
      const raw = { width, height, channels: 1 };
      const input = await sharp(Buffer.from(greys.map((v) => v * 17)), { raw })
        .png()
        .toBuffer();
      const text = `<svg width="${wide}" height="${label}"><text x="10" y="24" font-size="20" font-family="sans-serif">${basename(name)}</text></svg>`;
      layers.push({ input, left: x * wide + 10, top: top + label });
      layers.push({ input: Buffer.from(text), left: x * wide, top });
      tallest = Math.max(tallest, height);
    }
    top += tallest + label + 10;
  }
  await sharp({
    create: { width: wide * columns, height: top, channels: 3, background: "#ffffff" },
  })
    .composite(layers)
    .greyscale()
    .png({ palette: true, colours: 16, dither: 0 })
    .toFile(out);
}

async function main(args) {
  const option = (name) => {
    const i = args.indexOf(name);
    return i < 0 ? undefined : args.splice(i, 2)[1];
  };
  const out = option("--sheet");
  const screen = option("--screen")?.split("x").map(Number) ?? SMALL;
  let faults = 0;
  const all = [];
  for (const file of args) {
    const found = pictures(file).toSorted((a, b) => a.name.localeCompare(b.name));
    for (const p of found)
      for (const fault of await greyFaults(p.data, p.name)) {
        faults++;
        console.log(`  FAULT ${p.name}: ${fault}`);
      }
    console.log(`${file}: ${found.length} pictures in 16 greys`);
    all.push(...found);
  }
  if (out) await sheet(all, screen, out);
  process.exit(faults || !all.length ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await main(process.argv.slice(2));
