// /slowniczek on a desktop browser: word of the day, random, search, filters, entry page, copy,
// error report link, and the form's checks (ADR 0013). No RESEND_API_KEY in E2E, so a valid
// suggestion ends in the "form is down" message: that also proves the server was reached.
import { test, expect } from "./fixtures";

test("the dictionary opens with category tiles, not 300 words; a tile opens its words", async ({
  page,
}) => {
  await page.goto("/slowniczek");
  await expect(page.getByRole("heading", { level: 1, name: "Słowniczek EJ AJ" })).toBeVisible();
  await expect(page.getByText("Słowo dnia")).toBeVisible();
  await expect(page.locator(".slw-tile")).toHaveCount(7);
  await expect(page.locator(".slw-item")).toHaveCount(0);
  const tile = page.locator(".slw-tile", { hasText: "Architektura" });
  const shown = Number((await tile.locator(".slw-tile-count").innerText()).match(/\d+/)![0]);
  await tile.click();
  await expect(page).toHaveURL(/dzial=architektura/);
  await expect(page.getByRole("heading", { level: 3, name: "Architektura" })).toBeVisible();
  // keyboard focus follows to the list heading (the clicked tile is gone)
  await expect(page.getByRole("heading", { level: 3, name: "Architektura" })).toBeFocused();
  await expect(page.locator(".slw-item")).toHaveCount(shown);
  // the phone's back button returns to the tiles
  await page.goBack();
  await expect(page.locator(".slw-tile")).toHaveCount(7);
  await page.locator(".slw-tile", { hasText: "Technologie" }).click();
  await page.getByRole("button", { name: "← Wszystkie działy" }).click();
  await expect(page.locator(".slw-tile")).toHaveCount(7);
  await expect(page.getByRole("heading", { level: 2, name: "Wszystkie słowa" })).toBeFocused();
});

test("random word replaces the word of the day", async ({ page }) => {
  await page.goto("/slowniczek");
  const before = await page.locator(".slw-day .slw-head").innerText();
  await page.getByRole("button", { name: "Losuj słowo" }).click();
  await expect(page.locator(".slw-day .slw-head")).not.toHaveText(before);
  await expect(page.getByText("Wylosowane słowo")).toBeVisible();
});

test("random word is drawn only from the ticked categories", async ({ page }) => {
  await page.goto("/slowniczek");
  const draw = page.locator(".slw-draw");
  // leave only "Bezpieczeństwo" ticked
  for (const label of await draw.locator("label").allInnerTexts()) {
    if (label !== "Bezpieczeństwo") await draw.getByText(label, { exact: true }).click();
  }
  for (let i = 0; i < 4; i++) {
    await page.getByRole("button", { name: "Losuj słowo" }).click();
    await expect(page.locator(".slw-day .slw-meta")).toContainText("Bezpieczeństwo");
  }
  await page.locator(".slw-draw").getByText("Bezpieczeństwo", { exact: true }).click();
  await expect(page.getByRole("button", { name: "Losuj słowo" })).toBeDisabled();
  await expect(page.getByText("Zaznacz przynajmniej jeden dział.")).toBeVisible();
});

test("search ignores Polish marks and filters narrow the list", async ({ page }) => {
  await page.goto("/slowniczek");
  await page.getByLabel("Szukaj słowa").fill("dlug");
  // the headword match comes first; words whose definitions say "długość" / "długo" follow it
  await expect(page.locator(".slw-item-head").first()).toHaveText("dług technologiczny");
  await page.getByLabel("Szukaj słowa").fill("kwantowy");
  await expect(page.getByText("Nie ma jeszcze takiego słowa")).toBeVisible();
  await page.getByLabel("Szukaj słowa").fill("");
  await page.getByLabel("Poziom").selectOption("3");
  await page.locator(".slw-tile", { hasText: "Architektura" }).click();
  // every listed entry is level 3, and level 3 words are there
  await expect(page.locator(".slw-item-meta").first()).toContainText("Lv3");
  await expect(page.locator(".slw-item-head", { hasText: /^kolejka$/ })).toBeVisible();
  const metas = await page.locator(".slw-item-meta").allInnerTexts();
  expect(metas.length).toBeGreaterThan(10);
  expect(metas.every((m) => m.includes("Lv3"))).toBe(true);
});

