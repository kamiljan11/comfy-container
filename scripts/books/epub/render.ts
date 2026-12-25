// The pages of the EPUB: book model in, XHTML out. Pure, so src/lib/reader/epub.test.ts can compare
// every word with the model. The look is in style.css; nothing here sets a size or a colour.
import {
  plainText,
  type Block,
  type Book,
  type Inline,
  type LinkBlock,
  type ListBlock,
  type ListItem,
  type MarkName,
} from "../../../src/lib/books/model.ts";
import { exercises, headings } from "../../../src/lib/books/matter.ts";
import {
  leadingMark,
  linkMail,
  parseInline,
  type InlineNode,
} from "../../../src/lib/reader/inline.ts";
import { MARK_LABELS } from "../../../src/lib/reader/marks.ts";
import {
  bookOfFile,
  headingLevel,
  otherBook,
  type BookKey,
  type ReaderPage,
} from "../../../src/lib/reader/pages.ts";

const SITE = "https://kamiljan.com/ksiazki";

export interface Drawing {
  /** Where the page finds the file, "../images/peak.png". */
  src: string;
  alt: string;
  /** So much higher than wide that it needs a limit to fit on a page (style.css). */
  tall?: boolean;
}

export interface Context {
  book: BookKey;
  /** Where the page finds the author's signs, "../images/sign-think.png". Files and no SVG in the text:
   *  old readers and the converter for Kindle do not draw it reliably. */
  signs: Record<MarkName, string>;
  /** Picture of a `figure` id; undefined when there is no file. */
  figure: (id: string) => Omit<Drawing, "alt"> | undefined;
}

export const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A link to our own PDF means the book; the text reader on the site is the better door to it. */
function address(href: string): string {
  const book = bookOfFile(href);
  return esc(book ? `${SITE}/${book}` : href);
}

