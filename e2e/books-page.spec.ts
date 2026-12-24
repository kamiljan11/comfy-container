// What a buyer and a publisher missed on 24.12.2026: what the books are and for whom, a look inside on a
// phone, arrow keys that do what the page says, the printed address /#beyond, an imprint, the exercises.
import type { Page } from "@playwright/test";
import { expect, newBoundedContext, test } from "./fixtures";

const PHONE = { width: 390, height: 844 };
const place = (key: string) =>
  `localStorage.setItem("kj-reader-place-${key}", '{"id":"what-is-spirituality","title":"x","block":5,"share":0.45}')`;

for (const [lang, words] of [
  ["pl", { who: /osób, które szukają/, free: /Po angielsku, bezpłatnie/, read: /^Czytaj/ }],
  ["en", { who: /for people looking/, free: /In English, free/, read: /^Read/ }],
] as const) {
  test(`the first screen of a phone says what, for whom, in which language, and reads (${lang})`, async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto(`/ksiazki?lang=${lang}`);
    await page.evaluate(() => document.fonts.ready);
    for (const seen of [
      page.locator("h1"),
      page.getByText(words.who),
      page.getByText(words.free),
      page.locator(".shelf-start"),
      page.getByRole("link", { name: words.read }).first(),
    ])
      await expect(seen).toBeInViewport({ ratio: 1 });
    // the language stands beside each book too, and nothing promises a price for ever
    await expect(page.locator(".shelf-size", { hasText: /po angielsku|in English/ })).toHaveCount(
      2,
    );
    expect(await page.locator("main").innerText()).not.toMatch(/zawsze|zostan|always|forever/i);
  });
}

test("a phone can look inside: four pages to swipe, each opens its chapter", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/ksiazki?lang=en");
  const row = page.locator(".shelf-inside ul");
  await row.scrollIntoViewIfNeeded();
  const pictures = row.locator("img");
  await expect(pictures).toHaveCount(4);
  for (const picture of await pictures.all()) {
    await picture.scrollIntoViewIfNeeded();
    await expect
      .poll(() => picture.evaluate((i: HTMLImageElement) => i.naturalWidth))
      .toBeGreaterThan(600);
  }
  expect(await row.evaluate((el) => el.scrollWidth > el.clientWidth * 2)).toBe(true);
  for (const href of await row
    .locator("a")
    .evaluateAll((all) => all.map((a) => a.getAttribute("href")!)))
    expect((await page.request.get(href)).status(), href).toBe(200);
  await row.locator("a").last().click();
  await expect(page.locator("h1")).toHaveText("Practice Micro-Awareness");
});

