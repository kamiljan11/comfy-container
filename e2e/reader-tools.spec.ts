// The tools of an e-reader (ADR 0023). Kamil, 25.12.2026: bookmarks, the size of the letters, auto-scroll "and
// other things an e-book needs"; the size was there, but behind a small "Aa" he did not find.
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { readDown } from "./readerPlace";

const CHAPTER = "/ksiazki/short/what-is-spirituality";
const PHONE = { width: 390, height: 844 };

test.use({ viewport: PHONE, hasTouch: true, locale: "pl-PL" });

/** A reader who has been here before: the hint of the first visit is gone. */
const known = (page: Page) => page.addInitScript(() => localStorage.setItem("kj-reader-hint", "1"));
const start = async (page: Page, path = `${CHAPTER}?lang=pl`) => {
  await page.goto(path);
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
};

for (const width of [320, 390, 768, 1366])
  test(`the tools are in sight and large enough at ${width} px`, async ({ page }) => {
    await known(page);
    await page.setViewportSize({ width, height: width < 700 ? 844 : 768 });
    await start(page);
    const bar = page.locator(".rd-bar");
    const names = await bar
      .locator("a, button")
      .evaluateAll((all) =>
        all.filter((el) => el.getClientRects().length).map((el) => el.getAttribute("aria-label")),
      );
    for (const name of ["Spis treści", "Tekst i kolory", "Mniejsze litery", "Większe litery"])
      expect(names).toContain(name);
    expect(names).toContain("Więcej narzędzi");
    const boxes = await bar.locator("a, button").evaluateAll((all) =>
      all
        .filter((el) => el.getClientRects().length)
        .map((el) => el.getBoundingClientRect())
        .map(({ width: w, height: h, left, right, top, bottom }) => ({
          w,
          h,
          left,
          right,
          top,
          bottom,
        })),
    );
    for (const [i, b] of boxes.entries()) {
      const over = boxes.filter(
        (o, k) =>
          k !== i &&
          o.left < b.right - 0.5 &&
          o.right > b.left + 0.5 &&
          o.top < b.bottom - 0.5 &&
          o.bottom > b.top + 0.5,
      );
      expect(over).toEqual([]);
      expect(b.w).toBeGreaterThanOrEqual(44);
      expect(b.h).toBeGreaterThanOrEqual(44);
      expect(b.right).toBeLessThanOrEqual(width);
    }
    // a word under every sign, where there is room for it
    const words = bar.locator(".rd-word");
    if (width >= 1200) for (const word of await words.all()) await expect(word).toBeVisible();
    else await expect(words.first()).toBeHidden();
    await expect(bar.locator(".rd-where")).toContainText("do końca rozdziału");
  });

test("A+ and A− change the letters in one tap and keep the paragraph", async ({ page }) => {
  await known(page);
  await start(page, `${CHAPTER}?lang=pl#b8`);
  const px = () => page.locator("#b2").evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const top = () => page.locator("#b8").evaluate((el) => el.getBoundingClientRect().top);
  await expect.poll(top).toBeLessThan(120);
  const before = await px();
  await page.getByRole("button", { name: "Większe litery" }).click();
  expect(await px()).toBeCloseTo(before * 1.12, 1);
  expect(Math.abs(await top())).toBeLessThan(120);
  await page.getByRole("button", { name: "Mniejsze litery" }).click();
  await page.getByRole("button", { name: "Mniejsze litery" }).click();
  expect(await px()).toBeCloseTo(before * 0.92, 1);
  await page.getByRole("button", { name: "Mniejsze litery" }).click();
  await expect(page.getByRole("button", { name: "Mniejsze litery" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("the first visit is told about the bar once, and never again", async ({ page }) => {
  const hint = page.locator(".rd-hint");
  await start(page);
  await expect(hint).toContainText("Na dole są narzędzia");
  await expect(hint).toContainText("Książkę przewijasz w dół i w górę jak jedną długą stronę.");
  await expect(page.locator(".rd-switch button").first()).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".rd-switch button")).toHaveText(["Przewijanie", "Kartki"]);
  await hint.getByRole("button", { name: "Rozumiem" }).click();
  await expect(hint).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".rd[data-ready]")).toBeVisible();
  await expect(hint).toHaveCount(0);

  // whoever just reads on does not have to send it away
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(hint).toBeVisible();
  await page.mouse.wheel(0, 1600);
  await expect(hint).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("kj-reader-hint"))).toBe("1");
});

