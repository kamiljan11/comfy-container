// The book as one endless text: from any chapter down and up, with nothing that jumps, stops or leaves a gap
// (ADR 0022; Kamil, 27.12.2026: "the scrolling of the book should be an infinite scroll, not such jumping").
// What the eye sees is recorded on every frame: how far a paragraph in the window has moved since the last one.
import type { CDPSession, Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { chapterTop } from "./readerPlace";

const BOOK = "/ksiazki/short";
/** Four chapters lie between the highest and the lowest one. */
const HIGHEST = "what-is-the-practical-pragmatic-spirituality";
const LOWEST = "always-try-your-very-best";

test.use({ locale: "pl-PL" });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("kj-reader-hint", "1"));
});

interface Seen {
  frames: number;
  /** The most the text has moved against the hand, in one frame. */
  against: number;
  /** The most it has moved in one frame without a scroll that explains it. */
  leap: number;
  /** Frames in which the window showed something that is no chapter. */
  gaps: number;
  /** Where that was, for the message. */
  notes: string[];
}

/** Records every frame until `stop`. `by` = 1 while the hand goes down the book, -1 up. A chapter set above
 *  moves the scroll and leaves the text; one that moves both the wrong way is what is looked for. */
async function record(page: Page, by: 1 | -1, notch: Hand["notch"]) {
  await page.evaluate(
    ({ by, notch }) => {
      const seen = { frames: 0, against: 0, leap: 0, gaps: 0, notes: [] as string[] };
      let probe: Element | null = null;
      let top = 0;
      let time = 0;
      let scroll = 0;
      let before = 0;
      let on = true;
      const pick = () => {
        const middle = innerHeight / 2;
        for (const c of document.querySelectorAll("main > .rd-chapter")) {
          const r = c.getBoundingClientRect();
          if (r.top > middle || r.bottom < middle) continue;
          const all = [...c.querySelectorAll(".rd-open, .rd-body > .rd-b")];
          probe = all.filter((b) => b.getBoundingClientRect().top <= middle).at(-1) ?? all[0];
        }
        top = probe?.getBoundingClientRect().top ?? 0;
        scroll = scrollY;
      };
      const frame = (now: number) => {
        if (!on) return;
        if (probe?.isConnected) {
          const moved = probe.getBoundingClientRect().top - top;
          const against = moved * by;
          // a frame in which the text has not gone with the scroll: the hand may have moved it on, no more
          const alone = Math.abs(moved + scrollY - scroll) > 2;
          const hand = before * 2 + 200 + notch.step * Math.ceil((now - time) / notch.ms + 1);
          const leap = alone ? Math.abs(moved) - hand : 0;
          const where = `${Math.round(moved)} px in ${Math.round(now - time)} ms at ${location.pathname}`;
          if (against > 2) seen.notes.push(`against: ${where}`);
          if (leap > 0) seen.notes.push(`leap: ${where}`);
          seen.against = Math.max(seen.against, against);
          seen.leap = Math.max(seen.leap, leap);
          before = Math.abs(moved);
        } else if (probe) seen.notes.push(`gone at ${location.pathname}`);
        const boxes = [...document.querySelectorAll("main > .rd-chapter")].map((c) =>
          c.getBoundingClientRect(),
        );
        const last = document.querySelector('.rd-chapter[data-chapter="after"]');
        const whole =
          boxes.every((b, i) => i === 0 || Math.abs(b.top - boxes[i - 1].bottom) < 1) &&
          (last !== null || boxes[boxes.length - 1].bottom >= innerHeight);
        if (!whole) seen.gaps++;
        seen.frames++;
        time = now;
        pick();
        requestAnimationFrame(frame);
      };
      pick();
      requestAnimationFrame((now) => {
        time = now;
        pick();
        requestAnimationFrame(frame);
      });
      Object.assign(window, {
        endRecord: () => {
          on = false;
          return seen;
        },
      });
    },
    { by, notch },
  );
  return () => page.evaluate(() => (window as unknown as { endRecord: () => Seen }).endRecord());
}

const at = (page: Page) => new URL(page.url()).pathname.split("/").at(-1);

