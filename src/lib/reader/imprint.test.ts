import { expect, it } from "vitest";
import { editionLines } from "./imprint";
import { plainText } from "../books/model";

it("names year, edition, rights and pictures, and promises no price", () => {
  const book = { title: "T", edition: "The Short Version" };
  const text = editionLines(book, true).map(plainText).join(" ");
  expect(text).toMatch(/T, The Short Version, by Kamil Jan/);
  expect(text).toMatch(/First book edition, December 2026/);
  expect(text).toMatch(/© 2026 Kamil Jan/);
  expect(text).toMatch(/Picture credits/);
  expect(text).not.toMatch(/always|forever|price/i);
  expect(editionLines(book, false).join(" ")).not.toMatch(/Picture credits/);
});
