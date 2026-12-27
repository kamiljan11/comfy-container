// /kurs: the course landing (Polish only) and /kurs/potwierdz, the page behind the link in the waitlist email.
// CI has no RESEND_API_KEY, so a submit exercises the error path without sending anything.
import { test, expect, newBoundedContext } from "./fixtures";
import type { Page } from "@playwright/test";
import { faq, threadBotChangedMind } from "../src/content/kurs/pl";

// React attaches the skip keys, clicks and form state only after hydration; the server HTML is
// already visible before that, so a test acting at once can race it (data-live: kurs.tsx)
const hydrated = (page: Page) =>
  expect(page.locator("main.kurs-page")).toHaveAttribute("data-live", "");

// A phone whose script is late gets the finished page instead of the intro (kursIntroGate.ts, LATE_MS;
// e2e/reading.mobile.spec.ts). A loaded test machine is such a phone: where a test is about the intro itself,
// that clock is put off. Call it before page.goto.
const quickPhone = (page: Page) =>
  page.addInitScript(() => {
    const later = window.setTimeout.bind(window);
    window.setTimeout = ((fn: () => void, ms?: number) =>
      later(fn, String(fn).includes(".kurs-page") ? 60_000 : ms)) as typeof window.setTimeout;
  });

// scrollY unchanged over a few frames: smooth scrolling (scroll-behavior or a focus jump) is over
const scrollSettled = (page: Page) =>
  page.waitForFunction(
    () =>
      new Promise<boolean>((done) => {
        const y = window.scrollY;
        setTimeout(() => done(window.scrollY === y), 150);
      }),
  );

test("/kurs shows the promise, the whole program and the signup form, in Polish", async ({
  page,
}) => {
  await page.goto("/kurs?lang=pl");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("h1.kurs-h1")).toContainText("Claude od zera");
  await expect(page.locator(".kurs-lesson")).toHaveCount(18);
  await expect(page.locator(".kurs-lang-note")).toHaveCount(0);
  await expect(page.locator("#zapis form")).toBeVisible();
  // the hero CTA leads to the form
  await page.locator("#kurs-hero-cta").click();
  await expect(page).toHaveURL(/#zapis$/);
});

test("/kurs in the English site says the course is in Polish only", async ({ page }) => {
  await page.goto("/kurs?lang=en");
  await page.waitForLoadState("networkidle");
  await expect(page.locator(".kurs-lang-note")).toContainText("Polish only");
});

test("the signup form needs a goal, then reports a server problem with the contact address", async ({
  page,
}) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.waitForLoadState("networkidle");
  const form = page.locator("#zapis form");
  await form.locator('input[name="email"]').fill("test@example.pl");
  await form.locator('button[type="submit"]').click();
  // goal is required: the browser blocks the submit, nothing is shown yet
  await expect(form.locator('[role="alert"]')).toHaveCount(0);
  // the blocked submit smooth-scrolls to the missing field; a click aimed mid-scroll lands beside it
  await scrollSettled(page);
  await form.locator('input[name="goal"][value="firma"]').check({ force: true });
  await form.locator('button[type="submit"]').click();
  await expect(form.locator('[role="alert"]')).toContainText("hello@kamiljan.com");
});

test("/kurs/potwierdz is not indexed and needs a link from the email", async ({ page }) => {
  await page.goto("/kurs/potwierdz");
  await page.waitForLoadState("networkidle");
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
  await expect(page.locator('[role="alert"]')).toContainText("Ten link nie działa");
  await expect(page.getByRole("button", { name: "Potwierdzam zapis" })).toHaveCount(0);
});

test("/kurs/potwierdz confirms only on a click", async ({ page }) => {
  await page.goto("/kurs/potwierdz?t=abc.def");
  await page.waitForLoadState("networkidle");
  const button = page.getByRole("button", { name: "Potwierdzam zapis" });
  await expect(button).toBeVisible();
  await expect(page.locator('[role="alert"]')).toHaveCount(0);
  await button.click();
  await expect(page.locator('[role="alert"]')).toBeVisible();
});

test("/kurs is light but keeps the dark header, also after a client-side move", async ({
  page,
}) => {
  const dark = "rgba(6, 16, 26, 0.96)";
  const navBg = () => page.locator(".nav").evaluate((n) => getComputedStyle(n).backgroundColor);
  await page.goto("/kurs?lang=pl");
  await expect(page.locator(".kurs-page")).toBeVisible();
  expect(await navBg()).toBe(dark);
  expect(
    await page.evaluate(() => getComputedStyle(document.querySelector(".kurs-page")!).color),
  ).toBe("rgb(16, 34, 43)");

  await page.goto("/?lang=pl");
  await page.locator('footer a[href="/kurs"]').click();
  await expect(page).toHaveURL(/\/kurs/);
  await expect(page.locator(".kurs-page")).toBeVisible();
  expect(await navBg()).toBe(dark);
});

test("the hero intro builds the course, docks into the hero terminal and the build ends at the signup", async ({
  page,
}) => {
  await page.goto("/kurs?lang=pl");
  const intro = page.locator(".kurs-intro");
  await expect(intro).toContainText("zbuduj kurs Claude od zera");
  await expect(intro).toContainText("4 agenty skończyły");
  await expect(intro).toHaveCount(0, { timeout: 8000 });
  const main = page.locator("main.kurs-page");
  await expect(main).toHaveAttribute("data-stage", "built");
  const term = page.locator("#kurs-term");
  await expect(term).toContainText("dodaj zapis", { timeout: 8000 });
  await expect(main).toHaveAttribute("data-done", "", { timeout: 8000 });
  // Kamil 2026-12-19: the stairs drawing added nothing; no terminal line asks for it any more
  await expect(term).not.toContainText("narysuj drogę od zera");
  await expect(page.locator(".kurs-stairs")).toHaveCount(0);
  // the status and the x-ray badge stand under the terminal, in the place it left
  const side = page.locator(".kurs-hero > .kurs-hero-grid .kurs-hero-side");
  await expect(side.locator(".kurs-status")).toHaveCSS("opacity", "1", { timeout: 6000 });
  await expect(side.locator(".kurs-xray-hint")).toBeVisible();
});

test("Esc skips the intro and shows the whole hero at once", async ({ page }) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await expect(page.locator(".kurs-intro")).toBeVisible();
  // a mouse and keyboard are told Esc; the swipe line is for a touch screen
  await expect(page.locator(".kurs-intro-skip-fine")).toBeVisible();
  await expect(page.locator(".kurs-intro-skip-fine kbd")).toHaveText("esc");
  await expect(page.locator(".kurs-intro-skip-touch")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.locator(".kurs-intro")).toHaveCount(0);
  const main = page.locator("main.kurs-page");
  await expect(main).toHaveAttribute("data-stage", "still");
  await expect(main).toHaveAttribute("data-done", "");
  await expect(page.locator("#kurs-term")).toContainText("napisz nagłówek");
  await expect(page.locator("h1.kurs-h1")).toHaveCSS("opacity", "1");
});

test("with reduced motion, or from a link to a section, there is no intro", async ({ browser }) => {
  const reduced = await newBoundedContext(browser, { reducedMotion: "reduce" });
  const page = await reduced.newPage();
  await page.goto("/kurs?lang=pl");
  await expect(page.locator("main.kurs-page")).toHaveAttribute("data-stage", "still");
  await expect(page.locator(".kurs-intro")).toHaveCount(0);
  await reduced.close();

  const plain = await newBoundedContext(browser);
  const linked = await plain.newPage();
  await linked.goto("/kurs?lang=pl#zapis");
  await expect(linked.locator("main.kurs-page")).toHaveAttribute("data-stage", "still");
  await expect(linked.locator(".kurs-intro")).toHaveCount(0);
  await plain.close();
});

test("the page building after the intro can be skipped too", async ({ page }) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  const main = page.locator("main.kurs-page");
  await expect(main).toHaveAttribute("data-stage", "built", { timeout: 8000 });
  await page.keyboard.press("Space");
  await expect(main).toHaveAttribute("data-stage", "still");
  await expect(main).toHaveAttribute("data-done", "");
});

