// The page-turning pictures of the printed pages on /ksiazki (ADR 0005, narrowed by ADR 0019): wide screens
// only, and nothing of them is fetched before a click. The text reader has its own spec (reader.spec.ts).
import { expect, test } from "./fixtures";

const SHOW = "Pokaż wersję skróconą";

test("turns pages by button and keyboard, switches books and loads only nearby pages", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const pictures: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/books/pages/")) pictures.push(r.url());
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/ksiazki?lang=pl");
  await page.waitForLoadState("networkidle");
  expect(pictures).toEqual([]);

  await page.getByRole("button", { name: SHOW }).click();
  const count = page.locator(".bf-count");
  await expect(count).toHaveText(/^Strona 1 \/ \d+$/);
  const withSrc = await page.locator(".bf-page img").count();
  expect(withSrc).toBeGreaterThan(0);
  expect(withSrc).toBeLessThanOrEqual(12);

  await page.getByRole("button", { name: "Następna strona" }).click();
  await expect(count).not.toHaveText(/^Strona 1 /);
  await page.locator(".bf-stage").focus();
  // go far enough that the cover leaves the loaded window (WINDOW = 4)
  for (let i = 0; i < 4; i++) {
    const at = await count.textContent();
    await page.keyboard.press("ArrowRight");
    await expect(count).not.toHaveText(at ?? "");
  }
  await expect(page.locator('.bf-page img[src$="/short/p-001.webp"]')).toHaveCount(0);

  await page.getByRole("button", { name: "Pokaż pełny przewodnik" }).click();
  await expect(count).toHaveText(/^Strona 1 \/ \d+$/);
  await expect(page.locator('.bf-page img[src$="/full/p-001.webp"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("a crash inside the flipbook shows the fallback and keeps the reader and the files", async ({
  page,
}) => {
  // make the flipbook throw while rendering: its first call to matchMedia
  // (the reduced-motion check) fails, and only when called from BookFlip
  await page.addInitScript(() => {
    const real = window.matchMedia.bind(window);
    window.matchMedia = (q: string) => {
      if (q.includes("reduced-motion") && /BookFlip/.test(new Error().stack ?? "")) {
        throw new Error("test crash");
      }
      return real(q);
    };
  });
  const logged: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") logged.push(m.text());
  });
  await page.goto("/ksiazki?lang=pl");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: SHOW }).click();
  await expect(page.locator(".books-reader-error")).toContainText("Podgląd stron nie wczytał się");
  await expect(page.getByRole("link", { name: /^PDF/ }).first()).toBeVisible();
  expect(logged.some((t) => t.includes("[books] flipbook crashed"))).toBe(true);
});
