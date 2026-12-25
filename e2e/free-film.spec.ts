// The free course film is private until its premiere (src/lib/freeFilm.ts). Before it no page may send
// people there; from that moment on every page does, without a deploy. The browser's clock is ours: a
// page reached by a click inside the site asks the browser for the time, so both sides of the moment are
// tested whatever the real date is. What the server answers is compared with the real date (last test).
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { FREE_FILM_ID, FREE_FILM_PREMIERE, FREE_FILM_URL } from "../src/lib/freeFilm";

const GUIDE = "/blog/claude-od-zera-darmowy-kurs";
const MINUTE = 60_000;

async function openCourse(page: Page, now: number) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install({ time: now });
  await page.goto("/kurs/potwierdz?lang=pl");
  await page.waitForLoadState("networkidle");
  await page.locator('main a[href="/kurs"], .kurs-page a[href="/kurs"]').first().click();
  await expect(page.locator(".kurs-free-links a")).toBeVisible();
}

for (const width of [390, 1440]) {
  test(`/kurs at ${width}px: the date and the sign-up before the premiere, the film after`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await openCourse(page, FREE_FILM_PREMIERE - 10 * MINUTE);
    const link = page.locator(".kurs-free-links a");
    await expect(link).toHaveText("Darmowy kurs wychodzi 29 grudnia. Zapisz się na listę");
    await expect(page.locator(`a[href*="${FREE_FILM_ID}"]`)).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await link.click();
    await expect(page.locator("#zapis")).toBeInViewport();

    // the page stays open over the moment
    await page.clock.fastForward(11 * MINUTE);
    await expect(link).toHaveText("Obejrzyj darmowy kurs");
    await expect(link).toHaveAttribute("href", FREE_FILM_URL);
  });
}

test("/kurs opened after the premiere links the film", async ({ page }) => {
  await openCourse(page, FREE_FILM_PREMIERE);
  await expect(page.locator(".kurs-free-links a")).toHaveAttribute("href", FREE_FILM_URL);
});

test("the guide on the blog: a player that says the date before the premiere, and plays after it", async ({
  page,
}) => {
  await page.clock.install({ time: FREE_FILM_PREMIERE - 10 * MINUTE });
  await page.goto("/blog?lang=pl");
  await page.waitForLoadState("networkidle");
  await page.locator(`a[href="${GUIDE}"]`).first().click();
  await expect(page.locator(".post-video figcaption")).toContainText("29 grudnia o 11:00");
  await page.locator(".post-video-play").click();
  await expect(page.locator(".post-video-wait")).toContainText("29 grudnia o 11:00");
  await expect(page.locator(".post-video iframe")).toHaveCount(0);
  await expect(page.locator(`a[href*="${FREE_FILM_ID}"]`)).toHaveCount(0);

  await page.clock.fastForward(11 * MINUTE);
  await expect(page.locator(".post-video-play")).toBeVisible();
  expect(await page.locator(`a[href*="${FREE_FILM_ID}"]`).count()).toBeGreaterThan(20);
});

test("the server answers by the time of the request", async ({ request }) => {
  for (const path of ["/kurs", GUIDE]) {
    const out = Date.now() >= FREE_FILM_PREMIERE;
    const html = await (await request.get(path)).text();
    expect(new RegExp(`href="[^"]*${FREE_FILM_ID}`).test(html), path).toBe(out);
  }
});
