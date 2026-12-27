// The book in pages of the size of the screen, one after another, forward and back (ADR 0026; Kamil,
// 25.12.2026: "there should be the navigation, so that the pages go in turn, or back").
import type { Page } from "@playwright/test";
import { SIZE_STEPS } from "../src/lib/reader/storage";
import { expect, newBoundedContext, test } from "./fixtures";
import { readDown } from "./readerPlace";

const OPENING = "/ksiazki/short/opening";
const SECOND = "/ksiazki/short/what-is-spirituality";
const LONGEST = "/ksiazki/full/cultivate-spiritual-sensitivity";
const PHONE = { width: 390, height: 844 };
const LAPTOP = { width: 1366, height: 768 };

test.use({ locale: "pl-PL", turn: "pages" });
test.beforeEach(({ page }) =>
  page.addInitScript(() => localStorage.setItem("kj-reader-hint", "1")),
);

const start = async (page: Page, path: string, hash = "") => {
  await page.goto(`${path}?lang=pl${hash}`);
  await expect(page.locator(".rd[data-paged]")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  // the chapters on both sides stand ready
  await expect.poll(() => page.locator(".rd-chapter").count()).toBeGreaterThan(1);
  await page.waitForTimeout(150);
};
/** "Strona 4 z 12 w rozdziale" and the chapter in the address. */
const where = async (page: Page) => {
  // the number follows its page one frame later
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => setTimeout(() => setTimeout(r, 20)))),
  );
  const text = (await page.locator(".rd-where span").first().textContent()) ?? "";
  const [, now, count] = /Strona (\d+) z (\d+)/.exec(text) ?? [];
  return {
    now: Number(now),
    count: Number(count),
    id: new URL(page.url()).pathname.split("/").at(-1),
  };
};
/** What is wrong with the page on the screen: a line or a picture cut by an edge, a heading at its end. */
const faults = (page: Page) =>
  page.evaluate(() => {
    const over = (s: string) => document.querySelector(s)!.getBoundingClientRect();
    const [from, to] = [over(".rd-over-top").bottom, over(".rd-over-end").top];
    const bar = document.querySelector(".rd-bar")!.getBoundingClientRect().top;
    const out: string[] = [];
    if (to > bar + 1) out.push(`the page goes under the bar: ${to} > ${bar}`);
    let last: { bottom: number; el: Element; colon?: boolean } | undefined;
    const walk = document.createTreeWalker(document.querySelector("main")!, 4);
    const range = document.createRange();
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.nodeValue?.trim() || !n.parentElement?.getClientRects().length) continue;
      const folded = n.parentElement.closest("details:not([open])");
      if (folded && !n.parentElement.closest("summary")) continue;
      range.selectNodeContents(n);
      // the box of a line in the serif has empty room above the letters (pages/measure.ts)
      const letters = parseFloat(getComputedStyle(n.parentElement).fontSize) * 1.25;
      for (const box of range.getClientRects()) {
        const r = {
          top: Math.max(box.top, box.bottom - letters),
          bottom: box.bottom,
          height: box.height,
        };
        if (r.bottom <= from + 3 || r.top >= to - 3) continue;
        if (r.top < from - 3 || r.bottom > to + 3)
          out.push(`cut: ${n.nodeValue.slice(0, 40)} ${r.top}-${r.bottom} in ${from}-${to}`);
        if (!last || r.bottom > last.bottom) {
          // the last line of a paragraph that announces what comes next
          const p = n.parentElement.closest("p, li");
          const end = p?.getBoundingClientRect().bottom ?? 0;
          const colon = !!p && /:\s*$/.test(p.textContent ?? "") && end - r.bottom < r.height;
          last = { bottom: r.bottom, el: n.parentElement, colon };
        }
      }
    }
    for (const img of document.querySelectorAll("main img")) {
      const r = img.getBoundingClientRect();
      if (
        r.height &&
        r.bottom > from + 3 &&
        r.top < to - 3 &&
        (r.top < from - 3 || r.bottom > to + 3)
      )
        out.push(`picture cut: ${img.getAttribute("src")} ${r.top}-${r.bottom} in ${from}-${to}`);
      if (r.height && r.bottom > from + 3 && r.top < to - 3 && (!last || r.bottom > last.bottom))
        last = { bottom: r.bottom, el: img };
    }
    if (!last) out.push("an empty page");
    // the last words of a chapter may be a heading themselves: nothing follows it
    const [now, count] = document.querySelector(".rd-where")!.textContent!.match(/\d+/g)!;
    if (now !== count && last?.el.closest("p, li") && last.colon)
      out.push(`ends with a colon: ${last.el.textContent?.slice(-60)}`);
    if (now !== count && last?.el.closest("h2, h3, .rd-label, .rd-leadin"))
      out.push(`ends with ${last.el.textContent}`);
    return out;
  });
