// The pages of the EPUB: book model in, XHTML out. Pure, so src/lib/reader/epub.test.ts can compare
// every word with the model. The look is in style.css; nothing here sets a size or a colour.
import {
  plainText,
  type Block,
  type Inline,
  type LinkBlock,
  type ListBlock,
  type ListItem,
  type MarkName,
} from "../../../src/lib/books/model.ts";
import { leadingMark, parseInline, type InlineNode } from "../../../src/lib/reader/inline.ts";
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
  /** Where the page finds the file, "../images/peak.svg". */
  src: string;
  alt: string;
}

export interface Context {
  book: BookKey;
  /** The author's signs as SVG markup without size, drawn in the colour of the text. */
  signs: Record<MarkName, string>;
  /** Picture of a `figure` id; undefined when there is no file. */
  figure: (id: string) => string | undefined;
}

export const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A link to our own PDF means the book; the text reader on the site is the better door to it. */
function address(href: string): string {
  const book = bookOfFile(href);
  return esc(book ? `${SITE}/${book}` : href);
}

/** `quiet`: the sign repeats what the words or the label above already say, so nobody hears it. */
export function inline(src: Inline, ctx: Context, quiet = false): string {
  const mark = (name: MarkName) =>
    ctx.signs[name].replace(
      "<svg ",
      quiet
        ? `<svg class="sign" aria-hidden="true" `
        : `<svg class="sign" role="img" aria-label="${MARK_LABELS[name]}" `,
    );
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
  return render(parseInline(src));
}

/** A name that has no sign of its own at the end ("Survival") runs into the text after it. */
const runsOn = (i: ListItem) => !!i.head && !!i.text && !/[.:?!…]$/.test(plainText(i.head));

const entryId = (block: number, item: number) => `s${block + 1}-${item + 1}`;

/** `index` is the place of the block on its page; the names of a catalogue are reached by it. */
function list(b: ListBlock, ctx: Context, index: number): string {
  const label = b.title ? inline(b.title, ctx, true) : "";
  if (b.entries) {
    // directly under the title of the chapter, so level 2 with the look of a small heading
    const entry = (i: ListItem, n: number) =>
      `<h2 class="small" id="${entryId(index, n)}">${inline(i.head ?? "", ctx, true)}</h2>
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
  return `<section class="${b.role}">${title}<${tag}${start}>${items.join("\n")}</${tag}></section>`;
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

/** A picture and the words under it are one piece: first its caption, then our line of credit. */
function figure(d: Drawing | undefined, ctx: Context, caption?: Inline, by?: Inline): string {
  const img = d ? `<img src="${esc(d.src)}" alt="${esc(d.alt)}"/>` : "";
  const under = [caption ? inline(caption, ctx) : "", credit(by, ctx)].join("");
  if (!under) return img && `<figure class="bare">${img}</figure>`;
  return `<figure>${img}<figcaption>${under}</figcaption></figure>`;
}

export function block(b: Block, ctx: Context, level?: 2 | 3, index = 0): string {
  switch (b.kind) {
    case "lead":
    case "p":
    case "closing":
      return `<p class="${b.kind}">${inline(b.text, ctx)}</p>`;
    case "h": {
      const tag = `h${level ?? b.level}`;
      return `<${tag}${b.level === 3 ? ' class="small"' : ` id="${entryId(index, 0)}"`}>${inline(b.text, ctx)}</${tag}>`;
    }
    case "list":
      return list(b, ctx, index);
    case "idea":
      return `<section class="idea"><h2 class="label">${inline(b.title, ctx)}</h2>${b.text
        .map((t) => `<p>${inline(t, ctx)}</p>`)
        .join("")}</section>`;
    case "quote":
      return `<blockquote class="quote"><p>${inline(b.text, ctx)}</p>${
        b.by ? `<p class="by">${inline(b.by, ctx)}</p>` : ""
      }</blockquote>`;
    case "practice":
      return `<section class="practice"><h2>${inline(b.title, ctx)}</h2>${
        b.when ? `<p class="when">${inline(b.when, ctx)}</p>` : ""
      }${b.blocks.map((x) => block(x, ctx)).join("\n")}${b.links.map((l) => link(l, ctx)).join("\n")}</section>`;
    case "link":
      return link(b, ctx);
    case "figure": {
      const src = ctx.figure(b.id);
      return figure(src ? { src, alt: b.alt } : undefined, ctx, b.caption, b.credit);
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

/** The places inside a page that the contents lead to: its headings of level 2, as in the PDF, and
 *  the names of a catalogue. */
export const sections = (all: Block[]): Section[] =>
  all.flatMap((b, i): Section[] => {
    if (b.kind === "h" && b.level === 2)
      return [{ id: entryId(i, 0), title: plainText(b.text), entry: false }];
    if (b.kind !== "list" || !b.entries) return [];
    return b.items.map((item, n) => ({
      id: entryId(i, n),
      title: plainText(item.head ?? item.text),
      entry: true,
    }));
  });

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

const picture = (d: Drawing) =>
  `<div class="plate"><img src="${esc(d.src)}" alt="${esc(d.alt)}"/></div>`;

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