test("when the JavaScript never runs, the intro gives way to the page by itself", async ({
  page,
}) => {
  await page.route(/\.(js|mjs)(\?|$)/, (route) => route.abort());
  // A page whose scripts failed reloads itself a few times first (lib/assetReload.ts), and each
  // reload restarts the intro. This test is about the state after that: attempts used up.
  await page.addInitScript(() => sessionStorage.setItem("asset-reload", `4:${Date.now()}`));
  await page.goto("/kurs?lang=pl");
  await expect(page.locator(".kurs-intro")).toBeVisible();
  await expect(page.locator("h1.kurs-h1")).toHaveCSS("opacity", "1", { timeout: 10_000 });
  await expect(page.locator(".kurs-intro")).toBeHidden();
  // the part under the terminal is there too
  await expect(page.locator(".kurs-hero-side .kurs-status")).toHaveCSS("opacity", "1");
});

test("a click skips the page building too", async ({ page }) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  const main = page.locator("main.kurs-page");
  await expect(main).toHaveAttribute("data-stage", "built", { timeout: 8000 });
  await page.mouse.click(5, 400);
  await expect(main).toHaveAttribute("data-stage", "still");
});

test("on a phone the intro fades in place and the page is built", async ({ browser }) => {
  const ctx = await newBoundedContext(browser, { viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await quickPhone(page);
  await page.goto("/kurs?lang=pl");
  const main = page.locator("main.kurs-page");
  await expect(main).toHaveAttribute("data-stage", "built", { timeout: 8000 });
  await expect(page.locator(".kurs-intro")).toHaveCount(0);
  await expect(page.locator("h1.kurs-h1")).toBeInViewport();
  await ctx.close();
});

test("the program path follows the reader: marker moves and levels light up", async ({ page }) => {
  await page.goto("/kurs?lang=pl#program");
  const levels = page.locator(".kurs-levels");
  const p = () => levels.evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--p")));
  await expect.poll(p).toBeLessThan(0.3);
  await expect(page.locator(".kurs-level").first()).toHaveAttribute("data-reached", "");
  await expect(page.locator(".kurs-level").last()).not.toHaveAttribute("data-reached", "");
  await page.locator(".kurs-level").last().scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 1500);
  await expect.poll(p).toBeGreaterThan(0.9);
  await expect(page.locator(".kurs-level").last()).toHaveAttribute("data-reached", "");
});

test("an open lesson lists its films numbered like the course", async ({ page }) => {
  await page.goto("/kurs?lang=pl#program");
  await hydrated(page);
  await page.locator(".kurs-lesson summary").first().click();
  const films = page.locator(".kurs-lesson").first().locator(".kurs-films li");
  await expect(films).toHaveCount(3);
  await expect(films.first().locator(".kurs-film-n")).toHaveText("1.1");
});

test("opening a lesson moves the path marker without a scroll", async ({ page }) => {
  // no #hash: the router's own jump to #program could land after ours
  await page.goto("/kurs?lang=pl");
  await page.waitForLoadState("networkidle");
  const levels = page.locator(".kurs-levels");
  // the program section slides in (page thread); measure it where it lands
  await levels.scrollIntoViewIfNeeded();
  await expect(page.locator("#program > .kurs-wrap")).toHaveCSS("transform", "none");
  const p = () => levels.evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--p")));
  const height = () => levels.evaluate((el) => el.getBoundingClientRect().height);
  const h0 = await height();
  // a fixed spot: the path's top 200 px above the reading line, so --p is between 0 and 1.
  // Scrolled again until it holds: a late layout shift above (the hero drawing finishing) can move
  // the page under the first scroll, which left --p at 0 in full CI runs (PR #166, #168).
  await expect(async () => {
    await levels.evaluate((el) => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top - window.innerHeight * 0.6 + 200);
    });
    expect(await p()).toBeCloseTo(200 / h0, 2);
  }).toPass({ timeout: 10_000 });
  // the first lesson sits below the reading line: opening it only adds height, so --p drops
  await page.locator(".kurs-lesson summary").first().click();
  await expect.poll(height).toBeGreaterThan(h0);
  const h1 = await height();
  await expect.poll(p).toBeCloseTo(200 / h1, 2);
});

test("the author section shows Kamil's photo", async ({ page }) => {
  await page.goto("/kurs?lang=pl#zapis");
  const photo = page.locator("img.kurs-author-photo");
  await photo.scrollIntoViewIfNeeded();
  await expect(photo).toBeVisible();
  // decorative: the name stands next to it, so screen readers skip the image
  await expect(photo).toHaveAttribute("alt", "");
  // the file really loads (a broken path renders a 0-width image)
  await expect
    .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
});

test("the terminal builds the hero part by part as its lines print", async ({ page }) => {
  await page.goto("/kurs?lang=pl");
  const main = page.locator("main.kurs-page");
  await expect(main).toHaveAttribute("data-stage", "built", { timeout: 8000 });
  // before any line has printed, the headline and the sign-up are not there yet
  await expect(page.locator(".kurs-hero-actions")).toHaveCSS("opacity", "0");
  await expect(main).toHaveAttribute("data-built", /title/, { timeout: 5000 });
  await expect(main).toHaveAttribute("data-built", /facts/, { timeout: 5000 });
  await expect(main).toHaveAttribute("data-built", "title facts actions", {
    timeout: 8000,
  });
  await expect(page.locator(".kurs-hero-actions")).toHaveCSS("opacity", "1");
  await expect(main).toHaveAttribute("data-done", "");
});

test("the intro flies in again on every reload", async ({ page }) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await expect(page.locator(".kurs-intro")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.locator("html")).not.toHaveAttribute("data-kurs-intro", "skip");
  await expect(page.locator(".kurs-intro")).toBeVisible();
  await expect(page.locator("main.kurs-page")).toHaveAttribute("data-stage", "intro");
});

test("a client-side move to /kurs plays the intro even after a #hash entry skipped it", async ({
  page,
}) => {
  // #hash entry: the head script marks <html> skip, and the intro is not counted as seen
  await page.goto("/kurs?lang=pl#zapis");
  await expect(page.locator("html")).toHaveAttribute("data-kurs-intro", "skip");
  await page.locator("a.nav-sig-wrap").click();
  await expect(page).not.toHaveURL(/kurs/);
  await page.locator('a[href="/kurs"]:visible').first().click();
  await expect(page.locator("main.kurs-page")).toHaveAttribute("data-stage", /intro|built/);
  await expect(page.locator(".kurs-intro")).toBeVisible();
});

test("one thread runs down the page: sections show up and elements light up as it reaches them", async ({
  page,
}) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  const thread = page.locator(".kurs-thread");
  const sections = thread.locator(":scope > .kurs-section");
  const p = () => thread.evaluate((el) => Number(getComputedStyle(el).getPropertyValue("--p")));
  await expect.poll(p).toBeLessThan(0.2);
  await expect(sections.last()).not.toHaveAttribute("data-reached", "");
  await expect(sections.last().locator(":scope > .kurs-wrap")).toHaveCSS("opacity", "0");
  await expect(page.locator('[data-thread="end"]')).not.toHaveAttribute("data-lit", "");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(p).toBeGreaterThan(0.9);
  await expect(sections.last()).toHaveAttribute("data-reached", "");
  await expect(sections.last().locator(":scope > .kurs-wrap")).toHaveCSS("opacity", "1");
  // the current has run through every element on its way down, the signup button last
  await expect(page.locator("[data-thread]:not([data-lit])")).toHaveCount(0);
  // a lit level circle takes the accent, whatever the program's own "reached" state says
  const step = page.locator(".kurs-level-step").first();
  const accent = await step.evaluate((el) => getComputedStyle(el).borderColor);
  await expect(step).toHaveCSS("background-color", accent);
});

