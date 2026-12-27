// The finger first (docs/adr/0028). Kamil, 27.12.2026, on his phone: the page is hard to scroll, "something in the
// background" holds the finger. On every page of the sitemap: nothing may make the browser ask the page before it
// scrolls, nothing without an end may run where nobody sees it, and no loop may go on once the page rests.
// Then a swipe from every kind of element must move the page, without the browser asking the page first.
// No limits in milliseconds: a loaded machine must not fail this.
import type { CDPSession, Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { SITE_PAGES } from "../src/data/sitePages";
import { postsOut, today } from "../src/server/blog.server";

const CHAPTER = "/ksiazki/short/what-is-spirituality";
const ROUTES = [
  ...SITE_PAGES.map((p) => p.path).filter((path) => !path.endsWith(".pdf")),
  "/blog",
  ...postsOut(today()).map((post) => `/blog/${post.slug}`),
  "/slowniczek/dodaj",
  "/slowniczek/rag",
  CHAPTER,
];

/** Listeners that may stop a scroll, each with its reason. */
const ALLOWED: Record<string, readonly string[]> = {
  // a book in pages turns them with the wheel of a mouse; a finger never sends one
  [CHAPTER]: ["wheel on window"],
};

type Seen = { blocking: () => string[]; loops: number; asked: boolean };
declare global {
  interface Window {
    __finger: Seen;
  }
}

/** Written into the page before its own script: every listener that may stop a scroll, and every loop of frames. */
function watch() {
  const KINDS = ["touchstart", "touchmove", "wheel"];
  // on these the browser takes a listener for passive unless told otherwise
  const passiveByDefault = (on: unknown) =>
    on === window || on === document || on === document.documentElement || on === document.body;
  const kept = new Map<unknown, Set<string>>();
  const nameOf = (on: unknown) => {
    if (on === window) return "window";
    if (on === document) return "document";
    const el = on as Element;
    return `${el.tagName?.toLowerCase() ?? "?"}.${el.getAttribute?.("class") ?? ""}`;
  };
  const add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (this: EventTarget | undefined, ...args) {
    const [kind, , options] = args;
    const on = this ?? window;
    const passive =
      (typeof options === "object" ? options?.passive : undefined) ?? passiveByDefault(on);
    if (KINDS.includes(kind) && !passive) kept.set(on, (kept.get(on) ?? new Set()).add(kind));
    add.apply(on, args);
  };
  const remove = EventTarget.prototype.removeEventListener;
  EventTarget.prototype.removeEventListener = function (this: EventTarget | undefined, ...args) {
    const on = this ?? window;
    kept.get(on)?.delete(args[0]);
    remove.apply(on, args);
  };

  const seen: Seen = {
    blocking: () =>
      [...kept]
        .filter(([on]) => !(on instanceof Element) || on.isConnected)
        .flatMap(([on, kinds]) => [...kinds].map((kind) => `${kind} on ${nameOf(on)}`)),
    loops: 0,
    asked: false,
  };
  window.__finger = seen;
  add.call(
    window,
    "touchmove",
    (e) => {
      seen.asked ||= e.cancelable;
    },
    { passive: true, capture: true },
  );
  // a loop = a frame that asks for the next one
  let inFrame = false;
  const ask = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (draw) => {
    if (inFrame) seen.loops += 1;
    return ask((now) => {
      inFrame = true;
      try {
        draw(now);
      } finally {
        inFrame = false;
      }
    });
  };
}

/** Animations without an end that run while their element is outside the window. */
const unseenMotion = (page: Page) =>
  page.evaluate(() =>
    document.getAnimations().flatMap((a) => {
      const effect = a.effect as KeyframeEffect | null;
      if (a.playState !== "running" || effect?.getTiming().iterations !== Infinity) return [];
      const box = effect.target?.getBoundingClientRect();
      if (!box) return [];
      // well outside: an element at the very edge may be seen by one measure and not by the other
      const out = box.bottom < -40 || box.top > window.innerHeight + 40;
      return out
        ? [`${(a as CSSAnimation).animationName} on ${effect.target?.getAttribute("class")}`]
        : [];
    }),
  );

/**
 * Rules with an attribute or :not() inside :has(). One of them anywhere makes the browser work out the style of the whole
 * page anew whenever an element comes or goes.
 */
const costlyRules = (page: Page) =>
  page.evaluate(() => {
    const inHas = (selector: string) =>
      selector
        .split(":has(")
        .slice(1)
        .map((rest) => {
          let depth = 1;
          const end = [...rest].findIndex((ch) => {
            depth += ch === "(" ? 1 : ch === ")" ? -1 : 0;
            return depth === 0;
          });
          return rest.slice(0, end);
        });
    const found: string[] = [];
    const read = (rules: CSSRuleList) => {
      for (const rule of rules) {
        if (
          rule instanceof CSSStyleRule &&
          inHas(rule.selectorText).some((x) => /\[|:not\(/.test(x))
        )
          found.push(rule.selectorText);
        else if ("cssRules" in rule) read(rule.cssRules as CSSRuleList);
      }
    };
    for (const sheet of document.styleSheets)
      if (sheet.href?.startsWith(location.origin)) read(sheet.cssRules);
    return found;
  });

/** Frames asked for from inside a frame, over half a second. */
const loops = (page: Page) =>
  page.evaluate(async () => {
    const before = window.__finger.loops;
    await new Promise((done) => setTimeout(done, 500));
    return window.__finger.loops - before;
  });

const open = async (page: Page, route: string) => {
  await page.addInitScript(watch);
  await page.goto(`${route}?lang=pl`);
  await page.waitForLoadState("networkidle");
  // /kurs puts itself at its top once its script has come; on a loaded machine that is after the net is quiet.
  // Asked by evaluate, not waitForFunction, for the reason given at middleOf().
  const taken = () =>
    page.evaluate(() => {
      const kurs = document.querySelector(".kurs-page");
      return !kurs || kurs.hasAttribute("data-live");
    });
  await expect.poll(taken).toBe(true);
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
};

for (const route of ROUTES) {
  test(`${route}: nothing in the background holds the finger`, async ({ page }) => {
    test.slow();
    await open(page, route);
    const allowed = ALLOWED[route] ?? [];
    // the reader of the books has such rules of its own (reader.css)
    if (route !== CHAPTER) expect(await costlyRules(page)).toEqual([]);
    const blocking = () =>
      page
        .evaluate(() => window.__finger.blocking())
        .then((all) => all.filter((b) => !allowed.includes(b)));
    for (const share of [0, 0.5, 1]) {
      await page.evaluate((at) => {
        window.scrollTo({ top: document.documentElement.scrollHeight * at, behavior: "instant" });
      }, share);
      await expect.poll(blocking, { message: "may stop a scroll" }).toEqual([]);
      await expect.poll(() => unseenMotion(page), { message: "runs unseen" }).toEqual([]);
      // what plays once (a line that types itself, the day on the home page) has to come to its end first
      await expect.poll(() => loops(page), { message: "loop", timeout: 25_000 }).toBe(0);
    }
  });
}

const touch = (cdp: CDPSession, type: "touchStart" | "touchMove" | "touchEnd", x = 0, y = 0) =>
  cdp.send("Input.dispatchTouchEvent", {
    type,
    touchPoints: type === "touchEnd" ? [] : [{ x, y }],
  });

/**
 * Whether the browser asked the page about the moves of the finger since the last call. It says so itself: a move the
 * page may still stop comes as a cancelable event, and the browser waits for the answer before it scrolls.
 */
const askedPage = (page: Page) =>
  page.evaluate(() => {
    const asked = window.__finger.asked;
    window.__finger.asked = false;
    return asked;
  });

/**
 * The middle of an element, brought to the middle of the screen. Not by a locator: the first one makes Playwright add a
 * touchstart listener of its own that may stop a scroll, and then the browser asks the page at every touch.
 */
const middleOf = (page: Page, selector: string) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) throw new Error(`nothing here fits ${s}`);
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) throw new Error(`nothing to touch: ${s}`);
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  }, selector);

