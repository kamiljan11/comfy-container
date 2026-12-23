// /slowniczek/mapa: every entry as a point, links as lines (lib/slowniczek/graph.ts).
import type { Page } from "@playwright/test";
import { test, expect, newBoundedContext } from "./fixtures";

/**
 * Clicks `offset` screen pixels to the right of an entry's point. The point is scrolled to the
 * middle of the window first, so it is not under the site's fixed header.
 */
async function tapNear(page: Page, slug: string, offset: number) {
  const dot = page.locator(`.slw-map-dot[data-slug="${slug}"]`);
  // retried: right after a move between pages the router still scrolls the window, and a click
  // aimed at the old position misses the map
  await expect(async () => {
    await dot.evaluate((el) =>
      el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }),
    );
    const box = (await dot.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2 + offset, box.y + box.height / 2);
    await expect(page.locator(".slw-map-dot.is-on")).toHaveCount(1, { timeout: 500 });
  }).toPass();
}

test("the map draws a point for every entry and explains a picked one", async ({ page }) => {
  await page.goto("/slowniczek");
  await page.getByRole("link", { name: /Zobacz mapę słów/ }).click();
  await expect(page).toHaveURL(/\/slowniczek\/mapa(\?|$)/);
  await expect(page.getByRole("heading", { level: 1, name: "Mapa słów" })).toBeVisible();

  const total = Number(
    (await page.locator(".slw-map-reach").innerText()).match(/jest (\d+) haseł/)![1],
  );
  await expect(page.locator(".slw-map-dot")).toHaveCount(total);
  expect(total).toBeGreaterThan(600);

  // picking a point shows the entry and its neighbours; the rest steps back
  await tapNear(page, "rag", 0);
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
  // the keyboard stays with the card instead of falling back to the top of the page
  await expect(card.locator("h2")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".slw-map-dot.is-dim")).toHaveCount(0);
  await tapNear(page, "rag", 0);

  await card.getByRole("button", { name: "Odznacz" }).click();
  await expect(page.locator(".slw-map-dot.is-dim")).toHaveCount(0);
});

test("the search field picks an entry, and a category can be hidden", async ({ page }) => {
  await page.goto("/slowniczek/mapa");
  // typed key by key: "prompt" is an entry on the way to "prompt injection", and the keyboard
  // must stay in the field
  const find = page.getByLabel("Znajdź hasło na mapie");
  await find.pressSequentially("prompt injection");
  await expect(find).toBeFocused();
  await expect(page.locator(".slw-map-card h2")).toHaveText("prompt injection");
  await find.fill("halucynacja");
  await expect(page.locator(".slw-map-card h2")).toHaveText("halucynacja");
  await expect(page.locator('.slw-map-dot.is-on[data-slug="halucynacja"]')).toHaveCount(1);

  await page.locator(".slw-map-card").getByRole("button", { name: "Odznacz" }).click();
  await page.locator(".slw-map .slw-chip", { hasText: "Technologie" }).click();
  expect(await page.locator(".slw-map-dot.is-dim").count()).toBeGreaterThan(100);

  // hiding the category of the picked entry closes its card
  await find.fill("API");
  await expect(page.locator(".slw-map-card h2")).toHaveText("API");
  const apiCategory = (await page.locator(".slw-map-meta").innerText()).split(" · ")[0];
  const box = page.locator(".slw-map .slw-chip", { hasText: apiCategory }).locator("input");
  await box.focus();
  await page.keyboard.press("Space");
  await expect(page.locator(".slw-map-card h2")).toHaveCount(0);
  await expect(box).toBeFocused(); // the keyboard stays on the box that was just changed

  // asked for by name, the word comes back together with its category, and after Esc the
  // keyboard is in the search field again
  await find.fill("");
  await find.fill("API");
  await expect(page.locator(".slw-map-card h2")).toHaveText("API");
  await expect(page.locator('.slw-map-dot.is-on[data-slug="api"]')).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(find).toBeFocused();

  await find.fill("qqqzzz");
  await expect(page.locator(".slw-map-find .slw-hint")).toContainText("Nie ma takiego hasła");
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
  // at the smallest size only the picked entry is named; the hubs get their names one step in
  await expect(page.locator(".slw-map-name:visible")).toHaveCount(0);
  await page.getByRole("button", { name: "Powiększ" }).click();
  expect(await page.locator(".slw-map-name:visible").count()).toBeGreaterThan(5);
  expect(await overflow()).toBeLessThanOrEqual(1);
  const wider = await page
    .locator(".slw-map-scroll")
    .evaluate((el) => el.scrollWidth > el.clientWidth);
  expect(wider).toBe(true);
  // a finger does not have to hit the point itself: a tap 6 px beside it picks it, and the card
  // with the entry comes into view
  // (zoomed in: at the smallest size the points of a phone-wide map lie 4 px apart)
  await page.getByRole("button", { name: "Powiększ" }).click();
  await page.getByRole("button", { name: "Powiększ" }).click();
  await tapNear(page, "halucynacja", 6);
  await expect(page.locator(".slw-map-card h2")).toHaveText("halucynacja");
  await expect(page.locator(".slw-map-card h2")).toBeInViewport();
  // at the last step the button stays focusable and says so, instead of dropping the keyboard
  const plus = page.getByRole("button", { name: "Powiększ" });
  await plus.focus();
  await page.keyboard.press("Enter");
  await expect(plus).toHaveAttribute("aria-disabled", "true");
  await expect(plus).toBeFocused();
  await expect(page.locator(".slw-map-zoom-n")).toHaveText("Powiększenie 4 z 4");
  const small = await page.$$eval(
    ".slw-map .slw-btn, .slw-map .slw-chip span, .slw-map-jump",
    (els) => els.filter((el) => el.getBoundingClientRect().height < 44).map((el) => el.textContent),
  );
  expect(small).toEqual([]);
});

