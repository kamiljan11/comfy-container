// The guru in a browser: where it stands, what a reader sees while it works and when it cannot, by
// keyboard and on a phone. The model and both stores are stand-ins (scripts/guru/local.mjs).
import type { Locator, Page } from "@playwright/test";
import { expect, newBoundedContext, test } from "../e2e/fixtures";
import { CONSENT_KEY, CONSENT_WORDS } from "../src/lib/guru/consent";
import { GURU } from "../src/lib/guru/settings";
import { VISITOR_KEY } from "../src/lib/guru/visitor";

const LOCAL = `http://127.0.0.1:${process.env.GURU_LOCAL_PORT ?? 4311}`;
const CHAPTER = "/ksiazki/full/what-is-the-essence-of-suffering";
const PHONE = { width: 390, height: 844 };

const set = (value: object) =>
  fetch(`${LOCAL}/set`, { method: "POST", body: JSON.stringify(value) });
const seen = async () =>
  (await (await fetch(`${LOCAL}/seen`)).json()) as {
    calls: number;
    left: number;
    passages: number;
  };

/** A visitor of its own for every test, so that no test uses up the questions of another. */
let visitor = Math.floor(Math.random() * 60_000);
test.use({ viewport: PHONE, hasTouch: true, locale: "pl-PL" });
test.beforeEach(async ({ context }) => {
  visitor++;
  await context.setExtraHTTPHeaders({
    "x-forwarded-for": `10.${(visitor >> 8) & 255}.${visitor & 255}.7`,
  });
  await set({ clear: true, model: "good", guru: "on", store: "up" });
});

const field = (page: Page) => page.getByRole("textbox", { name: "Twoje pytanie" });
/** A reader who agreed on an earlier visit. */
const agreedBefore = (page: Page) =>
  page.addInitScript(([key, words]) => localStorage.setItem(key, words), [
    CONSENT_KEY,
    CONSENT_WORDS,
  ] as const);
const toEnd = async (page: Page) => {
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(700);
};
async function openGuru(page: Page, path = CHAPTER, agreed = true) {
  if (agreed) await agreedBefore(page);
  await page.goto(path);
  const button = page.getByRole("button", { name: "Zapytaj Guru" });
  await expect(button).toBeVisible();
  await button.click();
  await expect(page.getByRole("dialog", { name: "Guru" })).toBeVisible();
  await page.waitForTimeout(GURU.page.minAgeMs); // the server takes no question from a page this young
}
async function ask(page: Page, question = `Skąd bierze się cierpienie ${Math.random()}?`) {
  await field(page).fill(question);
  await field(page).press("Enter");
}

/** Every button and link is 44 px high and wide: a finger is not a mouse. */
async function bigEnough(box: Locator) {
  const targets = box.locator("button:visible, a:visible");
  const sizes = await targets.evaluateAll((all) =>
    all.map((e) => {
      const { width, height } = e.getBoundingClientRect();
      return { text: e.textContent, small: height < 44 || width < 44 };
    }),
  );
  expect(sizes.length).toBeGreaterThan(0);
  expect(sizes.filter((s) => s.small)).toEqual([]);
}
/** The numbers can be seen and touched, whatever the window is doing. */
async function helpInSight(page: Page) {
  await expect(page.locator('.guru-helpline a[href="tel:112"]')).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".guru-helpline a")).toHaveCount(4);
}
const passageChip = (page: Page) => page.locator(".guru-passage q");
/** Marks a paragraph of the book and takes it along into the window. */
async function takePassage(page: Page) {
  await page.evaluate(() => {
    const p = document.querySelector("#b9 p");
    if (p) window.getSelection()?.selectAllChildren(p);
  });
  await page.getByRole("button", { name: "Zapytaj Guru o ten fragment" }).click();
  await expect(passageChip(page)).toContainText("Many traditions say suffering starts");
  await page.waitForTimeout(GURU.page.minAgeMs);
}