/** The first words on the page. */
const firstWords = (page: Page) =>
  page.evaluate(() => {
    const from = document.querySelector(".rd-over-top")!.getBoundingClientRect().bottom;
    const range = document.createRange();
    const walk = document.createTreeWalker(document.querySelector("main")!, 4);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.nodeValue?.trim()) continue;
      range.selectNodeContents(n);
      const r = [...range.getClientRects()].find((c) => c.bottom > from + 8);
      if (r) return n.nodeValue.trim();
    }
    return "";
  });

for (const [name, viewport] of [
  ["phone", PHONE],
  ["laptop", LAPTOP],
] as const)
  test.describe(`on a ${name}`, () => {
    test.use({ viewport, hasTouch: name === "phone" });

    test("by arrows only from the opening into chapter 2, and back, page by page", async ({
      page,
    }) => {
      test.slow();
      await start(page, OPENING);
      const seen: string[] = [];
      let at = await where(page);
      expect(at.now).toBe(1);
      while (at.id !== "what-is-spirituality" && seen.length < 60) {
        expect(await faults(page), JSON.stringify(at)).toEqual([]);
        seen.push(`${at.id} ${at.now}/${at.count}`);
        const before = at;
        await page.keyboard.press("ArrowRight");
        const last = before.now === before.count;
        await expect
          .poll(async () => {
            at = await where(page);
            return last ? at.id !== before.id && at.now === 1 : at.now === before.now + 1;
          })
          .toBe(true);
      }
      expect(at).toMatchObject({ id: "what-is-spirituality", now: 1 });
      await expect(page).toHaveTitle(/^What Is Spirituality\?/);
      // the same pages the other way round: from a first page to the LAST one of the chapter before
      for (const page_ of [...seen].reverse()) {
        await page.keyboard.press("ArrowLeft");
        await expect
          .poll(async () => {
            const a = await where(page);
            return `${a.id} ${a.now}/${a.count}`;
          })
          .toBe(page_);
      }
      await page.keyboard.press("ArrowLeft"); // nothing before the first page
      expect(await where(page)).toMatchObject({ id: "opening", now: 1 });
    });

    test("another size of the letters keeps the paragraph, and so does another window", async ({
      page,
    }) => {
      await start(page, SECOND, "#b8");
      const inSight = () =>
        page.locator("#b8").evaluate((el) => {
          const r = el.getBoundingClientRect();
          const to = document.querySelector(".rd-over-end")!.getBoundingClientRect().top;
          return r.top < to && r.bottom > 48;
        });
      expect(await inSight()).toBe(true);
      for (const change of ["Większe litery", "Większe litery", "Mniejsze litery"]) {
        await page.getByRole("button", { name: change }).click();
        await page.waitForTimeout(150);
        expect(await inSight(), change).toBe(true);
        expect(await faults(page), change).toEqual([]);
      }
      await page.setViewportSize({ width: viewport.height, height: 600 });
      await page.waitForTimeout(400);
      expect(await inSight()).toBe(true);
      expect(await faults(page)).toEqual([]);
      await page.setViewportSize(viewport);
      await page.waitForTimeout(400);
      expect(await inSight()).toBe(true);
    });

    test("pages and scrolling hold the same place, also after a reload", async ({ page }) => {
      await start(page, SECOND);
      for (let i = 0; i < 3; i++) await page.keyboard.press("PageDown");
      await page.waitForTimeout(800);
      const words = await firstWords(page);
      const at = await where(page);
      expect(at.now).toBe(4);
      await page.reload();
      await expect(page.locator(".rd[data-paged]")).toBeVisible();
      await expect.poll(async () => (await where(page)).now).toBe(4);
      expect(await firstWords(page)).toBe(words);

      await page.getByRole("button", { name: "Przewijanie", exact: true }).click();
      await expect(page.locator(".rd[data-paged]")).toHaveCount(0);
      const near = () =>
        page.evaluate(
          (w) =>
            [...document.querySelectorAll("[data-here] .rd-b")].some((b) => {
              const r = b.getBoundingClientRect();
              return b.textContent?.includes(w) && r.top < 300 && r.bottom > 48;
            }),
          words,
        );
      await expect.poll(near).toBe(true);
      await page.waitForTimeout(800);
      await page.reload();
      await expect(page.locator(".rd[data-ready]")).toBeVisible();
      await expect(page.locator(".rd[data-paged]")).toHaveCount(0);
      await expect.poll(near).toBe(true);
      await page.getByRole("button", { name: "Kartki", exact: true }).click();
      await expect.poll(async () => (await where(page)).now).toBe(4);
    });

    test("a found word, a bookmark and the line of progress lead to their page", async ({
      page,
    }) => {
      await start(page, SECOND, "#b16");
      expect(await faults(page)).toEqual([]);
      await expect(page.locator("#b16")).toBeInViewport();
      await page.getByRole("button", { name: "Zakładka przy tym akapicie" }).click();
      const mark = page.getByRole("button", { name: "Zakładka przy tym akapicie" });
      await expect(mark).toHaveAttribute("aria-pressed", "true");
      await page.keyboard.press("Home");
      expect((await where(page)).now).toBe(1);
      await expect(mark).toHaveAttribute("aria-pressed", "false");
      const slider = page.getByRole("slider", { name: "Miejsce w rozdziale" });
      const { count } = await where(page);
      await slider.fill(String(count - 1));
      expect((await where(page)).now).toBe(count);

      await page.getByRole("button", { name: "Znajdź słowo w książce" }).click();
      await page.keyboard.type("breathing");
      await page.keyboard.press("Enter");
      await page.locator(".rd-hits a").nth(3).click();
      await expect
        .poll(async () => (await where(page)).id)
        .toBe("develop-formal-spiritual-practice");
      const hit = () =>
        page.evaluate(() => {
          const [range] = CSS.highlights.get("rd-found") ?? [];
          const r = (range as Range | undefined)?.getBoundingClientRect();
          const to = document.querySelector(".rd-over-end")!.getBoundingClientRect().top;
          return !!r && r.top > 40 && r.bottom < to + 1;
        });
      await expect.poll(hit).toBe(true);
      await page.getByRole("button", { name: "Wróć tam, gdzie czytałeś" }).click();
      await expect
        .poll(() => where(page))
        .toMatchObject({ id: "what-is-spirituality", now: count });
    });
  });

