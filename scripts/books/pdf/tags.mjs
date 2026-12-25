// The tag tree of a book, put right after Chrome has written it: what a screen reader, a search
// and a copy get. The look of a page is not touched. Chrome's own tree has the words in the
// right order; it lacks labels and bodies of lists, leaves heads and ornaments unmarked, cuts a
// paragraph in two at a page turn and gives a broken word a hyphen like any other.
import { readAs, readPage, writePage } from "./content.mjs";
import { Name, Ref, dict, name, readCodes, textOf, writeCodes } from "./pdf-file.mjs";

/** Language of an element that goes on from the page before; set in compose.js, never written. */
export const GOES_ON = "x-on";
/** Tags Chrome writes that belong to a later PDF, and the plain tag that stands for each. */
const ROLES = { Strong: "Span", Em: "Span" };
/** The hyphen that only ends a line (see typeset.js); no hyphen of the author looks like it here. */
const LINE_END = "\u2010";
/** Signs that stand for two or three letters. */
const LETTERS = {
  "\uFB00": "ff",
  "\uFB01": "fi",
  "\uFB02": "fl",
  "\uFB03": "ffi",
  "\uFB04": "ffl",
};

const isElement = (k) => k.s !== undefined;
const heading = (e) => /^H\d$/.test(e.s);

/** Chrome's tree as plain objects: { s, alt, lang, kids }, leaves { page, id } and { page, annot }. */
export function readTree(file) {
  const byObject = new Map();
  const read = (ref, page) => {
    const v = file.get(ref);
    if (typeof v === "number") return { page, id: v };
    const own = v.get("Pg")?.no ?? page;
    const type = file.get(v.get("Type"))?.name;
    if (type === "MCR") return { page: own, id: v.get("MCID") };
    if (type === "OBJR") return { page: own, annot: v.get("Obj").no };
    const kids = file.get(v.get("K")) ?? [];
    const element = {
      s: v.get("S").name,
      alt: file.get(v.get("Alt"))?.toString(),
      lang: file.get(v.get("Lang"))?.toString(),
      attributes: [file.get(v.get("A")) ?? []].flat().map((a) => file.get(a)),
      kids: (Array.isArray(kids) ? kids : [v.get("K")]).map((k) => read(k, own)),
    };
    if (ref instanceof Ref) byObject.set(ref.no, element);
    return element;
  };
  const top = file.at(file.root, "StructTreeRoot").get("K");
  const list = file.get(top);
  const roots = (Array.isArray(list) ? list : [top]).map((k) => read(k));
  return { roots, byObject };
}

/** Wrappers without a meaning give their children to their parent. */
export function flatten(element) {
  element.kids = element.kids.flatMap((k) => {
    if (!isElement(k)) return [k];
    flatten(k);
    return k.s === "NonStruct" && !k.alt ? k.kids : [k];
  });
  return element;
}

/** What a page turn has cut in two becomes one again: paragraph, item, list. */
export function joinPages(element) {
  const out = [];
  for (const kid of element.kids) {
    if (isElement(kid) && kid.lang === GOES_ON) {
      const before = out.at(-1);
      if (!before || before.s !== kid.s)
        throw new Error(`A ${kid.s} goes on from the page before, but a ${before?.s} stands there`);
      before.kids.push(...kid.kids);
      joinPages(before);
      continue;
    }
    if (isElement(kid)) joinPages(kid);
    out.push(kid);
  }
  element.kids = out;
  return element;
}

const has = (e, s) => e.kids.some((k) => isElement(k) && (k.s === s || has(k, s)));

/** Lists with labels and bodies, pictures with their captions beside them, signs out of headings. */
export function shape(element) {
  element.kids = element.kids.flatMap((k) => {
    if (!isElement(k)) return [k];
    shape(k);
    if (heading(k)) {
      // The sign says "Write"; the heading is called "Reflection" and nothing else.
      const signs = k.kids.filter((x) => x.s === "Figure");
      k.kids = k.kids.filter((x) => x.s !== "Figure");
      return [k, ...signs];
    }
    return [k];
  });
  if (element.s === "Figure" && has(element, "Figure")) element.s = "Div";
  if (element.s === "Code") element.s = "Lbl";
  if (element.s === "LI") {
    const labels = element.kids.filter((k) => k.s === "Lbl");
    const rest = element.kids.filter((k) => k.s !== "Lbl");
    const bodied = rest.length === 1 && rest[0].s === "LBody";
    element.kids = bodied || !rest.length ? element.kids : [...labels, { s: "LBody", kids: rest }];
  }
  if (element.s === "L") {
    const counted = element.kids.some((li) => li.kids?.some((k) => k.s === "Lbl"));
    element.attributes = counted ? [dict({ O: name("List"), ListNumbering: name("Decimal") })] : [];
  }
  return element;
}