for (const width of [1440, 375]) {
  test(`at ${width}px the thread goes through the elements, not beside them`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await expect(page.locator(".kurs-thread-fill")).toHaveCount(1);
    // fonts and photos can still shift the layout after hydration on a slow runner; the thread
    // redraws on that shift, so wait for the settled layout instead of sampling the first frame
    const missedOnPage = () =>
      page.evaluate(() => {
        const svg = document.querySelector<SVGSVGElement>(".kurs-thread-svg")!;
        const path = svg.querySelector<SVGPathElement>(".kurs-thread-fill")!;
        const origin = svg.getBoundingClientRect();
        const total = path.getTotalLength();
        const samples: DOMPoint[] = [];
        for (let l = 0; l <= total; l += 4) samples.push(path.getPointAtLength(l));
        // through = the line passes within 8 px of the element's middle (whole-pixel layout and the
        // rounded corner hidden under a level circle stay well inside that; the elements are 46-250 px)
        // a card waiting off screen in a swiped row (a phone, #55) is not on the thread until swiped in
        const onPage = (r: DOMRect) =>
          r.left + r.width / 2 > 0 && r.left + r.width / 2 < innerWidth;
        return [...document.querySelectorAll<HTMLElement>("[data-thread]")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            if (!onPage(r)) return false;
            const x = r.left + r.width / 2 - origin.left;
            const y = r.top + r.height / 2 - origin.top;
            return !samples.some((q) => Math.hypot(q.x - x, q.y - y) < 8);
          })
          .map((el) => el.className);
      });
    await expect.poll(missedOnPage, { timeout: 10_000 }).toEqual([]);
    // the line runs behind the page's content: each section's content is one layer above it
    const layers = await page.evaluate(() => [
      getComputedStyle(document.querySelector(".kurs-thread-svg")!).zIndex,
      getComputedStyle(document.querySelector(".kurs-thread > .kurs-section > .kurs-wrap")!).zIndex,
    ]);
    expect(Number(layers[1])).toBeGreaterThan(Number(layers[0]));
    // it comes out of the hero terminal: its first point is inside the terminal, at the prompt line
    const start = await page.evaluate(() => {
      const svg = document.querySelector<SVGSVGElement>(".kurs-thread-svg")!;
      const first = svg.querySelector<SVGPathElement>(".kurs-thread-fill")!.getPointAtLength(0);
      const o = svg.getBoundingClientRect();
      // its layout box: on a phone the robot is out and the terminal folded away with a transform
      const el = document.querySelector<HTMLElement>(".kurs-term")!;
      const folded = el.style.transform;
      el.style.transform = "none";
      const term = el.getBoundingClientRect();
      el.style.transform = folded;
      const x = first.x + o.left;
      const y = first.y + o.top;
      return x > term.left && x < term.right && y > term.top && y < term.bottom;
    });
    expect(start).toBe(true);
    // the line never widens the page, and once drawn it replaces the program's own path
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(page.locator(".kurs-thread")).toHaveAttribute("data-drawn", "");
    await expect(page.locator(".kurs-path-dot")).toBeHidden();
  });
}

test("with reduced motion the whole thread and every section show at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  const sections = page.locator(".kurs-thread > .kurs-section");
  const n = await sections.count();
  expect(n).toBeGreaterThan(5);
  for (let i = 0; i < n; i++) await expect(sections.nth(i)).toHaveAttribute("data-reached", "");
});

test("off the hero, the terminal turns into a robot that types what the thread draws", async ({
  page,
}) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  const bot = page.locator(".kurs-bot");
  // the terminal is on screen: no robot
  await expect(bot).not.toHaveAttribute("data-shown", "");
  await page.evaluate(() => {
    const h = document.getElementById("kurs-program-h")!;
    window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 150);
  });
  await expect(bot).toHaveAttribute("data-shown", "");
  await expect(bot.locator(".kurs-bot-say")).toContainText("prowadzę przez cztery części kursu");
  // back to the hero: the robot rides the line back up and jumps into the terminal once the line's
  // tip gets there; then the terminal has it again
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(bot).not.toHaveAttribute("data-shown", "", { timeout: 10000 });
});

test("the robot's mouth moves while it types and rests after", async ({ page }) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  await page.evaluate(() => {
    const h = document.getElementById("kurs-anatomy-h")!;
    window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 150);
  });
  const bot = page.locator(".kurs-bot");
  const mouth = bot.locator(".kurs-bot-mouth");
  await expect(bot).toHaveAttribute("data-typing", "");
  await expect(mouth).not.toHaveCSS("animation-name", "none");
  await expect(bot).not.toHaveAttribute("data-typing", "");
  await expect(mouth).toHaveCSS("animation-name", "none");
});

test("the lens over the top of the page shows the commands that built it", async ({ page }) => {
  await page.goto("/kurs?lang=pl#zapis");
  // the lens listens only once React has hydrated; the SSR markup is there earlier
  await hydrated(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  const copy = page.locator(".kurs-hero");
  await expect(page.locator(".kurs-xray-hint")).toBeVisible();

  const h1 = await page.locator("h1.kurs-h1").boundingBox();
  if (!h1) throw new Error("no headline box");
  await page.mouse.move(h1.x + 60, h1.y + 30);
  await page.mouse.move(h1.x + 80, h1.y + 40);
  await expect(copy).toHaveAttribute("data-xray", "");
  await expect(page.locator(".kurs-xray-ring")).toHaveCSS("opacity", "1");
  // each element is tagged under the lens with the command that built it
  await expect(page.locator('.kurs-xr-bp [data-xr-label*="> napisz nagłówek"]')).toHaveCount(1);
  // the whole top works, the terminal side too
  const term = await page.locator(".kurs-hero > .kurs-hero-grid .kurs-hero-side").boundingBox();
  if (!term) throw new Error("no hero side box");
  await page.mouse.move(term.x + term.width / 2, term.y + 40);
  await expect(copy).toHaveAttribute("data-xray", "");
  // and only the top: below the hero the lens is gone
  await page.mouse.move(term.x + 20, term.y + 40);
  await page.evaluate(() => window.scrollBy(0, 1400));
  await page.mouse.move(400, 500);
  await page.mouse.move(420, 520);
  await expect(copy).not.toHaveAttribute("data-xray", "");
  expect(await page.locator("[data-xray]").count()).toBe(0);
});

// Kamil 2026-12-20: after the intro had built the page (data-stage="built"), the lens over the lead,
// the chips and the button showed only the dark grid. The copy under it drops every animation, and
// those parts are shown on the built page only by their rise animation (opacity 0 without it).
test("after the intro has built the page, the lens shows the copy of every part, not an empty grid", async ({
  page,
}) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  const main = page.locator("main.kurs-page");
  await expect(page.locator(".kurs-intro")).toHaveCount(0, { timeout: 8000 });
  await expect(main).toHaveAttribute("data-stage", "built");
  await expect(main).toHaveAttribute("data-done", "", { timeout: 8000 });
  const lead = page.locator(".kurs-hero > .kurs-hero-grid .kurs-lead");
  await expect(lead).toHaveCSS("opacity", "1", { timeout: 6000 });

  const box = await lead.boundingBox();
  if (!box) throw new Error("no lead box");
  await page.mouse.move(box.x + 40, box.y + box.height / 2);
  await page.mouse.move(box.x + 60, box.y + box.height / 2);
  await expect(page.locator(".kurs-hero")).toHaveAttribute("data-xray", "");
  // every part the terminal built is drawn in the copy under the lens, above its dark paper
  for (const part of [
    ".kurs-edition",
    ".kurs-lead",
    ".kurs-facts",
    ".kurs-hero-actions",
    ".kurs-status",
  ]) {
    const twin = page.locator(`.kurs-xr-bp ${part}`);
    await expect(twin, part).toHaveCount(1);
    await expect(twin, part).toHaveCSS("opacity", "1");
    await expect(twin, part).toHaveCSS("visibility", "visible");
  }
  // and nothing between it and the lens layer fades it out (an ancestor at opacity 0 hides it too)
  const shown = await page.evaluate(() => {
    const twin = document.querySelector<HTMLElement>(".kurs-xr-bp .kurs-lead");
    let el: HTMLElement | null = twin;
    let opacity = 1;
    while (el && !el.classList.contains("kurs-xray")) {
      opacity *= Number(getComputedStyle(el).opacity);
      el = el.parentElement;
    }
    return opacity;
  });
  expect(shown).toBe(1);
});