async function open(page: Page, chapter: string) {
  await page.goto(`${BOOK}/${chapter}?lang=pl`);
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => true));
}

/** One way of moving the text, repeated until the address is `to`. */
type Hand = {
  name: string;
  /** What one turn of the wheel moves, and how often it comes; a finger moves no further than the frame before. */
  notch: { step: number; ms: number };
  move: (page: Page, cdp: CDPSession, by: 1 | -1) => Promise<void>;
};
const wheel = (name: string, step: number, pause: number): Hand => ({
  name,
  notch: { step, ms: pause },
  move: async (page, _cdp, by) => {
    await page.mouse.wheel(0, by * step);
    await page.waitForTimeout(pause);
  },
});
/** A finger drawn over the glass in `ms`; let go while it moves, the text runs on by itself (a fling). */
const swipe = (name: string, distance: number, ms: number, pause: number): Hand => ({
  name,
  notch: { step: 0, ms: 1 },
  move: async (page, cdp, by) => {
    const { width, height } = page.viewportSize()!;
    // clear of the line of progress and of the bars, which take a touch for themselves
    const from = Math.round(height * (by === 1 ? 0.75 : 0.15));
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", y?: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: y === undefined ? [] : [{ x: Math.round(width / 2), y }],
      });
    const start = Date.now();
    const steps = Math.max(6, Math.round(ms / 32));
    await touch("touchStart", from);
    for (let i = 1; i <= steps; i++) {
      await touch("touchMove", from - (by * distance * i) / steps);
      await page.waitForTimeout(Math.max(0, start + (ms * i) / steps - Date.now()));
    }
    await touch("touchEnd");
    await page.waitForTimeout(pause);
  },
});

async function go(page: Page, hand: Hand, by: 1 | -1, to: string): Promise<Seen> {
  const cdp = await page.context().newCDPSession(page);
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width / 2, height / 2);
  const stop = await record(page, by, hand.notch);
  const until = Date.now() + 240_000; // a busy machine moves the finger slower, never the text otherwise
  // the address follows when the finger rests: which chapter is in the window is asked of the page
  const inSight = (share = 0.4) =>
    page.evaluate((share) => {
      const all = [...document.querySelectorAll<HTMLElement>("main > .rd-chapter")];
      const line = innerHeight * share;
      return all.filter((c) => c.getBoundingClientRect().top <= line).at(-1)?.dataset.chapter;
    }, share);
  while ((await inSight()) !== to) {
    if (Date.now() > until) {
      const seen = await stop();
      throw new Error(`never came to ${to}, stands at ${await inSight()}: ${JSON.stringify(seen)}`);
    }
    await hand.move(page, cdp, by);
  }
  // what still comes after the hand has gone: the last of the fling, the chapters set above at rest
  await page.waitForTimeout(1500);
  const seen = await stop();
  // between the two heights it keeps the chapter it had (chapterAt in src/lib/reader/flow.ts)
  const around = [await inSight(), await inSight(0.6)];
  await expect.poll(() => around.includes(at(page))).toBe(true);
  return seen;
}

const SLOW_FINGER = swipe("a slow finger", 480, 500, 120);
const FLINGS = swipe("one fling after another", 370, 120, 250);
const SLOW_WHEEL = wheel("a slow wheel", 100, 90);
const FAST_WHEEL = wheel("a fast wheel", 600, 40);

const steady = (seen: Seen) => {
  expect(seen.notes).toEqual([]);
  expect(seen.against).toBeLessThanOrEqual(2);
  expect(seen.gaps).toBe(0);
  expect(seen.frames).toBeGreaterThan(60);
};
/** As in Safari before version 27: the browser does not keep the text in its place by itself. */
const noAnchoring = (page: Page) =>
  page.addStyleTag({ content: "* { overflow-anchor: none !important }" });

