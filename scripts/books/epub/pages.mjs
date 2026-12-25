// Lays every file of an EPUB out as pages, the way an e-reader does (columns of one page), at the
// letter sizes people really use, and finds what a reader takes for a broken book:
//   node scripts/books/epub/pages.mjs [--shots dir] [--only opening,part-1] public/books/*.epub
// Exit 1 when a chapter line stands alone, a picture lost its caption, a heading is cut by the end of
// the page or parted from its text, or a page inside a chapter is nearly empty. A page of which a
// quarter or more is filled is only named: a text ends there and the next page has its picture.
// The pages are Chromium's; a Kindle or a Kobo breaks in its own way.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

/** Width, height and size of the letters in percent. 536x724 is a 6-inch screen of 1072x1448. */
const SETTINGS = [
  [600, 800, 100],
  [600, 800, 130],
  [600, 800, 150],
  [536, 724, 120],
  // an engine that does not know "vh": only the size of the pictures is judged, breaks are its own matter
  [600, 800, 100, "old engine"],
];
const TOP = 30;
const SIDE = 0.06;
/** How far down a page must be filled when the chapter goes on: below the first it looks empty. */
const NEARLY_EMPTY = 0.25;
const SHORT = 0.41;
const NAMES = {
  alone: "chapter line alone",
  captions: "caption cut off",
  cut: "heading cut",
  left: "heading left behind",
  large: "picture larger than the page",
  empty: "nearly empty",
  short: "short page (no fault)",
};

const args = process.argv.slice(2);
const option = (name) => {
  const at = args.indexOf(name);
  return at < 0 ? undefined : args.splice(at, 2)[1];
};
const shots = option("--shots");
const only = option("--only")?.split(",");

const pageCss = (w, h, scale, cover) => `
  html { overflow: hidden; font-size: ${scale}% !important; background: #fff; color: #000 }
  body { font-family: Georgia, serif !important; box-sizing: border-box; margin: 0 !important;
    width: ${w}px; height: ${h}px; column-fill: auto; ${
      cover
        ? `padding: 0 !important; column-width: ${w}px; column-gap: 0`
        : `padding: ${TOP}px ${w * SIDE}px !important; column-width: ${w * (1 - 2 * SIDE)}px;
           column-gap: ${w * 2 * SIDE}px`
    } }`;

/** Runs in the page: where each line and picture landed. */
function measure() {
  const width = innerWidth;
  const pageOf = (rect) => Math.floor((rect.left + 1) / width);
  const rects = (e) => [...e.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
  const all = [...document.querySelectorAll("p, h1, h2, h3, li, img, figcaption")].filter(
    (e) => rects(e).length,
  );
  const first = (e) => pageOf(rects(e)[0]);
  const last = (e) => pageOf(rects(e).at(-1));
  const fill = Array(Math.max(...all.map(last)) + 1).fill(0);
  for (const e of all)
    for (const r of rects(e)) fill[pageOf(r)] = Math.max(fill[pageOf(r)], r.bottom);
  const name = (e) =>
    (e.getAttribute("src") ?? e.textContent).split("/").at(-1).trim().slice(0, 40);
  const number = document.querySelector(".number");
  const title = document.querySelector("h1");
  const { height, paddingTop } = getComputedStyle(document.body);
  const room = parseFloat(height) - 2 * parseFloat(paddingTop);
  const heads = all.filter((e) => /^h[1-3]$/i.test(e.tagName));
  return {
    fill,
    alone: Boolean(number && title && last(number) !== first(title)),
    captions: [...document.querySelectorAll("figure")].flatMap((f) => {
      const [img, under] = [f.querySelector("img"), f.querySelector("figcaption")];
      return img && under && first(img) !== last(under) ? [name(img)] : [];
    }),
    large: [...document.images]
      .filter((i) => i.height > room + 1 || i.width > width || rects(i).length !== 1)
      .map(name),
    cut: heads.filter((h) => first(h) !== last(h)).map(name),
    left: heads.flatMap((h) => {
      const next = all.slice(all.indexOf(h) + 1).find((e) => !h.contains(e));
      return next && last(h) !== first(next) ? [name(h)] : [];
    }),
  };
}

const browser = await chromium.launch();
let faults = 0;
try {
  for (const file of args) {
    const dir = mkdtempSync(join(tmpdir(), "epub-pages-"));
    try {
      execFileSync("unzip", ["-q", file, "-d", dir]);
      const root = join(dir, "EPUB");
      const opf = readFileSync(join(root, "package.opf"), "utf8");
      const href = Object.fromEntries(
        [...opf.matchAll(/<item id="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]),
      );
      const spine = [...opf.matchAll(/<itemref idref="([^"]+)"/g)]
        .map((m) => href[m[1]])
        .filter((f) => !only || only.includes(basename(f, ".xhtml")));
      for (const [w, h, scale, old] of SETTINGS) {
        if (old) {
          const css = readFileSync(join(root, "style.css"), "utf8");
          writeFileSync(join(root, "style.css"), css.replace(/[^;{}]*:\s*[\d.]+vh;/g, ""));
        }
        const page = await browser.newPage({ viewport: { width: w, height: h } });
        const found = Object.fromEntries(Object.keys(NAMES).map((k) => [k, []]));
        let pages = 0;
        for (const f of spine) {
          const id = basename(f, ".xhtml");
          await page.goto(pathToFileURL(join(root, f)).href, { waitUntil: "load" });
          await page.addStyleTag({ content: pageCss(w, h, scale, id === "cover") });
          await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
          const r = await page.evaluate(measure);
          pages += r.fill.length;
          found.large.push(...r.large.map((what) => `${id}: ${what}`));
          if (old) continue;
          if (r.alone) found.alone.push(id);
          for (const kind of ["captions", "cut", "left"])
            found[kind].push(...r[kind].map((what) => `${id}: ${what}`));
          r.fill.forEach((bottom, i) => {
            if (i < r.fill.length - 1 && bottom < h * SHORT)
              found[bottom < h * NEARLY_EMPTY ? "empty" : "short"].push(
                `${id} p${i + 1} (${Math.round((100 * bottom) / h)}%)`,
              );
          });
          if (!shots) continue;
          const out = join(shots, `${basename(file, ".epub")}-${w}-${scale}`);
          mkdirSync(out, { recursive: true });
          for (let i = 0; i < r.fill.length; i++) {
            await page.evaluate(
              (x) => (document.body.style.transform = `translateX(${-x}px)`),
              i * w,
            );
            await page.screenshot({
              path: join(out, `${id}.${String(i + 1).padStart(2, "0")}.png`),
            });
          }
        }
        await page.close();
        console.log(
          `${basename(file)} ${w}x${h} ${scale} %${old ? `, ${old}` : ""}: ${pages} pages`,
        );
        for (const [kind, list] of Object.entries(found)) {
          if (old && kind !== "large") continue;
          if (kind !== "short") faults += list.length;
          console.log(
            `  ${NAMES[kind]}: ${list.length}${list.length ? `  ${list.join(" | ")}` : ""}`,
          );
        }
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
} finally {
  await browser.close();
}
process.exit(faults ? 1 : 0);
