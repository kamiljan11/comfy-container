import { afterEach, describe, expect, it, vi } from "vitest";
import { loadTurn, saveTurn, TURN_KEY, TURNS } from "./turn";

const store = (kept: Record<string, string>) => ({
  getItem: (key: string) => kept[key] ?? null,
  setItem: (key: string, value: string) => void (kept[key] = value),
});

describe("how the book is read", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("scrolls, and scrolling comes first in the switch", () => {
    vi.stubGlobal("localStorage", store({}));
    expect(loadTurn()).toBe("scroll");
    expect(TURNS).toEqual(["scroll", "pages"]);
  });
  it("whoever has chosen the pages keeps them", () => {
    const kept: Record<string, string> = { [TURN_KEY]: "pages" };
    vi.stubGlobal("localStorage", store(kept));
    expect(loadTurn()).toBe("pages");
    saveTurn("scroll");
    expect(kept[TURN_KEY]).toBe("scroll");
    expect(loadTurn()).toBe("scroll");
  });
  it("scrolls when the browser keeps nothing", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new DOMException("denied", "SecurityError");
      },
    });
    expect(loadTurn()).toBe("scroll");
  });
});
