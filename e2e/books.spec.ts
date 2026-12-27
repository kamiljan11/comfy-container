// The books live on /ksiazki only: the folded "Beyond work" aside was removed
// from /o-mnie (Kamil, 2026-09-21) and its flowing waves moved to the books page.
import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

test("/ksiazki has the flowing waves behind the books", async ({ page }) => {
  await page.goto("/ksiazki?lang=pl");
  await page.waitForLoadState("networkidle");
  const waves = page.locator(".books-page > .flow-waves .flow-wave");
  await expect(waves).toHaveCount(3);
  await expect(page.locator(".books-page > .flow-waves")).toHaveAttribute("aria-hidden", "true");
  // the waves sit behind the content: the download buttons stay clickable
  await expect(page.locator(".shelf-files a[download]").first()).toBeVisible();
  const z = await page.evaluate(
    () => getComputedStyle(document.querySelector(".books-page > .container")!).zIndex,
  );
  expect(z).toBe("1");
});

test("/o-mnie no longer carries the books aside", async ({ page }) => {
  await page.goto("/o-mnie?lang=pl");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#beyond, .flow-waves")).toHaveCount(0);
});

// Kamil, 25.12.2026: "this was meant to move, this flow"
const places = (page: Page) =>
  page
    .locator(".flow-wave")
    .evaluateAll((all) => all.map((w) => new DOMMatrix(getComputedStyle(w).transform).m41));
const resting = (page: Page) =>
  page.locator(".flow-waves").evaluate((w) => "rest" in (w as HTMLElement).dataset);

for (const [name, viewport] of [
  ["phone", { width: 390, height: 844 }],
  ["computer", { width: 1366, height: 768 }],
] as const) {
  test(`the waves flow on, ten seconds after loading and at the bottom of the page (${name})`, async ({
    page,
  }) => {
    test.slow();
    await page.setViewportSize(viewport);
    await page.goto("/ksiazki?lang=pl");
    await page.waitForTimeout(10_000);
    /** Every line on the screen has moved (one that nobody sees waits), and not all of them the same way. */
    const flows = async () => {
      const seen = await page.locator(".flow-wave").evaluateAll((all) =>
        all.map((w) => {
          const { top, bottom } = w.getBoundingClientRect();
          return bottom > 0 && top < window.innerHeight;
        }),
      );
      const before = await places(page);
      await page.waitForTimeout(1500);
      const by = (await places(page)).map((x, i) => x - before[i]).filter((_, i) => seen[i]);
      expect(by.length).toBeGreaterThan(1);
      for (const d of by) expect(Math.abs(d)).toBeGreaterThan(2);
      expect(new Set(by.map(Math.sign)).size).toBe(2);
    };
    if (name === "computer") await flows();
    // on a phone the waves lie under the last text: until one comes there they wait
    else expect(await resting(page)).toBe(true);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => resting(page)).toBe(false);
    await flows();
  });

  test(`the waves stand still for whoever asked for less motion (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/ksiazki?lang=pl");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(1000);
    const before = await places(page);
    await page.waitForTimeout(1500);
    expect(await places(page)).toEqual(before);
  });
}

test("the waves repeat without a jump: one turn is exactly one length of the drawing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/ksiazki?lang=pl");
  const turns = await page.locator(".flow-wave").evaluateAll((all) =>
    all.map((w) => {
      const [a] = w.getAnimations();
      const { duration, iterations } = a.effect!.getComputedTiming();
      a.pause();
      const at = (t: number) => {
        a.currentTime = t;
        return new DOMMatrix(getComputedStyle(w).transform).m41;
      };
      const turn = Math.abs(at(Number(duration) - 0.01) - at(0));
      // two drawings side by side fill the line
      return { iterations, off: Math.abs(turn - (w as HTMLElement).offsetWidth / 2) };
    }),
  );
  for (const t of turns) {
    expect(t.iterations).toBe(Infinity);
    expect(t.off).toBeLessThan(1);
  }
});
