// The pictures of the EPUB, made for the weakest reader: a six-inch black-and-white screen of 600x800
// with 16 greys, an old engine without SVG, and a page that may be white or black.
//   - photos and paintings: baseline JPEG in RGB; the dark and the flat ones with more contrast;
//   - drawings: PNG on their own dark ground, so they need no colour from the page and are no white box
//     at night; the faintest lines are lifted and the thinnest made about one dot of such a screen wide;
//   - the author's signs: small PNG in a grey that stands out on white and on black alike.
// The same picture every time, never another one. What is asked of a finished picture: grey.mjs.
import sharp from "sharp";
import { COLOR, mix } from "../plates/ink.mjs";
import { contrast } from "./grey.mjs";

/** Long side of any picture. Old readers unpack a picture as a whole and run out of memory. */
export const LONGEST = 1600;
const WIDEST = 1200;

/** Pictures that turn to mud or to one flat grey without colour. `from`/`to`: the greys (0-255) that
 *  become black and white; `gamma` over 1 lifts the dark half. Chosen by eye on 16 greys. */
const TONES = {
  alchemist: { from: 8, to: 205, gamma: 1.7 },
  "eye-of-providence": { from: 20, to: 190, gamma: 1.35 },
  "goal-consciousness": { from: 5, to: 200, gamma: 1.7 },
  "goal-happiness": { from: 5, to: 205, gamma: 1.6 },
  "goal-suffering": { from: 5, to: 180, gamma: 1.8 },
  "light-in-the-soul": { from: 70, to: 235, gamma: 0.85 },
  "eternitys-gate": { from: 45, to: 225, gamma: 1 },
  wanderer: { from: 14, to: 225, gamma: 1.35 },
  alerce: { from: 8, to: 240, gamma: 1.3 },
};

/** Baseline: a progressive file is black or missing on some old readers. RGB, no CMYK. */
const JPEG = { quality: 82, progressive: false, mozjpeg: false };

/** @param {string | Buffer} file @param {string} id @returns {Promise<Buffer>} */
export async function photo(file, id) {
  const flat = sharp(file).rotate().flatten({ background: "#ffffff" }).toColourspace("srgb");
  const tone = TONES[id];
  if (tone) {
    const { data, info } = await flat.removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const curve = Uint8Array.from({ length: 256 }, (_, v) => {
      const t = Math.min(1, Math.max(0, (v - tone.from) / (tone.to - tone.from)));
      return Math.round(255 * t ** (1 / tone.gamma));
    });
    for (let i = 0; i < data.length; i++) data[i] = curve[data[i]];
    const { width, height, channels } = info;
    return small(sharp(data, { raw: { width, height, channels } }));
  }
  return small(flat);
}

/** @param {string} file @returns {Promise<Buffer>} the shop picture (1600x2560) for a weak reader. */
export const cover = (file) => small(sharp(file).toColourspace("srgb"));

const small = (picture) =>
  picture
    .resize({ width: WIDEST, height: LONGEST, fit: "inside", withoutEnlargement: true })
    .jpeg(JPEG)
    .toBuffer();

/** Every line at least this clear on the ground of its drawing; from here on the greys stay in order. */
const FAINTEST = 3;
const CLEAR = 6;
/** Hundredths of a millimetre: 36 is one dot when the drawing (120 mm) is 350 dots wide. */
const THINNEST = 38;

/** Lines of a drawing for a small grey screen. Only strokes change, and only the faint and thin ones. */
export function forGrey(svg) {
  return svg.replace(
    /stroke="(#[0-9a-f]{6})" stroke-width="(\d+)"/g,
    (_, color, width) =>
      `stroke="${lifted(color)}" stroke-width="${Math.max(THINNEST, Number(width))}"`,
  );
}

function lifted(color) {
  const now = contrast(color, COLOR.night);
  if (color === COLOR.night || color === COLOR.deep || now >= CLEAR) return color;
  const wanted = FAINTEST + ((now - 1) / (CLEAR - 1)) * (CLEAR - FAINTEST);
  let t = 0;
  while (contrast(mix(color, COLOR.light, t), COLOR.night) < wanted) t += 0.01;
  return mix(color, COLOR.light, t);
}

/** @returns {Promise<Buffer>} PNG 1200x1500 with a small palette: lines stay sharp, the file small. */
export const drawing = (svg) =>
  sharp(Buffer.from(forGrey(svg)), { density: 254 })
    .resize({ width: WIDEST })
    .flatten({ background: COLOR.night })
    .png({ palette: true, colours: 64, dither: 0, compressionLevel: 9 })
    .toBuffer();

/** Contrast 4.5:1 on white and on black, so the sign needs to know nothing about the page. */
export const SIGN_GREY = "#767676";

/** @returns {Promise<Buffer>} transparent PNG, 96x96; lines a little heavier than in print. */
export const signPicture = (svg) =>
  sharp(
    Buffer.from(
      svg
        .replace(/ color="[^"]*"/, "")
        .replaceAll("currentColor", SIGN_GREY)
        .replace(/stroke-width="[\d.]+"/, 'stroke-width="2.2"')
        .replace("<svg ", '<svg width="96" height="96" '),
    ),
  )
    .png({ compressionLevel: 9 })
    .toBuffer();

/** Over 1.3 times as high as wide: at full width it would not fit on a page of 3:4 with its margins. */
export async function isTall(data) {
  const { width, height } = await sharp(data).metadata();
  return height / width > 1.3;
}
