import { describe, expect, it } from "vitest";
import { asText, fromFile, furtherPlace, mergeNotes, toFile, type Backup } from "./backup";
import type { Bookmark, Highlight } from "./notes";
import { DEFAULT_PREFS } from "./storage";

const at = "2026-12-25T10:00:00.000Z";
const mark: Bookmark = { kind: "bookmark", id: "m1", at, chapter: "a", block: 2, words: "Two…" };
const words: Highlight = {
  kind: "highlight",
  id: "h1",
  at,
  chapter: "b",
  block: 1,
  words: "One",
  quote: "breathe  out",
  start: 4,
  colour: "teal",
  note: "every morning",
};
const place = { id: "a", title: "A", block: 2, share: 0.3 };
const data: Backup = {
  look: { ...DEFAULT_PREFS, theme: "night" },
  books: { short: { place, notes: [mark, words] }, full: { place: null, notes: [] } },
};

describe("a file for another device", () => {
  it("comes back as it was saved", () => {
    expect(fromFile(toFile(data, new Date(at)))).toEqual(data);
  });
  it("is refused when it is not ours", () => {
    expect(fromFile("hello")).toBeNull();
    expect(fromFile("null")).toBeNull();
    expect(fromFile('{"app":"other","books":{}}')).toBeNull();
    expect(fromFile('{"app":"kamiljan.com/ksiazki"}')).toBeNull();
  });
  it("leaves out broken entries and keeps the rest", () => {
    const file = JSON.parse(toFile(data, new Date(at)));
    file.books.short.notes.push({ kind: "bookmark" }, "x");
    file.books.short.place = { id: "../../etc" };
    delete file.books.full;
    const got = fromFile(JSON.stringify(file))!;
    expect(got.books.short).toEqual({ place: null, notes: [mark, words] });
    expect(got.books.full).toEqual({ place: null, notes: [] });
  });
});

describe("bringing two devices together", () => {
  it("adds what is missing, once, and loses nothing", () => {
    const bare: Highlight = { ...words, id: "other", note: undefined };
    const mine: Bookmark = { ...mark, id: "m9", block: 7 };
    const all = mergeNotes([mine, bare], [mark, words]);
    expect(all).toEqual([mine, { ...bare, note: "every morning" }, mark]);
    expect(mergeNotes(all, [mark, words])).toEqual(all);
  });
  it("brings back what was deleted after the file was saved, as the panel says beside the button", () => {
    expect(mergeNotes([words], [mark, words])).toEqual([words, mark]);
  });
  it("goes on from the further place", () => {
    expect(furtherPlace(null, place)).toBe(place);
    expect(furtherPlace(place, null)).toBe(place);
    expect(furtherPlace(place, { ...place, share: 0.9 })?.share).toBe(0.9);
  });
});

it("writes everything as text, in the order of the book", () => {
  const text = asText(
    "The Book",
    [words, mark],
    [{ id: "a" }, { id: "b" }],
    (id) => `Chapter ${id}`,
    { bookmark: "Bookmark", note: "Note" },
  );
  expect(text).toBe(
    "The Book\n\nChapter a\n- Bookmark: Two…\n\nChapter b\n- “breathe out”\n  Note: every morning\n",
  );
});