test.describe("the top of a page", () => {
  test.use({ viewport: PHONE });

  for (const size of [0, 2, SIZE_STEPS.length - 1])
    test(`has no remains of the line before it, letters ${SIZE_STEPS[size]}`, async ({ page }) => {
      test.slow();
      await page.addInitScript((size) => {
        localStorage.setItem("kj-reader-look", JSON.stringify({ size, spacing: "tight" }));
      }, size);
      await start(page, "/ksiazki/full/what-is-the-essence-of-suffering");
      expect(await page.evaluate(() => document.fonts.check("18px Literata"))).toBe(true);
      const cut: string[] = [];
      for (let i = 2; i <= 14; i++) {
        await page.keyboard.press("PageDown");
        const at = await where(page);
        expect(at.now).toBe(i);
        // tails of g, y and p hang down to just under the cover, the first line begins lower
        const y = await page.evaluate(
          () => document.querySelector(".rd-over-top")!.getBoundingClientRect().bottom,
        );
        const strip = () => page.screenshot({ clip: { x: 0, y, width: PHONE.width, height: 2 } });
        const seen = await strip();
        const hide = await page.addStyleTag({
          content: "main .rd-b, main .rd-b * { color: transparent !important }",
        });
        if (!seen.equals(await strip())) cut.push(`page ${i}`);
        await hide.evaluate((el) => (el as Element).remove());
      }
      expect(cut).toEqual([]);
    });
});

