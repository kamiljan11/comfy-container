// What stands around every page on a phone: the footer, the menu and the chat button, and the two pages
// of HomePage. Runs in the "mobile" project (Pixel 7, touch).
import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";

async function load(page: Page, route: string) {
  await page.goto(route);
  await page.waitForLoadState("networkidle");
}

const toEnd = (page: Page) =>
  page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
  });

test.describe("footer", () => {
  test("fits one screen, and every group opens with a tap", async ({ page }) => {
    await load(page, "/uslugi?lang=pl");
    const footer = page.locator("footer.sf");
    // it was 1530 px at 390 with every list open
    expect(await footer.evaluate((f) => f.getBoundingClientRect().height)).toBeLessThan(720);
    const folds = footer.locator(".sf-fold");
    await expect(folds).toHaveCount(4);
    for (const fold of await folds.all()) {
      const link = fold.locator("a").first();
      await expect(link).toBeHidden();
      await fold.locator("summary").tap();
      await expect(link).toBeVisible();
    }
  });

  test("the links are in the HTML that the server sends", async ({ request }) => {
    const html = await (await request.get("/uslugi?lang=pl")).text();
    const footer = html.slice(html.indexOf('<footer class="sf"'));
    for (const href of ["/uslugi/integracje", "/obszary/dane-i-raporty", "/slowniczek", "/cv"])
      expect(footer).toContain(`href="${href}`);
  });

  test("on a wide window the groups are open columns without a fold to press", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 800 });
    await load(page, "/uslugi?lang=pl");
    const footer = page.locator("footer.sf");
    for (const fold of await footer.locator(".sf-fold").all()) {
      await expect(fold).toHaveAttribute("open", "");
      await expect(fold.locator("a").first()).toBeVisible();
      await expect(fold.locator("summary")).toHaveCSS("pointer-events", "none");
      await expect(fold.locator("summary")).toHaveAttribute("tabindex", "-1");
    }
  });
});

test.describe("menu", () => {
  const open = async (page: Page) => {
    await page.locator(".hamburger").tap();
    await expect(page.locator("#site-menu")).toHaveCSS("opacity", "1");
  };

  test("marks the page, opens its group and keeps the call to action in the thumb's reach", async ({
    page,
  }) => {
    await load(page, "/uslugi/integracje?lang=pl");
    await open(page);
    const menu = page.locator("#site-menu");
    await expect(menu.locator("[aria-controls=mm-services]")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(menu.locator('[aria-current="page"]')).toHaveText(["Integracje narzędzi"]);
    const cta = await menu.locator(".mobile-menu-cta").boundingBox();
    const height = page.viewportSize()?.height ?? 0;
    expect(cta?.y).toBeGreaterThan(height * 0.75);
    expect((cta?.y ?? 0) + (cta?.height ?? 0)).toBeLessThanOrEqual(height);
  });

  test("rows and links are 44 px targets, on a small phone every one can be reached", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await load(page, "/uslugi/integracje?lang=pl");
    await open(page);
    const targets = page.locator(
      "#site-menu .mm-row, #site-menu .mm-sub.open a, #site-menu .mobile-menu-cta",
    );
    expect(await targets.count()).toBeGreaterThan(16);
    for (const target of await targets.all()) {
      await target.scrollIntoViewIfNeeded();
      await expect(target).toBeInViewport({ ratio: 0.99 });
      expect((await target.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    }
  });

  test("the page behind it is inert and still; Escape gives both back and the focus too", async ({
    page,
  }) => {
    await load(page, "/?lang=pl");
    await open(page);
    const inert = () =>
      page.evaluate(() => document.querySelector("footer.sf")?.matches("[inert]"));
    expect(await inert()).toBe(true);
    await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
    await expect(page.locator("[aria-controls=mm-services]")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.locator("#site-menu")).toBeHidden();
    expect(await inert()).toBe(false);
    await expect(page.locator(".hamburger")).toBeFocused();
    await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
  });

  test("a link leads on and closes the menu", async ({ page }) => {
    await load(page, "/?lang=pl");
    await open(page);
    await page.locator('#site-menu a[href^="/blog"]').tap();
    await expect(page).toHaveURL(/\/blog/);
    await expect(page.locator("#site-menu")).toBeHidden();
    expect(await page.locator("[inert]").count()).toBe(0);
  });

  test("a link into the same page closes the menu and lands on its section", async ({ page }) => {
    await load(page, "/o-mnie?lang=pl");
    await open(page);
    await page.locator('#site-menu a[href*="#engage"]').tap();
    await expect(page.locator("#site-menu")).toBeHidden();
    await expect
      .poll(() =>
        page.locator("#engage").evaluate((el) => Math.abs(el.getBoundingClientRect().top - 80)),
      )
      .toBeLessThan(60);
  });

  test("a tablet turned on its side while the menu is open gets its page back", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 820, height: 1180 });
    await load(page, "/?lang=pl");
    await open(page);
    await page.setViewportSize({ width: 1180, height: 820 });
    await expect(page.locator("[inert]")).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
  });
});