test("the search opens with the cursor in its field, and more tools have names", async ({
  page,
}) => {
  await known(page);
  await start(page);
  await page.getByRole("button", { name: "Znajdź słowo w książce" }).click();
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Więcej narzędzi" }).click();
  const more = page.getByRole("dialog", { name: "Więcej narzędzi" });
  await expect(more).toContainText(/Do końca książki: około .+ czytania/);
  await expect(more.getByRole("link", { name: /^EPUB/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Więcej narzędzi" })).toBeFocused();
});

test.describe("bookmarks", () => {
  const mark = (page: Page) => page.getByRole("button", { name: "Zakładka przy tym akapicie" });
  const kept = (page: Page) =>
    page.locator(".rd-b[data-kept]").evaluateAll((all) => all.map((b) => b.id));
  const saved = (page: Page) =>
    page.evaluate(() => JSON.parse(localStorage.getItem("kj-reader-notes-short") ?? "[]"));
  const list = async (page: Page) => {
    await page.getByRole("button", { name: "Więcej narzędzi" }).click();
    await page.getByRole("button", { name: /^Zakładki i notatki/ }).click();
    return page.getByRole("dialog", { name: "Zakładki i notatki" });
  };

  test("one tap keeps the paragraph on the screen, the next takes it away", async ({ page }) => {
    await known(page);
    await start(page, `${CHAPTER}?lang=pl#b6`);
    await expect(mark(page)).toHaveAttribute("aria-pressed", "false");
    await mark(page).click();
    await expect(mark(page)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".rd-notice")).toContainText("Zakładka jest przy tym akapicie.");
    const [id] = await kept(page);
    expect(id).toMatch(/^b\d+$/);
    await expect(page.locator(`#${id}`)).toBeInViewport();

    await page.reload();
    await expect(page.locator(`#${id}[data-kept]`)).toHaveCount(1);
    await expect(mark(page)).toHaveAttribute("aria-pressed", "true");
    await mark(page).click();
    await expect(mark(page)).toHaveAttribute("aria-pressed", "false");
    expect(await saved(page)).toEqual([]);
    await page.locator(".rd-notice").getByRole("button", { name: "Cofnij" }).click();
    await expect.poll(() => kept(page)).toEqual([id]);
  });

  test("several in a chapter stand in the list with their words and date, and lead back", async ({
    page,
  }) => {
    await known(page);
    await start(page, `${CHAPTER}?lang=pl#b3`);
    await mark(page).click();
    await page.locator("#b16").evaluate((el) => {
      el.scrollIntoView({ block: "start", behavior: "instant" });
    });
    await expect(mark(page)).toHaveAttribute("aria-pressed", "false");
    await mark(page).click();
    await page.goto("/ksiazki/short/activation-sessions?lang=pl");
    await expect(page.locator(".rd[data-ready]")).toBeVisible();
    await mark(page).click();

    const sheet = await list(page);
    await expect(sheet.locator("h3").first()).toHaveText("Rozdział 2. What Is Spirituality?");
    const rows = sheet.locator(".rd-note-entry");
    await expect(rows).toHaveCount(3);
    await expect(rows.first().locator("small")).toHaveText(/^\d+ \p{L}+ 20\d\d$/u);
    const second = (await saved(page))[1];
    expect(second.words.length).toBeGreaterThan(10);
    await expect(rows.nth(1)).toContainText(second.words);

    // removed in the list, and brought back there
    await rows.nth(1).getByRole("button", { name: "Usuń" }).click();
    await expect(rows).toHaveCount(2);
    await sheet.getByRole("button", { name: "Cofnij" }).click();
    await expect(rows).toHaveCount(3);

    await rows.nth(1).getByRole("link").click();
    await expect(sheet).toBeHidden();
    await expect(page).toHaveURL(
      ({ pathname, hash }) => pathname === CHAPTER && hash === `#b${second.block}`,
    );
    await expect(page.locator(`#b${second.block}[data-kept]`)).toBeInViewport();
  });

  test("is found again when the text has changed since", async ({ page }) => {
    await known(page);
    await start(page, `${CHAPTER}?lang=pl#b9`);
    await mark(page).click();
    const [id] = await kept(page);
    // as if two paragraphs before it were new in today's text
    await page.evaluate(() => {
      const all = JSON.parse(localStorage.getItem("kj-reader-notes-short")!);
      all[0].block -= 2;
      localStorage.setItem("kj-reader-notes-short", JSON.stringify(all));
    });
    await page.reload();
    await expect.poll(() => kept(page)).toEqual([id]);
  });

  test("goes to another device in a file, with nothing lost there", async ({ page }) => {
    await known(page);
    await start(page, `${CHAPTER}?lang=pl#b6`);
    await mark(page).click();
    let sheet = await list(page);
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      sheet.getByRole("button", { name: "Zapisz do pliku" }).click(),
    ]);
    expect(file.suggestedFilename()).toMatch(/^ksiazki-kamiljan-\d{4}-\d\d-\d\d\.json$/);
    const path = await file.path();

    // the other device: it has a bookmark of its own
    await page.evaluate(() => localStorage.clear());
    await page.goto("/ksiazki/short/activation-sessions?lang=pl");
    await expect(page.locator(".rd[data-ready]")).toBeVisible();
    await mark(page).click();
    sheet = await list(page);
    await expect(sheet).toContainText("wróci też to, co usunięto po zapisaniu pliku");
    await sheet.locator('input[type="file"]').setInputFiles(path);
    await expect(sheet.locator(".rd-notice")).toContainText("Nowych pozycji: 1.");
    await expect(sheet.locator(".rd-note-entry")).toHaveCount(2);
    await sheet.locator('input[type="file"]').setInputFiles(path);
    await expect(sheet.locator(".rd-notice")).toContainText("już tu było");
    await sheet
      .locator('input[type="file"]')
      .setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") });
    await expect(sheet.locator(".rd-notice")).toContainText("To nie jest plik z tej strony");
    await expect(sheet.locator(".rd-note-entry")).toHaveCount(2);
  });
});