const xml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const metadata = ({ title, author, creator, producer, lang }) =>
  `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:pdf="http://ns.adobe.com/pdf/1.3/">
<dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xml(title)}</rdf:li></rdf:Alt></dc:title>
<dc:creator><rdf:Seq><rdf:li>${xml(author)}</rdf:li></rdf:Seq></dc:creator>
<dc:language><rdf:Bag><rdf:li>${lang}</rdf:li></rdf:Bag></dc:language>
<xmp:CreatorTool>${xml(creator)}</xmp:CreatorTool><pdf:Producer>${xml(producer)}</pdf:Producer>
</rdf:Description></rdf:RDF></x:xmpmeta>
<?xpacket end="r"?>`;

/** In every font, what stands for a key of `letters` stands for its value from now on. */
function rename(file, letters) {
  for (const { value } of file.objects.values()) {
    if (!(value instanceof Map) || value.get("Type")?.name !== "Font") continue;
    const table = value.get("ToUnicode");
    if (!table) continue;
    const codes = readCodes(file.streamText(table));
    let changed = false;
    for (const [code, t] of codes)
      if (letters[t]) {
        codes.set(code, letters[t]);
        changed = true;
      }
    if (changed) file.setStream(table, writeCodes(codes));
  }
}

/**
 * A word broken at a line end is read whole where it begins, and the rest of it on the next
 * line, with the space after it, is read as that space. Never as nothing: the reader of Chrome
 * takes an empty text for none and says the first letter of the rest. The same for a word with
 * a hyphen of the author ("no-equipment"), whose hyphen stays. `leaves` = the pieces of the
 * book in the order of reading.
 */
export function wholeWords(leaves, read = readAs) {
  leaves.forEach((leaf, i) => {
    const next = leaves[i + 1];
    const broken = leaf.text.endsWith(LINE_END);
    const joined = /[^\s-]-$/.test(leaf.text) && next?.in === leaf.in && /^\p{L}/u.test(next.text);
    if (!broken && !joined) return;
    const start = /\S+$/.exec(leaf.text)[0];
    const [ended, rest] = /^(\S+)\s?/.exec(next?.text ?? "") ?? [];
    if (!rest) throw new Error(`"${leaf.text}" goes on nowhere`);
    const after = leaves[i + 2];
    if (ended === next.text && ended === rest && after?.in === next.in && /^\S/.test(after.text))
      throw new Error(`"${rest}${after.text}": the end of a word in two pieces`);
    const word = (broken ? start.slice(0, -LINE_END.length) : start) + rest;
    read(leaf.mark, leaf.mark.text.length - start.length, Infinity, word);
    read(next.mark, 0, ended.length, " ");
    leaf.text = leaf.text.slice(0, -start.length) + word;
    next.text = ` ${next.text.slice(ended.length)}`;
  });
}

/** The pages as content.mjs reads them, with the text of every piece. */
export function readPages(file) {
  const fonts = new Map();
  return file.pages().map((ref) => {
    const page = file.get(ref);
    const resources = file.at(page, "Resources");
    const codesOf = (font) => {
      const own = file.get(resources.get("Font")).get(font);
      if (!fonts.has(own.no))
        fonts.set(own.no, readCodes(file.streamText(file.get(own).get("ToUnicode"))));
      return fonts.get(own.no);
    };
    const drawn = (n) => {
      const x = file.at(resources, "XObject", n);
      const image = x.get("Subtype").name === "Image";
      return {
        image,
        box: image ? [0, 0, 1, 1] : file.get(x.get("BBox")),
        matrix: file.get(x.get("Matrix")) ?? [1, 0, 0, 1, 0, 0],
      };
    };
    const stream = page.get("Contents");
    return { ref, page, stream, ...readPage(file.streamText(stream), { codesOf, drawn }) };
  });
}

/** The list of bookmarks opens with parts and chapters; what stands under a chapter is closed. */
function closeBookmarks(file) {
  const top = file.at(file.root, "Outlines");
  if (!top?.get("First")) return;
  const kids = (item) => {
    const out = [];
    for (let k = item.get("First"); k; k = file.get(k).get("Next")) out.push(file.get(k));
    return out;
  };
  const close = (item, deep) => {
    const own = kids(item);
    for (const k of own) close(k, deep + 1);
    if (own.length) item.set("Count", deep ? -own.length : own.length);
  };
  const first = kids(top);
  for (const item of first) close(item, 0);
  top.set("Count", first.length + first.reduce((sum, item) => sum + kids(item).length, 0));
}