test("the search window lies over the bar, with its field in sight", async ({ page }) => {
  await load(page, "/?lang=pl");
  await page.locator(".nav-search").tap();
  const field = page.locator(".cmdp [cmdk-input]");
  await expect(field).toBeFocused();
  expect(
    await field.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBeGreaterThanOrEqual(16);
  // it opened behind the header (z-index 50 under 100), where a tap still found it but nobody saw it
  const layers = await page.evaluate(() => {
    const z = (s: string) => Number(getComputedStyle(document.querySelector(s) as Element).zIndex);
    return { dialog: z(".cmdp"), bar: z(".nav") };
  });
  expect(layers.dialog).toBeGreaterThan(layers.bar);
});

test.describe("chat button", () => {
  const down = async (page: Page, times: number) => {
    for (let i = 0; i < times; i++) {
      await page.mouse.wheel(0, 200);
      await page.waitForTimeout(60);
    }
  };
  const inWindow = (page: Page) =>
    page.locator(".chatbot-fab").evaluate((el) => el.getBoundingClientRect().top < innerHeight);

  test("steps aside while reading down, comes back on the way up and at the end", async ({
    page,
  }) => {
    await load(page, "/?lang=pl");
    expect(await inWindow(page)).toBe(true);
    await down(page, 6);
    await expect.poll(() => inWindow(page)).toBe(false);
    await page.mouse.wheel(0, -200);
    await expect.poll(() => inWindow(page)).toBe(true);
    await toEnd(page);
    await expect.poll(() => inWindow(page)).toBe(true);
    // and there it covers none of the footer's words
    const covered = await page.evaluate(() => {
      const fab = document.querySelector(".chatbot-fab")?.getBoundingClientRect();
      if (!fab) return ["no button"];
      return [...document.querySelectorAll(".sf-bottom > *, .sf-contact a")]
        .filter((el) => {
          const words = document.createRange();
          words.selectNodeContents(el);
          return [...words.getClientRects()].some(
            (r) => r.right > fab.left && r.bottom > fab.top && r.top < fab.bottom,
          );
        })
        .map((el) => el.textContent);
    });
    expect(covered).toEqual([]);
  });

  test("the hint shows once, for a few seconds, on the empty end of the first screen", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await load(page, "/?lang=pl");
    const hint = page.locator(".chatbot-nudge");
    await expect(hint).toHaveClass(/\bon\b/, { timeout: 12_000 });
    await expect(hint).toHaveCount(0, { timeout: 8_000 });
    await page.reload();
    await page.waitForTimeout(6_000);
    await expect(hint).toHaveCount(0);
  });

  test("the hint does not show over text", async ({ page }) => {
    // so low that the figures of the hero stand where the hint would
    await page.setViewportSize({ width: 390, height: 640 });
    await load(page, "/?lang=pl");
    await page.waitForTimeout(8_000);
    await expect(page.locator(".chatbot-nudge.on")).toHaveCount(0);
  });

  test("closed, the chat has nothing to tab to; open, no field brings up the keyboard", async ({
    page,
  }) => {
    await load(page, "/?lang=pl");
    await expect(page.locator(".chatbot-panel")).toBeHidden();
    await page.locator(".chatbot-fab").tap();
    await expect(page.locator(".chatbot-panel")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.locator(".chatbot-panel")).toBeHidden();
    await expect(page.locator(".chatbot-fab")).toBeFocused();
  });

  for (const size of [
    { width: 844, height: 390 },
    { width: 1366, height: 600 },
  ])
    test(`the open chat keeps its close button under the header at ${String(size.width)} x ${String(size.height)}`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await load(page, "/?lang=pl");
      await page.locator(".chatbot-fab").tap();
      const close = page.locator(".chatbot-panel button").first();
      await expect(close).toBeVisible();
      await page.waitForTimeout(400);
      const free = await close.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      });
      expect(free).toBe(true);
    });
});