test("under the lens five crawling bugs hide: catch them all, and Claudes dance", async ({
  page,
}) => {
  // no #zapis here: the browser would scroll to the form while the test measures
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  // the page puts itself at the top in its first frames (a load starts at the top): let it
  await page.waitForTimeout(150);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  // the invitation is a secret of the lens: x-ray the badge and it is there, in its place
  const hint = page.locator(".kurs-hero > .kurs-hero-grid .kurs-xray-hint");
  await expect(hint).toBeVisible();
  // the badge sits low in the hero: bring it on screen first
  await hint.evaluate((el) =>
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - 300,
      behavior: "instant",
    }),
  );
  await scrollSettled(page);
  const hb = await hint.boundingBox();
  const secret = page.locator(".kurs-xr-bp .kurs-xray-secret");
  // the lens listens once its effect is up after hydration: move until it opens
  await expect(async () => {
    await page.mouse.move(hb!.x + 20, hb!.y + 10);
    await page.mouse.move(hb!.x + 40, hb!.y + 15);
    await expect(secret).toContainText("znajdź 5 robaków, złap je i zobacz, co się stanie", {
      timeout: 500,
    });
  }).toPass({ timeout: 6000 });
  const sb = await secret.boundingBox();
  expect(Math.abs(sb!.y - hb!.y)).toBeLessThan(hb!.height);
  // back to the top, where the bugs crawl
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  // the real badge (the blueprint copy under the lens repeats it, hidden)
  const score = page.locator(".kurs-hero > .kurs-hero-grid .kurs-xray-score");
  await expect(score).toHaveText("");
  const bugs = page.locator(".kurs-xray-bug");
  await expect(bugs).toHaveCount(5);
  // they move while the lens is out: a bug is not where it was a second ago
  await page.mouse.move(hb!.x + 40, 260);
  await expect(page.locator(".kurs-hero")).toHaveAttribute("data-xray", "");
  const first = await bugs.first().boundingBox();
  await page.waitForTimeout(1200);
  const later = await bugs.first().boundingBox();
  expect(Math.hypot(later!.x - first!.x, later!.y - first!.y)).toBeGreaterThan(3);
  for (let i = 0; i < 5; i++) {
    // aim at where it is now
    await expect(async () => {
      const b = await bugs.nth(i).boundingBox();
      if (!b) throw new Error("no bug box");
      const at = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      await page.mouse.move(at.x - 8, at.y - 8);
      await page.mouse.move(at.x, at.y);
      await page.mouse.click(at.x, at.y);
      await expect(bugs.nth(i)).toHaveAttribute("data-caught", "", { timeout: 300 });
    }).toPass({ timeout: 8000 });
  }
  await expect(score).toHaveAttribute("data-won", "");
  await expect(score).toContainText("wszystkie bugi złapane");
  // the prize: one Claude in a top hat, sunglasses and a bow tie, dancing (Kamil 2026-12-19)
  const dancer = page.locator(".kurs-dancer-crab");
  await expect(dancer).toHaveCount(1);
  await expect(page.locator(".kurs-claude")).toHaveCount(1);
  await expect(dancer.locator(".kurs-crab-hat rect")).not.toHaveCount(0);
  await expect(dancer.locator(".kurs-crab-glasses")).not.toHaveCount(0);
  await expect(dancer.locator(".kurs-crab-tie")).not.toHaveCount(0);
  await expect(dancer).toHaveText("");
  // out of the portal, then the portal closes: the lens does not open again
  await expect(dancer).toHaveAttribute("data-mode", "portal");
  // it pops out firing a party popper from each claw: confetti flies up and out of both claws
  const pieces = dancer.locator(".kurs-fanfare i");
  await expect(pieces).toHaveCount(24);
  await expect(pieces.first()).toHaveCSS("animation-name", "kurs-fanfare");
  await expect(dancer).toHaveAttribute("data-mode", "home", { timeout: 4000 });
  // the confetti is gone once it is home: it does not follow it to its spot
  await expect(pieces).toHaveCount(0);
  await expect(page.locator(".kurs-hero")).not.toHaveAttribute("data-xray", "");
  // the real title, not its copy under the closing lens
  const h1 = await page.locator("h1.kurs-h1:not(.kurs-xr-bp *)").boundingBox();
  await page.mouse.move(h1!.x + 40, h1!.y + 30);
  await page.mouse.move(h1!.x + 60, h1!.y + 40);
  await expect(page.locator(".kurs-hero")).not.toHaveAttribute("data-xray", "");
  // it dances in one spot of the hero and stays there: it lives in the hero, it does not follow
  await expect(page.locator(".kurs-hero .kurs-dancer-crab")).toHaveCount(1);
  const hero = await page.locator(".kurs-hero").boundingBox();
  await page.waitForTimeout(1000);
  const spot = await dancer.locator(".kurs-claude").boundingBox();
  expect(spot!.y + spot!.height).toBeLessThanOrEqual(hero!.y + hero!.height + 1);
  expect(spot!.y).toBeGreaterThanOrEqual(hero!.y);
  // its spot is on top of the x-ray badge, the box that set the task (Kamil 2026-12-19)
  const onBadge = await dancer.evaluate((crab) => {
    const hero = document.querySelector(".kurs-hero")!.getBoundingClientRect();
    const b = document
      .querySelector(".kurs-hero > .kurs-hero-grid .kurs-xray-hint")!
      .getBoundingClientRect();
    const m = new DOMMatrix(getComputedStyle(crab).transform);
    return {
      dx: Math.abs(m.e - (b.left - hero.left + b.width / 2)),
      dy: Math.abs(m.f - (b.top - hero.top)),
    };
  });
  expect(onBadge.dx).toBeLessThan(2);
  expect(onBadge.dy).toBeLessThan(2);
  // the dance is transform-only on the compositor: nothing animates its layout
  const anim = await dancer
    .locator(".kurs-claude-body")
    .evaluate((el) => getComputedStyle(el).animationName);
  expect(anim).toBe("kurs-crab-routine");
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.scrollTo(0, 2500));
  await page.waitForTimeout(500);
  await expect(dancer).toHaveAttribute("data-mode", "home");
  await expect(page.locator(".kurs-hero .kurs-dancer-crab")).toHaveCount(1);
});

