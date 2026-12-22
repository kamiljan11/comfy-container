// "Wiedza" menu (Kamil 21.12): the course, the AI dictionary and the book live
// under one header group instead of inside "O mnie".
import { test, expect } from "./fixtures";

test("desktop: Wiedza opens with the course, the dictionary and the book", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/?lang=pl");
  const btn = page.locator('button[aria-controls="dd-knowledge"]');
  await expect(btn).toHaveText("Wiedza");
  await btn.click();
  const panel = page.locator("#dd-knowledge");
  await expect(panel).toHaveClass(/open/);
  await expect(panel.locator("a")).toHaveCount(3);
  for (const href of ["/kurs", "/slowniczek", "/ksiazki"])
    await expect(panel.locator(`a[href="${href}"]`)).toBeVisible();
  // the same pages are gone from "O mnie"
  await expect(
    page.locator(
      '#dd-about a[href="/kurs"], #dd-about a[href="/slowniczek"], #dd-about a[href="/ksiazki"]',
    ),
  ).toHaveCount(0);
  await panel.locator('a[href="/slowniczek"]').click();
  await expect(page).toHaveURL(/\/slowniczek/);
});

test("the header bar never overflows: the groups move into the sheet at 1000px", async ({
  page,
}) => {
  for (const width of [770, 800, 900, 1000, 1001, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/?lang=pl");
    const over = await page.evaluate(() => {
      const nav = document.querySelector("nav.nav");
      return nav ? nav.scrollWidth - nav.clientWidth : -1;
    });
    expect(over, `width ${String(width)}`).toBeLessThanOrEqual(0);
    // at 1000px and below the groups move into the menu sheet
    await expect(page.locator(".hamburger")).toBeVisible({ visible: width <= 1000 });
  }
});

test("phone: the menu sheet has a Wiedza group with the three pages", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/?lang=pl");
  await page.locator('button[aria-controls="site-menu"]').click();
  const toggle = page.locator('button[aria-controls="mm-knowledge"]');
  await expect(toggle).toHaveText("Wiedza");
  await toggle.click();
  const sub = page.locator("#mm-knowledge");
  await expect(sub.locator("a")).toHaveCount(3);
  await expect(sub.locator('a[href="/ksiazki"]')).toHaveText("Książka o praktycznej duchowości");
});

test("footer has a Wiedza column, in English as Knowledge", async ({ page }) => {
  await page.goto("/?lang=pl");
  const col = page.locator('footer.sf nav[aria-label="Wiedza"]');
  await expect(col.locator("a")).toHaveCount(3);
  await page.goto("/?lang=en");
  await expect(page.locator('footer.sf nav[aria-label="Knowledge"] a')).toHaveCount(3);
});

test("footer labels stay at most two lines from 1025px up", async ({ page }) => {
  for (const width of [1030, 1100, 1200, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/?lang=pl");
    const tall = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("footer.sf .sf-col a, footer.sf .sf-cta")]
        .map((a) => {
          const lh = parseFloat(getComputedStyle(a).lineHeight) || 20;
          return {
            t: a.textContent?.trim(),
            lines: Math.round(a.getBoundingClientRect().height / lh),
          };
        })
        .filter((a) => a.lines > 2),
    );
    expect(tall, `width ${String(width)}`).toEqual([]);
  }
});