test.describe("home", () => {
  test("the services stand in two even columns", async ({ page }) => {
    await load(page, "/?lang=pl");
    const boxes = await page.locator(".sol-tab").evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.left), w: Math.round(r.width), h: r.height };
      }),
    );
    expect(boxes).toHaveLength(10);
    expect(new Set(boxes.map((b) => b.x)).size).toBe(2);
    expect(new Set(boxes.map((b) => b.w)).size).toBe(1);
    for (const b of boxes) expect(b.h).toBeGreaterThanOrEqual(44);
    await page.locator(".sol-tab").nth(9).tap();
    await expect(page.locator(".sol-words h3")).toBeInViewport();
  });

  for (const [width, height] of [
    [320, 568],
    [390, 664],
  ]) {
    test(`a tapped service opens under its name and is seen whole at ${width} px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await load(page, "/?lang=pl");
      const text = page.locator(".sol-panel");
      // the last one, then one above it: the text leaves a row below the finger and a row above it
      for (const n of [9, 1, 6]) {
        const name = page.locator(".sol-tab").nth(n);
        await name.evaluate((el) =>
          window.scrollBy({
            top: el.getBoundingClientRect().top - window.innerHeight * 0.6,
            behavior: "instant",
          }),
        );
        await name.tap();
        await expect(name).toHaveAttribute("aria-selected", "true");
        await expect(text).toBeInViewport({ ratio: 0.99 });
        await expect(name).toBeInViewport({ ratio: 0.99 });
        const box = (await text.boundingBox())!;
        const over = (await name.boundingBox())!;
        expect(box.y).toBeGreaterThan(over.y);
        expect(box.y - over.y - over.height).toBeLessThan(20);
      }
    });
  }

  test("the hint to swipe goes away once the row has moved", async ({ page }) => {
    await load(page, "/?lang=pl");
    const row = page.locator(".pains-grid");
    const hint = page.locator("#problems .work-swipe-hint");
    // the row, not the hint: that one never stands still
    await row.scrollIntoViewIfNeeded();
    const opacity = () => hint.evaluate((el) => Number(getComputedStyle(el).opacity));
    await expect.poll(opacity).toBeGreaterThan(0.5);
    await row.evaluate((el) => {
      el.scrollTo({ left: el.scrollWidth, behavior: "instant" });
    });
    await expect.poll(opacity).toBe(0);
  });

  test("the names in the chart of the day stand over its lines", async ({ page }) => {
    await load(page, "/?lang=pl");
    const z = (s: string) =>
      page
        .locator(s)
        .first()
        .evaluate((el) => Number(getComputedStyle(el).zIndex));
    expect(await z(".day-name")).toBeGreaterThan(await z(".day-needle"));
    await expect(page.locator(".day-name").first()).not.toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );
  });
});

for (const route of ["/?lang=pl", "/o-mnie?lang=en"]) {
  test(`${route}: words to read are 15 px or more, and scrolling moves nothing`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { shift: number };
      w.shift = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & { value: number })[])
          w.shift += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await load(page, route);
    const small = await page
      .locator("main p, section p, .cap-desc, .engage-desc, .day-note")
      .evaluateAll((els) =>
        els
          .filter((el) => (el.textContent ?? "").length > 60)
          .filter((el) => parseFloat(getComputedStyle(el).fontSize) < 15)
          .map((el) => el.textContent?.slice(0, 40)),
      );
    // the line over the name is a label
    expect(small.filter((t) => !t?.startsWith("AI Automation"))).toEqual([]);
    for (let i = 0; i < 60; i++) {
      await page.mouse.wheel(0, 180);
      await page.waitForTimeout(40);
    }
    expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(
      0.05,
    );
  });
}

test("/o-mnie: a sheet of the deck never hides its end on a low window", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await load(page, "/o-mnie?lang=pl");
  await expect(page.locator(".cap-card").first()).toHaveCSS("position", "relative");
});
