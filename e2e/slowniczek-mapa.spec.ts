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
    await expect(page.locator(".slw-map-mark.is-on")).toHaveCount(1, { timeout: 500 });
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
  await expect(page.locator(".slw-map-svg.has-focus")).toHaveCount(1);

  // a neighbour in the list moves the choice, by keyboard too
  const first = card.locator(".slw-map-jump").first();
  const name = (await first.innerText()).trim();
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(card.locator("h2")).toHaveText(name);
  // the keyboard stays with the card instead of falling back to the top of the page
  await expect(card.locator("h2")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".slw-map-svg.has-focus")).toHaveCount(0);
  await tapNear(page, "rag", 0);

  await card.getByRole("button", { name: "Odznacz" }).click();
  await expect(page.locator(".slw-map-svg.has-focus")).toHaveCount(0);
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
  await expect(page.locator('.slw-map-mark.is-on[data-mark="halucynacja"]')).toHaveCount(1);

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
  await expect(page.locator('.slw-map-mark.is-on[data-mark="api"]')).toHaveCount(1);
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
  // names have the same size on the screen at every step, so each step has room for more of them
  const names = page.locator(".slw-map-name");
  const few = await names.count();
  expect(few).toBeGreaterThan(2);
  expect(few).toBeLessThanOrEqual(20);
  await page.getByRole("button", { name: "Powiększ" }).click();
  await expect.poll(() => names.count()).toBeGreaterThan(few * 2);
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

/** Keeps count, in the page, of the frames in which the canvas showed the map moving. */
const countMotion = (page: Page) =>
  page.addInitScript(() => {
    const seen = { frames: 0 };
    Object.assign(window, { __mapMotion: seen });
    const look = () => {
      if (document.querySelector(".slw-map-stage.is-moving")) seen.frames += 1;
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
const motionFrames = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { __mapMotion: { frames: number } }).__mapMotion.frames,
  );
const toMap = (page: Page) =>
  page
    .locator(".slw-map-svg")
    .evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));

/** The colour the canvas shows at a place of the window, as [red, green, blue, alpha]. */
const canvasAt = (page: Page, x: number, y: number) =>
  page.evaluate(
    ([cx, cy]) => {
      const canvas = document.querySelector<HTMLCanvasElement>(".slw-map-canvas")!;
      const box = canvas.getBoundingClientRect();
      const scale = canvas.width / box.width;
      const pen = canvas.getContext("2d")!;
      return [...pen.getImageData((cx - box.left) * scale, (cy - box.top) * scale, 1, 1).data];
    },
    [x, y],
  );