for (const [width, height, hands] of [
  [360, 640, [FLINGS]],
  [390, 844, [SLOW_FINGER]],
  [1280, 800, [SLOW_WHEEL, FAST_WHEEL]],
] as const)
  test.describe(`${width}x${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: width < 900, isMobile: width < 900 });
    for (const hand of hands)
      test(`${hand.name}: through four chapters down and up again, nothing jumps`, async ({
        page,
      }) => {
        test.setTimeout(600_000);
        await open(page, HIGHEST);
        steady(await go(page, hand, 1, LOWEST));
        steady(await go(page, hand, -1, HIGHEST));
      });
    if (width === 360) return; // the same way as at 390
    test("whoever opens a chapter in the middle goes up into the ones before it", async ({
      page,
    }) => {
      test.setTimeout(300_000);
      await open(page, LOWEST);
      await noAnchoring(page);
      steady(await go(page, width < 900 ? FLINGS : FAST_WHEEL, -1, HIGHEST));
    });
  });

test.describe("the whole book on the page", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  const chapters = (page: Page) => page.locator("main > .rd-chapter").count();
  /** Whether the browser leaves a chapter alone: nothing in it is drawn or styled. */
  const drawn = (page: Page) =>
    page.locator("main > .rd-chapter").evaluateAll(
      (all) =>
        all.filter((c) =>
          (c.querySelector("h1") as HTMLElement).checkVisibility({
            contentVisibilityAuto: true,
          }),
        ).length,
    );

  test("comes while the text rests, is counted as no jump, and costs little", async ({ page }) => {
    await page.addInitScript(() => {
      const shifts: number[] = [];
      Object.assign(window, { shifts });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) shifts.push((e as unknown as { value: number }).value);
      }).observe({ type: "layout-shift", buffered: true });
    });
    await open(page, LOWEST);
    await expect.poll(() => chapters(page), { timeout: 30_000 }).toBe(22);
    await expect.poll(() => drawn(page)).toBeLessThanOrEqual(4);
    const shifted = await page.evaluate(() =>
      (window as unknown as { shifts: number[] }).shifts.reduce((a, b) => a + b, 0),
    );
    expect(shifted).toBeLessThan(0.1);
    await expect.poll(() => at(page)).toBe(LOWEST);
    // twenty chapters came around it, and it stands where it stood
    await expect.poll(async () => Math.abs((await chapterTop(page)) - 48)).toBeLessThanOrEqual(1);
  });

  test("a chapter entered late does not throw the text about", async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, LOWEST);
    await expect.poll(() => chapters(page), { timeout: 30_000 }).toBe(22);
    await expect.poll(() => drawn(page)).toBeLessThanOrEqual(4);
    // a slow phone: the router puts the next chapter on the page two thirds of a second after it was asked to
    await page.evaluate(() => {
      type Start = (...args: unknown[]) => Promise<unknown>;
      const router = (window as unknown as { __TSR_ROUTER__: { startTransition: Start } })
        .__TSR_ROUTER__;
      let start = router.startTransition;
      Object.defineProperty(router, "startTransition", {
        get:
          () =>
          async (...args: unknown[]) => {
            await new Promise((r) => setTimeout(r, 650));
            return start(...args);
          },
        set: (next: Start) => (start = next),
      });
      const here = document.querySelector("[data-here]")!.getBoundingClientRect();
      window.scrollBy({ top: here.bottom - innerHeight * 0.6, behavior: "instant" });
    });
    await page.waitForTimeout(500);
    const cdp = await page.context().newCDPSession(page);
    await swipe("one move", 250, 600, 0).move(page, cdp, 1);
    // it rests in the next chapter, which is not entered yet
    let last = NaN;
    const rests = async () => {
      const y = await page.evaluate(() => scrollY);
      const same = y === last;
      last = y;
      return same;
    };
    await expect.poll(rests, { intervals: [120] }).toBe(true);
    expect(at(page)).toBe(LOWEST);
    const most = page.evaluate(async () => {
      const middle = innerHeight / 2;
      const all = [...document.querySelectorAll(".rd-open, .rd-body > .rd-b")];
      const probe = all.filter((b) => b.getBoundingClientRect().top <= middle).at(-1)!;
      const from = probe.getBoundingClientRect().top;
      let most = 0;
      const until = performance.now() + 5000;
      let faces = 0;
      while (performance.now() < until) {
        await new Promise(requestAnimationFrame);
        most = Math.max(most, Math.abs(probe.getBoundingClientRect().top - from));
        // faces that come late: the heights are measured again, before the chapter is entered and after
        if (performance.now() - faces > 400) {
          faces = performance.now();
          document.fonts.dispatchEvent(new Event("loadingdone"));
        }
      }
      return most;
    });
    await expect.poll(() => at(page)).not.toBe(LOWEST);
    expect(await most).toBeLessThanOrEqual(2);
  });

  /** Every chapter of the short book stands on the page. */
  const whole = (page: Page) => expect.poll(() => chapters(page), { timeout: 30_000 }).toBe(22);

  test("a word looked for opens at its place, and stays there when the book comes around it", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await open(page, LOWEST);
    await whole(page);
    await page.locator(".rd-tool-contents").click();
    const sheet = page.getByRole("dialog", { name: "Spis treści" });
    await sheet.getByRole("searchbox").fill("breathing");
    await page.keyboard.press("Enter");
    await sheet.locator(".rd-hits li a").last().click();
    await expect(sheet).toBeHidden();
    await expect.poll(() => at(page)).not.toBe(LOWEST);
    const found = page.locator(":focus");
    await expect(found).toContainText(/breathing/i);
    const chapter = at(page);
    const top = () => found.evaluate((el) => Math.round(el.getBoundingClientRect().top));
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const before = await top();
    await whole(page);
    expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(2);
    await expect(found).toBeInViewport();
    expect(at(page)).toBe(chapter);
  });

  test("without the net it goes up and down through the whole book", async ({ page, context }) => {
    test.setTimeout(240_000);
    await open(page, LOWEST);
    // the book is on the device, and most of it not on the page yet
    await expect
      .poll(() => page.evaluate(() => caches.match("/ksiazki/-/short.json").then((r) => !!r)), {
        timeout: 15_000,
      })
      .toBe(true);
    await context.setOffline(true);
    steady(await go(page, FLINGS, -1, HIGHEST));
    await whole(page);
    const next = (await page.locator(".rd-way-next").getAttribute("href"))!;
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => new URL(page.url()).pathname).toBe(new URL(next, page.url()).pathname);
    await whole(page);
  });

  test("no rule of the reader restyles the page with every chapter", async ({ page }) => {
    await open(page, LOWEST);
    const costly = await page.evaluate(() => {
      const found: string[] = [];
      let read = 0;
      const look = (rules: CSSRuleList) => {
        for (const rule of rules) {
          if (rule instanceof CSSStyleRule) {
            read++;
            // an attribute or :not() inside :has(), or everything on the page after it (ADR 0022)
            const [, ...inside] = rule.selectorText.split(":has(");
            if (inside.some((x) => /^[^)]*(\[|:not\()/.test(x))) found.push(rule.selectorText);
            if (/^html:has\(.*\s\*/m.test(rule.selectorText)) found.push(rule.selectorText);
          } else if ("cssRules" in rule) look(rule.cssRules as CSSRuleList);
        }
      };
      for (const sheet of document.styleSheets)
        if (/\/reader-[^/]*\.css/.test(sheet.href ?? "")) look(sheet.cssRules);
      return { found, read };
    });
    expect(costly.read).toBeGreaterThan(100);
    expect(costly.found).toEqual([]);
  });

  test("the paragraph stays when the phone is turned, and the way up is still steady", async ({
    page,
  }) => {
    test.setTimeout(300_000);
    await open(page, LOWEST);
    await noAnchoring(page);
    await expect.poll(() => chapters(page), { timeout: 30_000 }).toBe(22);
    await page.locator("#b4").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(500);
    const line = () =>
      page.evaluate(() => {
        const all = [...document.querySelectorAll<HTMLElement>("[data-here] .rd-b")];
        return all.filter((b) => b.getBoundingClientRect().top <= 96).at(-1)?.id;
      });
    const before = await line();
    expect(before).toMatch(/^b[34]$/);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect.poll(line).toBe(before);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(line).toBe(before);
    expect(at(page)).toBe(LOWEST);
    // letters of another size: every chapter above is taller now
    await page.locator(".rd-tool-look").click();
    const larger = page.locator(".rd-size button").last();
    for (let i = 0; i < 2; i++) await larger.click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    steady(await go(page, FLINGS, -1, HIGHEST));
  });
});
