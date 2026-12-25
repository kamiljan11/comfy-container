import { describe, expect, it } from "vitest";
import type { Post } from "../data/posts";
import {
  changedShare,
  partHashes,
  phraseProblems,
  postHash,
  receiptMessage,
  receiptProblems,
  type Receipt,
} from "./blogReceipt";
import { readerText } from "./blogText";

const paragraphs = (lang: string) =>
  Array.from({ length: 10 }, (_, i) => ({ t: "p" as const, text: `${lang} paragraph ${i}.` }));

const post = (): Post => ({
  slug: "a-post",
  date: "2026-12-24",
  related: ["b-post"],
  external: { url: "https://portal.pl/x", source: "Portal" },
  cover: { src: "/blog/a/c.webp", width: 1200, height: 630, alt: { pl: "", en: "" } },
  body: {
    pl: {
      title: "Ilu Polaków używa AI",
      description: "Opis",
      lead: "Ponad 40% osób używa AI.",
      blocks: paragraphs("pl"),
    },
    en: { title: "Title", description: "Text", lead: "Lead", blocks: paragraphs("en") },
  },
});

const receipt = (p: Post): Receipt => {
  const hash = postHash(p);
  const date = "2026-12-24";
  const lang = { tells: {}, kept: {} };
  const reader = (l: "pl" | "en") => ({
    by: "fresh agent",
    date,
    parts: partHashes(readerText(p.body[l])),
    takeaway: "How many people use AI and where the number comes from.",
    understood: "The article says that many people use AI and what they can do.",
    terms: [{ term: "AI", why: "what is it", explained: "osób używa AI" }].slice(
      0,
      l === "pl" ? 1 : 0,
    ),
    stops: [{ quote: "Lead", why: "too short", answer: "stays, a teaser" }],
    next: [{ phrase: "ai w polsce", answer: "a post for later" }],
  });
  return {
    slug: p.slug,
    phrase: "ilu polaków używa ai",
    intent: "wants the number and its source",
    by: "test",
    started: date,
    facts: [
      {
        quote: "Ponad 40% osób",
        source: "https://stat.gov.pl/x",
        says: "40.3% used AI",
        status: 200,
        read: date,
      },
    ],
    language: { hash, date, pl: lang, en: lang },
    readers: { pl: reader("pl"), en: reader("en") },
    overlap: { hash, date, against: [{ name: "https://portal.pl/x", words: 900, share: 0.05 }] },
    seal: { hash, by: "test", date },
  };
};

const after = (change: (p: Post, r: Receipt) => void): string => {
  const p = post();
  const r = receipt(p);
  change(p, r);
  return receiptProblems(p, r).join("\n");
};

