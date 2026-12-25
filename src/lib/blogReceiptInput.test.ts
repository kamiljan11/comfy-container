import { describe, expect, it } from "vitest";
import { htmlText, parseFacts, parseReader, youtubeDescription } from "./blogReceiptInput";

describe("parseFacts", () => {
  it("reads quote, source and what it says, and skips comments", () => {
    const { rows, problems } = parseFacts(
      "# facts\n40% osób | https://a.pl/x | the office says 40.3% | table 2\n\n12 minut | own | timed on my laptop",
    );
    expect(problems).toEqual([]);
    expect(rows).toEqual([
      { quote: "40% osób", source: "https://a.pl/x", says: "the office says 40.3% | table 2" },
      { quote: "12 minut", source: "own", says: "timed on my laptop" },
    ]);
  });

  it.each(["40% osób", "40% osób | wikipedia | it says forty", "40% osób | https://a.pl | yes"])(
    "refuses %s",
    (line) => {
      expect(parseFacts(line).problems).toHaveLength(1);
    },
  );

  it("refuses an empty file", () => {
    expect(parseFacts("# nothing\n").problems).toEqual(["no facts in the file"]);
  });
});

const ANSWER = `UNDERSTOOD: It explains a tool.
ALONE: I can pick the tool without the film.
TERM: "MCP" | an abbreviation nobody explained
ANSWER: explained: a small program that connects them
TERM: "co-work" | what is it
ANSWER: removed
STOP: "the words" | not clear who
ANSWER: named the person
NEXT: tool price
ANSWER: a post for later`;

describe("parseReader", () => {
  it("pairs every point with the author's answer", () => {
    expect(parseReader(ANSWER)).toEqual({
      problems: [],
      value: {
        understood: "It explains a tool.",
        takeaway: "I can pick the tool without the film.",
        terms: [
          {
            term: "MCP",
            why: "an abbreviation nobody explained",
            explained: "a small program that connects them",
          },
          { term: "co-work", why: "what is it", removed: true },
        ],
        stops: [{ quote: "the words", why: "not clear who", answer: "named the person" }],
        next: [{ phrase: "tool price", answer: "a post for later" }],
      },
    });
  });

  it("accepts a reader who did not stop, but not a missing STOP line", () => {
    const none = ANSWER.replace(/STOP:[^\n]*\nANSWER:[^\n]*/, "STOP: none");
    expect(parseReader(none).problems).toEqual([]);
    expect(parseReader(none.replace("STOP: none\n", "")).problems[0]).toMatch(/no STOP line/);
  });

  it("names a point without an answer and a line of another form", () => {
    expect(parseReader(ANSWER.replace("ANSWER: named the person\n", "")).problems).toEqual([
      'no ANSWER under STOP "the words"',
    ]);
    expect(parseReader(`${ANSWER}\nThanks!`).problems[0]).toMatch(/^"Thanks!"/);
    expect(parseReader("").problems).toHaveLength(5);
  });
});

it("refuses an article that is worth nothing without its film", () => {
  const { problems } = parseReader(
    ANSWER.replace(/ALONE: .*/, "ALONE: Nothing, it sends me to the film."),
  );
  expect(problems[0]).toMatch(/nothing without its film/);
});

it("htmlText keeps the words of a page only", () => {
  const html = `<style>p{}</style><script>let a = "x"</script><p>One&nbsp;<b>two</b> &amp; three</p>`;
  expect(htmlText(html).trim().split(/\s+/)).toEqual(["One", "two", "&", "three"]);
});

it("youtubeDescription reads the description, or nothing from a private film", () => {
  const html = String.raw`{"shortDescription":"Line \"one\"\nline two","isCrawlable":true}`;
  expect(youtubeDescription(html)).toBe('Line "one"\nline two');
  expect(youtubeDescription("<html>Private video</html>")).toBe("");
});

it("a term has two answers: the words that explain it, or gone", () => {
  const { problems } = parseReader(ANSWER.replace("ANSWER: removed", "ANSWER: everybody knows it"));
  expect(problems).toEqual([
    'TERM "co-work": answer "removed" or "explained: <words of the article>"',
  ]);
});
