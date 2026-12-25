// What three test readers of 24.12.2026 stumbled over in the text reader and on the page of the books: a
// lost net, a contents panel under its own list, large letters, a silent change of page, colour alone.
import type { Page } from "@playwright/test";
import { expect, newBoundedContext, test } from "./fixtures";

const SECOND = "/ksiazki/short/what-is-spirituality";
const LATER = "/ksiazki/short/develop-formal-spiritual-practice";
const BIG = "html { font-size: 200% !important }";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: "en-US" });

/** The reader has got the rest of the book ready, and the worker the pages for a start without the net. */
const ready = async (page: Page) => {
  await page.waitForLoadState("networkidle");
  await expect
    .poll(() => page.evaluate(async () => (await caches.keys()).filter((k) => /^kjb-/.test(k))), {
      timeout: 15_000,
    })
    .toContain("kjb-books-v1");
};
const openContents = async (page: Page) => {
  await page.locator(".rd-tool-contents").click();
  return page.getByRole("dialog", { name: "Contents" });
};

/** The chapter being read; the next one may stand below it already. */
const title = (page: Page) => page.locator("[data-here] h1");

test.describe("without the net", () => {
  test("next, contents and search go on, and a reload opens the chapter again", async ({
    page,
    context,
  }) => {
    test.slow();
    await page.goto(SECOND);
    await ready(page);
    await expect
      .poll(
        () => page.evaluate(async (p) => !!(await caches.match(p, { ignoreSearch: true })), SECOND),
        { timeout: 15_000 },
      )
      .toBe(true);
    await context.setOffline(true);

    await page.locator(".rd-next").click();
    await expect(title(page)).toHaveText("What Is Consciousness?");
    let sheet = await openContents(page);
    await sheet.getByRole("link", { name: /Activation Sessions/ }).click();
    await expect(title(page)).toHaveText("Activation Sessions");
    sheet = await openContents(page);
    await sheet.getByRole("searchbox").fill("breathing");
    await page.keyboard.press("Enter");
    await expect(sheet.getByRole("status")).toHaveText(/\d+ places/);
    await page.keyboard.press("Escape");
    await expect(page.getByText("Something went wrong")).toHaveCount(0);

    await page.goto(SECOND);
    await expect(title(page)).toHaveText("What Is Spirituality?");
    await expect(page.locator(".rd-body")).toBeVisible();
    await page.locator(".rd-next").click();
    await expect(title(page)).toHaveText("What Is Consciousness?");
  });

  test("a chapter that is not here yet leaves the text alone and opens when the net is back", async ({
    page,
    context,
  }) => {
    // the net dies right after the first page: nothing could be got ready
    await page.route(/_serverFn/, (r) => r.abort("internetdisconnected"));
    await page.goto(SECOND);
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
    await page.locator(".rd-next").click();
    await expect(page.getByText(/^No connection\./)).toBeVisible();
    await expect(title(page)).toHaveText("What Is Spirituality?");
    await expect(page.locator(".rd-body")).toBeVisible();

    await page.unroute(/_serverFn/);
    await context.setOffline(false);
    await expect(title(page)).toHaveText("What Is Consciousness?");
    await expect(page.getByText(/^No connection\./)).toHaveCount(0);
  });

  test("a chapter picked in the contents without the net: the panel goes, the text and the answer stay", async ({
    page,
    context,
  }) => {
    await page.route(/_serverFn/, (r) => r.abort("internetdisconnected"));
    await page.goto(SECOND);
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
    const sheet = await openContents(page);
    await sheet.getByRole("link", { name: /Activation Sessions/ }).click();
    await expect(page.getByText(/^No connection\./)).toBeInViewport();
    await expect(sheet).toBeHidden();
    await expect(title(page)).toHaveText("What Is Spirituality?");
    await page.unroute(/_serverFn/);
    await context.setOffline(false);
    await expect(title(page)).toHaveText("Activation Sessions");
  });

  test("whoever reads on is not taken away when the net is back", async ({ page, context }) => {
    await page.route(/_serverFn/, (r) => r.abort("internetdisconnected"));
    await page.goto(SECOND);
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
    await page.locator(".rd-next").click();
    await expect(page.getByText(/^No connection\./)).toBeVisible();
    await page.mouse.wheel(0, -900);
    await expect(page.getByText(/^No connection\./)).toHaveCount(0);
    await page.unroute(/_serverFn/);
    await context.setOffline(false);
    await page.waitForTimeout(1500);
    await expect(title(page)).toHaveText("What Is Spirituality?");
  });
});

