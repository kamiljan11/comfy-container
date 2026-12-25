// How a list of the reader is set: the author's text never grey, a name always on a line of its own, a
// sentence above a list as a sentence (the stranger who read both books on 25.12.2026).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import full from "../../data/books/full.json";
import short from "../../data/books/short.json";
import type { Block, Book, ListBlock } from "../../lib/books/model";
import { EDITORS_NOTE, nameLinks } from "../../lib/reader/pages";
import { BlockView } from "./BlockView";
import { NameLinks } from "./NameLinks";

const html = (block: Block, plate = false) =>
  renderToStaticMarkup(createElement(BlockView, { block, book: "short", plate }));
const blocksOf = (book: unknown, id: string) =>
  (book as Book).chapters.find((c) => c.id === id)!.blocks;
const list = (items: ListBlock["items"], title?: string): ListBlock => ({
  kind: "list",
  role: "plain",
  ...(title ? { title } : {}),
  items,
});

describe("a list in the reader", () => {
  it("keeps grey for the line of the edition", () => {
    const out = html(
      list([
        { head: "Reflection:", text: "Ask yourself:", note: "“Is it kind?” If not, change it." },
        { head: "Breathwork", text: "Breathe.", note: EDITORS_NOTE },
      ]),
    );
    expect(out.match(/class="rd-note"/g)).toHaveLength(1);
    expect(out).toMatch(
      /<span class="rd-note"> Please read the note below this list first\.<\/span>/,
    );
    expect(out).toMatch(/<span class="rd-text"> “Is it kind\?” If not, change it\.<\/span>/);
  });

  it("has no grey in the questions of the Holy 5 and the second meals", () => {
    const micro = blocksOf(full, "practice-micro-awareness");
    const food = blocksOf(full, "develop-conscious-healthy-lifestyle");
    const out = [...micro, ...food].map((b) => html(b)).join("");
    expect(out).toContain("“What thoughts are here right now?”");
    expect(out).toContain("Option 2: steamed broccoli");
    // the two lines that send to the warnings on fasting and on psilocybin
    expect(out.match(/class="rd-note"/g)).toHaveLength(2);
    expect(out).not.toMatch(/class="rd-note">[^<]*(“|Option|After completing)/);
  });

  it("puts a name on its own line whenever words follow it, short or long", () => {
    const out = html(
      list([
        { head: "Reflection", text: "journaling" },
        { head: "Meditation", text: "x".repeat(80) },
        { head: "Only a name", text: "" },
        { text: "No name" },
      ]),
    );
    expect(out.match(/<li class="rd-named">/g)).toHaveLength(2);
    expect(out.match(/<li>/g)).toHaveLength(2);
    // every list of both books follows it
    for (const book of [short, full] as unknown as Book[])
      for (const c of book.chapters)
        for (const b of c.blocks) {
          if (b.kind !== "list" || b.entries) continue;
          const named = b.items.filter((i) => i.head && i.text).length;
          const signed = (html(b).match(/<li[^>]*class="rd-signed"/g) ?? []).length;
          const set = (html(b).match(/<li[^>]*class="rd-named"/g) ?? []).length;
          expect(set + signed, `${c.id}: ${b.title ?? b.items[0].head}`).toBeGreaterThanOrEqual(
            named,
          );
        }
  });

  it("sets a sentence above a list as a sentence, a name as a heading", () => {
    const formal = blocksOf(short, "develop-formal-spiritual-practice");
    const sentence = html(formal[4]);
    expect(sentence).toContain(
      '<p class="rd-leadin">A well-rounded spiritual practice may combine any of the elements:</p>',
    );
    expect(sentence).not.toContain("rd-label");
    expect(html(formal[5])).toContain('<h2 class="rd-label">Morning and Evening:</h2>');
    // on the drawing the words keep the one voice of the card
    expect(html(formal[4], true)).toContain('<p class="rd-label">');
  });
});

describe("a short name in the text", () => {
  it("is a link to its session in step 4 of the morning practice, and nowhere else", () => {
    const id = "develop-formal-spiritual-practice";
    const steps = blocksOf(short, id)[9];
    const read = (links: ReturnType<typeof nameLinks>) =>
      renderToStaticMarkup(
        createElement(
          NameLinks.Provider,
          { value: links },
          createElement(BlockView, { block: steps, book: "short" }),
        ),
      );
    const linked = read(nameLinks("short", id));
    expect(linked).toContain(
      'two rounds of <a href="/ksiazki/short/activation-sessions#b3">DMT</a> breathing',
    );
    expect(linked.match(/<a /g)).toHaveLength(1);
    const words = (s: string) => s.replace(/<[^>]+>/g, "");
    expect(words(linked)).toBe(words(read([])));
  });
});
