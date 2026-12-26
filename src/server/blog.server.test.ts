import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POSTS, type Block, type Post } from "../data/posts";
import { nextCard, postCards, postsOut, readPost, today } from "./blog.server";

const post = (slug: string, date: string, blocks: Block[] = [], more: Partial<Post> = {}): Post => {
  const body = { title: `Title ${slug}`, description: `About ${slug}`, lead: "Lead", blocks };
  return { ...POSTS[0], early: undefined, slug, date, body: { pl: body, en: body }, ...more };
};
const slugs = (posts: readonly { slug: string }[]) => posts.map((p) => p.slug);

/** What a visitor finds at this very moment, whatever the clock of the laptop or of CI says. */
function at(moment: string, posts: readonly Post[]) {
  vi.useFakeTimers({ now: Date.parse(moment) });
  return slugs(postsOut(today(), posts));
}

describe("a post dated ahead", () => {
  afterEach(() => vi.useRealTimers());

  it.each([
    // Poland is one hour ahead of UTC in winter and two in summer
    ["a day in winter", "2027-01-14", "2027-01-13T23:00:00Z"],
    ["a day in summer", "2027-07-01", "2027-06-30T22:00:00Z"],
    ["the Sunday the clocks go forward", "2027-03-28", "2027-03-27T23:00:00Z"],
    ["the day after it", "2027-03-29", "2027-03-28T22:00:00Z"],
    ["the Sunday the clocks go back", "2027-10-31", "2027-10-30T22:00:00Z"],
    ["the day after it", "2027-11-01", "2027-10-31T23:00:00Z"],
    ["New Year's Day", "2027-01-01", "2026-12-31T23:00:00Z"],
  ])("%s (%s) is there from midnight in Poland, %s", (_name, date, midnight) => {
    const posts = [post("waits", date)];
    const justBefore = new Date(Date.parse(midnight) - 1).toISOString();
    expect(at(justBefore, posts)).toEqual([]);
    expect(at(midnight, posts)).toEqual(["waits"]);
    // and it stays
    expect(at("2030-01-01T00:00:00Z", posts)).toEqual(["waits"]);
  });

  it("does not hold up the posts that are out, and joins them as the newest", () => {
    const posts = [
      post("old", "2026-05-01"),
      post("waits", "2027-01-14"),
      post("new", "2026-12-13"),
    ];
    expect(slugs(postsOut("2027-01-13", posts))).toEqual(["new", "old"]);
    expect(slugs(postsOut("2027-01-14", posts))).toEqual(["waits", "new", "old"]);
  });

  it("has no card and no page", async () => {
    const posts = [post("waits", "2027-01-14")];
    expect(postCards("2027-01-13", posts)).toEqual([]);
    expect(await readPost("waits", "2027-01-13", { posts })).toBeNull();
    expect(slugs(postCards("2027-01-14", posts))).toEqual(["waits"]);
    expect((await readPost("waits", "2027-01-14", { posts }))?.body.pl.lead).toBe("Lead");
  });

  it("is told apart from a post that never existed by nothing: both are null", async () => {
    expect(await readPost("no-such-post", "2030-01-01")).toBeNull();
  });
});

describe("the one post that was public before the date decided", () => {
  it("is the free guide and nothing else", () => {
    expect(slugs(POSTS.filter((p) => p.early))).toEqual(["claude-od-zera-darmowy-kurs"]);
  });

  it("stands on the site before its date", async () => {
    expect(slugs(postsOut("2026-12-24"))).toContain("claude-od-zera-darmowy-kurs");
    expect((await readPost("claude-od-zera-darmowy-kurs", "2026-12-24"))?.date).toBe("2026-12-29");
  });
});

describe("postCards", () => {
  it("carries what a card shows and none of the text of the post", () => {
    const [card] = postCards("2027-01-01", [
      post("a", "2026-01-01", [{ t: "p", text: "The text itself" }], {
        external: { url: "https://x.pl/a", source: "X" },
        repo: "https://github.com/x",
      }),
    ]);
    expect(card).toEqual({
      slug: "a",
      date: "2026-01-01",
      external: { url: "https://x.pl/a", source: "X" },
      cover: POSTS[0].cover,
      body: {
        pl: { title: "Title a", description: "About a" },
        en: { title: "Title a", description: "About a" },
      },
      film: false,
    });
  });

  it("says which posts show a film, also one that waits for its premiere", () => {
    const film: Block = { t: "youtube", id: "x", title: "X", poster: "/x.webp" };
    const cards = postCards("2027-01-01", [
      post("out", "2026-01-03", [film]),
      post("waits", "2026-01-02", [{ ...film, premiere: "2027-06-01T10:00:00Z" }]),
      post("none", "2026-01-01"),
    ]);
    expect(cards.map((c) => c.film)).toEqual([true, true, false]);
  });
});

