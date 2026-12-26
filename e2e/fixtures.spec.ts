import { mkdtempSync, readdirSync, readFileSync, utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { APIResponse, Browser, Route } from "@playwright/test";
import {
  test,
  expect,
  boundedFontFetch,
  fetchFont,
  keptAt,
  newBoundedContext,
  FONT_HOSTS,
  FONT_FETCH_TIMEOUT_MS,
} from "./fixtures";

type Fulfilled = Parameters<Route["fulfill"]>[0];

// a stand-in Route: records what the handler asked for, no browser needed
function fakeRoute(opts: {
  resourceType: string;
  url?: string;
  fetch: () => Promise<APIResponse>;
  fulfillFails?: boolean;
}) {
  const calls: { fetch: unknown[]; fulfill: Fulfilled[] } = { fetch: [], fulfill: [] };
  const route = {
    request: () => ({
      url: () => opts.url ?? "https://fonts.googleapis.com/css2?family=Inter",
      resourceType: () => opts.resourceType,
      headers: () => ({ "user-agent": "a test" }),
    }),
    fetch: (o: unknown) => {
      calls.fetch.push(o);
      return opts.fetch();
    },
    fulfill: (o: Fulfilled) => {
      calls.fulfill.push(o);
      return opts.fulfillFails
        ? Promise.reject(new Error("Target page has been closed"))
        : Promise.resolve();
    },
  } as unknown as Route;
  return { route, calls };
}

// "not ok", so that these tests keep nothing on the disk
const fontResponse = { ok: () => false } as APIResponse;

test("a font that answers in time is passed through unchanged", async () => {
  const { route, calls } = fakeRoute({
    resourceType: "stylesheet",
    fetch: async () => fontResponse,
  });
  await boundedFontFetch(route);
  expect(calls.fetch).toEqual([{ timeout: FONT_FETCH_TIMEOUT_MS, maxRetries: 0 }]);
  expect(calls.fulfill).toEqual([{ response: fontResponse }]);
});

test("a stylesheet that does not answer in time becomes empty CSS, not an aborted request", async () => {
  const { route, calls } = fakeRoute({
    resourceType: "stylesheet",
    fetch: async () => {
      throw new Error("Timeout 5000ms exceeded");
    },
  });
  await boundedFontFetch(route);
  expect(calls.fulfill).toEqual([{ status: 200, contentType: "text/css", body: "" }]);
});

test("a font file that does not answer in time becomes an empty font", async () => {
  const { route, calls } = fakeRoute({
    resourceType: "font",
    url: "https://fonts.gstatic.com/s/inter/v21/x.woff2",
    fetch: async () => {
      throw new Error("Timeout 5000ms exceeded");
    },
  });
  await boundedFontFetch(route);
  expect(calls.fulfill).toEqual([{ status: 200, contentType: "font/woff2", body: "" }]);
});

test("a page closed before the answer does not fail the test that owned it", async () => {
  const { route } = fakeRoute({
    resourceType: "stylesheet",
    fetch: async () => fontResponse,
    fulfillFails: true,
  });
  await expect(boundedFontFetch(route)).resolves.toBeUndefined();
});

test("the first good answer serves every later page, also when Google is silent", async () => {
  const dir = mkdtempSync(join(tmpdir(), "e2e-fonts-test-"));
  const good = { ok: () => true, body: async () => Buffer.from("a{}") } as unknown as APIResponse;
  const first = fakeRoute({ resourceType: "stylesheet", fetch: async () => good });
  await fetchFont(first.route, dir);
  expect(first.calls.fulfill).toEqual([{ response: good }]);

  const silent = async (): Promise<APIResponse> => {
    throw new Error("Timeout 5000ms exceeded");
  };
  const later = fakeRoute({ resourceType: "stylesheet", fetch: silent });
  await fetchFont(later.route, dir);
  expect(later.calls.fetch).toEqual([]);
  expect(later.calls.fulfill).toMatchObject([
    { status: 200, contentType: "text/css", body: Buffer.from("a{}") },
  ]);

  // an answer older than a week is asked for again
  const file = keptAt("https://fonts.googleapis.com/css2?family=Inter", "a test", dir);
  utimesSync(file, new Date(0), new Date(0));
  const old = fakeRoute({ resourceType: "stylesheet", fetch: async () => good });
  await fetchFont(old.route, dir);
  expect(old.calls.fetch).toHaveLength(1);
});

test("a kept stylesheet stays one when the service worker asks for it", async () => {
  const dir = mkdtempSync(join(tmpdir(), "e2e-fonts-test-"));
  const good = { ok: () => true, body: async () => Buffer.from("a{}") } as unknown as APIResponse;
  const fetch = async () => good;
  for (const [url, contentType] of [
    ["https://fonts.googleapis.com/css2?family=Inter", "text/css"],
    ["https://fonts.gstatic.com/s/inter/v21/x.woff2", "font/woff2"],
  ]) {
    await fetchFont(fakeRoute({ resourceType: "fetch", url, fetch }).route, dir);
    const again = fakeRoute({ resourceType: "fetch", url, fetch });
    await fetchFont(again.route, dir);
    expect(again.calls.fulfill).toMatchObject([{ contentType }]);
  }
});

test("an answer that is not good, or none, is not kept", async () => {
  const dir = mkdtempSync(join(tmpdir(), "e2e-fonts-test-"));
  await fetchFont(fakeRoute({ resourceType: "font", fetch: async () => fontResponse }).route, dir);
  expect(readdirSync(dir)).toEqual([]);
});

test("only Google's font hosts are bounded", () => {
  expect(FONT_HOSTS.test("https://fonts.googleapis.com/css2?family=Syne")).toBe(true);
  expect(FONT_HOSTS.test("https://fonts.gstatic.com/s/inter/v21/x.woff2")).toBe(true);
  expect(FONT_HOSTS.test("http://localhost:4173/assets/site.css")).toBe(false);
  expect(FONT_HOSTS.test("https://www.youtube-nocookie.com/embed/x")).toBe(false);
});

test("every spec takes test from ./fixtures, so no spec loads fonts unbounded", () => {
  const dir = join(process.cwd(), "e2e");
  const offenders = readdirSync(dir)
    .filter((f) => f.endsWith(".spec.ts"))
    .filter((f) =>
      /import\s*\{[^}]*\btest\b[^}]*\}\s*from\s*"@playwright\/test"/.test(
        readFileSync(join(dir, f), "utf8"),
      ),
    );
  expect(offenders).toEqual([]);
});

test("no spec opens its own context past the font bound", () => {
  const dir = join(process.cwd(), "e2e");
  const offenders = readdirSync(dir)
    .filter((f) => f.endsWith(".spec.ts"))
    .filter((f) => /\bbrowser\.newContext\(/.test(readFileSync(join(dir, f), "utf8")));
  expect(offenders).toEqual([]);
});

test("a context opened by a spec gets the same font bound", async () => {
  const routes: unknown[][] = [];
  const opened: unknown[] = [];
  const context = { route: async (...args: unknown[]) => void routes.push(args) };
  const browser = {
    newContext: async (options: unknown) => {
      opened.push(options);
      return context;
    },
  } as unknown as Browser;
  const got = await newBoundedContext(browser, { reducedMotion: "reduce" });
  expect(got).toBe(context);
  expect(opened).toEqual([{ reducedMotion: "reduce" }]);
  expect(routes).toEqual([[FONT_HOSTS, boundedFontFetch]]);
});
