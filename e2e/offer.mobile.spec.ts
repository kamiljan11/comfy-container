// The offer on a phone (26.12.2026): /uslugi, /obszary, their pages, /kontakt, /case-studies.
// Runs in the "mobile" project (412 px, touch). No test here lets a form reach the server.
import type { Page } from "@playwright/test";
import { expect, newBoundedContext, test } from "./fixtures";

const PAGES = [
  "/uslugi",
  "/obszary",
  "/uslugi/szkolenia-ai-dla-firm",
  "/obszary/hr-i-rekrutacja",
  "/uslugi/automatyzacja-procesow",
  "/kontakt",
  "/case-studies",
];

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

for (const path of PAGES) {
  for (const width of [320, 360, 430]) {
    test(`${path} fits ${String(width)} px and every control is big enough for a finger`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 780 });
      for (const lang of ["pl", "en"]) {
        await open(page, `${path}?lang=${lang}`);
        const found = await page.evaluate(() => {
          const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
          const small = [
            ...document.querySelectorAll<HTMLElement>(
              ":is(main, .sl) :is(a, button, summary, input:not(.kontakt-hp), textarea, .svf-option)",
            ),
          ]
            .filter((el) => el.offsetParent && !el.closest("p:not(.kontakt-alt, .cs-cta-mail)"))
            .filter((el) => !el.closest(".svf-option") || el.matches(".svf-option"))
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width < 43.5 || r.height < 43.5;
            })
            .map((el) => `${el.className || el.tagName}: ${(el.textContent ?? "").slice(0, 30)}`);
          // a word wider than its heading is cut at the edge of the page, not scrolled to
          const cut = [...document.querySelectorAll<HTMLElement>(":is(main, .sl) :is(h1, h2, h3)")]
            .filter((el) => el.offsetParent && el.scrollWidth > el.clientWidth + 1)
            .map((el) => el.textContent);
          return { wide, small, cut };
        });
        expect(found.cut, lang).toEqual([]);
        expect(found.small, lang).toEqual([]);
        expect(found.wide, lang).toBeLessThanOrEqual(1);
      }
    });
  }
}

for (const path of PAGES) {
  test(`${path} does not jump while it is read`, async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { shift: number };
      w.shift = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        })[])
          if (!e.hadRecentInput) w.shift += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    // The first visit brings the fonts. A long title of the site still takes other lines when its font
    // comes (site.css, "Stand-ins"): measured here is what the page itself moves.
    await open(page, `${path}?lang=pl`);
    await page.reload();
    await page.waitForLoadState("networkidle");
    for (let i = 0; i < 12; i++) {
      await page.mouse.wheel(0, 700);
      await page.waitForTimeout(80);
    }
    expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(
      0.05,
    );
  });
}

for (const { path, cards } of [
  { path: "/uslugi", cards: 10 },
  { path: "/obszary", cards: 6 },
]) {
  test(`${path}: every card has its own drawing and leads on from anywhere on it`, async ({
    page,
  }) => {
    await open(page, `${path}?lang=pl`);
    await expect(page.locator(".svc-index-card .ill-detail svg")).toHaveCount(cards);
    const card = page.locator(".svc-index-card").first();
    // its name is its words: the description of the drawing would be read out as a paragraph
    expect((await card.ariaSnapshot()).length).toBeLessThan(220);
    const href = (await card.getAttribute("href")) ?? "";
    await card.scrollIntoViewIfNeeded();
    const box = await card.boundingBox();
    if (!box) throw new Error("the card has no box");
    await page.touchscreen.tap(box.x + box.width - 20, box.y + box.height / 2);
    await expect.poll(() => new URL(page.url()).pathname).toBe(href.split("?")[0]);
  });
}

test("/uslugi: the name of the second part leads down to it", async ({ page }) => {
  await open(page, "/uslugi?lang=pl");
  await page.locator('.svc-jump a[href="#svc-group-ai"]').tap();
  const heading = page.locator("#svc-group-ai");
  await expect(heading).toBeInViewport();
  await expect.poll(async () => (await heading.boundingBox())?.y).toBeLessThan(140);
  expect((await heading.boundingBox())?.y).toBeGreaterThan(64);
});

