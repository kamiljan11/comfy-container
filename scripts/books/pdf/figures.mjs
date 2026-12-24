// The pictures inside the text (paintings, photographs), made ready for the page.
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const HERE = new URL(import.meta.url).pathname;
const FIGURES = new URL("../../../public/books/figures/", import.meta.url).pathname;
/** 109 x 132 mm, the largest a picture is set, at 300 dots per inch. Nothing is enlarged. */
const LARGEST = { width: 1290, height: 1560, fit: "inside", withoutEnlargement: true };

function blocksOf(book) {
  const all = [...book.front, ...book.chapters.flatMap((c) => c.blocks), ...book.back];
  return all.flatMap((b) => (b.kind === "practice" ? [b, ...b.blocks] : [b]));
}

export async function figureFiles(book, out) {
  const cache = join(out, "figures");
  mkdirSync(cache, { recursive: true });
  const have = existsSync(FIGURES) ? readdirSync(FIGURES) : [];
  const result = {};
  const wanted = blocksOf(book)
    .filter((b) => b.kind === "figure")
    .map((b) => b.id);
  const ofParts = book.parts.flatMap((p) => (p.picture ? [p.picture.id] : []));
  for (const id of [...wanted, ...ofParts]) {
    const file = have.find((f) => f.replace(/\.\w+$/, "") === id);
    if (!file) continue;
    const from = join(FIGURES, file);
    const to = join(cache, `${id}.jpg`);
    if (
      !existsSync(to) ||
      statSync(to).mtimeMs < Math.max(statSync(from).mtimeMs, statSync(HERE).mtimeMs)
    ) {
      await sharp(from)
        .flatten({ background: "#fbf8f1" })
        .resize(LARGEST)
        .jpeg({ quality: 76, mozjpeg: true })
        .toFile(to);
    }
    const { width, height } = await sharp(to).metadata();
    result[id] = { src: pathToFileURL(to).href, w: width, h: height };
  }
  return result;
}
