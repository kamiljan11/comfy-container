// Without its store the guru is switched off (ADR 0020): the pages of the books show nothing of it and
// work as before. With it: e2e-guru/, playwright.guru.config.ts.
import { expect, test } from "./fixtures";

for (const path of ["/ksiazki", "/ksiazki/short", "/ksiazki/short/what-is-consciousness"])
  test(`no guru on ${path} while it is off`, async ({ page }) => {
    const opened = page.waitForResponse((r) => r.url().includes("_serverFn"));
    await page.goto(path);
    await opened;
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.getByText(/Guru/)).toHaveCount(0);
  });
