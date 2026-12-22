// The drawn mouse pointer (Cursor.tsx). The page sets cursor: none, so wherever the drawn pointer is
// hidden, the visitor sees no mouse at all: that happened in a narrow desktop window (hidden by width)
// and over selects and checkboxes (treated as text fields).
import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

const ptr = ".cursor-ptr";

/**
 * The drawn pointer wakes on the first mouse move the page's script hears. A move made before that
 * script started is lost, so keep nudging the mouse until the page says the pointer is on.
 */
async function wake(page: Page) {
  let step = 0;
  await expect(async () => {
    step += 5;
    await page.mouse.move(40 + step, 40);
    expect(
      await page.evaluate(() => document.documentElement.classList.contains("cursor-on")),
    ).toBe(true);
  }).toPass();
}

test("a narrow desktop window still shows the pointer", async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto("/slowniczek");
  await wake(page);
  await page.mouse.move(200, 300);
  await expect(page.locator(ptr)).toBeVisible();
});

test("over a select and a checkbox the drawn pointer stays; over a text field the I-beam shows", async ({
  page,
}) => {
  await page.goto("/slowniczek");
  await wake(page);
  await page.locator("#slw-lvl").hover();
  await expect(page.locator(ptr)).not.toHaveClass(/texting/);
  await page.locator(".slw-consent input").hover();
  await expect(page.locator(ptr)).not.toHaveClass(/texting/);
  await page.locator("#slw-word").hover();
  await expect(page.locator(ptr)).toHaveClass(/texting/);
  expect(await page.locator("#slw-word").evaluate((el) => getComputedStyle(el).cursor)).toBe(
    "text",
  );
});

test("the dictionary has its own pointer, the rest of the site keeps the arrow", async ({
  page,
}) => {
  await page.goto("/slowniczek");
  await wake(page);
  await expect(page.locator(".cursor-nib")).toBeVisible();
  await expect(page.locator(".cursor-arrow")).toBeHidden();
  await page.goto("/");
  await wake(page);
  await expect(page.locator(".cursor-arrow")).toBeVisible();
  await expect(page.locator(".cursor-nib")).toBeHidden();
});

test("the system pointer is hidden only once the drawn one follows the mouse", async ({ page }) => {
  await page.goto("/slowniczek");
  const body = () => page.evaluate(() => getComputedStyle(document.body).cursor);
  const link = () =>
    page.evaluate(() => getComputedStyle(document.querySelector("main a")!).cursor);
  expect(await body()).toBe("auto");
  expect(await link()).toBe("pointer");
  await expect(page.locator(ptr)).toBeHidden();
  await wake(page);
  await expect(page.locator(ptr)).toBeVisible();
  expect(await body()).toBe("none");
  expect(await link()).toBe("none");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the visitor keeps the system pointer", async ({ page }) => {
    await page.goto("/slowniczek");
    await page.mouse.move(200, 300);
    expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).toBe("auto");
    await expect(page.locator(ptr)).toBeHidden();
  });
});
