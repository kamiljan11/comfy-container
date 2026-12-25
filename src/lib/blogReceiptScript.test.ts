// The script behind docs/BLOG.md, run as a person runs it: exit codes, sources that do not open, a
// checker that changed, the way of a whole receipt. No internet: a server on this machine answers.
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { POSTS } from "../data/posts";
import { searchTitle } from "./blogSeo";
import { LANGS, claimNumbers, copySources, plain, plainParts, plainText } from "./blogText";

const TIMEOUT = 60_000;
const post = POSTS.find((p) => p.external) ?? POSTS[0];
const phrase = searchTitle(post).split(" ").slice(0, 2).join(" ");

let dir = "";
let server: Server;
let base = "";
const at = (name: string) => join(dir, name);
const file = (name: string, text: string): string => {
  writeFileSync(at(name), text);
  return at(name);
};

const run = (args: string[], checker = "clean.py", more: Record<string, string> = {}) =>
  new Promise<{ code: number; out: string }>((resolve) => {
    const env = {
      ...process.env,
      BLOG_RECEIPTS_DIR: dir,
      HUMANIZER_CHECK: at(checker),
      LANGUAGE_TOOL_CHECK: at("lt.py"),
      // the day the post last changed: a seal of a later day would ask for a new `updated`
      NODE_OPTIONS: `--import ${pathToFileURL(join(process.cwd(), "e2e/server-clock.mjs")).href}`,
      SERVER_TIME: `${post.updated ?? post.date}T12:00:00Z`,
      ...more,
    };
    execFile("node", ["scripts/blog-receipt.mjs", ...args], { env }, (error, stdout, stderr) =>
      resolve({ code: error ? Number(error.code) : 0, out: stdout + stderr }),
    );
  });
const step = (name: string, ...rest: string[]) => run([name, post.slug, ...rest]);

/** One fact per paragraph that has a number, all from the same address. */
const factLines = (url: string): string =>
  LANGS.flatMap((l) => plainParts(post.body[l]))
    .filter((t) => claimNumbers(t).length > 0)
    .map((t) => `${t} | ${url} | the source says the same number`)
    .join("\n") || `${post.body.pl.title} | ${url} | the source says the same`;

const answer = (quote: string, term: string, termAnswer: string) =>
  `UNDERSTOOD: The article says what happened and what a reader can do about it today.
ALONE: What happened and what I can do about it, without any film.
TERM: "${term}" | nobody says what it is
ANSWER: ${termAnswer}
STOP: "${quote}" | not clear enough
ANSWER: stays as it is
NEXT: the same subject
ANSWER: a later post`;

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "blog-receipt-test-"));
  const checker = (json: string) => `print('''${json}''')\n`;
  file("clean.py", checker('{"hard_tells": {}, "review_candidates": {}}'));
  file("tell.py", checker('{"hard_tells": {"dash": 2}, "review_candidates": {"dash": ["a"]}}'));
  const spelling = '{"uwagi": [{"regula": "MORFOLOGIK_RULE_PL_PL", "blad": "toRzeszów"}]}';
  file("lt.py", checker(spelling));
  file("changed.py", checker('{"verdict": "CLEAN"}'));
  server = createServer((req, res) => {
    res.statusCode = Number(req.url?.slice(1)) || 200;
    res.end("ok");
  });
  return new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
      resolve();
    });
  });
});

afterAll(() => {
  server.close();
  rmSync(dir, { recursive: true });
});

