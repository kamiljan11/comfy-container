import { createHash } from "node:crypto";
import { z } from "zod";
import type { Lang } from "../i18n";
import type { Post, PostBody } from "../data/posts";
import {
  LANGS,
  words,
  claimNumbers,
  copySources,
  hasTerm,
  placesToExplain,
  plainParts,
  plainText,
  readerText,
} from "./blogText.ts";

/**
 * The receipt of a blog post: proof that its search phrase, facts, language and cold readers were
 * done on the text that is published. docs/BLOG.md is the procedure, scripts/blog-receipt.mjs
 * writes the file, src/data/posts.test.ts refuses a post without a valid one. Tests and the script
 * only: it needs Node's crypto, so no page may import it.
 */

/** Copied words allowed against a guest article or a film's description (quotes and names repeat). */
export const MAX_COPIED = 0.2;
/** Share of the words that may change after the cold reader before somebody has to read again. */
export const MAX_CHANGED = 0.2;
/** Share of the words that may change in a post without a receipt: a correction, not new claims. */
export const MAX_CORRECTED = 0.1;
/** A source read longer ago than this before the seal is read again. */
export const MAX_FACT_AGE_DAYS = 30;

/** Fewer words than this and a source was not read: a consent page, an empty file. */
export const MIN_SOURCE_WORDS = 30;
/** A whole web page has a menu and a footer too: with fewer words the article is not on it. */
export const MIN_PAGE_WORDS = 300;
/** Sites that refuse scripts: a person or an agent with a browser opens the address and says so. */
export const REFUSES_SCRIPTS: readonly number[] = [401, 403];

const day = z.iso.date();
const said = (min: number) => z.string().trim().min(min);

const factSchema = z.object({
  /** word for word from the article */
  quote: said(3),
  /** an address, "own" (Kamil's own measurement) or "example" (a made-up number in a sample) */
  source: z.union([z.url({ protocol: /^https?$/ }), z.enum(["own", "example"])]),
  /** what the source says; for "own" where the number comes from */
  says: said(10),
  read: day,
  /** what the address answered when the script opened it */
  status: z.number().int().optional(),
  /** the site refuses scripts and somebody opened the page in a browser */
  byHand: z.literal(true).optional(),
});

const readerSchema = z.object({
  by: said(3),
  date: day,
  /** short hashes of the parts this reader saw, to tell how much changed since */
  parts: z.array(z.string().regex(/^[0-9a-f]{10}:\d+$/)).min(1),
  understood: said(40),
  /** what somebody who never saw the film takes away from the text alone */
  takeaway: said(20),
  /** every word, abbreviation, number or picture the reader could not understand */
  terms: z.array(
    z.object({
      term: said(1),
      why: said(5),
      /** words of the article that explain it, or true when the term is gone from the text */
      explained: said(10).optional(),
      removed: z.literal(true).optional(),
    }),
  ),
  stops: z.array(z.object({ quote: said(3), why: said(5), answer: said(5) })),
  next: z.array(z.object({ phrase: said(3), answer: said(5) })).min(1),
});

const languageSchema = z.object({
  /** kind of tell -> how many the checker found */
  tells: z.record(z.string(), z.number()),
  /** kind of tell -> why it stays */
  kept: z.record(z.string(), said(10)),
});

const perLang = <T extends z.ZodType>(s: T) => z.object({ pl: s, en: s });

export const receiptSchema = z.strictObject({
  slug: z.string(),
  /** what somebody types into the search engine to land on this article */
  phrase: said(3),
  /** what that person wants to get, in one line */
  intent: said(15),
  by: said(3),
  started: day,
  facts: z.array(factSchema).min(1),
  language: perLang(languageSchema).extend({ hash: z.string(), date: day }),
  readers: perLang(readerSchema),
  overlap: z.object({
    hash: z.string(),
    date: day,
    against: z.array(
      z.object({
        name: z.string(),
        /** how many words of the source were compared */
        words: z.number().int().min(MIN_SOURCE_WORDS),
        share: z.number().min(0).max(1),
        /** the text came from a file (--text), not from the address */
        fromFile: z.literal(true).optional(),
      }),
    ),
  }),
  seal: z.object({ hash: z.string(), by: said(3), date: day }),
});

