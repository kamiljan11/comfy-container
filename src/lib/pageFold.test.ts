import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { en } from "../content/claude/en";
import { pl } from "../content/claude/pl";
import {
  asQuestions,
  closeFold,
  firstSentence,
  FOLD_QUERY,
  gistOf,
  isLongList,
  lastAbove,
  revealId,
} from "./pageFold";

describe("the line under a folded title", () => {
  it("is the first sentence, and does not stop inside a version number or at a very short one", () => {
    expect(firstSentence("Version 1.7.0 went through six rounds of review. Then it shipped.")).toBe(
      "Version 1.7.0 went through six rounds of review.",
    );
    expect(
      firstSentence("Wersja 1.8.0. Przez tygodnie każde ryzyko dostawało bramkę. Potem."),
    ).toBe("Wersja 1.8.0. Przez tygodnie każde ryzyko dostawało bramkę.");
    expect(firstSentence("one sentence without an end")).toBe("one sentence without an end");
  });

  it("exists for every section in both languages and says only what the section says", () => {
    for (const c of [en, pl]) {
      for (const s of c.sections) {
        const caption = s.figure && c.figures[s.figure].caption;
        const gist = gistOf(s, caption);
        expect(gist.length, s.id).toBeGreaterThan(20);
        const words = JSON.stringify([s, caption]);
        for (const piece of gist.split(" · ")) {
          const start = JSON.stringify(piece.slice(0, 20)).slice(1, -1);
          expect(words, `${s.id}: ${piece}`).toContain(start);
        }
      }
    }
  });
});

it("folds a list of four points or more, and keeps every word of it", () => {
  const items = ["a:", "b:", "c.", "d"].map((label) => ({ label, body: `text ${label}` }));
  expect(isLongList(items)).toBe(true);
  expect(isLongList(items.slice(1))).toBe(false);
  expect(asQuestions(items).map((i) => i.label)).toEqual(["a", "b", "c", "d"]);
  expect(asQuestions(items).map((i) => i.body)).toEqual(items.map((i) => i.body));
});

it("names the part whose top is the last one above the line", () => {
  expect(lastAbove([400, 900], 300)).toBe(-1);
  expect(lastAbove([-500, 300, 900], 300)).toBe(1);
  expect(lastAbove([], 300)).toBe(-1);
});

it("uses the same query as the phone block of site.css", () => {
  const css = readFileSync("src/site.css", "utf8");
  const [narrow, sideways] = FOLD_QUERY.split(", ");
  expect(css).toContain(`@media screen and ${narrow}, screen and ${sideways} {`);
});

type Fake = {
  open: boolean;
  parentElement: { closest: () => Fake | null } | null;
  querySelector: () => unknown;
};
const fold = (parent: Fake | null, summary: unknown = null): Fake => ({
  open: false,
  parentElement: { closest: () => parent },
  querySelector: () => summary,
});

describe("revealId", () => {
  const doc = (el: unknown) => ({ getElementById: () => el as HTMLElement | null });

  it("opens the fold and the one around it, and shows the title", () => {
    const outer = fold(null);
    const inner = fold(outer);
    const summary = { scrollIntoView: vi.fn(), focus: vi.fn() };
    const el = { closest: (q: string) => (q === "summary" ? summary : inner) };
    expect(revealId("review", doc(el), { focus: true })).toBe(true);
    expect([inner.open, outer.open]).toEqual([true, true]);
    expect(summary.scrollIntoView).toHaveBeenCalledOnce();
    expect(summary.focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("leaves an id outside every fold, a missing one and an empty one to the browser", () => {
    expect(revealId("part-2", doc({ closest: () => null }))).toBe(false);
    expect(revealId("missing", doc(null))).toBe(false);
    expect(revealId("", doc({ closest: () => fold(null) }))).toBe(false);
  });
});

describe("closeFold", () => {
  const closing = (top: number) => {
    const summary = {
      getBoundingClientRect: () => ({ top }),
      scrollIntoView: vi.fn(),
      focus: vi.fn(),
    };
    const f = { ...fold(null, summary), open: true };
    closeFold(f as unknown as HTMLDetailsElement);
    expect(f.open).toBe(false);
    expect(summary.focus).toHaveBeenCalledOnce();
    return summary.scrollIntoView.mock.calls.length;
  };
  it("brings the title back when it is above the screen or under the header, and only then", () => {
    expect(closing(-900)).toBe(1);
    expect(closing(20)).toBe(1);
    expect(closing(300)).toBe(0);
  });
});
