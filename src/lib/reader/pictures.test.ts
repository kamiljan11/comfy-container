import { expect, it } from "vitest";
import { pictureMark } from "../../../scripts/books/picture-mark.mjs";
import pictures from "./pictures.json";

it("a changed picture changes the mark, so that a kept set of the books is renewed", () => {
  expect(pictures.mark, "run: node scripts/books/picture-mark.mjs").toBe(pictureMark());
});
