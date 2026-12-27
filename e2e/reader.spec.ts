// The text reader of the books (ADR 0019): every word is in the HTML, the look and the place stay on the
// device, nothing scrolls sideways, and every control is big enough for a thumb.
import { readFileSync } from "node:fs";
import type { Response } from "@playwright/test";
import { blockStrings, plainText, type Block, type Book } from "../src/lib/books/model";
import { withoutBareHeadings } from "../src/lib/reader/screen";
import { expect, newBoundedContext, test } from "./fixtures";
import { expectAtItsStart } from "./readerPlace";

const CHAPTER = "/ksiazki/short/what-is-the-essence-of-suffering";
const LONGEST = "/ksiazki/full/develop-conscious-healthy-lifestyle";
const PHONE = { width: 390, height: 844 };

const book = (key: string) =>
  JSON.parse(readFileSync(`src/data/books/${key}.json`, "utf8")) as Book;
const squash = (s: string) => s.replace(/\s+/g, "");
const wordsOf = (blocks: Block[]) => squash(blocks.flatMap(blockStrings).map(plainText).join(""));

test.use({ viewport: PHONE, hasTouch: true, locale: "pl-PL" });

for (const key of ["short", "full"]) {
  test(`every chapter of the ${key} book is real text without JavaScript`, async ({ browser }) => {
    test.slow(); // more than twenty pages one after another
    const context = await newBoundedContext(browser, { javaScriptEnabled: false });
    const page = await context.newPage();
    const { front, chapters, back } = book(key);
    const all = [
      // a heading with nothing under it is not shown (src/lib/reader/screen.ts)
      { id: "opening", title: "", blocks: withoutBareHeadings(front) },
      ...chapters,
      { id: "after", title: "", blocks: back },
    ];
    for (const chapter of all) {
      await page.goto(`/ksiazki/${key}/${chapter.id}`, { waitUntil: "commit" });
      const text = page.locator(".rd-body");
      await expect(text).toHaveAttribute("lang", "en");
      // the permission under a picture of somebody else is our line, not the author's
      const own = await text.evaluate((el) => {
        const copy = el.cloneNode(true) as HTMLElement;
        copy.querySelectorAll(".rd-credit").forEach((line) => line.remove());
        return copy.textContent;
      });
      expect(squash(own), chapter.id).toBe(wordsOf(chapter.blocks));
      if (chapter.title) await expect(page.locator("h1")).toHaveText(chapter.title);
    }
    await context.close();
  });
}