/** A swipe up from the middle of the element. */
async function swipeFrom(page: Page, cdp: CDPSession, selector: string) {
  const at = await middleOf(page, selector);
  const x = Math.min(Math.max(at.x, 12), 400);
  const y = Math.min(Math.max(at.y, 330), 700);
  await askedPage(page);
  const from = await page.evaluate(() => window.scrollY);
  await touch(cdp, "touchStart", x, y);
  for (let i = 1; i <= 8; i += 1) await touch(cdp, "touchMove", x, y - i * 30);
  await touch(cdp, "touchEnd");
  await expect
    .poll(() => page.evaluate(() => window.scrollY), { message: "the page moved" })
    .toBeGreaterThan(from + 60);
  return (await askedPage(page)) ? "waits for the page" : "at once";
}

/** Kinds of element a finger may land on, and a page that has them. */
const STARTS: [route: string, kinds: Record<string, string>][] = [
  [
    "/kontakt",
    {
      field: ".kontakt-form input:not([type=checkbox])",
      "text area": ".kontakt-form textarea",
      button: ".kontakt-form button",
    },
  ],
  ["/", { card: ".work-row", chart: ".day-chart input", portrait: ".contact-photo" }],
  ["/o-mnie", { "a way to work together": ".engage-head", portrait: ".net-portrait" }],
  ["/slowniczek", { search: "#slw-q", select: "#slw-lvl", tile: ".slw-tile", box: ".slw-chip" }],
  ["/slowniczek/mapa", { map: ".slw-map-svg", search: ".slw-map-find input" }],
  [
    "/kurs",
    {
      lesson: ".kurs-lesson summary",
      "row of cards": ".kurs-cards3 > *",
      field: ".kurs-form input",
    },
  ],
  ["/uslugi/szkolenia-ai-dla-firm", { drawing: ".sl-hero-art svg", field: "form textarea" }],
  ["/claude", { chart: ".fold summary" }],
  ["/blog/claude-od-zera-darmowy-kurs", { film: ".post-video button" }],
];

