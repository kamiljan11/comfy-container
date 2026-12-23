import { describe, expect, it, vi } from "vitest";
import { EN } from "../../content/slowniczek/en";
import { PL } from "../../content/slowniczek/pl";
import {
  createEnStore,
  englishNote,
  makeDict,
  pickDict,
  wantsEnglish,
  type Dict,
} from "./dictStore";
import type { ShownEntry } from "./entryEn";

const entry = (slug: string, haslo: string): ShownEntry => ({
  slug,
  haslo,
  czescMowy: "rzecz.",
  krotko: "krótko",
  dluzej: "dłużej",
  poCo: "po co",
  kategoria: "rozmowa-z-ai",
  poziom: 1,
  prompty: [
    { slabo: "a", lepiej: "b" },
    { slabo: "c", lepiej: "d" },
  ],
  glebiej: [],
  powiazane: [],
  zrodla: [{ nazwa: "x", url: null }],
  film: null,
  dodano: "2026-12-22",
});

const pl = makeDict(PL, [entry("kontekst", "kontekst")]);
const en = makeDict(EN, [entry("kontekst", "context")]);
/** Lets the pending download settle (then/finally callbacks). */
const settle = () => new Promise((r) => setTimeout(r, 0));

describe("makeDict", () => {
  it("finds an entry by slug and says undefined for an unknown one", () => {
    expect(en.get("kontekst")?.haslo).toBe("context");
    expect(en.get("nie-ma")).toBeUndefined();
    expect(en.t.lang).toBe("en");
    expect(en.entries).toHaveLength(1);
  });
});

describe("pickDict", () => {
  it("is Polish for a Polish reader, even when English has arrived", () => {
    expect(pickDict("pl", { en, failed: false }, pl)).toBe(pl);
  });
  it("is Polish for an English reader until English arrives, then English", () => {
    expect(pickDict("en", { en: null, failed: false }, pl)).toBe(pl);
    expect(pickDict("en", { en, failed: false }, pl)).toBe(en);
  });
});

describe("createEnStore", () => {
  it("starts empty and does not download until asked", () => {
    const load = vi.fn(() => Promise.resolve(en));
    const store = createEnStore(load);
    expect(store.state()).toEqual({ en: null, failed: false });
    expect(load).not.toHaveBeenCalled();
  });

  it("downloads once, tells its listeners, and keeps the result", async () => {
    const load = vi.fn(() => Promise.resolve(en));
    const store = createEnStore(load);
    const heard = vi.fn();
    store.subscribe(heard);
    store.load();
    store.load(); // a second page asking while the first download runs
    await settle();
    expect(load).toHaveBeenCalledTimes(1);
    expect(heard).toHaveBeenCalledTimes(1);
    expect(store.state()).toEqual({ en, failed: false });
    store.load(); // already there
    await settle();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("marks a failed download and downloads again on the next ask", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const load = vi
      .fn<() => Promise<Dict>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(en);
    const store = createEnStore(load);
    store.load();
    await settle();
    expect(store.state()).toEqual({ en: null, failed: true });
    expect(warn).toHaveBeenCalledWith("[slowniczek] English version not loaded", expect.any(Error));
    store.load();
    await settle();
    expect(load).toHaveBeenCalledTimes(2);
    expect(store.state()).toEqual({ en, failed: false });
    warn.mockRestore();
  });

  it("stops telling a listener that unsubscribed", async () => {
    const store = createEnStore(() => Promise.resolve(en));
    const heard = vi.fn();
    const off = store.subscribe(heard);
    off();
    store.load();
    await settle();
    expect(heard).not.toHaveBeenCalled();
  });
});

describe("wantsEnglish", () => {
  it("is true only for English that the reader picked", () => {
    expect(wantsEnglish("en", true)).toBe(true);
    expect(wantsEnglish("en", false)).toBe(false); // the browser's language alone (a search engine)
    expect(wantsEnglish("pl", true)).toBe(false);
    expect(wantsEnglish("pl", false)).toBe(false);
  });
});

describe("englishNote", () => {
  it("says nothing to a Polish reader, whatever else is true", () => {
    expect(englishNote("pl", false, true)).toBe("none");
    expect(englishNote("pl", true, true)).toBe("none");
  });
  it("offers English to a reader whose browser is English but who has not picked it", () => {
    expect(englishNote("en", false, false)).toBe("offer");
    expect(englishNote("en", false, true)).toBe("offer");
  });
  it("reports a failed download only to a reader who picked English", () => {
    expect(englishNote("en", true, true)).toBe("failed");
    expect(englishNote("en", true, false)).toBe("none");
  });
});