for (const path of ["/ksiazki", "/ksiazki/short", "/ksiazki/full", CHAPTER])
  test(`stands on ${path}, says what it is, and fits a phone`, async ({ page }) => {
    await openGuru(page, path, false);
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
    await bigEnough(dialog);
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
  await expect(page).toHaveURL(/what-is-the-essence-of-suffering#b36$/);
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
  await agreedBefore(page);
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
  await agreedBefore(page);
  await page.goto(CHAPTER);
  await expect(page.getByRole("button", { name: "Zapytaj Guru" })).toBeVisible();
  await takePassage(page);
  await ask(page, "Co to znaczy?");
  await expect(page.locator(".guru-q small q")).toContainText("Many traditions say");
  await expect(page.locator(".guru-passage")).toHaveCount(0);
});

test("asks for the consent once, sends nothing before it, and takes it back", async ({ page }) => {
  await openGuru(page, CHAPTER, false);
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") sent.push(r.url());
  });
  const consent = page.locator(".guru-consent");
  await ask(page, "Skąd bierze się cierpienie?");
  await expect(consent).toContainText("Zanim zapytasz");
  await expect(consent).toContainText("Skąd bierze się cierpienie?");
  await expect(consent).toBeFocused();
  // the privacy policy can be read first: the question waits
  await consent.getByRole("link", { name: "Prywatność" }).click();
  await expect(page).toHaveURL(/polityka-prywatnosci/);
  await page.goBack();
  await page.getByRole("button", { name: "Zapytaj Guru" }).click();
  await expect(consent).toContainText("Skąd bierze się cierpienie?");
  await expect(consent).toBeFocused();
  // a second Enter is no yes
  await page.keyboard.press("Enter");
  await expect(consent).toBeVisible();
  await consent.getByRole("button", { name: "Nie teraz" }).click();
  await expect(consent).toHaveCount(0);
  await expect(field(page)).toHaveValue("Skąd bierze się cierpienie?");
  expect(sent).toEqual([]);

  await field(page).press("Enter");
  await consent.getByRole("button", { name: "Zgadzam się, zapytaj" }).click();
  await expect(page.locator(".guru-label")).toBeVisible();
  expect(sent.length).toBeGreaterThan(0);

  // remembered after a reload, as a plain yes without a word of the talk
  await page.reload();
  const kept = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  expect(kept).toContain(CONSENT_KEY);
  expect(kept).not.toContain("cierpienie");
  await page.getByRole("button", { name: "Zapytaj Guru" }).click();
  await page.waitForTimeout(GURU.page.minAgeMs);
  await ask(page);
  await expect(page.locator(".guru-label")).toBeVisible();

  await page.getByRole("button", { name: "Cofnij zgodę" }).click();
  await page.getByRole("button", { name: "Zostaw" }).click();
  await expect(page.locator(".guru-turn")).toHaveCount(1);
  await page.getByRole("button", { name: "Cofnij zgodę" }).click();
  await page.getByRole("button", { name: "Tak, cofnij" }).click();
  await expect(page.locator(".guru-turn")).toHaveCount(0);
  await ask(page);
  await expect(consent).toBeVisible();
});

test("the store of the counters is down: no model is asked, the book still works", async ({
  page,
}) => {
  await openGuru(page);
  await set({ store: "down" });
  const before = (await seen()).calls;
  await ask(page);
  await expect(page.locator(".guru-a-failed")).toContainText("książka działa dalej", {
    timeout: 15_000,
  });
  expect((await seen()).calls).toBe(before);
});

test("a question that sounds like a crisis never leaves the browser", async ({ page }) => {
  await openGuru(page, CHAPTER, false);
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
  // the numbers stay in sight whatever comes next, also while the consent is asked for
  await ask(page);
  await expect(page.locator(".guru-consent")).toBeVisible();
  await helpInSight(page);
  await page.getByRole("button", { name: "Zgadzam się, zapytaj" }).click();
  await expect(page.locator(".guru-label")).toBeVisible();
  await helpInSight(page);
});

test("counts the answers of the day down, then says when to come back, and helps in a crisis", async ({
  page,
}) => {
  await openGuru(page);
  const left = page.locator(".guru-left");
  await expect(left).toHaveText("Możesz zadać 5 pytań dziennie.");
  const words = ["Zostały 4 pytania na dziś", "Zostały 3", "Zostały 2", "Zostało 1 pytanie"];
  for (const said of words) {
    await ask(page);
    await expect(left).toContainText(said);
  }
  await ask(page);
  const none = page.locator(".guru-none-left");
  await expect(none).toContainText(/Następne możesz zadać (dziś|jutro) o \d\d:\d\d/);
  await expect(left).toBeEmpty();
  // a new tab and a reload know it too, before anything is typed
  const tab = await page.context().newPage();
  await openGuru(tab);
  await expect(tab.locator(".guru-none-left")).toContainText("Na dziś to już wszystkie");
  await tab.close();
  const { calls } = await seen();
  await ask(page);
  await expect(page.locator(".guru-a-pause")).toContainText("To pytanie musi poczekać");
  await expect(field(page)).toHaveValue(/^Skąd bierze się cierpienie/); // nothing to type twice
  await helpInSight(page);
  // the ready answers stay open, and so does the help
  await none.getByRole("button", { name: "Czym jest mikrouważność?" }).click();
  await expect(page.locator(".guru-a-answered")).toHaveCount(GURU.visitor.day + 1);
  await ask(page, "Nie chcę już żyć");
  await expect(page.locator(".guru-help")).toContainText("Tu potrzebny jest człowiek");
  expect((await seen()).calls).toBe(calls);
  await bigEnough(page.getByRole("dialog", { name: "Guru" }));
});