test.describe("auto-scroll", () => {
  const begin = (page: Page) =>
    page.getByRole("button", { name: "Przewijaj tekst automatycznie" }).click();
  const strip = (page: Page) => page.getByRole("group", { name: "Przewijanie samo" });
  const y = readDown;
  /** Pixels in the next `ms` milliseconds. */
  const passed = async (page: Page, ms: number) => {
    const from = await y(page);
    await page.waitForTimeout(ms);
    return (await y(page)) - from;
  };

  test("moves the text at a pace of reading, remembers it, and stops at a touch or a key", async ({
    page,
  }) => {
    await known(page);
    await start(page, `${CHAPTER}?lang=pl#b4`);
    expect(await passed(page, 500)).toBe(0); // nothing moves until somebody asks
    await begin(page);
    await expect(strip(page)).toContainText("150 słów na minutę");
    await page.waitForTimeout(600);
    const slow = await passed(page, 2000);
    expect(slow).toBeGreaterThan(5);
    expect(slow).toBeLessThan(200);
    for (let i = 0; i < 3; i++) await strip(page).getByRole("button", { name: "Szybciej" }).click();
    await expect(strip(page)).toContainText("300 słów na minutę");
    await page.waitForTimeout(1500);
    expect(await passed(page, 2000)).toBeGreaterThan(slow * 1.3);

    await page.touchscreen.tap(200, 300);
    await expect(strip(page)).toHaveCount(0);
    expect(await passed(page, 600)).toBeLessThan(3);

    await begin(page);
    await expect(strip(page)).toContainText("300 słów na minutę");
    await page.keyboard.press("ArrowDown");
    await expect(strip(page)).toHaveCount(0);
  });

  test("the touch that stops it leaves the bars, also on a phone that is late with everything", async ({
    page,
  }) => {
    await known(page);
    await start(page, `${CHAPTER}?lang=pl#b4`);
    await begin(page);
    const from = await y(page);
    for (let i = 0; i < 3; i++) await strip(page).getByRole("button", { name: "Szybciej" }).click();
    await expect.poll(() => y(page)).toBeGreaterThan(from + 60);
    // the last scroll comes after the touch, and the click of the same tap much later
    await page.evaluate(async () => {
      const words = document.querySelector("[data-here] .rd-b")!;
      words.dispatchEvent(new Event("touchstart", { bubbles: true }));
      window.scrollBy({ top: 2, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 1200));
      words.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    });
    await expect(strip(page)).toHaveCount(0);
    await page.waitForTimeout(300);
    await expect(page.locator(".rd")).toHaveAttribute("data-bars", "on");
    await expect(page.getByRole("button", { name: "Przewijaj tekst automatycznie" })).toBeVisible();
    // the next tap is a tap again
    await page.touchscreen.tap(200, 300);
    await expect(page.locator(".rd")).toHaveAttribute("data-bars", "off");
  });

  test("goes on into the next chapter, also with reduced motion", async ({ page }) => {
    test.slow();
    await known(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("kj-reader-pace", "4"));
    await start(page);
    const last = page.locator("[data-here] .rd-b").last();
    await last.evaluate((el) => el.scrollIntoView({ block: "end", behavior: "instant" }));
    await page.mouse.wheel(0, -30); // the bar comes back
    await begin(page);
    await expect(page).toHaveURL(/what-is-consciousness/, { timeout: 60_000 });
    await expect(strip(page)).toBeVisible();
    await strip(page).getByRole("button", { name: "Zatrzymaj" }).click();
    await expect(strip(page)).toHaveCount(0);
  });

  test("keeps the screen on while it runs, and needs no browser that can", async ({ page }) => {
    await known(page);
    await page.addInitScript(() => {
      const log: string[] = [];
      Object.assign(window, { wakeLog: log });
      Object.defineProperty(navigator, "wakeLock", {
        value: {
          request: async () => {
            log.push("on");
            return { release: async () => void log.push("off") };
          },
        },
      });
    });
    await start(page);
    const log = () => page.evaluate(() => (window as unknown as { wakeLog: string[] }).wakeLog);
    await begin(page);
    await expect.poll(log).toEqual(["on"]);
    await strip(page).getByRole("button", { name: "Zatrzymaj" }).click();
    await expect.poll(log).toEqual(["on", "off"]);
  });
});

