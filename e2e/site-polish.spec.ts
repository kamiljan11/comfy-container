// Shared parts of the subpages, pinned after the review of 24.12.2026: each test holds a fault that
// a visitor could see then.
import { test, expect } from "./fixtures";

test("header: every top item stays on one line and the bar never overflows", async ({ page }) => {
  await page.goto("/kontakt?lang=pl");
  for (const lang of ["pl", "en"]) {
    await page.goto(`/kontakt?lang=${lang}`);
    await page.waitForLoadState("networkidle");
    for (const width of [1001, 1060, 1150, 1200, 1240, 1279, 1280, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const seen = await page.evaluate(() => {
        const nav = document.querySelector("nav.nav");
        const parts = [".nav-sig-wrap", ".nav-links", ".nav-right"].map((s) =>
          document.querySelector(s)?.getBoundingClientRect(),
        );
        return {
          wrapped: [
            ...document.querySelectorAll<HTMLElement>(".nav-links > li > a, .nav-dd-btn, .nav-cta"),
          ]
            .filter((e) => e.getClientRects().length > 1 || e.offsetHeight > 46)
            .map((e) => e.textContent),
          over: nav ? nav.scrollWidth - nav.clientWidth : -1,
          gapLeft: (parts[1]?.left ?? 0) - (parts[0]?.right ?? 0),
          gapRight: (parts[2]?.left ?? 0) - (parts[1]?.right ?? 0),
        };
      });
      const at = `${lang} ${String(width)}`;
      expect(seen.wrapped, at).toEqual([]);
      expect(seen.over, at).toBeLessThanOrEqual(0);
      expect(seen.gapLeft, at).toBeGreaterThanOrEqual(8);
      expect(seen.gapRight, at).toBeGreaterThanOrEqual(8);
    }
  }
});

test("header: an open menu lies fully on the screen", async ({ page }) => {
  await page.goto("/kontakt?lang=pl");
  await page.waitForLoadState("networkidle");
  for (const width of [1001, 1100, 1200, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const id of ["services", "areas", "knowledge", "about"]) {
      await page.locator(`[aria-controls="dd-${id}"]`).click();
      const panel = page.locator(`#dd-${id}`);
      await expect(panel).toHaveCSS("opacity", "1");
      const box = await panel.boundingBox();
      const at = `${id} at ${String(width)}`;
      expect(box?.x ?? -1, at).toBeGreaterThanOrEqual(0);
      expect((box?.x ?? 0) + (box?.width ?? 0), at).toBeLessThanOrEqual(width);
    }
  }
});

test("an unknown address speaks the reader's language and leads somewhere", async ({ page }) => {
  const res = await page.goto("/nie-ma-takiej?lang=pl");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tej strony tu nie ma");
  await expect(page.locator(".msg-link")).toHaveCount(5);
  await page.goto("/uslugi/nie-ma-takiej?lang=en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page is not here");
  await page.locator('.msg-link[href="/uslugi"]').click();
  await expect(page).toHaveURL(/\/uslugi/);
});

test("case studies end in the page's language, with a way to the consultation", async ({
  page,
}) => {
  await page.goto("/case-studies?lang=pl");
  const end = page.locator(".cs-cta");
  await expect(end.locator("h2")).toContainText("przypomina Twoją firmę");
  await expect(end.locator('a[href="/kontakt"]')).toHaveText("Umów bezpłatną konsultację");
});

test("/claude offers the short ways in, and they lead to real sections", async ({ page }) => {
  await page.goto("/claude?lang=pl");
  const links = page.locator(".ai-short a");
  await expect(links).toHaveCount(3);
  for (const href of await links.evaluateAll((a) => a.map((x) => x.getAttribute("href") ?? "")))
    await expect(page.locator(href)).toHaveCount(1);
});

test("phone: the closing section shows its heading before the form", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/uslugi/integracje?lang=pl");
  const [title, form] = await Promise.all([
    page.locator("#sl-cta-h").boundingBox(),
    page.locator(".sl-cta-card").boundingBox(),
  ]);
  expect(title?.y ?? 0).toBeLessThan(form?.y ?? 0);
});

test("phone: the thank-you after a sent form is on screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/kontakt?lang=pl");
  await page.waitForLoadState("networkidle");
  // the real server function never runs: nothing here may send a lead
  await page.route("**/_serverFn/**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: '{"result":{"ok":true}}' }),
  );
  const form = page.locator(".kontakt-form");
  await form.locator('input[name="name"]').fill("E2E");
  await form.locator('input[name="email"]').fill("e2e@example.com");
  await form.locator('textarea[name="message"]').fill("Sprawdzam podziękowanie po wysłaniu.");
  await form.locator('button[type="submit"]').click();
  const done = page.locator(".kontakt-done");
  await expect(done).toBeFocused();
  await expect(done).toBeInViewport();
});

for (const path of ["/uslugi", "/obszary", "/kontakt", "/cv", "/claude", "/case-studies"]) {
  test(`${path} has one main landmark`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("main")).toHaveCount(1);
  });
}
