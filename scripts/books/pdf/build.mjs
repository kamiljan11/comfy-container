// Sets the books as PDF: node scripts/books/pdf/build.mjs [sample|short|full ...] [--white|--print]
// Input: src/data/books/<book>.json and plates.json, public/books/plates, tokens.css.
// Output: .books-out/<file>.pdf, <book>.pages.json (page map for links), <book>.report.json.
// --print: the same pages for a printer, 3 mm larger on every side (bleed), without the cover,
// as <file>-print.pdf, and the front alone as <file>-print-cover.pdf. The whole cover with spine and
// back is made after that by scripts/books/cover/jacket.mjs.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, parse } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { META } from "./meta.mjs";
import { figureFiles } from "./figures.mjs";
import { finish } from "./finish.mjs";
import { judge } from "./judge.mjs";
import { pictureSources } from "../../../src/lib/books/model.ts";
import { exercises, headings } from "../../../src/lib/books/matter.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../..");
const OUT = join(ROOT, ".books-out");
const DATA = join(ROOT, "src/data/books");
const COVER = join(HERE, "../cover");
const HYPHENS = "/usr/share/hyphen/hyph_en_US.dic";
// Asked by an old browser, Google Fonts sends one file per cut. Chrome embeds those as real
// fonts; the variable files would end up as Type 3 drawings.
const FONTS =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700" +
  "&family=Literata:ital,opsz,wght@0,10,400;0,10,500;0,10,600;1,10,400;1,10,600";
const OLD_BROWSER =
  "Mozilla/5.0 (Windows NT 6.1; WOW64) AppleWebKit/534.57 (KHTML, like Gecko) Version/5.1.7 Safari/534.57.2";

/** The two cuts of the cover, inside the page: a file beside it would not be let in. */
const COVER_FACES = ["Regular", "Italic"]
  .map((cut) => {
    const file = readFileSync(join(COVER, `fonts/InstrumentSerif-${cut}.ttf`)).toString("base64");
    const style = cut === "Italic" ? "italic" : "normal";
    return `@font-face{font-family:"Instrument Serif";font-style:${style};src:url(data:font/ttf;base64,${file})}`;
  })
  .join("");
const FACES = 13;

/** 3 mm of bleed on every side, in points; Chrome makes the sheet whole points. */
const BLEED = 8.504;
const SHEET = { screen: "420pt 595.276pt", print: "437pt 612pt" };

const readJson = (path, fallback) =>
  existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : fallback;

function plateData(book, meta) {
  const words = readJson(join(DATA, "plates.json"), {});
  const ids = new Set([
    meta.cover,
    "part-1",
    "part-2",
    ...book.chapters.map((c) => c.plate).filter(Boolean),
  ]);
  const plates = {};
  for (const id of ids) {
    // One opener for every chapter: where a drawing was made small for a list under it, its
    // twin on the stage of an open plate is taken (PLANSZE.md); the lists stand on a page of their own.
    const files = [`${id}-open.svg`, `${id}.svg`].map((f) => join(ROOT, "public/books/plates", f));
    const svg = files.find((f) => existsSync(f));
    // The words of the old slides belong to the short book; the full book has the title alone.
    // Which of them an opener shows is a rule of the model (src/lib/books/plate-rule.ts).
    const shown = book.key === "short" ? (words[id]?.blocks ?? []) : [];
    // Where a plate has both forms, the one that is not the opener can stand as a quiet page.
    const rest = files.every((f) => existsSync(f)) ? pathToFileURL(files[1]).href : null;
    plates[id] = { url: svg ? pathToFileURL(svg).href : null, rest, words: shown };
  }
  return { plates };
}

/** Contents, exercises and credits as every form of the book has them (src/lib/books/matter.ts). */
const matterOf = (book) => ({
  front: headings(book, "front"),
  chapters: Object.fromEntries(book.chapters.map((c) => [c.id, headings(book, c)])),
  exercises: exercises(book),
  credits: pictureSources(book),
});

function drawings(folder) {
  const dir = join(ROOT, "public/books/plates", folder);
  const files = readdirSync(dir).filter((f) => f.endsWith(".svg"));
  return Object.fromEntries(files.map((f) => [parse(f).name, readFileSync(join(dir, f), "utf8")]));
}

/** The disclaimer has its page beside the imprint; it is not printed twice. */
function takeDisclaimer(book) {
  const from = book.back.findIndex((b) => b.kind === "p" && /^DISCLAIMER/i.test(b.text));
  return from < 0 ? [] : book.back.splice(from).map((b) => b.text);
}