test("the lens is a blueprint: every element in its own place, tagged; the terminal as bytes", async ({
  page,
}) => {
  await page.goto("/kurs?lang=pl#zapis");
  await hydrated(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  // the copy exists only while the lens is out
  await expect(page.locator(".kurs-xr-bp > *")).toHaveCount(0);
  const h = await page.locator("h1.kurs-h1").boundingBox();
  await page.mouse.move(h!.x + 30, h!.y + 20);
  await page.mouse.move(h!.x + 50, h!.y + 30);
  await expect(page.locator(".kurs-xr-bp [data-xr-label]")).toHaveCount(8);
  // one per element, each laid exactly over the real one (element by element)
  const pairs = await page.evaluate(() => {
    const sel = [
      ".kurs-edition",
      "h1",
      ".kurs-lead",
      ".kurs-facts",
      ".kurs-hero-actions .kurs-btn",
      ".kurs-link",
      ".kurs-term",
      ".kurs-status",
    ];
    const grid = document.querySelector(".kurs-hero > .kurs-hero-grid")!;
    const bp = document.querySelector(".kurs-xr-bp")!;
    return sel.map((s) => {
      const real = grid.querySelector(s)!.getBoundingClientRect();
      const copy = bp.querySelectorAll<HTMLElement>("[data-xr-label]")[sel.indexOf(s)];
      const c = copy.getBoundingClientRect();
      return {
        s,
        label: copy.dataset.xrLabel ?? "",
        dx: Math.abs(c.left - real.left),
        dy: Math.abs(c.top - real.top),
        dw: Math.abs(c.width - real.width),
      };
    });
  });
  for (const p of pairs) {
    expect(p.label, p.s).toMatch(/px · \d+×\d+/);
    expect(p.dx, p.s).toBeLessThan(3);
    expect(p.dy, p.s).toBeLessThan(3);
    expect(p.dw, p.s).toBeLessThan(3);
  }
  // a picture, not a second page: one h1, no links in the copy
  await expect(page.locator("h1:not(.kurs-xr-bp *)")).toHaveCount(1);
  await expect(page.locator(".kurs-xr-bp a, .kurs-xr-bp button")).toHaveCount(0);
  // the terminal under the lens: its own bytes, xxd style
  await expect(page.locator(".kurs-xr-hex")).toContainText("0000: ");
});

// Running back up, the robot rides the line's tip: whole on screen, at the tip's height (kurs.css
// .kurs-bot under data-rewind). Before 2026-12-19 the tip was set on the thread, which the robot is
// not inside, so it ate its way up off screen, on a phone and on a computer alike.
const robotOnTheTip = (page: Page) =>
  expect
    .poll(
      () =>
        page.evaluate(() => {
          const bot = document.querySelector<HTMLElement>(".kurs-bot");
          if (!bot) return "no robot";
          const r = bot.getBoundingClientRect();
          const tipY = parseFloat(bot.style.getPropertyValue("--tip-y"));
          const onScreen =
            r.left >= 0 &&
            r.right <= window.innerWidth &&
            r.top >= 0 &&
            r.bottom <= window.innerHeight;
          const atTip = Math.abs(r.top + r.height / 2 - tipY) < 40;
          // it eats near the screen's bottom, not beside the text being read (Kamil 2026-12-19)
          const atBottom = r.bottom > window.innerHeight - 140;
          // its bubble too, wide enough to read: on the right of the screen it ran off it, a
          // word to a line (Kamil 2026-12-20)
          const say = bot.querySelector(".kurs-bot-say")!.getBoundingClientRect();
          const sayReadable = say.left >= 0 && say.right <= window.innerWidth && say.width >= 100;
          // the bubble is beside the robot, on the side data-say-left says
          const body = bot.querySelector(".kurs-bot-body")!.getBoundingClientRect();
          const tipX = parseFloat(bot.style.getPropertyValue("--tip-x"));
          const left = bot.hasAttribute("data-say-left");
          const sideOk = left ? say.right <= body.left + 1 : say.left >= body.right - 1;
          return onScreen && atTip && atBottom && sayReadable && sideOk
            ? "on the tip"
            : `${JSON.stringify(r)} say ${JSON.stringify(say)} left ${left} tip ${tipX},${tipY} view ${window.innerHeight}`;
        }),
      { timeout: 6000 },
    )
    .toBe("on the tip");

test("fast scrolling down and up keeps the thread, the robot and the sections in step", async ({
  page,
}) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  await page.mouse.move(640, 400);
  // flick down hard, then up hard, then down again, with no pauses
  for (let i = 0; i < 25; i++) await page.mouse.wheel(0, 900);
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, -900);
  for (let i = 0; i < 30; i++) await page.mouse.wheel(0, 1200);
  // it settles: at the bottom the button is lit, nothing stays eaten, the robot is not stuck eating
  await expect(page.locator('[data-thread="end"]')).toHaveAttribute("data-lit", "", {
    timeout: 15000,
  });
  await expect(page.locator(".kurs-thread")).not.toHaveAttribute("data-rewind", "");
  await expect(page.locator("[data-eaten]")).toHaveCount(0);
  await expect(page.locator(".kurs-bot")).not.toHaveAttribute("data-mood", "eater", {
    timeout: 6000,
  });
  // every section the reader passed is shown, none stuck invisible
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            [...document.querySelectorAll(".kurs-thread > .kurs-section > .kurs-wrap")].filter(
              (w) => getComputedStyle(w).opacity !== "1",
            ).length,
        ),
      { timeout: 8000 },
    )
    .toBe(0);
});

test("the line goes through every question", async ({ page }) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  await expect(page.locator('.kurs-faq details[data-thread="cross"]')).toHaveCount(faq.length);
});

test("a section shows when the line reaches it; the robot types alongside, it does not hold it back", async ({
  page,
}) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  // what the robot had typed at the moment the section showed
  await page.evaluate(() => {
    const w = window as unknown as { typedAtShow: string | null };
    w.typedAtShow = null;
    const section = document.querySelector('.kurs-thread > [aria-labelledby="kurs-anatomy-h"]')!;
    // asked for each time: every line of the robot is a bubble of its own
    const say = () => document.querySelector(".kurs-bot-say")!;
    new MutationObserver(() => {
      if (w.typedAtShow === null && section.hasAttribute("data-said")) {
        w.typedAtShow = say().textContent ?? "";
      }
    }).observe(section, { attributes: true, attributeFilter: ["data-said"] });
  });
  // read down at a reading pace (a jump would be a flick, which shows everything at once)
  const target = await page.evaluate(() => {
    const h = document.getElementById("kurs-anatomy-h")!;
    return h.getBoundingClientRect().top + window.scrollY - 150;
  });
  for (let y = 0; y < target; y += 100) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.min(y + 100, target));
    await page.waitForTimeout(110);
  }
  const section = page.locator('.kurs-thread > [aria-labelledby="kurs-anatomy-h"]');
  await expect(section).toHaveAttribute("data-said", "", { timeout: 8000 });
  await expect(section.locator(":scope > .kurs-wrap")).toHaveCSS("opacity", "1");
  // Kamil 2026-12-19: the section must not come in after the line. It shows when the line reaches
  // it, before the robot has finished typing its line ("rozkładam lekcję na cztery kroki").
  const typed = await page.evaluate(
    () => (window as unknown as { typedAtShow: string | null }).typedAtShow,
  );
  expect(typed).not.toBeNull();
  expect(typed).not.toContain("cztery kroki");
});

test("at the end the robot dances at the button; turning back it asks, then eats its way up", async ({
  page,
}) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const button = page.locator('[data-thread="end"]');
  await expect(button).toHaveAttribute("data-lit", "");
  await expect(page.locator(".kurs-dancer")).toHaveCSS("opacity", "1");
  await expect(page.locator(".kurs-bot")).toHaveCSS("opacity", "0");
  // back up: the thread runs back in orange, the robot first asks where you are going
  await page.evaluate(() => window.scrollBy(0, -2700));
  await expect(page.locator(".kurs-thread")).toHaveAttribute("data-rewind", "");
  await expect(page.locator(".kurs-bot-say")).toContainText("gdzie idziesz");
  await expect(page.locator(".kurs-bot-say")).toContainText("zjadam", { timeout: 8000 });
  // eater mode: red eyes, and it rides the line where the reader can see it
  await expect(page.locator(".kurs-bot")).toHaveAttribute("data-mood", "eater");
  await robotOnTheTip(page);
  // what it ran back out of is bitten
  await expect(page.locator("[data-eaten]").first()).toBeAttached();
  // a tap gives a bitten element back
  const eaten = page.locator('[data-eaten]:not([data-thread="end"])');
  const before = await eaten.count();
  expect(before).toBeGreaterThan(0);
  await eaten.first().dispatchEvent("click");
  await expect(eaten).toHaveCount(before - 1);
  // the signup button is never bitten
  await expect(page.locator('[data-thread="end"]')).toHaveCSS("mask-image", "none");
  // down again: whole again, and lines already typed are not typed again
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator(".kurs-thread")).not.toHaveAttribute("data-rewind", "");
  await expect(page.locator("[data-eaten]")).toHaveCount(0);
  // pleased it changed its mind: blue eyes, it says so
  await expect(page.locator(".kurs-bot")).toHaveAttribute("data-mood", "happy");
  await expect(page.locator(".kurs-bot-say")).toContainText(threadBotChangedMind);
});

test("eating up a line on the right of the screen, the robot's bubble is on its left, whole", async ({
  page,
}) => {
  // Kamil 2026-12-20: with the line on the right, the bubble went to the robot's right and ran off
  // the screen, a word to a line
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator('[data-thread="end"]')).toHaveAttribute("data-lit", "");
  let right = false;
  for (let i = 0; i < 30 && !right; i++) {
    await page.evaluate(() => window.scrollBy(0, -250));
    await page.waitForTimeout(250);
    right = await page.evaluate(() => {
      const bot = document.querySelector<HTMLElement>(".kurs-bot");
      const x = parseFloat(bot?.style.getPropertyValue("--tip-x") ?? "");
      return (
        document.querySelector(".kurs-thread")?.hasAttribute("data-rewind") === true &&
        x > document.documentElement.clientWidth * 0.7
      );
    });
  }
  expect(right).toBe(true);
  await expect(page.locator(".kurs-bot")).toHaveAttribute("data-say-left", "");
  await robotOnTheTip(page);
});

