import { beforeEach, describe, expect, it, vi } from "vitest";
import short from "../../data/books/short.json";
import type { Book } from "../books/model";
import { pageInfo, readerPages } from "./pages";
import type { WholeBook } from "./reader.functions";

const pages = readerPages(short as Book);
const WHOLE: WholeBook = {
  book: { key: "short", title: "T", edition: "E", parts: [], pages: pages.map(pageInfo) },
  pages,
};
const server = vi.hoisted(() => ({
  getWhole: vi.fn(),
  getPage: vi.fn(),
  getBook: vi.fn(),
  searchBook: vi.fn(),
  isBookKey: (v: unknown) => v === "short" || v === "full",
}));
vi.mock("./reader.functions", () => server);

/** The browser's cache, as far as held.ts uses it. */
const kept = new Map<string, string>();
const lost = () => Promise.reject(new TypeError("Failed to fetch"));

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  kept.clear();
  vi.stubGlobal("window", {});
  vi.stubGlobal("caches", {
    match: async (key: string) => (kept.has(key) ? new Response(kept.get(key)) : undefined),
    open: async () => ({
      put: async (key: string, r: Response) => void kept.set(key, await r.text()),
    }),
  });
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

const id = pages[3].id;

describe("the book on the device", () => {
  it("is fetched once and then answers without the server", async () => {
    server.getWhole.mockResolvedValue(WHOLE);
    const { holdBook, openPage, searchHeld } = await import("./held");
    await Promise.all([holdBook("short"), holdBook("short")]);
    expect(server.getWhole).toHaveBeenCalledTimes(1);
    expect((await openPage("short", id))?.page.id).toBe(id);
    expect((await searchHeld("short", "suffering")).length).toBeGreaterThan(0);
    expect(server.getPage).not.toHaveBeenCalled();
    expect(server.searchBook).not.toHaveBeenCalled();
  });

  it("opens from the copy of an earlier visit when the net is gone", async () => {
    server.getWhole.mockResolvedValueOnce(WHOLE);
    await (await import("./held")).holdBook("short");
    vi.resetModules(); // a new visit: the memory is empty, the device is not
    server.getWhole.mockImplementation(lost);
    server.getPage.mockImplementation(lost);
    server.getBook.mockImplementation(lost);
    server.searchBook.mockImplementation(lost);
    const { openBook, openPage, searchHeld } = await import("./held");
    expect((await searchHeld("short", "suffering")).length).toBeGreaterThan(0);
    expect((await openPage("short", id))?.page.id).toBe(id);
    expect((await openBook("short"))?.title).toBe("T");
  });

  it("passes the failure on when nothing is kept, or the copy is damaged", async () => {
    server.getWhole.mockImplementation(lost);
    server.getPage.mockImplementation(lost);
    const { openPage } = await import("./held");
    await expect(openPage("short", id)).rejects.toThrow("Failed to fetch");
    kept.set("/ksiazki/-/short.json", '{"pages":');
    await expect(openPage("short", id)).rejects.toThrow("Failed to fetch");
    kept.set("/ksiazki/-/short.json", '{"pages":[]}');
    await expect(openPage("short", id)).rejects.toThrow("Failed to fetch");
    await expect(openPage("other", id)).rejects.toThrow("Failed to fetch");
  });

  it("tries the server again after a failure", async () => {
    server.getWhole.mockImplementationOnce(lost).mockResolvedValue(WHOLE);
    const { holdBook } = await import("./held");
    expect(await holdBook("short")).toBeNull();
    expect(await holdBook("short")).toEqual(WHOLE);
  });

  it("asks the server for a page while the book is still on its way", async () => {
    server.getPage.mockResolvedValue(null);
    const { openPage } = await import("./held");
    expect(await openPage("short", "no-such-page")).toBeNull();
  });
});