export type Receipt = z.infer<typeof receiptSchema>;
export type Fact = z.infer<typeof factSchema>;
export type Reader = z.infer<typeof readerSchema>;

/** JSON with sorted keys, so that moving a field in posts.ts does not void a receipt. */
function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (v && typeof v === "object")
    return `{${Object.entries(v)
      .filter(([, x]) => x !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([k, x]) => `${JSON.stringify(k)}:${canonical(x)}`)
      .join(",")}}`;
  return JSON.stringify(v);
}

const sha = (text: string, length = 64) =>
  createHash("sha256").update(text).digest("hex").slice(0, length);

/** Hash of everything a reader gets from the post, the addresses it sends them to included. */
export function postHash(post: Post): string {
  return sha(
    canonical({
      body: post.body,
      external: post.external,
      repo: post.repo,
      cover: post.cover.alt,
    }),
  );
}

/** Every sentence of a plain text as "short hash:number of words", so one changed sentence is not a changed paragraph. */
export const partHashes = (text: string): string[] =>
  text
    .split(/\n|(?<=[.!?:])\s+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => `${sha(t, 10)}:${words(t).length}`);

const size = (parts: readonly string[]) =>
  parts.reduce((sum, p) => sum + Number(p.split(":")[1]), 0);

/** Share of the words that are new since the text was seen, or gone from it, the larger one. */
export function changedShare(text: string, seen: readonly string[]): number {
  const now = partHashes(text);
  const [before, after] = [new Set(seen), new Set(now)];
  return Math.max(
    size(now.filter((p) => !before.has(p))) / size(now),
    size(seen.filter((p) => !after.has(p))) / size(seen),
  );
}

const ageDays = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;

/** Whether a source was really opened, in words; empty = yes. */
export function sourceProblem(f: Pick<Fact, "source" | "status" | "byHand">): string {
  if (!f.source.startsWith("http")) return "";
  if (f.status === undefined) return `${f.source} was not opened`;
  if (f.status >= 200 && f.status < 300) return "";
  if (!REFUSES_SCRIPTS.includes(f.status)) return `${f.source} answers ${f.status}`;
  return f.byHand
    ? ""
    : `${f.source} refuses scripts (${f.status}): open it in a browser, then add --by-hand ${f.source}`;
}

// words that carry no subject; a phrase of these alone cannot be checked
const FILLER = new Set(
  "a i o u w z do na od po za ze we co to jak czy jest się dla the an of in is for how what".split(
    " ",
  ),
);

/**
 * What is wrong with the search phrase of a post: each word has to be in the search title or in the
 * description. Polish endings change ("firma", "firmie"), so the beginning of a word is enough;
 * words of up to three letters ("AI", "MCP") have to be there as they are.
 */
export function phraseProblems(phrase: string, body: PostBody): string[] {
  const seen = words(`${body.seoTitle ?? body.title} ${body.description}`);
  const wanted = words(phrase).filter((w) => !FILLER.has(w));
  if (wanted.length === 0) return [`phrase: "${phrase}" names no subject`];
  const has = (w: string) =>
    w.length <= 3
      ? seen.includes(w)
      : seen.some((x) => x.startsWith(w.slice(0, Math.min(5, w.length - 1))));
  return wanted
    .filter((w) => !has(w))
    .map((w) => `phrase: "${w}" is neither in the search title nor in the description`);
}

/** Numbers of the text that no fact of the same paragraph covers. */
export function looseNumbers(body: PostBody, facts: readonly Fact[]): string[] {
  return plainParts(body).flatMap((part) => {
    const covered = new Set(
      facts.filter((f) => part.includes(f.quote)).flatMap((f) => claimNumbers(f.quote)),
    );
    const loose = [...new Set(claimNumbers(part))].filter((n) => !covered.has(n));
    return loose.length ? [`${loose.join(", ")} in "${part.slice(0, 70)}"`] : [];
  });
}

