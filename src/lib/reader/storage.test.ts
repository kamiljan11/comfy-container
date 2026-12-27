import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_PREFS,
  forgetLoadedPlace,
  loadedPlace,
  loadPlace,
  loadPrefs,
  FIRST_LOOK,
  LOOK_SCRIPT,
  parsePlace,
  parsePrefs,
  saveLoadedPlace,
  savePlace,
  savePrefs,
  SIZE_STEPS,
} from "./storage";

afterEach(() => vi.unstubAllGlobals());

function memory(): Storage {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  } as Storage;
}

describe("parsePrefs", () => {
  it("falls back on every broken value by itself", () => {
    expect(parsePrefs(null)).toEqual(DEFAULT_PREFS);
    expect(parsePrefs("{half")).toEqual(DEFAULT_PREFS);
    expect(parsePrefs('"text"')).toEqual(DEFAULT_PREFS);
    expect(parsePrefs('{"size":99,"theme":"pink","face":"plain"}')).toEqual({
      ...DEFAULT_PREFS,
      size: SIZE_STEPS.length - 1,
      face: "plain",
      side: "on",
    });
  });
  it("follows the device until somebody chooses", () => {
    expect(DEFAULT_PREFS.theme).toBe("auto");
    expect(SIZE_STEPS[DEFAULT_PREFS.size]).toBe(1);
  });
});

describe("parsePlace", () => {
  it("takes only an address that can be ours", () => {
    expect(parsePlace('{"id":"../x","block":1,"share":0.5}')).toBeNull();
    expect(parsePlace('{"id":"a","title":"A","block":3,"share":0.5}')).toEqual({
      id: "a",
      title: "A",
      block: 3,
      share: 0.5,
    });
    expect(parsePlace('{"id":"a","block":-3,"share":7}')).toEqual({
      id: "a",
      title: "",
      block: 0,
      share: 0,
    });
  });
});

describe("saving on the device", () => {
  it("keeps the look, and one place for each book", () => {
    vi.stubGlobal("localStorage", memory());
    savePrefs({ ...DEFAULT_PREFS, theme: "night" });
    savePlace("short", { id: "a", title: "A", block: 2, share: 0.1 });
    savePlace("full", { id: "b", title: "B", block: 4, share: 0.2 });
    expect(loadPrefs().theme).toBe("night");
    expect(loadPlace("short")?.id).toBe("a");
    expect(loadPlace("full")?.id).toBe("b");
  });

  it("holds the place of a file until it is reached or left behind", () => {
    vi.stubGlobal("localStorage", memory());
    const at = (id: string, share: number) => ({ id, title: "", block: 1, share });
    expect(loadedPlace("short")).toBeNull();
    saveLoadedPlace("short", at("far", 0.6));
    savePlace("short", at("here", 0.1)); // the next page turned in the open book
    expect(loadedPlace("short")?.id).toBe("far");
    expect(loadedPlace("full")).toBeNull();
    savePlace("short", at("further", 0.7));
    expect(loadedPlace("short")).toBeNull();
    savePlace("short", at("here", 0.1));
    forgetLoadedPlace("short");
    expect(loadedPlace("short")).toBeNull();
  });

  it("goes on reading when storage is blocked", () => {
    const blocked = () => {
      throw new Error("SecurityError");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(loadPrefs()).toEqual(DEFAULT_PREFS);
    expect(() => savePrefs(DEFAULT_PREFS)).not.toThrow();
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });
});

describe("LOOK_SCRIPT", () => {
  function run(saved: string | null) {
    const set: Record<string, string> = {};
    const classes = new Set([FIRST_LOOK]);
    const parentElement = {
      classList: {
        replace: (from: string, to: string) => classes.delete(from) && classes.add(to),
      },
      dataset: {} as Record<string, string>,
      style: { setProperty: (k: string, v: number) => (set[k] = String(v)) },
    };
    const store = { getItem: () => saved };
    new Function("localStorage", "document", LOOK_SCRIPT)(store, {
      currentScript: { parentElement },
    });
    return { ...parentElement.dataset, ...set, class: [...classes].join(" ") };
  }
  it("sets before the paint what applyPrefs sets later", () => {
    expect(run('{"size":4,"theme":"night","spacing":"loose","face":"plain","side":"off"}')).toEqual(
      {
        theme: "night",
        spacing: "loose",
        face: "plain",
        side: "off",
        "--rd-scale": "1.25",
        class: "rd-look-night",
      },
    );
  });
  it("does nothing on a first visit or with a broken value", () => {
    expect(run(null)).toEqual({ class: FIRST_LOOK });
    expect(run("{half")).toEqual({ class: FIRST_LOOK });
    expect(run('{"theme":"<b>","size":"4x"}')).toEqual({ class: FIRST_LOOK });
  });
});
