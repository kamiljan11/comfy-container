import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  currentPack,
  filesIn,
  fontSheetsIn,
  latinFontsIn,
  makePack,
  PACK,
  type Wanted,
} from "./pack";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** The caches of a browser, and a site that answers with these texts. */
function device(site: Record<string, string>) {
  const all = new Map<string, Map<string, Response>>();
  const state = { full: false, asked: [] as string[] };
  const open = async (name: string) => {
    const files = all.get(name) ?? new Map<string, Response>();
    all.set(name, files);
    return {
      match: async (url: string) => files.get(url)?.clone(),
      put: async (url: string, r: Response) => {
        if (state.full) throw new DOMException("full", "QuotaExceededError");
        files.set(url, r);
      },
    };
  };
  vi.stubGlobal("caches", {
    open,
    keys: async () => [...all.keys()],
    delete: async (name: string) => all.delete(name),
    match: async (url: string) =>
      [...all.values()]
        .find((f) => f.has(url))
        ?.get(url)
        ?.clone(),
  });
  vi.stubGlobal("fetch", async (url: string) => {
    state.asked.push(url);
    const text = site[url];
    return text === undefined ? new Response("", { status: 404 }) : new Response(text);
  });
  return { all, state };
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
    const { all } = device(SITE);
    all.set(`${PACK}one`, new Map());
    const shares: number[] = [];
    const pack = await makePack(WANTED, (s) => shares.push(s), 5);
    expect([...all.keys()]).toEqual([`${PACK}two`]);
    expect([...all.get(`${PACK}two`)!.keys()].sort()).toEqual(
      [...Object.keys(SITE), "/ksiazki/-/short.json", "/ksiazki/-/pack.json"].sort(),
    );
    expect(pack).toMatchObject({ rev: "two", at: 5, fonts: true });
    expect(pack.bytes).toBe(Object.values(SITE).join("").length + 2);
    expect(await currentPack()).toEqual(pack);
    expect(shares).toEqual([...shares].sort((a, b) => a - b));
    expect(shares.at(-1)).toBe(1);
  });
  it("leaves the old one alone when something does not come, and goes on from there", async () => {
    const { all, state } = device({ ...SITE, "/books/web/cover-short.webp": undefined! });
    all.set(`${PACK}one`, new Map([["/ksiazki/-/pack.json", new Response('{"rev":"one"}')]]));
    await expect(makePack(WANTED, () => {}, 5)).rejects.toMatchObject({ why: "net" });
    expect(await currentPack()).toEqual({ rev: "one" });
    state.asked = [];
    vi.stubGlobal("fetch", async (url: string) => {
      state.asked.push(url);
      return new Response(SITE[url as keyof typeof SITE]);
    });
    await makePack(WANTED, () => {}, 6);
    expect(state.asked).not.toContain("/ksiazki");
    expect(state.asked).toContain("/books/web/cover-short.webp");
    expect([...all.keys()]).toEqual([`${PACK}two`]);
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
