// What Chrome leaves out of the PDF, added as an incremental update (nothing in the file is
// moved): page labels, "show the title, not the file name", author and title.
const text = (s) => {
  const hex = [...s].map((c) => c.charCodeAt(0).toString(16).padStart(4, "0")).join("");
  return `<FEFF${hex}>`;
};

/** Page objects of the file, each with the boxes a printer reads: the cut, and the bleed around it. */
function withBoxes(raw, bleed) {
  const out = [];
  // Skia writes every page as "<no> 0 obj <</Type /Page ...>> endobj", never inside a stream.
  for (const m of raw.matchAll(/(?:^|\n)(\d+) 0 obj\s*<<(\/Type \/Page\s[^]*?)>>\s*endobj/g)) {
    const [, no, body] = m;
    const box = /\/MediaBox\s*\[\s*([\d.\s-]+)\]/.exec(body);
    if (!box) throw new Error(`Page object ${no} has no MediaBox`);
    const [x0, y0, x1, y1] = box[1].trim().split(/\s+/).map(Number);
    const trim = [x0 + bleed, y0 + bleed, x1 - bleed, y1 - bleed].map((n) => n.toFixed(3));
    out.push([
      Number(no),
      `<<${body}\n/TrimBox [${trim.join(" ")}]\n/BleedBox [${x0} ${y0} ${x1} ${y1}]>>`,
    ]);
  }
  return out;
}

export function finish(pdf, { title, author, pages, bleed = 0 }) {
  const raw = pdf.toString("latin1");
  const last = (re) => [...raw.matchAll(re)].at(-1);
  const start = Number(last(/startxref\s+(\d+)/g)[1]);
  const trailer = last(/trailer\s*<<([\s\S]*?)>>\s*startxref/g)[1];
  const size = Number(/\/Size (\d+)/.exec(trailer)[1]);
  const root = Number(/\/Root (\d+) 0 R/.exec(trailer)[1]);
  const body = new RegExp(`(?:^|\\n)${root} 0 obj\\s*<<([\\s\\S]*?)>>\\s*endobj`).exec(raw)[1];
  let catalog = body
    .replace(/\/ViewerPreferences\s*<<[\s\S]*?>>/, "")
    .replace(/\/Lang\s*\([^)]*\)/, "")
    .replace(/\/PageMode\s*\/\w+/, "");
  catalog +=
    `\n/Lang (en-GB)\n/ViewerPreferences <</DisplayDocTitle true>>\n/PageMode /UseOutlines` +
    `\n/PageLabels <</Nums [0 <</S /D /St 1>>]>>\n`;
  if (pages < 1) throw new Error("A book without pages");
  const boxed = bleed ? withBoxes(raw, bleed) : [];
  if (bleed && boxed.length !== pages)
    throw new Error(`${boxed.length} page objects found, the book has ${pages} pages`);
  const objects = [
    ...boxed,
    [root, `<<${catalog}>>`],
    [
      size,
      `<</Title ${text(title)} /Author ${text(author)} /Creator ${text("scripts/books/pdf")} /Producer (Skia/PDF)>>`,
    ],
  ];
  let add = "\n";
  const at = objects.map(([no, content]) => {
    const offset = pdf.length + add.length;
    add += `${no} 0 obj\n${content}\nendobj\n`;
    return `${no} 1\n${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  const xref = pdf.length + add.length;
  add += `xref\n${at.join("")}trailer\n<</Size ${size + 1} /Root ${root} 0 R /Info ${size} 0 R /Prev ${start}>>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.concat([pdf, Buffer.from(add, "latin1")]);
}
