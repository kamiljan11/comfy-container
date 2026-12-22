// /slowniczek/mapa: every entry as a point, links as lines (lib/slowniczek/graph.ts).
import { test, expect } from "./fixtures";

test("the map draws a point for every entry and explains a picked one", async ({ page }) => {
  await page.goto("/slowniczek");
  await page.getByRole("link", { name: /Zobacz mapę słów/ }).click();
  await expect(page).toHaveURL(/\/slowniczek\/mapa$/);
  await expect(page.getByRole("heading", { level: 1, name: "Mapa słów" })).toBeVisible();

  const total = Number(
    (await page.locator(".slw-map-reach").innerText()).match(/jest (\d+) haseł/)![1],
  );
  await expect(page.locator(".slw-map-dot")).toHaveCount(total);
  expect(total).toBeGreaterThan(600);

  // picking a point shows the entry and its neighbours; the rest steps back
  // dispatched, not aimed: a point can sit under the site's fixed header after Playwright scrolls to it
  await page.locator('.slw-map-dot[data-slug="rag"]').dispatchEvent("click");
  const card = page.locator(".slw-map-card");
  await expect(card.getByRole("heading", { name: "RAG" })).toBeVisible();
  await expect(card.getByRole("link", { name: "Otwórz hasło" })).toHaveAttribute(
    "href",
    "/slowniczek/rag",
  );
  expect(await card.locator(".slw-map-jump").count()).toBeGreaterThan(2);
  expect(await page.locator(".slw-map-dot.is-dim").count()).toBeGreaterThan(total / 2);

  // a neighbour in the list moves the choice, by keyboard too
  const first = card.locator(".slw-map-jump").first();
  const name = (await first.innerText()).trim();
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(card.locator("h2")).toHaveText(name);

  await card.getByRole("button", { name: "Odznacz" }).click();
  await expect(page.locator(".slw-map-dot.is-dim")).toHaveCount(0);
});

test("the search field picks an entry, and a category can be hidden", async ({ page }) => {
  await page.goto("/slowniczek/mapa");
  await page.getByLabel("Znajdź hasło na mapie").fill("halucynacja");
  await expect(page.locator(".slw-map-card h2")).toHaveText("halucynacja");
  await expect(page.locator('.slw-map-dot.is-on[data-slug="halucynacja"]')).toHaveCount(1);

  await page.locator(".slw-map-card").getByRole("button", { name: "Odznacz" }).click();
  await page.locator(".slw-map .slw-chip", { hasText: "Technologie" }).click();
  expect(await page.locator(".slw-map-dot.is-dim").count()).toBeGreaterThan(100);
});

test("?haslo= opens the map with that entry picked", async ({ page }) => {
  await page.goto("/slowniczek/mapa?haslo=api");
  await expect(page.locator(".slw-map-card h2")).toHaveText("API");
});

test("on a phone the map fits the screen and zooms inside its own frame", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/slowniczek/mapa");
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
  expect(await overflow()).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "Powiększ" }).click();
  expect(await overflow()).toBeLessThanOrEqual(1);
  const wider = await page
    .locator(".slw-map-scroll")
    .evaluate((el) => el.scrollWidth > el.clientWidth);
  expect(wider).toBe(true);
  const small = await page.$$eval(".slw-map .slw-btn, .slw-map .slw-chip span", (els) =>
    els.filter((el) => el.getBoundingClientRect().height < 44).map((el) => el.textContent),
  );
  expect(small).toEqual([]);
});