describe("receiptProblems", () => {
  it("accepts a complete receipt of the same text", () => {
    expect(after(() => {})).toBe("");
  });

  it("is not voided by the order of the fields or by changes outside the text", () => {
    const p = post();
    const { title, ...rest } = p.body.pl;
    const moved = { ...p, related: [], body: { en: p.body.en, pl: { ...rest, title } } };
    expect(postHash(moved)).toBe(postHash(p));
  });

  it.each(["pl", "en"] as const)("one edited word (%s) voids every check of the text", (l) => {
    const out = after((p) => {
      p.body[l].lead += " x";
    });
    expect(out).toMatch(/seal: the text changed/);
    expect(out).toMatch(/language: the text changed/);
    expect(out).toMatch(/overlap: the text changed/);
    // small edits do not call the cold reader back
    expect(out).not.toMatch(/reader/);
  });

  it("asks for a new reader when more than a fifth of the text is new", () => {
    const out = after((p) => {
      p.body.pl.blocks = p.body.pl.blocks.map((b, i) =>
        i < 5 && b.t === "p" ? { ...b, text: `new text ${i}.` } : b,
      );
    });
    expect(out).toMatch(/reader \(pl\): \d+% of the text changed/);
  });

  it("names a number that has no source, and only in its own paragraph", () => {
    expect(after((_, r) => (r.facts[0].quote = "Opis"))).toMatch(/no source for 40 in "Ponad 40%/);
    expect(
      after((p) => {
        p.body.pl.blocks[0] = { t: "p", text: "Znowu 40% osób." };
      }),
    ).toMatch(/no source for 40 in "Znowu/);
  });

  it("wants a quote that is in the text, a fresh source and one with an address", () => {
    expect(after((_, r) => (r.facts[0].quote = "Ponad 41% osób"))).toMatch(/not in the article/);
    expect(after((_, r) => (r.facts[0].read = "2026-11-01"))).toMatch(/more than 30 days/);
    expect(after((_, r) => (r.facts[0].read = "2026-12-25"))).toMatch(/after the seal/);
    expect(after((_, r) => (r.facts[0].source = "own"))).toMatch(/at least one needs a source/);
  });

  it("checks the numbers of the English text and of the search title too", () => {
    expect(after((p) => (p.body.en.lead = "Over 41% of people"))).toMatch(
      /\(en\): no source for 41/,
    );
    expect(after((p) => (p.body.pl.seoTitle = "Ilu Polaków używa AI: 55%"))).toMatch(
      /\(pl\): no source for 55/,
    );
  });

  it("wants every source opened, and by hand where the site refuses scripts", () => {
    expect(after((_, r) => delete r.facts[0].status)).toMatch(/was not opened/);
    expect(after((_, r) => (r.facts[0].status = 404))).toMatch(/answers 404/);
    expect(after((_, r) => (r.facts[0].status = 429))).toMatch(/answers 429/);
    expect(after((_, r) => (r.facts[0].status = 403))).toMatch(/refuses scripts \(403\)/);
    expect(after((_, r) => Object.assign(r.facts[0], { status: 403, byHand: true }))).toBe("");
  });

  it("wants the search phrase in the title or the description, in any grammatical form", () => {
    expect(after((_, r) => (r.phrase = "polakom używać ai"))).toBe("");
    expect(after((_, r) => (r.phrase = "polacy sztuczna inteligencja"))).toMatch(
      /phrase: "polacy" is neither[\s\S]*"sztuczna"[\s\S]*"inteligencja"/,
    );
  });

  it("takes a word in another form and a short word as it is, and wants a subject", () => {
    const body = { ...post().body.pl, title: "AI w małej firmie", description: "Ile to kosztuje" };
    expect(phraseProblems("ai w firma", body)).toEqual([]);
    expect(phraseProblems("mcp w firmie", body)).toHaveLength(1);
    expect(phraseProblems("co to jest", body)).toEqual(['phrase: "co to jest" names no subject']);
  });

  it("measures a change in words: one long new paragraph, or much text gone", () => {
    const p = post();
    const seen = partHashes(readerText(p.body.pl));
    expect(changedShare(readerText(p.body.pl), seen)).toBe(0);
    const long = { t: "p" as const, text: "nowe słowo ".repeat(200) };
    expect(
      changedShare(readerText({ ...p.body.pl, blocks: [...p.body.pl.blocks, long] }), seen),
    ).toBeGreaterThan(0.8);
    expect(changedShare(readerText({ ...p.body.pl, blocks: [] }), seen)).toBeGreaterThan(0.5);
  });

  it("one changed sentence of a long paragraph is a small change", () => {
    const sentences = Array.from({ length: 20 }, (_, i) => `Zdanie numer ${i} tego akapitu.`);
    const seen = partHashes(sentences.join(" "));
    sentences[3] = "Inne zdanie tego samego akapitu.";
    expect(changedShare(sentences.join(" "), seen)).toBeCloseTo(0.05);
  });

  it("a hash that is not one is refused, not read as no change", () => {
    expect(after((_, r) => (r.readers.pl.parts = ["x"]))).toMatch(/readers.pl.parts.0/);
  });

  it("wants every term explained where it first stands, or gone", () => {
    const term = (change: Partial<Receipt["readers"]["pl"]["terms"][number]>) =>
      after((_, r) => {
        r.readers.pl.terms = [{ term: "AI", why: "what is it", ...change }];
      });
    expect(term({})).toMatch(/"AI" is neither explained nor removed/);
    expect(term({ removed: true })).toMatch(/"AI" is still in the text/);
    // words of another paragraph do not count
    expect(term({ explained: "pl paragraph 3." })).toMatch(/not explained where it first stands/);
    expect(term({ explained: "osób używa AI" })).toBe("");
    expect(term({ term: "blockchain", removed: true })).toBe("");
  });

  it("wants the day of the last change to be true", () => {
    expect(after((p) => (p.date = "2026-12-01"))).toMatch(
      /^updated: the text was sealed on 2026-12-24/,
    );
    expect(after((p) => Object.assign(p, { date: "2026-12-01", updated: "2026-12-24" }))).toBe("");
  });

  it("the seal covers the address of the code and the text of the cover", () => {
    expect(after((p) => (p.repo = "https://github.com/x/y"))).toMatch(/seal/);
    expect(after((p) => (p.cover.alt.pl = "87% firm"))).toMatch(/seal/);
  });

  it("refuses a day that does not exist", () => {
    expect(after((_, r) => (r.facts[0].read = "2026-00-99"))).toMatch(/facts.0.read/);
  });

  it("wants a reason for every language tell that stays", () => {
    expect(after((_, r) => (r.language.pl = { tells: { dash: 2 }, kept: {} }))).toMatch(
      /language \(pl\): 2 x dash/,
    );
    expect(
      after((_, r) => (r.language.pl = { tells: { dash: 2 }, kept: { dash: "a quoted title" } })),
    ).toBe("");
  });

  it("refuses a copy of the guest article, or no comparison with it", () => {
    expect(after((_, r) => (r.overlap.against[0].share = 0.6))).toMatch(/60% is copied/);
    expect(after((_, r) => (r.overlap.against[0].words = 4))).toMatch(/overlap.against.0.words/);
    expect(after((_, r) => (r.overlap.against = []))).toMatch(/not compared with https:\/\/portal/);
  });

  it("names a missing step and the receipt of another post", () => {
    const p = post();
    const { readers: _, ...rest } = receipt(p);
    expect(receiptProblems(p, rest).join("\n")).toMatch(/^readers:/);
    expect(after((_p, r) => (r.slug = "other"))).toMatch(/the receipt is for other/);
    expect(receiptProblems(p, null)).toHaveLength(1);
  });

  it("wants an answer to every point of the reader", () => {
    expect(after((_, r) => (r.readers.en.stops[0].answer = ""))).toMatch(
      /readers.en.stops.0.answer/,
    );
  });
});

it("the message names the post, the reasons and the command", () => {
  const m = receiptMessage("a-post", ["there is no receipt"]);
  expect(m).toContain('"a-post" may not be published');
  expect(m).toContain("there is no receipt");
  expect(m).toContain("npm run blog:receipt -- verify a-post");
});
