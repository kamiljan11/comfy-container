// The tools of an e-reader (ADR 0023). Kamil, 25.12.2026: bookmarks, the size of the letters, auto-scroll "and
// other things an e-book needs"; the size was there, but behind a small "Aa" he did not find.
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const CHAPTER = "/ksiazki/short/what-is-spirituality";
const PHONE = { width: 390, height: 844 };

test.use({ viewport: PHONE, hasTouch: true, locale: "pl-PL" });

/** A reader who has been here before: the hint of the first visit is gone. */
const known = (page: Page) => page.addInitScript(() => localStorage.setItem("kj-reader-hint", "1"));
const start = async (page: Page, path = `${CHAPTER}?lang=pl`) => {
  await page.goto(path);
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
};

for (const width of [320, 390, 768, 1366])
  test(`the tools are in sight and large enough at ${width} px`, async ({ page }) => {
    await known(page);
    await page.setViewportSize({ width, height: width < 700 ? 844 : 768 });
    await start(page);
    const bar = page.locator(".rd-bar");
    const names = await bar
      .locator("a, button")
      .evaluateAll((all) =>
        all.filter((el) => el.getClientRects().length).map((el) => el.getAttribute("aria-label")),
      );
    for (const name of ["Spis treści", "Tekst i kolory", "Mniejsze litery", "Większe litery"])
      expect(names).toContain(name);
    expect(names).toContain("Więcej narzędzi");
    const boxes = await bar.locator("a, button").evaluateAll((all) =>
      all
        .filter((el) => el.getClientRects().length)
        .map((el) => el.getBoundingClientRect())
        .map((r) => ({ w: r.width, h: r.height, left: r.left, right: r.right, bottom: r.bottom })),
    );
    for (const [i, b] of boxes.entries()) {
      expect(b.w).toBeGreaterThanOrEqual(44);
      expect(b.h).toBeGreaterThanOrEqual(44);
      expect(b.right).toBeLessThanOrEqual(width);
      if (i > 0) expect(b.left).toBeGreaterThanOrEqual(boxes[i - 1].right - 0.5);
    }
    // a word under every sign, where there is room for it
    const words = bar.locator(".rd-word");
    if (width >= 900) for (const word of await words.all()) await expect(word).toBeVisible();
    else await expect(words.first()).toBeHidden();
    await expect(bar.locator(".rd-where")).toContainText("do końca rozdziału");
  });

test("A+ and A− change the letters in one tap and keep the paragraph", async ({ page }) => {
  await known(page);
  await start(page, `${CHAPTER}?lang=pl#b8`);
  const px = () => page.locator("#b2").evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const top = () => page.locator("#b8").evaluate((el) => el.getBoundingClientRect().top);
  await expect.poll(top).toBeLessThan(120);
  const before = await px();
  await page.getByRole("button", { name: "Większe litery" }).click();
  expect(await px()).toBeCloseTo(before * 1.12, 1);
  expect(Math.abs(await top())).toBeLessThan(120);
  await page.getByRole("button", { name: "Mniejsze litery" }).click();
  await page.getByRole("button", { name: "Mniejsze litery" }).click();
  expect(await px()).toBeCloseTo(before * 0.92, 1);
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Mniejsze litery" }).click();
  await expect(page.getByRole("button", { name: "Mniejsze litery" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("the first visit is told about the bar once, and never again", async ({ page }) => {
  const hint = page.locator(".rd-hint");
  await start(page);
  await expect(hint).toContainText("Na dole są narzędzia");
  await hint.getByRole("button", { name: "Rozumiem" }).click();
  await expect(hint).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  await expect(hint).toHaveCount(0);

  // whoever just reads on does not have to send it away
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(hint).toBeVisible();
  await page.mouse.wheel(0, 1600);
  await expect(hint).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("kj-reader-hint"))).toBe("1");
});

test("the search opens with the cursor in its field, and more tools have names", async ({
  page,
}) => {
  await known(page);
  await start(page);
  await page.getByRole("button", { name: "Znajdź słowo w książce" }).click();
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Więcej narzędzi" }).click();
  const more = page.getByRole("dialog", { name: "Więcej narzędzi" });
  await expect(more).toContainText(/Do końca książki: około .+ czytania/);
  await expect(more.getByRole("link", { name: /^EPUB/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Więcej narzędzi" })).toBeFocused();
});