for (const [width, height] of [
  [320, 640],
  [390, 844],
  [1280, 800],
]) {
  test(`the contents open with their cross, search and the place in sight at ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto(LATER);
    const sheet = await openContents(page);
    await expect(sheet.getByRole("searchbox")).toBeInViewport({ ratio: 1 });
    await expect(sheet.locator("[aria-current]")).toBeInViewport({ ratio: 1 });
    const close = sheet.getByRole("button", { name: "Close" });
    const box = (await close.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(new RegExp(LATER));
  });
}

test("a change of page puts the focus where the reading goes on, and marks the found word", async ({
  page,
}) => {
  await page.goto(SECOND);
  await page.locator(".rd-next").click();
  await expect(page.locator("h1")).toHaveText("What Is Consciousness?");
  await expect(page.locator("h1")).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(5);

  // capitals and accents do not matter: the book writes "samādhi" and "Samadhi"
  let sheet = await openContents(page);
  const count = async (word: string) => {
    await sheet.getByRole("searchbox").fill(word);
    await page.keyboard.press("Enter");
    await expect(sheet.getByRole("status")).toHaveText(/place/);
    return sheet.getByRole("status").textContent();
  };
  expect(await count("samādhi")).toBe(await count("Samadhi"));

  await count("breathing");
  await sheet.locator("li a", { hasText: "breathing" }).nth(2).click();
  await expect(sheet).toBeHidden();
  const focus = () => page.evaluate(() => document.activeElement?.textContent ?? "");
  await expect.poll(focus).toMatch(/breathing/i);
  const top = () => page.evaluate(() => document.activeElement?.getBoundingClientRect().top ?? 1e4);
  await expect.poll(top).toBeLessThan(500);
  const marked = () =>
    page.evaluate(() =>
      [...(CSS.highlights.get("rd-found") ?? [])].map((r) => String(r).toLowerCase()),
    );
  await expect.poll(marked).toContain("breathing");

  // the place before it stands with the drawing, in the same chapter: no new page, still an answer
  const second = await page.evaluate(() => window.scrollY);
  sheet = await openContents(page);
  await count("breathing");
  await sheet.locator("li a", { hasText: "breathing" }).nth(1).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(second);
  await expect.poll(focus).toMatch(/breathing/i);
  expect(await top()).toBeGreaterThanOrEqual(0);
  expect(await top()).toBeLessThan(500);
});

test("letters twice as large: nothing cut off, and the bar stays small", async ({ page }) => {
  test.slow();
  for (const [width, height, size] of [
    [390, 844, 2],
    [320, 640, 7],
    [390, 844, 7],
    [1280, 800, 2],
  ]) {
    await page.setViewportSize({ width, height });
    await page.addInitScript(
      (s) => localStorage.setItem("kj-reader-look", JSON.stringify({ size: s })),
      size,
    );
    for (const path of [
      "/ksiazki",
      "/ksiazki/full",
      "/ksiazki/full/what-is-the-practical-pragmatic-spirituality",
      "/ksiazki/full/the-practical-spiritual-path",
      "/ksiazki/full/after",
      LATER,
    ]) {
      await page.goto(path);
      await page.addStyleTag({ content: BIG });
      await page.evaluate(() => document.fonts.ready);
      const cut = () =>
        page.evaluate(() => {
          const limit = document.documentElement.clientWidth + 1;
          const root = document.querySelector("dialog[open]") ?? document.querySelector("main")!;
          // the text itself, not its box: a title in the middle runs out on both sides
          return [...root.querySelectorAll("*")].flatMap((el) => {
            if (!el.getClientRects().length || el.closest(".shelf-hidden, script")) return [];
            // pictures to swipe through run out of the window on purpose
            if (el.closest(".shelf-inside ul")) return [];
            return [...el.childNodes].flatMap((n) => {
              if (n.nodeType !== Node.TEXT_NODE || !n.textContent?.trim()) return [];
              const range = document.createRange();
              range.selectNodeContents(n);
              const out = [...range.getClientRects()].some((r) => r.right > limit || r.left < -1);
              return out ? [`${el.className || el.tagName}: ${n.textContent.slice(0, 40)}`] : [];
            });
          });
        });
      expect(await cut(), `${width} px, step ${size}, ${path}`).toEqual([]);
      if (path === "/ksiazki") {
        // the two books do not run into each other
        const texts = await page
          .locator(".shelf-text")
          .evaluateAll((all) => all.map((el) => el.scrollWidth - el.clientWidth));
        for (const over of texts) expect(over).toBeLessThanOrEqual(0);
      }
      if (!(await page.locator(".rd-bar").count())) continue;
      const bar = await page
        .locator(".rd-bar")
        .evaluate((el) => el.getBoundingClientRect().height / innerHeight);
      // two lines of 44 px on a phone since 25.12.2026: the way to the next chapter is always at hand
      expect(bar, path).toBeLessThan(0.14);
      await page.getByRole("button", { name: "Text and colours" }).click();
      expect(await cut(), `look, ${width} px`).toEqual([]);
      await page.keyboard.press("Escape");
      await openContents(page);
      expect(await cut(), `contents, ${width} px`).toEqual([]);
      await page.keyboard.press("Escape");
    }
  }
});

test("a long word breaks with a hyphen, never leaving a letter or two alone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.addInitScript(() =>
    localStorage.setItem("kj-reader-look", JSON.stringify({ size: 7 })),
  );
  await page.goto("/ksiazki/full/what-is-consciousness");
  await page.evaluate(() => document.fonts.ready);
  const rags = await page.evaluate(() => {
    const out: string[] = [];
    const walk = document.createTreeWalker(document.querySelector(".rd-body")!, 4);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      for (const m of n.nodeValue!.matchAll(/\p{L}{4,}/gu)) {
        const range = document.createRange();
        const y = (i: number) => {
          range.setStart(n, m.index + i);
          range.setEnd(n, m.index + i + 1);
          return [...range.getClientRects()].at(-1)?.top;
        };
        const size = m[0].length;
        if (y(0) !== y(1) || y(size - 1) !== y(size - 2)) out.push(m[0]);
      }
    }
    return out;
  });
  expect(rags).toEqual([]);
});

test("a low window keeps its height for the text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 200 });
  await page.goto(SECOND);
  await page.mouse.wheel(0, 1500);
  await page.mouse.wheel(0, -200);
  await expect(page.locator(".rd-bar")).not.toBeInViewport();
});

test("the chosen look can be told without colour", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto(SECOND);
  await page.getByRole("button", { name: "Text and colours" }).click();
  const ticks = await page
    .locator(".rd-choice label")
    .evaluateAll((all) =>
      all.map((l) => [
        (l.querySelector("input") as HTMLInputElement).checked,
        getComputedStyle(l, "::before").content.includes("✓"),
      ]),
    );
  expect(ticks.length).toBeGreaterThan(6);
  for (const [checked, tick] of ticks) expect(tick).toBe(checked);

  // at the largest step the button stays where the keyboard is
  const larger = page.getByRole("button", { name: "Larger text" });
  await larger.focus();
  for (let i = 0; i < 9; i++) await page.keyboard.press("Enter");
  await expect(larger).toBeFocused();
  await expect(page.locator(".rd-size output")).toHaveText("200%, the largest");
});

test('"Aa" tapped before the script is there says so, and answers as soon as it can', async ({
  page,
}) => {
  let release = () => {};
  const gate = new Promise<void>((go) => (release = go));
  await page.route(/\/assets\/.*\.js/, async (r) => {
    await gate;
    await r.continue();
  });
  await page.goto(`${SECOND}?lang=en`, { waitUntil: "commit" });
  await page.locator(".rd-tool-look").click();
  await expect(page.getByText("One moment, the page is still loading.")).toBeVisible();
  release();
  await expect(page.getByRole("dialog", { name: "Text and colours" })).toBeVisible();
  await expect(page.getByText("One moment, the page is still loading.")).toBeHidden();
});

test("the server already speaks the language of the address", async ({ browser }) => {
  const context = await newBoundedContext(browser, { javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${SECOND}?lang=en`);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".rd-bar .rd-tool").first()).toHaveAttribute("aria-label", "Contents");
  await page.goto("/ksiazki?lang=en");
  await expect(page).toHaveTitle(/books for everyday life/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".shelf-actions a").first()).toContainText("Read");
  await expect(page.locator(".nav-dd-btn").first()).toContainText("Services");
  await page.goto("/ksiazki");
  await expect(page).toHaveTitle(/duchowość na co dzień/);
  await context.close();
});

