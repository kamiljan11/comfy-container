// The pages one reads, on a phone (mobile project, Pixel 7): the blog, a post, the CV, the dictionary with
// its map, the course and the privacy policy.
import type { Locator, Page } from "@playwright/test";
import { expect, newBoundedContext, test } from "./fixtures";
import { FIRST_ON_PHONE } from "../src/lib/blogList";
import { postCards, postsOut, today } from "../src/server/blog.server";

const CARDS = postCards(today());
const POSTS = postsOut(today());
/** the longest post with a player, and a post by another outlet */
const GUIDE = "/blog/claude-od-zera-darmowy-kurs?lang=pl";

const sideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const fontOf = (l: Locator) => l.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
const folded = (page: Page) => page.locator('.blog-item[hidden="until-found"]');

for (const route of ["/blog", GUIDE, "/cv", "/slowniczek", "/slowniczek/mapa", "/kurs"]) {
  test(`${route.split("?")[0]} does not scroll sideways on the narrowest phone`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(route);
    expect(await sideways(page)).toBeLessThanOrEqual(0);
  });
}

test.describe("/blog", () => {
  test("the newest is large, the rest are rows, and only the first ones stand open", async ({
    page,
  }) => {
    await page.goto("/blog?lang=pl");
    await expect(folded(page)).toHaveCount(CARDS.length - FIRST_ON_PHONE);
    // every post is still in the page, for a search engine and for "find in page"
    await expect(page.locator(".blog-item h2 a")).toHaveCount(CARDS.length);
    const rows = page.locator('.blog-item[data-place="row"]');
    const large = await page.locator('.blog-item[data-place="lead"] .blog-thumb').boundingBox();
    const small = await rows.first().locator(".blog-thumb").boundingBox();
    expect(large!.width).toBeGreaterThan(small!.width * 2);
    // date, source and credit stand under each other on one edge (the source hung beside it unevenly)
    const row = page.locator('.blog-item[data-place="row"]:has(.blog-source)').first();
    const edges = await row
      .locator("time, .blog-source, .blog-credit")
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().left)));
    expect(edges).toHaveLength(3);
    expect(new Set(edges).size).toBe(1);
    expect(await fontOf(row.locator(".blog-credit"))).toBeGreaterThanOrEqual(12);
    const screens = await page.evaluate(
      () => document.querySelector(".blog-page")!.scrollHeight / window.innerHeight,
    );
    expect(screens).toBeLessThan(5);
  });

  test("'show more' opens the rest, and coming back from a post finds it open", async ({
    page,
  }) => {
    await page.goto("/blog?lang=pl");
    await expect(folded(page)).not.toHaveCount(0);
    await page.getByRole("button", { name: /^Pokaż więcej/ }).tap();
    await expect(folded(page)).toHaveCount(0);
    await expect(page.locator(".blog-rest")).toHaveCount(0);
    // the first new card has the keyboard, for whoever does not see that the list grew
    await expect(
      page.locator(`.blog-item h2 a[href*="${CARDS[FIRST_ON_PHONE].slug}"]`),
    ).toBeFocused();
    await page.locator(".blog-item").last().locator("h2 a").tap();
    await expect(page.locator("h1.post-h1")).toBeVisible();
    await page.goBack();
    await expect(page.locator(".blog-item").last().locator("h2 a")).toBeVisible();
    await expect(folded(page)).toHaveCount(0);
  });

  test("one tap shows only the posts with a film, or those of one outlet", async ({ page }) => {
    await page.goto("/blog?lang=pl");
    await expect(folded(page)).not.toHaveCount(0);
    const kinds = page.getByRole("group", { name: "Pokaż wpisy" });
    await kinds.getByRole("button", { name: /Z filmem/ }).tap();
    const films = CARDS.filter((c) => c.film);
    await expect(page.locator(".blog-item:visible")).toHaveCount(films.length);
    await expect(page.locator(".blog-item:visible h2 a").first()).toHaveAttribute(
      "href",
      new RegExp(films[0].slug),
    );
    // a screen reader hears how many are left
    await expect(kinds.getByRole("status")).toHaveText(`Wpisy na liście: ${String(films.length)}`);
    await kinds.getByRole("button", { name: /toRzeszów\.pl/ }).tap();
    await expect(page.locator('.blog-item:visible:not([data-place="rest"])')).toHaveCount(
      Math.min(FIRST_ON_PHONE, CARDS.filter((c) => c.external).length),
    );
    await expect(page.locator(".blog-item:visible:not(:has(.blog-source))")).toHaveCount(0);
    const low = await kinds
      .locator("button")
      .evaluateAll((els) => els.filter((el) => el.getBoundingClientRect().height < 44).length);
    expect(low).toBe(0);
  });

  test("without the script every post stands open, with no button that does nothing", async ({
    browser,
  }) => {
    const context = await newBoundedContext(browser, {
      viewport: { width: 390, height: 780 },
      javaScriptEnabled: false,
    });
    const page = await context.newPage();
    await page.goto("/blog?lang=pl");
    await expect(page.locator(".blog-item:visible")).toHaveCount(CARDS.length);
    await expect(page.locator(".blog-kinds")).toBeHidden();
    await expect(page.locator(".blog-rest")).toBeHidden();
    await page.goto("/case-studies?lang=pl");
    await expect(page.locator(".cs-fold").first()).toBeVisible();
    await expect(page.locator(".cs-topics")).toBeHidden();
    await context.close();
  });

  test("a tap on a card opens the post, a tap on the photo's licence the licence", async ({
    page,
  }) => {
    await page.goto("/blog?lang=pl");
    await page.getByRole("button", { name: /^Pokaż więcej/ }).tap();
    const licence = page.locator('.blog-credit a[rel~="license"]').first();
    await licence.scrollIntoViewIfNeeded();
    const hit = await licence.evaluate((a) => {
      const r = a.getClientRects()[0];
      return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === a;
    });
    expect(hit).toBe(true);
    // on the description, away from the title: the link lies over the whole card
    const text = page.locator('.blog-item[data-place="row"] p').first();
    await text.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const box = (await text.boundingBox())!;
    await page.touchscreen.tap(box.x + 20, box.y + box.height / 2);
    await expect(page).toHaveURL(new RegExp(`/blog/${CARDS[1].slug}`));
  });

  test("on a computer all cards are there and none of the phone's controls", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto("/blog?lang=pl");
    await expect(page.locator(".blog-item:visible")).toHaveCount(CARDS.length);
    await page.waitForLoadState("networkidle");
    await expect(folded(page)).toHaveCount(0);
    for (const css of [".blog-kinds", ".blog-rest"]) await expect(page.locator(css)).toBeHidden();
    await page.goto(GUIDE);
    for (const css of [".toc", ".post-next", ".read-progress"])
      await expect(page.locator(css)).toBeHidden();
  });
});

