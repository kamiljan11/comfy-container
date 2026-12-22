import { describe, expect, it } from "vitest";
import {
  ASSET_RELOAD_SCRIPT,
  decideReload,
  failedAssetUrl,
  RELOAD_DELAYS_MS,
  RELOAD_WINDOW_MS,
} from "./assetReload";

const decide = (stored: string | null, now: number) =>
  decideReload(stored, now, RELOAD_DELAYS_MS, RELOAD_WINDOW_MS);

describe("decideReload", () => {
  it("reloads after the first failure, with the shortest delay", () => {
    expect(decide(null, 1000)).toEqual({ reload: true, delayMs: 2000, store: "1:1000" });
  });

  it("waits longer on each further failure and keeps the time of the first one", () => {
    const second = decide("1:1000", 4000);
    expect(second).toEqual({ reload: true, delayMs: 6000, store: "2:1000" });
    expect(decide(second.store, 11000)).toEqual({ reload: true, delayMs: 15000, store: "3:1000" });
    expect(decide("3:1000", 27000)).toEqual({ reload: true, delayMs: 30000, store: "4:1000" });
  });

  it("gives up after the last delay, so a file that is really gone cannot loop the page", () => {
    expect(decide("4:1000", 60000)).toEqual({ reload: false, delayMs: 0, store: "4:1000" });
  });

  it("starts a new count once the window has passed", () => {
    const now = 1000 + RELOAD_WINDOW_MS + 1;
    expect(decide("4:1000", now)).toEqual({ reload: true, delayMs: 2000, store: `1:${now}` });
    expect(decide("4:1000", 1000 + RELOAD_WINDOW_MS).reload).toBe(false);
  });

  it("treats a damaged stored value as no value", () => {
    for (const bad of ["", "x", "2", "-1:5", "2:0", "a:b"])
      expect(decide(bad, 500), bad).toEqual({ reload: true, delayMs: 2000, store: "1:500" });
  });
});

describe("failedAssetUrl", () => {
  const origin = "https://example.test";
  const asset = `${origin}/assets/site-abc.css`;

  it("names the site's own stylesheet, module preload or script", () => {
    expect(failedAssetUrl({ tagName: "LINK", rel: "stylesheet", href: asset }, origin)).toBe(asset);
    expect(failedAssetUrl({ tagName: "link", rel: "modulepreload", href: asset }, origin)).toBe(
      asset,
    );
    expect(failedAssetUrl({ tagName: "SCRIPT", src: asset }, origin)).toBe(asset);
  });

  it("ignores images, other link kinds, other hosts and other folders", () => {
    expect(failedAssetUrl({ tagName: "IMG", src: asset }, origin)).toBe("");
    expect(failedAssetUrl({ tagName: "LINK", rel: "icon", href: asset }, origin)).toBe("");
    expect(
      failedAssetUrl(
        { tagName: "LINK", rel: "stylesheet", href: "https://fonts.googleapis.com/css2" },
        origin,
      ),
    ).toBe("");
    expect(failedAssetUrl({ tagName: "SCRIPT", src: `${origin}/other/x.js` }, origin)).toBe("");
    expect(failedAssetUrl({ tagName: "SCRIPT" }, origin)).toBe("");
    expect(failedAssetUrl({ tagName: "LINK", rel: "stylesheet" }, origin)).toBe("");
    expect(failedAssetUrl(null, origin)).toBe("");
    expect(failedAssetUrl({}, origin)).toBe("");
  });
});

describe("ASSET_RELOAD_SCRIPT", () => {
  /** Runs the inline script against a fake page and returns what it did. */
  function run(stored: string | null, storageBroken = false, links: unknown[] = []) {
    const listeners = new Map<string, (e: unknown) => void>();
    const timers: Array<{ fn: () => void; ms: number }> = [];
    const warnings: string[] = [];
    const store = new Map<string, string>(stored === null ? [] : [["asset-reload", stored]]);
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
      location: { origin: "https://example.test", reload: () => void reloads++ },
      console: { warn: (m: string) => void warnings.push(m) },
      setTimeout: (fn: () => void, ms: number) => void timers.push({ fn, ms }),
      Date: { now: () => 1000 },
      document: {
        querySelectorAll: () => links,
        // every fake link stands before the script unless it says `after: true`
        currentScript: {
          compareDocumentPosition: (l: { after?: boolean }) => (l.after ? 4 : 2),
        },
      },
    };
    new Function(...Object.keys(env), ASSET_RELOAD_SCRIPT)(...Object.values(env));
    const fail = (target: unknown) => listeners.get("error")!({ target });
    return { listeners, timers, warnings, store, fail, reloads: () => reloads };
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

  it("reloads once after a failed stylesheet, also when more files fail", () => {
    const page = run(null);
    page.fail(css);
    page.fail({ tagName: "SCRIPT", src: "https://example.test/assets/index-x.js" });
    expect(page.timers.map((t) => t.ms)).toEqual([2000]);
    expect(page.store.get("asset-reload")).toBe("1:1000");
    expect(page.reloads()).toBe(0);
    page.timers[0].fn();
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

  it("leaves a stylesheet after the script alone: it may still be loading", () => {
    expect(run(null, false, [{ ...css, sheet: null, after: true }]).timers).toHaveLength(0);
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
});