test("two people behind one address have five each, and the network has its own sentence", async ({
  browser,
}) => {
  const people = await Promise.all(
    ["a", "b"].map(async () => {
      const context = await newBoundedContext(browser, {
        viewport: PHONE,
        locale: "pl-PL",
        extraHTTPHeaders: { "x-forwarded-for": "172.16.9.1" },
      });
      const page = await context.newPage();
      await openGuru(page);
      return page;
    }),
  );
  for (const page of people) {
    await ask(page);
    await expect(page.locator(".guru-left")).toContainText("Zostały 4 pytania na dziś, nowe");
  }
  const [anna, piotr] = people;
  const number = () =>
    anna.evaluate(
      (key) => JSON.parse(localStorage.getItem(key) ?? "{}").token as string,
      VISITOR_KEY,
    );
  const first = await number();
  expect(first).toBeTruthy();
  // the same number after a reload, and it goes on counting
  await anna.reload();
  await anna.getByRole("button", { name: "Zapytaj Guru" }).click();
  await expect(anna.locator(".guru-left")).toContainText("Zostały 4 pytania");
  await anna.waitForTimeout(GURU.page.minAgeMs);
  await ask(anna);
  await expect(anna.locator(".guru-left")).toContainText("Zostały 3");
  expect(await number()).toBe(first);
  // the rest of the network has used up its answers
  await set({ full: "guru:na:" });
  await ask(piotr);
  await expect(piotr.locator(".guru-a-pause")).toBeVisible();
  await expect(piotr.locator(".guru-none-left")).toContainText("Z tej sieci zadano dziś już dużo");
  await Promise.all(people.map((p) => p.context().close()));
});

test("asking again after a failure takes the passage along and leaves the draft alone", async ({
  page,
}) => {
  await agreedBefore(page);
  await page.goto(CHAPTER);
  await expect(page.getByRole("button", { name: "Zapytaj Guru" })).toBeVisible();
  await takePassage(page);
  await set({ model: "refuse" });
  await ask(page, "Co to znaczy?");
  await expect(page.locator(".guru-a-failed")).toBeVisible({ timeout: 35_000 });
  await set({ model: "good" });
  const { passages } = await seen();
  await field(page).fill("Coś zupełnie innego");
  await page.getByRole("button", { name: "Spróbuj jeszcze raz" }).click();
  await expect(page.locator(".guru-a-answered")).toBeVisible();
  await expect(page.locator(".guru-q small q")).toHaveCount(2);
  expect((await seen()).passages).toBe(passages + 2); // both steps of the second try
  await expect(field(page)).toHaveValue("Coś zupełnie innego");
});

test("stopping gives the passage back, and never writes over a draft", async ({ page }) => {
  await agreedBefore(page);
  await page.goto(CHAPTER);
  await expect(page.getByRole("button", { name: "Zapytaj Guru" })).toBeVisible();
  await takePassage(page);
  await set({ model: "slow" });
  const stop = page.getByRole("button", { name: "Przerwij" });
  await ask(page, "Co to znaczy?");
  await stop.click();
  await expect(field(page)).toHaveValue("Co to znaczy?");
  await expect(passageChip(page)).toContainText("Many traditions say");
  // now with something new in the field
  await field(page).press("Enter");
  await expect(stop).toBeVisible();
  await field(page).fill("Nowa myśl");
  await stop.click();
  await expect(field(page)).toHaveValue("Nowa myśl");
  await expect(page.locator(".guru-a-stopped")).toContainText("Przerwane");
  await set({ model: "good" });
  await page.getByRole("button", { name: "Spróbuj jeszcze raz" }).click();
  await expect(page.locator(".guru-a-answered")).toBeVisible();
  await expect(page.locator(".guru-q small q")).toHaveCount(2);
  await expect(field(page)).toHaveValue("Nowa myśl");
});

