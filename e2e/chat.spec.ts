// The wiring of the chat window: no key is set here, so every question fails, which is exactly the
// path a visitor must survive. What the window decides is unit tested in src/lib/chat.test.ts.
import { expect, test } from "./fixtures";

test("a question that gets no answer: polite sentence, another try, and the talk survives a reload", async ({
  page,
}) => {
  await page.goto("/?lang=pl");
  await page.waitForLoadState("networkidle");
  await page.locator(".chatbot-fab").click();
  await expect(page.locator(".chatbot-starters .chatbot-starter")).toHaveCount(3);

  await page.locator(".chatbot-input input").fill("Co zbudował?");
  await page.locator(".chatbot-input input").press("Enter");
  const answers = page.locator(".chatbot-msg.assistant:not(.chatbot-think)");
  await expect(answers.last()).toContainText("Kamil odpisuje osobiście");
  await expect(page.locator(".chatbot-retry")).toBeVisible();
  await expect(answers.last().locator("a")).toHaveAttribute("href", "mailto:hello@kamiljan.com");

  // asked again: the failed answer is replaced, not repeated
  await page.locator(".chatbot-retry").click();
  await expect(page.locator(".chatbot-retry")).toBeVisible();
  await expect(answers).toHaveCount(2);

  await page.reload();
  await page.waitForLoadState("networkidle");
  await page.locator(".chatbot-fab").click();
  await expect(page.locator(".chatbot-msg.user")).toHaveText("Co zbudował?");
  await expect(answers).toHaveCount(2);
});
