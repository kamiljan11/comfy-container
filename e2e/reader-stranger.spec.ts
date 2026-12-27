// What a stranger, sent by a friend, stumbled over on 25.12.2026 after reading both books on a phone and a
// laptop: the author's questions in grey, a book that ended in small print, lists set by two rules, a
// drawing below the first screen, a short name nobody explained, the footer of another business.
import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const PHONE = { width: 390, height: 844 };
const FORMAL = "/ksiazki/short/develop-formal-spiritual-practice";

test.use({ viewport: PHONE, hasTouch: true, locale: "pl-PL" });

const colour = (el: Locator) => el.evaluate((e) => getComputedStyle(e).color);
const box = async (el: Locator) => (await el.boundingBox())!;
const openContents = async (page: Page) => {
  await page.locator(".rd-tool-contents").click();
  return page.getByRole("dialog", { name: "Spis treści" });
};

test("the author's text is never grey; only the line of the edition is", async ({ page }) => {
  await page.goto("/ksiazki/full/practice-micro-awareness");
  const ink = await colour(page.locator("#b2 p"));
  const question = page.locator("#text span", { hasText: "“What thoughts are here right now?”" });
  await expect(question).toHaveCount(1);
  expect(await colour(question)).toBe(ink);
  expect(await colour(page.locator("#text span", { hasText: "After completing a week" }))).toBe(
    ink,
  );
  await expect(page.locator("#text .rd-note")).toHaveCount(0);

  await page.goto("/ksiazki/full/develop-conscious-healthy-lifestyle");
  for (const meal of ["Option 2: occasional salmon", "Option 2: steamed broccoli"])
    expect(await colour(page.locator("#text span", { hasText: meal }))).toBe(ink);
  const ours = page.locator("#text .rd-note");
  await expect(ours).toHaveText([
    "Please read the note below this list first.",
    "Please read the note below this list first.",
  ]);
  expect(await colour(ours.first())).not.toBe(ink);
});

for (const [lang, name, mark, title, steps] of [
  ["pl", "Ćwiczenia, źródła, o wydaniu", "Koniec książki", "Co dalej?", "Pełny przewodnik"],
  ["en", "Exercises, sources, about this edition", "End of the book", "What next?", "The complete"],
] as const) {
  test(`the last page closes the book and offers quiet next steps (${lang})`, async ({ page }) => {
    await page.goto(`/ksiazki/short/the-guidebook-s-faq?lang=${lang}`);
    const next = page.locator(".rd-way-next");
    await expect(next).toHaveAccessibleName(/koniec książki|end of the book/);
    await next.click();
    await expect(page).toHaveURL(/\/ksiazki\/short\/after/);
    await expect(page.locator("[data-here] h1")).toHaveText(name);
    await expect(page.locator("[data-here] .rd-num")).toHaveText(mark);

    // on the first screen: the panel of the frame, in the reader's language
    const panel = page.getByRole("region", { name: title });
    await expect(panel.getByRole("heading", { level: 2 })).toBeInViewport();
    await expect(panel.locator("> ul > li")).toHaveCount(4);
    await expect(panel.getByRole("link", { name: new RegExp(`^${steps}`) })).toHaveAttribute(
      "href",
      "/ksiazki/full",
    );
    await expect(panel.locator("a[download]")).toHaveCount(2);
    await expect(panel.locator('a[href="/ksiazki"]')).toContainText("kamiljan.com/ksiazki");
    // nothing is sold
    await expect(panel).not.toContainText(/hello@|kup|cena|rabat|buy|price|discount|consult/i);

    // what one can do comes before the small print, the small print before credits and imprint
    const tops = await Promise.all(
      [".rd-end", "#exercises", "#b1", "#credits", "#edition"].map(
        async (s) => (await box(page.locator(s))).y,
      ),
    );
    expect(tops).toEqual([...tops].sort((a, b) => a - b));

    // the step "exercises" goes there, and the focus with it
    await panel.locator('a[href$="#exercises"]').click();
    await expect(page.locator("#exercises")).toBeInViewport();
  });
}