for (const width of [320, 390, 900, 1280])
  test(`"continue" stands in one line at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.addInitScript(`${place("short")};${place("full")}`);
    for (const lang of ["pl", "en"]) {
      await page.goto(`/ksiazki?lang=${lang}`);
      const go = page.getByRole("link", { name: /(Czytaj dalej|Continue reading) · 45%/ });
      await expect(go).toHaveCount(2);
      for (const button of await go.all())
        expect((await button.boundingBox())!.height).toBeLessThan(56);
      const wide = await page.evaluate(() =>
        [...document.querySelectorAll(".shelf-book")].filter((b) => b.scrollWidth > b.clientWidth),
      );
      expect(wide).toEqual([]);
    }
  });

test("the arrow keys turn pages wherever the last click was", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/ksiazki?lang=en");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Show the short version" }).click();
  const count = page.locator(".bf-count");
  const turns = async (key: string) => {
    const before = (await count.textContent())!;
    await page.keyboard.press(key);
    await expect(count).not.toHaveText(before);
    // a second press while a page is still turning is lost in the library
    await page.waitForTimeout(800);
  };
  await expect(count).toHaveText(/^Page 1 /);
  await turns("ArrowRight");
  await page.getByRole("button", { name: "Next page" }).click();
  await page.waitForTimeout(800);
  await turns("ArrowRight");
  await turns("ArrowLeft");
  const box = (await page.locator(".bf-book").boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.8, box.y + box.height / 2);
  await page.waitForTimeout(800);
  await turns("ArrowRight");
  // in the search field an arrow moves the cursor, not the book
  const at = await count.textContent();
  await page.getByRole("button", { name: "Search the site" }).click();
  await page.getByRole("combobox").fill("ab");
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(800);
  await expect(count).toHaveText(at!);
});

test("no wave runs through words", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/ksiazki?lang=en");
  const gap = await page.evaluate(() => {
    const bottom = document.querySelector(".shelf-author p")!.getBoundingClientRect().bottom;
    return document.querySelector(".flow-waves")!.getBoundingClientRect().top - bottom;
  });
  expect(gap).toBeGreaterThanOrEqual(0);
});

test.describe("the printed address kamiljan.com/#beyond", () => {
  const settled = (page: Page) => page.waitForURL(/[?&]lang=/);

  test("opens the books on a cold visit, in the reader's language", async ({ browser }) => {
    for (const [locale, lang, title] of [
      ["en-US", "en", "Spirituality for everyday life"],
      ["pl-PL", "pl", "Duchowość na co dzień"],
    ]) {
      const context = await newBoundedContext(browser, { locale, viewport: PHONE });
      const page = await context.newPage();
      await page.goto("/#beyond");
      await expect(page).toHaveURL(new RegExp(`/ksiazki\\?lang=${lang}$`));
      await expect(page.locator("h1")).toHaveText(title);
      await context.close();
    }
  });

  test("opens them from the home page too, and the home page itself stays", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    await expect(page.locator(".hero")).toHaveCount(1);
    await page.goto("/#contact");
    await settled(page);
    expect(new URL(page.url()).pathname).toBe("/");
    await page.evaluate(() => {
      location.hash = "beyond";
    });
    await expect(page).toHaveURL(/\/ksiazki\?/);
    await expect(page.locator(".shelf")).toBeVisible();
  });

  test("is a link where the book names it", async ({ page }) => {
    await page.goto("/ksiazki/short/fair-exchange-model?lang=en");
    await page.getByRole("link", { name: "kamiljan.com/#beyond" }).click();
    await expect(page.locator(".shelf")).toBeVisible();
  });
});

test("the reader has an imprint, and leads to every exercise", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/ksiazki/full?lang=en");
  await expect(page.locator(".rd-advice")).toContainText("not medical or psychological advice");
  await page.getByRole("link", { name: "About this edition" }).click();
  const edition = page.locator("#edition");
  await expect(edition).toBeInViewport();
  await expect(edition).toContainText("First book edition, December 2026");
  await expect(edition).toContainText("© 2026 Kamil Jan");

  await page.locator(".rd-bar a").click();
  await page.getByRole("dialog").getByRole("link", { name: "Exercises" }).click();
  const list = page.locator("#exercises");
  await expect(list).toBeInViewport();
  // the topic stands first, not "Reflection" five times
  await list.getByRole("link", { name: /^Desire and Craving/ }).click();
  await expect(page.locator("h1")).toHaveText("What is the Essence of Suffering?");
  const seen = page.locator(":focus");
  await expect(seen).toContainText(/Reflection/);
  await expect(seen).toBeInViewport();

  await page.goBack();
  await list.locator("summary", { hasText: "Cultivate Spiritual Sensitivity" }).click();
  await list
    .getByRole("link", { name: /intuition/i })
    .first()
    .click();
  await expect(page).toHaveURL(/cultivate-spiritual-sensitivity.*#b\d+-\d+$/);
  await expect(page.locator(":focus")).toContainText(/intuition/i);
});

test("the choice of colours says what it does", async ({ page }) => {
  await page.goto("/ksiazki/short/what-is-spirituality?lang=pl");
  await page.getByRole("button", { name: "Tekst i kolory" }).click();
  const colours = page.getByRole("group", { name: "Kolory" });
  await expect(colours).toContainText("Jak w urządzeniu");
  await expect(colours).toContainText("jasno albo ciemno");
  await expect(colours).not.toContainText("Jak w telefonie");
});
