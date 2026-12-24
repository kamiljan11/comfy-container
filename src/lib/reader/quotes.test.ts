import { expect, it } from "vitest";
import full from "../../data/books/full.json";
import short from "../../data/books/short.json";
import { bookStrings, plainText, type Book } from "../books/model";
import { curlBook, curlQuotes } from "./quotes";

it("opens and closes like the printed book", () => {
  expect(curlQuotes(`I'm "here", she said ("now" – 'soon')`)).toBe(
    "I’m “here”, she said (“now” – ‘soon’)",
  );
  expect(curlQuotes(`life—"yes"`)).toBe("life—“yes”");
  expect(curlQuotes(`a " alone`)).toBe("a ” alone");
});

it("steps over the small markdown and leaves an address alone", () => {
  expect(curlQuotes(`*"Holy 5"* [don't "go"](https://x.org/a'b)`)).toBe(
    "*“Holy 5”* [don’t “go”](https://x.org/a'b)",
  );
  expect(curlQuotes(`[[think]] "Why?"`)).toBe("[[think]] “Why?”");
});

it("changes nothing that is typographic already", () => {
  const done = "“Yes”, it’s ‘so’";
  expect(curlQuotes(done)).toBe(done);
});

it.each([short, full])("changes only the shape of quotes in the real book", (data) => {
  const book = data as Book;
  const curled = curlBook(book);
  const straight = (s: string) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  expect(bookStrings(curled).map(straight)).toEqual(bookStrings(book).map(straight));
  expect(bookStrings(curled).map(plainText).join("\n")).not.toMatch(/["']/);
  expect(curled.chapters.map((c) => c.id)).toEqual(book.chapters.map((c) => c.id));
});
