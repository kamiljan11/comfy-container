// Where the text of a book stands. The height of the scroll says nothing: chapters are set above the one being
// read while nobody looks (src/components/books/useFlow.ts), and that changes it without moving the text.
import { expect, type Page } from "@playwright/test";

/** Upper edge of the chapter being read, in the window. */
export const chapterTop = (page: Page): Promise<number> =>
  page.evaluate(() =>
    Math.round(document.querySelector("[data-here]")?.getBoundingClientRect().top ?? NaN),
  );

/** How far into its chapter somebody has read, in pixels. The slim line at the top is 48 px high. */
export const readDown = async (page: Page): Promise<number> => 48 - (await chapterTop(page));

export const expectAtItsStart = (page: Page) =>
  expect.poll(async () => Math.abs(await readDown(page))).toBeLessThan(5);
