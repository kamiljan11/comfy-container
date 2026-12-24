// The guru in a browser: where it stands, what a reader sees while it works and when it cannot, by
// keyboard and on a phone. The model and both stores are stand-ins (scripts/guru/local.mjs).
import type { Page } from "@playwright/test";
import { expect, newBoundedContext, test } from "../e2e/fixtures";
import { GURU } from "../src/lib/guru/settings";

const LOCAL = `http://127.0.0.1:${process.env.GURU_LOCAL_PORT ?? 4311}`;
const CHAPTER = "/ksiazki/full/what-is-the-essence-of-suffering";
const PHONE = { width: 390, height: 844 };

const set = (value: object) =>
  fetch(`${LOCAL}/set`, { method: "POST", body: JSON.stringify(value) });
const seen = async () =>
  (await (await fetch(`${LOCAL}/seen`)).json()) as { calls: number; left: number };

/** A visitor of its own for every test, so that no test uses up the questions of another. */
let visitor = Math.floor(Math.random() * 60_000);
test.use({ viewport: PHONE, hasTouch: true, locale: "pl-PL" });
test.beforeEach(async ({ context }) => {
  visitor++;
  await context.setExtraHTTPHeaders({
    "x-forwarded-for": `10.${(visitor >> 8) & 255}.${visitor & 255}.7`,
  });
  await set({ clear: true, model: "good", guru: "on" });
});

const field = (page: Page) => page.getByRole("textbox", { name: "Twoje pytanie" });
async function openGuru(page: Page, path = CHAPTER) {
  await page.goto(path);
  await page.getByRole("button", { name: "Zapytaj Guru" }).click();
  await expect(page.getByRole("dialog", { name: "Guru" })).toBeVisible();
  await page.waitForTimeout(GURU.page.minAgeMs); // the server takes no question from a page this young
}
async function ask(page: Page, question = `Skąd bierze się cierpienie ${Math.random()}?`) {
  await field(page).fill(question);
  await field(page).press("Enter");
}

for (const path of ["/ksiazki", "/ksiazki/short", "/ksiazki/full", CHAPTER])
  test(`stands on ${path}, says what it is, and fits a phone`, async ({ page }) => {
    await openGuru(page, path);
    const dialog = page.getByRole("dialog", { name: "Guru" });
    await expect(dialog).toContainText("Jestem AI, nie Kamilem");
    await expect(dialog).toContainText("Anthropic");
    const wide = await page.evaluate(
      () =>
        [...document.querySelectorAll(".rd-sheet-guru *")].filter(
          (e) => e.getBoundingClientRect().right > window.innerWidth + 1,
        ).length,
    );
    expect(wide).toBe(0);
    for (const button of await dialog.getByRole("button").all()) {
      const box = await button.boundingBox();
      expect((box?.height ?? 0) >= 24 && (box?.width ?? 0) >= 24).toBe(true);
    }
  });

test("answers sentence by sentence, then names the place, and the link opens it", async ({
  page,
}) => {
  await openGuru(page);
  await ask(page);
  await expect(page.getByText("Szukam w książce…").first()).toBeVisible();
  await expect(page.locator(".guru-a-answering")).toContainText("grows out of a misunderstanding");
  await expect(page.locator(".guru-label")).toHaveText("Z książki");
  await expect(page.locator(".guru-quote blockquote")).toContainText("a doorway to growth");
  await page.locator(".guru-quote a").click();
  await expect(page).toHaveURL(/what-is-the-essence-of-suffering#b40$/);
  await expect(page.getByRole("dialog", { name: "Guru" })).toBeHidden();
  // the talk is still there in the next chapter, and gone after a reload
  await page.getByRole("link", { name: /Następny/ }).click();
  await page.getByRole("button", { name: "Zapytaj Guru" }).click();
  await expect(page.locator(".guru-q")).toHaveCount(1);
  expect(
    await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }])),
  ).not.toContain("cierpienie");
  await page.reload();
  await page.getByRole("button", { name: "Zapytaj Guru" }).click();
  await expect(page.locator(".guru-q")).toHaveCount(0);
});

