// One footer on every route (Kamil: most subpages had none). It is rendered by
// __root, so a page cannot forget it and none can have two.
import { test, expect } from "./fixtures";

// /ksiazki has the quiet form of it (e2e/reader-stranger.spec.ts)
const PAGES = [
  "/",
  "/o-mnie",
  "/uslugi",
  "/uslugi/integracje",
  "/obszary/dane-i-raporty",
  "/case-studies",
  "/blog",
  "/kontakt",
  "/claude",
  "/cv",
];

for (const path of PAGES) {
  test(`${path} ends with the site footer`, async ({ page }) => {
    await page.goto(`${path}?lang=pl`);
    await page.waitForLoadState("networkidle");
    const footer = page.locator("footer.sf");
    await expect(footer).toHaveCount(1);
    await expect(footer.locator('a[href="/uslugi/integracje"]')).toHaveCount(1);
    await expect(footer.locator('a[href="/cv"]')).toHaveCount(1);
    await expect(footer.locator('a[href="mailto:hello@kamiljan.com"]')).toHaveCount(1);
    await expect(footer.locator('a[href="https://www.youtube.com/@kamiljan11"]')).toHaveCount(1);
    // nothing on the page comes after it
    const last = await page.evaluate(() => {
      const f = document.querySelector("footer.sf");
      let n = f?.nextElementSibling;
      while (n && (getComputedStyle(n).position === "fixed" || n.tagName === "SCRIPT"))
        n = n.nextElementSibling;
      return n ? n.outerHTML.slice(0, 80) : null;
    });
    expect(last).toBeNull();
  });
}

test("the CV prints without the footer", async ({ page }) => {
  await page.goto("/cv?lang=pl");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("footer.sf")).toBeHidden();
});

test("the home contact block and the Person schema list YouTube", async ({ page }) => {
  await page.goto("/?lang=pl");
  // one in the home contact block, one in the footer
  await expect(page.locator('a[href="https://www.youtube.com/@kamiljan11"]')).toHaveCount(2);
  const sameAs = await page.evaluate(() =>
    [...document.querySelectorAll('script[type="application/ld+json"]')]
      .map((s) => s.textContent || "")
      .find((t) => t.includes('"sameAs"')),
  );
  expect(sameAs).toContain("https://www.youtube.com/@kamiljan11");
});
