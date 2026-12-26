// What a reader has made is never lost, and no button is silent (two reviews of 25.12.2026).
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const CHAPTER = "/ksiazki/short/what-is-spirituality";
const NOTES = "kj-reader-notes-short";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: "pl-PL" });

const known = (page: Page) => page.addInitScript(() => localStorage.setItem("kj-reader-hint", "1"));
const start = async (page: Page, path = `${CHAPTER}?lang=pl`) => {
  await page.goto(path);
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
};
const mark = (page: Page) => page.getByRole("button", { name: "Zakładka przy tym akapicie" });
const tool = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const notes = async (page: Page) => {
  await tool(page, "Więcej narzędzi").click();
  await page.getByRole("button", { name: /^Zakładki i notatki/ }).click();
  return page.getByRole("dialog", { name: "Zakładki i notatki" });
};
/** From here on the device takes nothing more of ours. */
const full = (page: Page) =>
  page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
  });
const highlight = (id: string, more = {}) => ({
  kind: "highlight",
  id,
  at: "2026-12-25T10:00:00.000Z",
  chapter: "what-is-spirituality",
  block: 5,
  words: "x",
  quote: "Spirituality",
  start: 0,
  colour: "gold",
  ...more,
});

test("two tabs with one book keep the bookmarks of both", async ({ page, context }) => {
  await known(page);
  await start(page, `${CHAPTER}?lang=pl#b3`);
  await mark(page).click();
  // left for the title page of the book: nobody listens to the other tab here now
  await page.getByRole("button", { name: "Menu", exact: true }).waitFor();
  await page.locator(".rd-top-t").click();
  await expect(page).toHaveURL(/\/ksiazki\/short(\?|$)/);

  const other = await context.newPage();
  await known(other);
  await start(other, "/ksiazki/short/activation-sessions?lang=pl");
  await mark(other).click();

  await page.goBack();
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  await page.locator("#b16").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(mark(page)).toHaveAttribute("aria-pressed", "false");
  await mark(page).click();
  const kept = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), NOTES);
  expect(kept.map((n: { chapter: string }) => n.chapter).sort()).toEqual([
    "activation-sessions",
    "what-is-spirituality",
    "what-is-spirituality",
  ]);
});

test("a note that could not be kept says so and stays in its form", async ({ page }) => {
  await known(page);
  await page.addInitScript(
    ([key, all]) => localStorage.setItem(key, all),
    [NOTES, JSON.stringify([highlight("h1")])],
  );
  await start(page);
  const sheet = await notes(page);
  await full(page);
  await sheet.getByRole("button", { name: "Notatka" }).click();
  await sheet.getByLabel("Twoja notatka").fill("Zapytać Olę.");
  await sheet.getByRole("button", { name: "Zapisz", exact: true }).click();
  await expect(sheet.locator(".rd-notice")).toContainText("notatka zniknie po zamknięciu strony");
  await expect(sheet.getByLabel("Twoja notatka")).toHaveValue("Zapytać Olę.");

  const buffer = Buffer.from(
    JSON.stringify({
      app: "kamiljan.com/ksiazki",
      version: 1,
      books: { short: { place: null, notes: [highlight("h2", { start: 9 })] } },
    }),
  );
  await sheet
    .locator('input[type="file"]')
    .setInputFiles({ name: "x.json", mimeType: "application/json", buffer });
  await expect(sheet.locator(".rd-notice")).toContainText(
    "to, co wczytane, zniknie po zamknięciu strony",
  );
});

test("marked words that could not be kept are not called a bookmark", async ({ page }) => {
  await known(page);
  await start(page, `${CHAPTER}?lang=pl#b5`);
  await full(page);
  await page.evaluate(() => {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector("#b5 p, p#b5, #b5")!);
    getSelection()!.removeAllRanges();
    getSelection()!.addRange(range);
  });
  await page.getByRole("button", { name: "Zaznacz na złoto" }).click();
  await expect(page.locator(".rd-notice")).toContainText("zaznaczenie zniknie");
});

