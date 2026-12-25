// The covers for the printer, back, spine and front in one piece with 3 mm bleed:
//   node scripts/books/pdf/build.mjs --print && node scripts/books/cover/jacket.mjs
// The spine is as wide as the pages of the print file ask for (build.py, PAGE_MM); a leaf has two sides,
// so an odd number of pages counts one more. Out: public/books/plates/cover-{short,full}-print.pdf.
// Needs Inkscape, which keeps the size of the sheet to a hundredth of a millimetre.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { setBoxes } from "../pdf/finish.mjs";
import { META } from "../pdf/meta.mjs";
import { dict, PdfFile, textOf } from "../pdf/pdf-file.mjs";

const HERE = fileURLToPath(new URL("./", import.meta.url));
const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const BLEED = (3 / 25.4) * 72;
const run = (cmd, args, env = {}) =>
  execFileSync(cmd, args, { encoding: "utf8", env: { ...process.env, ...env } });

/** Inkscape finds a font by its name only: this tells it where the two files are. */
function fontConfig(dir) {
  const file = join(dir, "fonts.conf");
  writeFileSync(
    file,
    `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${HERE}fonts</dir><cachedir>${dir}/cache</cachedir></fontconfig>`,
  );
  return file;
}

const dir = mkdtempSync(join(tmpdir(), "jacket-"));
const fonts = { FONTCONFIG_FILE: fontConfig(dir) };
for (const key of ["short", "full"]) {
  const inside = join(ROOT, ".books-out", META[key].file.replace(".pdf", "-print.pdf"));
  const printed = Number(/^Pages:\s+(\d+)/m.exec(run("pdfinfo", [inside]))[1]);
  const pages = printed + (printed % 2);
  const svg = join(dir, `${key}.svg`);
  const raw = join(dir, `${key}.pdf`);
  const size = JSON.parse(
    run("python3", ["-B", join(HERE, "build.py"), "jacket", key, String(pages), svg]),
  );
  run(
    "inkscape",
    [svg, "--export-type=pdf", "--export-pdf-version=1.4", `--export-filename=${raw}`],
    fonts,
  );
  const names = run("pdffonts", [raw]).split("\n").slice(2).filter(Boolean);
  if (
    names.length !== 2 ||
    !names.every((l) => / yes yes yes /.test(l) && /InstrumentSerif/.test(l))
  )
    throw new Error(`cover-${key}: not the two fonts of the cover:\n${names.join("\n")}`);
  const file = new PdfFile(readFileSync(raw));
  setBoxes(file, BLEED);
  const { title, edition } = JSON.parse(
    readFileSync(join(ROOT, `src/data/books/${key}.json`), "utf8"),
  );
  file.trailer.set(
    "Info",
    file.add(
      dict({ Title: textOf(`${title}: ${edition}, cover`), Author: textOf(META[key].author) }),
    ),
  );
  writeFileSync(join(ROOT, `public/books/plates/cover-${key}-print.pdf`), file.write("1.4"));
  console.log(
    `cover-${key}-print.pdf: ${printed} pages in print, spine ${size.spine} mm (${size.pages} pages, ${size.stock} paper), sheet ${size.width} x ${size.height} mm`,
  );
}
rmSync(dir, { recursive: true });