test("the author's signs are seen everywhere and read out only where they say something", async ({
  page,
}) => {
  await page.goto("/ksiazki/short/what-is-the-essence-of-suffering");
  await expect(page.locator(".rd-mark-think").first()).toBeVisible();
  await expect(page.getByRole("img", { name: "Think" })).toHaveCount(0);
  await page.goto("/ksiazki/full/what-is-the-essence-of-suffering");
  await expect(page.getByRole("heading", { name: "Reflection", exact: true })).toHaveCount(2);
  // here the author explains them
  await page.goto("/ksiazki/full/opening");
  await expect(page.getByRole("img", { name: "Think" }).first()).toBeAttached();
});

test("a mail address in the text can be tapped, and a long list has headings", async ({ page }) => {
  await page.goto("/ksiazki/short/the-practical-spiritual-path");
  await expect(page.locator('.rd-body a[href="mailto:hello@kamiljan.com"]')).toHaveCount(2);
  await page.goto("/ksiazki/full/cultivate-spiritual-sensitivity");
  await expect(page.locator(".rd-body :is(h2, h3).rd-head")).toHaveCount(64);
});

test("steps count on after a paragraph, and a permission stands under its caption", async ({
  page,
}) => {
  await page.goto("/ksiazki/full/practice-micro-awareness");
  const list = page.locator(".rd-steps ol[start]");
  await expect(list).toHaveAttribute("start", "8");
  expect(await list.evaluate((el) => getComputedStyle(el).counterReset)).toBe("step 7");
  await page.goto("/ksiazki/full/the-practical-spiritual-path");
  await expect(page.locator(".rd-part-img")).toHaveAttribute("alt", /^A man in a long red robe/);
  await expect(page.locator(".rd-part > :last-child")).toHaveText("Used with permission.");
});