test("the robot moves smoothly: no jump across the screen in one frame", async ({ page }) => {
  // Kamil 2026-12-20: it jumped from its corner onto the line, and from side to side of the screen
  // as the line turned, in one frame; it hurt to watch
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator('[data-thread="end"]')).toHaveAttribute("data-lit", "");
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const w = window as unknown as { fastest: number; moved: number; at: string; lastTr: string };
    w.fastest = 0;
    w.moved = 0;
    let prev: { x: number; y: number; t: number } | null = null;
    const tick = (t: number) => {
      const bot = document.querySelector<HTMLElement>(".kurs-bot")!;
      const b = bot.querySelector(".kurs-bot-body")!.getBoundingClientRect();
      const cur = { x: b.left + b.width / 2, y: b.top + b.height / 2, t };
      const eating = document.querySelector(".kurs-thread")?.hasAttribute("data-rewind");
      if (prev && eating && parseFloat(getComputedStyle(bot).opacity) > 0.5) {
        const d = Math.hypot(cur.x - prev.x, cur.y - prev.y);
        w.moved += d;
        // per 60 fps frame of time: a dropped sampler frame (slow CI) shows two robot steps at once
        const v = (d / Math.max(cur.t - prev.t, 1000 / 60)) * (1000 / 60);
        if (v > w.fastest) {
          w.fastest = v;
          w.at = `${JSON.stringify(prev)} -> ${JSON.stringify(cur)} ${getComputedStyle(bot).transform} ${bot.style.translate} ol ${bot.offsetLeft} ow ${bot.offsetWidth} prevtr ${w.lastTr}`;
        }
      }
      prev = cur;
      w.lastTr = bot.style.translate;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  for (let i = 0; i < 20; i++) {
    await page.mouse.wheel(0, -300);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(1000);
  const { fastest, moved, at } = await page.evaluate(() => {
    const w = window as unknown as { fastest: number; moved: number; at: string };
    return { fastest: w.fastest, moved: w.moved, at: w.at };
  });
  // it did travel along the line (from its corner and across the page)
  expect(moved).toBeGreaterThan(500);
  // no 60 fps frame of time moves it further than its top speed allows (lib/threadBot: 1 px/ms, at
  // most 32 ms of catching up at once), with some slack; a jump across the screen is hundreds of px
  expect(fastest, at).toBeLessThan(40);
});

test("at the very end a short scroll back gets the robot's answer at once", async ({ page }) => {
  // Kamil 2026-12-19: at the end the line stays whole for a long scroll back (the footer is below
  // it), and the robot sat there as if stuck
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator('[data-thread="end"]')).toHaveAttribute("data-lit", "");
  // the robot has jumped onto the button (hidden in its corner)
  await expect(page.locator(".kurs-bot")).toHaveCSS("opacity", "0");
  await page.evaluate(() => window.scrollBy(0, -150));
  await expect(page.locator(".kurs-bot")).toHaveAttribute("data-mood", "eater", { timeout: 1000 });
  await expect(page.locator(".kurs-bot-say")).toContainText("gdzie idziesz");
  // back from the button it was dancing on, in sight
  await expect(page.locator(".kurs-bot")).toHaveCSS("opacity", "1");
  // one robot: the dancer has left the button, though the button is still lit (Kamil 2026-12-20:
  // two robots at once, one at the button and one in the corner)
  await expect(page.locator('[data-thread="end"]')).toHaveAttribute("data-lit", "");
  await expect(page.locator(".kurs-dancer")).toHaveCSS("opacity", "0");
});

test("a reload starts at the top, even from the middle of the page", async ({ page }) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.scrollTo(0, 2500));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(2000);
  await page.reload();
  await hydrated(page);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test("coming back to /kurs inside the site keeps the place", async ({ page }) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  const link = page.locator('.kurs-form a[href*="polityka-prywatnosci"]').first();
  await link.scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
  await link.click();
  await page.waitForURL(/polityka-prywatnosci/);
  await page.goBack();
  await page.waitForURL(/\/kurs/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
});

test("a fast flick down shows what is on screen at once, no blank page", async ({ page }) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  await page.mouse.move(640, 400);
  for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 1000);
  // within half a second the section in the middle of the screen is shown, not waiting for the thread
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const mid = window.innerHeight / 2;
          const s = [
            ...document.querySelectorAll<HTMLElement>(".kurs-thread > .kurs-section"),
          ].find((el) => {
            const r = el.getBoundingClientRect();
            return r.top < mid && r.bottom > mid;
          });
          return s?.hasAttribute("data-said") ?? false;
        }),
      { timeout: 500, intervals: [50] },
    )
    .toBe(true);
});