test("a service page swipes its cards and folds its answer, and loses no word", async ({
  page,
}) => {
  await open(page, "/obszary/hr-i-rekrutacja?lang=pl");
  for (const row of [".sl-grid", ".sl-proc-grid"]) {
    const box = await page.locator(row).evaluate((el) => ({
      wide: el.scrollWidth > el.clientWidth * 1.5,
      tops: new Set([...el.children].map((c) => Math.round(c.getBoundingClientRect().top))).size,
      cards: el.children.length,
      dots: el.nextElementSibling?.querySelectorAll("i").length,
    }));
    expect(box.wide, row).toBe(true);
    expect(box.tops, row).toBe(1);
    expect(box.dots, row).toBe(box.cards);
  }
  const answers = page.locator("details.sl-step-body");
  await expect(answers).toHaveCount(6);
  await expect(answers.first()).toHaveAttribute("open", "");
  const second = answers.nth(1);
  await expect(second.locator(".sl-step-p")).toBeHidden();
  await second.locator("summary").tap();
  await expect(second.locator(".sl-step-p")).toBeVisible();
});

test("a link into a service page lands at its place and stays there", async ({ page }) => {
  for (const id of ["faq-5", "sl-cta"]) {
    await page.goto("about:blank");
    await open(page, `/obszary/hr-i-rekrutacja?lang=pl#${id}`);
    await expect
      .poll(async () => (await page.locator(`#${id}`).boundingBox())?.y ?? NaN)
      .toBeLessThan(120);
    expect((await page.locator(`#${id}`).boundingBox())?.y).toBeGreaterThan(0);
  }
  await page.goto("about:blank");
  await open(page, "/obszary/hr-i-rekrutacja?lang=pl#faq-5");
  await expect(page.locator("#faq-5")).toHaveAttribute("open", "");
});

test("a reader who is already at the answer when the script comes keeps it as it was", async ({
  page,
}) => {
  // scripts as slow as on a weak line; the page itself is there and is scrolled before they run
  await page.route(/\/assets\/.*\.js/, async (route) => {
    await new Promise((done) => setTimeout(done, 1500));
    await route.continue();
  });
  await page.goto("/uslugi/automatyzacja-procesow?lang=pl", { waitUntil: "commit" });
  await page.locator("#sl-faq").waitFor({ state: "attached" });
  await page.locator("#sl-answer .sl-step").last().scrollIntoViewIfNeeded();
  const last = page.locator("#sl-answer .sl-step-p").last();
  await expect(last).toBeVisible();
  // the row of dots is filled by the script: now it runs
  await expect(page.locator(".sl-grid + .kurs-swipe-dots i").first()).toBeAttached();
  await expect(page.locator("details.sl-step-body")).toHaveCount(0);
  await expect(last).toBeInViewport();
});

test("without script a service page shows its whole answer", async ({ browser, baseURL }) => {
  const context = await newBoundedContext(browser, {
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 390, height: 780 },
  });
  const page = await context.newPage();
  await page.goto("/obszary/hr-i-rekrutacja?lang=pl");
  await expect(page.locator(".sl-step-p")).toHaveCount(6);
  await expect(page.locator(".sl-step-p").last()).toBeVisible();
  await expect(page.locator(".sl-thumb")).toBeHidden();
  await context.close();
});

test("the button under the thumb comes after the first screen and goes when the form comes", async ({
  page,
}) => {
  await open(page, "/uslugi/automatyzacja-procesow?lang=pl");
  const thumb = page.locator(".sl-thumb");
  await expect(thumb).toBeHidden();
  const to = (selector: string) =>
    page.locator(selector).evaluate((el) => {
      el.scrollIntoView({ block: "center", behavior: "instant" });
    });
  await to("#sl-answer .sl-h2");
  await expect(thumb).toBeVisible();
  // one way to the form at a time
  await to(".sl-mid");
  await expect(thumb).toBeHidden();
  await to("#sl-faq .sl-h2");
  await expect(thumb).toBeVisible();
  await thumb.locator("a").tap();
  await expect(page.locator('#sl-cta input[name="name"]')).toBeInViewport();
  await expect(thumb).toBeHidden();
  await to("footer");
  await expect(thumb).toBeHidden();
});