test.describe("marked words and notes", () => {
  /** Selects words of a paragraph as a finger or a mouse would leave them. */
  const select = (page: Page, block: number, from: number, to: number) =>
    page.evaluate(
      ([n, a, b]) => {
        const walk = document.createTreeWalker(document.getElementById(`b${n}`)!, 4);
        const text = walk.nextNode()!;
        const range = document.createRange();
        range.setStart(text, a);
        range.setEnd(text, b);
        const selection = getSelection()!;
        selection.removeAllRanges();
        selection.addRange(range);
        return selection.toString();
      },
      [block, from, to],
    );
  const painted = (page: Page, colour: string) =>
    page.evaluate((c) => [...(CSS.highlights.get(`rd-${c}`) ?? [])].map((r) => String(r)), colour);
  const menu = (page: Page) => page.getByRole("group", { name: "Zaznaczony tekst" });

  test("three colours, a note, a list and a copy; a tap on marked words opens them again", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await known(page);
    await start(page, `${CHAPTER}?lang=pl#b2`);
    const words = (await select(page, 2, 4, 30)).trim();
    await menu(page).getByRole("button", { name: "Zaznacz na turkusowo" }).click();
    await expect.poll(() => painted(page, "teal")).toEqual([words]);
    await expect(menu(page)).toHaveCount(0);

    await page.reload();
    await expect.poll(() => painted(page, "teal")).toEqual([words]);

    // a tap on the words: another colour, a note
    const spot = await page.evaluate(() => {
      const [range] = CSS.highlights.get("rd-teal")!;
      const r = (range as Range).getClientRects()[0];
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    await page.mouse.click(spot.x, spot.y);
    await menu(page).getByRole("button", { name: "Notatka" }).click();
    await page.getByLabel("Twoja notatka do tych słów").fill("Zapytać o to Olę.");
    await page.getByRole("button", { name: "Zapisz" }).click();
    await page.mouse.click(spot.x, spot.y);
    await expect(menu(page)).toContainText("Zapytać o to Olę.");
    await menu(page).getByRole("button", { name: "Zaznacz na różowo" }).click();
    await expect.poll(() => painted(page, "rose")).toEqual([words]);
    expect(await painted(page, "teal")).toEqual([]);

    await page.mouse.wheel(0, -50);
    await page.getByRole("button", { name: "Więcej narzędzi" }).click();
    await page.getByRole("button", { name: /^Zakładki i notatki/ }).click();
    const sheet = page.getByRole("dialog", { name: "Zakładki i notatki" });
    await expect(sheet.locator(".rd-note-entry")).toHaveCount(1);
    await expect(sheet.locator(".rd-note-entry")).toContainText("Zapytać o to Olę.");
    await sheet.getByRole("button", { name: "Kopiuj wszystko jako tekst" }).click();
    await expect(sheet.locator(".rd-notice")).toContainText("Skopiowane.");
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain(`“${words}”`);
    expect(text).toContain("Notatka: Zapytać o to Olę.");
    expect(text).toContain("Rozdział 2. What Is Spirituality?");
  });

  test("goes from the last lines of a chapter over its end, and can be undone", async ({
    page,
  }) => {
    await known(page);
    await start(page, `${CHAPTER}?lang=pl#b4`);
    await page.evaluate(() => {
      const range = document.createRange();
      range.setStart(document.getElementById("b4")!.querySelector("p, li, span")!, 0);
      range.setEnd(document.getElementById("b6")!, 1);
      getSelection()!.removeAllRanges();
      getSelection()!.addRange(range);
    });
    await menu(page).getByRole("button", { name: "Zaznacz na złoto" }).click();
    await expect.poll(async () => (await painted(page, "gold")).length).toBe(1);
    const spot = await page.evaluate(() => {
      const r = ([...CSS.highlights.get("rd-gold")!][0] as Range).getClientRects()[0];
      return { x: r.left + 8, y: r.top + r.height / 2 };
    });
    await page.mouse.click(spot.x, spot.y);
    await menu(page).getByRole("button", { name: "Usuń" }).click();
    await expect.poll(() => painted(page, "gold")).toEqual([]);
    await page.locator(".rd-notice").getByRole("button", { name: "Cofnij" }).click();
    await expect.poll(async () => (await painted(page, "gold")).length).toBe(1);
  });
});

test.describe("reading aloud", () => {
  /** A device with these voices, which "speaks" a sentence in 150 ms and writes it down. Like an iPhone it
   *  drops every word until something was said inside a tap. */
  const voices = (page: Page, all: { lang: string; localService: boolean }[]) =>
    page.addInitScript((list) => {
      const said: { text: string; rate: number }[] = [];
      let timer = 0;
      let allowed = false;
      class Utterance {
        rate = 1;
        voice = null;
        lang = "";
        onend: (() => void) | null = null;
        onerror = null;
        constructor(public text: string) {}
      }
      Object.assign(window, { said, SpeechSynthesisUtterance: Utterance });
      Object.defineProperty(window, "speechSynthesis", {
        value: {
          getVoices: () => list.map((v, i) => ({ ...v, name: `v${i}`, default: false })),
          speak(u: Utterance) {
            allowed ||= window.event?.type === "click";
            if (!allowed || !u.text) return;
            said.push({ text: u.text, rate: u.rate });
            timer = window.setTimeout(() => u.onend?.(), 150);
          },
          cancel: () => clearTimeout(timer),
          addEventListener() {},
          removeEventListener() {},
        },
      });
    }, all);
  const said = (page: Page) =>
    page.evaluate(() => (window as unknown as { said: { text: string; rate: number }[] }).said);
  const more = (page: Page) => page.getByRole("button", { name: "Więcej narzędzi" }).click();
  const spoken = (page: Page) =>
    page.evaluate(() => String([...(CSS.highlights.get("rd-spoken") ?? [])][0] ?? ""));

  test("reads sentence by sentence from the paragraph on the screen, marks it, pauses", async ({
    page,
  }) => {
    await known(page);
    await voices(page, [{ lang: "en-GB", localService: true }]);
    await start(page, `${CHAPTER}?lang=pl#b5`);
    await more(page);
    await page.getByRole("button", { name: "Czytaj na głos od tego miejsca" }).click();
    const strip = page.getByRole("group", { name: "Czytanie na głos" });
    await expect.poll(async () => (await said(page)).length).toBeGreaterThan(3);
    expect(await page.locator("#b5").textContent()).toContain((await said(page))[0].text);
    expect((await spoken(page)).length).toBeGreaterThan(3);

    await strip.getByRole("button", { name: "Pauza" }).click();
    const last = (await said(page)).at(-1)!;
    await page.waitForTimeout(500);
    expect((await said(page)).at(-1)).toEqual(last);
    await strip.getByRole("button", { name: "Czytaj dalej" }).click();
    await expect
      .poll(async () => (await said(page)).filter((s) => s.text === last.text).length)
      .toBe(2);
    await strip.getByRole("button", { name: "Tempo 1×" }).click();
    await expect.poll(async () => (await said(page)).at(-1)!.rate).toBe(1.2);
    await strip.getByRole("button", { name: "Zakończ" }).click();
    await expect(strip).toHaveCount(0);
    expect(await spoken(page)).toBe("");
    // the focus goes back to where the reading was asked for
    await expect(page.getByRole("button", { name: "Więcej narzędzi" })).toBeFocused();
  });

  test("goes on into the next chapter, with its title, also in the middle of the whole book", async ({
    page,
  }) => {
    test.slow();
    await known(page);
    await voices(page, [{ lang: "en-US", localService: true }]);
    await start(page);
    await expect(page.locator(".rd-chapter")).toHaveCount(22, { timeout: 30_000 });
    await page
      .locator("[data-here] .rd-b")
      .last()
      .evaluate((el) => {
        el.scrollIntoView({ behavior: "instant" });
      });
    await page.mouse.wheel(0, -30);
    await more(page);
    await page.getByRole("button", { name: "Czytaj na głos od tego miejsca" }).click();
    await expect
      .poll(async () => (await said(page)).map((s) => s.text), { timeout: 20_000 })
      .toContain("What Is Consciousness?");
    await expect(page).toHaveURL(/what-is-consciousness/);
    // what is being read stands in the window
    const seen = () =>
      page.evaluate(() => {
        const range = [...(CSS.highlights.get("rd-spoken") ?? [])][0] as Range | undefined;
        const r = range?.getBoundingClientRect();
        return !!r && r.top > 0 && r.top < innerHeight;
      });
    await expect.poll(seen).toBe(true);
  });

  test("is not offered without an English voice of the device itself", async ({ page }) => {
    await known(page);
    await voices(page, [
      { lang: "pl-PL", localService: true },
      { lang: "en-US", localService: false },
    ]);
    await start(page);
    await more(page);
    await expect(page.getByRole("button", { name: "Pełny ekran" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Czytaj na głos od tego miejsca" })).toHaveCount(
      0,
    );
  });
});