test("an entry shows weak and better prompts and copies the better one", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/slowniczek/halucynacja");
  await expect(page.getByRole("heading", { level: 1, name: "halucynacja" })).toBeVisible();
  await expect(page.getByText("Po co to znać")).toBeVisible();
  // the copied text is exactly the first "Lepiej" prompt shown on the page (whatever its wording)
  const shown = (await page.locator(".slw-better").first().innerText()).replace(/^Lepiej:\s*/, "");
  await page.getByRole("button", { name: "Kopiuj" }).first().click();
  await expect(page.getByRole("button", { name: "Skopiowane" })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.length).toBeGreaterThan(40);
  expect(shown).toContain(copied.slice(0, 40));
});

test("an unknown entry answers 404", async ({ page }) => {
  const r = await page.goto("/slowniczek/nie-ma-takiego");
  expect(r?.status()).toBe(404);
});

test("'Zgłoś błąd' opens the form as an error report for that entry", async ({ page }) => {
  await page.goto("/slowniczek/api");
  await page.getByRole("link", { name: "Zgłoś błąd w tym haśle" }).click();
  await expect(page.getByLabel("Błąd w haśle")).toBeChecked();
  await expect(page.getByLabel("Którego hasła dotyczy")).toHaveValue("API");
});

test("the form also takes a proposed category", async ({ page }) => {
  await page.goto("/slowniczek");
  await page.getByLabel("Nowa kategoria").check();
  await expect(page.getByLabel("Nazwa kategorii")).toBeVisible();
  await expect(page.getByRole("button", { name: "Zgłoś kategorię" })).toBeVisible();
});

test("an e-mail without the consent is refused with a clear message", async ({ page }) => {
  await page.goto("/slowniczek");
  await page.getByLabel("Słowo", { exact: true }).fill("tokenizacja");
  await page.getByLabel("E-mail (opcjonalnie)").fill("ktos@example.com");
  await page.getByRole("button", { name: "Zgłoś słowo" }).click();
  await expect(page.getByRole("alert")).toHaveText(/zaznacz zgodę/);
});

test("a valid suggestion reaches the server (no mail key in E2E)", async ({ page }) => {
  await page.goto("/slowniczek");
  await page.getByLabel("Słowo", { exact: true }).fill("tokenizacja");
  await page.getByRole("button", { name: "Zgłoś słowo" }).click();
  await expect(page.getByRole("alert")).toHaveText(/chwilowo nie działa/);
});

test("sending offline says so instead of a generic error, and keeps the form", async ({
  page,
  context,
}) => {
  await page.goto("/slowniczek");
  await page.getByLabel("Słowo", { exact: true }).fill("tokenizacja");
  await context.setOffline(true);
  await page.getByRole("button", { name: "Zgłoś słowo" }).click();
  await expect(page.getByRole("alert")).toHaveText(/po powrocie do sieci/);
  await expect(page.getByLabel("Słowo", { exact: true })).toHaveValue("tokenizacja");
  await context.setOffline(false);
});

test("a field error sits under that field and takes the focus", async ({ page }) => {
  await page.goto("/slowniczek");
  await page.getByLabel("Słowo", { exact: true }).fill("tokenizacja");
  await page.getByLabel("E-mail (opcjonalnie)").fill("ktos@example.com");
  await page.getByRole("button", { name: "Zgłoś słowo" }).click();
  const consent = page.locator("#slw-consent");
  await expect(consent).toBeFocused();
  await expect(consent).toHaveAttribute("aria-invalid", "true");
  await expect(consent).toHaveAttribute("aria-describedby", "slw-consent-error");
  await expect(page.locator("#slw-email")).toHaveAttribute("aria-describedby", "slw-email-hint");
});

for (const [path, button] of [
  ["/slowniczek/potwierdz?t=abc.def", "Potwierdzam"],
  ["/slowniczek/dodaj?t=abc.def", "Dodaj do listy"],
] as const) {
  test(`${path.split("?")[0]} acts only on the button click, and is not indexed`, async ({
    page,
  }) => {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await page.getByRole("button", { name: button }).click();
    // no RESEND_API_KEY in E2E: the server answers, nothing is saved
    await expect(page.getByRole("alert")).toBeVisible();
  });
}

