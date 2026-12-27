// Ways through a book and out of it (ADR 0023). Kamil, 25.12.2026: "there is no navigation, click through it
// yourself": in a chapter there were two bare icons, next and previous only 6000 px down, and no way home.
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { expectAtItsStart, readDown } from "./readerPlace";

const SECOND = "/ksiazki/short/what-is-spirituality";
const LONG = "/ksiazki/full/what-is-spirituality";
const PHONE = { width: 390, height: 844 };
const LAPTOP = { width: 1366, height: 768 };

test.use({ locale: "pl-PL" });
test.beforeEach(({ page }) =>
  page.addInitScript(() => localStorage.setItem("kj-reader-hint", "1")),
);

const start = async (page: Page, path: string) => {
  await page.goto(`${path}?lang=pl`);
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
};
const title = (page: Page) => page.locator("[data-here] h1");

for (const [name, viewport] of [
  ["phone", PHONE],
  ["laptop", LAPTOP],
] as const)
  test.describe(`on a ${name}`, () => {
    test.use({ viewport, hasTouch: name === "phone" });

    test("the chapter before and after are in the bar, and it says where one is", async ({
      page,
    }) => {
      await start(page, SECOND);
      const bar = page.locator(".rd-bar");
      await expect(bar.locator(".rd-where")).toContainText("Rozdział 2 z 18");
      await expect(bar.locator(".rd-where")).toContainText("min do końca rozdziału");
      const next = bar.getByRole("link", { name: "Następny rozdział: 3, What Is Consciousness?" });
      await expect(next).toBeInViewport({ ratio: 1 });
      const [a, b] = [(await next.boundingBox())!, (await bar.boundingBox())!];
      expect(a.height).toBeGreaterThanOrEqual(44);
      expect(a.y + a.height).toBeLessThanOrEqual(b.y + b.height + 1);
      await next.click();
      await expect(title(page)).toHaveText("What Is Consciousness?");
      await bar.getByRole("link", { name: /^Poprzedni rozdział: 2/ }).click();
      await expect(title(page)).toHaveText("What Is Spirituality?");
    });

    test("the line at the top leads home, to the books, to the book and to the whole site", async ({
      page,
    }) => {
      await start(page, SECOND);
      const top = page.locator(".rd-top");
      await expect(top).toContainText("Rozdział 2 z 18");
      const tall = () =>
        page.locator("[data-here]").evaluate((c) => c.getBoundingClientRect().height);
      const height = await tall();
      await page.mouse.move(200, 400);
      await page.mouse.wheel(0, 1500);
      if (name === "phone") await expect(top).not.toBeInViewport();
      await page.mouse.wheel(0, -200);
      await expect(top).toBeInViewport({ ratio: 0.95 });
      // it comes over the page and does not move it
      expect(await tall()).toBe(height);

      await top.getByRole("button", { name: "Menu" }).click();
      const menu = page.getByRole("dialog", { name: "kamiljan.com" });
      for (const link of ["Strona główna", "Usługi", "Blog", "Kontakt"])
        await expect(menu.getByRole("link", { name: link, exact: true })).toBeVisible();
      await page.keyboard.press("Escape");
      await top.getByRole("link", { name: "Kamil Jan, strona główna" }).click();
      await expect(page).toHaveURL(/\/(\?lang=pl)?$/);
      await expect(page.locator("body > .nav")).toBeVisible();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
    });

    test("the title page has the header and the footer of the site", async ({ page }) => {
      for (const key of ["short", "full"]) {
        await page.goto(`/ksiazki/${key}?lang=pl`);
        await expect(page.locator("body > .nav")).toBeVisible();
        await expect(page.locator("footer.sf")).toHaveCount(1);
        await expect(page.locator("footer.sf")).toBeVisible();
        const nav = (await page.locator("body > .nav").boundingBox())!;
        const back = (await page.locator(".rd-shelf").boundingBox())!;
        expect(back.y).toBeGreaterThanOrEqual(nav.y + nav.height - 1);
        await expect(page.locator(".rd-go")).toBeVisible();
        await expect(page.getByText("na Kindle wyślesz go przez Send to Kindle")).toHaveCount(1);
      }
    });

    test("after looking something up there is a way back to the paragraph", async ({ page }) => {
      await start(page, SECOND);
      await page.locator("#b9").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
      await page.waitForTimeout(800);
      const before = await readDown(page);
      await page.locator(".rd-tool-contents").click();
      const sheet = page.getByRole("dialog", { name: "Spis treści" });
      await sheet.getByRole("searchbox").fill("breathing");
      await page.keyboard.press("Enter");
      await sheet.locator(".rd-hits a").last().click();
      await expect(page).not.toHaveURL(new RegExp(SECOND));
      const back = page.getByRole("button", { name: "Wróć tam, gdzie czytałeś" });
      await expect(back).toBeInViewport({ ratio: 1 });
      await back.click();
      await expect(page).toHaveURL(new RegExp(SECOND));
      await expect(back).toHaveCount(0);
      await expect.poll(async () => Math.abs((await readDown(page)) - before)).toBeLessThan(12);

      // the next chapter is the way of reading, not a look somewhere else
      await page.locator(".rd-way-next").click();
      await expect(title(page)).toHaveText("What Is Consciousness?");
      await expect(back).toHaveCount(0);
    });

    test("the contents have the headings of this chapter and tick what was read", async ({
      page,
    }) => {
      await start(page, "/ksiazki/short/fair-exchange-model");
      await page
        .locator("[data-here] .rd-b")
        .last()
        .evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForTimeout(400);
      // only opened from the end of another chapter, not read
      await page.locator(".rd-way-next").click();
      await expect(title(page)).toHaveText("The GuideBook’s FAQ");
      await page.waitForTimeout(300);
      await start(page, SECOND);
      await page.locator(".rd-tool-contents").click();
      const sheet = page.getByRole("dialog", { name: "Spis treści" });
      const done = sheet.locator("li", { has: page.locator(".rd-toc-read") });
      await expect(done).toHaveCount(1);
      await expect(done).toContainText("przeczytane");
      const inside = sheet.locator(".rd-toc-in").first().locator("a");
      expect(await inside.count()).toBeGreaterThan(2);
      const heading = inside.nth(1);
      const words = (await heading.textContent())!;
      await heading.click();
      await expect(sheet).toBeHidden();
      await expect(page).toHaveURL(/#b\d+$/);
      await expect(page.locator(":target, [data-here] .rd-b:focus")).toContainText(words);
    });

    test("the line of progress moves inside the chapter", async ({ page }) => {
      await start(page, LONG);
      const slider = page.getByRole("slider", { name: "Miejsce w rozdziale" });
      const box = (await slider.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(24);
      await page.mouse.click(box.x + box.width * 0.5, box.y + box.height / 2);
      const within = () =>
        page.locator("[data-here] .rd-body").evaluate((el) => {
          const r = el.getBoundingClientRect();
          return (innerHeight - r.top) / r.height;
        });
      await expect.poll(within).toBeGreaterThan(0.45);
      expect(await within()).toBeLessThan(0.55);
      await expect(page).toHaveURL(new RegExp(LONG));
      await expect(page.locator(".rd-bar")).toBeInViewport({ ratio: 0.9 });
      await slider.fill("0");
      await expect(title(page)).toBeInViewport();
    });
  });

test.describe("on a laptop", () => {
  test.use({ viewport: LAPTOP });

  test("the arrows go to the next and the previous chapter, “?” shows the keys", async ({
    page,
  }) => {
    await start(page, SECOND);
    await page.keyboard.press("ArrowRight");
    await expect(title(page)).toHaveText("What Is Consciousness?");
    await page.keyboard.press("ArrowLeft");
    await expect(title(page)).toHaveText("What Is Spirituality?");
    await page.keyboard.press("PageDown");
    await expect.poll(() => readDown(page)).toBeGreaterThan(300);
    await page.keyboard.press("End");
    await expect
      .poll(() =>
        page.evaluate(() =>
          Math.round(
            document.querySelector("[data-here]")!.getBoundingClientRect().bottom -
              document.querySelector(".rd-bar")!.getBoundingClientRect().top,
          ),
        ),
      )
      .toBeLessThan(3);
    // in the contents at the side the two keys are for that list
    const list = page.locator(".rd-side-list");
    await list.locator("a").first().focus();
    const far = await readDown(page);
    await page.keyboard.press("End");
    await expect
      .poll(() => list.evaluate((l) => l.scrollHeight - l.clientHeight - l.scrollTop))
      .toBeLessThan(3);
    expect(Math.abs((await readDown(page)) - far)).toBeLessThan(3);
    await list.evaluate(() => (document.activeElement as HTMLElement).blur());
    await page.keyboard.press("Home");
    await expectAtItsStart(page);
    await expect(title(page)).toHaveText("What Is Spirituality?");
    await page.keyboard.press("?");
    const more = page.getByRole("dialog", { name: "Więcej narzędzi" });
    await expect(more.getByText("następny rozdział")).toBeVisible();
    // in a window, and in a field, the arrows are for the window
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Znajdź słowo w książce" }).click();
    await page.keyboard.type("ab");
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(300);
    await expect(page).toHaveURL(new RegExp(SECOND));
  });

  test("the contents stand beside the text, follow it, and stay folded when folded", async ({
    page,
  }) => {
    await start(page, SECOND);
    const side = page.getByRole("complementary", { name: "Spis treści" });
    await expect(side.locator("a[data-now]")).toContainText("What Is Spirituality?");
    await expect(side.locator("a[data-now]")).toBeInViewport({ ratio: 1 });
    const [a, text] = [
      (await side.boundingBox())!,
      (await page.locator("[data-here] #b2").boundingBox())!,
    ];
    expect(a.x + a.width).toBeLessThanOrEqual(text.x);
    await side.getByRole("link", { name: /Cultivate Spiritual Sensitivity/ }).click();
    await expect(title(page)).toHaveText("Cultivate Spiritual Sensitivity");
    await expect(side.locator("a[data-now]")).toBeInViewport({ ratio: 1 });

    await side.getByRole("button", { name: "Zwiń spis" }).click();
    await expect(side.locator("a[data-now]")).toBeHidden();
    await page.reload();
    await expect(page.locator(".rd[data-ready]")).toBeVisible();
    await expect(side.locator("a[data-now]")).toBeHidden();
    await side.getByRole("button", { name: "Spis treści" }).click();
    await expect(side.locator("a[data-now]")).toBeVisible();

    await page.setViewportSize({ width: 1000, height: 768 });
    await expect(side).toHaveCount(0);
  });

  test("the first lines of a chapter stand on the first screen", async ({ page }) => {
    for (const [id, most] of [
      ["opening", 400],
      ["what-is-spirituality", 480],
      ["practice-micro-awareness", 560],
      // the longest list of words beside a drawing
      ["what-is-consciousness", 600],
    ] as const) {
      await start(page, `/ksiazki/short/${id}`);
      const top = await page.locator("#b1").evaluate((el) => el.getBoundingClientRect().top);
      expect(top, id).toBeLessThan(most);
    }
  });
});