test.describe("phone", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test("the terminal ends at the signup line; the thread still starts", async ({ page }) => {
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await page.keyboard.press("Escape");
    const term = page.locator("#kurs-term");
    await expect(term).toContainText("dodaj zapis");
    await expect(page.locator(".kurs-thread-fill")).toHaveCount(1);
    const d = await page.locator(".kurs-thread-fill").getAttribute("d");
    expect(d ?? "").not.toMatch(/NaN/);
  });

  test("the robot is out at the top, taps go through it; the x-ray is a switch and a tap catches a bug", async ({
    page,
  }) => {
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await page.keyboard.press("Escape");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(600);
    // the terminal is below the copy on a phone, so the robot is out from the first screen
    // (Kamil 2026-12-19); it never takes a tap from what is under it
    await expect(page.locator(".kurs-bot")).toHaveAttribute("data-shown", "");
    await expect(page.locator(".kurs-bot")).toHaveCSS("pointer-events", "none");
    // the badge is a switch here
    // the real switch (the blueprint copy under the lens repeats the hero's classes, as spans)
    const sw = page.locator(".kurs-hero > .kurs-hero-grid button.kurs-xray-hint-touch");
    await expect(sw).toBeVisible();
    await sw.tap();
    await expect(page.locator(".kurs-hero")).toHaveAttribute("data-xray-touch", "");
    // the lens opens over the badge: its secret shows at once, no second tap on the switch needed
    await expect(page.locator(".kurs-xr-bp .kurs-xray-secret")).toContainText("znajdź 5 robaków");
    const lens = await page.evaluate(() => {
      const l = getComputedStyle(document.querySelector(".kurs-xray")!);
      const hero = document.querySelector(".kurs-hero")!.getBoundingClientRect();
      const b = document
        .querySelector(".kurs-hero > .kurs-hero-grid .kurs-xray-hint")!
        .getBoundingClientRect();
      return { y: parseFloat(l.getPropertyValue("--y")) + hero.top, top: b.top, bottom: b.bottom };
    });
    expect(lens.y).toBeGreaterThan(lens.top);
    expect(lens.y).toBeLessThan(lens.bottom);
    // drag the lens onto a bug and tap it
    const bug = page.locator(".kurs-xray-bug").first();
    await expect(async () => {
      const b = await bug.boundingBox();
      if (!b) throw new Error("no bug");
      const x = b.x + b.width / 2;
      const y = b.y + b.height / 2;
      await page.evaluate(
        ([x, y]) => {
          const hero = document.querySelector(".kurs-hero")!;
          hero.dispatchEvent(
            new PointerEvent("pointermove", {
              clientX: x,
              clientY: y,
              pointerType: "touch",
              bubbles: true,
            }),
          );
        },
        [x, y],
      );
      await page.touchscreen.tap(x, y);
      await expect(bug).toHaveAttribute("data-caught", "", { timeout: 300 });
    }).toPass({ timeout: 8000 });
    await sw.tap();
    await expect(page.locator(".kurs-hero")).not.toHaveAttribute("data-xray-touch", "");
  });

  test("a held finger drags the x-ray lens and the page does not scroll", async ({ page }) => {
    // Kamil 2026-12-19: on a phone a tap alone was not intuitive; hold and drag
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await page.keyboard.press("Escape");
    await page.evaluate(() => window.scrollTo(0, 0));
    const sw = page.locator(".kurs-hero > .kurs-hero-grid button.kurs-xray-hint-touch");
    await sw.tap();
    const hero = page.locator(".kurs-hero");
    await expect(hero).toHaveAttribute("data-xray-touch", "");
    const box = (await hero.boundingBox())!;
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", x: number, y: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      });
    const x0 = box.x + box.width / 2;
    // inside the hero, below the sticky header (the tap above scrolled the page to the switch)
    const y0 = Math.max(box.y, 0) + 250;
    await touch("touchStart", x0, y0);
    // a real finger creeps a little before it rests
    await touch("touchMove", x0 + 3, y0 + 2);
    await expect(hero).toHaveAttribute("data-xray-hold", "");
    // the ring shows the hold has taken the lens
    await expect(page.locator(".kurs-xray-ring")).toHaveCSS("border-top-width", "5px");
    const before = await page.evaluate(() => window.scrollY);
    for (let i = 1; i <= 6; i++) await touch("touchMove", x0 - i * 10, y0 + i * 15);
    const lens = await page.evaluate(() => {
      const l = getComputedStyle(document.querySelector(".kurs-xray")!);
      const h = document.querySelector(".kurs-hero")!.getBoundingClientRect();
      return {
        x: parseFloat(l.getPropertyValue("--x")) + h.left,
        y: parseFloat(l.getPropertyValue("--y")) + h.top,
        scrollY: window.scrollY,
      };
    });
    // the lens is under the finger, and the page stayed where it was
    expect(Math.abs(lens.x - (x0 - 60))).toBeLessThan(3);
    expect(Math.abs(lens.y - (y0 + 90))).toBeLessThan(3);
    expect(lens.scrollY).toBe(before);
    await touch("touchEnd", 0, 0);
    await expect(hero).not.toHaveAttribute("data-xray-hold", "");
  });

  test("the robot types the hero's commands from the first screen, the terminal is below", async ({
    page,
  }) => {
    // Kamil 2026-12-19: nobody sees the terminal type below the copy on a phone
    await quickPhone(page);
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await expect(page.locator("main.kurs-page")).toHaveAttribute("data-stage", "built", {
      timeout: 8000,
    });
    const bot = page.locator(".kurs-bot");
    await expect(bot).toHaveAttribute("data-shown", "");
    await expect(page.locator(".kurs-bot-say")).toContainText("napisz", { timeout: 4000 });
    const view = page.viewportSize()!;
    // it types while it still glides out of the terminal (0.8 s, kurs.css), so where it stands is
    // read once it has stopped; read at the first word it was 8-33 px below the edge
    await expect
      .poll(() =>
        bot.evaluate((el) => el.getAnimations().filter((a) => a.playState === "running").length),
      )
      .toBe(0);
    const box = await bot.boundingBox();
    expect(box!.y + box!.height).toBeLessThanOrEqual(view.height);
    // the terminal is not whole on screen meanwhile: the line it types is under the edge
    // (its layout box: folded away for the robot, it carries a transform)
    const termBottom = await page.locator("#kurs-term").evaluate((el) => {
      const folded = el.style.transform;
      el.style.transform = "none";
      const bottom = el.getBoundingClientRect().bottom;
      el.style.transform = folded;
      return bottom;
    });
    expect(termBottom).toBeGreaterThan(view.height);
  });

  test("the intro says to swipe, not Esc, and a swipe skips it", async ({ page }) => {
    await quickPhone(page);
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await expect(page.locator(".kurs-intro")).toBeVisible();
    await expect(page.locator(".kurs-intro-skip-touch")).toHaveText(
      "przesuń, żeby pominąć animację",
    );
    await expect(page.locator(".kurs-intro-skip-fine")).toBeHidden();
    await page.evaluate(() => window.dispatchEvent(new TouchEvent("touchmove")));
    await expect(page.locator(".kurs-intro")).toHaveCount(0);
    await expect(page.locator("main.kurs-page")).toHaveAttribute("data-stage", "still");
  });

  test("running back up, the eating robot stays on screen on the line", async ({ page }) => {
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await page.keyboard.press("Escape");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(page.locator('[data-thread="end"]')).toHaveAttribute("data-lit", "");
    await page.evaluate(() => window.scrollBy(0, -2700));
    await expect(page.locator(".kurs-bot")).toHaveAttribute("data-mood", "eater", {
      timeout: 8000,
    });
    await robotOnTheTip(page);
  });

  test("the line run back and the finger lifted, the robot asks for nothing by itself", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const asked = { ticks: 0, frames: 0 };
      Object.assign(window, { asked });
      const every = window.setInterval.bind(window);
      const run = (on: TimerHandler, ms?: number) =>
        every(() => {
          asked.ticks++;
          if (typeof on === "function") on();
        }, ms);
      window.setInterval = run as typeof window.setInterval;
      const ask = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (draw) => {
        asked.frames++;
        return ask(draw);
      };
    });
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await page.keyboard.press("Escape");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(page.locator('[data-thread="end"]')).toHaveAttribute("data-lit", "");
    await page.evaluate(() => window.scrollBy(0, -2700));
    await expect(page.locator(".kurs-bot-say")).toContainText("zjadam", { timeout: 8000 });
    await robotOnTheTip(page);
    const inOneSecond = () =>
      page.evaluate(async () => {
        const { asked } = window as unknown as { asked: { ticks: number; frames: number } };
        const before = { ...asked };
        await new Promise((done) => setTimeout(done, 1000));
        return [asked.ticks - before.ticks, asked.frames - before.frames];
      });
    await expect.poll(inOneSecond, { timeout: 12_000 }).toEqual([0, 0]);
    await expect(page.locator(".kurs-thread")).toHaveAttribute("data-rewind", "");
    await robotOnTheTip(page);
  });

  test("x-ray on: a bug on a link is caught by a tap; with no bug there the link works", async ({
    page,
  }) => {
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(150);
    const sw = page.locator(".kurs-hero > .kurs-hero-grid button.kurs-xray-hint-touch");
    await sw.tap();
    await expect(page.locator(".kurs-hero")).toHaveAttribute("data-xray-touch", "");
    // pin a bug still on the signup button of the hero
    const cta = page.locator(".kurs-hero > .kurs-hero-grid .kurs-hero-actions .kurs-btn");
    await cta.evaluate((btn) =>
      window.scrollTo({
        top: btn.getBoundingClientRect().top + window.scrollY - 200,
        behavior: "instant",
      }),
    );
    await cta.evaluate((btn) => {
      const hero = document.querySelector(".kurs-hero")!.getBoundingClientRect();
      const b = btn.getBoundingClientRect();
      const bug = document.querySelector<SVGElement>(".kurs-xray-bug")!;
      bug.style.animation = "none";
      bug.style.left = `${((b.left + b.width / 2 - hero.left) / hero.width) * 100}%`;
      bug.style.top = `${((b.top + b.height / 2 - hero.top) / hero.height) * 100}%`;
    });
    const url = page.url();
    const box = await cta.boundingBox();
    await page.touchscreen.tap(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await expect(page.locator(".kurs-xray-bug").first()).toHaveAttribute("data-caught", "");
    expect(page.url()).toBe(url);
    // no bug left there: the same tap now follows the link
    await page.touchscreen.tap(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await expect(page).toHaveURL(/#zapis/);
  });

  test("nothing widens the page, from top to bottom and back", async ({ page }) => {
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await page.keyboard.press("Escape");
    for (const y of [0, 1500, 3000, 6000, 99999, 4000]) {
      await page.evaluate((y) => window.scrollTo(0, y), y);
      await page.waitForTimeout(400);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        375,
      );
    }
  });

  test("no bar sticks to the bottom; the robot sits low in its place", async ({ page }) => {
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await page.keyboard.press("Escape");
    await page.evaluate(() => window.scrollTo(0, 3000));
    await page.waitForTimeout(600);
    // Kamil 2026-12-19: the sticky signup bar took the screen and pulled the eye
    const fixedAtBottom = await page.evaluate(
      () =>
        [...document.querySelectorAll<HTMLElement>(".kurs-page *")].filter((el) => {
          const cs = getComputedStyle(el);
          if (cs.position !== "fixed" || cs.display === "none" || el.closest(".kurs-bot"))
            return false;
          const r = el.getBoundingClientRect();
          return (
            r.width > window.innerWidth * 0.8 && r.bottom >= window.innerHeight - 2 && r.height > 0
          );
        }).length,
    );
    expect(fixedAtBottom).toBe(0);
    const bot = await page.locator(".kurs-bot").boundingBox();
    const view = page.viewportSize()!;
    expect(view.height - (bot!.y + bot!.height)).toBeLessThan(40);
  });

  test("rows of cards are swiped, lesson rows are one tight line: the page is shorter", async ({
    page,
  }) => {
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await page.keyboard.press("Escape");
    // Kamil #55: on a phone the page measured 19.4 screens; rows of cards now swipe sideways
    const rows = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".kurs-cards3, .kurs-steps, .kurs-myths")].map(
        (el) => ({
          swipes: el.scrollWidth > el.clientWidth + 20,
          oneHigh: el.offsetHeight < (el.firstElementChild as HTMLElement).offsetHeight + 60,
          tab: el.tabIndex,
        }),
      ),
    );
    expect(rows.length).toBe(4);
    for (const r of rows) expect(r).toEqual({ swipes: true, oneHigh: true, tab: 0 });
    const lesson = await page.locator(".kurs-lesson").first().boundingBox();
    expect(lesson!.height).toBeLessThan(80);
    const pageOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(pageOverflow).toBeLessThanOrEqual(0);
  });

  test("every row that swipes says so: a dot per card, the one in view filled", async ({
    page,
  }) => {
    // Kamil 2026-12-19: on a phone it was not clear which rows move sideways and which do not
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await page.keyboard.press("Escape");
    const rows = page.locator("[data-swipe]");
    await expect(rows).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      const row = rows.nth(i);
      const dots = row.locator("xpath=following-sibling::*[1]");
      await expect(dots).toHaveClass(/kurs-swipe-dots/);
      await dots.scrollIntoViewIfNeeded();
      await expect(dots).toBeVisible();
      const cards = await row.evaluate((el) => el.children.length);
      await expect(dots.locator("i")).toHaveCount(cards);
      await expect(dots.locator("i").first()).toHaveAttribute("data-on", "");
      await expect(dots.locator(".kurs-swipe-label")).toHaveText("przesuń w bok");
      // swiped to the end: the last dot is on and the word to swipe goes
      await row.evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: "instant" }));
      await expect(dots.locator("i").last()).toHaveAttribute("data-on", "");
      await expect(dots).toHaveAttribute("data-at-end", "");
      await expect(dots.locator(".kurs-swipe-label")).toBeHidden();
    }
    // rows that do not swipe carry no dots
    await expect(page.locator(".kurs-swipe-dots")).toHaveCount(4);
  });

  test("a swiped row takes the thread to the card now in view", async ({ page }) => {
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await page.keyboard.press("Escape");
    const row = page.locator(".kurs-myths");
    await row.scrollIntoViewIfNeeded();
    const bitten = () =>
      row.evaluate((el) =>
        [...el.children].map((c) => (c as HTMLElement).style.getPropertyValue("--bite-x") !== ""),
      );
    // before a swipe only the first card is on the page, so only it is on the thread
    await expect.poll(bitten).toEqual([true, false, false, false]);
    await row.evaluate((el) => {
      el.style.scrollBehavior = "auto";
      el.scrollLeft = (el.lastElementChild as HTMLElement).offsetLeft;
    });
    await expect.poll(async () => (await bitten())[3]).toBe(true);
  });
});

