// The books as an app on the phone, and both of them kept for a day without the net (ADR 0027).
import { createHash } from "node:crypto";
import type { Page } from "@playwright/test";
import { PACK_MB } from "../src/lib/reader/pack";
import { expect, newBoundedContext, test } from "./fixtures";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1";
const SAVE = /^Zapisz do czytania bez internetu/;
const KEPT = /^Obie książki są na tym urządzeniu \((\d+(?:,\d)?) MB\)/;

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: "pl-PL" });

const card = (page: Page) => page.getByRole("region", { name: "Czytaj bez internetu" });
const install = (page: Page) =>
  page.getByRole("button", { name: "Zainstaluj książki", exact: true });

/** What Chrome does once it finds that a site can be installed. */
const offer = (page: Page, outcome: "accepted" | "dismissed" = "accepted") =>
  page.evaluate((answer) => {
    const e = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(e, {
      prompt: async () => {
        document.documentElement.dataset.asked = String(
          Number(document.documentElement.dataset.asked ?? 0) + 1,
        );
      },
      userChoice: Promise.resolve({ outcome: answer }),
    });
    window.dispatchEvent(e);
  }, outcome);
/** The page as its icon opens it. */
const asApp = (page: Page) =>
  page.addInitScript(() => {
    const real = window.matchMedia.bind(window);
    window.matchMedia = (query) =>
      query === "(display-mode: standalone)" ? real("(min-width: 1px)") : real(query);
  });
/** The set on the device, and how many files lie there with or without one. */
const onDevice = (page: Page) =>
  page.evaluate(async () => {
    const cacheName = "kjb-set-v1";
    const set = await (await caches.match("/ksiazki/-/set.json", { cacheName }))?.json();
    const files = (await caches.has(cacheName))
      ? (await (await caches.open(cacheName)).keys()).length
      : 0;
    return { rev: (set?.rev ?? null) as string | null, files };
  });

test("the manifest is whole, belongs to the books and stands on no other page", async ({
  page,
  request,
}) => {
  for (const path of ["/ksiazki", "/ksiazki/short", "/ksiazki/full/opening"]) {
    const html = await (await request.get(path)).text();
    expect(html.match(/rel="manifest"/g), path).toHaveLength(1);
    expect(html, path).toContain('href="/ksiazki.webmanifest"');
    expect(html.match(/rel="apple-touch-icon"/g), path).toHaveLength(1);
    expect(html, path).toContain("/ksiazki-icons/apple-touch-icon.png");
  }
  for (const path of ["/", "/kontakt", "/blog"])
    expect(await (await request.get(path)).text(), path).not.toContain('rel="manifest"');
  const words = await (await request.get("/slowniczek")).text();
  expect(words.match(/rel="manifest"/g)).toHaveLength(1);
  expect(words).toContain('href="/slowniczek.webmanifest"');

  const m = await (await request.get("/ksiazki.webmanifest")).json();
  expect(m).toMatchObject({
    id: "/ksiazki",
    start_url: "/ksiazki",
    scope: "/ksiazki",
    display: "standalone",
    name: "Simplified Practical Spirituality",
  });
  // longer names are cut under the icon
  expect(m.short_name.length).toBeLessThanOrEqual(12);
  expect(m.icons.map((i: { purpose: string }) => i.purpose)).toContain("maskable");
  await page.goto("/ksiazki");
  for (const icon of m.icons as { src: string; sizes: string }[]) {
    const size = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return `${img.naturalWidth}x${img.naturalHeight}`;
    }, icon.src);
    expect(size).toBe(icon.sizes);
  }
});

test("a page of the books is the same for everybody, but for the time it was made at", async ({
  request,
}) => {
  const list = await (await request.get("/ksiazki-files.json")).json();
  expect(list.pages.length).toBeGreaterThan(40);
  const path = `${list.pages[3]}?lang=pl`;
  const one = await (await request.get(path)).text();
  const two = await (
    await request.get(path, { headers: { cookie: "a=b", "accept-language": "is" } })
  ).text();
  const still = (html: string) => html.replace(/\bu:\d+/g, "u:0");
  expect(still(two)).toBe(still(one));
  // what a saving knows the release by: its script, and the mark of its text
  expect(one).toContain(list.entry);
  expect(one).toContain(`content="books-text ${list.text}"`);
});