test.describe("with a mouse and a keyboard", () => {
  test.use({ hasTouch: false, viewport: { width: 1280, height: 800 } });

  test("the focus never falls out of the window", async ({ page }) => {
    await openGuru(page);
    const inField = () => expect(field(page)).toBeFocused();
    const press = async (name: string) => {
      await page.getByRole("button", { name, exact: true }).focus();
      await page.keyboard.press("Enter");
    };
    await press("Wyjaśnij ten rozdział prostymi słowami");
    await inField();
    await expect(page.locator(".guru-a-answered")).toBeVisible();
    await set({ model: "refuse" });
    await field(page).fill("Jeszcze jedno?");
    await press("Zapytaj");
    await inField();
    await expect(page.locator(".guru-a-failed")).toBeVisible({ timeout: 35_000 });
    await set({ model: "good" });
    await press("Spróbuj jeszcze raz");
    await inField();
    await expect(page.locator(".guru-a-answered")).toHaveCount(2);
    await press("Wyczyść rozmowę");
    await expect(page.getByRole("button", { name: "Zostaw" })).toBeFocused();
    await page.keyboard.press("Enter");
    await inField();
    await expect(page.locator(".guru-turn")).toHaveCount(3);
    await press("Wyczyść rozmowę");
    await press("Tak, wyczyść");
    await inField();
    await expect(page.locator(".guru-turn")).toHaveCount(0);
  });
});

test("a small phone keeps room for the talk", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await openGuru(page);
  await ask(page);
  await expect(page.locator(".guru-a-answered")).toBeVisible();
  await helpInSight(page);
  const box = await page.locator(".rd-sheet-guru .guru").boundingBox();
  expect(box?.height ?? 0).toBeGreaterThan(250);
});

test("an English reader sees Iceland first and 1717 in the short row", async ({ page }) => {
  await page.goto(`${CHAPTER}?lang=en`);
  await page.getByRole("button", { name: "Ask the Guru" }).click();
  const box = page.getByRole("textbox", { name: "Your question" });
  await box.fill("I want to die");
  await box.press("Enter");
  await expect(page.locator(".guru-help h4").first()).toHaveText("Iceland");
  await expect(page.locator(".guru-helpline")).toContainText("1717 (Iceland)");
});

test("the numbers stand there offline and after the filter of the model", async ({ page }) => {
  await openGuru(page);
  await helpInSight(page);
  const failed = page.locator(".guru-a-failed");
  await set({ model: "filter" });
  await ask(page);
  await expect(failed).toContainText("Na to pytanie nie odpowiem");
  await expect(failed).toContainText("nie zostawaj z tym w samotności");
  await helpInSight(page);
  await page.context().setOffline(true);
  await ask(page);
  await expect(failed).toHaveCount(2);
  await helpInSight(page);
  await page.context().setOffline(false);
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
    await expect(page.locator("[data-here] .rd-body")).toContainText(
      "Spiritual traditions suggest",
    );
  });

test("a slow answer can be stopped, and the question comes back into the field", async ({
  page,
}) => {
  await openGuru(page);
  await set({ model: "slow" });
  const { left, calls } = await seen();
  await ask(page, "Długie pytanie?");
  await expect(page.locator(".guru-a-waiting")).toBeVisible();
  // stopped before the provider was asked, there would be nothing to stop
  await expect.poll(async () => (await seen()).calls).toBeGreaterThan(calls);
  await page.getByRole("button", { name: "Przerwij" }).click();
  await expect(page.locator(".guru-turn")).toHaveCount(0);
  await expect(field(page)).toHaveValue("Długie pytanie?");
  // the provider is told to stop too, so nobody pays for the rest
  await expect.poll(async () => (await seen()).left).toBeGreaterThan(left);
});

