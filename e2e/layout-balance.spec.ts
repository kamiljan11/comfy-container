import { expect, test } from "./fixtures";
import { measureBands, uneven } from "./balance";

/**
 * A page is one composed picture, not a list stuck to the left edge (Kamil, 25.12.2026). In every half
 * screen the free space on the left and on the right may differ by at most 8 % of the window. When a page
 * fails here, put what explains a title beside it, let a list fill its row (.fill-rows in site.css), or
 * set running text in the middle; an exception needs a reason in the list below.
 */

const SIZES = [
  { width: 1366, height: 800 },
  { width: 1920, height: 1080 },
];

const PAGES = [
  "/",
  "/uslugi",
  "/uslugi/ai-w-procesach",
  "/uslugi/szkolenia-ai-dla-firm",
  "/obszary/hr-i-rekrutacja",
  "/kontakt",
  "/o-mnie",
  "/cv",
  "/blog",
  "/case-studies",
  "/kurs",
  "/ksiazki",
  "/slowniczek",
  "/polityka-prywatnosci",
];

for (const size of SIZES) {
  for (const path of PAGES) {
    test(`${path} stands evenly at ${String(size.width)} px`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${path}?lang=pl`);
      const loaded = await page.evaluate(async () => {
        await document.fonts.ready;
        return [...document.fonts].some((f) => f.family.includes("Syne") && f.status === "loaded");
      });
      // Google gave no answer (fixtures.ts): titles then stand in another font, as wide as nobody sees them
      test.skip(!loaded, "the web fonts did not arrive");
      await expect(page.locator("h1").first()).toBeVisible();
      await expect
        .poll(async () => uneven(await measureBands(page), size.width), { timeout: 15_000 })
        .toEqual([]);
    });
  }
}

test("the measure sees a list stuck to the left edge", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.setContent(`
    <main style="max-width: 1200px; margin: 0 auto">
      <h1 style="max-width: 500px">A title with nothing beside it</h1>
      <ul style="max-width: 560px">${"<li>One line of the list, and half of the page is empty.</li>".repeat(60)}</ul>
    </main>`);
  const bands = await measureBands(page);
  expect(bands.length).toBeGreaterThan(2);
  expect(uneven(bands, 1366)).toHaveLength(bands.length);
});
