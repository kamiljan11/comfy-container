/* One mark for all pictures the reader keeps for reading without the net. They have the same names in every release,
 * so a device that holds both books (src/lib/reader/pack.ts) learns only from this that one of them has changed.
 *
 *   node scripts/books/picture-mark.mjs        writes src/lib/reader/pictures.json
 *
 * Run it after every change of a picture; src/lib/reader/pictures.test.ts fails until then. */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const PUBLIC = new URL("../../public/", import.meta.url);
const KEPT = [
  ["books/web", /./],
  ["books/plates", /-phone\.svg$/],
  ["books/plates/signs", /./],
  ["books/plates/ornaments", /./],
  ["ksiazki-icons", /\.png$/],
  [".", /^(signature\.webp|favicon\.svg)$/],
];

export function pictureMark() {
  const sum = createHash("sha256");
  for (const [folder, names] of KEPT)
    for (const f of readdirSync(new URL(`${folder}/`, PUBLIC), { withFileTypes: true })
      .filter((e) => e.isFile() && names.test(e.name))
      .map((e) => `${folder}/${e.name}`)
      .sort())
      sum.update(`${f}\n`).update(readFileSync(new URL(f, PUBLIC)));
  return sum.digest("hex").slice(0, 16);
}

if (import.meta.url === `file://${process.argv[1]}`)
  writeFileSync(
    new URL("../../src/lib/reader/pictures.json", import.meta.url),
    `${JSON.stringify({ mark: pictureMark() }, null, 2)}\n`,
  );