/** Where a point is drawn now, in map units. */
const placeOf = (page: Page, slug: string) =>
  page
    .locator(`.slw-map-dot[data-slug="${slug}"]`)
    .evaluate((el) => [Number(el.getAttribute("cx")), Number(el.getAttribute("cy"))]);

test("the map swings when it opens and comes back to the same places", async ({ page }) => {
  // the swing takes about a second, so it is recorded in the page instead of being caught by polling
  await page.addInitScript(() => {
    const seen = { far: 0 };
    Object.assign(window, { __mapSwing: seen });
    new MutationObserver((changes) => {
      for (const change of changes) {
        const el = change.target as Element;
        if (el.getAttribute("data-slug") !== "rag") continue;
        const [x, y] = el.getAttribute("data-rest")!.split(" ").map(Number);
        const far = Math.hypot(
          Number(el.getAttribute("cx")) - x,
          Number(el.getAttribute("cy")) - y,
        );
        seen.far = Math.max(seen.far, far);
      }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["cx", "cy"] });
  });
  await page.goto("/slowniczek/mapa");
  const dot = page.locator('.slw-map-dot[data-slug="rag"]');
  const rest = (await dot.getAttribute("data-rest"))!.split(" ").map(Number);
  // the links as the server drew them, before any motion
  const served = await (await page.request.get("/slowniczek/mapa")).text();
  const lines = served.match(/class="slw-map-lines" d="([^"]+)"/)![1];
  // the first breath: the point leaves its place...
  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as { __mapSwing: { far: number } }).__mapSwing.far),
    )
    .toBeGreaterThan(1);
  // ...and ends exactly where the layout put it, with the links drawn as at the start
  await expect.poll(() => placeOf(page, "rag"), { timeout: 10_000 }).toEqual(rest);
  // (one point can pass through its place while the rest still swings, so the links are awaited too)
  await expect
    .poll(async () => (await page.locator(".slw-map-lines").getAttribute("d")) === lines, {
      timeout: 10_000,
    })
    .toBe(true);
  expect(await placeOf(page, "rag")).toEqual(rest);
});