test("the install button appears on the browser's install event and opens its dialog", async ({
  page,
}) => {
  await page.goto("/slowniczek");
  await expect(page.getByRole("button", { name: "Zainstaluj słowniczek" })).toBeVisible();
  await page.evaluate(() => {
    const ev = new Event("beforeinstallprompt", { cancelable: true }) as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: string }>;
    };
    (window as unknown as { prompted: number }).prompted = 0;
    ev.prompt = async () => {
      (window as unknown as { prompted: number }).prompted++;
    };
    ev.userChoice = Promise.resolve({ outcome: "accepted" });
    window.dispatchEvent(ev);
  });
  const btn = page.getByRole("button", { name: "Zainstaluj słowniczek" });
  await expect(btn).toBeVisible();
  await btn.click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { prompted: number }).prompted))
    .toBe(1);
  await expect(btn).toHaveCount(0);
});

test("a refused install dialog leaves the button, with the steps", async ({ page }) => {
  await page.goto("/slowniczek");
  const btn = page.getByRole("button", { name: "Zainstaluj słowniczek" });
  const steps = page.getByText("Dodaj do ekranu głównego");
  await expect(async () => {
    await btn.click();
    await expect(steps).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.evaluate(() => {
    const ev = new Event("beforeinstallprompt", { cancelable: true });
    Object.assign(ev, {
      prompt: async () => undefined,
      userChoice: Promise.resolve({ outcome: "dismissed" }),
    });
    window.dispatchEvent(ev);
  });
  // the browser's dialog is back, so the steps are not needed
  await expect(steps).toHaveCount(0);
  await btn.click();
  await expect(steps).toBeVisible();
  await expect(btn).toBeVisible();
});

test("without the browser's install event the button stays and shows the steps", async ({
  page,
}) => {
  for (const path of ["/slowniczek", "/slowniczek/mapa", "/slowniczek/rag"]) {
    await page.goto(path);
    const btn = page.getByRole("button", { name: "Zainstaluj słowniczek" });
    const steps = page.getByText("Dodaj do ekranu głównego");
    await expect(steps).toHaveCount(0);
    await expect(async () => {
      await btn.click();
      await expect(steps).toBeVisible({ timeout: 500 });
    }).toPass();
    await expect(btn).toHaveAttribute("aria-expanded", "true");
  }
});

test("the series note links to the YouTube channel and the levels are explained", async ({
  page,
}) => {
  await page.goto("/slowniczek");
  const yt = page.getByRole("link", { name: "kanał Kamil Jan na YouTube" });
  await expect(yt).toHaveAttribute("href", "https://www.youtube.com/@kamiljan11");
  await expect(yt).toHaveAttribute("target", "_blank");
  await page.getByText("Poziomy", { exact: true }).click();
  await expect(page.locator(".slw-levels li")).toHaveCount(3);
  await expect(page.getByText(/bez spłycania/)).toBeVisible();
});

test("a search engine finds every entry: links in the HTML of the index and a sitemap of its own", async ({
  page,
  request,
}) => {
  const html = await (await request.get("/slowniczek/spis")).text();
  const linked = new Set([...html.matchAll(/href="\/slowniczek\/([a-z0-9-]+)"/g)].map((m) => m[1]));
  const res = await request.get("/sitemap-slowniczek.xml");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("xml");
  const pages = new Set(["spis", "mapa"]);
  const listed = [
    ...(await res.text()).matchAll(
      /<loc>https:\/\/kamiljan\.com\/slowniczek\/([a-z0-9-]+)<\/loc>/g,
    ),
  ].flatMap((m) => (pages.has(m[1]) ? [] : [m[1]]));
  expect(listed.length).toBeGreaterThan(600);
  expect(listed.filter((s) => !linked.has(s))).toEqual([]);

  // the way there for a person and for a crawler that starts at the dictionary
  expect(await (await request.get("/slowniczek")).text()).toContain('href="/slowniczek/spis"');
  await page.goto("/slowniczek");
  await page.getByRole("link", { name: "Zobacz wszystkie hasła od A do Z" }).click();
  await expect(page).toHaveURL(/\/slowniczek\/spis/);
  await page.getByRole("link", { name: "halucynacja", exact: true }).click();
  await expect(page).toHaveURL(/\/slowniczek\/halucynacja/);
});