test.describe("a thumb", () => {
  test.use({ viewport: PHONE, hasTouch: true });

  test("turns the page at the sides and by a swipe; the middle hides and shows the bars", async ({
    page,
  }) => {
    await start(page, SECOND);
    const now = async () => (await where(page)).now;
    await page.touchscreen.tap(360, 300);
    await expect.poll(now).toBe(2);
    await page.touchscreen.tap(30, 300);
    await expect.poll(now).toBe(1);
    await page.touchscreen.tap(195, 420);
    await expect(page.locator(".rd-tool-contents")).toBeHidden();
    await expect(page.locator(".rd-top")).not.toBeInViewport();
    expect(await now()).toBe(1);
    await page.touchscreen.tap(195, 420);
    await expect(page.locator(".rd-tool-contents")).toBeInViewport({ ratio: 1 });

    const swipe = (from: number, to: number) =>
      page.evaluate(
        ([a, b]) => {
          const main = document.querySelector("main")!;
          const touch = (x: number) =>
            new Touch({ identifier: 1, target: main, clientX: x, clientY: 400 });
          const fire = (type: string, x: number, touches: Touch[]) =>
            main.dispatchEvent(
              new TouchEvent(type, { bubbles: true, touches, changedTouches: [touch(x)] }),
            );
          fire("touchstart", a, [touch(a)]);
          fire("touchend", b, []);
        },
        [from, to],
      );
    await swipe(300, 100);
    await expect.poll(now).toBe(2);
    await swipe(100, 300);
    await expect.poll(now).toBe(1);
  });

  test("auto-scroll changes to scrolling, and says so", async ({ page }) => {
    await start(page, SECOND);
    await page.getByRole("button", { name: "Przewijaj tekst automatycznie" }).click();
    await expect(page.locator(".rd-notice")).toContainText("trybie „Przewijanie”");
    await expect(page.locator(".rd[data-paged]")).toHaveCount(0);
    await expect(page.getByRole("group", { name: "Przewijanie samo" })).toBeVisible();
  });

  test("a page of the longest chapter turns within a tenth of a second on a slow phone", async ({
    page,
  }) => {
    test.slow();
    await start(page, LONGEST);
    const session = await page.context().newCDPSession(page);
    await session.send("Emulation.setCPUThrottlingRate", { rate: 6 });
    await page.waitForTimeout(2500);
    const times = await page.evaluate(async () => {
      const out: number[] = [];
      for (let i = 0; i < 12; i++) {
        const from = performance.now();
        window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
        // until the new page has been painted
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
        out.push(performance.now() - from);
        await new Promise((r) => setTimeout(r, 400));
      }
      return out.sort((a, b) => a - b);
    });
    console.log("[pages] ms for a page, 6x slower processor:", times.map(Math.round).join(" "));
    expect(times[Math.floor(times.length / 2)]).toBeLessThan(100);
  });
});

test.describe("on a computer", () => {
  test.use({ viewport: LAPTOP });

  test("large arrows stand beside the text, Space and the wheel turn pages too", async ({
    page,
  }) => {
    await start(page, SECOND);
    const now = async () => (await where(page)).now;
    const next = page.locator(".rd-turn-next");
    const box = (await next.boundingBox())!;
    const text = (await page.locator("[data-here] #b2").boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(text.x + text.width);
    expect(box.height).toBeGreaterThanOrEqual(100);
    await next.click();
    await expect.poll(now).toBe(2);
    await page.locator(".rd-turn-prev").click();
    await expect.poll(now).toBe(1);
    await page.keyboard.press("Space");
    await expect.poll(now).toBe(2);
    await page.keyboard.press("Shift+Space");
    await expect.poll(now).toBe(1);
    await page.mouse.move(800, 400);
    await page.mouse.wheel(0, 200);
    await expect.poll(now).toBe(2);
    // a click on the words does not take the page away: they may be marked
    await page.locator("#b4").click();
    expect(await now()).toBe(2);
    // the bar keeps the way to the next chapter
    await page
      .locator(".rd-bar")
      .getByRole("link", { name: /^Następny rozdział: 3/ })
      .click();
    await expect.poll(() => where(page)).toMatchObject({ id: "what-is-consciousness", now: 1 });
  });

  for (const [key, addresses] of [
    ["short", 22],
    ["full", 23],
  ] as const)
    test(`there is no dead end in the ${key} book, and no page is faulty`, async ({ page }) => {
      test.setTimeout(1_200_000);
      await start(page, `/ksiazki/${key}/opening`);
      const chapters: string[] = [];
      const bad: string[] = [];
      for (let i = 0; i < 900; i++) {
        const at = await where(page);
        if (chapters.at(-1) !== at.id) chapters.push(at.id!);
        for (const f of await faults(page)) bad.push(`${at.id} ${at.now}: ${f}`);
        if (at.id === "after" && at.now === at.count) break;
        const before = `${at.id} ${at.now}`;
        await page.keyboard.press("ArrowRight");
        await expect
          .poll(async () => {
            const a = await where(page);
            return `${a.id} ${a.now}`;
          })
          .not.toBe(before);
      }
      expect(bad).toEqual([]);
      expect(chapters).toHaveLength(addresses);
      expect(chapters.at(-1)).toBe("after");
    });
});

test("a picture has its room before it comes, so nothing below it moves", async ({ page }) => {
  await page.setViewportSize(PHONE);
  let release = () => {};
  const gate = new Promise<void>((go) => (release = go));
  await page.route(/\/books\/(web|plates)\//, async (r) => {
    await gate;
    await r.continue();
  });
  await page.goto(`${OPENING}?lang=pl`, { waitUntil: "commit" });
  await expect(page.locator(".rd[data-paged]")).toBeVisible();
  await page.waitForTimeout(500);
  const heights = () =>
    page
      .locator("[data-here] .rd-body img")
      .evaluateAll((all) => all.map((i) => Math.round(i.clientHeight)));
  const before = await heights();
  expect(before.length).toBeGreaterThan(2);
  for (const h of before) expect(h).toBeGreaterThan(50);
  release();
  await page.waitForLoadState("networkidle");
  expect(await heights()).toEqual(before);
});