function factProblems(post: Post, r: Receipt): string[] {
  const whole = LANGS.map((l) => plainText(post.body[l])).join("\n");
  const out = r.facts.flatMap((f) => {
    const name = `"${f.quote.slice(0, 60)}"`;
    const bad: string[] = [];
    if (!whole.includes(f.quote)) bad.push(`facts: ${name} is not in the article any more`);
    if (f.read > r.seal.date) bad.push(`facts: ${name} was read after the seal`);
    if (ageDays(f.read, r.seal.date) > MAX_FACT_AGE_DAYS)
      bad.push(
        `facts: the source of ${name} was read more than ${MAX_FACT_AGE_DAYS} days before the seal`,
      );
    return bad;
  });
  for (const p of new Set(r.facts.map(sourceProblem))) if (p) out.push(`facts: ${p}`);
  for (const l of LANGS)
    for (const n of looseNumbers(post.body[l], r.facts))
      out.push(`facts (${l}): no source for ${n}`);
  if (!r.facts.some((f) => f.source.startsWith("http")))
    out.push("facts: at least one needs a source with an address");
  return out;
}

function languageProblems(r: Receipt, hash: string): string[] {
  const out = r.language.hash === hash ? [] : ["language: the text changed after the check"];
  for (const l of LANGS)
    for (const [kind, n] of Object.entries(r.language[l].tells))
      if (n > 0 && !r.language[l].kept[kind])
        out.push(`language (${l}): ${n} x ${kind}, fix the text or say why it stays`);
  return out;
}

/** Terms a cold reader did not understand and that today's text still leaves unexplained. */
export function termProblems(body: PostBody, terms: Reader["terms"]): string[] {
  return terms.flatMap(({ term, explained, removed }) => {
    const gone = !hasTerm(readerText(body), term);
    if (gone) return [];
    if (removed) return [`"${term}" is still in the text`];
    if (!explained) return [`"${term}" is neither explained nor removed`];
    return placesToExplain(body, term).includes(explained)
      ? []
      : [
          `"${term}" is not explained where it first stands: "${explained}" is not in that paragraph`,
        ];
  });
}

function readerProblems(post: Post, r: Receipt): string[] {
  return LANGS.flatMap((l: Lang) => {
    const { parts, terms } = r.readers[l];
    const changed = changedShare(readerText(post.body[l]), parts);
    return [
      ...(changed > MAX_CHANGED
        ? [`reader (${l}): ${Math.round(changed * 100)}% of the text changed since the cold reader`]
        : []),
      ...termProblems(post.body[l], terms).map((p) => `reader (${l}): ${p}`),
    ];
  });
}

function overlapProblems(post: Post, r: Receipt, hash: string): string[] {
  const out = r.overlap.hash === hash ? [] : ["overlap: the text changed after the check"];
  for (const name of copySources(post)) {
    const found = r.overlap.against.find((a) => a.name === name);
    if (!found) out.push(`overlap: not compared with ${name}`);
    else if (found.share > MAX_COPIED)
      out.push(`overlap: ${Math.round(found.share * 100)}% is copied from ${name}`);
  }
  return out;
}

/** Everything wrong with a post's receipt, in plain words; empty = the post may be published. */
export function receiptProblems(post: Post, input: unknown): string[] {
  const parsed = receiptSchema.safeParse(input);
  if (!parsed.success)
    return parsed.error.issues.map((i) => `${i.path.join(".") || "receipt"}: ${i.message}`);
  const r = parsed.data;
  const hash = postHash(post);
  return [
    ...(r.slug === post.slug ? [] : [`slug: the receipt is for ${r.slug}`]),
    ...phraseProblems(r.phrase, post.body.pl),
    ...factProblems(post, r),
    ...languageProblems(r, hash),
    ...readerProblems(post, r),
    ...overlapProblems(post, r, hash),
    // the page and the sitemap say when the text last changed
    ...((post.updated ?? post.date) < r.seal.date
      ? [`updated: the text was sealed on ${r.seal.date}, later than the post says; set updated`]
      : []),
    ...(r.seal.hash === hash ? [] : ["seal: the text changed after the seal"]),
  ];
}

/** What a person or an agent reads when the check stops a post. */
export function receiptMessage(slug: string, problems: readonly string[]): string {
  return [
    `Blog post "${slug}" may not be published: docs/blog-receipts/${slug}.json`,
    ...problems.map((p) => `  - ${p}`),
    `Steps: docs/BLOG.md. What is left: npm run blog:receipt -- verify ${slug}`,
  ].join("\n");
}
