// What a reader meets on a slow net: a word being looked for, and a link clicked after an early scroll.
import { expect, test } from "./fixtures";
import { expectAtItsStart } from "./readerPlace";

const CHAPTER = "/ksiazki/short/what-is-the-essence-of-suffering";
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: "pl-PL" });

test("a slow search says that it searches, and a late answer does not come back", async ({
  page,
}) => {
  // the book itself has not come down yet, so the word has to be asked from the server
  let release = () => {};
  const gate = new Promise<void>((go) => (release = go));
  let asked = 0;
  await page.route(/_serverFn/, async (r) => {
    asked++;
    await gate;
    await r.continue();
  });
  await page.goto(CHAPTER);
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  await page.locator(".rd-tool-contents").click();
  const field = page.getByRole("searchbox");
  await field.fill("breath");
  await page.getByRole("button", { name: "Szukaj" }).click();
  const line = page.locator(".rd-search-n");
  await expect(line).toHaveText("Szukam…");
  await field.fill("");
  await expect(line).toHaveText("");
  release();
  await page.waitForLoadState("networkidle");
  await expect(page.locator(".rd-hits")).toHaveCount(0);
  expect(asked).toBeGreaterThan(0);
});

test("after an early scroll the next page still opens at its top", async ({ page }) => {
  let release = () => {};
  const gate = new Promise<void>((go) => (release = go));
  await page.route(/\/assets\/.*\.js/, async (r) => {
    await gate;
    await r.continue();
  });
  await page.goto("/ksiazki/short", { waitUntil: "commit" });
  // a chapter: the lines after it lead to a place inside a page
  const link = page.locator('.rd-toc a:not([href*="#"])').last();
  await link.waitFor({ state: "attached" });
  await link.evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "center" }));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
  release();
  await page.waitForLoadState("networkidle");
  await link.click();
  await expect(page).not.toHaveURL(/\/ksiazki\/short(\?|$)/);
  await expectAtItsStart(page);
});
