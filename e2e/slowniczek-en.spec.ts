// /slowniczek in English: only for a reader who picked it (?lang=en, a saved choice, the switch).
// The server sends Polish, the English entries arrive as a separate file and the page switches
// texts and entries together. Nothing Polish may be left
// except what is marked lang="pl" (the Polish headword, names of Polish sources).
import type { Page } from "@playwright/test";
import { test, expect, newBoundedContext } from "./fixtures";

const POLISH_LETTER = /[ąćęłńóśźż]/i;

/** Text of the dictionary page without the parts marked as Polish. */
async function englishText(page: Page): Promise<string> {
  return page.locator("main.slw-page").evaluate((main) => {
    const copy = main.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('[lang="pl"]').forEach((el) => el.remove());
    return copy.textContent ?? "";
  });
}

async function openEnglish(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("main.slw-page")).toHaveAttribute("lang", "en");
}

test("the index is in English: title, word of the day, sections, levels, form", async ({
  page,
}) => {
  await openEnglish(page, "/slowniczek?lang=en");
  await expect(page.getByRole("heading", { level: 1, name: "The EJ AJ Dictionary" })).toBeVisible();
  await expect(page.getByText("Word of the day")).toBeVisible();
  await expect(page.locator(".slw-tile")).toHaveCount(7);
  await expect(page.locator(".slw-tile-name")).toHaveText([
    "Talking to AI",
    "Building with AI",
    "Project and team",
    "Launch and upkeep",
    "Architecture",
    "Security",
    "Technologies",
  ]);
  await expect(page.getByRole("heading", { name: "Help build the dictionary" })).toBeVisible();
  // no e-mail and no consent in English: the server keeps one consent text, the Polish one
  await expect(page.locator("#slw-email")).toHaveCount(0);
  await expect(page.locator("#slw-consent")).toHaveCount(0);
  await expect(page.getByText(/The English form takes no e-mail address for now/)).toBeVisible();
  expect(await englishText(page)).not.toMatch(POLISH_LETTER);
});

test("search and a section list work on the English words", async ({ page }) => {
  await openEnglish(page, "/slowniczek?lang=en");
  await page.getByLabel("Search for a word").fill("hallucination");
  await expect(page.getByRole("heading", { level: 3, name: "Search results" })).toBeVisible();
  const first = page.locator(".slw-item").first();
  await expect(first.locator(".slw-item-head")).toHaveText("hallucination");
  await expect(first.locator(".slw-item-meta")).toContainText("noun · Talking to AI");
  await page.getByLabel("Search for a word").fill("");
  await page.locator(".slw-tile", { hasText: "Security" }).click();
  await expect(page.getByRole("heading", { level: 3, name: "Security" })).toBeVisible();
  await expect(page.locator(".slw-item").first()).toBeVisible();
  expect(await englishText(page)).not.toMatch(POLISH_LETTER);
});

test("an entry is in English, with the Polish headword marked as Polish", async ({ page }) => {
  await openEnglish(page, "/slowniczek/halucynacja?lang=en");
  await expect(page.getByRole("heading", { level: 1, name: "hallucination" })).toBeVisible();
  const original = page.locator('.slw-meta [lang="pl"]');
  await expect(original).toHaveText("halucynacja");
  await expect(page.locator(".slw-meta")).toContainText("Polish: halucynacja");
  await expect(page.locator(".slw-meta")).toContainText("Talking to AI");
  await expect(page.getByRole("heading", { name: "Why it is worth knowing" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Why it matters when you work with AI" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Report a mistake in this entry" })).toBeVisible();
  expect(await englishText(page)).not.toMatch(POLISH_LETTER);
});

test("an English browser keeps the Polish dictionary and gets an offer; one click picks English for good", async ({
  browser,
}) => {
  // a search engine's browser reports English too: the Polish pages must not switch on their own
  const context = await newBoundedContext(browser, { locale: "en-US" });
  const page = await context.newPage();
  await page.goto("/slowniczek/rag");
  const offer = page.getByRole("status").filter({ hasText: "This dictionary is also in English." });
  await expect(offer).toBeVisible();
  await expect(offer).toHaveAttribute("lang", "en");
  await expect(page.locator("main.slw-page")).toHaveAttribute("lang", "pl");
  await expect(page.getByRole("heading", { name: "Po co to znać" })).toBeVisible();
  await offer.getByRole("button", { name: "Read it in English" }).click();
  await expect(page.locator("main.slw-page")).toHaveAttribute("lang", "en");
  await expect(offer).toHaveCount(0);
  // the choice is saved: another entry opens in English without ?lang=
  await page.goto("/slowniczek/halucynacja");
  await expect(page.getByRole("heading", { level: 1, name: "hallucination" })).toBeVisible();
  await context.close();
});

test("a Polish browser sees no offer", async ({ browser }) => {
  const context = await newBoundedContext(browser, { locale: "pl-PL" });
  const page = await context.newPage();
  await page.goto("/slowniczek/rag");
  await expect(page.getByRole("heading", { name: "Po co to znać" })).toBeVisible();
  await expect(page.locator(".slw-noen")).toHaveCount(0);
  await context.close();
});

test("Polish comes back with ?lang=pl; an own definition names the dictionary in English", async ({
  page,
}) => {
  await openEnglish(page, "/slowniczek/rag?lang=en");
  await expect(page.locator(".slw-foot")).toContainText("The EJ AJ Dictionary, own definition");
  await page.goto("/slowniczek/rag?lang=pl");
  await expect(page.locator("main.slw-page")).toHaveAttribute("lang", "pl");
  await expect(page.getByRole("heading", { name: "Po co to znać" })).toBeVisible();
  await expect(page.locator(".slw-meta")).toContainText("ang. Retrieval-Augmented Generation");
});

test("the word map is in English and names the picked entry in English", async ({ page }) => {
  await openEnglish(page, "/slowniczek/mapa?lang=en&haslo=halucynacja");
  await expect(page.getByRole("heading", { level: 1, name: "Word map" })).toBeVisible();
  await expect(page.locator(".slw-map-card")).toContainText("hallucination");
  await expect(page.locator(".slw-map-card")).toContainText("Talking to AI");
  await expect(page.getByRole("link", { name: "Open the entry" })).toBeVisible();
  expect(await englishText(page)).not.toMatch(POLISH_LETTER);
});

test("when the English entries do not arrive the page stays Polish and offers to try again", async ({
  page,
}) => {
  // a missing file under /assets/ makes the page reload itself (lib/assetReload.ts); start with
  // those tries used up, so the note that stays afterwards is what this test sees
  await page.addInitScript(() => sessionStorage.setItem("asset-reload", `4:${Date.now()}`));
  let block = true;
  await page.route(/enEntries/, (route) => (block ? route.abort() : route.continue()));
  await page.goto("/slowniczek/rag?lang=en");
  const note = page.getByRole("status").filter({ hasText: "English version could not be loaded" });
  await expect(note).toBeVisible();
  await expect(note).toHaveAttribute("lang", "en");
  await expect(page.locator("main.slw-page")).toHaveAttribute("lang", "pl");
  block = false;
  await note.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator("main.slw-page")).toHaveAttribute("lang", "en");
  await expect(note).toHaveCount(0);
});
