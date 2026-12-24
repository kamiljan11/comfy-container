import { expect, test } from "./fixtures";

/** The "one day" section of the home page: the clock, playing, reduced motion, and the way down from the hero. */

test("the clock moves with the arrow keys and says what was going on", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?lang=en");
  const input = page.locator("#day").getByRole("slider", { name: "Time of day" });
  await expect(input).toHaveAttribute("aria-valuetext", /^21:30\. .*Agents at work: 29\./);
  await input.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(input).toHaveAttribute("aria-valuetext", /^21:20\./);
  await expect(page.locator(".day-clock")).toHaveText("21:20");
  await page.keyboard.press("Home");
  await expect(input).toHaveAttribute("aria-valuetext", /^00:00\./);
});

test("plays once by itself up to the busiest moment, and pauses", async ({ page }) => {
  await page.goto("/?lang=pl");
  const clock = page.locator(".day-clock");
  await expect(clock).toHaveText("21:30");
  await page.locator(".day-chart").scrollIntoViewIfNeeded();
  const pause = page.getByRole("button", { name: "Zatrzymaj" });
  await expect(pause).toBeVisible();
  await pause.click();
  const stopped = await clock.textContent();
  expect(stopped).not.toBe("21:30");
  await page.waitForTimeout(600);
  await expect(clock).toHaveText(stopped ?? "");
  await page.getByRole("button", { name: "Odtwórz dzień" }).click();
  await expect(clock).toHaveText("23:50", { timeout: 20_000 });
});

test("stands still when the reader asked for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?lang=pl");
  await page.locator(".day-chart").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await expect(page.locator(".day-clock")).toHaveText("21:30");
});

test("the figure in the hero leads down to the chart", async ({ page }) => {
  await page.goto("/?lang=en");
  await page.getByRole("link", { name: /tasks for AI agents in one day/ }).click();
  await expect(page.locator("#day h2")).toBeInViewport();
});