test("/kontakt: the form starts in the upper half of the first screen and helps the keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await open(page, "/kontakt?lang=pl");
  const form = page.locator(".kontakt-form");
  expect((await form.boundingBox())?.y).toBeLessThan(450);
  const email = form.locator('input[name="email"]');
  await expect(email).toHaveAttribute("inputmode", "email");
  await expect(email).toHaveAttribute("autocapitalize", "none");
  await expect(email).toHaveAttribute("autocomplete", "email");
  await expect(form.locator('input[name="name"]')).toHaveAttribute("autocomplete", "name");
});

test("/kontakt says under each field what is missing, in the language of the page, and sends nothing", async ({
  page,
}) => {
  let asked = 0;
  await page.route("**/_serverFn/**", (route) => {
    asked++;
    return route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
  });
  await open(page, "/kontakt?lang=pl");
  const form = page.locator(".kontakt-form");
  const send = form.locator('button[type="submit"]');
  await send.tap();
  await expect(form.locator(".svf-error")).toHaveText([
    "Wpisz imię.",
    "Sprawdź adres e-mail, na niego odpiszę.",
    "Uzupełnij to pole.",
  ]);
  await expect(form.locator('input[name="name"]')).toBeFocused();
  await form.locator('input[name="name"]').fill("E2E");
  await form.locator('input[name="email"]').fill("e2e@example.com");
  await form.locator("textarea").fill("faktury");
  await expect(form.locator(".svf-error")).toHaveText([
    "Napisz trochę więcej, choćby jedno zdanie.",
  ]);
  await send.tap();
  await expect(form.locator("textarea")).toBeFocused();
  expect(asked).toBe(0);
  await form.locator("textarea").fill("Faktury z maila przepisujemy do arkusza.");
  await expect(form.locator(".svf-error")).toHaveCount(0);
  await send.tap();
  await expect(form.locator(".kontakt-error")).toBeVisible();
  expect(asked).toBe(1);
});

test("/case-studies: a topic narrows the list, and a link to a study brings all of it back", async ({
  page,
}) => {
  await open(page, "/case-studies?lang=pl");
  const cards = page.locator(".cs-fold:visible");
  await expect(cards).toHaveCount(27);
  const topic = page.getByRole("button", { name: /Filmy i reklamy/ });
  await topic.tap();
  await expect(topic).toHaveAttribute("aria-pressed", "true");
  const some = await cards.count();
  expect(some).toBeGreaterThan(0);
  expect(some).toBeLessThan(10);
  await expect(topic).toContainText(String(some));

  await page.evaluate(() => {
    window.location.hash = "#field-pricing-pwa";
  });
  const linked = page.locator("#field-pricing-pwa");
  await expect(linked).toHaveAttribute("open", "");
  await expect(linked.locator("summary")).toBeInViewport();
  await expect(cards).toHaveCount(27);
});

test("/case-studies: opening and closing a study keeps the reader at it", async ({ page }) => {
  await open(page, "/case-studies?lang=pl");
  const study = page.locator(".cs-fold").nth(8);
  await study.scrollIntoViewIfNeeded();
  const top = async () => Math.round((await study.boundingBox())?.y ?? NaN);
  await page.waitForTimeout(300);
  const before = await top();
  await study.locator("summary").tap();
  await expect(study.locator(".cs-sec").first()).toBeVisible();
  await page.waitForTimeout(600);
  expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(2);

  await study.locator(".cs-close").tap();
  await expect(study).not.toHaveAttribute("open", "");
  await page.waitForTimeout(600);
  await expect(study.locator("summary")).toBeInViewport();
  await expect(study.locator("summary")).toBeFocused();
  expect(await top()).toBeGreaterThanOrEqual(60);
});
