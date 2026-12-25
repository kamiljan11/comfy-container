// Web copies of the covers and of the pictures in public/books/figures/ for the phone reader:
//   node scripts/books/reader-figures.mjs
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join, parse } from "node:path";
import sharp from "sharp";

const BOOKS = new URL("../../public/books/", import.meta.url).pathname;
const FROM = join(BOOKS, "figures");
const TO = join(BOOKS, "web");
const SIZES = new URL("../../src/lib/reader/figures.json", import.meta.url).pathname;
/** Two and a half times the text column of a phone. */
const WIDEST = 960;
const COVER = 640;

mkdirSync(TO, { recursive: true });
const sizes = {};
const pictures = existsSync(FROM) ? readdirSync(FROM).map((f) => [join(FROM, f), WIDEST]) : [];
const covers = ["cover-short.jpg", "cover-full.jpg"].map((f) => [join(BOOKS, f), COVER]);
for (const [file, widest] of [...covers, ...pictures.sort()]) {
  if (!/\.(jpe?g|png|webp)$/i.test(file)) continue;
  const id = parse(file).name;
  const { width, height } = await sharp(file)
    .rotate()
    .resize({ width: widest, withoutEnlargement: true })
    .webp({ quality: 74 })
    .toFile(join(TO, `${id}.webp`));
  sizes[id] = [width, height];
}
writeFileSync(SIZES, JSON.stringify(sizes, null, 2) + "\n");
console.log(`${Object.keys(sizes).length} pictures`);
