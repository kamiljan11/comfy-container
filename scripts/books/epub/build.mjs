// Builds the EPUB 3 of both books from the same model as the PDF and the reader:
//   node scripts/books/epub/build.mjs [short|full]
//   python3 -I scripts/books/epub/check.py public/books/*.epub
//   node scripts/books/epub/grey.mjs public/books/*.epub
//   node scripts/books/epub/pages.mjs public/books/*.epub
// Input: src/data/books/*.json, public/books/{plates,figures,cover-*.jpg}. Output: public/books/*.epub.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, parse } from "node:path";
import { MARKS, pictureSources, plainText } from "../../../src/lib/books/model.ts";
import { CREDITS_TITLE, readerPages } from "../../../src/lib/reader/pages.ts";
import { META } from "../pdf/meta.mjs";
import {
  cover as coverPicture,
  drawing as drawingPicture,
  isTall,
  photo,
  signPicture,
} from "./pictures.mjs";
import {
  backPage,
  chapterPage,
  esc,
  exercisesPage,
  frontPage,
  page,
  partPage,
  sections,
  sourcesPage,
  titlePage,
} from "./render.ts";
import { zip } from "./zip.mjs";

const ROOT = new URL("../../../", import.meta.url).pathname;
const BOOKS = join(ROOT, "public/books");
const json = (name) =>
  JSON.parse(readFileSync(join(ROOT, "src/data/books", `${name}.json`), "utf8"));
const read = (path) => readFileSync(join(BOOKS, path), "utf8");

/** Where a page finds the author's signs; the files come in with the first page that shows one. */
const signs = Object.fromEntries(
  Object.keys(MARKS).map((name) => [name, `../images/sign-${name}.png`]),
);

const uuid = (text) => {
  const h = createHash("sha256").update(text).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
};

