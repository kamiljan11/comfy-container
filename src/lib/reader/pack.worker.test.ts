import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fakeCaches, fakeWorker } from "./fakeBrowser";
import { currentPack, makePack, PACK, type Wanted } from "./pack";

// The whole set, the worker and two tabs together (review of 26.12.2026).
const PAGE = "/ksiazki/short/x?lang=pl";
const PICTURE = "/books/web/p.webp";
const page = (code: string) =>
  `<script src="/assets/${code}.js"></script><img src="/books/web/p.webp">`;
const release = (code: string, picture: string) => ({
  "/ksiazki/short/x": page(code),
  [`/assets/${code}.js`]: code,
  [PICTURE]: picture,
});
const wanted = (rev: string, more: Partial<Wanted> = {}): Wanted => ({
  rev,
  made: rev,
  pages: [PAGE],
  files: [],
  ready: {},
  ...more,
});

let box: ReturnType<typeof fakeCaches>;
let net: { site: Record<string, string>; online: boolean };
let worker: ReturnType<typeof fakeWorker>;
beforeEach(() => {
  box = fakeCaches();
  net = { site: release("A", "old"), online: true };
  worker = fakeWorker(box, net);
  vi.stubGlobal("caches", box.caches);
  vi.stubGlobal("fetch", worker.fetch);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const text = async (r: Promise<Response>) => (await r).text();

describe("a picture replaced under the same name", () => {
  it("is in the next set, though the worker holds the one before", async () => {
    await makePack(wanted("A"), () => {}, 1);
    net.site = release("B", "new");
    await makePack(wanted("B"), () => {}, 2);
    expect(await box.text(`${PACK}B`, PICTURE)).toBe("new");
  });
  it("reaches a reader with the net before there is a next set, and stays when it goes", async () => {
    await makePack(wanted("A"), () => {}, 1);
    net.site = release("A", "new");
    await worker.picture(PICTURE);
    await worker.settled();
    expect(await text(worker.picture(PICTURE))).toBe("new");
    net.online = false;
    expect(await text(worker.picture(PICTURE))).toBe("new");
  });
  it("is not covered by an older copy from before the set", async () => {
    box.put("kjb-pictures-v1", PICTURE, "very old");
    net.site = release("B", "new");
    await makePack(wanted("B"), () => {}, 2);
    net.online = false;
    expect(await text(worker.picture(PICTURE))).toBe("new");
  });
  it("is kept once: the same picture is not stored beside the set", async () => {
    await makePack(wanted("A"), () => {}, 1);
    await worker.picture(PICTURE);
    await worker.settled();
    expect(box.inside("kjb-pictures-v1")).toEqual([]);
  });
});

describe("two savings at once", () => {
  const both = (slow: string, quick: string) => {
    vi.stubGlobal("fetch", async (url: string) => {
      await new Promise((r) => setTimeout(r, url.includes("slow") ? 40 : 2));
      return new Response("x");
    });
    return Promise.allSettled([
      makePack(wanted(slow, { pages: [], files: ["/books/web/slow.webp"] }), () => {}, 1),
      makePack(wanted(quick, { pages: [], files: ["/books/web/quick.webp"] }), () => {}, 2),
    ]);
  };
  const oneWhole = async (ends: PromiseSettledResult<unknown>[]) => {
    expect(ends.some((e) => e.status === "fulfilled")).toBe(true);
    const sets = box.names().filter((n) => n.startsWith(PACK));
    expect(sets).toHaveLength(1);
    expect(box.inside(sets[0])).toHaveLength(3); // the picture, the beginning and the end
    expect(await currentPack()).toMatchObject({ rev: sets[0].slice(PACK.length) });
  };
  it("one after the other, where the browser has locks", async () => {
    let last: Promise<unknown> = Promise.resolve();
    vi.stubGlobal("navigator", {
      locks: {
        request: (_: string, work: () => Promise<unknown>) =>
          (last = last.catch(() => undefined).then(work)),
      },
    });
    await oneWhole(await both("pl", "en"));
  });
  it("leave a whole set also without locks, whoever ends first", async () => {
    vi.stubGlobal("navigator", {});
    await oneWhole(await both("pl", "en"));
    await oneWhole(await both("one", "two"));
  });
  it("success is said only when a whole set is there afterwards", async () => {
    vi.stubGlobal("navigator", {});
    const put = Response.prototype.blob;
    vi.spyOn(Response.prototype, "blob").mockImplementation(async function (this: Response) {
      // the browser clears its room in the middle
      await box.caches.delete(`${PACK}A`);
      return put.call(this);
    });
    await expect(makePack(wanted("A"), () => {}, 1)).rejects.toMatchObject({ why: "lost" });
    expect(await currentPack()).toBeNull();
  });
});

describe("without the net", () => {
  it("a page kept before the set gives way to the one in the set", async () => {
    await worker.open(PAGE);
    await worker.settled();
    expect(box.inside("kjb-pages-v1")).toEqual([PAGE]);
    net.site = release("B", "new");
    await makePack(wanted("B"), () => {}, 2);
    net.online = false;
    expect(await text(worker.open(PAGE))).toBe(page("B"));
  });
  it("a page whose scripts are gone gives way too, whenever it was kept", async () => {
    await makePack(wanted("A"), () => {}, 1);
    box.put("kjb-pages-v1", PAGE, page("gone"));
    net.online = false;
    expect(await text(worker.open(PAGE))).toBe(page("A"));
    expect(await text(worker.script("/assets/A.js"))).toBe("A");
  });
  it("a page opened after the set was made is the newer one and wins", async () => {
    await makePack(wanted("A"), () => {}, 1);
    net.site = release("C", "new");
    await worker.open(PAGE);
    await worker.settled();
    net.online = false;
    expect(await text(worker.open(PAGE))).toBe(page("C"));
    expect(await text(worker.script("/assets/C.js"))).toBe("C");
  });
  it("the text of a page without any script is still better than nothing", async () => {
    box.put("kjb-pages-v1", PAGE, page("gone"));
    net.online = false;
    expect(await text(worker.open(PAGE))).toBe(page("gone"));
  });
  it("looking for a set makes none", async () => {
    await worker.picture(PICTURE);
    await currentPack();
    expect(box.names().filter((n) => n.startsWith(PACK))).toEqual([]);
  });
});

it("a reader of the site before this one keeps his chapters when the worker changes", async () => {
  for (const name of ["kjb-pages-v1", "kjb-assets-v1", "kjb-pictures-v1", "kjb-fonts-v1"])
    box.put(name, PAGE, "x");
  await worker.fire("activate");
  expect(box.names()).toHaveLength(4);
});

it("a copy between the set and the site goes when the site has the picture of the set again", async () => {
  await makePack(wanted("A"), () => {}, 1);
  net.site = release("A", "for a day");
  await worker.picture(PICTURE);
  await worker.settled();
  net.site = release("A", "old");
  await worker.picture(PICTURE);
  await worker.settled();
  expect(await text(worker.picture(PICTURE))).toBe("old");
});