async function setBook(browser, key, { white, print }) {
  const book = readJson(join(DATA, `${key}.json`));
  if (!book) throw new Error(`No src/data/books/${key}.json yet`);
  const meta = { ...META[book.key], disclaimer: takeDisclaimer(book) };
  const other = book.key === "short" ? "full" : "short";
  const mode = print ? "print" : "screen";
  const drawn = plateData(book, meta);
  const data = {
    book,
    meta,
    mode,
    plates: drawn.plates,
    matter: matterOf(book),
    signs: drawings("signs"),
    ornaments: drawings("ornaments"),
    figures: await figureFiles(book, OUT),
    letters: readJson(join(COVER, "letters.json"))[book.key],
    otherPages: readJson(join(OUT, `${other}.pages.json`), {}),
    watch: process.env.BOOK_ROWS,
  };
  const page = await browser.newPage();
  await page.route("https://fonts.googleapis.com/**", async (route) => {
    const answer = await route.fetch({ headers: { "user-agent": OLD_BROWSER } });
    await route.fulfill({ response: answer });
  });
  const css = ["../tokens.css", "book.css"]
    .map((f) => readFileSync(join(HERE, f), "utf8"))
    .join("\n");
  const shell = join(OUT, `${key}.html`);
  writeFileSync(
    shell,
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${book.title}</title>` +
      `<meta name="author" content="${meta.author}"><link rel="stylesheet" href="${FONTS.replace(/&/g, "&amp;")}">` +
      `<style>${COVER_FACES}${css}${white ? ":root{--paper:#fff}" : ""}@page{size:${SHEET[mode]}}</style></head>` +
      `<body class="${mode}"><main></main></body></html>`,
  );
  await page.goto(pathToFileURL(shell).href, { waitUntil: "networkidle" });
  await page.emulateMedia({ media: "print" });
  const loaded = await page.evaluate(async () => {
    const all = [...document.fonts];
    await Promise.all(all.map((f) => f.load()));
    return all.filter((f) => f.status === "loaded").length;
  });
  if (loaded < FACES)
    throw new Error(
      `Only ${loaded} of ${FACES} font files loaded; without them the pages are wrong`,
    );
  for (const f of ["typeset.js", "compose.js", "pages.js"])
    await page.addScriptTag({ path: join(HERE, f) });
  const result = await page.evaluate(
    ([dic, input]) => {
      window.Typeset.loadPatterns(dic);
      window.Typeset.useSigns(input.signs);
      window.Compose.useOrnaments(input.ornaments);
      return window.BookPages.build(input);
    },
    [readFileSync(HYPHENS, "utf8"), data],
  );
  await page.evaluate(() =>
    Promise.all([...document.images].map((i) => i.decode().catch(() => null))),
  );
  const pdf = (pageRanges) =>
    page.pdf({
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
      outline: true,
      pageRanges,
    });
  if (result.watched)
    writeFileSync(
      join(OUT, `${key}.rows.json`),
      JSON.stringify(result.watched, null, 0).replace(/\},/g, "},\n"),
    );
  const name = key === book.key ? meta.file : `${key}.pdf`;
  const info = { title: `${book.title}: ${book.edition}`, author: meta.author };
  const count = result.pages.length;
  let file;
  if (print) {
    // Sheet 1 is the cover, a file of its own; the book begins with sheet 2.
    file = join(OUT, name.replace(".pdf", "-print.pdf"));
    writeFileSync(
      file,
      finish(await pdf(`2-${count + 1}`), { ...info, pages: count, bleed: BLEED }),
    );
    const cover = join(OUT, name.replace(".pdf", "-print-cover.pdf"));
    writeFileSync(cover, finish(await pdf("1"), { ...info, pages: 1, bleed: BLEED }));
  } else {
    file = join(OUT, white ? name.replace(".pdf", "-white-paper.pdf") : name);
    writeFileSync(file, finish(await pdf(""), { ...info, pages: count }));
  }
  await page.close();
  console.log(`${key}${print ? " (print)" : ""}: ${count} pages -> ${file}`);
  if (print || white) return result.starts;

  writeFileSync(join(OUT, `${key}.pages.json`), JSON.stringify(result.starts, null, 1));
  const report = judge(result);
  writeFileSync(
    join(OUT, `${key}.report.json`),
    JSON.stringify(
      {
        ...report,
        where: result.where,
        named: result.named,
        pages: result.pages.map(({ lines, ...p }) => ({ ...p, lines: lines?.length })),
      },
      null,
      1,
    ),
  );
  console.log(report.text);
  return result.starts;
}

const args = process.argv.slice(2);
const white = args.includes("--white");
const print = args.includes("--print");
const wanted = args.filter((a) => !a.startsWith("--"));
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const key of wanted.length ? wanted : ["full", "short", "full"])
    await setBook(browser, key, { white, print });
} finally {
  await browser.close();
}