async function build(key) {
  const book = json(key);
  const plates = json("plates");
  const pages = readerPages(book, plates);
  const meta = META[key];
  /** @type {{ name: string, data: string | Buffer, id: string, type: string, properties?: string }[]} */
  const items = [];
  const add = (name, data, type, properties) =>
    items.push({ name, data, type, properties, id: name.replace(/[^a-z0-9]+/gi, "-") });
  const plate = async (id) => {
    const name = `images/${id}.png`;
    if (!items.some((i) => i.name === name))
      add(name, await drawingPicture(read(`plates/${id}-phone.svg`)), "image/png");
    return { src: `../${name}`, alt: plates[id]?.alt ?? "" };
  };

  const files = readdirSync(join(BOOKS, "figures"));
  const wanted = JSON.stringify(book).match(/"kind":"figure","id":"[a-z0-9-]+"/g) ?? [];
  const ids = wanted.map((m) => /"id":"([^"]+)"/.exec(m)[1]);
  ids.push(...book.parts.flatMap((p) => (p.picture ? [p.picture.id] : [])));
  const figures = {};
  for (const id of ids) {
    const file = files.find((f) => parse(f).name === id);
    if (!file) {
      console.warn(`${key}: no picture for "${id}", caption only`);
      continue;
    }
    add(`images/${id}.jpg`, await photo(join(BOOKS, "figures", file), id), "image/jpeg");
    figures[id] = { src: `../images/${id}.jpg`, tall: await isTall(items.at(-1).data) };
  }

  const ctx = { book: key, signs, figure: (id) => figures[id] };
  const spine = [];
  /** Contents: { title, href, children, quiet }; a quiet entry stands only in the menu of the device. */
  const toc = [];
  const inside = (href, p) =>
    sections(book, p).map((s) => ({
      title: s.title,
      href: `${href}#${s.id}`,
      children: [],
      quiet: s.entry,
    }));
  const text = (name, title, body, type, role) => {
    add(`text/${name}.xhtml`, page(title, body, type, role), "application/xhtml+xml");
    spine.push(items.at(-1).id);
    return `text/${name}.xhtml`;
  };

  add(
    "images/cover.jpg",
    await coverPicture(join(BOOKS, `cover-${key}.jpg`)),
    "image/jpeg",
    "cover-image",
  );
  const cover = text(
    "cover",
    "Cover",
    `<div class="cover"><img src="../images/cover.jpg" alt="${esc(coverAlt(book, meta))}"/></div>`,
    "cover",
  );
  const titleHref = text("title", book.title, titlePage(book, meta.author, ctx), "titlepage");
  // the disclaimer stands beside the imprint, as in print
  const last = pages.find((p) => p.kind === "back");
  if (last) {
    const href = text("disclaimer", "Disclaimer", backPage(last, ctx), "frontmatter");
    toc.push({ title: "Disclaimer", href, children: [] });
  }
  // the contents are a page of the book, too: right after the title, as in print
  spine.push("nav-xhtml");

  let body = "";
  let list = toc;
  for (const p of pages.filter((x) => x !== last)) {
    if (p.opensPart) {
      const own = p.opensPart.picture;
      const drawing = own
        ? { ...figures[own.id], alt: own.alt }
        : await plate(`part-${p.opensPart.number}`);
      const title = plainText(p.opensPart.title);
      const href = text(
        `part-${p.opensPart.number}`,
        title,
        partPage(p, ctx, drawing),
        "part",
        "doc-part",
      );
      const entry = {
        title: `Part ${["one", "two"][p.opensPart.number - 1]}: ${title}`,
        href,
        children: [],
      };
      toc.push(entry);
      list = entry.children;
      body ||= href;
    }
    if (p.part === null) list = toc;
    if (p.kind === "chapter") {
      const drawing =
        p.plate && existsSync(join(BOOKS, `plates/${p.plate.id}-phone.svg`))
          ? await plate(p.plate.id)
          : undefined;
      const href = text(
        p.id,
        p.title,
        chapterPage(p, p.title, ctx, drawing),
        "chapter",
        "doc-chapter",
      );
      list.push({
        title: p.number === null ? p.title : `${p.number}. ${p.title}`,
        href,
        children: inside(href, p),
      });
    } else {
      const title = "Opening pages";
      const href = text("opening", title, frontPage(title, p, ctx), "frontmatter");
      list.push({ title, href, children: inside(href, p) });
    }
  }

  const EXERCISES = "Exercises";
  const tasks = exercisesPage(EXERCISES, book, (id) => `${id}.xhtml`);
  toc.push({
    title: EXERCISES,
    href: text("exercises", EXERCISES, tasks, "backmatter"),
    children: [],
  });

  const sources = pictureSources(book);
  if (sources.length) {
    const body = sourcesPage(CREDITS_TITLE, sources, ctx);
    toc.push({
      title: CREDITS_TITLE,
      href: text("credits", CREDITS_TITLE, body, "backmatter"),
      children: [],
    });
  }

  for (const [name, src] of Object.entries(signs))
    if (items.some((i) => typeof i.data === "string" && i.data.includes(src)))
      add(src.slice(3), await signPicture(read(`plates/signs/${name}.svg`)), "image/png");

  // `hidden` keeps a level off the printed page of contents; the menu of the device still has it
  const entries = (nodes) =>
    `<ol${nodes.every((n) => n.quiet) ? ' hidden="hidden"' : ""}>${nodes
      .map(
        (n) =>
          `<li><a href="${n.href}">${esc(n.title)}</a>${n.children.length ? entries(n.children) : ""}</li>`,
      )
      .join("\n")}</ol>`;
  const nav = page(
    "Contents",
    `<nav epub:type="toc" role="doc-toc" id="toc"><h1>Contents</h1>${entries(toc)}</nav>
<nav epub:type="landmarks" id="landmarks" hidden="hidden"><h2>Landmarks</h2><ol>
<li><a epub:type="cover" href="${cover}">Cover</a></li>
<li><a epub:type="titlepage" href="${titleHref}">Title page</a></li>
<li><a epub:type="toc" href="nav.xhtml#toc">Contents</a></li>
<li><a epub:type="bodymatter" href="${body}">Start of the text</a></li>
</ol></nav>`,
    "frontmatter",
  ).replace("../style.css", "style.css");
  add("nav.xhtml", nav, "application/xhtml+xml", "nav");
  add("toc.ncx", ncx(key, book.title, toc), "application/x-dtbncx+xml");
  add("style.css", readFileSync(new URL("./style.css", import.meta.url), "utf8"), "text/css");

  const opf = `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id" xml:lang="en">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="id">urn:uuid:${uuid(`kamiljan.com/ksiazki/${key}`)}</dc:identifier>
<dc:title id="title">${esc(book.title)}</dc:title>
<meta refines="#title" property="title-type">main</meta>
<dc:title id="edition">${esc(book.edition)}</dc:title>
<meta refines="#edition" property="title-type">subtitle</meta>
<dc:creator id="author">${esc(meta.author)}</dc:creator>
<meta refines="#author" property="role" scheme="marc:relators">aut</meta>
<dc:language>en</dc:language>
<dc:publisher>${esc(meta.author)}</dc:publisher>
<dc:date>${book.date}</dc:date>
<dc:description>${esc(book.about)}</dc:description>
<dc:subject>Body, Mind &amp; Spirit</dc:subject>
<dc:subject>Practical spirituality</dc:subject>
<dc:rights>${esc(plainText(book.imprint[1]))}</dc:rights>
<meta property="dcterms:modified">${new Date().toISOString().slice(0, 19)}Z</meta>
<meta property="schema:accessMode">textual</meta>
<meta property="schema:accessMode">visual</meta>
<meta property="schema:accessModeSufficient">textual</meta>
<meta property="schema:accessibilityFeature">alternativeText</meta>
<meta property="schema:accessibilityFeature">displayTransformability</meta>
<meta property="schema:accessibilityFeature">readingOrder</meta>
<meta property="schema:accessibilityFeature">structuralNavigation</meta>
<meta property="schema:accessibilityFeature">tableOfContents</meta>
<meta property="schema:accessibilityHazard">none</meta>
<meta property="schema:accessibilitySummary">All words of the book are real text, also those that stand with the drawings; the words on the cover are in its description. Every picture is described. Chapters, sections and lists are marked as such, and the contents lead to them. The videos the book links to are not part of it and are not described here.</meta>
<meta name="cover" content="images-cover-jpg"/>
</metadata>
<manifest>
${items
  .map(
    (i) =>
      `<item id="${i.id}" href="${i.name}" media-type="${i.type}"${i.properties ? ` properties="${i.properties}"` : ""}/>`,
  )
  .join("\n")}
</manifest>
<spine toc="toc-ncx">
${spine.map((id) => `<itemref idref="${id}"/>`).join("\n")}
</spine>
</package>
`;
  const container = `<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="EPUB/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>
`;
  const out = join(BOOKS, meta.file.replace(/\.pdf$/, ".epub"));
  const bytes = zip([
    { name: "mimetype", data: "application/epub+zip" },
    { name: "META-INF/container.xml", data: container },
    { name: "EPUB/package.opf", data: opf },
    ...items.map((i) => ({ name: `EPUB/${i.name}`, data: i.data })),
  ]);
  writeFileSync(out, bytes);
  console.log(`${out}: ${(bytes.length / 1e6).toFixed(1)} MB, ${spine.length} pages in the spine`);
}

