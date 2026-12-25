// Shared `test` for every spec: import { test, expect } from "./fixtures", never from
// "@playwright/test" directly (e2e/fixtures.spec.ts checks this).
//
// Why: the site loads Google Fonts as a render-blocking stylesheet, so page.goto waits
// for fonts.googleapis.com before "load". On a CI runner that request once hung 28.8 s
// (PR #153, run 50532621894), which left a 30 s test one second for its own steps and
// failed it with no failing assertion. Here every font request goes through a 5 s fetch:
// the real font when Google answers in time, an empty answer when it does not, so a slow
// third party can cost a test at most 5 s instead of its whole budget.
//
// A good answer is kept on the disk (KEPT) for all tests and workers: a run used to ask Google several
// times for every page, and one page waits for the stylesheet and then for its fonts, so a slow quarter
// of an hour still failed tests at random (PR #212, 25.12.2026). Only the first good answer is needed now.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  test as base,
  expect,
  type Browser,
  type BrowserContext,
  type Route,
} from "@playwright/test";

export const FONT_HOSTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
export const FONT_FETCH_TIMEOUT_MS = 5_000;

const KEPT = join(tmpdir(), "kamiljan-e2e-fonts");
const KEEP_MS = 7 * 24 * 3600 * 1000;

/** Where the answer for an address is kept; a browser of another kind may get another stylesheet. */
export const keptAt = (url: string, agent: string, dir: string) =>
  join(dir, createHash("sha256").update(`${agent}\n${url}`).digest("hex"));

export function readKept(file: string): Buffer | undefined {
  try {
    if (Date.now() - statSync(file).mtimeMs > KEEP_MS) return undefined;
    return readFileSync(file);
  } catch {
    return undefined; // not kept yet
  }
}

/** Written beside and renamed, so that another worker never reads half a font. */
export function keep(file: string, body: Buffer): void {
  mkdirSync(join(file, ".."), { recursive: true });
  const part = `${file}.${String(process.pid)}`;
  writeFileSync(part, body);
  renameSync(part, file);
}

export const boundedFontFetch = (route: Route) => fetchFont(route, KEPT);

export async function fetchFont(route: Route, dir: string): Promise<void> {
  // by the address, not by resourceType(): once the site's service worker runs (a reload, the next page) it
  // fetches the stylesheet itself and the type is "fetch"; answered as a font, it was refused by the browser
  // and the page went on in other faces than before
  const css = new URL(route.request().url()).hostname === "fonts.googleapis.com";
  const contentType = css ? "text/css" : "font/woff2";
  const file = keptAt(route.request().url(), route.request().headers()["user-agent"] ?? "", dir);
  const kept = readKept(file);
  if (kept) {
    await answerWith(route, {
      status: 200,
      contentType,
      headers: { "access-control-allow-origin": "*" },
      body: kept,
    });
    return;
  }
  let response: Awaited<ReturnType<Route["fetch"]>> | undefined;
  try {
    response = await route.fetch({ timeout: FONT_FETCH_TIMEOUT_MS, maxRetries: 0 });
  } catch (error) {
    // the page renders in fallback fonts; say so, so a pattern of slow runs shows in the CI log
    console.warn(
      `[e2e fonts] ${route.request().url()} gave no answer in ${FONT_FETCH_TIMEOUT_MS} ms: ${String(error)}`,
    );
  }
  if (response?.ok())
    try {
      keep(file, await response.body());
    } catch (error) {
      // the test ended meanwhile and took the answer along; the next page asks again
      console.warn(`[e2e fonts] an answer was not kept: ${String(error)}`);
    }
  // an aborted stylesheet would log a console error and fail the console checks; an empty one does not
  await answerWith(route, response ? { response } : { status: 200, contentType, body: "" });
}

async function answerWith(route: Route, answer: Parameters<Route["fulfill"]>[0]): Promise<void> {
  await route
    .fulfill(answer)
    .catch((error: unknown) =>
      console.warn(`[e2e fonts] page closed before the font answer: ${String(error)}`),
    );
}

// A spec that needs its own context (reduced motion, another viewport) takes it from here, not from
// browser.newContext(), which would skip the bound (e2e/fixtures.spec.ts checks this too).
export async function newBoundedContext(
  browser: Browser,
  options?: Parameters<Browser["newContext"]>[0],
): Promise<BrowserContext> {
  const context = await browser.newContext(options);
  await context.route(FONT_HOSTS, boundedFontFetch);
  return context;
}

export const test = base.extend<{
  boundedFonts: void;
  /** How the books are read (ADR 0024). Pages is what a visitor gets; the tests written for the text that
   *  scrolls ask for that. */
  turn: "pages" | "scroll";
  chosenTurn: void;
}>({
  turn: ["scroll", { option: true }],
  chosenTurn: [
    async ({ context, turn }, use) => {
      if (turn === "scroll")
        await context.addInitScript(() => {
          try {
            if (!localStorage.getItem("kj-reader-turn"))
              localStorage.setItem("kj-reader-turn", "scroll");
          } catch {
            // a page without storage of its own (about:blank)
          }
        });
      await use();
    },
    { auto: true },
  ],
  boundedFonts: [
    async ({ context }, use) => {
      await context.route(FONT_HOSTS, boundedFontFetch);
      await use();
    },
    { auto: true },
  ],
});

export { expect };
