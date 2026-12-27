// /claude on a phone. It was 53,000 px of open text (26.12.2026); now the 30-second version stands on the first
// two screens and every section is a title with one line, its text one tap away. Pinned here: the length, the ways
// in (tap, keyboard, shared link, contents, short paths, the browser's own search), the way back out, figures
// that need no pushing sideways, and that a wide screen has none of it.
import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";

const HEADER = 64;
const fold = (page: Page, id: string) =>
  page.locator("details.fold", { has: page.locator(`#${id}`) });

async function load(page: Page, address = "/claude?lang=pl") {
  await page.goto(address);
  await page.waitForLoadState("networkidle");
  // the button takes the place of a plain link once the script runs the page
  if (!address.includes("tab=skills")) await expect(page.locator("button.toc-open")).toBeVisible();
}

/** The title of a fold stands right under the site's header, and its text is open. */
async function expectOpened(page: Page, id: string) {
  await expect(fold(page, id)).toHaveAttribute("open", "");
  await expect
    .poll(async () => Math.round((await fold(page, id).boundingBox())?.y ?? -999))
    .toBeGreaterThanOrEqual(HEADER - 8);
  expect((await fold(page, id).boundingBox())?.y).toBeLessThan(HEADER + 60);
}

const sideways = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true });

  for (const lang of ["pl", "en"]) {
    test(`${lang}: the system in 30 seconds on two screens, the whole page on twelve`, async ({
      page,
    }) => {
      await load(page, `/claude?lang=${lang}`);
      await expect(page.locator("details.fold[open]")).toHaveCount(0);
      const short = await page.locator(".ph-short").boundingBox();
      expect((short?.y ?? 9999) + (short?.height ?? 0)).toBeLessThanOrEqual(2 * 780);
      const main = await page.locator("main").boundingBox();
      expect(main?.height).toBeLessThanOrEqual(12 * 780);
      // every section still stands in the page, with one line under its title
      const gists = await page.locator(".ai-sec .fold-gist").allInnerTexts();
      expect(gists.length).toBeGreaterThan(30);
      for (const g of gists) expect(g.length).toBeGreaterThan(20);
    });
  }

  test("a tap or Enter opens a section, its end closes it or leads on", async ({ page }) => {
    await load(page);
    await page.locator("#tiers").tap();
    await expect(fold(page, "tiers")).toHaveAttribute("open", "");
    await expect(fold(page, "tiers").locator(".tl-rung").first()).toBeVisible();

    await fold(page, "tiers").locator(".fold-next").tap();
    await expectOpened(page, "exceptions");

    // closed from its end, the title comes back instead of whatever stood below
    await fold(page, "exceptions").locator(".fold-close").tap();
    await expect(fold(page, "exceptions")).not.toHaveAttribute("open", "");
    await expect(page.locator("#exceptions")).toBeInViewport();
    await expect(fold(page, "exceptions").locator(".fold-sum")).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(fold(page, "exceptions")).toHaveAttribute("open", "");
    await page.keyboard.press("Enter");
    await expect(fold(page, "exceptions")).not.toHaveAttribute("open", "");
  });

  test("a shared link opens its section, also when followed a second time", async ({ page }) => {
    await load(page, "/claude?lang=pl#review");
    await expectOpened(page, "review");
    await expect(page.locator("details.fold[open]")).toHaveCount(1);

    await load(page, "/claude?lang=pl#in-3-minutes");
    await expectOpened(page, "in-3-minutes");
    await page.locator("#in-3-minutes").tap();
    await expect(fold(page, "in-3-minutes")).not.toHaveAttribute("open", "");
    await page.locator(".ph-paths a").first().tap(); // the same #in-3-minutes
    await expectOpened(page, "in-3-minutes");
  });

  test("a shared link stands under the header also when the page above it still grows", async ({
    page,
  }) => {
    // On a first visit the headings above break anew once their font is there, and the title slid up to
    // 90 px under the header. Safari does not hold the place by itself (overflow-anchor), so neither does this.
    await load(page, "/claude?lang=pl#review");
    await page.addStyleTag({
      content: "* { overflow-anchor: none !important } .ph-short { margin-top: 120px !important }",
    });
    await expectOpened(page, "review");
    // the reader's own scrolling is not taken back
    await page.mouse.wheel(0, 400);
    await page.addStyleTag({ content: ".ph-short { margin-top: 160px !important }" });
    await expect
      .poll(async () => (await fold(page, "review").boundingBox())?.y ?? 0)
      .toBeLessThan(-200);
  });

  test("the short paths lead to opened sections", async ({ page }) => {
    await load(page);
    const paths = page.locator(".ph-paths a");
    await expect(paths).toHaveText([
      "W 3 minuty",
      "W 15 minut",
      "Pytania klientów",
      "Pytania rekruterów",
    ]);
    for (const href of await paths.evaluateAll((a) => a.map((x) => x.getAttribute("href") ?? ""))) {
      await page.locator(`.ph-paths a[href="${href}"]`).tap();
      await expectOpened(page, href.slice(1));
    }
  });

  test("the browser's own search opens the fold a word stands in", async ({ page }) => {
    // a text fragment uses the same find-and-reveal as Ctrl+F, which a test cannot press
    await page.goto("/claude?lang=en");
    // from the last paragraph: the first sentence also stands in the open, under the title
    const word = await page.evaluate(() => {
      const p = [...document.querySelectorAll("details.fold:has(#honest-limits) .fold-body > p")];
      return (p.at(-1)?.textContent ?? "").split(" ").slice(0, 5).join(" ");
    });
    expect(word.length).toBeGreaterThan(10);
    await page.goto("about:blank");
    await page.goto(`/claude?lang=en#:~:text=${encodeURIComponent(word)}`);
    await expect(fold(page, "honest-limits")).toHaveAttribute("open", "");
  });

  test("the contents name the part being read and open any section", async ({ page }) => {
    await load(page);
    const now = page.locator(".toc-now");
    await expect(now).toHaveText("Spis treści");
    await page.evaluate(() => {
      document.getElementById("part-3")?.scrollIntoView({ behavior: "instant", block: "start" });
    });
    await expect(now).toHaveText("Architektura i wydania");
    await expect(page.locator(".toc-steps .on")).toHaveCount(3);

    const open = page.locator("button.toc-open");
    await open.tap();
    const sheet = page.locator(".toc-sheet");
    await expect(sheet).toBeVisible();
    await expect(sheet.locator('[aria-current="true"] > .toc-part')).toBeInViewport();
    const sections = await page
      .locator(".ai-sec h2[id]")
      .evaluateAll((h) => h.map((x) => `#${x.id}`));
    const links = await sheet
      .locator(".toc-list ol a")
      .evaluateAll((a) => a.map((x) => x.getAttribute("href")));
    expect(links).toEqual(sections);

    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(open).toBeFocused();

    await open.tap();
    await sheet.locator('a[href="#vault"]').tap();
    await expect(sheet).toBeHidden();
    await expectOpened(page, "vault");
    // inside an opened section the bar names it and can fold it
    await expect(now).toHaveText("Hasła i klucze, których AI nie musi widzieć");
    await page.locator(".toc-fold").tap();
    await expect(fold(page, "vault")).not.toHaveAttribute("open", "");
    await expect(page.locator(".toc-fold")).toHaveCount(0);
  });

  test("an explained part of a figure is shown above the bar, not under it", async ({ page }) => {
    await load(page, "/claude?lang=pl#life-of-a-change");
    const wrap = fold(page, "life-of-a-change").locator(".ax-wrap");
    await wrap.locator('[data-explain="stage-1"]').tap();
    await expect(wrap.locator(".ax-term")).toBeVisible();
    await expect(async () => {
      const panel = await wrap.locator(".ax-panel").boundingBox();
      const bar = await page.locator(".toc-bar").boundingBox();
      expect((panel?.y ?? 9999) + (panel?.height ?? 0)).toBeLessThanOrEqual((bar?.y ?? 0) + 1);
    }).toPass();
  });

  for (const width of [320, 360, 390, 430]) {
    test(`${String(width)} px: opened, nothing needs a push sideways and all of it can be read`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 780 });
      await load(page);
      expect(await sideways(page)).toBeLessThanOrEqual(1);
      await page.evaluate(() => {
        for (const d of document.querySelectorAll("details")) d.open = true;
      });
      expect(await sideways(page)).toBeLessThanOrEqual(1);
      const found = await page.evaluate(() => {
        const inner = [...document.querySelectorAll<HTMLElement>(".fold-body *")];
        const name = (e: Element) => e.getAttribute("class") ?? e.tagName;
        // the row of buttons under a figure is meant to be swiped; everything it names is in the figure too
        const pushed = inner.filter(
          (e) =>
            /auto|scroll/.test(getComputedStyle(e).overflowX) &&
            e.scrollWidth > e.clientWidth + 1 &&
            !e.classList.contains("ax-chips"),
        );
        const cut = inner.filter((e) => {
          const r = e.getBoundingClientRect();
          return r.width > 1 && r.right > window.innerWidth && !e.closest(".ax-chips");
        });
        const tiny = inner.filter(
          (e) =>
            [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim()) &&
            parseFloat(getComputedStyle(e).fontSize) < 12,
        );
        const small = [
          ...document.querySelectorAll(
            ".cv-paper :is(button, summary, .fold-next, .ph-paths a, .fold-body > p > a)",
          ),
        ].filter((e) => {
          const r = e.getBoundingClientRect();
          return r.height > 0 && (r.height < 44 || r.width < 44);
        });
        return {
          pushed: pushed.map(name),
          cut: cut.map(name),
          tiny: tiny.map(name),
          small: small.map(name),
          drawings: document.querySelectorAll(".fold-body svg").length,
        };
      });
      expect(found).toEqual({ pushed: [], cut: [], tiny: [], small: [], drawings: 0 });
      // no label of the counts breaks inside a word (each would run over its cell if it could not break)
      await page.addStyleTag({ content: ".ai-stat-l { overflow-wrap: normal !important }" });
      const wide = await page
        .locator(".ai-stat-l")
        .evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth).length);
      expect(wide).toBe(0);
    });
  }

  test("the page does not jump while it loads and scrolls", async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { shift: number };
      w.shift = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as unknown as {
          value: number;
          hadRecentInput: boolean;
        }[])
          if (!e.hadRecentInput) w.shift += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await load(page);
    for (let i = 0; i < 25; i++) {
      await page.mouse.wheel(0, 320);
      await page.waitForTimeout(40);
    }
    const shift = await page.evaluate(() => (window as unknown as { shift: number }).shift);
    expect(shift).toBeLessThan(0.05);
  });

  test("the skills tab folds its groups the same way", async ({ page }) => {
    await load(page, "/claude?tab=skills&lang=pl");
    await expect(page.locator(".hm-card").first()).toBeHidden();
    const main = await page.locator("main").boundingBox();
    expect(main?.height).toBeLessThanOrEqual(4 * 780);
    await page.locator("#skills-agents").tap();
    await expect(fold(page, "skills-agents").locator(".hm-card").first()).toBeVisible();
    expect(await sideways(page)).toBeLessThanOrEqual(1);
  });
});

