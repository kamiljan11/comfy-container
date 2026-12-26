import { expect, test } from "./fixtures";

/** The language a page declares is the language of its text, also in a browser set to English. */
test.use({ locale: "en-US" });

const cases = [
  { path: "/kurs", lang: "pl", why: "the course exists only in Polish" },
  { path: "/slowniczek", lang: "pl", why: "Polish until the reader picks English" },
  { path: "/slowniczek?lang=en", lang: "en", why: "the reader picked English" },
  { path: "/", lang: "en", why: "follows the browser" },
];

for (const { path, lang, why } of cases) {
  test(`${path} says it is in "${lang}": ${why}`, async ({ page }) => {
    await page.goto(path);
    // the address gets ?lang= only once the page has settled on a language
    await page.waitForURL(/[?&]lang=/);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
  });
}

test("a Polish link to the home page is Polish before any script runs", async ({ request }) => {
  const html = await (await request.get("/?lang=pl")).text();
  expect(html).toContain('<html lang="pl"');
  expect(html).toContain("/case-studies?lang=pl#");
  expect(html).not.toContain("/case-studies?lang=en#");
});
