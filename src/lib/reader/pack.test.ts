import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { codeOf, pagesIn, picturesIn } from "../../../scripts/books/offline-list";
import full from "../../data/books/full.json";
import short from "../../data/books/short.json";
import type { Book } from "../books/model";
import { FIGURE_SIZES, figureSrc } from "./figures";
import { fontSheetsIn, latinFontsIn, SET, SET_CACHE } from "./pack";
import { plateSrc, readerPages } from "./pages";

// The saving itself is tested with the worker and the tabs: src/components/books/app/usePack.test.ts.
describe("the list the build writes", () => {
  const all = [short, full].map((b) => readerPages(b as Book));
  it("has every page of both books, and the shelf", () => {
    const wanted = [
      "/ksiazki",
      ...["short", "full"].flatMap((key, i) => [
        `/ksiazki/${key}`,
        ...all[i].map((p) => `/ksiazki/${key}/${p.id}`),
      ]),
    ];
    expect(pagesIn(".")).toEqual(wanted);
  });
  it("has every picture a page shows", () => {
    const files = picturesIn("public").map((f) => `/${f}`);
    for (const id of Object.keys(FIGURE_SIZES)) expect(files).toContain(figureSrc(id));
    const plates = all.flat().flatMap((p) => (p.plate ? [plateSrc(p.plate.id)] : []));
    for (const plate of plates) expect(files).toContain(plate);
    const css = readFileSync("src/components/books/reader.css", "utf8");
    for (const [, url] of css.matchAll(/url\("?(\/books\/[^")]+)/g)) expect(files).toContain(url);
  });
  it("has the code of the books, also what loads later, and not that of other pages", () => {
    const chunk = (more: object) => ({ type: "chunk", ...more });
    const bundle = {
      "assets/index.js": chunk({
        isEntry: true,
        imports: ["assets/shared.js"],
        dynamicImports: ["assets/book.js", "assets/three.js"],
        viteMetadata: { importedCss: new Set(), importedAssets: new Set(["assets/site.css"]) },
      }),
      "assets/shared.js": chunk({}),
      "assets/book.js": chunk({
        moduleIds: ["/x/src/routes/ksiazki_.$book.index.tsx"],
        imports: ["assets/index.js"],
        dynamicImports: ["assets/notes.js"],
      }),
      "assets/notes.js": chunk({ moduleIds: ["/x/src/components/books/tools/NotesPanel.tsx"] }),
      "assets/three.js": chunk({ moduleIds: ["/x/node_modules/three/three.js"] }),
    };
    expect(codeOf(bundle)).toEqual({
      entry: "assets/index.js",
      code: ["book.js", "index.js", "notes.js", "shared.js", "site.css"].map((f) => `assets/${f}`),
    });
  });
});

describe("what a text names", () => {
  it("stylesheets of Google, not its address alone", () => {
    const html =
      '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=A&amp;display=swap">';
    expect(fontSheetsIn(html)).toEqual(["https://fonts.googleapis.com/css2?family=A&display=swap"]);
  });
  it("of the typefaces only Latin letters, or all when they are not named", () => {
    const face = (name: string) =>
      `/* ${name} */\n@font-face { src: url(https://g.test/${name}); }`;
    expect(latinFontsIn(["cyrillic", "latin-ext", "latin"].map(face).join("\n"))).toEqual([
      "https://g.test/latin-ext",
      "https://g.test/latin",
    ]);
    expect(latinFontsIn("@font-face{src:url(https://g.test/x)}")).toEqual(["https://g.test/x"]);
  });
});

it("the service worker knows the set by the same names", () => {
  const sw = readFileSync("public/ksiazki-sw.js", "utf8");
  expect(sw).toContain(`const SET_CACHE = "${SET_CACHE}";`);
  expect(sw).toContain(`const SET = "${SET}";`);
});
