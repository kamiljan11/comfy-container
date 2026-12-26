// What stands around every page on a phone: the footer, the menu and the chat button, and the two pages
// of HomePage. Runs in the "mobile" project (Pixel 7, touch).
import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";

async function load(page: Page, route: string) {
  await page.goto(route);
  await page.waitForLoadState("networkidle");
}

const toEnd = (page: Page) =>
  page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
  });

test.describe("footer", () => {
  test("fits one screen, and every group opens with a tap", async ({ page }) => {
    await load(page, "/uslugi?lang=pl");
    const footer = page.locator("footer.sf");
    // it was 1530 px at 390 with every list open
    expect(await footer.evaluate((f) => f.getBoundingClientRect().height)).toBeLessThan(720);
    const folds = footer.locator(".sf-fold");
    await expect(folds).toHaveCount(4);
    for (const fold of await folds.all()) {
      const link = fold.locator("a").first();
      await expect(link).toBeHidden();
      await fold.locator("summary").tap();
      await expect(link).toBeVisible();
    }
  });

  test("the links are in the HTML that the server sends", async ({ request }) => {
    const html = await (await request.get("/uslugi?lang=pl")).text();
    const footer = html.slice(html.indexOf('<footer class="sf"'));
    for (const href of ["/uslugi/integracje", "/obszary/dane-i-raporty", "/slowniczek", "/cv"])
      expect(footer).toContain(`href="${href}`);
  });

  test("on a wide window the groups are open columns without a fold to press", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 800 });
    await load(page, "/uslugi?lang=pl");
    const footer = page.locator("footer.sf");
    for (const fold of await footer.locator(".sf-fold").all()) {
      await expect(fold).toHaveAttribute("open", "");
      await expect(fold.locator("a").first()).toBeVisible();
      await expect(fold.locator("summary")).toHaveCSS("pointer-events", "none");
      await expect(fold.locator("summary")).toHaveAttribute("tabindex", "-1");
    }
  });
});
