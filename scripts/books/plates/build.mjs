// Draws every plate: node scripts/books/plates/build.mjs [id ...]
// Files: <id>.svg (A5 with bleed), <id>-phone.svg (4:5) and, for the list plates, <id>-open.svg
// (A5 with bleed, the drawing as large and as high as on an open plate).
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Sheet } from "./ink.mjs";
import * as drawings from "./drawings.mjs";

const OUT = fileURLToPath(new URL("../../../public/books/plates/", import.meta.url));

// Page: A5 148 x 210 with 3 mm bleed; the free areas are agreed with the typesetter (SKLAD.md).
const PAGE = { W: 154, H: 216, cx: 77 };
const STAGES = {
  open: { ...PAGE, cy: 68, R: 49, floor: 124 },
  list: { ...PAGE, cy: 47, R: 35, floor: 88 },
  part: { ...PAGE, cy: 50, R: 42, floor: 95 },
  phone: { W: 120, H: 150, cx: 60, cy: 75, R: 49, floor: 150 },
};

const PLATES = [
  ["preface", "open"],
  ["part-1", "part", "partOne"],
  ["suffering", "open"],
  ["spirituality", "open"],
  ["consciousness", "open"],
  ["evolution", "open"],
  ["levels", "open"],
  ["peak", "open"],
  ["central", "open"],
  ["happiness", "open"],
  ["practical", "open"],
  ["part-2", "part", "partTwo"],
  ["path", "list"],
  ["activation", "list"],
  ["mindset", "list"],
  ["best", "list"],
  ["formal", "list"],
  ["micro", "list"],
  ["reflection", "list"],
  ["lifestyle", "list"],
  ["sensitivity", "list"],
  ["exchange", "open"],
];

mkdirSync(OUT, { recursive: true });
const wanted = process.argv.slice(2);
for (const [id, kind, drawing = id] of PLATES) {
  if (wanted.length && !wanted.includes(id)) continue;
  // On a phone the same drawing is smaller, so its lines are a little stronger.
  const versions = [
    [STAGES[kind], "", 1],
    [STAGES.phone, "-phone", 1.45],
  ];
  // The full book sets no lists on a plate, so its openers of part two get the large stage of part one.
  if (kind === "list") versions.push([STAGES.open, "-open", 1]);
  for (const [stage, suffix, weight] of versions) {
    const sheet = new Sheet(stage.W, stage.H, weight);
    drawings[drawing](sheet, stage);
    const svg = sheet.svg();
    writeFileSync(`${OUT}${id}${suffix}.svg`, svg);
    if (svg.length > 60000) console.error(`${id}${suffix}: ${svg.length} bytes, over 60 KB`);
  }
}
