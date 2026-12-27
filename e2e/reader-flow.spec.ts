// The whole book, read by scrolling only (ADR 0022). Kamil, 25.12.2026: "why did you give only the first two
// pages?" The book was there; the end of every page looked like the end of a sample.
import type { Page } from "@playwright/test";
import { expect, newBoundedContext, test } from "./fixtures";
import { expectAtItsStart } from "./readerPlace";

const OPENING = "/ksiazki/short/opening";
const FIRST = "/ksiazki/short/what-is-the-essence-of-suffering";
const SECOND = "/ksiazki/short/what-is-spirituality";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: "pl-PL" });

const chapters = (page: Page) =>
  page
    .locator(".rd-chapter")
    .evaluateAll((all) => all.map((c) => (c as HTMLElement).dataset.chapter));

/** Scrolls on like a thumb until the address is `path`; at most a minute. */
async function readTo(page: Page, path: string, step = 700) {
  for (let i = 0; i < 160; i++) {
    if (new URL(page.url()).pathname === path) return;
    await page.mouse.wheel(0, step);
    await page.waitForTimeout(60);
  }
  throw new Error(`never came to ${path}, the page is at ${page.url()}`);
}

/** The paragraph at the line being read, and how far its top is from the window's. */
const reading = (page: Page) =>
  page.evaluate(() => {
    const all = [...document.querySelectorAll<HTMLElement>("[data-here] .rd-b")];
    const at = all.filter((b) => b.getBoundingClientRect().top <= 96).at(-1);
    return { id: at?.id, top: at?.getBoundingClientRect().top ?? 0, words: at?.textContent };
  });

test("from the opening into chapter 2 by scrolling only; address, title, bar and place follow", async ({
  page,
}) => {
  test.slow();
  await page.goto(`${OPENING}?lang=pl`);
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  const entries = await page.evaluate(() => history.length);
  await readTo(page, FIRST);
  await expect(page).toHaveTitle(/^What Is The Essence of Suffering\?/);
  // told to a screen reader, and the focus is not torn away from where it was
  await expect(page.getByRole("status").first()).toHaveText(
    "Rozdział 1 What Is The Essence of Suffering?",
  );
  await readTo(page, SECOND);
  await page.mouse.wheel(0, 1500);
  await expect(page).toHaveTitle(/^What Is Spirituality\?/);
  await expect(page).toHaveURL(/what-is-spirituality\?lang=pl$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    `https://kamiljan.com${SECOND}`,
  );
  await expect(page.locator(".rd-where")).toContainText("do końca rozdziału");
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("kj-reader-place-short")))
    .toMatch(/"id":"what-is-spirituality".*"block":[1-9]/);
  // one book, one entry in the history: "back" does not go through every chapter
  expect(await page.evaluate(() => history.length)).toBe(entries);
  await page.mouse.wheel(0, -100);
  await page.locator(".rd-tool-contents").click();
  await expect(page.getByRole("dialog").locator("[aria-current]")).toContainText(
    "What Is Spirituality?",
  );
});

test("a reload, and the way back from another chapter, return to the same paragraph", async ({
  page,
}) => {
  test.slow();
  await page.goto(`${OPENING}?lang=pl`);
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  await readTo(page, SECOND);
  await page.mouse.wheel(0, 2400);
  await page.waitForTimeout(900);
  const before = await reading(page);
  expect(before.id).toMatch(/^b\d+$/);

  await page.reload();
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  const same = async () => {
    await expect.poll(async () => (await reading(page)).id).toBe(before.id);
    const now = await reading(page);
    expect(now.words).toBe(before.words);
    expect(Math.abs(now.top - before.top)).toBeLessThan(12);
  };
  await same();
  await page.waitForTimeout(800);
  await same();

  await page.locator(".rd-tool-contents").click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: /Activation Sessions/ })
    .click();
  await expect(page.locator("[data-here] h1")).toHaveText("Activation Sessions");
  // the router goes to the top after the chapter is drawn: on a slow machine a moment later
  await expectAtItsStart(page);
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(SECOND));
  await same();
});

test("what was read stays on the page, and every address in it is there once", async ({ page }) => {
  test.slow();
  await page.goto(OPENING);
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  await readTo(page, "/ksiazki/short/what-is-consciousness");
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(700);
  expect((await chapters(page)).slice(0, 4)).toEqual([
    "opening",
    "what-is-the-essence-of-suffering",
    "what-is-spirituality",
    "what-is-consciousness",
  ]);
  const ids = await page.locator("[id]").evaluateAll((all) => all.map((e) => e.id));
  expect(ids.length).toBe(new Set(ids).size);
});

test("from a chapter in the middle the book goes up to its first page, and nobody has to tap", async ({
  page,
}) => {
  await page.goto("/ksiazki/short/activation-sessions");
  // one by one, with longer pauses on a slow machine
  await expect.poll(async () => (await chapters(page))[0], { timeout: 30_000 }).toBe("opening");
  await expectAtItsStart(page);
  await expect(page.locator("[data-here] h1")).toHaveText("Activation Sessions");
  // no end is seen between two chapters
  await expect(page.locator(".rd-chapter:not(:last-child) .rd-after")).toHaveCount(0);
});

