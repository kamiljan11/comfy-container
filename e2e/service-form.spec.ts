// The dedicated forms of the AI services (src/data/serviceForms.ts, ServiceForm.tsx). The server call
// is always answered here: nothing in this file may send a real lead.
import type { Page, Route } from "@playwright/test";
import { MONEY } from "../src/data/moneyWords";
import { SERVICE_FORMS } from "../src/data/serviceForms";
import { expect, test } from "./fixtures";

const FORM = "#sl-cta .kontakt-form";

async function openForm(page: Page, slug: string, answer: (route: Route) => Promise<void>) {
  await page.route("**/_serverFn/**", answer);
  await page.goto(`/uslugi/${slug}?lang=pl`);
  await page.waitForLoadState("networkidle");
  return page.locator(FORM);
}
const never = async (route: Route) => {
  await route.abort();
  throw new Error("a form with missing answers reached the server");
};

test("the training form says what is missing, asks for the town on site only, and sends", async ({
  page,
}) => {
  let body = "";
  let refuse = true;
  const form = await openForm(page, "szkolenia-ai-dla-firm", async (route) => {
    body = route.request().postData() ?? "";
    if (refuse) return route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
    // the answer of a server function, as its own client reads it
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: '{"result":{"ok":true}}',
    });
  });
  const send = form.getByRole("button", { name: "Zapytaj o szkolenie" });

  await send.click();
  await expect(form.locator(".svf-error")).toHaveCount(6); // name, e-mail and four questions
  await expect(form.locator('input[name="name"]')).toBeFocused();
  expect(body).toBe("");

  await form.locator('input[name="name"]').fill("E2E");
  await form.locator('input[name="email"]').fill("e2e@example.com");
  await expect(form.getByLabel("Miejscowość")).toHaveCount(0);
  await form.getByLabel("U nas w firmie").check();
  await form.getByLabel("Miejscowość").fill("Rzeszów");
  await form.getByLabel("6 do 15").check();
  await form.getByLabel("ChatGPT").check();
  await form.getByLabel("Co zespół ma umieć").fill("ok");
  await send.click();
  await expect(form.locator(".svf-error")).toHaveText([
    "Napisz trochę więcej, choćby jedno zdanie.",
  ]);
  await form.getByLabel("Co zespół ma umieć").fill("Odpisywać na reklamacje.");
  await expect(form.locator(".svf-error")).toHaveCount(0);

  // a server that fails: said so, with the address, and nothing typed is lost
  await send.click();
  await expect(form.locator(".kontakt-error")).toContainText("hello@kamiljan.com");
  await expect(form.getByLabel("Miejscowość")).toHaveValue("Rzeszów");

  refuse = false;
  let sent = 0;
  page.on(
    "request",
    (r) => void (r.url().includes("/_serverFn/") && r.method() === "POST" && sent++),
  );
  await send.evaluate((b: HTMLButtonElement) => {
    b.click();
    b.click();
  });
  const done = page.locator("#sl-cta .kontakt-done");
  await expect(done).toContainText("Dziękuję, formularz dotarł");
  await expect(done).toBeFocused();
  await expect(done).toBeInViewport();
  expect(sent, "two quick clicks send one mail").toBe(1);
  for (const part of ["szkolenia-ai-dla-firm", "onsite", "Rzeszów", "6-15", "chatgpt"])
    expect(body).toContain(part);
  // nothing a person typed stands in the address
  expect(new URL(page.url()).search).toBe("?lang=pl");

  // the thank-you belongs to this page: the next service shows its own form
  await page.locator('.sl-more a[href*="/uslugi/system-ai-na-miare"]').click();
  await expect(page).toHaveURL(/system-ai-na-miare/);
  await expect(page.locator(FORM)).toBeVisible();
  await expect(done).toHaveCount(0);
});

for (const { slug, fields } of SERVICE_FORMS) {
  test(`${slug} has its own questions, and its page names no price`, async ({ page }) => {
    const form = await openForm(page, slug, never);
    for (const f of fields.filter((x) => x.kind === "choice" || !x.onlyIf))
      await expect(form.getByText(f.label.pl).first()).toBeVisible();
    await expect(page.locator(".sl-hero .sl-btn")).toHaveAttribute("href", "#sl-cta");
    expect(await page.locator(".sl").innerText()).not.toMatch(MONEY);
  });
}

test("a service from the first part keeps the consultation form", async ({ page }) => {
  const form = await openForm(page, "wdrozenie-i-szkolenie", never);
  await expect(form.locator('textarea[name="message"]')).toHaveCount(1);
  await expect(form.locator("fieldset")).toHaveCount(0);
});