/** The author's page, where the text names it without a link. */
const OWN_PAGE = /(kamiljan\.com\/#beyond)/;
const linkOwnPage = (list: InlineNode[]): InlineNode[] =>
  list.flatMap((n) =>
    n.kind !== "text"
      ? [n]
      : n.text
          .split(OWN_PAGE)
          .map((text, i): InlineNode => {
            const plain: InlineNode = { kind: "text", text };
            return i % 2 ? { kind: "link", href: `https://${text}`, children: [plain] } : plain;
          })
          .filter((x) => x.kind !== "text" || x.text),
  );

/** `quiet`: the sign repeats what the words or the label above already say, so nobody hears it. */
export function inline(src: Inline, ctx: Context, quiet = false): string {
  // width and height hold the sign small where the style sheet is not read
  const mark = (name: MarkName) =>
    `<img class="sign" src="${ctx.signs[name]}" alt="${quiet ? "" : MARK_LABELS[name]}" width="20" height="20"/>`;
  const render = (nodes: InlineNode[]): string =>
    nodes
      .map((n) => {
        if (n.kind === "text") return esc(n.text);
        if (n.kind === "mark") return mark(n.name);
        const inner = render(n.children);
        return n.kind === "link"
          ? `<a href="${address(n.href)}">${inner}</a>`
          : `<${n.kind}>${inner}</${n.kind}>`;
      })
      .join("");
  return render(linkOwnPage(linkMail(parseInline(src))));
}

/** A name that has no sign of its own at the end ("Survival") runs into the text after it. */
const runsOn = (i: ListItem) => !!i.head && !!i.text && !/[.:?!…]$/.test(plainText(i.head));

/** Name of a place on its page: a block, or one entry of a catalogue. */
export const placeId = (block: number, item?: number) =>
  item === undefined ? `b${block + 1}` : `b${block + 1}-${item + 1}`;
/** Blocks inside a session have no place of their own (`index` undefined). */
const idOf = (index?: number) => (index === undefined ? "" : ` id="${placeId(index)}"`);

/** `index` is the place of the block on its page; the names of a catalogue are reached by it. */
function list(b: ListBlock, ctx: Context, index?: number): string {
  const label = b.title ? inline(b.title, ctx, true) : "";
  if (b.entries) {
    // directly under the title of the chapter, so level 2 with the look of a small heading
    const entry = (i: ListItem, n: number) =>
      `<h2 class="small" id="${placeId(index ?? 0, n)}">${inline(i.head ?? "", ctx, true)}</h2>
<p>${inline([i.text, i.note].filter(Boolean).join(" "), ctx)}</p>`;
    return `<section class="entries">${label ? `<p class="label">${label}</p>` : ""}${b.items.map(entry).join("\n")}</section>`;
  }
  const tag = b.role === "steps" ? "ol" : "ul";
  const after = b.items.some(runsOn) ? "<br/>" : " ";
  const items = b.items.map((item) => {
    const [sign, text] = leadingMark(item.text);
    const rest = [
      sign ? inline(`[[${sign}]]`, ctx, b.role !== "plain") : "",
      text ? inline(text, ctx) : "",
      item.note ? `<span class="note">${inline(item.note, ctx)}</span>` : "",
    ];
    const head = item.head ? `<strong>${inline(item.head, ctx, true)}</strong>` : "";
    return `<li>${[head, rest.filter(Boolean).join(" ")].filter(Boolean).join(after)}</li>`;
  });
  const title = label ? `<h2 class="label">${label}</h2>` : "";
  const start = b.start ? ` start="${b.start}"` : "";
  return `<section class="${b.role}"${idOf(index)}>${title}<${tag}${start}>${items.join("\n")}</${tag}></section>`;
}

function link(b: LinkBlock, ctx: Context): string {
  const href = b.to ? `${SITE}/${otherBook(ctx.book)}/${b.to}` : address(b.href);
  return `<p class="link"><a href="${href}">${inline(b.text, ctx)}</a></p>`;
}

/** "Used with permission." under a work of somebody else. */
const credit = (line: Inline | undefined, ctx: Context): string =>
  line ? `<span class="credit">${inline(line, ctx)}</span>` : "";

/** The last page: where the pictures of the book come from. */
export const sourcesPage = (title: string, lines: Inline[], ctx: Context): string =>
  `<h1>${esc(title)}</h1>\n<ul class="sources">${lines.map((l) => `<li>${inline(l, ctx)}</li>`).join("\n")}</ul>`;

const image = (d: Drawing) =>
  `<img${d.tall ? ' class="tall"' : ""} src="${esc(d.src)}" alt="${esc(d.alt)}"/>`;

/** A picture and the words under it are one piece: first its caption, then our line of credit. */
function figure(d: Drawing | undefined, ctx: Context, caption?: Inline, by?: Inline): string {
  const img = d ? image(d) : "";
  const under = [caption ? inline(caption, ctx) : "", credit(by, ctx)].join("");
  if (!under) return img && `<figure class="bare">${img}</figure>`;
  return `<figure>${img}<figcaption>${under}</figcaption></figure>`;
}

/** A warning of more than half a page may go on over the page, but only between its paragraphs. */
const long = (text: Inline[]) => text.length > 1 && text.join("").length > 500;

export function block(b: Block, ctx: Context, level?: 2 | 3, index?: number): string {
  switch (b.kind) {
    case "lead":
    case "p":
    case "closing":
      return `<p class="${b.kind}">${inline(b.text, ctx)}</p>`;
    case "h": {
      const tag = `h${level ?? b.level}`;
      return `<${tag}${b.level === 3 ? ' class="small"' : idOf(index)}>${inline(b.text, ctx)}</${tag}>`;
    }
    case "list":
      return list(b, ctx, index);
    case "idea":
      // a warning is announced as a note, and its frame is heavier than that of a key idea
      return `<section class="idea${b.tone ? ` ${b.tone}${long(b.text) ? " long" : ""}" role="note" epub:type="notice"` : '"'}><h2 class="label">${inline(b.title, ctx)}</h2>${b.text
        .map((t) => `<p>${inline(t, ctx)}</p>`)
        .join("")}</section>`;
    case "quote":
      return `<blockquote class="quote"><p>${inline(b.text, ctx)}</p>${
        b.by ? `<p class="by">${inline(b.by, ctx)}</p>` : ""
      }</blockquote>`;
    case "practice":
      return `<section class="practice"${idOf(index)}><h2>${inline(b.title, ctx)}</h2>${
        b.when ? `<p class="when">${inline(b.when, ctx)}</p>` : ""
      }${b.blocks.map((x) => block(x, ctx)).join("\n")}${b.links.map((l) => link(l, ctx)).join("\n")}</section>`;
    case "link":
      return link(b, ctx);
    case "figure": {
      const file = ctx.figure(b.id);
      return figure(file && { ...file, alt: b.alt }, ctx, b.caption, b.credit);
    }
    case "faq":
      return `<section class="faq"><h2>${inline(b.q, ctx)}</h2><p>${inline(b.a, ctx)}</p></section>`;
  }
}

export const blocks = (all: Block[], ctx: Context): string =>
  all.map((b, i) => block(b, ctx, headingLevel(all, i), i)).join("\n");

export interface Section {
  id: string;
  title: string;
  /** One of the many names of a catalogue; the page of contents does not print them. */
  entry: boolean;
}

/** The places inside a page that the contents lead to: the same headings as in the PDF, and the names
 *  of a catalogue. */
export function sections(book: Book, p: ReaderPage): Section[] {
  const chapter = book.chapters.find((c) => c.id === p.id);
  const of = p.kind === "front" ? "front" : chapter;
  if (!of) return [];
  const found = headings(book, of).map((h) => ({ ...h, entry: false }));
  const entries = p.blocks.flatMap((b, block) =>
    b.kind === "list" && b.entries
      ? b.items.map((i, item) => ({ title: plainText(i.head ?? i.text), block, item, entry: true }))
      : [],
  );
  return [...found, ...entries]
    .sort((x, y) => x.block - y.block)
    .map((x) => ({
      id: placeId(x.block, "item" in x ? x.item : undefined),
      title: x.title,
      entry: x.entry,
    }));
}

/** The list of exercises: the topic first, then what there is to do. */
export const exercisesPage = (title: string, book: Book, file: (id: string) => string): string =>
  `<h1>${esc(title)}</h1>\n${exercises(book)
    .map(
      (g) =>
        `<h2 class="small">${esc(g.chapter)}</h2>\n<ul class="exercises">${g.items
          .map((e) => {
            const kind = e.kind ? ` <span class="kind">${esc(e.kind)}</span>` : "";
            return `<li><a href="${file(g.id)}#${placeId(e.block, e.item)}">${esc(e.title)}</a>${kind}</li>`;
          })
          .join("\n")}</ul>`,
    )
    .join("\n")}`;

/** Edition, right, the other book, address: the lines of the model. */
export const titlePage = (book: Book, author: string, ctx: Context): string =>
  `<div class="title"><h1>${esc(book.title)}</h1><p>${esc(book.edition)}</p><p>${esc(author)}</p></div>
<div class="imprint">${book.imprint.map((t) => `<p>${inline(t, ctx)}</p>`).join("\n")}</div>`;

/** The matter before the chapters has no title of the author; it gets the name the contents give it. */
export const frontPage = (title: string, p: ReaderPage, ctx: Context): string =>
  `<h1 class="number">${esc(title)}</h1>\n${blocks(p.blocks, ctx)}`;

/** The last text opens with its own name as the first word: "DISCLAIMER. The content ...". */
export function backPage(p: ReaderPage, ctx: Context): string {
  const [first, ...rest] = p.blocks;
  const named = first?.kind === "p" ? /^(DISCLAIMER\.) (.+)$/s.exec(first.text) : null;
  if (!named) return blocks(p.blocks, ctx);
  return `<h1>${esc(named[1])}</h1>\n${blocks([{ kind: "p", text: named[2] }, ...rest], ctx)}`;
}

/** One XHTML file. `type` is the epub:type of the body's section, `role` its ARIA twin. */
export function page(title: string, body: string, type: string, role?: string): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en">
<head>
<meta charset="utf-8"/>
<title>${esc(title)}</title>
<link rel="stylesheet" type="text/css" href="../style.css"/>
</head>
<body>
<section epub:type="${type}"${role ? ` role="${role}"` : ""}>
${body}
</section>
</body>
</html>
`;
}

const picture = (d: Drawing) => `<div class="plate">${image(d)}</div>`;

/** Number, title and picture: one piece that no page break may take apart. */
const opening = (number: string, title: string, below: string) => `<div class="opening">
${number ? `<p class="number">${number}</p>` : ""}
<h1>${title}</h1>
${below}
</div>`;

export function partPage(p: ReaderPage, ctx: Context, drawing?: Drawing): string {
  const part = p.opensPart;
  if (!part) return "";
  const number = `Part ${["one", "two", "three"][part.number - 1] ?? part.number}`;
  const title = inline(part.title, ctx);
  if (part.picture) return opening(number, title, figure(drawing, ctx, part.intro, part.credit));
  return `${opening(number, title, drawing ? picture(drawing) : "")}
${part.intro ? `<p class="intro">${inline(part.intro, ctx)}</p>` : ""}`;
}

/** The words of a drawing. The chapter says most of them again under headings of its own, so the
 *  labels here only look like headings. */
const plateWords = (all: Block[], ctx: Context) =>
  all
    .map((b) =>
      b.kind === "p" && b.text.endsWith("?")
        ? `<p class="question">${inline(b.text, ctx)}</p>`
        : block(b, ctx).replace(/<(\/?)h[2-6]\b/g, "<$1p"),
    )
    .join("\n");

export function chapterPage(p: ReaderPage, title: string, ctx: Context, drawing?: Drawing): string {
  const words = p.plate?.blocks.length
    ? `<div class="plate-words">${plateWords(p.plate.blocks, ctx)}</div>`
    : "";
  return `<header>
${opening(p.number !== null ? `Chapter ${p.number}` : "", esc(title), drawing ? picture(drawing) : "")}
${words}
</header>
${blocks(p.blocks, ctx)}`;
}