test.describe("a post", () => {
  test("a long one opens its headings and leads to them, and ends with the next post", async ({
    page,
  }) => {
    await page.goto(GUIDE);
    // the player is there, also before the premiere
    await expect(page.locator(".post-video-play").first()).toBeAttached();
    const toc = page.locator(".toc");
    await expect(toc.locator("a").first()).toBeHidden();
    await toc.locator("summary").tap();
    const last = toc.locator("a").last();
    const small = await toc
      .locator("a, summary")
      .evaluateAll((els) => els.filter((el) => el.getBoundingClientRect().height < 44).length);
    expect(small).toBe(0);
    const id = (await last.getAttribute("href"))!;
    await last.tap();
    await expect(page.locator(id)).toBeInViewport();
    // not under the fixed header
    await expect
      .poll(() => page.locator(id).evaluate((el) => el.getBoundingClientRect().top))
      .toBeGreaterThan(60);
    const slug = new URL(page.url()).pathname.split("/").pop();
    const at = POSTS.findIndex((p) => p.slug === slug);
    const next = page.locator(".post-next");
    await expect(next).toHaveAttribute("href", new RegExp(POSTS[(at + 1) % POSTS.length].slug));
    await next.tap();
    await expect(page.locator("h1.post-h1")).toHaveText(
      POSTS[(at + 1) % POSTS.length].body.pl.title,
    );
  });

  test("a short one has no list of headings", async ({ page }) => {
    const short = POSTS.find((p) => p.body.pl.blocks.filter((b) => b.t === "h2").length < 4)!;
    await page.goto(`/blog/${short.slug}?lang=pl`);
    await expect(page.locator("h1.post-h1")).toBeVisible();
    await expect(page.locator(".toc")).toHaveCount(0);
  });

  test("the line of progress stands under the header and grows", async ({ page }) => {
    await page.goto(GUIDE);
    const bar = page.locator(".read-progress");
    const header = await page.locator(".nav").boundingBox();
    const at = await bar.evaluate((el) => ({
      top: el.getBoundingClientRect().top,
      over:
        Number(getComputedStyle(el).zIndex) >
        Number(getComputedStyle(document.querySelector(".nav")!).zIndex),
    }));
    expect(Math.abs(at.top + 3 - header!.height)).toBeLessThanOrEqual(2);
    expect(at.over).toBe(true);
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight / 2, behavior: "instant" }),
    );
    await expect
      .poll(() => bar.evaluate((el) => el.getBoundingClientRect().width / window.innerWidth))
      .toBeGreaterThan(0.3);
  });
});