test("without JavaScript the text scrolls as before", async ({ browser }) => {
  const context = await newBoundedContext(browser, { javaScriptEnabled: false, viewport: PHONE });
  const page = await context.newPage();
  await page.goto(SECOND);
  await expect(page.locator(".rd-next")).toHaveCount(1);
  await expect(page.locator(".rd-over, .rd-turn")).toHaveCount(0);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe(
    "hidden",
  );
  await context.close();
});

// Kamil, 25.12.2026, for the third time: "remember that there should be those navigation buttons"
for (const turn of ["pages", "scroll"] as const)
  for (const [name, viewport] of [
    ["phone", PHONE],
    ["laptop", LAPTOP],
  ] as const)
    test.describe(`"Wstecz" and "Dalej" on a ${name}, ${turn}`, () => {
      test.use({ viewport, turn, hasTouch: name === "phone" });

      const button = (page: Page, word: "Wstecz" | "Dalej") =>
        page.getByRole("button", { name: word, exact: true });
      /** Both in sight, large enough, and nothing lies over them. */
      const inHand = async (page: Page, when: string) => {
        for (const word of ["Wstecz", "Dalej"] as const) {
          const b = button(page, word);
          await expect(b, `${word}, ${when}`).toBeInViewport({ ratio: 1 });
          const box = (await b.boundingBox())!;
          expect(box.height).toBeGreaterThanOrEqual(48);
          expect(box.width).toBeGreaterThanOrEqual(48);
          const free = await b.evaluate((el) => {
            const r = el.getBoundingClientRect();
            return [
              [0.5, 0.5],
              [0.15, 0.2],
              [0.85, 0.8],
            ].every(([x, y]) => {
              const top = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y);
              return !!top && el.contains(top);
            });
          });
          expect(free, `${word} is covered, ${when}`).toBe(true);
          if (name === "laptop") await expect(b.locator("span")).toBeVisible();
        }
      };
      const begin = async (page: Page, path: string) => {
        await page.goto(`${path}?lang=pl`);
        await expect(page.locator(".rd[data-ready]")).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(700);
      };
      const height = () => viewport.height;
      const y = readDown;
      const id = (page: Page) => new URL(page.url()).pathname.split("/").at(-1);

      test("are there on the first, a middle and the last page, and do what they say", async ({
        page,
      }) => {
        test.slow();
        await begin(page, SECOND);
        await inHand(page, "first page");
        // one page or one screen
        if (turn === "pages") {
          await button(page, "Dalej").click();
          await expect.poll(async () => (await where(page)).now).toBe(2);
          await inHand(page, "middle");
          await button(page, "Wstecz").click();
          await expect.poll(async () => (await where(page)).now).toBe(1);
          await page.keyboard.press("End");
          const { now, count } = await where(page);
          expect(now).toBe(count);
        } else {
          await button(page, "Dalej").click();
          await expect.poll(() => y(page)).toBeGreaterThan(height() * 0.6);
          expect(await y(page)).toBeLessThan(height());
          await inHand(page, "middle");
          await button(page, "Wstecz").click();
          await expect.poll(() => y(page)).toBeLessThan(5);
          await page
            .locator("[data-here] .rd-b")
            .last()
            .evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
          await page.waitForTimeout(300);
        }
        await inHand(page, "last page");
        // on into the next chapter
        for (let i = 0; i < 3 && id(page) === "what-is-spirituality"; i++) {
          await button(page, "Dalej").click();
          await page.waitForTimeout(400);
        }
        expect(id(page)).toBe("what-is-consciousness");
        await inHand(page, "next chapter");
        for (let i = 0; i < 3 && id(page) !== "what-is-spirituality"; i++) {
          await button(page, "Wstecz").click();
          await page.waitForTimeout(400);
        }
        expect(id(page)).toBe("what-is-spirituality");
        // the chapters and the contents stand beside them, one tap away
        for (const rel of ["prev", "next"])
          await expect(page.locator(`.rd-bar a[rel="${rel}"]`)).toBeInViewport({ ratio: 1 });
        await expect(page.locator(".rd-tool-contents")).toBeInViewport({ ratio: 1 });
      });

      test("stay when the bars are hidden and while the text scrolls by itself", async ({
        page,
      }) => {
        await begin(page, SECOND);
        if (name === "phone") {
          await page.touchscreen.tap(195, 420);
          await expect(page.locator(".rd")).toHaveAttribute("data-bars", "off");
          await inHand(page, "bars hidden");
          await button(page, "Dalej").click();
          await inHand(page, "bars hidden, after a page");
          await page.touchscreen.tap(195, 420);
        }
        await page.getByRole("button", { name: "Przewijaj tekst automatycznie" }).click();
        await expect(page.getByRole("group", { name: "Przewijanie samo" })).toBeVisible();
        await inHand(page, "auto-scroll");
      });

      test("the first page of the book leads back to its title page, the last one to the end page", async ({
        page,
      }) => {
        await begin(page, OPENING);
        await inHand(page, "first page of the book");
        await button(page, "Wstecz").click();
        await expect(page).toHaveURL(/\/ksiazki\/short(\?|$)/);
        await expect(page.locator(".rd-go")).toBeVisible();

        await begin(page, "/ksiazki/short/after");
        if (turn === "pages") {
          await page.keyboard.press("End");
          const { now, count } = await where(page);
          expect(now).toBe(count);
          expect(count).toBeGreaterThan(1);
        } else {
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
          await page.waitForTimeout(300);
        }
        await inHand(page, "last page of the book");
        await button(page, "Dalej").click();
        const panel = page.getByRole("region", { name: "Co dalej?" });
        await expect(panel.getByRole("link", { name: /^Pełny przewodnik/ })).toBeInViewport();
        await inHand(page, "end page");
      });

      if (turn === "scroll")
        test("back from a chapter opened by a link goes on into the one before it", async ({
          page,
        }) => {
          await begin(page, SECOND);
          await button(page, "Wstecz").click();
          await expect(page).toHaveURL(/what-is-the-essence-of-suffering/);
          expect(await y(page)).toBeGreaterThan(300); // its end, not its beginning
        });
    });

