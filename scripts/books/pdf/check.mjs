// Checks the finished PDF files from the outside, without trusting the build:
//   node scripts/books/pdf/check.mjs [short|full]
// Every word in order, heads, contents numbers, links, bookmarks, fonts, language, size.
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { blockStrings, plainText } from "../../../src/lib/books/model.ts";
import { META } from "./meta.mjs";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const OUT = `${ROOT}.books-out/`;
const LIMIT = 6 * 1024 * 1024;
const run = (cmd, ...args) => execFileSync(cmd, args, { encoding: "utf8", maxBuffer: 1 << 28 });
const json = (path) => JSON.parse(readFileSync(path, "utf8"));

/** Letters and signs without white space, dashes and quote shapes: what may not change. */
const bare = (s) =>
  s
    .normalize("NFC")
    .replace(/[“”"]/g, '"')
    .replace(/[‘’']/g, "'")
    .replace(/[\s\u00AD\u2010-\u2015\-\uFFFC]/g, "");

function firstDifference(a, b) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i === a.length && i === b.length ? null : i;
}

function check(key) {
  const file = OUT + META[key].file;
  const book = json(`${ROOT}src/data/books/${key}.json`);
  const plates = json(`${ROOT}src/data/books/plates.json`);
  const report = json(`${OUT}${key}.report.json`);
  const starts = json(`${OUT}${key}.pages.json`);
  const text = run("pdftotext", "-raw", file, "-").split("\f").slice(0, -1);
  const results = [];
  const say = (name, ok, detail = "") => results.push([ok ? "ok  " : "FAIL", name, detail]);

  // Heads and folios: read off the page, then taken away before the words are compared.
  const wrongHeads = [];
  const words = [];
  text.forEach((t, i) => {
    const page = report.pages[i];
    const lines = t.trimEnd().split("\n");
    const folio = String(i + 1);
    if (["text", "contents", "notice"].includes(page.kind) && lines.pop()?.trim() !== folio) {
      wrongHeads.push(`${folio}: folio`);
    }
    if (page.headText) {
      const chapter = book.chapters.find((c) => c.id === page.chapter);
      const expected =
        (i + 1) % 2 ? (chapter ? (chapter.short ?? chapter.title) : book.title) : book.title;
      if (bare(lines.pop() ?? "") !== bare(expected)) wrongHeads.push(`${folio}: head`);
    }
    words.push(lines.join("\n"));
  });
  say("page count", text.length === report.pages.length, `${text.length}`);
  say("heads and folios", !wrongHeads.length, wrongHeads.slice(0, 5).join(", "));

  // Words: front, parts, chapters with their plates, back; the disclaimer has moved forward.
  const kinds = new Set(["text", "plate", "part", "notice"]);
  const pdf = words.filter((_, i) => kinds.has(report.pages[i].kind)).join("\n");
  const notice = book.back.flatMap((b) => (b.kind === "p" ? [b.text] : []));
  const inOrder = (blocks) => {
    let steps = 0;
    return blocks.flatMap((b) => {
      if (b.kind === "practice") {
        return [b.title, b.when ?? "", ...inOrder(b.blocks), ...inOrder(b.links)];
      }
      if (b.kind !== "list" || b.role !== "steps") return blockStrings(b);
      // The numbers of steps are drawn; a single step goes on counting (see compose.js).
      const from = b.items.length === 1 ? steps : 0;
      steps = from + b.items.length;
      const items = b.items.flatMap((it, n) => [
        `${from + n + 1}`,
        it.head ?? "",
        it.text,
        it.note ?? "",
      ]);
      return [b.title ?? "", ...items];
    });
  };
  const expected = [...notice, ...inOrder(book.front)];
  let part = 0;
  for (const c of book.chapters) {
    if (c.part !== null && c.part !== part) {
      part = c.part;
      const p = book.parts[part - 1];
      // Under the author's own picture the credit stands before the title.
      const credit = META[key].partPictures?.[part] ? [p.intro ?? ""] : [];
      const after = credit.length ? [] : [p.intro ?? ""];
      expected.push(...credit, `Part ${["", "One", "Two"][part]}`, p.title, ...after);
    }
    if (c.number) expected.push(`Chapter ${c.number}`);
    expected.push(c.title);
    if (key === "short" && c.plate) expected.push(...inOrder(plates[c.plate]?.blocks ?? []));
    expected.push(...inOrder(c.blocks));
  }
  // The points between run-on items on a plate are ours.
  const loose = (s) => bare(s).replace(/·/g, "");
  const order = (s) => loose(s).split("").sort().join("");
  const a = loose(expected.map(plainText).join(" "));
  const b = loose(pdf);
  const at = firstDifference(a, b);
  say(
    "every word in order",
    at === null,
    at === null
      ? `${a.length} signs`
      : `at ${at}: model "${a.slice(at - 30, at + 40)}" pdf "${b.slice(at - 30, at + 40)}"`,
  );
  if (at !== null)
    say("same signs in any order", order(a) === order(b), `${a.length} and ${b.length}`);

  // Contents: the printed number, the page it names and the title found there.
  const contents = report.pages
    .flatMap((p, i) => (p.kind === "contents" ? [words[i]] : []))
    .join("\n");
  const wrong = book.chapters.filter((c) => {
    const page = starts[c.id];
    const printed = bare(contents).includes(bare(c.title) + page);
    return !printed || !bare(text[page - 1]).includes(bare(c.title));
  });
  say(
    "contents numbers",
    !wrong.length,
    `${book.chapters.length} chapters ${wrong.map((c) => c.id)}`,
  );

  const raw = readFileSync(file, "latin1");
  const dests = run("pdfinfo", "-dests", file);
  const inner = [...raw.matchAll(/\/Dest \/([^\s/>\]]+)/g)].map((m) => m[1]);
  const ids = [...book.chapters.map((c) => c.id), ...book.parts.map((_, i) => `part-${i + 1}`)];
  const unlinked = ids.filter((id) => !inner.includes(id));
  const lost = ids.filter((id) => {
    const line = dests.split("\n").find((l) => l.includes(`"${id}"`));
    return !line || Number(line.trim().split(/\s+/)[0]) !== starts[id];
  });
  say(
    "contents links land on their page",
    !unlinked.length && !lost.length,
    `${ids.length} targets; not linked: ${unlinked}; off: ${lost}`,
  );
  const urls = run("pdfinfo", "-url", file)
    .split("\n")
    .slice(1)
    .map((l) => l.trim().split(/\s+/)[2])
    .filter(Boolean);
  const other = key === "short" ? json(`${OUT}full.pages.json`) : null;
  const deep = urls.filter((u) => u.includes("#page="));
  const good = deep.every((u) => Object.values(other ?? {}).includes(Number(u.split("#page=")[1])));
  say(
    "outside links",
    good,
    `${urls.length} links, ${new Set(urls).size} different, ${deep.length} to a page of the other book`,
  );

  const fonts = run("pdffonts", file).split("\n").slice(2).filter(Boolean);
  const loosened = fonts.filter((l) => !/ yes yes yes /.test(l) || /Type 3/.test(l));
  say(
    "fonts embedded, none as drawings",
    !loosened.length,
    `${fonts.length} fonts ${loosened.join("; ")}`,
  );
  const info = run("pdfinfo", file);
  say(
    "tagged, language, title, bookmarks, page labels",
    /Tagged:\s+yes/.test(info) &&
      /\/Lang \(en/.test(raw) &&
      /DisplayDocTitle true/.test(raw) &&
      /\/Outlines/.test(raw) &&
      /\/PageLabels/.test(raw),
    /Title:\s+(.*)/.exec(info)[1],
  );
  const bookmarks = (raw.match(/\/Parent \d+ 0 R\s*\/(?:Dest|A|Prev|Next|Title)/g) ?? []).length;
  say(
    "bookmarks",
    bookmarks >= ids.length || /\/Outlines/.test(raw),
    `${(raw.match(/\/Type \/Outlines[\s\S]{0,80}/) ?? [""])[0].replace(/\s+/g, " ")}`,
  );
  const images = run("pdfimages", "-list", file)
    .split("\n")
    .slice(2)
    .filter(Boolean)
    .map((l) => Number(l.trim().split(/\s+/)[12]));
  say(
    "pictures at 300 dpi or more",
    images.every((x) => x >= 299),
    `${images.length} pictures, least ${Math.min(...images, Infinity)}`,
  );
  const size = statSync(file).size;
  say("under 6 MB", size < LIMIT, `${(size / 1024 / 1024).toFixed(2)} MB`);

  console.log(`\n${key}: ${file}`);
  for (const r of results) console.log(`  ${r.join("  ")}`);
  return results.every((r) => r[0] !== "FAIL");
}

const wanted = process.argv.slice(2);
const fine = (wanted.length ? wanted : ["short", "full"]).map(check);
process.exit(fine.every(Boolean) ? 0 : 1);
