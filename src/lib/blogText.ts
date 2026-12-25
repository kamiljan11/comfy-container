import type { Lang } from "../i18n";
import type { Block, Post, PostBody } from "../data/posts";

/**
 * A blog post as plain text, for the checks of docs/BLOG.md: what a reader sees, in reading order,
 * without the inline syntax. Pure, no Node modules. Imports carry ".ts" where they are values,
 * because plain Node runs this file too (scripts/blog-receipt.mjs).
 */

export const LANGS: readonly Lang[] = ["pl", "en"];

/** "[label](url)" -> "label", and no ` or ** around words. */
export function plain(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1");
}

/** The raw text of one block; a list has one per item. Code has none: a number in a command is not a claim. */
function blockTexts(b: Block): string[] {
  switch (b.t) {
    case "p":
    case "h2":
      return [b.text];
    case "list":
      return b.items;
    case "img":
      return [b.alt, b.caption];
    case "youtube":
      return [b.title];
    case "code":
      return [];
  }
}

const headTexts = (body: PostBody): string[] => [
  body.title,
  ...(body.seoTitle ? [body.seoTitle] : []),
  body.description,
];

/** Title, search title, description, lead, then every paragraph, heading, list item and caption, with markup. */
export function rawParts(body: PostBody): string[] {
  return [...headTexts(body), body.lead, ...body.blocks.flatMap(blockTexts)];
}

export function plainParts(body: PostBody): string[] {
  return rawParts(body).map(plain);
}

/** One paragraph per line: what the language and copy checks get. */
export function plainText(body: PostBody): string {
  return plainParts(body).join("\n");
}

/** The same for a cold reader: the copy boxes in their places, and pictures with what they show. */
export function readerText(body: PostBody): string {
  const blocks = body.blocks.flatMap((b) => {
    if (b.t === "code") return [`[a box with text to copy] ${b.code}`];
    if (b.t === "img") return [`[a picture: ${plain(b.alt)}] ${plain(b.caption)}`];
    if (b.t === "youtube") return [`[a film to play] ${b.title}`];
    return blockTexts(b).map(plain);
  });
  return [...headTexts(body), plain(body.lead), ...blocks].join("\n");
}

/**
 * Everything of one language that can be edited, addresses included: to tell whether a post is still
 * the old one. Not the cover: a new picture on the card changes nothing the text says, and in a short
 * teaser its description alone was a tenth of the words.
 */
export function editableText(post: Post, lang: Lang): string {
  const body = post.body[lang];
  return [
    ...rawParts(body),
    ...body.blocks.flatMap((b) => {
      if (b.t === "code") return [b.code];
      if (b.t === "img") return [b.src];
      return b.t === "youtube" ? [`film ${b.id}`] : [];
    }),
    `original ${post.external?.url ?? ""} code ${post.repo ?? ""}`,
  ].join("\n");
}

/** Whether a text has the term as a word of its own: "AI" is not in "maila". */
export function hasTerm(text: string, term: string): boolean {
  const [t, wanted] = [text.toLowerCase(), term.toLowerCase()];
  const inWord = (c: string | undefined) => c !== undefined && /[\p{L}\p{N}]/u.test(c);
  for (let at = t.indexOf(wanted); wanted && at >= 0; at = t.indexOf(wanted, at + 1))
    if (!inWord(t[at - 1]) && !inWord(t[at + wanted.length])) return true;
  return false;
}

/** The paragraphs that may explain a term: where it first stands, or, for a term of a picture or a heading, beside it. */
export function placesToExplain(body: PostBody, term: string): string {
  const units = [
    { prose: true, text: plain(body.lead) },
    ...body.blocks.map((b) => ({
      prose: b.t === "p" || b.t === "list",
      text: b.t === "code" ? b.code : blockTexts(b).map(plain).join("\n"),
    })),
  ];
  const has = (u: { text: string }) => hasTerm(u.text, term);
  const first = units.find((u) => u.prose && has(u));
  if (first) return first.text;
  const at = units.findIndex(has);
  if (at < 0) return "";
  const before = units
    .slice(0, at)
    .filter((u) => u.prose)
    .at(-1);
  const next = units.slice(at + 1).find((u) => u.prose);
  return [before?.text ?? "", next?.text ?? ""].join("\n");
}

const LINK = /\[[^\]]+\]\(([^)\s]+)\)/g;

/** Every link of the text, in order. */
export function links(body: PostBody): string[] {
  return rawParts(body).flatMap((t) => [...t.matchAll(LINK)].map((m) => m[1]));
}

/** The path of a link inside this site ("/claude", "/case-studies#x"), or null for other sites. */
export function sitePath(href: string): string | null {
  if (href.startsWith("/") && !href.startsWith("//")) return href.replace(/\?[^#]*/, "");
  const m = /^https:\/\/(?:www\.)?kamiljan\.com(\/[^?#]*)?(?:\?[^#]*)?(#.*)?$/.exec(href);
  return m ? (m[1] ?? "/") + (m[2] ?? "") : null;
}

// "1 500", "3,2", "2026"; the number in "Microsoft 365" is a name
const NUMBER =
  /(?<!(?:Microsoft|Office)[ \u00a0])(?<![\d.,])(?:\d{1,3}(?:[ \u00a0]\d{3})+(?:[.,]\d+)?|\d+(?:[.,]\d+)*)/g;
// one digit alone is prose ("3 rzeczy"); with one of these behind it, it is a claim
const UNIT =
  /^[ \u00a0]?(?:%|proc|tys|mln|mld|mili(?:on|ard)|zł|dolar|dollar|euro|PLN|USD|razy|times|percent|thousand|million|billion)/i;

/** "1 500", "1.500" and "1,500" -> "1500"; "3,2" -> "3.2", which is another number than "32". */
const sameNumber = (n: string): string =>
  n
    .replace(/[ \u00a0]/g, "")
    .replace(/[.,](?=\d{3}(?!\d))/g, "")
    .replace(/,/g, ".");

/** Numbers that need a source, each written in one way. */
export function claimNumbers(text: string): string[] {
  const t = plain(text);
  return [...t.matchAll(NUMBER)].flatMap((m) => {
    const n = sameNumber(m[0]);
    const claim =
      UNIT.test(t.slice(m.index + m[0].length)) || /[$€£]\s?$/.test(t.slice(0, m.index));
    return n.length > 1 || claim ? [n] : [];
  });
}

export const words = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

const SHINGLE = 8;
function shingles(text: string): Set<string> {
  const w = words(text);
  const out = new Set<string>();
  for (let i = 0; i + SHINGLE <= w.length; i++) out.add(w.slice(i, i + SHINGLE).join(" "));
  return out;
}

/** How much of the shorter text sits word for word (runs of 8 words) in the other one, 0 to 1. */
export function copiedShare(a: string, b: string): number {
  const x = shingles(a);
  const y = shingles(b);
  const smaller = Math.min(x.size, y.size);
  if (smaller === 0) return 0;
  let same = 0;
  for (const s of x) if (y.has(s)) same++;
  return same / smaller;
}

/** The texts this post must not copy: the guest article it points to and its film's description. */
export function copySources(post: Post): string[] {
  const films = LANGS.flatMap((l) =>
    post.body[l].blocks.flatMap((b) => (b.t === "youtube" ? [`youtube:${b.id}`] : [])),
  );
  return [...(post.external ? [post.external.url] : []), ...new Set(films)];
}
