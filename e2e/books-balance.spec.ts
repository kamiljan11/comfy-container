// Kamil, 25.12.2026: "you have some strange tendency to pull things to the left with large margins". On a
// computer the free space left and right of what one sees differs by at most 8 % of the window.
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

test.use({ locale: "pl-PL" });
test.beforeEach(({ page }) =>
  page.addInitScript(() => localStorage.setItem("kj-reader-hint", "1")),
);

/** Free space on both sides of the words and pictures in `scope`, between two edges of the window. */
const sides = (page: Page, scope: string) =>
  page.evaluate((selector) => {
    const root = document.querySelector(selector)!;
    const range = document.createRange();
    let [left, right] = [Infinity, -Infinity];
    const add = (r: DOMRect) => {
      if (!r.width || r.top >= innerHeight || r.bottom <= 0) return;
      left = Math.min(left, r.left);
      right = Math.max(right, r.right);
    };
    const walk = document.createTreeWalker(root, 4);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.nodeValue?.trim() || !n.parentElement?.getClientRects().length) continue;
      range.selectNodeContents(n);
      [...range.getClientRects()].forEach(add);
    }
    root.querySelectorAll("img").forEach((i) => add(i.getBoundingClientRect()));
    // the contents beside the text take their own room
    const side = document.querySelector(".rd-side-toc")?.getBoundingClientRect();
    const from = side && side.height > innerHeight / 2 ? side.right : 0;
    return { left: left - from, right: document.documentElement.clientWidth - right };
  }, scope);

for (const width of [1366, 1536, 1920])
  test(`every page of the books stands in the middle at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: Math.round(width / 1.78) });
    for (const [path, scopes] of [
      ["/ksiazki", [".shelf-head", ".shelf", ".shelf-author"]],
      ["/ksiazki/short", [".rd-cover", ".rd-contents"]],
      ["/ksiazki/full", [".rd-cover", ".rd-contents"]],
      ["/ksiazki/short/opening", ["[data-here] .rd-body"]],
      ["/ksiazki/short/what-is-spirituality", ["[data-here] .rd-open", "[data-here] .rd-body"]],
      ["/ksiazki/short/what-is-the-essence-of-suffering", ["[data-here] .rd-open"]],
      ["/ksiazki/short/what-is-consciousness", ["[data-here] .rd-open"]],
      ["/ksiazki/short/what-are-the-levels-depth-of-the-consciousness", ["[data-here] .rd-open"]],
      ["/ksiazki/full/practice-micro-awareness", ["[data-here] .rd-open", "[data-here] .rd-body"]],
      // titles too long for one line beside the drawing
      ["/ksiazki/full/what-is-the-evolution-of-the-consciousness", ["[data-here] .rd-open"]],
      ["/ksiazki/full/develop-conscious-healthy-lifestyle", ["[data-here] .rd-open"]],
    ] as const) {
      await page.goto(`${path}?lang=pl`);
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);
      // the contents beside the text come with the script; their room is kept from the first paint on
      if (/short\/|full\//.test(path)) await expect(page.locator(".rd-side-toc")).toBeVisible();
      for (const scope of scopes) {
        await page
          .locator(scope)
          .first()
          .evaluate((el) => el.scrollIntoView({ block: "nearest", behavior: "instant" }));
        const { left, right } = await sides(page, scope);
        expect(
          Math.abs(left - right),
          `${path} ${scope}: ${Math.round(left)} px left, ${Math.round(right)} px right`,
        ).toBeLessThanOrEqual(width * 0.08);
      }
    }
  });

test("on a laptop one can begin to read without scrolling the title page", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  for (const key of ["short", "full"]) {
    await page.goto(`/ksiazki/${key}?lang=pl`);
    await expect(page.locator(".rd-go")).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".rd-cover-img")).toBeInViewport({ ratio: 1 });
  }
});