for (const [route, kinds] of STARTS) {
  test(`${route}: a swipe moves the page at once, whatever it starts on`, async ({ page }) => {
    test.slow();
    await open(page, route);
    const cdp = await page.context().newCDPSession(page);
    const answers: Record<string, string> = {};
    for (const [kind, selector] of Object.entries(kinds))
      answers[kind] = await swipeFrom(page, cdp, selector);
    expect(answers).toEqual(Object.fromEntries(Object.keys(kinds).map((k) => [k, "at once"])));
  });
}

test("two fingers zoom the word map, and after them one finger scrolls past it at once again", async ({
  page,
}) => {
  await open(page, "/slowniczek/mapa");
  const cdp = await page.context().newCDPSession(page);
  const { x, y } = await middleOf(page, ".slw-map-svg");
  const from = await page.evaluate(() => window.scrollY);
  const fingers = (type: "touchStart" | "touchMove", apart: number) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: [
        { x: x - apart, y, id: 1 },
        { x: x + apart, y, id: 2 },
      ],
    });
  await fingers("touchStart", 30);
  // the page hears the second finger before that finger has moved, as on a real screen
  await page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );
  for (let apart = 36; apart <= 120; apart += 6) await fingers("touchMove", apart);
  await touch(cdp, "touchEnd");
  const zoomed = () => page.evaluate(() => !document.querySelector(".slw-map-stage.zoom-0"));
  await expect.poll(zoomed).toBe(true);
  // the page stood still under them
  expect(await page.evaluate(() => window.scrollY)).toBe(from);
  expect(await page.evaluate(() => window.__finger.blocking())).toEqual([]);
  // back to the whole map: enlarged, it is itself what a finger moves
  const smaller = () =>
    page.evaluate(() => {
      document.querySelector<HTMLElement>(".slw-map-zoom button")?.click();
      return document.querySelector(".slw-map-stage")?.className;
    });
  await expect.poll(smaller).toContain("zoom-0");
  expect(await swipeFrom(page, cdp, ".slw-map-svg")).toBe("at once");
});