test("a keyboard at the end of the text keeps its place when the next chapter comes", async ({
  page,
}) => {
  let release = () => {};
  const gate = new Promise<void>((go) => (release = go));
  await page.route(/_serverFn/, async (r) => {
    await gate;
    await r.continue();
  });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/ksiazki/full/preface?lang=pl");
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  const links = page.locator('[data-chapter="preface"] .rd-after a');
  await links.first().focus();
  const count = await links.count();
  expect(count).toBeGreaterThan(1);
  release();
  await expect.poll(async () => (await chapters(page)).at(-1)).not.toBe("preface");
  for (let i = 0; i < count; i++) {
    await expect(links.nth(i)).toBeFocused();
    await page.keyboard.press("Tab");
  }
  // past the last one the focus is on something after it, and the end has gone
  await expect(links).toHaveCount(0);
  const after = await page.evaluate(() => {
    const at = document.activeElement!;
    const end = document.querySelector('[data-chapter="preface"]')!;
    return at !== document.body && !!(end.compareDocumentPosition(at) & 4);
  });
  expect(after).toBe(true);
});

test("while the next chapter is on its way a large button stands there, and goes when it is here", async ({
  page,
}) => {
  let release = () => {};
  const gate = new Promise<void>((go) => (release = go));
  await page.route(/_serverFn/, async (r) => {
    await gate;
    await r.continue();
  });
  await page.goto(`${OPENING}?lang=pl`);
  const next = page.locator(".rd-next");
  await expect(next).toContainText("Czytaj dalej: rozdział 1 z 18");
  await expect(next).toContainText("What Is The Essence of Suffering?");
  const box = (await next.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(56);
  expect(box.width).toBeGreaterThan(330);
  await next.evaluate((el) => el.scrollIntoView({ block: "end", behavior: "instant" }));
  await expect(page.locator(".rd-where")).toContainText("Dalej: rozdział 1");
  await next.click();
  release();
  await expect(page).toHaveURL(new RegExp(FIRST));
  await expect(page.locator("[data-here] h1")).toHaveText("What Is The Essence of Suffering?");
  await expect(page.locator("[data-here] h1")).toBeFocused();
  await expectAtItsStart(page);
  await expect(page.locator(".rd-chapter").first().locator(".rd-after")).toHaveCount(0);
});

test('after a finished page "continue" opens the start of the next one', async ({ page }) => {
  await page.goto(`${OPENING}?lang=pl`);
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  await page
    .locator("[data-here] .rd-b")
    .last()
    .evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  // at once, before the place was saved in passing
  await page
    .locator(".rd-top")
    .getByRole("link", { name: "Książki" })
    .evaluate((el) => (el as HTMLElement).click());
  const go = page.getByRole("link", { name: /^Czytaj dalej: rozdział 1 z 18/ });
  await expect(go).toHaveAttribute("href", FIRST);
  await page.goto("/ksiazki/short?lang=pl");
  await expect(page.locator(".rd-go")).toContainText("Czytaj dalej: rozdział 1 z 18");
  await page.locator(".rd-go").click();
  await expect(page).toHaveURL(new RegExp(`${FIRST}(\\?lang=pl)?$`));
  await expect(page.locator("[data-here] h1")).toHaveText("What Is The Essence of Suffering?");
});

for (const [lang, short, full] of [
  ["pl", /Cała książka jest na tej stronie: 18 rozdziałów, około .+ czytania\./, /około .+\sgodz/],
  ["en", /The whole book is on this site: 18 chapters, about .+ of reading\./, /about .+\sh/],
] as const)
  test(`before the first click it is said that the whole book is there (${lang})`, async ({
    page,
  }) => {
    await page.goto(`/ksiazki?lang=${lang}`);
    await expect(page.locator(".shelf-whole")).toHaveText([short, short]);
    await expect(page.locator(".shelf-whole").last()).toHaveText(full);
    for (const key of ["short", "full"]) {
      await page.goto(`/ksiazki/${key}?lang=${lang}`);
      await expect(page.locator(".rd-cover .rd-time")).toHaveText(short);
    }
  });

test("without JavaScript every chapter is a page with a way on and back", async ({ browser }) => {
  const context = await newBoundedContext(browser, { javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${FIRST}?lang=pl`);
  await expect(page.locator(".rd-chapter")).toHaveCount(1);
  await expect(page.locator('.rd-bar a[rel="prev"]')).toHaveAttribute("href", OPENING);
  await page.locator(".rd-next").click();
  await expect(page).toHaveURL(new RegExp(SECOND));
  await expect(page.locator("[data-here] h1")).toHaveText("What Is Spirituality?");
  await context.close();
});

test("the last page is reached by reading, and nothing comes after it", async ({ page }) => {
  await page.goto("/ksiazki/short/the-guidebook-s-faq");
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  await readTo(page, "/ksiazki/short/after");
  await page.keyboard.press("End");
  await page.waitForTimeout(700);
  expect((await chapters(page)).at(-1)).toBe("after");
  await expect(page.locator(".rd-where")).toContainText("Koniec książki");
});