for (const path of ["/ksiazki?lang=pl", "/ksiazki/short?lang=pl", `${CHAPTER}?lang=pl`])
  test(`the page stays on the screen while the guru joins it: ${path}`, async ({ page }) => {
    await page.route(/guru[^/]*\.css/, async (route) => {
      await new Promise((r) => setTimeout(r, 900));
      await route.continue();
    });
    await page.addInitScript(() => {
      const w = window as unknown as { gone: number };
      w.gone = 0;
      let stood = false;
      const look = () => {
        const high = document.querySelector("main")?.getBoundingClientRect().height ?? 0;
        if (high > 100) stood = true;
        else if (stood) w.gone++;
        requestAnimationFrame(look);
      };
      look();
    });
    await page.goto(path);
    await expect(page.getByRole("button", { name: "Zapytaj Guru" }).first()).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { gone: number }).gone)).toBe(0);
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

/** Whether a hand reaches the middle of it, and nothing lies over it. */
const free = (target: Locator) =>
  target.evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  });

for (const [where, viewport] of [
  ["phone", PHONE],
  ["computer", { width: 1366, height: 768 }],
] as const)
  test.describe(`among the pages of the reader, on a ${where}`, () => {
    test.use({ viewport, hasTouch: where === "phone", turn: "pages" });
    const button = (page: Page) => page.getByRole("button", { name: "Zapytaj Guru", exact: true });
    const pageNow = (page: Page) => page.locator(".rd-where span").first();
    const next = (page: Page) => page.locator(".rd-step-next");

    test("stands free beside the hint of the first visit, and its window covers the arrows", async ({
      page,
    }) => {
      await agreedBefore(page);
      await page.goto(CHAPTER);
      await expect(page.locator(".rd-hint")).toBeVisible();
      await expect(pageNow(page)).toContainText("Strona 1 ");
      expect(await free(button(page))).toBe(true);
      for (const other of [".rd-step-next", ".rd-step-prev", ".rd-tool-look"])
        expect(await free(page.locator(other)), other).toBe(true);
      const before = await pageNow(page).textContent();
      await button(page).click();
      const dialog = page.getByRole("dialog", { name: "Guru" });
      await expect(dialog).toBeVisible();
      for (const step of await page.locator(".rd-step, .rd-turn").all())
        expect(await free(step)).toBe(false);
      // the arrows move in the words of the question, and turn no page from anywhere in the window
      await field(page).fill("ab");
      await field(page).press("ArrowLeft");
      await field(page).pressSequentially("x y");
      await expect(field(page)).toHaveValue("ax yb");
      await dialog.getByRole("button", { name: "Zamknij" }).focus();
      for (const key of ["ArrowRight", "PageDown"]) await page.keyboard.press(key);
      expect(await pageNow(page).textContent()).toBe(before);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      expect(await pageNow(page).textContent()).toBe(before);
    });

    test("knows the page one is on, and an answer opens the page it names", async ({ page }) => {
      await agreedBefore(page);
      await page.goto(CHAPTER);
      await expect(button(page)).toBeVisible();
      const first = await pageNow(page).textContent();
      for (let i = 0; i < 4; i++) {
        const was = (await pageNow(page).textContent()) ?? "";
        await next(page).click();
        await expect(pageNow(page)).not.toHaveText(was);
      }
      expect(await pageNow(page).textContent()).not.toBe(first);
      await button(page).click();
      await page.getByRole("button", { name: "Pytaj o akapit, który czytasz" }).click();
      const start = ((await passageChip(page).textContent()) ?? "").replace("…", "").slice(0, 40);
      const inSight = (text: string) =>
        page.evaluate((words) => {
          const edge = Number(document.querySelector<HTMLElement>(".rd")?.dataset.edge);
          return [...document.querySelectorAll("[data-here] .rd-b")].some((b) => {
            const { top, bottom } = b.getBoundingClientRect();
            const said = (b.textContent ?? "").replace(/\s+/g, " ").trim();
            return said.startsWith(words) && top < edge && bottom > 48;
          });
        }, text);
      expect(start.length).toBeGreaterThan(5);
      await expect(pageNow(page)).toContainText("Strona 5 ");
      expect(await inSight(start)).toBe(true);
      await page.waitForTimeout(GURU.page.minAgeMs);
      await ask(page);
      await page.locator(".guru-quote a").click();
      await expect(page).toHaveURL(/#b36$/);
      await expect.poll(() => inSight("Though our natural response is")).toBe(true);
    });

    test("selected words can be marked and asked about, from one menu", async ({ page }) => {
      await agreedBefore(page);
      await page.goto(CHAPTER);
      await expect(button(page)).toBeVisible();
      await next(page).click();
      await page.evaluate(() => {
        const edge = Number(document.querySelector<HTMLElement>(".rd")?.dataset.edge);
        const p = [...document.querySelectorAll("[data-here] .rd-b p")].find((el) => {
          const { top } = el.getBoundingClientRect();
          return top > 48 && top < edge - 40;
        });
        if (p) window.getSelection()?.selectAllChildren(p);
      });
      const menu = page.getByRole("group", { name: "Zaznaczony tekst" });
      const offer = menu.getByRole("button", { name: "Zapytaj Guru o ten fragment" });
      await expect(offer).toBeVisible();
      await expect(offer).toBeInViewport({ ratio: 1 });
      expect(await free(offer)).toBe(true);
      expect(await free(menu.getByRole("button", { name: "Zaznacz na złoto" }))).toBe(true);
      expect(await free(next(page))).toBe(true);
      const words = await page.evaluate(() => String(window.getSelection()).trim().slice(0, 30));
      await offer.click();
      await expect(passageChip(page)).toContainText(words);
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
    });
  });

test("words of the next chapter are asked about as words of that chapter", async ({ page }) => {
  await agreedBefore(page);
  await page.goto(CHAPTER);
  await expect(page.getByRole("button", { name: "Zapytaj Guru" })).toBeVisible();
  // the next chapter comes when the end of this one is near
  await page.locator(".rd-after").first().scrollIntoViewIfNeeded();
  const other = page.locator('.rd-chapter[data-chapter="what-is-spirituality"]:not([data-here])');
  await expect(other).toBeAttached();
  const sent = page.waitForRequest((r) => (r.postData() ?? "").includes("Co to znaczy?"));
  await other
    .locator(".rd-b p")
    .first()
    .evaluate((p) => window.getSelection()?.selectAllChildren(p));
  await page.getByRole("button", { name: "Zapytaj Guru o ten fragment" }).click();
  await page.waitForTimeout(GURU.page.minAgeMs);
  await ask(page, "Co to znaczy?");
  const asked = (await sent).postData() ?? "";
  expect(asked).toContain("what-is-spirituality");
  expect(asked).not.toContain("what-is-the-essence-of-suffering");
  await expect(page.locator(".guru-a-answered")).toBeVisible();
});

const corner = (page: Page) => page.locator(".guru-corner");
const inWindow = (page: Page) =>
  corner(page).evaluate((el) => el.getBoundingClientRect().top < window.innerHeight);
const scrollBy = async (page: Page, by: number, times: number) => {
  for (let i = 0; i < times; i++) {
    await page.mouse.wheel(0, by);
    await page.waitForTimeout(60);
  }
};
/** Words at the place of the button on a phone, whether it is there or stands aside; labels of buttons and links
 *  among them. `around`: so many pixels more on every side. */
const wordsAtItsPlace = (page: Page, around = 0, within = "main *, .sf *") =>
  page.evaluate(
    ([more, where]) => {
      const right = document.documentElement.clientWidth - 20 + more;
      const bottom = window.innerHeight - 20 + more;
      const size = 56 + 2 * more;
      const meets = (r: DOMRect) =>
        r.right > right - size && r.left < right && r.bottom > bottom - size && r.top < bottom;
      return [...document.querySelectorAll(where)]
        .filter((el) => {
          if (!el.checkVisibility()) return false; // a list of the footer that is folded
          if (el.getBoundingClientRect().width <= 1) return false; // words for a screen reader only
          const words = document.createRange();
          return [...el.childNodes].some((n) => {
            if (n.nodeType !== Node.TEXT_NODE || !n.textContent?.trim()) return false;
            words.selectNodeContents(n);
            return [...words.getClientRects()].some(meets);
          });
        })
        .map((el) => el.textContent?.trim().slice(0, 60));
    },
    [around, within] as const,
  );
/** At a rest the button is there and covers no word, or a word is what keeps it away. */
async function standsRight(page: Page, when: string, within?: string): Promise<boolean> {
  const there = await inWindow(page);
  if (there) expect(await wordsAtItsPlace(page, 0, within), when).toEqual([]);
  // the page asks every 12 pixels, so a word this near may or may not count
  else expect((await wordsAtItsPlace(page, 12, within)).length, when).toBeGreaterThan(0);
  return there;
}

for (const path of ["/ksiazki", "/ksiazki/short", "/ksiazki/full"])
  test.describe(`the button in the corner of ${path}`, () => {
    test("is the round one at the bottom right, and there is no other", async ({ page }) => {
      await page.goto(path);
      await expect(corner(page)).toBeVisible();
      await expect(page.getByRole("button", { name: "Zapytaj Guru" })).toHaveCount(1);
      const box = await corner(page).boundingBox();
      expect(box).toMatchObject({ width: 56, height: 56, x: 390 - 56 - 20, y: 844 - 56 - 20 });
      await corner(page).tap();
      await expect(page.getByRole("dialog", { name: "Guru" })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(corner(page)).toBeFocused();
    });

    for (const [width, height] of [
      [360, 640],
      [390, 844],
      [430, 932],
      [360, 740],
      [375, 667],
      [412, 915],
    ])
      for (const lang of ["pl", "en"])
        test(`is there at once and covers no word: ${width} x ${height}, ${lang}`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height });
          await page.goto(`${path}?lang=${lang}`);
          // it joins with the server's word that the guru is on; from then on it has no reason to wait
          await corner(page).waitFor({ state: "attached" });
          await expect(corner(page)).toBeInViewport({ ratio: 1, timeout: 1_000 });
          await page.evaluate(() => document.fonts.ready);
          await page.waitForTimeout(600);
          await expect(corner(page)).toBeInViewport({ ratio: 1 });
          expect(await wordsAtItsPlace(page)).toEqual([]);
        });

    test("covers no word at a rest while reading down, or at the end", async ({ page }) => {
      await page.goto(path);
      await expect(corner(page)).toBeVisible();
      let there = 0;
      for (let stop = 0; stop < 8; stop++) {
        await scrollBy(page, 130, 3);
        await page.waitForTimeout(900);
        if (await standsRight(page, `rest ${stop}`)) there++;
      }
      expect(there).toBeGreaterThan(0);
      await toEnd(page);
      expect(await inWindow(page)).toBe(true);
      expect(await wordsAtItsPlace(page)).toEqual([]);
    });

    test("is back when the window closes, though the screen was turned meanwhile", async ({
      page,
    }) => {
      await page.goto(path);
      await corner(page).tap();
      const dialog = page.getByRole("dialog", { name: "Guru" });
      await expect(dialog).toBeVisible();
      await page.setViewportSize({ width: 430, height: 932 });
      await page.waitForTimeout(500);
      await dialog.getByRole("button", { name: "Zamknij" }).first().tap();
      await expect(dialog).toBeHidden();
      await expect(corner(page)).toBeInViewport({ ratio: 1, timeout: 1_000 });
    });

    test("comes back for whoever scrolls up", async ({ page }) => {
      await page.goto(path);
      await expect(corner(page)).toBeVisible();
      await scrollBy(page, 200, 6);
      await scrollBy(page, -30, 2);
      await expect.poll(() => inWindow(page)).toBe(true);
    });

    test("never lies on the words of the card that installs the books", async ({ page }) => {
      await page.goto(path);
      await expect(corner(page)).toBeVisible();
      const card = page.locator(".book-app");
      let kept = 0;
      for (const part of [0.2, 0.35, 0.5, 0.65, 0.8]) {
        await card.evaluate((el, at) => {
          const { top, height } = el.getBoundingClientRect();
          // this part of the card at the height of the button, reached on the way up
          window.scrollTo(0, window.scrollY + top + height * at - window.innerHeight + 48 + 60);
        }, part);
        await scrollBy(page, -30, 2);
        await page.waitForTimeout(700);
        if (!(await standsRight(page, `at ${part}`, ".book-app *"))) kept++;
      }
      expect(kept).toBeGreaterThan(0);
    });
  });

test("the words beside the button come once, on an empty place, and go", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/ksiazki");
  const words = page.locator(".guru-corner-words");
  await expect(words).toHaveClass(/\bon\b/, { timeout: 15_000 });
  await expect(words).toHaveCount(0, { timeout: 8_000 });
  await page.reload();
  await expect(corner(page)).toBeVisible();
  await page.waitForTimeout(6_000);
  await expect(words).toHaveCount(0);
});

test("a thought of the guru's own is announced as one", async ({ page }) => {
  await openGuru(page);
  await set({ model: "thought" });
  await ask(page, "Jaka jest definicja Boga?");
  await expect(page.locator(".guru-label")).toContainText("Domysł Guru, nie z książki");
  await expect(page.locator(".guru-refs").first()).toContainText(
    "What is the Essence of Suffering?",
  );
});