test("the place from a file is still there after reading on, and leads there", async ({ page }) => {
  await known(page);
  await start(page);
  const place = { id: "practice-micro-awareness", title: "x", block: 4, share: 0.7 };
  let sheet = await notes(page);
  await sheet.locator('input[type="file"]').setInputFiles({
    name: "x.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({ app: "kamiljan.com/ksiazki", version: 1, books: { short: { place } } }),
    ),
  });
  const go = () => sheet.getByRole("link", { name: /^Przejdź do wczytanego miejsca/ });
  await expect(go()).toBeVisible();
  await page.keyboard.press("Escape");
  await page.mouse.wheel(0, 1500);
  await page.waitForTimeout(1200);
  await page.reload();
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  await page.mouse.wheel(0, -60);
  sheet = await notes(page);
  await go().click();
  await expect(page).toHaveURL(/practice-micro-awareness.*#b4$/);
  await expect(page.locator("#b4")).toBeInViewport();
});

test.describe("page by page", () => {
  test.use({ turn: "pages", serviceWorkers: "block" });
  const DATA = /_serverFn/;
  const where = (page: Page) => page.locator(".rd-where span").first();
  const toEnd = async (page: Page) => {
    await known(page);
    await start(page);
    await expect(page.locator(".rd[data-paged]")).toBeVisible();
    await page.keyboard.press("End");
    await expect(where(page)).toHaveText(/^Strona (\d+) z \1 /);
  };
  const next = (page: Page) => page.locator(".rd-step-next").click();
  const said = (page: Page) => page.locator(".rd-notice");

  test("Next says at once that the chapter is on its way, and turns when it is here", async ({
    page,
  }) => {
    let open = () => {};
    const gate = new Promise<void>((r) => (open = r));
    await page.route(DATA, async (route) => {
      await gate;
      await route.continue().catch(() => {});
    });
    await toEnd(page);
    await next(page);
    await expect(said(page)).toContainText("Chwileczkę", { timeout: 500 });
    await page.waitForTimeout(6500); // longer than any other message stays
    await expect(said(page)).toContainText("Chwileczkę");
    open();
    await expect(page).toHaveURL(/what-is-consciousness/);
    await expect(where(page)).toHaveText(/^Strona 1 z /);
    await expect(said(page)).toHaveCount(0);
  });

  test("Next says that there is no net when the chapter did not come, and asks again", async ({
    page,
  }) => {
    await page.route(DATA, (route) => route.abort());
    await toEnd(page);
    await next(page);
    await expect(said(page)).toContainText("Brak internetu");
    await page.getByRole("button", { name: "Spróbuj ponownie" }).click();
    await expect(said(page)).toContainText("Brak internetu");
    await page.unroute(DATA);
    await page.getByRole("button", { name: "Spróbuj ponownie" }).click();
    await expect(page).toHaveURL(/what-is-consciousness/);
    await expect(said(page)).toHaveCount(0);
  });

  test("a dead connection leaves the text on the screen", async ({ page }) => {
    await toEnd(page);
    await page.context().route("**/*", (route) => route.abort());
    // one of our files does not come: what a deploy does, and a dead net too (assetReload.ts)
    await page.evaluate(() => {
      const s = document.createElement("script");
      s.src = "/assets/not-here.js";
      document.head.append(s);
    });
    await page.waitForTimeout(3500);
    await expect(where(page)).toBeVisible();
    await expect(page.locator("[data-here] .rd-b").last()).toBeVisible();
  });

  test("one finger moves an enlarged page about and turns nothing", async ({ page }) => {
    await known(page);
    await start(page);
    const swipe = () =>
      page.evaluate(() => {
        const on = document.querySelector("[data-here] .rd-b")!;
        const fire = (type: string, x: number) => {
          const t = new Touch({ identifier: 1, target: on, clientX: x, clientY: 300 });
          const touches = type === "touchend" ? [] : [t];
          on.dispatchEvent(new TouchEvent(type, { bubbles: true, touches, changedTouches: [t] }));
        };
        fire("touchstart", 300);
        fire("touchend", 120);
      });
    const main = () =>
      page.locator(".rd > main").evaluate((el) => getComputedStyle(el).touchAction);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
    await expect.poll(main).toBe("auto");
    await swipe();
    await page.waitForTimeout(300);
    await expect(where(page)).toHaveText(/^Strona 1 z /);
    await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
    await expect.poll(main).toBe("pinch-zoom");
    await swipe();
    await expect(where(page)).toHaveText(/^Strona 2 z /);
  });

  test("the line of progress says the page in words, and is high enough for a finger", async ({
    page,
  }) => {
    await known(page);
    await start(page);
    const line = page.getByRole("slider", { name: "Miejsce w rozdziale" });
    await expect(line).toHaveAttribute("aria-valuetext", /^Strona 1 z \d+ w rozdziale$/);
    await line.press("ArrowRight");
    await expect(line).toHaveAttribute("aria-valuetext", /^Strona 2 z /);
    const box = (await line.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(32);
    // the field reaches up, not down: on a button a finger presses the button (only the round end of the
    // line itself hangs 8 px over their upper edge)
    for (const b of await page.locator(".rd-bar button:visible, .rd-bar a:visible").all()) {
      const r = (await b.boundingBox())!;
      const free = await page.evaluate(
        ([x, y]) => !document.elementFromPoint(x, y)?.closest(".rd-line"),
        [r.x + r.width / 2, r.y + 9],
      );
      expect(free, (await b.getAttribute("aria-label")) ?? "").toBe(true);
    }
    const hit = await page.evaluate(
      ([x, y]) => !!document.elementFromPoint(x, y)?.closest(".rd-line"),
      [box.x + box.width / 2, box.y + 2],
    );
    expect(hit).toBe(true);
  });
});

test("the line of progress says how much of the chapter is read when the text scrolls", async ({
  page,
}) => {
  await known(page);
  await start(page, `${CHAPTER}?lang=pl#b9`);
  await expect(page.getByRole("slider", { name: "Miejsce w rozdziale" })).toHaveAttribute(
    "aria-valuetext",
    /^\d+% rozdziału$/,
  );
});

test("a chapter opened in a new tab leaves no way back in this one", async ({ page }) => {
  await known(page);
  await start(page, `${CHAPTER}?lang=pl#b9`);
  await page.locator(".rd-tool-contents").click();
  const link = page.getByRole("dialog").getByRole("link", { name: /What Is Consciousness/ });
  // not waited for by its event: the browser opens it behind this one, and the event is lost now and then
  await link.click({ modifiers: ["ControlOrMeta"] });
  await page.waitForTimeout(800);
  await expect(page).toHaveURL(/what-is-spirituality/);
  await expect(page.getByRole("button", { name: "Wróć tam, gdzie czytałeś" })).toHaveCount(0);
});

test("Undo stays while it has the focus or the pointer", async ({ page }) => {
  await known(page);
  await start(page, `${CHAPTER}?lang=pl#b6`);
  await mark(page).click();
  await mark(page).click();
  const undo = page.locator(".rd-notice").getByRole("button", { name: "Cofnij" });
  await undo.focus();
  await page.waitForTimeout(7000);
  await expect(undo).toBeFocused();
  await undo.hover();
  await undo.evaluate((el) => (el as HTMLElement).blur());
  await undo.hover({ position: { x: 5, y: 5 } });
  await page.mouse.move(5, 300);
  await expect(undo).toHaveCount(0, { timeout: 8000 });
});

test("stopping the auto-scroll from the keyboard leaves the focus on its button", async ({
  page,
}) => {
  await known(page);
  await start(page, `${CHAPTER}?lang=pl#b4`);
  const begin = tool(page, "Przewijaj tekst automatycznie");
  await begin.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Zatrzymaj" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(begin).toBeFocused();
});

for (const width of [360, 390])
  test(`the line at the top says the place in one line at ${width} px`, async ({ page }) => {
    await known(page);
    await page.setViewportSize({ width, height: 740 });
    for (const path of ["/ksiazki/short/opening", "/ksiazki/full/practice-micro-awareness"]) {
      await start(page, `${path}?lang=pl`);
      const place = page.locator(".rd-top-t span").last();
      const { lines, over } = await place.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return {
          lines: new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size,
          over: getComputedStyle(el).textOverflow,
        };
      });
      expect(lines).toBe(1);
      expect(over).toBe("ellipsis");
      expect((await place.boundingBox())!.width).toBeGreaterThan(30);
      // the number of the chapter is never cut off
      if (path.includes("full"))
        expect(await place.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    }
  });