test("the privacy policy opens its sections by name", async ({ page }) => {
  await page.goto("/polityka-prywatnosci?lang=pl");
  await page.locator(".toc summary").tap();
  await page.locator(".toc a", { hasText: "Twoje prawa" }).tap();
  await expect(page.getByRole("heading", { name: "Twoje prawa" })).toBeInViewport();
});

test.describe("/cv", () => {
  test("contact links are one tidy column, the PDF button stands beside the photo", async ({
    page,
  }) => {
    await page.goto("/cv?lang=pl");
    const links = await page.locator(".cv-contact a").evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { left: Math.round(r.left), height: r.height };
      }),
    );
    expect(links).toHaveLength(5);
    expect(new Set(links.map((l) => l.left)).size).toBe(1);
    expect(Math.min(...links.map((l) => l.height))).toBeGreaterThanOrEqual(44);
    const button = (await page.locator(".cv-download").boundingBox())!;
    const photo = (await page.locator(".cv-photo").boundingBox())!;
    const name = (await page.locator(".cv-head h1").boundingBox())!;
    expect(button.height).toBeGreaterThanOrEqual(44);
    expect(button.x).toBeGreaterThan(photo.x + photo.width);
    expect(button.y).toBeGreaterThan(photo.y - 1);
    expect(button.y + button.height).toBeLessThan(name.y);
    expect(await fontOf(page.locator(".cv-bullets li").first())).toBeGreaterThanOrEqual(15);
  });

  for (const width of [320, 360, 430])
    test(`at ${width}px the name is whole`, async ({ page }) => {
      await page.setViewportSize({ width, height: 780 });
      await page.goto("/cv?lang=pl");
      await page.evaluate(() => document.fonts.ready);
      const cut = await page
        .locator(".cv-head h1")
        .evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(cut).toBeLessThanOrEqual(0);
    });

  test("the printed CV keeps its small print and its line of links", async ({ page }) => {
    await page.goto("/cv?lang=pl");
    await page.emulateMedia({ media: "print" });
    expect(await fontOf(page.locator(".cv-bullets li").first())).toBe(13);
    await expect(page.locator(".cv-dot").first()).toBeVisible();
    await expect(page.locator(".cv-download")).toBeHidden();
  });
});