describe("nextCard", () => {
  const posts = [post("a", "2026-01-01"), post("c", "2026-01-03"), post("b", "2026-01-02")];
  const next = (slug: string, day = "2027-01-01") => nextCard(slug, day, posts)?.slug ?? null;

  it("goes to the next older post, and from the oldest to the newest", () => {
    expect(["c", "b", "a"].map((s) => next(s))).toEqual(["b", "a", "c"]);
  });

  it("never names a post whose day has not come, nor the post itself", () => {
    expect(next("a", "2026-01-02")).toBe("b");
    expect(next("a", "2026-01-01")).toBeNull();
    expect(next("no-such-post")).toBeNull();
  });
});

describe("readPost and a paragraph about a film", () => {
  const blocks: Block[] = [
    { t: "p", text: "Before" },
    { t: "p", text: "[the film](https://www.youtube.com/shorts/one)", film: "one" },
    { t: "h2", id: "x", text: "After" },
  ];
  const read = (filmIsPublic: (id: string) => Promise<boolean>) =>
    readPost("a", "2027-01-14", { posts: [post("a", "2027-01-14", blocks)], filmIsPublic });

  it("leaves the paragraph out, in both languages, while the film is closed", async () => {
    const p = await read(() => Promise.resolve(false));
    for (const lang of ["pl", "en"] as const) {
      expect(p?.body[lang].blocks).toEqual([blocks[0], blocks[2]]);
    }
    expect(JSON.stringify(p)).not.toContain("youtube.com");
  });

  it("shows it where it stands once the film is open", async () => {
    expect((await read(() => Promise.resolve(true)))?.body.pl.blocks).toEqual(blocks);
  });

  it("asks once per film, and never for a post that names none", async () => {
    const ask = vi.fn(() => Promise.resolve(true));
    await read(ask);
    expect(ask.mock.calls).toEqual([["one"]]);
    ask.mockClear();
    await readPost("claude-autoshutdown", "2027-01-14", { filmIsPublic: ask });
    expect(ask).not.toHaveBeenCalled();
  });

  it("keeps the player of a closed film with its date, and drops the date once the film is out", async () => {
    const player: Block = {
      t: "youtube",
      id: "one",
      title: "the film",
      poster: "/p.webp",
      premiere: "2027-01-14T16:00:00Z",
    };
    const posts = [post("a", "2027-01-14", [player])];
    const blocks = async (open: boolean) =>
      (await readPost("a", "2027-01-14", { posts, filmIsPublic: () => Promise.resolve(open) }))
        ?.body.pl.blocks;
    expect(await blocks(false)).toEqual([player]);
    expect(await blocks(true)).toEqual([{ ...player, premiere: undefined }]);
  });

  it("leaves the data as it is: the next visitor may find the film open", async () => {
    const posts = [post("a", "2027-01-14", blocks)];
    await readPost("a", "2027-01-14", { posts, filmIsPublic: () => Promise.resolve(false) });
    expect(posts[0].body.pl.blocks).toEqual(blocks);
  });
});

describe("the posts stay on the server", () => {
  const SRC = join(process.cwd(), "src");
  const files = readdirSync(SRC, { recursive: true, encoding: "utf8" }).filter(
    (f) => /\.tsx?$/.test(f) && !/\.test\.ts$/.test(f),
  );
  // a value import, in any of its forms; `import type` is gone after the build
  const TAKES_POSTS =
    /(?:^|\n)(?:import(?! type )[^;]*?|export [^;]*?)from "[^"]*data\/posts(?:\.ts)?"/;
  const LOADS_POSTS = /import\("[^"]*data\/posts(?:\.ts)?"\)/;

  it("only this module reads them: a page that did would send every text to every browser", () => {
    const readers = files.filter((f) => {
      const source = readFileSync(join(SRC, f), "utf8");
      return TAKES_POSTS.test(source) || LOADS_POSTS.test(source);
    });
    expect(readers).toEqual(["server/blog.server.ts"]);
  });

  it("the pattern knows an import when it sees one", () => {
    expect(TAKES_POSTS.test('import { POSTS } from "../data/posts";')).toBe(true);
    expect(TAKES_POSTS.test('import {\n  POSTS,\n  type Post,\n} from "../data/posts";')).toBe(
      true,
    );
    expect(TAKES_POSTS.test('export { POSTS } from "./data/posts.ts";')).toBe(true);
    expect(LOADS_POSTS.test('const m = await import("../data/posts");')).toBe(true);
    expect(TAKES_POSTS.test('import type { Post } from "../data/posts";')).toBe(false);
  });
});