test("the map swings when the reader reaches it, not before, and comes to rest", async ({
  page,
}) => {
  await countMotion(page);
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/slowniczek/mapa");
  // the page has taken over (the search field answers) and the map is still below the window
  await page.getByLabel("Znajdź hasło na mapie").fill("qqqzzz");
  await expect(page.locator(".slw-map-find .slw-hint")).toContainText("Nie ma takiego hasła");
  expect(await motionFrames(page)).toBe(0);
  await toMap(page);
  await expect.poll(() => motionFrames(page)).toBeGreaterThan(3);
  // the drawing is hidden as a whole, so nothing of it fades in (blinks) when the motion ends
  expect(await page.locator(".slw-map-svg").evaluate((el) => getComputedStyle(el).opacity)).toBe(
    "1",
  );
  await expect(page.locator(".slw-map-stage.is-moving")).toHaveCount(0, { timeout: 10_000 });
  await expect(page.locator(".slw-map-canvas")).toBeHidden();
  // once is a greeting; coming back to the map does not repeat it
  const before = await motionFrames(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await toMap(page);
  await page.waitForTimeout(300);
  expect(await motionFrames(page)).toBe(before);
});

test("with reduced motion the map does not move", async ({ browser }) => {
  const context = await newBoundedContext(browser, { reducedMotion: "reduce" });
  const page = await context.newPage();
  await countMotion(page);
  await page.goto("/slowniczek/mapa");
  await toMap(page);
  // hovering works (it is not motion), so the page has taken over
  await page.locator('.slw-map-dot[data-slug="rag"]').hover();
  await expect(page.locator('.slw-map-mark.is-hover[data-mark="rag"]')).toHaveCount(1);
  await page.waitForTimeout(300);
  expect(await motionFrames(page)).toBe(0);
  await context.close();
});

test("the mouse shows the links of a point and can drag it; a drag is not a pick", async ({
  page,
}) => {
  await countMotion(page);
  await page.goto("/slowniczek/mapa");
  await toMap(page);
  await expect.poll(() => motionFrames(page)).toBeGreaterThan(0);
  const moving = page.locator(".slw-map-stage.is-moving");
  await expect(moving).toHaveCount(0, { timeout: 10_000 });

  // resting on a point: it is marked, its links and names are drawn, the rest steps back
  const box = (await page.locator('.slw-map-dot[data-slug="rag"]').boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await expect(page.locator('.slw-map-mark.is-hover[data-mark="rag"]')).toHaveCount(1);
  await expect(page.locator(".slw-map-lines-on")).toHaveCount(1);
  expect(await page.locator(".slw-map-mark.is-near").count()).toBeGreaterThan(2);
  await expect(page.locator(".slw-map-svg.has-focus")).toHaveCount(1);
  await expect(page.locator(".slw-map-card h2")).toHaveCount(0);

  // dragging: the canvas shows the point under the mouse, in the colour of its ring
  const [r, g, b] = (await page
    .locator('.slw-map-mark[data-mark="rag"]')
    .evaluate((el) => getComputedStyle(el).fill.match(/\d+/g)!.map(Number))) as number[];
  await page.mouse.down();
  await page.mouse.move(x + 40, y + 30, { steps: 8 });
  await expect(moving).toHaveCount(1);
  await expect(page.locator(".slw-map-canvas")).toBeVisible();
  await expect.poll(() => canvasAt(page, x + 40, y + 30)).toEqual([r, g, b, 255]);
  await page.mouse.up();
  // let go: no entry got picked, and everything returns
  await expect(page.locator(".slw-map-card h2")).toHaveCount(0);
  await expect(page.locator(".slw-map-mark.is-on")).toHaveCount(0);
  await expect(moving).toHaveCount(0, { timeout: 10_000 });

  // a plain click still picks, and the picked entry draws its linked points towards itself
  const before = await motionFrames(page);
  await page.mouse.move(x, y);
  await page.mouse.click(x, y);
  await expect(page.locator(".slw-map-card h2")).toHaveText("RAG");
  // a machine that does not keep up (a loaded CI runner) may get no pull, by design
  // (motionLoop.test.ts covers that)
  const pace = await page.locator(".slw-map-svg").getAttribute("data-motion");
  test.info().annotations.push({ type: "map motion", description: pace ?? "full" });
  if (pace !== "still") await expect.poll(() => motionFrames(page)).toBeGreaterThan(before);
  await expect(moving).toHaveCount(0, { timeout: 10_000 });
});

/** Names on the map that cover another one, by the real size of the text on the screen. */
const nameClashes = (page: Page) =>
  page.$$eval(".slw-map-name", (els) => {
    const boxes = els.map((el) => el.getBoundingClientRect());
    const bad: string[] = [];
    boxes.forEach((a, i) =>
      boxes.forEach((b, j) => {
        if (j <= i) return;
        const wide = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const high = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        // the box of a text is taller than its letters
        if (wide > 1 && high > 4) bad.push(`${els[i].textContent} / ${els[j].textContent}`);
      }),
    );
    return { count: boxes.length, bad };
  });

test("names on the map do not cover each other", async ({ page }) => {
  await page.goto("/slowniczek/mapa?haslo=rag");
  const clashes = () => nameClashes(page);
  expect((await clashes()).count).toBeGreaterThan(8);
  expect((await clashes()).bad).toEqual([]);
  await page.locator(".slw-map-card").getByRole("button", { name: "Odznacz" }).click();
  for (let step = 1; step <= 4; step++) {
    await expect(page.locator(".slw-map-zoom-n")).toHaveText(`Powiększenie ${step} z 4`);
    expect((await clashes()).bad).toEqual([]);
    if (step < 4) await page.getByRole("button", { name: "Powiększ" }).click();
  }
  expect((await clashes()).count).toBeGreaterThan(300);
});

test("on a phone, in English, the names do not cover each other either", async ({ browser }) => {
  const context = await newBoundedContext(browser, { viewport: { width: 375, height: 740 } });
  const page = await context.newPage();
  await page.goto("/slowniczek/mapa?lang=en");
  await expect(page.locator(".slw-map-stage.is-measured")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText("Mapa słów");
  const plus = page.locator(".slw-map-zoom button").last();
  for (let step = 1; step <= 4; step++) {
    await expect(page.locator(".slw-map-zoom-n")).toContainText(String(step));
    expect((await nameClashes(page)).bad).toEqual([]);
    if (step < 4) await plus.click();
  }
  expect((await nameClashes(page)).count).toBeGreaterThan(100);
  await context.close();
});

test("a canvas that fails gives the drawing back", async ({ page }) => {
  await page.addInitScript(() => {
    CanvasRenderingContext2D.prototype.arc = () => {
      throw new Error("test: canvas lost");
    };
  });
  const warned = page.waitForEvent("console", (m) => m.text().includes("could not be drawn"));
  await page.goto("/slowniczek/mapa");
  await page.locator(".slw-map-svg").scrollIntoViewIfNeeded();
  await tapNear(page, "rag", 0);
  await warned;
  await expect(page.locator(".is-moving")).toHaveCount(0);
  await expect(page.locator(".slw-map-stage")).toHaveCSS("opacity", "1");
  await expect(page.locator(".slw-map-canvas")).toBeHidden();
  await expect(page.locator(".slw-map-card h2")).toHaveText("RAG");
});
