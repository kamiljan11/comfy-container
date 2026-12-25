// Shared `test` for every spec: import { test, expect } from "./fixtures", never from
// "@playwright/test" directly (e2e/fixtures.spec.ts checks this).
//
// Why: the site loads Google Fonts as a render-blocking stylesheet, so page.goto waits
// for fonts.googleapis.com before "load". On a CI runner that request once hung 28.8 s
// (PR #153, run 50532621894), which left a 30 s test one second for its own steps and
// failed it with no failing assertion. Here every font request goes through a 5 s fetch:
// the real font when Google answers in time, an empty answer when it does not, so a slow
// third party can cost a test at most 5 s instead of its whole budget.
import {
  test as base,
  expect,
  type Browser,
  type BrowserContext,
  type Route,
} from "@playwright/test";

export const FONT_HOSTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
export const FONT_FETCH_TIMEOUT_MS = 5_000;

export async function boundedFontFetch(route: Route): Promise<void> {
  let response: Awaited<ReturnType<Route["fetch"]>> | undefined;
  try {
    response = await route.fetch({ timeout: FONT_FETCH_TIMEOUT_MS, maxRetries: 0 });
  } catch (error) {
    // the page renders in fallback fonts; say so, so a pattern of slow runs shows in the CI log
    console.warn(
      `[e2e fonts] ${route.request().url()} gave no answer in ${FONT_FETCH_TIMEOUT_MS} ms: ${String(error)}`,
    );
  }
  const css = route.request().resourceType() === "stylesheet";
  // an aborted stylesheet would log a console error and fail the console checks; an empty one does not
  const answer = response
    ? { response }
    : { status: 200, contentType: css ? "text/css" : "font/woff2", body: "" };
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