test("the page of the books: header, buttons, waves, sizes", async ({ page }) => {
  await page.goto("/ksiazki?lang=en");
  await page.waitForLoadState("networkidle");
  const css = (selector: string, name: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((el, n) => getComputedStyle(el).getPropertyValue(n), name);
  expect(await css(".nav", "background-color")).toBe("rgb(6, 16, 26)");
  expect(await css(".shelf-actions .btn-primary", "background-color")).toBe("rgb(14, 116, 144)");
  await expect(page.locator("main")).toHaveCount(1);
  const size = () => css(".shelf-size", "font-size");
  const before = parseFloat(await size());
  await page.addStyleTag({ content: BIG });
  expect(parseFloat(await size())).toBeCloseTo(before * 2, 1);

  await page.getByRole("button", { name: "Search the site" }).click();
  const field = page.getByRole("combobox");
  await field.fill("breathing");
  await expect(page.getByText(/find a word in a book/)).toBeVisible();
  const covered = await field.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.left + 40, r.top + r.height / 2) !== el;
  });
  expect(covered).toBe(false);
});

test("the waves behind the books come to rest within five seconds", async ({ page }) => {
  await page.goto("/ksiazki");
  await expect(page.locator(".flow-wave")).toHaveCount(3);
  await page.waitForTimeout(5000);
  const running = await page
    .locator(".flow-wave")
    .evaluateAll((all) => all.flatMap((w) => w.getAnimations()).map((a) => a.playState));
  expect(running.filter((s) => s === "running")).toEqual([]);
});

test("the page takes over the server's text without a change, in any mix of languages", async ({
  browser,
}) => {
  for (const [locale, query] of [
    ["pl-PL", ""],
    ["en-US", ""],
    ["pl-PL", "?lang=en"],
    ["en-US", "?lang=pl"],
  ]) {
    const context = await newBoundedContext(browser, { locale });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    for (const path of ["/ksiazki", "/ksiazki/short", SECOND]) {
      await page.goto(path + query);
      await page.waitForURL(/[?&]lang=/);
      await expect(page.locator(".rd[data-ready], .shelf, .rd-cover").first()).toBeVisible();
    }
    expect(errors, `${locale} ${query}`).toEqual([]);
    await context.close();
  }
});