test.describe("phone without the script", () => {
  test.use({
    viewport: { width: 390, height: 780 },
    hasTouch: true,
    isMobile: true,
    javaScriptEnabled: false,
  });

  test("the folds open, and the bar is a link to the page map", async ({ page }) => {
    await page.goto("/claude");
    await expect(page.locator("a.toc-open")).toHaveAttribute("href", "#page-map");
    await expect(fold(page, "honest-limits").locator(".fold-body > p").first()).toBeHidden();
    await page.locator("#honest-limits").tap();
    await expect(fold(page, "honest-limits").locator(".fold-body > p").first()).toBeVisible();
  });
});

test.describe("phone held sideways", () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });

  test("stays folded", async ({ page }) => {
    await load(page);
    expect(await page.locator("details.fold").count()).toBeGreaterThan(30);
    await expect(page.locator("details.fold[open]")).toHaveCount(0);
    expect(await sideways(page)).toBeLessThanOrEqual(1);
  });
});

test("the page scrolls again when a wider window takes the open contents away", async ({
  page,
}) => {
  const [narrow, wide] = [
    { width: 700, height: 900 },
    { width: 900, height: 700 },
  ];
  await page.setViewportSize(narrow);
  await load(page);
  await page.locator("button.toc-open").click();
  await expect(page.locator(".toc-sheet")).toBeVisible();
  await page.setViewportSize(wide);
  await expect(page.locator(".toc-sheet")).toHaveCount(0);
  await page.setViewportSize(narrow);
  await expect(page.locator("button.toc-open")).toBeVisible();
  await page.mouse.move(350, 400);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
});

test("a wide screen has plain sections: no folds, no bar, the drawings as they were", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/claude?lang=pl");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("details.fold, .toc-bar, .ph-start, .pf")).toHaveCount(0);
  await expect(page.locator("svg.aid")).toHaveCount(7);
  await expect(page.locator(".ai-short a")).toHaveCount(3);
});

test.describe("wide screen without the script", () => {
  test.use({ viewport: { width: 1366, height: 768 }, javaScriptEnabled: false });

  test("shows every section open", async ({ page }) => {
    await page.goto("/claude");
    await expect(fold(page, "honest-limits").locator(".fold-body > p").first()).toBeVisible();
    await expect(page.locator(".toc-bar")).toBeHidden();
    await expect(page.locator(".fold-gist").first()).toBeHidden();
  });
});