test("the first visit among pages is told how they turn, and a chapter opened by a link opens at its first page", async ({
  page,
}) => {
  await page.setViewportSize(LAPTOP);
  await page.addInitScript(() => localStorage.removeItem("kj-reader-hint"));
  // the chapters around it, and the faces, come after the first page
  for (const path of ["/ksiazki/full/practice-micro-awareness", SECOND]) {
    await page.goto(`${path}?lang=pl`);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1200);
    expect(await where(page)).toMatchObject({ now: 1, id: path.split("/").at(-1) });
    await expect(page.locator("[data-here] h1")).toBeInViewport();
  }
  const hint = page.locator(".rd-hint");
  await expect(hint).toContainText("Strony przewracasz strzałkami");
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press("PageDown");
    await page.waitForTimeout(150);
  }
  await expect(hint).toHaveCount(0);
  // the pages of the chapter before are full of pictures, which come late
  await page.locator('.rd-bar a[rel="prev"]').click();
  for (const wait of [300, 1500, 1500]) {
    await page.waitForTimeout(wait);
    expect(await where(page)).toMatchObject({ now: 1, id: "what-is-the-essence-of-suffering" });
  }
});

test("the opening pages of the short book end with words, on the page and in the contents", async ({
  page,
}) => {
  await page.setViewportSize(LAPTOP);
  await start(page, OPENING);
  await expect(page.locator(".rd-side-toc a", { hasText: "Key Goals and Benefits" })).toHaveCount(
    1,
  );
  await expect(page.locator(".rd-side-toc .rd-toc-in").first()).not.toContainText(
    "Simplified Practical Spirituality",
  );
  await page.keyboard.press("End");
  const { now, count } = await where(page);
  expect(now).toBe(count);
  await expect(page.locator("[data-here] .rd-b").last()).toContainText("comes from within.");
  await expect(page.locator("[data-here] .rd-b").last()).toBeInViewport();
});
