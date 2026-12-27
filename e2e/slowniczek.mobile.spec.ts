// /slowniczek on a phone (mobile project, Pixel 7): no sideways scroll, touch targets, and the PWA:
// manifest, service worker limited to /slowniczek, and reading offline after the first visit (ADR 0013).
import { test, expect } from "./fixtures";

for (const route of ["/slowniczek", "/slowniczek/data-odciecia-wiedzy"]) {
  test(`${route} does not scroll sideways`, async ({ page }) => {
    await page.goto(route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

test("buttons and letters are at least 44 px tall", async ({ page }) => {
  await page.goto("/slowniczek");
  const small = () =>
    page.$$eval(
      ".slw-btn, .slw-letters a, .slw-chip span, .slw-copy, .slw-tile, .slw-back",
      (els) =>
        els
          .map((e) => ({ text: e.textContent, height: e.getBoundingClientRect().height }))
          .filter((e) => e.height < 44),
    );
  // the card of the day slides in for 0.28 s, once more when the browser draws its own word of the day;
  // while it moves, a 44 px button measures 43.99994
  await expect.poll(small).toEqual([]);
});

test("the manifest is valid and limited to /slowniczek", async ({ page, request }) => {
  await page.goto("/slowniczek");
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  expect(href).toBe("/slowniczek.webmanifest");
  const m = await (await request.get(href!)).json();
  expect(m.scope).toBe("/slowniczek");
  expect(m.start_url).toBe("/slowniczek");
  expect(m.icons.map((i: { sizes: string }) => i.sizes)).toEqual(
    expect.arrayContaining(["192x192", "512x512"]),
  );
});

test("other pages get no manifest", async ({ page }) => {
  await page.goto("/kontakt");
  await expect(page.locator('link[rel="manifest"]')).toHaveCount(0);
});

test("after one visit the dictionary and its entries open offline", async ({ page, context }) => {
  await page.goto("/slowniczek");
  const scope = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return reg.scope;
  });
  expect(scope).toMatch(/\/slowniczek$/);
  // wait until the worker has stored the entry pages it was handed
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const c = await caches.open("slw-pages-v1");
          return (await c.keys()).length;
        }),
      { timeout: 20_000 },
    )
    .toBeGreaterThanOrEqual(17);

  await context.setOffline(true);
  // the map was never opened online: the worker stored it with the entries
  await page.goto("/slowniczek/mapa");
  await expect(page.getByRole("heading", { level: 1, name: "Mapa słów" })).toBeVisible();
  await page.getByLabel("Znajdź hasło na mapie").fill("RAG");
  await expect(page.locator(".slw-map-card h2")).toHaveText("RAG");
  await page.goto("/slowniczek/rag");
  await expect(page.getByRole("heading", { level: 1, name: "RAG" })).toBeVisible();
  await expect(page.getByText("Jesteś offline")).toBeVisible();
  await page.goto("/slowniczek");
  await page.getByLabel("Szukaj słowa").fill("webhook");
  await expect(page.locator(".slw-item-head").first()).toHaveText("webhook");
  await context.setOffline(false);
});