// RWD across widths, the narrowest phone included (tester 2026-12-19: check at 320 px)
for (const width of [320, 768, 1024]) {
  test.describe(`at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });
    test("nothing widens the page, from top to bottom and back", async ({ page }) => {
      await page.goto("/kurs?lang=pl");
      await hydrated(page);
      await page.keyboard.press("Escape");
      for (const y of [0, 1500, 3000, 6000, 99999, 4000]) {
        await page.evaluate((y) => window.scrollTo(0, y), y);
        await page.waitForTimeout(300);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          width,
        );
      }
    });
  });
}

test("on a wide screen the rows are grids: no swipe dots", async ({ page }) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  await expect(page.locator(".kurs-swipe-dots")).toHaveCount(4);
  for (const d of await page.locator(".kurs-swipe-dots").all()) await expect(d).toBeHidden();
});

test("the robot names each level and crosses out each myth as the line reaches them", async ({
  page,
}) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  const say = page.locator(".kurs-bot-say");
  // read down at a steady pace to the last part
  const steps = page.locator(".kurs-level-step");
  for (let i = 0; i < 4; i++) {
    await steps
      .nth(i)
      .evaluate((el) =>
        window.scrollTo(
          0,
          el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3,
        ),
      );
    await expect(steps.nth(i)).toHaveAttribute("data-lit", "", { timeout: 8000 });
    await expect(say).toContainText(`część ${i + 1}`, { timeout: 6000 });
  }
  // and on to the myths
  const myth = page.locator(".kurs-myth").first();
  await myth.evaluate((el) =>
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3),
  );
  await expect(myth).toHaveAttribute("data-lit", "", { timeout: 8000 });
  await expect(say).toContainText("przekreślam:", { timeout: 6000 });
});

test("scrolling on, the terminal folds into the robot, and back", async ({ page }) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  await page.keyboard.press("Escape");
  // scrolled until the terminal leaves the top: it folds away and the robot is out
  const term = page.locator(".kurs-hero .kurs-term");
  await term.evaluate((el) =>
    window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY - 120),
  );
  await expect(term).toHaveAttribute("data-bot-out", "");
  await expect(page.locator(".kurs-bot")).toHaveAttribute("data-shown", "", { timeout: 8000 });
  // back up: the terminal is whole again
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(term).not.toHaveAttribute("data-bot-out", "", { timeout: 10000 });
});

test.describe("phone, the robot's comment", () => {
  test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  test("is small type on one line, so it covers as little of the page as it can", async ({
    page,
  }) => {
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    await page.keyboard.press("Escape");
    // read down to the program at a reading pace: the robot comes out and types its line
    const target = await page.evaluate(() => {
      const h = document.getElementById("kurs-program-h")!;
      return h.getBoundingClientRect().top + window.scrollY - 300;
    });
    for (let y = 0; y < target; y += 120) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.min(y + 120, target));
      await page.waitForTimeout(100);
    }
    const say = page.locator(".kurs-bot-say");
    // the program's line or the first level's, whichever the robot is on by now
    await expect(say).toHaveText(
      /prowadzę przez cztery części kursu|część 1: Start i codzienna praca/,
      {
        timeout: 8000,
      },
    );
    // polled: every line is a bubble of its own, and one that has just been replaced has no size any more
    await expect
      .poll(() =>
        say.evaluate((el) => {
          const cs = getComputedStyle(el);
          const inner = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
          return {
            small: parseFloat(cs.fontSize) <= 10.5,
            lines: Math.round(inner / parseFloat(cs.lineHeight)),
          };
        }),
      )
      .toEqual({ small: true, lines: 1 });
  });
});

test("each section carries its number over the heading, 01 to 10 down the page", async ({
  page,
}) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  const labels = page.locator(".kurs-section .kurs-eyebrow-n");
  await expect(labels).toHaveText(["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"]);
  // the label sits right above its section's heading
  const next = await page
    .locator(".kurs-eyebrow")
    .evaluateAll((els) => els.map((e) => e.nextElementSibling?.tagName));
  expect(next.every((t) => t === "H2")).toBe(true);
});

test("proof comes before the program: author, free film and a signup button, then the lessons", async ({
  page,
}) => {
  await page.goto("/kurs?lang=pl");
  await hydrated(page);
  const order = await page
    .locator(".kurs-thread > .kurs-section")
    .evaluateAll((els) => els.map((e) => e.getAttribute("aria-labelledby")));
  const at = (id: string) => order.indexOf(id);
  expect(at("kurs-author-h")).toBeLessThan(at("kurs-program-h"));
  expect(at("kurs-free-h")).toBeLessThan(at("kurs-program-h"));
  expect(at("kurs-program-h")).toBeLessThan(at("kurs-myths-h"));
  // the second ask sits right after the proof and leads to the form
  const cta = page.locator(".kurs-free-cta .kurs-btn");
  await expect(cta).toHaveAttribute("href", "#zapis");
});

for (const width of [1280, 375]) {
  test(`the plain chat vs set-up table reads row by row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    // reduced motion shows every section at once, so the table is measured where it lands
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/kurs?lang=pl");
    await hydrated(page);
    const table = page.locator("table.kurs-compare");
    await table.scrollIntoViewIfNeeded();
    await expect(table).toBeVisible();
    await expect(table.locator("tbody tr")).toHaveCount(4);
    // nothing sticks out of the page on a phone
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    const box = await table.boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    if (width < 720) {
      // the column names move into each cell, so a stacked row still says which side it is
      const before = await table
        .locator("tbody td")
        .first()
        .evaluate((el) => getComputedStyle(el, "::before").content);
      expect(before).toContain("Zwykły czat");
    }
  });
}
