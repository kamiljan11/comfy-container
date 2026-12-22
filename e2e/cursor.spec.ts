// The drawn mouse pointer (Cursor.tsx). The page sets cursor: none, so wherever the drawn pointer is
// hidden, the visitor sees no mouse at all: that happened in a narrow desktop window (hidden by width)
// and over selects and checkboxes (treated as text fields).
import { test, expect } from "./fixtures";

const ptr = ".cursor-ptr";

test("a narrow desktop window still shows the pointer", async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 900 });
  await page.goto("/slowniczek");
  await page.mouse.move(200, 300);
  await expect(page.locator(ptr)).toBeVisible();
});

test("over a select and a checkbox the drawn pointer stays; over a text field the I-beam shows", async ({
  page,
}) => {
  await page.goto("/slowniczek");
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
  await page.mouse.move(300, 300);
  await expect(page.locator(".cursor-nib")).toBeVisible();
  await expect(page.locator(".cursor-arrow")).toBeHidden();
  await page.goto("/");
  // The drawn pointer of a new page wakes on the first mouse move it hears. Keep moving to a new
  // spot until it does: a move made before the page's script started is not heard, and a mouse
  // that stays at (300, 300) sends no move at all.
  let step = 0;
  await expect(async () => {
    step += 7;
    await page.mouse.move(320 + step, 340);
    await expect(page.locator(".cursor-arrow")).toBeVisible({ timeout: 500 });
  }).toPass();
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
  await page.mouse.move(200, 300);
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
