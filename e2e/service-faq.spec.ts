import { expect, test } from "./fixtures";

/** The questions of a service or area page: two columns on a computer, every tile as tall as its own words. */

for (const { width, height } of [
  { width: 1366, height: 800 },
  { width: 1920, height: 1080 },
]) {
  for (const path of ["/uslugi/ai-w-procesach", "/obszary/hr-i-rekrutacja"]) {
    test(`${path} at ${String(width)} px: an opened question leaves the others their height`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${path}?lang=pl`);
      await page.waitForLoadState("networkidle");
      const tiles = page.locator(".sl-faq-item");
      const closedHeights = () =>
        tiles.evaluateAll((els) =>
          els
            .filter((el) => !(el as HTMLDetailsElement).open)
            .map((el) => {
              const summary = el.querySelector("summary");
              return Math.round(el.getBoundingClientRect().height - (summary?.offsetHeight ?? 0));
            }),
        );
      // the first is open from the start; a closed tile is its question and the border, nothing more
      await expect(tiles.first()).toHaveAttribute("open", "");
      expect(Math.max(...(await closedHeights()))).toBeLessThanOrEqual(2);

      const second = page.locator(".sl-faq-col").nth(1).locator(".sl-faq-item").first();
      await second.locator("summary").click();
      await expect(second).toHaveAttribute("open", "");
      expect(Math.max(...(await closedHeights()))).toBeLessThanOrEqual(2);
      const [a, b] = await Promise.all([tiles.first().boundingBox(), second.boundingBox()]);
      expect(b?.y).toBeCloseTo(a?.y ?? 0, 0);
      expect(b?.x ?? 0).toBeGreaterThan((a?.x ?? 0) + (a?.width ?? 0));
    });
  }
}

test("Tab goes through the questions in the order they are written", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.goto("/uslugi/ai-w-procesach?lang=pl");
  await page.waitForLoadState("networkidle");
  const ids = await page.locator(".sl-faq-item").evaluateAll((els) => els.map((el) => el.id));
  expect(ids).toEqual(ids.map((_, i) => `faq-${String(i + 1)}`));
  await page.locator("#faq-1 summary").focus();
  for (const id of ids.slice(1)) {
    await page.keyboard.press("Tab");
    await expect(page.locator(`#${id} summary`)).toBeFocused();
  }
});
