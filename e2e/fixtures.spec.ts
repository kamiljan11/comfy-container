import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { APIResponse, Browser, Route } from "@playwright/test";
import {
  test,
  expect,
  boundedFontFetch,
  newBoundedContext,
  FONT_HOSTS,
  FONT_FETCH_TIMEOUT_MS,
} from "./fixtures";

type Fulfilled = Parameters<Route["fulfill"]>[0];

// a stand-in Route: records what the handler asked for, no browser needed
function fakeRoute(opts: {
  resourceType: string;
  fetch: () => Promise<APIResponse>;
  fulfillFails?: boolean;
}) {
  const calls: { fetch: unknown[]; fulfill: Fulfilled[] } = { fetch: [], fulfill: [] };
  const route = {
    request: () => ({
      url: () => "https://fonts.googleapis.com/css2?family=Inter",
      resourceType: () => opts.resourceType,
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

const fontResponse = {} as APIResponse;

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