test.describe("/slowniczek", () => {
  test("search is under the thumb: one tap from the word of the day to the field", async ({
    page,
  }) => {
    await page.goto("/slowniczek?lang=pl");
    const jump = page.getByRole("button", { name: "Szukaj słowa" });
    await expect(jump).toBeVisible();
    const box = (await jump.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.y).toBeGreaterThan(page.viewportSize()!.height * 0.8);
    await jump.tap();
    const field = page.locator("#slw-q");
    await expect(field).toBeFocused();
    await expect(field).toBeInViewport();
    await expect(jump).toBeHidden();
    // the form at the end of the page is not covered
    await page.locator("#zglos").scrollIntoViewIfNeeded();
    await expect(jump).toBeHidden();
  });

  test("categories are one row that is swiped, the note about levels a full target", async ({
    page,
  }) => {
    await page.goto("/slowniczek?lang=pl");
    const row = page.locator(".slw-day .slw-chips");
    const shape = await row.evaluate((el) => ({
      tops: new Set([...el.children].map((c) => Math.round(c.getBoundingClientRect().top))).size,
      swipes: el.scrollWidth > el.clientWidth,
    }));
    expect(shape).toEqual({ tops: 1, swipes: true });
    const summary = await page.locator(".slw-levels summary").boundingBox();
    expect(summary!.height).toBeGreaterThanOrEqual(44);
  });

  test("two fingers zoom the map and keep what is between them; one finger scrolls the page", async ({
    page,
  }) => {
    await page.goto("/slowniczek/mapa?lang=pl");
    const frame = page.locator(".slw-map-scroll");
    await frame.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    // the greeting of the map is over
    await expect(page.locator(".slw-map-stage.is-measured")).toHaveCount(1);
    await page.waitForTimeout(500);
    const box = (await frame.boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", points: [number, number][]) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: points.map(([x, y], id) => ({ x, y, id })),
      });
    const before = await page.evaluate(() => window.scrollY);
    await touch("touchStart", [
      [cx - 40, cy],
      [cx + 40, cy],
    ]);
    for (const d of [46, 52, 58, 62])
      await touch("touchMove", [
        [cx - d, cy],
        [cx + d, cy],
      ]);
    await touch("touchEnd", []);
    await expect(page.locator(".slw-map-zoom-n")).toHaveText("Powiększenie 2 z 4");
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
    // the middle of the map is still in the middle of the frame
    const middle = await frame.evaluate((el) => {
      const s = el.querySelector(".slw-map-stage")!;
      return (el.scrollLeft + el.clientWidth / 2) / s.clientWidth;
    });
    expect(Math.abs(middle - 0.5)).toBeLessThan(0.03);
    // the frame leaves page above and below it to take hold of
    const tall = (await frame.boundingBox())!.height;
    expect(tall).toBeLessThan(page.viewportSize()!.height * 0.7);
    // back out, then one finger over the map moves the page
    await page.getByRole("button", { name: "Pomniejsz" }).tap();
    await expect(page.locator(".slw-map-zoom-n")).toHaveText("Powiększenie 1 z 4");
    await touch("touchStart", [[cx, cy]]);
    for (const d of [20, 60, 100, 140]) await touch("touchMove", [[cx, cy - d]]);
    await touch("touchEnd", []);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 60);
  });
});

test.describe("/kurs", () => {
  const live = (page: Page) =>
    expect(page.locator("main.kurs-page")).toHaveAttribute("data-live", "");

  test("where the script is late, the promise and the signup button do not wait for it", async ({
    page,
  }) => {
    let release = () => {};
    const late = new Promise<void>((done) => (release = done));
    await page.route(/\.m?js(\?|$)/, async (route) => {
      await late;
      await route.continue();
    });
    await page.goto("/kurs?lang=pl", { waitUntil: "commit" });
    await expect(page.locator(".kurs-intro")).toBeVisible();
    // before, a slow phone looked at the empty terminal for 8 s
    await expect(page.locator(".kurs-intro")).toBeHidden({ timeout: 5000 });
    await expect(page.locator("h1.kurs-h1")).toHaveCSS("opacity", "1");
    await expect(page.locator(".kurs-hero-actions")).toHaveCSS("opacity", "1");
    expect(await page.locator("main.kurs-page").getAttribute("data-live")).toBeNull();
    // the script comes: the page stays as it is, the intro does not start over it
    release();
    await live(page);
    await expect(page.locator("main.kurs-page")).toHaveAttribute("data-stage", "still");
    await expect(page.locator(".kurs-intro")).toHaveCount(0);
  });

  test("the robot steps aside when it has nothing to say, and is away from a field being filled in", async ({
    page,
  }) => {
    await page.goto("/kurs?lang=pl");
    await live(page);
    await page.keyboard.press("Escape");
    await page.evaluate(() => {
      const h = document.getElementById("kurs-program-h")!;
      window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 200);
    });
    const bot = page.locator(".kurs-bot");
    await expect(bot).toHaveAttribute("data-shown", "");
    await expect(bot).toHaveAttribute("data-quiet", "", { timeout: 15_000 });
    const width = page.viewportSize()!.width;
    await expect
      .poll(() => bot.evaluate((el) => el.getBoundingClientRect().left))
      .toBeGreaterThan(width - 36);
    await page.locator('#zapis input[name="email"]').focus();
    await expect(bot).toBeHidden();
  });
});