test("the disclaimer reads sentence by sentence, and the title page finds it", async ({ page }) => {
  await page.goto("/ksiazki/full?lang=pl");
  await page.getByRole("link", { name: "Zastrzeżenie (po angielsku)" }).click();
  await expect(page).toHaveURL(/\/ksiazki\/full\/after(\?lang=pl)?#b1$/);
  const head = page.getByRole("heading", { level: 2, name: "DISCLAIMER." });
  await expect(head).toBeInViewport();
  const lengths = await page
    .locator("#text p")
    .evaluateAll((all) => all.map((p) => p.textContent?.length ?? 0));
  expect(lengths.length).toBeGreaterThan(8);
  expect(Math.max(...lengths)).toBeLessThan(330);
  // the same ink as the book, not the grey of the imprint
  await page.goto("/ksiazki/full/preface");
  const ink = await colour(page.locator("#text p").first());
  await page.goto("/ksiazki/full/after");
  expect(await colour(page.locator("#text p").first())).toBe(ink);
});

test("the contents name the last page by what is there, and the short index has chapter 15", async ({
  page,
}) => {
  await page.goto("/ksiazki/short?lang=pl");
  const entry = page.getByRole("link", { name: /^Ćwiczenia, źródła, o wydaniu/ });
  await expect(entry).toHaveCount(1);
  await expect(page.locator(".rd-toc-in").last().locator("a")).toHaveText([
    "Exercises",
    "Disclaimer",
    "Picture credits",
    "About this edition",
  ]);
  await entry.click();
  const list = page.locator("#exercises");
  await expect(list.getByRole("heading", { name: "Practise Micro-Awareness" })).toBeVisible();
  await expect(list.getByRole("link", { name: /^The “Holy 5”/ })).toContainText("Questions");
  await list.getByRole("link", { name: "A Weekly Practice Flow" }).click();
  await expect(page).toHaveURL(/\/ksiazki\/short\/practice-micro-awareness(\?lang=pl)?#b18$/);
  await expect(page.locator(":focus")).toContainText("A Weekly Practice Flow");
});

test("in a list every name stands on its own line", async ({ page }) => {
  for (const path of [
    FORMAL,
    "/ksiazki/short/develop-conscious-healthy-lifestyle",
    "/ksiazki/short/practice-micro-awareness",
    "/ksiazki/full/practice-micro-awareness",
  ]) {
    await page.goto(path);
    const runOn = await page
      .locator("#text li:has(> .rd-head):has(> .rd-text)")
      .evaluateAll((all) =>
        all
          .filter((li) => {
            const head = li.querySelector(".rd-head")!.getBoundingClientRect();
            const text = li.querySelector(".rd-text")!.getClientRects()[0];
            return text.top < head.bottom - 2;
          })
          .map((li) => li.textContent?.slice(0, 40)),
      );
    expect(runOn, path).toEqual([]);
    expect(await page.locator("#text li:has(> .rd-head):has(> .rd-text)").count()).toBeGreaterThan(
      5,
    );
  }
});

test("heads look like heads and a sentence like a sentence", async ({ page }) => {
  await page.goto(FORMAL);
  const look = (el: Locator) =>
    el.evaluate((e) => {
      const s = getComputedStyle(e);
      return { size: parseFloat(s.fontSize), colour: s.color, face: s.fontFamily, tag: e.tagName };
    });
  const here = page.locator("[data-here]");
  const body = await look(page.locator("#b2 p"));
  const sentence = await look(
    here.getByText("A well-rounded spiritual practice may combine any of the elements:"),
  );
  expect(sentence).toEqual({ ...body, tag: "P" });
  // the heads of one level: the author's small heading and the name of a list
  const small = await look(here.getByRole("heading", { name: "Key Elements of Formal Practice:" }));
  const named = await look(here.getByRole("heading", { name: "Morning and Evening:" }));
  expect({ ...named, tag: "" }).toEqual({ ...small, tag: "" });
  expect(small.size).toBeGreaterThan(body.size);
  // gold stays for what stands apart
  const apart = await look(here.getByRole("heading", { name: "Reflection:" }));
  expect(apart.colour).not.toBe(small.colour);
});

test("“DMT” in the morning practice leads to its session, and no word is changed", async ({
  page,
}) => {
  await page.goto(FORMAL);
  const step = page.locator("#b10 li").nth(3);
  await expect(step).toContainText("by doing two rounds of DMT breathing, or simply observing");
  const link = step.getByRole("link", { name: "DMT", exact: true });
  await link.click();
  await expect(page).toHaveURL(/\/ksiazki\/short\/activation-sessions#b3$/);
  const session = page.locator("#b3");
  await expect(session).toBeInViewport();
  await expect(session.getByRole("heading").first()).toHaveText(
    "Dynamic Meditation Technique (DMT)",
  );
});

test.describe("on a laptop", () => {
  test.use({ viewport: { width: 1440, height: 900 }, hasTouch: false });

  for (const path of [FORMAL, "/ksiazki/short/what-is-the-essence-of-suffering"]) {
    test(`the drawing stands whole on the first screen, beside the title: ${path}`, async ({
      page,
    }) => {
      await page.goto(path);
      const plate = await box(page.locator("[data-here] .rd-plate"));
      const title = await box(page.locator("[data-here] h1"));
      const bar = await box(page.locator(".rd-bar"));
      expect(plate.y).toBeGreaterThanOrEqual(0);
      expect(plate.y + plate.height).toBeLessThanOrEqual(bar.y);
      // beside the title: they overlap in height, and the drawing is to its left
      expect(plate.y).toBeLessThan(title.y + title.height);
      expect(plate.y + plate.height).toBeGreaterThan(title.y);
      expect(plate.x + plate.width).toBeLessThanOrEqual(title.x);
    });
  }
});

test("the page of the books ends quietly, the other pages keep the site's footer", async ({
  page,
}) => {
  await page.goto("/ksiazki?lang=pl");
  const footer = page.locator("footer.sf");
  await expect(footer).toHaveCount(1);
  await expect(footer).toContainText("Kamil Jan Włodarczyk");
  await expect(footer.locator("a")).toHaveText(["hello@kamiljan.com", "Polityka prywatności"]);
  await expect(footer.locator("nav, .btn-primary, img")).toHaveCount(0);
  expect((await box(footer)).height).toBeLessThan(200);
  for (const link of await footer.locator("a").all())
    expect((await box(link)).height).toBeGreaterThanOrEqual(44);
  // below "who wrote it" nothing else follows
  const author = await box(page.locator(".shelf-author"));
  expect((await box(footer)).y).toBeGreaterThan(author.y + author.height);

  await page.goto("/o-mnie?lang=pl");
  await expect(page.locator('footer.sf a[href="/uslugi/integracje"]')).toHaveCount(1);
});

test("the size sheet says the size the text really has", async ({ page }) => {
  const largest = async () => {
    await page.goto("/ksiazki/short/what-is-spirituality?lang=en");
    const normal = await page
      .locator("#b2")
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    await page.getByRole("button", { name: "Text and colours" }).click();
    const larger = page.getByRole("button", { name: "Larger text" });
    for (let i = 0; i < 5; i++) await larger.click();
    await expect(larger).toHaveAttribute("aria-disabled", "true");
    const now = await page
      .locator("#b2")
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    return { real: Math.round((now / normal) * 100), said: page.locator(".rd-size output") };
  };
  const wide = await largest();
  expect(wide.real).toBe(200);
  await expect(wide.said).toHaveText("200%, the largest");

  // a small phone holds the largest letters back, so that a long word still fits
  await page.evaluate(() => localStorage.clear());
  await page.setViewportSize({ width: 320, height: 640 });
  const narrow = await largest();
  expect(narrow.real).toBeLessThan(195);
  await expect(narrow.said).toHaveText(`${narrow.real}%, the largest`);
});

test("the search says why one letter finds nothing, and tells two equal hits apart", async ({
  page,
}) => {
  await page.goto(`${FORMAL}?lang=pl`);
  const sheet = await openContents(page);
  const field = sheet.getByRole("searchbox");
  await field.fill("b");
  await field.press("Enter");
  await expect(sheet.getByRole("status")).toHaveText("Wpisz co najmniej dwie litery.");
  await field.fill("breath");
  await expect(sheet.getByRole("status")).toHaveText("");
  await field.press("Enter");
  await expect(sheet.getByRole("status")).toContainText("Znalezione miejsca");
  const labels = await sheet
    .locator(".rd-hits a")
    .evaluateAll((all) =>
      all.map(
        (a) =>
          `${a.querySelector("b")?.textContent} | ${a.querySelector(":scope > span")?.textContent}`,
      ),
    );
  // no two rows say the same
  expect(new Set(labels).size, labels.join("\n")).toBe(labels.length);
  expect(labels.some((l) => l.includes("· na początku rozdziału"))).toBe(true);
});
