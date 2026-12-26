import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fakeCaches } from "./fakeBrowser";
import {
  confirmPack,
  currentPack,
  filesIn,
  fontSheetsIn,
  latinFontsIn,
  makePack,
  PACK,
  revOf,
  type Wanted,
} from "./pack";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** The caches of a browser, and a site that answers with these texts. */
function device(site: Record<string, string>) {
  const box = fakeCaches();
  const asked: string[] = [];
  vi.stubGlobal("caches", box.caches);
  vi.stubGlobal("navigator", {});
  vi.stubGlobal("fetch", async (url: string) => {
    asked.push(url);
    const text = site[url];
    return text === undefined ? new Response("", { status: 404 }) : new Response(text);
  });
  return { ...box, asked };
}

const SHEET = "https://fonts.googleapis.com/css2?family=Literata";
const FACE = "https://fonts.gstatic.com/s/literata/latin.woff2";
const SITE = {
  "/ksiazki": `<link href="/assets/reader-1.css"><link href="${SHEET}"><script src="/assets/index-1.js">`,
  "/assets/reader-1.css": 'a{background:url("/books/plates/signs/think.svg")}',
  "/assets/index-1.js": "code",
  "/books/plates/signs/think.svg": "<svg>",
  "/books/web/cover-short.webp": "picture",
  [SHEET]: `/* latin */ @font-face{src:url(${FACE})}`,
  [FACE]: "face",
};
const WANTED: Wanted = {
  rev: "two",
  made: "pl",
  pages: ["/ksiazki"],
  files: ["/books/web/cover-short.webp"],
  ready: { "/ksiazki/-/short.json": "{}" },
};

describe("a set of both books", () => {
  it("holds all that the pages, their styles and the typefaces name, and takes the old one's place", async () => {
    const { names, inside, put } = device(SITE);
    put(`${PACK}one`, "/ksiazki/-/pack.json", '{"rev":"one","at":1}');
    const shares: number[] = [];
    const pack = await makePack(WANTED, (s) => shares.push(s), 5);
    expect(names()).toEqual([`${PACK}two`]);
    expect(inside(`${PACK}two`).sort()).toEqual(
      [
        ...Object.keys(SITE),
        ...["short", "pack"].map((n) => `/ksiazki/-/${n}.json`),
        "/ksiazki/-/began",
      ].sort(),
    );
    expect(pack).toMatchObject({ rev: "two", at: 5, fonts: true });
    expect(pack.bytes).toBe(Object.values(SITE).join("").length + 2);
    expect(await currentPack()).toEqual(pack);
    expect(shares).toEqual([...shares].sort((a, b) => a - b));
    expect(shares.at(-1)).toBe(1);
  });
  it("leaves the old one alone when something does not come, and goes on from there", async () => {
    const { names, put, asked } = device({ ...SITE, "/books/web/cover-short.webp": undefined! });
    put(`${PACK}one`, "/ksiazki/-/pack.json", '{"rev":"one","at":1}');
    await expect(makePack(WANTED, () => {}, 5)).rejects.toMatchObject({ why: "net" });
    expect(await currentPack()).toEqual({ rev: "one", at: 1 });
    asked.length = 0;
    vi.stubGlobal("fetch", async (url: string) => {
      asked.push(url);
      return new Response(SITE[url as keyof typeof SITE]);
    });
    await makePack(WANTED, () => {}, 6);
    expect(asked).not.toContain("/ksiazki");
    expect(asked).toContain("/books/web/cover-short.webp");
    expect(names()).toEqual([`${PACK}two`]);
  });
  it("asks again for a file when the net changes on the way", async () => {
    device(SITE);
    const times = new Map<string, number>();
    vi.stubGlobal("fetch", async (url: string) => {
      times.set(url, (times.get(url) ?? 0) + 1);
      if (url === "/ksiazki" && times.get(url)! < 3) throw new TypeError("Failed to fetch");
      return new Response(SITE[url as keyof typeof SITE]);
    });
    await expect(makePack(WANTED, () => {}, 5)).resolves.toMatchObject({ rev: "two" });
    expect(times.get("/ksiazki")).toBe(3);
  });
  it("tells of no more progress once it has told of the failure", async () => {
    device(SITE);
    const slow = Array.from({ length: 9 }, (_, i) => `/books/web/${i}.webp`);
    vi.stubGlobal("fetch", async (url: string) => {
      if (url === slow[0]) throw new TypeError("Failed to fetch");
      if (slow.includes(url)) await new Promise((r) => setTimeout(r, 20));
      return new Response(SITE[url as keyof typeof SITE] ?? "x");
    });
    const told: number[] = [];
    const files = [...slow, "/books/web/cover-short.webp"];
    await expect(makePack({ ...WANTED, files }, (s) => told.push(s), 5)).rejects.toThrow();
    const then = told.length;
    await new Promise((r) => setTimeout(r, 60));
    expect(told).toHaveLength(then);
  });
  it("tells a full device from a lost net", async () => {
    const { state } = device(SITE);
    state.full = true;
    await expect(makePack(WANTED, () => {}, 5)).rejects.toMatchObject({ why: "room" });
  });
  it("is whole without the typefaces, and says so", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    device({ ...SITE, [SHEET]: undefined! });
    expect(await makePack(WANTED, () => {}, 5)).toMatchObject({ fonts: false });
  });
});

describe("the version and the day of a set", () => {
  it("another picture, text or code is another version", async () => {
    const one = await revOf("pl index-1", "pictures-1", "text");
    expect(await revOf("pl index-1", "pictures-1", "text")).toBe(one);
    expect(await revOf("pl index-1", "pictures-2", "text")).not.toBe(one);
  });
  it("a set that was taken away meanwhile is not called to life by its date alone", async () => {
    const { names, caches } = device(SITE);
    const pack = await makePack(WANTED, () => {}, 5);
    expect(await confirmPack(pack, 9)).toMatchObject({ rev: "two", at: 9 });
    await caches.delete(`${PACK}two`);
    expect(await confirmPack(pack, 10)).toBeNull();
    expect(names()).toEqual([]);
  });
});

describe("what a text names", () => {
  it("files of ours, in pages and styles", () => {
    expect(
      filesIn(`src="/assets/a-1.js" url(/books/web/x.webp) '/books/plates/signs/a.svg'`),
    ).toEqual(["/assets/a-1.js", "/books/web/x.webp", "/books/plates/signs/a.svg"]);
    expect(filesIn('href="/kontakt" src="https://x.test/assets/a.js"')).toEqual([]);
  });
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
  const sw = readFileSync(new URL("../../../public/ksiazki-sw.js", import.meta.url), "utf8");
  expect(sw).toContain(`const PACK = "${PACK}";`);
  expect(sw).toContain('const PACK_META = "/ksiazki/-/pack.json";');
});