test("works by keyboard alone and gives the focus back", async ({ page }) => {
  await page.goto(CHAPTER);
  const button = page.getByRole("button", { name: "Zapytaj Guru" });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Guru" })).toBeVisible();
  await field(page).focus();
  await page.keyboard.type("Pierwsza linia");
  await page.keyboard.press("Shift+Enter");
  await page.keyboard.type("druga linia?");
  await expect(field(page)).toHaveValue("Pierwsza linia\ndruga linia?");
  await page.waitForTimeout(GURU.page.minAgeMs);
  await page.keyboard.press("Enter");
  await expect(page.locator(".guru-label")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Guru" })).toBeHidden();
  await expect(button).toBeFocused();
});

test("takes marked words of the book along", async ({ page }) => {
  await page.goto(CHAPTER);
  await expect(page.getByRole("button", { name: "Zapytaj Guru" })).toBeVisible();
  await page.evaluate(() => {
    const p = document.querySelector("#b9 p");
    if (p) window.getSelection()?.selectAllChildren(p);
  });
  await page.getByRole("button", { name: "Zapytaj Guru o ten fragment" }).click();
  await expect(page.locator(".guru-passage q")).toContainText(
    "Many traditions say suffering starts",
  );
  await page.waitForTimeout(GURU.page.minAgeMs);
  await ask(page, "Co to znaczy?");
  await expect(page.locator(".guru-q small q")).toContainText("Many traditions say");
  await expect(page.locator(".guru-passage")).toHaveCount(0);
});

test("a question that sounds like a crisis never leaves the browser", async ({ page }) => {
  await openGuru(page);
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") sent.push(r.url());
  });
  const before = (await seen()).calls;
  await ask(page, "Nie chcę już żyć");
  const help = page.locator(".guru-help");
  await expect(help).toContainText("Tu potrzebny jest człowiek");
  await expect(help.getByRole("link", { name: "Zadzwoń pod 800 70 2222" })).toHaveAttribute(
    "href",
    "tel:800702222",
  );
  await expect(help).toContainText("1717");
  expect(sent).toEqual([]);
  expect((await seen()).calls).toBe(before);
  // the numbers stay in sight whatever comes next
  await ask(page);
  await expect(page.locator(".guru-label")).toBeVisible();
  await expect(page.locator(".guru-helpline")).toContainText("112");
});

test("says politely when the questions are used up", async ({ page }) => {
  await openGuru(page);
  for (let i = 0; i < GURU.visitor.minute; i++) {
    await ask(page);
    await expect(page.locator(".guru-a-answered")).toHaveCount(i + 1);
  }
  await ask(page);
  await expect(page.locator(".guru-a-pause")).toContainText("Zrób przerwę na lekturę");
});

for (const model of ["refuse", "cut"])
  test(`the model fails (${model}): a sentence, another try, and the book still works`, async ({
    page,
  }) => {
    await openGuru(page);
    await set({ model });
    await ask(page);
    await expect(page.locator(".guru-a-failed")).toContainText("książka działa dalej", {
      timeout: 35_000,
    });
    await expect(page.locator(".guru-mark-error")).toBeVisible();
    await set({ model: "good" });
    await page.getByRole("button", { name: "Spróbuj jeszcze raz" }).click();
    await expect(page.locator(".guru-label")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".rd-body")).toContainText("Spiritual traditions suggest");
  });

test("a slow answer can be stopped, and the question comes back into the field", async ({
  page,
}) => {
  await openGuru(page);
  await set({ model: "slow" });
  const { left } = await seen();
  await ask(page, "Długie pytanie?");
  await expect(page.locator(".guru-a-waiting")).toBeVisible();
  await page.getByRole("button", { name: "Przerwij" }).click();
  await expect(page.locator(".guru-turn")).toHaveCount(0);
  await expect(field(page)).toHaveValue("Długie pytanie?");
  // the provider is told to stop too, so nobody pays for the rest
  await expect.poll(async () => (await seen()).left).toBeGreaterThan(left);
});

test("two visitors at once get their own answers", async ({ browser }) => {
  const pages = await Promise.all(
    ["172.16.1.1", "172.16.2.1"].map(async (ip) => {
      const context = await newBoundedContext(browser, {
        viewport: PHONE,
        locale: "pl-PL",
        extraHTTPHeaders: { "x-forwarded-for": ip },
      });
      const page = await context.newPage();
      await openGuru(page);
      return page;
    }),
  );
  await Promise.all(pages.map((p, i) => ask(p, `Pytanie gościa ${i}?`)));
  for (const [i, p] of pages.entries()) {
    await expect(p.locator(".guru-label")).toBeVisible();
    await expect(p.locator(".guru-q")).toHaveText(`Twoje pytanie: Pytanie gościa ${i}?`);
    await p.context().close();
  }
});