test("with reduced motion the map does not move", async ({ browser }) => {
  const context = await newBoundedContext(browser, { reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/slowniczek/mapa");
  const dot = page.locator('.slw-map-dot[data-slug="rag"]');
  const rest = (await dot.getAttribute("data-rest"))!.split(" ").map(Number);
  // hovering works (it is not motion), so the page has taken over; the point never left its place
  await dot.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await dot.hover();
  await expect(page.locator('.slw-map-dot.is-hover[data-slug="rag"]')).toHaveCount(1);
  for (let i = 0; i < 5; i++) {
    expect(await placeOf(page, "rag")).toEqual(rest);
    await page.waitForTimeout(60);
  }
  await context.close();
});

test("the mouse shows the links of a point and can drag it; a drag is not a pick", async ({
  page,
}) => {
  await page.goto("/slowniczek/mapa");
  const dot = page.locator('.slw-map-dot[data-slug="rag"]');
  const rest = (await dot.getAttribute("data-rest"))!.split(" ").map(Number);
  await expect.poll(() => placeOf(page, "rag"), { timeout: 10_000 }).toEqual(rest);
  await dot.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));

  // resting on a point: it is marked, its links are drawn, the rest steps back, nothing is picked
  const box = (await dot.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await expect(page.locator('.slw-map-dot.is-hover[data-slug="rag"]')).toHaveCount(1);
  await expect(page.locator(".slw-map-lines-on")).toHaveCount(1);
  expect(await page.locator(".slw-map-dot.is-far").count()).toBeGreaterThan(300);
  await expect(page.locator(".slw-map-card h2")).toHaveCount(0);

  // dragging: the point follows the mouse and a linked point comes along
  const neighbour = await page.evaluate(() => {
    const on = document.querySelector(".slw-map-lines-on")!.getAttribute("d")!;
    const [, nx, ny] = on.match(/L([\d.]+) ([\d.]+)/)!;
    const hit = [...document.querySelectorAll(".slw-map-dot")].find(
      (el) => el.getAttribute("data-rest") === `${nx} ${ny}`,
    )!;
    return hit.getAttribute("data-slug")!;
  });
  // its place at rest comes from the layout, not from where it happens to be while the map swings
  const neighbourRest = (await page
    .locator(`.slw-map-dot[data-slug="${neighbour}"]`)
    .getAttribute("data-rest"))!
    .split(" ")
    .map(Number);
  await expect.poll(() => placeOf(page, neighbour), { timeout: 10_000 }).toEqual(neighbourRest);
  await page.mouse.down();
  await page.mouse.move(x + 40, y + 30, { steps: 8 });
  await expect
    .poll(async () => {
      const [px, py] = await placeOf(page, "rag");
      return Math.hypot(px - rest[0], py - rest[1]);
    })
    .toBeGreaterThan(20);
  await expect
    .poll(async () => {
      const [px, py] = await placeOf(page, neighbour);
      return Math.hypot(px - neighbourRest[0], py - neighbourRest[1]);
    })
    .toBeGreaterThan(1);
  await page.mouse.up();
  // let go: no entry got picked, and everything returns
  await expect(page.locator(".slw-map-card h2")).toHaveCount(0);
  await expect(page.locator(".slw-map-dot.is-on")).toHaveCount(0);
  await expect.poll(() => placeOf(page, "rag"), { timeout: 10_000 }).toEqual(rest);
  await expect.poll(() => placeOf(page, neighbour), { timeout: 10_000 }).toEqual(neighbourRest);

  // a plain click still picks, and the picked entry draws its linked points towards itself for a
  // moment (recorded in the page: the pull lasts about a second)
  await page.evaluate((slug) => {
    const el = document.querySelector(`.slw-map-dot[data-slug="${slug}"]`)!;
    const [rx, ry] = el.getAttribute("data-rest")!.split(" ").map(Number);
    const seen = { far: 0 };
    Object.assign(window, { __mapPull: seen });
    new MutationObserver(() => {
      const far = Math.hypot(
        Number(el.getAttribute("cx")) - rx,
        Number(el.getAttribute("cy")) - ry,
      );
      seen.far = Math.max(seen.far, far);
    }).observe(el, { attributes: true, attributeFilter: ["cx", "cy"] });
  }, neighbour);
  await page.mouse.click(x, y);
  await expect(page.locator(".slw-map-card h2")).toHaveText("RAG");
  // A machine that does not keep up (a loaded CI runner) gets no pull, by design: the map marks
  // that itself, and the loop's own tests cover that branch (motionLoop.test.ts).
  const light = (await page.locator(".slw-map-svg").getAttribute("data-motion")) === "light";
  test.info().annotations.push({ type: "map motion", description: light ? "light" : "full" });
  if (!light) {
    await expect
      .poll(() =>
        page.evaluate(() => (window as unknown as { __mapPull: { far: number } }).__mapPull.far),
      )
      .toBeGreaterThan(1);
  }
  await expect.poll(() => placeOf(page, neighbour), { timeout: 10_000 }).toEqual(neighbourRest);
});