/** The cover is a picture of words: they are its description, and then the drawing. */
function coverAlt(book, meta) {
  const man =
    "a man in a hat, drawn in white lines and seen from behind, goes with a lamp in his hand";
  const drawing = {
    short: `Under the title, ${man} into a dark square.`,
    full: `Under the title, ${man} into a dark doorway.`,
  };
  return `${book.title}. ${book.edition}. ${meta.author}. ${drawing[book.key]}`;
}

/** Contents in the old form, for e-readers from before EPUB 3. */
function ncx(key, title, toc) {
  let order = 0;
  const depth = (nodes) =>
    nodes.length ? 1 + Math.max(...nodes.map((n) => depth(n.children))) : 0;
  const points = (nodes) =>
    nodes
      .map((n) => {
        const no = ++order;
        return `<navPoint id="n${no}" playOrder="${no}"><navLabel><text>${esc(n.title)}</text></navLabel><content src="${n.href}"/>${points(n.children)}</navPoint>`;
      })
      .join("\n");
  const map = points(toc);
  return `<?xml version="1.0" encoding="utf-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1" xml:lang="en">
<head><meta name="dtb:uid" content="urn:uuid:${uuid(`kamiljan.com/ksiazki/${key}`)}"/><meta name="dtb:depth" content="${depth(toc)}"/><meta name="dtb:totalPageCount" content="0"/><meta name="dtb:maxPageNumber" content="0"/></head>
<docTitle><text>${esc(title)}</text></docTitle>
<navMap>${map}</navMap>
</ncx>
`;
}

for (const key of process.argv[2] ? [process.argv[2]] : ["short", "full"]) await build(key);