test("an address that is not in the book answers 404", async ({ request }) => {
  for (const path of ["/ksiazki/short/no-such-chapter", "/ksiazki/other", "/ksiazki/other/x"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("size, colours and spacing change at once, keep the paragraph, and are remembered", async ({
  page,
}) => {
  await page.goto(`${CHAPTER}#b8`);
  const body = page.locator("[data-here] .rd-body");
  const px = () => body.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const top = () => page.locator("#b8").evaluate((el) => el.getBoundingClientRect().top);
  await expect.poll(top).toBeLessThan(120);
  expect(await px()).toBeGreaterThanOrEqual(17);
  const before = await px();

  await page.getByRole("button", { name: "Tekst i kolory" }).click();
  const sheet = page.getByRole("dialog", { name: "Tekst i kolory" });
  await sheet.getByRole("button", { name: "Większy tekst" }).click();
  await sheet.getByRole("button", { name: "Większy tekst" }).click();
  expect(await px()).toBeCloseTo(before * 1.25, 1);
  expect(Math.abs(await top())).toBeLessThan(120);
  await sheet.getByRole("radio", { name: "Noc" }).check();
  await sheet.getByRole("radio", { name: "Luźno" }).check();
  const night = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(night).toBe("rgb(7, 21, 29)");
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(page.getByRole("button", { name: "Tekst i kolory" })).toBeFocused();

  // before any script of the page runs: no white flash for a night reader
  await page.reload({ waitUntil: "commit" });
  await expect(page.locator(".rd")).toHaveAttribute("data-theme", "night");
  expect(await px()).toBeCloseTo(before * 1.25, 1);
});

test("the books page and the title page lead back to the paragraph", async ({ page }) => {
  await page.goto(CHAPTER);
  await expect(page.locator(".rd[data-ready]")).toBeVisible(); // a busy machine draws the page first
  await page.locator("#b4").evaluate((el) => {
    window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - 20);
  });
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("kj-reader-place-short")))
    .toContain('"block":4');

  await page.goto("/ksiazki");
  const go = page.getByRole("link", { name: /Czytaj dalej/ });
  await expect(go).toBeVisible();
  await go.click();
  await expect(page).toHaveURL(/what-is-the-essence-of-suffering.*#b4$/);
  await expect
    .poll(() => page.locator("#b4").evaluate((el) => Math.abs(el.getBoundingClientRect().top)))
    .toBeLessThan(60);

  await page.goto("/ksiazki/short");
  await expect(page.getByRole("link", { name: /Czytaj dalej/ })).toHaveAttribute("href", /#b4$/);
  // the contents say where that was
  await expect(page.locator(".rd-toc a", { has: page.locator(".rd-toc-mark") })).toContainText(
    "What Is The Essence of Suffering?",
  );
});

test("whoever scrolls before the script came stays there, and the place is kept", async ({
  page,
}) => {
  for (const [path, y] of [
    ["/blog", 1500],
    [CHAPTER, 3500],
  ] as const) {
    let release = () => {};
    const gate = new Promise<void>((go) => (release = go));
    await page.unrouteAll();
    await page.route(/\/assets\/.*\.js/, async (r) => {
      await gate;
      await r.continue();
    });
    await page.goto(path, { waitUntil: "commit" });
    await page.locator("footer, #b20").first().waitFor({ state: "attached" });
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(300); // its scroll event is over before anything can listen
    release();
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(y - 300);
  }
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("kj-reader-place-short")))
    .toContain('"block":');
});

test("only looking into a chapter does not lose the place", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "kj-reader-place-short",
      JSON.stringify({ id: "what-is-spirituality", title: "x", block: 5, share: 0.2 }),
    ),
  );
  await page.goto("/ksiazki/short/cultivate-spiritual-sensitivity");
  await page.waitForTimeout(900);
  const saved = await page.evaluate(() => localStorage.getItem("kj-reader-place-short"));
  expect(saved).toContain("what-is-spirituality");
});

test("contents, search and next chapter are one tap away", async ({ page }) => {
  await page.goto(CHAPTER);
  await expect(page.locator(".rd[data-ready]")).toBeVisible(); // a busy machine draws the page first
  await page.locator(".rd-tool-contents").click();
  const sheet = page.getByRole("dialog", { name: "Spis treści" });
  await expect(sheet.locator("[aria-current]")).toContainText("What Is The Essence of Suffering?");
  await sheet.getByRole("searchbox").fill("compassion");
  await page.keyboard.press("Enter");
  await expect(sheet.getByRole("status")).toHaveText(/Znalezione miejsca: \d+/);
  await sheet.locator(".rd-hits li a").nth(1).click();
  await expect(sheet).toBeHidden();
  await expect(page).not.toHaveURL(new RegExp(CHAPTER));

  await page.goto(CHAPTER);
  await expect(page.locator(".rd[data-ready]")).toBeVisible(); // a busy machine draws the page first
  await page.locator("[data-here] .rd-b").last().scrollIntoViewIfNeeded();
  const saved = () => page.evaluate(() => localStorage.getItem("kj-reader-place-short") ?? "");
  await expect.poll(saved).toContain("essence-of-suffering");
  await page.locator(".rd-way-next").click();
  await expect(page.locator("[data-here] h1")).toHaveText("What Is Spirituality?");
  // reading on moves the place along, although nothing was scrolled here yet
  await expect.poll(saved).toContain("what-is-spirituality");
  await expectAtItsStart(page);
});

test("a tap on the text or a swipe never turns a page", async ({ page }) => {
  await page.goto(CHAPTER);
  await expect(page.locator(".rd[data-ready]")).toBeVisible(); // a busy machine draws the page first
  const url = page.url().split("?")[0];
  await page.mouse.wheel(0, 900);
  await expect(page.locator(".rd")).toHaveAttribute("data-bars", "off");
  await page
    .locator("[data-here] .rd-body p")
    .nth(3)
    .click({ position: { x: 5, y: 5 } });
  await expect(page.locator(".rd")).toHaveAttribute("data-bars", "on");
  await page.mouse.wheel(400, 0);
  expect(page.url().split("?")[0]).toBe(url);
});

