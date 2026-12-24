// Sets the books as PDF: node scripts/books/pdf/build.mjs [sample|short|full ...] [--white]
// Input: src/data/books/<book>.json and plates.json, public/books/plates, tokens.css.
// Output: .books-out/<file>.pdf, <book>.pages.json (page map for links), <book>.report.json.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, parse } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { META } from "./meta.mjs";
import { figureFiles } from "./figures.mjs";
import { finish } from "./finish.mjs";
import { judge } from "./judge.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "../../..");
const OUT = join(ROOT, ".books-out");
const DATA = join(ROOT, "src/data/books");
const HYPHENS = "/usr/share/hyphen/hyph_en_US.dic";
// Asked by an old browser, Google Fonts sends one file per cut. Chrome embeds those as real
// fonts; the variable files would end up as Type 3 drawings.
const FONTS =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700" +
  "&family=Literata:ital,opsz,wght@0,10,400;0,10,600;1,10,400;1,10,600";
const OLD_BROWSER =
  "Mozilla/5.0 (Windows NT 6.1; WOW64) AppleWebKit/534.57 (KHTML, like Gecko) Version/5.1.7 Safari/534.57.2";

/** Drawings that end higher, because the short book sets a list under the title (PLANSZE.md). */
const LIST_PLATES =
  "path activation mindset best formal micro reflection lifestyle sensitivity".split(" ");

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
    const svg = join(ROOT, "public/books/plates", `${id}.svg`);
    const own = words[id] ?? {};
    plates[id] = {
      url: existsSync(svg) ? pathToFileURL(svg).href : null,
      // The words of the old slides belong to the short book; the full book has the title alone.
      words: book.key === "short" ? (own.blocks ?? []) : [],
      kind: LIST_PLATES.includes(id) ? "list" : "open",
    };
  }
  return plates;
}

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

async function setBook(browser, key, white) {
  const book = readJson(join(DATA, `${key}.json`));
  if (!book) throw new Error(`No src/data/books/${key}.json yet`);
  const meta = { ...META[book.key], disclaimer: takeDisclaimer(book) };
  const other = book.key === "short" ? "full" : "short";
  const data = {
    book,
    meta,
    plates: plateData(book, meta),
    signs: drawings("signs"),
    ornaments: drawings("ornaments"),
    figures: await figureFiles(book, OUT, Object.values(meta.partPictures ?? {})),
    otherPages: readJson(join(OUT, `${other}.pages.json`), {}),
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
      `<style>${css}${white ? ":root{--paper:#fff}" : ""}</style></head><body><main></main></body></html>`,
  );
  await page.goto(pathToFileURL(shell).href, { waitUntil: "networkidle" });
  await page.emulateMedia({ media: "print" });
  const loaded = await page.evaluate(async () => {
    const all = [...document.fonts];
    await Promise.all(all.map((f) => f.load()));
    return all.filter((f) => f.status === "loaded").length;
  });
  if (loaded < 10)
    throw new Error(`Only ${loaded} of 10 font files loaded; without them the pages are wrong`);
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
  const raw = await page.pdf({
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
    outline: true,
  });
  await page.close();

  const name = key === book.key ? meta.file : `${key}.pdf`;
  const file = join(OUT, white ? name.replace(".pdf", "-white-paper.pdf") : name);
  writeFileSync(
    file,
    finish(raw, {
      title: `${book.title}: ${book.edition}`,
      author: meta.author,
      pages: result.pages.length,
    }),
  );
  writeFileSync(join(OUT, `${key}.pages.json`), JSON.stringify(result.starts, null, 1));
  const report = judge(result);
  writeFileSync(
    join(OUT, `${key}.report.json`),
    JSON.stringify(
      { ...report, pages: result.pages.map(({ lines, ...p }) => ({ ...p, lines: lines?.length })) },
      null,
      1,
    ),
  );
  console.log(`${key}: ${result.pages.length} pages -> ${file}`);
  console.log(report.text);
  return result.starts;
}

const args = process.argv.slice(2);
const white = args.includes("--white");
const wanted = args.filter((a) => !a.startsWith("--"));
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const key of wanted.length ? wanted : ["full", "short", "full"])
    await setBook(browser, key, white);
} finally {
  await browser.close();
}
