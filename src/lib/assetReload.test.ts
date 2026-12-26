import { describe, expect, it } from "vitest";
import { ASSET_RELOAD_SCRIPT, RELOAD_DELAYS_MS, RELOAD_WINDOW_MS } from "./assetReload";

describe("ASSET_RELOAD_SCRIPT", () => {
  /** Runs the inline script against a fake page and returns what it did. */
  function run(
    stored: string | null,
    storageBroken = false,
    links: unknown[] = [],
    now = 1000,
    readyState = "complete",
    online?: boolean,
    answers = true,
  ) {
    const listeners = new Map<string, (e: unknown) => void>();
    const timers: Array<{ fn: () => void; ms: number }> = [];
    const warnings: string[] = [];
    const store = new Map<string, string>(stored === null ? [] : [["asset-reload", stored]]);
    const asked: string[] = [];
    let reloads = 0;
    const env = {
      addEventListener: (type: string, fn: (e: unknown) => void) => void listeners.set(type, fn),
      sessionStorage: {
        getItem: (k: string) => {
          if (storageBroken) throw new Error("denied");
          return store.get(k) ?? null;
        },
        setItem: (k: string, v: string) => void store.set(k, v),
      },
      location: {
        origin: "https://example.test",
        href: "https://example.test/x",
        reload: () => void reloads++,
      },
      fetch: (url: string, init: RequestInit) => {
        asked.push(`${init.method} ${url}`);
        return answers ? Promise.resolve() : Promise.reject(new TypeError("Failed to fetch"));
      },
      console: { warn: (m: string) => void warnings.push(m) },
      setTimeout: (fn: () => void, ms: number) => void timers.push({ fn, ms }),
      Date: { now: () => now },
      document: { querySelectorAll: () => links, readyState },
      ...(online === undefined ? {} : { navigator: { onLine: online } }),
    };
    new Function(...Object.keys(env), ASSET_RELOAD_SCRIPT)(...Object.values(env));
    const fail = (target: unknown) => listeners.get("error")!({ target });
    return { listeners, timers, warnings, store, fail, asked, reloads: () => reloads };
  }
  const css = {
    tagName: "LINK",
    rel: "stylesheet",
    href: "https://example.test/assets/site-abc.css",
  };

  const full = { cssRules: [{}] };

  it("is plain script text with the decision code inside", () => {
    expect(ASSET_RELOAD_SCRIPT).toContain("vite:preloadError");
    expect(() => new Function(ASSET_RELOAD_SCRIPT)).not.toThrow();
  });

  it("reloads once after a failed stylesheet, also when more files fail", async () => {
    const page = run(null);
    page.fail(css);
    page.fail({ tagName: "SCRIPT", src: "https://example.test/assets/index-x.js" });
    expect(page.timers.map((t) => t.ms)).toEqual([2000]);
    expect(page.store.get("asset-reload")).toBe("1:1000");
    expect(page.reloads()).toBe(0);
    page.timers[0].fn();
    expect(page.asked).toEqual(["HEAD https://example.test/x"]);
    await Promise.resolve();
    expect(page.reloads()).toBe(1);
    expect(page.warnings[0]).toContain("site-abc.css");
  });

  it("reloads when a stylesheet had already failed before the script started", () => {
    const loaded = { ...css, href: "https://example.test/assets/ok.css", sheet: full };
    const page = run(null, false, [loaded, { ...css, sheet: { cssRules: [] } }]);
    expect(page.timers.map((t) => t.ms)).toEqual([2000]);
    expect(page.warnings[0]).toContain("site-abc.css");
  });

  it("leaves loaded stylesheets and stylesheets of other sites alone", () => {
    const font = {
      tagName: "LINK",
      rel: "stylesheet",
      href: "https://fonts.test/x.css",
      sheet: null,
    };
    const page = run(null, false, [{ ...css, sheet: full }, font]);
    expect(page.timers).toHaveLength(0);
  });

  it("does not judge stylesheets while the page is still loading: an arriving one is empty too", () => {
    const loading = run(null, false, [{ ...css, sheet: { cssRules: [] } }], 1000, "loading");
    expect(loading.timers).toHaveLength(0);
    expect(loading.store.has("asset-reload")).toBe(false);
    // once the page has loaded, a stylesheet that is still empty has failed
    loading.listeners.get("load")!({});
    expect(loading.timers.map((t) => t.ms)).toEqual([2000]);
  });

  it("leaves a page alone whose stylesheets have all arrived by the load event", () => {
    const sheet = { cssRules: [] as unknown[] };
    const page = run(null, false, [{ ...css, sheet }], 1000, "interactive");
    sheet.cssRules.push({});
    page.listeners.get("load")!({});
    expect(page.timers).toHaveLength(0);
    expect(page.warnings).toHaveLength(0);
  });

  it("treats a stylesheet with no sheet object as failed, and one it may not read as fine", () => {
    expect(run(null, false, [{ ...css, sheet: null }]).timers).toHaveLength(1);
    const locked = {
      get cssRules(): never {
        throw new Error("SecurityError");
      },
    };
    expect(run(null, false, [{ ...css, sheet: locked }]).timers).toHaveLength(0);
  });

  it("does nothing for a failed image", () => {
    const page = run(null);
    page.fail({ tagName: "IMG", src: "https://example.test/assets/x.png" });
    expect(page.timers).toHaveLength(0);
    expect(page.warnings).toHaveLength(0);
  });

  it("stops after the last attempt and says so", () => {
    const page = run("4:900");
    page.fail(css);
    expect(page.timers).toHaveLength(0);
    expect(page.warnings[0]).toContain("giving up after 4 reloads");
    expect(page.store.get("asset-reload")).toBe("4:900");
  });

  it("does not reload when storage is unavailable, because it could not count the attempts", () => {
    const page = run(null, true);
    page.fail(css);
    expect(page.timers).toHaveLength(0);
    expect(page.warnings[0]).toContain("storage unavailable");
  });

  it("reloads when a lazy chunk is gone", () => {
    const page = run(null);
    page.listeners.get("vite:preloadError")!({ payload: { message: "chunk x" } });
    expect(page.timers.map((t) => t.ms)).toEqual([2000]);
    expect(page.warnings[0]).toContain("chunk x");
  });

  describe("counting the attempts", () => {
    const after = (stored: string | null, now = 1000) => {
      const page = run(stored, false, [], now);
      page.fail(css);
      return { delays: page.timers.map((t) => t.ms), stored: page.store.get("asset-reload") };
    };

    it("waits longer on each further failure and keeps the time of the first one", () => {
      expect(RELOAD_DELAYS_MS).toEqual([2000, 6000, 15000, 30000]);
      expect(after(null)).toEqual({ delays: [2000], stored: "1:1000" });
      expect(after("1:1000", 4000)).toEqual({ delays: [6000], stored: "2:1000" });
      expect(after("2:1000", 11000)).toEqual({ delays: [15000], stored: "3:1000" });
      expect(after("3:1000", 27000)).toEqual({ delays: [30000], stored: "4:1000" });
    });

    it("gives up after the last delay, so a file that is really gone cannot loop the page", () => {
      expect(after("4:1000", 60000)).toEqual({ delays: [], stored: "4:1000" });
    });

    it("starts a new count once the window has passed, not a moment earlier", () => {
      const later = 1000 + RELOAD_WINDOW_MS + 1;
      expect(after("4:1000", later)).toEqual({ delays: [2000], stored: `1:${later}` });
      expect(after("4:1000", 1000 + RELOAD_WINDOW_MS).delays).toEqual([]);
    });

    it("treats a damaged stored value as no value", () => {
      for (const bad of ["", "x", "2", "-1:5", "2:0", "a:b"])
        expect(after(bad, 500), bad).toEqual({ delays: [2000], stored: "1:500" });
    });
  });

  describe("which failures count", () => {
    const asset = "https://example.test/assets/site-abc.css";
    const healed = (target: unknown) => {
      const page = run(null);
      page.fail(target);
      return page.timers.length === 1;
    };

    it("the site's own stylesheet, module preload or script", () => {
      expect(healed({ tagName: "LINK", rel: "stylesheet", href: asset })).toBe(true);
      expect(healed({ tagName: "link", rel: "modulepreload", href: asset })).toBe(true);
      expect(healed({ tagName: "SCRIPT", src: asset })).toBe(true);
    });

    it("not images, other link kinds, other hosts, other folders or the window itself", () => {
      expect(healed({ tagName: "IMG", src: asset })).toBe(false);
      expect(healed({ tagName: "LINK", rel: "icon", href: asset })).toBe(false);
      expect(healed({ tagName: "LINK", rel: "stylesheet", href: "https://fonts.test/x.css" })).toBe(
        false,
      );
      expect(healed({ tagName: "SCRIPT", src: "https://example.test/other/x.js" })).toBe(false);
      expect(healed({ tagName: "SCRIPT" })).toBe(false);
      expect(healed({ tagName: "LINK", rel: "stylesheet" })).toBe(false);
      expect(healed(null)).toBe(false);
      expect(healed({})).toBe(false);
    });
  });

  it("does not reload offline: the file cannot arrive, and typed text would be lost", () => {
    const page = run(null, false, [], 1000, "complete", false);
    page.fail(css);
    page.listeners.get("vite:preloadError")!({ payload: { message: "enEntries-x.js" } });
    expect(page.timers).toEqual([]);
    expect(page.store.has("asset-reload")).toBe(false);
    expect(page.warnings).toEqual([
      "[asset-reload] https://example.test/assets/site-abc.css failed; offline, no automatic reload",
      "[asset-reload] enEntries-x.js failed; offline, no automatic reload",
    ]);
  });

  it("leaves the page as it is when the site does not answer, and asks again later", async () => {
    const page = run(null, false, [], 1000, "complete", true, false);
    page.fail(css);
    page.timers[0].fn();
    await new Promise((r) => setTimeout(r));
    expect(page.reloads()).toBe(0);
    expect(page.warnings.join()).toContain("the page stays as it is");
    expect(page.timers.map((t) => t.ms)).toEqual([2000, 6000]);
  });

  it("reloads as usual when the browser says it is online", () => {
    const page = run(null, false, [], 1000, "complete", true);
    page.fail(css);
    expect(page.timers.map((t) => t.ms)).toEqual([2000]);
  });
});
