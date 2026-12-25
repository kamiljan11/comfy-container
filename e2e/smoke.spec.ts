// E2E smoke — minimalny test dymny: strona wstaje, renderuje sie, konsola czysta.
// Wymaga playwright.config.ts z ustawionym baseURL (dev server albo preview).
import { test, expect } from "./fixtures";

test("strona glowna wstaje i renderuje bez bledow konsoli", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto("/");
  await page.waitForLoadState("networkidle");

  // Cos sie wyrenderowalo (root nie jest pusty)
  await expect(page.locator("body")).not.toBeEmpty();
  await expect(page).toHaveTitle(/.+/);

  // Zero bledow JS/konsoli na starcie
  expect(errors, `Bledy konsoli:\n${errors.join("\n")}`).toHaveLength(0);
});

test("the home page stands without an error in a browser that cannot draw in 3D", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const draw = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      ...args: unknown[]
    ) {
      return /webgl/.test(String(args[0])) ? null : Reflect.apply(draw, this, args);
    } as typeof draw;
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const said = page.waitForEvent("console", (m) => m.text().includes("[hero] no WebGL"));
  await page.goto("/");
  await said;
  await expect(page.locator("h1")).toBeVisible();
  expect(errors).toEqual([]);
});
