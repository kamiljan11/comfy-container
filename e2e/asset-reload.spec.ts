// A page whose own CSS or JS answered 404 (the short window after a deploy) reloads by itself
// instead of staying unstyled until the visitor presses reload (src/lib/assetReload.ts).
import { test, expect } from "./fixtures";

test("a stylesheet that fails once is healed by one automatic reload", async ({ page }) => {
  let failed = 0;
  let healed = false;
  page.on("framenavigated", () => {
    // the second navigation of the main frame is the automatic reload
    if (failed > 0) healed = true;
  });
  await page.route("**/assets/*.css", async (route) => {
    // the first page load gets 404 for every stylesheet, as during the deploy window
    if (!healed) {
      failed += 1;
      await route.fulfill({ status: 404, body: "not found" });
      return;
    }
    await route.continue();
  });
  const warnings: string[] = [];
  page.on("console", (m) => {
    if (m.text().startsWith("[asset-reload]")) warnings.push(m.text());
  });

  await page.goto("/slowniczek");
  expect(failed).toBeGreaterThan(0);
  // the reload comes 2 s after the failure; then the page has its styles
  await expect
    .poll(
      () =>
        page
          .evaluate(() => (document.body ? getComputedStyle(document.body).fontFamily : ""))
          // the page is reloading under the question: ask again
          .catch(() => ""),
      { timeout: 15_000 },
    )
    .toContain("Inter");
  expect(warnings[0]).toContain("reloading in 2000 ms");
  expect(await page.evaluate(() => sessionStorage.getItem("asset-reload"))).toMatch(/^1:\d+$/);
});

test("a file that stays missing does not loop the page", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("asset-reload", `4:${Date.now()}`));
  await page.route("**/assets/*.css", (route) => route.fulfill({ status: 404, body: "not found" }));
  const warnings: string[] = [];
  page.on("console", (m) => {
    if (m.text().startsWith("[asset-reload]")) warnings.push(m.text());
  });
  let loads = 0;
  page.on("load", () => (loads += 1));
  await page.goto("/slowniczek");
  await expect.poll(() => warnings.join("\n")).toContain("giving up after 4 reloads");
  expect(loads).toBe(1);
});

test("a script that fails also triggers the reload", async ({ page }) => {
  await page.route("**/assets/*.js", (route) => route.fulfill({ status: 404, body: "not found" }));
  const warnings: string[] = [];
  page.on("console", (m) => {
    if (m.text().startsWith("[asset-reload]")) warnings.push(m.text());
  });
  await page.goto("/slowniczek");
  await expect
    .poll(() => warnings[0] ?? "")
    .toMatch(/\/assets\/.+\.js failed; reloading in 2000 ms/);
});

test("a healthy page is left alone", async ({ page }) => {
  const warnings: string[] = [];
  page.on("console", (m) => {
    if (m.text().startsWith("[asset-reload]")) warnings.push(m.text());
  });
  for (const route of ["/", "/slowniczek", "/kurs"]) {
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => sessionStorage.getItem("asset-reload")), route).toBeNull();
  }
  expect(warnings).toEqual([]);
});