describe("blog-receipt.mjs", () => {
  it(
    "ends with 2 when the call is wrong",
    async () => {
      const calls = await Promise.all([run(["nothing"]), run(["verify", "no-such-post"])]);
      expect(calls.map((c) => c.code)).toEqual([2, 2]);
      expect(calls[1].out).toContain('no post "no-such-post"');
    },
    TIMEOUT,
  );

  it(
    "takes a post from no receipt to a valid one and stops at every bad step",
    async () => {
      expect(await step("verify")).toMatchObject({ code: 1 });
      expect((await step("facts", "x")).code).toBe(2);
      const who = ["--by", "a test"];
      expect((await step("start", "--phrase", phrase, ...who)).out).toContain(
        "--intent is missing",
      );
      const intent = ["--intent", "wants to know what happened"];
      const start = (words: string) => step("start", "--phrase", words, ...intent, ...who);
      expect((await start("hodowla jedwabników")).out).toContain("neither in the search title");
      expect(await start(phrase)).toMatchObject({ code: 0 });

      // sources: dead, busy, refusing scripts, not in the text, no number covered
      const facts = (name: string, status: number) => file(name, factLines(`${base}/${status}`));
      const bad = await Promise.all([
        step("facts", facts("f404", 404)),
        step("facts", facts("f429", 429)),
        step("facts", facts("f403", 403)),
        step("facts", file("fx", `words nobody wrote | ${base}/200 | says something else`)),
      ]);
      expect(bad.map((b) => b.code)).toEqual([1, 1, 1, 1]);
      expect(bad[0].out).toContain("answers 404");
      const nowhere = file("fn", factLines("http://127.0.0.1:1/x"));
      expect(await step("facts", nowhere)).toMatchObject({ code: 1 });
      expect((await step("facts", nowhere)).out).toContain("did not open");
      const own = file("fo", factLines("own"));
      expect((await step("facts", own)).out).toContain("needs a source with an address");
      expect(bad[2].out).toContain("--by-hand");
      expect(bad[3].out).toContain("not in the article word for word");
      expect(await step("facts", at("f403"), "--by-hand", `${base}/403`)).toMatchObject({
        code: 0,
      });
      expect(await step("facts", facts("f200", 200))).toMatchObject({ code: 0 });
      // later, without a file: the addresses are opened again, but nobody read them, so the day stays
      const path = at(`${post.slug}.json`);
      const old = JSON.parse(readFileSync(path, "utf8"));
      for (const f of old.facts) f.read = "2026-01-02";
      writeFileSync(path, JSON.stringify(old));
      expect(await step("facts")).toMatchObject({ code: 0 });
      expect(JSON.parse(readFileSync(path, "utf8")).facts[0].read).toBe("2026-01-02");
      const readDay = () => JSON.parse(readFileSync(path, "utf8")).facts[0].read;
      expect(await step("facts", at("f200"))).toMatchObject({ code: 0 });
      expect(readDay()).toBe("2026-01-02");
      expect(await step("facts", "--read-again")).toMatchObject({ code: 0 });
      expect(readDay()).not.toBe("2026-01-02");

      // language: a checker that changed is an error, a tell needs a reason
      const language = (checker: string, ...keep: string[]) =>
        run(["language", post.slug, ...keep], checker);
      expect((await language("changed.py")).code).toBe(2);
      expect((await language("missing.py")).code).toBe(2);
      expect(await language("tell.py")).toMatchObject({ code: 1 });
      const keep = [
        "--keep",
        "pl:dash=a quoted title",
        "--keep",
        "pl:lt_spelling=the name of the portal",
        "--keep",
        "en:dash=a quoted title",
      ];
      expect(await language("tell.py", ...keep)).toMatchObject({ code: 0 });

      // the reason holds for the two that were there, not for more of the same
      file("more.py", readFileSync(at("tell.py"), "utf8").replace(": 2", ": 3"));
      expect(await language("tell.py")).toMatchObject({ code: 0 });
      expect((await language("more.py")).out).toContain("3 x dash");

      // readers: only words that the reader saw
      for (const l of LANGS) {
        expect((await step("prompt", l, at(`read-${l}`))).code).toBe(0);
        const { title } = post.body[l];
        const lead = plain(post.body[l].lead);
        const term = lead.split(" ")[0];
        const save = (quote: string, name: string, how: string) =>
          step("reader", l, file("a", answer(quote, name, how)), "--read", at(`read-${l}`), ...who);
        const explained = `explained: ${lead}`;
        expect((await save("words nobody wrote", term, explained)).out).toContain("is not in the");
        expect((await save(title, "zzz", explained)).out).toContain('"zzz" is not in the article');
        expect((await save(title, term, "removed")).out).toContain("still in the text");
        expect(await save(title, term, explained)).toMatchObject({ code: 0 });
      }

      // copies: nothing to compare with is not "0% copied"
      const overlap = (text: string) =>
        step("overlap", ...copySources(post).flatMap((s) => ["--text", `${s}=${file("t", text)}`]));
      expect((await overlap("")).out).toContain("nothing was compared");
      expect((await overlap(plainText(post.body.pl))).out).toContain("100% copied");
      expect((await step("seal", ...who)).code).toBe(1);
      expect(await overlap("other words ".repeat(40))).toMatchObject({ code: 0 });

      expect(await step("seal", ...who)).toMatchObject({ code: 0 });
      expect(await step("verify")).toMatchObject({ code: 0 });
      const saved = JSON.parse(readFileSync(at(`${post.slug}.json`), "utf8"));
      expect(saved.overlap.against[0]).toMatchObject({ share: 0, fromFile: true });
      expect(saved.facts[0]).toMatchObject({ status: 200 });
      expect(saved.language.pl).toEqual({
        tells: { dash: 2, lt_spelling: 1 },
        kept: { dash: "a quoted title", lt_spelling: "the name of the portal" },
      });
      expect(saved.language.en.tells).toEqual({ dash: 2 });
    },
    TIMEOUT,
  );

  it(
    "does not take a page it could not read for one without copies",
    async () => {
      // stands in for the internet: the script's own fetch gives this answer
      file(
        "fetch.mjs",
        "globalThis.fetch = async () => new Response(process.env.BODY, { status: Number(process.env.STATUS) });",
      );
      const film = POSTS.find((p) => copySources(p).some((s) => s.startsWith("youtube:")));
      const receiptOf = (slug: string) => {
        const intent = "wants to know what happened";
        file(`${slug}.json`, JSON.stringify({ slug, phrase: "x", intent, by: "test" }));
        return (BODY: string, STATUS: string) =>
          run(["overlap", slug], "clean.py", {
            NODE_OPTIONS: `--import ${pathToFileURL(at("fetch.mjs")).href}`,
            BODY,
            STATUS,
          });
      };
      const guest = receiptOf(post.slug);
      const tube = receiptOf(film?.slug ?? "");
      const outs = await Promise.all([
        guest("server error", "500"),
        guest("<p>We use cookies. Accept?</p>", "200"),
        guest(`<p>${"other words ".repeat(300)}</p>`, "200"),
        tube("slow down", "429"),
        tube("<html>Private video</html>", "200"),
      ]);
      expect(outs.map((o) => o.code)).toEqual([1, 1, 0, 1, 1]);
      expect(outs[0].out).toContain("answers 500");
      expect(outs[1].out).toContain("the article is not among them");
      expect(outs[3].out).toContain("YouTube answers 429");
      expect(outs[4].out).toContain("no description to read");
    },
    TIMEOUT,
  );
});