for (const [width, size] of [
  [320, 7],
  [390, 2],
  [1280, 2],
  [1280, 7],
]) {
  test(`nothing goes sideways at ${width} px, text step ${size}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.addInitScript(
      (s) => localStorage.setItem("kj-reader-look", JSON.stringify({ size: s, spacing: "loose" })),
      size,
    );
    for (const path of [
      "/ksiazki",
      "/ksiazki/short",
      CHAPTER,
      LONGEST,
      "/ksiazki/short/always-try-your-very-best",
      "/ksiazki/short/activation-sessions",
      "/ksiazki/full/opening",
      // the panel at the end of a book, and names that stand on their own line
      "/ksiazki/short/after",
      "/ksiazki/short/develop-formal-spiritual-practice",
    ]) {
      await page.goto(path);
      const wide = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth + 1;
        const root = document.querySelector(".rd, .shelf") as HTMLElement;
        return [...root.querySelectorAll<HTMLElement>("*")]
          .filter((el) => el.getClientRects().length && el.getBoundingClientRect().right > limit)
          .filter((el) => !el.closest("dialog, .shelf-hidden"))
          .map((el) => `${el.tagName}.${el.className}: ${el.textContent?.slice(0, 30)}`);
      });
      expect(wide, path).toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        path,
      ).toBeLessThanOrEqual(0);
    }
  });
}

test("WCAG 1.4.12: wider letters, words and lines cut nothing off", async ({ page }) => {
  await page.goto("/ksiazki/short/what-is-spirituality");
  await page.addStyleTag({
    content: `.rd * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important }
      .rd p { margin-bottom: 2em !important }`,
  });
  const cut = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".rd main *, .rd-bar *")]
      .filter((el) => /hidden|clip/.test(getComputedStyle(el).overflow))
      .filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
      .map((el) => `${el.tagName}.${el.className}`),
  );
  expect(cut).toEqual([]);
});

test("controls are at least 44 px", async ({ page }) => {
  const small = (scope: string) =>
    page.evaluate((s) => {
      return [...document.querySelectorAll<HTMLElement>(s)]
        .filter((el) => el.getClientRects().length > 0)
        .filter((el) => !el.closest(".shelf-cover, .rd-skip"))
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.height < 43.5 || r.width < 43.5)
        .map(({ el, r }) => `${el.textContent?.trim() || el.ariaLabel} ${r.width}x${r.height}`);
    }, scope);
  await page.goto("/ksiazki");
  expect(await small(".books-page a, .books-page button")).toEqual([]);
  await page.goto("/ksiazki/short/activation-sessions");
  expect(await small(".rd a, .rd button")).toEqual([]);
  await page.getByRole("button", { name: "Tekst i kolory" }).click();
  expect(await small("dialog[open] button, dialog[open] label")).toEqual([]);
  await page.keyboard.press("Escape");
  await page.locator(".rd-tool-contents").click();
  expect(await small("dialog[open] a, dialog[open] button")).toEqual([]);
});

test("text stands out enough in every theme", async ({ page }) => {
  for (const theme of ["day", "sepia", "night"]) {
    await page.addInitScript(
      (t) => localStorage.setItem("kj-reader-look", JSON.stringify({ theme: t })),
      theme,
    );
    for (const path of [
      CHAPTER,
      "/ksiazki/short/activation-sessions",
      "/ksiazki/short",
      // the dark opener of part two has a line of permission under its engraving
      "/ksiazki/full/the-practical-spiritual-path",
      // the panel at the end of a book and the small print
      "/ksiazki/short/after",
      // the one grey line of the edition, in a list
      "/ksiazki/short/develop-formal-spiritual-practice",
    ]) {
      await page.goto(path);
      const weak = await page.evaluate(() => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const pen = canvas.getContext("2d", { willReadFrequently: true })!;
        // the browser itself turns color-mix() into numbers
        const rgba = (color: string) => {
          pen.clearRect(0, 0, 1, 1);
          pen.fillStyle = color;
          pen.fillRect(0, 0, 1, 1);
          return [...pen.getImageData(0, 0, 1, 1).data];
        };
        const light = (c: number[]) => {
          const [r, g, b] = c.map((v) => {
            const x = v / 255;
            return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const ground = (el: Element | null): number[] => {
          for (let e = el; e; e = e.parentElement) {
            const c = rgba(getComputedStyle(e).backgroundColor);
            if (c[3] === 255) return c;
          }
          return [255, 255, 255];
        };
        const out = new Set<string>();
        for (const el of document.querySelectorAll(".rd *")) {
          const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim());
          if (!own || !el.getClientRects().length || el.closest("script, .rd-skip")) continue;
          const under = ground(el);
          const check = (ink: number[], paper: number[], what: string) => {
            const [a, b] = [light(ink.slice(0, 3)), light(paper.slice(0, 3))];
            const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
            if (ratio < 4.5)
              out.add(
                `${el.className || el.tagName}${what} ${ratio.toFixed(2)} [${el.textContent?.trim().slice(0, 30)}] in ${el.parentElement?.className}`,
              );
          };
          check(rgba(getComputedStyle(el).color), under, "");
          // the same words marked by a finger or a mouse
          const marked = getComputedStyle(el, "::selection");
          const tint = rgba(marked.backgroundColor);
          const share = tint[3] / 255;
          check(
            rgba(marked.color),
            under.map((v, i) => tint[i] * share + v * (1 - share)),
            " marked",
          );
        }
        return [...out];
      });
      expect(weak, `${theme} ${path}`).toEqual([]);
    }
  }
});

test("headings go down one level at a time, and pictures are described", async ({ page }) => {
  for (const path of [
    CHAPTER,
    LONGEST,
    "/ksiazki/full/practice-micro-awareness",
    "/ksiazki/full/cultivate-spiritual-sensitivity",
    "/ksiazki/short/develop-formal-spiritual-practice",
  ]) {
    await page.goto(path);
    const levels = await page
      .locator("main :is(h1, h2, h3)")
      .evaluateAll((all) => all.map((h) => Number(h.tagName[1])));
    expect(levels[0]).toBe(1);
    for (const [i, level] of levels.entries()) {
      if (i > 0) expect(level - levels[i - 1], `${path} heading ${i}`).toBeLessThanOrEqual(1);
    }
    for (const alt of await page
      .locator("main img")
      .evaluateAll((a) => a.map((i) => (i as HTMLImageElement).alt)))
      expect(alt.length).toBeGreaterThan(5);
  }
});

test("no error in the console, and a chapter is light", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  const foreign: string[] = [];
  page.on("request", (r) => {
    if (/\/books\/pages\/|page-flip/.test(r.url())) foreign.push(r.url());
  });
  // the site's own bundle and faces are not counted: they are the same on every page
  const sizes: Promise<number>[] = [];
  const answers: number[] = [];
  const onResponse = (r: Response) => {
    const own = /\/ksiazki|\/books\/|_serverFn/.test(r.url());
    if (!own || !r.ok() || r.request().serviceWorker()) return;
    const size = r.body().then((b) => {
      if (r.url().includes("_serverFn")) answers.push(b.length);
      return b.length;
    });
    sizes.push(size);
  };
  page.on("response", onResponse);
  await page.goto("/ksiazki");
  await page
    .getByRole("link", { name: /^Czytaj/ })
    .first()
    .click();
  await expect(page.locator("[data-here] .rd-body")).toBeVisible();
  // the text itself came with one small answer, not with the whole book
  expect(answers[0]).toBeLessThan(60_000);
  await page.waitForLoadState("networkidle");
  page.off("response", onResponse); // a picture that comes later is not waited for
  expect(errors).toEqual([]);
  expect(foreign).toEqual([]);
  // read while the page is still open: on a busy machine a late body used to fail the test after its end
  const bytes = (await Promise.all(sizes)).reduce((sum, size) => sum + size, 0);
  expect(bytes).toBeGreaterThan(0);
  // the page and its pictures, and behind them the rest of the short book for reading without the net
  // (170 KB as data, 27 KB on the wire)
  expect(bytes).toBeLessThan(750_000);
});

test("the files are named by what they are for, and they are there", async ({ page, request }) => {
  await page.goto("/ksiazki");
  await expect(page.getByRole("link", { name: "EPUB na telefon albo czytnik" })).toHaveCount(2);
  await expect(page.getByRole("link", { name: "PDF na komputer i do druku" })).toHaveCount(2);
  await expect(page.getByText("na Kindle wyślesz go przez Send to Kindle")).toHaveCount(1);
  for (const href of await page
    .locator(".shelf-files a")
    .evaluateAll((all) => all.map((a) => a.getAttribute("href")!))) {
    const r = await request.head(href);
    expect(r.status(), href).toBe(200);
  }
});