export function retag(file, info) {
  rename(file, LETTERS);
  const pages = readPages(file);
  const pageOf = new Map(pages.map((p) => [p.ref.no, p]));
  const { roots, byObject } = readTree(file);
  const tree = roots[0];
  if (roots.length !== 1 || tree.s !== "Document") throw new Error("One Document was expected");

  // Decoration: a piece that shows no letter and belongs to no picture.
  const owners = new Map(pages.map((p) => [p.ref.no, new Map()]));
  const keepReal = (element, inFigure) => {
    const figure = inFigure || element.s === "Figure";
    element.kids = element.kids.filter((k) => {
      if (isElement(k)) return keepReal(k, figure);
      if (k.annot) return true;
      const mark = pageOf.get(k.page).marks.get(k.id);
      if (!mark || (!figure && !mark.text)) return false;
      Object.assign(k, { text: mark.text, box: mark.box, mark, in: element });
      owners.get(k.page).set(k.id, k);
      return true;
    });
    return element.kids.length > 0;
  };
  keepReal(tree, false);
  shape(joinPages(flatten(tree)));
  tree.lang = undefined;
  const leaves = (e) => e.kids.flatMap((k) => (isElement(k) ? leaves(k) : [k]));
  wholeWords(leaves(tree).filter((l) => l.page && l.text?.trim()));

  // The pages, with new numbers for their pieces.
  const parents = new Map();
  for (const p of pages) {
    const own = owners.get(p.ref.no);
    const pieces = [];
    const text = writePage(
      p,
      (id) => own.get(id) ?? null,
      (leaf) => {
        (leaf.now ??= []).push(pieces.length);
        pieces.push(leaf);
        return `/${leaf.in.s} <</MCID ${pieces.length - 1}>>BDC\n`;
      },
    );
    file.setStream(p.stream, text);
    parents.set(p.page.get("StructParents"), pieces);
  }

  rename(file, { [LINE_END]: "-" });

  // The tree, as new objects.
  const refs = new Map();
  const holder = new Map();
  const words = (e) =>
    leaves(e)
      .map((l) => l.text ?? "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  const write = (element, parent, above) => {
    const value = new Map();
    const ref = file.add(value);
    refs.set(element, ref);
    const own = leaves(element);
    const at = own.find((l) => l.page)?.page;
    const kids = element.kids.flatMap((k) => {
      if (isElement(k)) return [write(k, ref, element.s)];
      holder.set(k, ref);
      if (k.annot) {
        const annot = file.objects.get(k.annot).value;
        parents.set(annot.get("StructParent"), ref);
        annot.set("Contents", textOf(words(element)));
        return [dict({ Type: name("OBJR"), Obj: new Ref(k.annot), Pg: new Ref(k.page) })];
      }
      return k.now.map((id) =>
        k.page === at ? id : dict({ Type: name("MCR"), Pg: new Ref(k.page), MCID: id }),
      );
    });
    const attributes = [...(element.attributes ?? [])];
    if (element.s === "Figure") {
      const boxes = own.map((l) => l.box).filter(Boolean);
      const side = (i, pick) => pick(...boxes.map((b) => b[i]));
      if (boxes.length)
        attributes.push(
          dict({
            O: name("Layout"),
            Placement: name(["Document", "Div"].includes(above) ? "Block" : "Inline"),
            BBox: [side(0, Math.min), side(1, Math.min), side(2, Math.max), side(3, Math.max)],
          }),
        );
    }
    const entries = dict({
      Type: name("StructElem"),
      S: name(element.s),
      P: parent,
      Pg: at && new Ref(at),
      Lang: element.lang && textOf(element.lang),
      Alt: element.alt && textOf(element.alt),
      A: attributes.length ? (attributes.length > 1 ? attributes : attributes[0]) : undefined,
      K: kids.length === 1 ? kids[0] : kids,
    });
    for (const [k, v] of entries) value.set(k, v);
    return ref;
  };
  const rootRef = file.root.get("StructTreeRoot");
  const root = file.get(rootRef);
  root.set("K", write(tree, rootRef));
  root.set(
    "RoleMap",
    dict(Object.fromEntries(Object.entries(ROLES).map(([a, b]) => [a, name(b)]))),
  );
  const rows = [...parents].sort((a, b) => a[0] - b[0]);
  root.set(
    "ParentTree",
    file.add(
      dict({
        Nums: rows.flatMap(([key, v]) => [
          key,
          v instanceof Ref ? v : file.add(v.map((leaf) => holder.get(leaf))),
        ]),
      }),
    ),
  );
  root.set("ParentTreeNextKey", rows.at(-1)[0] + 1);

  // Bookmarks point to their heading in the new tree.
  for (const { value } of file.objects.values())
    if (value instanceof Map && value.has("SE")) {
      const now = refs.get(byObject.get(value.get("SE").no));
      if (now) {
        value.set("Title", textOf(words(byObject.get(value.get("SE").no))));
        value.set("SE", now);
      } else value.delete("SE");
    }
  closeBookmarks(file);
  for (const p of pages) p.page.set("Tabs", new Name("S"));
  const text = Buffer.from(metadata(info), "utf8");
  file.root.set(
    "Metadata",
    file.add(dict({ Type: name("Metadata"), Subtype: name("XML"), Length: text.length }), text),
  );
  return tree;
}