test("Android: the button opens the browser's own dialog, and then the books are kept", async ({
  page,
}) => {
  test.slow();
  await page.goto("/ksiazki");
  await expect(card(page).getByRole("button", { name: SAVE })).toBeVisible();
  await expect(install(page)).toHaveCount(0); // the browser has offered nothing yet
  await offer(page, "dismissed");
  await install(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-asked", "1");
  await expect(install(page)).toHaveCount(0);
  expect(await onDevice(page)).toEqual({ rev: null, files: 0 }); // refused: nothing is fetched

  await offer(page);
  await install(page).click();
  await expect(install(page)).toHaveCount(0);
  await expect(card(page).getByRole("progressbar")).toBeVisible();
  await expect(card(page).getByRole("status")).toHaveText(KEPT, { timeout: 60_000 });
});

test("the offer stands on the title page and under More in the reader too, over no text", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("kj-reader-hint", "1"));
  await page.goto("/ksiazki/short?lang=pl");
  await expect(card(page)).toBeAttached();
  await offer(page);
  await expect(install(page)).toBeAttached();
  await page.goto("/ksiazki/short/opening?lang=pl");
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  await offer(page);
  await page.waitForTimeout(500);
  await expect(install(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Więcej narzędzi" }).click();
  await expect(install(page)).toBeVisible();
});

test("the offer of the books is not used by the dictionary", async ({ page }) => {
  await page.goto("/ksiazki");
  await expect(card(page).getByRole("button", { name: SAVE })).toBeVisible();
  await offer(page);
  await expect(install(page)).toBeVisible();
  // on to the dictionary without loading the page anew
  await page.evaluate(() => {
    (window as unknown as { stays: boolean }).stays = true;
  });
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  // the menu of a phone opens with the group of the page one is on
  await expect(page.getByRole("button", { name: "Wiedza" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await page
    .getByRole("link", { name: /Słowniczek/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/slowniczek/);
  expect(await page.evaluate(() => (window as unknown as { stays?: boolean }).stays)).toBe(true);
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/slowniczek.webmanifest",
  );
  const button = page.locator(".slw-install button").first();
  await button.click();
  await expect(page.locator(".slw-install-steps").first()).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-asked", /./);
});

test.describe("on an iPhone", () => {
  const open = async (
    browser: Parameters<typeof newBoundedContext>[0],
    userAgent: string,
    lang = "pl",
  ) => {
    const context = await newBoundedContext(browser, {
      userAgent,
      locale: lang === "pl" ? "pl-PL" : "en-GB",
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto(`/ksiazki?lang=${lang}`);
    return page;
  };

  test("the steps of Safari, and what does not come along", async ({ browser }) => {
    const page = await open(browser, IPHONE);
    await expect(install(page)).toHaveAttribute("aria-expanded", "false");
    await install(page).click();
    const steps = card(page).getByRole("listitem");
    await expect(steps).toHaveCount(3);
    await expect(steps.nth(0)).toContainText("„Udostępnij”");
    await expect(steps.nth(1)).toContainText("„Do ekranu głównego”");
    await expect(steps.nth(2)).toContainText("„Otwórz jako aplikację www”");
    await expect(card(page)).toContainText("ma osobną pamięć");
    const toFile = page.getByRole("button", { name: "Zapisz zakładki i notatki do pliku" });
    await expect(toFile).toHaveCount(0); // nothing to take along yet

    await page.evaluate(() =>
      localStorage.setItem("kj-reader-place-short", '{"id":"opening","block":2,"share":0.01}'),
    );
    await page.reload();
    await install(page).click();
    const [file] = await Promise.all([page.waitForEvent("download"), toFile.click()]);
    expect(file.suggestedFilename()).toMatch(/^ksiazki-kamiljan-.*\.json$/);
    await page.context().close();
  });

  test("Chrome has steps of its own, English its own words, a page inside an app none", async ({
    browser,
  }) => {
    const chrome = await open(browser, IPHONE.replace("Version/26.0", "CriOS/143.0"));
    await install(chrome).click();
    await expect(card(chrome)).toContainText("po prawej stronie adresu");
    await expect(card(chrome)).toContainText("„Dodaj do ekranu głównego”");
    await chrome.context().close();

    const english = await open(browser, IPHONE, "en");
    await english.getByRole("button", { name: "Install the books" }).click();
    await expect(english.getByText("Choose “Add to Home Screen”.")).toBeVisible();
    await expect(english.getByText("“Open as Web App”")).toBeVisible();
    await english.context().close();

    const inside = await open(browser, `${IPHONE} [FBAN/FBIOS;FBAV/500.0]`);
    await expect(card(inside).getByRole("button", { name: SAVE })).toBeVisible();
    await expect(install(inside)).toHaveCount(0);
    await inside.context().close();
  });
});

test.describe("without the net", () => {
  test("a chapter that was never opened reads as always: text, picture, letters, tools", async ({
    page,
    context,
  }) => {
    test.slow();
    await page.goto("/ksiazki?lang=pl");
    await card(page).getByRole("button", { name: SAVE }).click();
    const said = card(page).getByRole("status");
    await expect(said).toHaveText(KEPT, { timeout: 60_000 });
    // the size on the button is the size on the device
    const mb = Number((await said.textContent())!.match(KEPT)![1].replace(",", "."));
    expect(Math.abs(mb - PACK_MB)).toBeLessThanOrEqual(PACK_MB * 0.2);

    // what the browser itself remembers must not help
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.clearBrowserCache");
    await context.setOffline(true);
    const broken: string[] = [];
    page.on("requestfailed", (r) => {
      // the look for something newer may fail; what a page is made of may not
      if (!/_serverFn|ksiazki-sw|ksiazki-files/.test(r.url())) broken.push(r.url());
    });
    await page.goto("/ksiazki/full/cultivate-spiritual-sensitivity");
    await expect(page.locator(".rd[data-ready]")).toBeVisible();
    await expect(page.locator("[data-here] h1")).toContainText("Spiritual Sensitivity");
    const seen = await page.evaluate(async () => {
      await document.fonts.ready;
      const imgs = [...document.querySelectorAll<HTMLImageElement>("main img")];
      await Promise.all(imgs.map((i) => ((i.loading = "eager"), i.decode().catch(() => {}))));
      return {
        pictures: imgs.length,
        empty: imgs.filter((i) => !i.naturalWidth).map((i) => i.src),
        serif: document.fonts.check("18px Literata"),
        display: document.fonts.check("600 30px 'Cormorant Garamond'"),
      };
    });
    expect(seen.pictures).toBeGreaterThan(0);
    expect(seen).toMatchObject({ empty: [], serif: true, display: true });

    await page.getByRole("button", { name: "Więcej narzędzi" }).click();
    await page.getByRole("button", { name: /^Zakładki i notatki/ }).click();
    await expect(page.getByRole("dialog", { name: "Zakładki i notatki" })).toBeVisible();
    await page.keyboard.press("Escape");

    // to the other book by hand, and a start from the icon
    await page.goto("/ksiazki");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page
      .getByRole("link", { name: /^Czytaj/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/ksiazki\/short\/opening/);
    await expect(page.locator(".rd[data-ready]")).toBeVisible();
    await page.locator('.rd-top a[href^="/ksiazki"]').first().click();
    await expect(page).toHaveURL(/\/ksiazki(\?|$)/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(broken).toEqual([]);
  });

  test("what did not come is said, and the next try fetches only the rest", async ({ page }) => {
    test.slow();
    await page.goto("/ksiazki?lang=pl");
    await page.context().route("**/books/web/*.webp", (route) => route.abort());
    await card(page).getByRole("button", { name: SAVE }).click();
    await expect(card(page).getByRole("status")).toContainText("nie zapisały się w całości", {
      timeout: 60_000,
    });
    const half = await onDevice(page);
    expect(half.rev).toBeNull();
    expect(half.files).toBeGreaterThan(10);
    const code: string[] = [];
    await page.context().unroute("**/books/web/*.webp");
    page.on("request", (r) => {
      if (/\/assets\//.test(r.url())) code.push(r.url());
    });
    await page.getByRole("button", { name: /^Spróbuj jeszcze raz/ }).click();
    await expect(card(page).getByRole("status")).toHaveText(KEPT, { timeout: 60_000 });
    expect(code).toEqual([]);
  });

  test("a new version of the site renews what is kept, and leaves one set", async ({ page }) => {
    test.slow();
    await page.goto("/ksiazki?lang=pl");
    await card(page).getByRole("button", { name: SAVE }).click();
    await expect(card(page).getByRole("status")).toHaveText(KEPT, { timeout: 60_000 });
    const now = await onDevice(page);
    // as if it had been made by the site of last month
    await page.evaluate(async () => {
      const cache = await caches.open("kjb-set-v1");
      const set = await (await cache.match("/ksiazki/-/set.json"))!.json();
      await cache.put("/ksiazki/-/set.json", new Response(JSON.stringify({ ...set, rev: "old" })));
      await cache.put("/ksiazki/short/opening?lang=pl&kept=old", new Response("<h1>old</h1>"));
    });
    await page.reload();
    await expect.poll(() => onDevice(page), { timeout: 60_000 }).toEqual(now);
  });
});

/** Another picture under the name of the cover: a red field, 7 by 9. */
const RED =
  '<svg xmlns="http://www.w3.org/2000/svg" width="7" height="9"><path fill="red" d="M0 0h7v9H0z"/></svg>';
const COVER = "/books/web/cover-short.webp";

test("a picture replaced under the same name reaches the reader and the next set", async ({
  page,
}) => {
  test.slow();
  await page.goto("/ksiazki?lang=pl");
  await card(page).getByRole("button", { name: SAVE }).click();
  await expect(card(page).getByRole("status")).toHaveText(KEPT, { timeout: 60_000 });
  const { files } = await onDevice(page);
  // the next release: another picture under the old name, and the list of the build says so
  const list = await (await page.request.get("/ksiazki-files.json")).json();
  list.files[COVER] = createHash("sha256").update(RED).digest("hex").slice(0, 16);
  list.rev = "next-release";
  await page
    .context()
    .route(`**${COVER}`, (route) => route.fulfill({ contentType: "image/svg+xml", body: RED }));
  await page.context().route("**/ksiazki-files.json", (route) => route.fulfill({ json: list }));
  await page.reload();
  const width = await page
    .locator(`img[src="${COVER}"]`)
    .evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      return img.naturalWidth;
    });
  expect(width).toBe(7);
  // the set follows by itself, with nothing left of the one before
  await expect
    .poll(() => onDevice(page), { timeout: 60_000 })
    .toEqual({ rev: "next-release", files });
  const cover = await page.evaluate(async (url) => {
    const set = await (await caches.match("/ksiazki/-/set.json"))!.json();
    return (await caches.match(set.files[url]))!.text();
  }, COVER);
  expect(cover).toBe(RED);
});

test("two tabs that save at once in two languages leave one whole set", async ({
  page,
  context,
}) => {
  test.slow();
  const other = await context.newPage();
  await page.goto("/ksiazki?lang=pl");
  await other.goto("/ksiazki?lang=en");
  const english = other.getByRole("region", { name: "Read without the internet" });
  const press = english.getByRole("button", { name: /^Save for reading offline/ });
  await expect(press).toBeVisible();
  // the one that comes second may find its button gone already: it shows the progress of the first
  await Promise.all([
    card(page)
      .getByRole("button", { name: SAVE })
      .click({ timeout: 3000 })
      .catch(() => {}),
    press.click({ timeout: 3000 }).catch(() => {}),
  ]);
  await expect(card(page).getByRole("status")).toHaveText(KEPT, { timeout: 90_000 });
  await expect(english.getByRole("status")).toHaveText(/^Both books are on this device/, {
    timeout: 90_000,
  });
  const both = await onDevice(page);
  expect(both.rev).not.toBeNull();
  expect(both.files).toBeGreaterThan(120);
  expect(both.files).toBeLessThan(200); // one set, not two
  await context.setOffline(true);
  await page.goto("/ksiazki/full/practice-micro-awareness");
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
});

test.describe("opened from its icon", () => {
  test("nothing to install, both books come by themselves, links out open beside it", async ({
    page,
  }) => {
    test.slow();
    await asApp(page);
    await page.goto("/ksiazki?lang=pl");
    await expect(card(page).getByRole("status")).toHaveText(KEPT, { timeout: 60_000 });
    await offer(page);
    await expect(install(page)).toHaveCount(0);

    await page.evaluate(() => {
      window.open = (url) => {
        document.documentElement.dataset.opened = String(url);
        return null;
      };
    });
    await page.locator('footer a[href*="polityka"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-opened", /\/polityka-prywatnosci/);
    await expect(page).toHaveURL(/\/ksiazki/);
    await page
      .getByRole("link", { name: /^Spis treści/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/ksiazki\/short/);
  });

  test("with data saving on nothing is fetched until it is asked for", async ({ page }) => {
    await asApp(page);
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "connection", { value: { saveData: true } });
    });
    await page.goto("/ksiazki?lang=pl");
    await expect(card(page).getByRole("button", { name: SAVE })).toContainText(`${PACK_MB} MB`);
    await page.waitForTimeout(2500);
    expect(await onDevice(page)).toEqual({ rev: null, files: 0 });
  });
});

for (const width of [320, 360, 430])
  test(`the card and the files fit ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/ksiazki?lang=pl");
    await offer(page);
    await expect(install(page)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    const heights = await page
      .locator(".book-app button, .shelf-files a")
      .evaluateAll((all) => all.map((el) => el.getBoundingClientRect().height));
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
  });
